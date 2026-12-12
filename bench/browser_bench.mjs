// Browser lab metrics for Shelf (Chromium via Playwright; lab proxies, not field INP).
//
//   node bench/browser_bench.mjs --base http://127.0.0.1:18960 --label baseline --runs 5 \
//        --out ~/.cache/shelf-perf/results
//
// Profiles: phone-slow (320px, 6x CPU, slow 4G), phone (390px, 4x CPU, fast 4G), desktop (1366px, no throttle).
// For each page: cold load (fresh context) metrics, then an interaction sample (typing in search,
// opening a detail tab) where the page supports it.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, value, index, all) => {
  if (value.startsWith('--')) acc.push([value.slice(2), all[index + 1]]);
  return acc;
}, []));
const base = args.base;
const label = args.label ?? 'run';
const runs = Number(args.runs ?? 5);
const out = (args.out ?? '').replace(/^~/, homedir());
const only = args.only ? args.only.split(',') : null;

const PROFILES = {
  'phone-slow': { viewport: { width: 320, height: 640 }, dpr: 2, mobile: true, cpu: 6,
    net: { latency: 150, download: 1.6e6 / 8, upload: 750e3 / 8 } },
  phone: { viewport: { width: 390, height: 844 }, dpr: 3, mobile: true, cpu: 4,
    net: { latency: 60, download: 9e6 / 8, upload: 4e6 / 8 } },
  desktop: { viewport: { width: 1366, height: 900 }, dpr: 1, mobile: false, cpu: 1, net: null },
};
const PAGES = {
  home: '/',
  search: '/?q=voice',
  library: '/library/discordjs/discord.js',
  'library-health': '/library/Rapptz/discord.py/health',
  about: '/about',
  news: '/news',
  settings: '/settings/look',
};

const OBSERVER = () => {
  window.__perf = { lcp: 0, cls: 0, longTasks: [], events: [] };
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) window.__perf.lcp = entry.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__perf.cls += entry.value;
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) window.__perf.longTasks.push([entry.startTime, entry.duration]);
  }).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver(list => {
    for (const entry of list.getEntries()) window.__perf.events.push([entry.name, entry.duration]);
  }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
};

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const pick = q => sorted.length ? sorted[Math.min(sorted.length - 1, Math.round(q * (sorted.length - 1)))] : 0;
  const mean = sorted.reduce((a, b) => a + b, 0) / (sorted.length || 1);
  return { n: sorted.length, p50: +pick(0.5).toFixed(1), p95: +pick(0.95).toFixed(1), mean: +mean.toFixed(1) };
}

let contextSeq = 0;

async function measure(browser, profile, path, withInteraction) {
  const context = await browser.newContext({
    viewport: profile.viewport, deviceScaleFactor: profile.dpr, isMobile: profile.mobile, hasTouch: profile.mobile,
    extraHTTPHeaders: { 'X-Real-IP': `198.51.100.${(++contextSeq % 250) + 1}-${Math.floor(contextSeq / 250)}` },
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Performance.enable');
  if (profile.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  if (profile.net) {
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: profile.net.latency,
      downloadThroughput: profile.net.download, uploadThroughput: profile.net.upload,
    });
  }
  let transfer = 0;
  cdp.on('Network.loadingFinished', event => { transfer += event.encodedDataLength; });
  await page.addInitScript(OBSERVER);
  const start = Date.now();
  await page.goto(base + path, { waitUntil: 'load', timeout: 120000 });
  const loadMs = Date.now() - start;
  await page.waitForTimeout(1500);
  const nav = await page.evaluate(() => {
    const [entry] = performance.getEntriesByType('navigation');
    return { ttfb: entry.responseStart, dcl: entry.domContentLoadedEventEnd, load: entry.loadEventEnd };
  });
  const perf = await page.evaluate(() => window.__perf);
  const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const tbt = perf.longTasks.reduce((sum, [, duration]) => sum + Math.max(0, duration - 50), 0);
  const result = {
    ttfb: nav.ttfb, dcl: nav.dcl, load: nav.load, wall: loadMs, lcp: perf.lcp, cls: perf.cls,
    tbt, longTasks: perf.longTasks.length, transferKB: transfer / 1024,
    heapMB: (metrics.JSHeapUsedSize ?? 0) / 1048576, nodes: metrics.Nodes ?? 0,
    scriptMs: (metrics.ScriptDuration ?? 0) * 1000, layoutMs: (metrics.LayoutDuration ?? 0) * 1000,
    styleMs: (metrics.RecalcStyleDuration ?? 0) * 1000,
  };
  if (withInteraction) {
    const input = page.locator('input[type="search"], input[name="q"]').first();
    if (await input.count()) {
      // First visits open the What's new tour as a modal; close it the way a visitor would.
      for (let i = 0; i < 3 && await page.locator('dialog[open]').count(); i++) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
      result.tourShown = 1;
      const before = (await page.evaluate(() => window.__perf.events.length));
      await input.click();
      await input.pressSequentially('discord', { delay: 120 });
      await page.waitForTimeout(1500);
      const events = (await page.evaluate(() => window.__perf.events)).slice(before);
      result.inputMaxMs = events.reduce((max, [, duration]) => Math.max(max, duration), 0);
      result.inputEvents = events.length;
    }
  }
  await context.close();
  return result;
}

const browser = await chromium.launch();
const report = { meta: { label, base, runs, time: new Date().toISOString(), chromium: browser.version() }, results: [] };
for (const [profileName, profile] of Object.entries(PROFILES)) {
  for (const [pageName, path] of Object.entries(PAGES)) {
    if (only && !only.includes(pageName)) continue;
    const samples = [];
    for (let run = 0; run < runs; run++) {
      try {
        samples.push(await measure(browser, profile, path, pageName === 'home'));
      } catch (error) {
        console.error(`${profileName} ${pageName} run ${run} failed: ${String(error).split('\n')[0]}`);
      }
    }
    if (!samples.length) continue;
    const summary = { profile: profileName, page: pageName, failed: runs - samples.length };
    for (const key of Object.keys(samples[0])) summary[key] = stats(samples.map(sample => sample[key] ?? 0));
    report.results.push(summary);
    const s = summary;
    console.log(`${profileName.padEnd(10)} ${pageName.padEnd(15)} n=${runs} ttfb=${s.ttfb.p50} lcp=${s.lcp.p50}/${s.lcp.p95} tbt=${s.tbt.p50} cls=${s.cls.p50} script=${s.scriptMs.p50} layout=${s.layoutMs.p50} kb=${s.transferKB.p50} heap=${s.heapMB.p50} nodes=${s.nodes.p50}${s.inputMaxMs ? ` inputMax=${s.inputMaxMs.p50}` : ''}`);
  }
}
await browser.close();
if (out) {
  const file = join(out, `browser-${label}-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(report));
  console.log('wrote', file);
}
