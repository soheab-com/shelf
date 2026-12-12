// WebKit browser lab metrics + cross-profile UI functional verification for Shelf.
// Note: WebKit does not expose Chromium CDP (no CPU/network throttling, no JSHeapUsedSize,
// ScriptDuration, LayoutDuration, or longtask observer). Unthrottled viewport profiles only.
import { webkit, chromium } from 'playwright';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

function findWebKitExecutable() {
  const defaultPath = webkit.executablePath();
  if (existsSync(defaultPath)) return undefined;
  const cacheDir = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(cacheDir)) return undefined;
  const dirs = readdirSync(cacheDir)
    .filter(name => /^webkit-\d+$/.test(name))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
  for (const dir of dirs) {
    const candidate = join(cacheDir, dir, 'pw_run.sh');
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
}

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, value, index, all) => {
  if (value.startsWith('--')) acc.push([value.slice(2), all[index + 1]]);
  return acc;
}, []));
const base = args.base;
const label = args.label ?? 'webkit';
const runs = Number(args.runs ?? 5);
const out = (args.out ?? '').replace(/^~/, homedir());

const PROFILES = {
  'phone-unthrottled': { viewport: { width: 390, height: 844 }, dpr: 3, mobile: true },
  desktop: { viewport: { width: 1366, height: 900 }, dpr: 1, mobile: false },
};
const PAGES = {
  home: '/',
  search: '/?q=voice',
  library: '/library/discordjs/discord.js',
  'library-health': '/library/Rapptz/discord.py/health',
  'library-features': '/library/Rapptz/discord.py/features',
  about: '/about',
  news: '/news',
  settings: '/settings/look',
};

let contextSeq = 0;
const nextIpHeader = () => ({ 'X-Real-IP': `198.51.101.${(++contextSeq % 250) + 1}-${Math.floor(contextSeq / 250)}` });

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const pick = q => sorted.length ? sorted[Math.min(sorted.length - 1, Math.round(q * (sorted.length - 1)))] : 0;
  const mean = sorted.reduce((a, b) => a + b, 0) / (sorted.length || 1);
  return { n: sorted.length, p50: +pick(0.5).toFixed(1), p95: +pick(0.95).toFixed(1), mean: +mean.toFixed(1) };
}

async function measureWebKit(browser, profile, path) {
  const ctx = await browser.newContext({
    viewport: profile.viewport, deviceScaleFactor: profile.dpr, isMobile: profile.mobile, hasTouch: profile.mobile,
    extraHTTPHeaders: nextIpHeader(),
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  const start = Date.now();
  await page.goto(base + path, { waitUntil: 'load', timeout: 60000 });
  const wall = Date.now() - start;
  await page.waitForTimeout(800);
  const data = await page.evaluate(() => {
    const [nav] = performance.getEntriesByType('navigation');
    const resources = performance.getEntriesByType('resource');
    const transfer = (nav?.transferSize ?? 0) + resources.reduce((s, r) => s + (r.transferSize || 0), 0);
    const paints = Object.fromEntries(performance.getEntriesByType('paint').map(p => [p.name, p.startTime]));
    return {
      ttfb: nav?.responseStart ?? 0,
      dcl: nav?.domContentLoadedEventEnd ?? 0,
      load: nav?.loadEventEnd ?? 0,
      fcp: paints['first-contentful-paint'] ?? 0,
      transferKB: transfer / 1024,
      nodes: document.querySelectorAll('*').length,
      overflowX: document.documentElement.scrollWidth > window.innerWidth,
    };
  });
  await ctx.close();
  return { ...data, wall, pageErrors: errors.length };
}

async function verifyInteractions(browser, engineName) {
  const checks = {};
  const dCtx = await browser.newContext({ viewport: { width: 1366, height: 900 }, extraHTTPHeaders: nextIpHeader() });
  const page = await dCtx.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(String(e)));

  await page.goto(base + '/', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(400);
  for (let i = 0; i < 3 && await page.locator('dialog[open]').count(); i++) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
  }

  checks.desktopNavHeight = await page.evaluate(() => Math.round(document.querySelector('.shelf-nav')?.getBoundingClientRect().height ?? 0));
  checks.desktopMainWidth = await page.evaluate(() => Math.round(document.querySelector('main')?.getBoundingClientRect().width ?? 0));
  checks.desktopOverflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  checks.desktopIconsRendered = await page.evaluate(() => document.querySelectorAll('[data-icon] svg, [data-language-icon] svg').length);

  // Open Filters side panel on desktop
  await page.locator('#open-catalog-filters').click();
  await page.waitForTimeout(300);
  checks.desktopFilterPanel = await page.evaluate(() => {
    const p = document.getElementById('catalog-filters');
    if (!p || p.hidden) return null;
    const r = p.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), dockedRight: Math.abs(r.right - window.innerWidth) < 4 };
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  // Library Features tab: on-demand sheet + desktop side panel + keyboard + deep link
  await page.goto(base + '/library/Rapptz/discord.py/features', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(400);
  checks.initialTemplatesOnList = await page.evaluate(() => document.querySelectorAll('template[id^="feature-sheet-content-"]').length);
  const firstLink = page.locator('.feature-card__title[data-feature-sheet-open]').first();
  const firstHref = await firstLink.getAttribute('href');
  await firstLink.click();
  await page.waitForTimeout(500);
  checks.desktopFeatureSheet = await page.evaluate(() => {
    const d = document.querySelector('dialog[data-feature-sheet]');
    if (!d || !d.open) return null;
    const r = d.getBoundingClientRect();
    return {
      title: document.getElementById('feature-sheet-title')?.textContent?.trim(),
      url: location.pathname,
      w: Math.round(r.width),
      h: Math.round(r.height),
      dockedRight: Math.abs(r.right - window.innerWidth) < 4,
      bodyLen: document.querySelector('[data-feature-sheet-body]')?.textContent?.trim().length ?? 0,
    };
  });
  const titleBefore = checks.desktopFeatureSheet?.title;
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(450);
  const titleAfter = await page.evaluate(() => document.getElementById('feature-sheet-title')?.textContent?.trim());
  checks.desktopFeatureArrowSwitch = Boolean(titleBefore && titleAfter && titleBefore !== titleAfter);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  checks.desktopFeatureCloseState = await page.evaluate(() => ({
    open: Boolean(document.querySelector('dialog[data-feature-sheet]')?.open),
    path: location.pathname,
  }));
  checks.desktopFeatureCloseRestoresUrl = !checks.desktopFeatureCloseState.open && checks.desktopFeatureCloseState.path.endsWith('/features');

  if (firstHref) {
    await page.goto(base + firstHref, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(500);
    checks.deepLinkTemplates = await page.evaluate(() => document.querySelectorAll('template[id^="feature-sheet-content-"]').length);
    checks.deepLinkSheetOpen = await page.evaluate(() => Boolean(document.querySelector('dialog[data-feature-sheet]')?.open));
  }

  // Appearance settings check
  await page.goto(base + '/settings/look', { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(400);
  checks.appearancePreviewVisible = await page.evaluate(() => Boolean(document.querySelector('.appearance-preview') && document.querySelectorAll('.navbar-pos-card').length === 4));

  checks.pageErrors = pageErrors;
  await dCtx.close();

  // Mobile verification
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, extraHTTPHeaders: nextIpHeader() });
  const mPage = await mCtx.newPage();
  await mPage.goto(base + '/', { waitUntil: 'load', timeout: 60000 });
  await mPage.waitForTimeout(400);
  for (let i = 0; i < 3 && await mPage.locator('dialog[open]').count(); i++) {
    await mPage.keyboard.press('Escape');
    await mPage.waitForTimeout(250);
  }
  checks.mobileOverflowX = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  checks.mobileNavHeight = await mPage.evaluate(() => Math.round(document.querySelector('.shelf-nav')?.getBoundingClientRect().height ?? 0));
  checks.mobileMoreButton = await mPage.evaluate(() => !document.querySelector('.shelf-nav__more-wrap')?.hidden);
  await mCtx.close();

  console.log(`\n=== Functional verification (${engineName}) ===`);
  console.log(JSON.stringify(checks, null, 2));
  return checks;
}

const wkExecutable = findWebKitExecutable();
const wk = await webkit.launch(wkExecutable ? { executablePath: wkExecutable } : {});
const report = {
  meta: {
    label, base, runs, time: new Date().toISOString(), webkit: wk.version(),
    caveats: [
      'WebKit does not support Chromium CDP CPU or network throttling; profiles are viewport-only (unthrottled).',
      'WebKit does not expose CDP ScriptDuration, LayoutDuration, RecalcStyleDuration, JSHeapUsedSize, or PerformanceObserver longtask/layout-shift.',
    ],
  },
  results: [],
  checks: {},
};

for (const [profileName, profile] of Object.entries(PROFILES)) {
  for (const [pageName, path] of Object.entries(PAGES)) {
    const samples = [];
    for (let run = 0; run < runs; run++) {
      try {
        samples.push(await measureWebKit(wk, profile, path));
      } catch (err) {
        console.error(`webkit ${profileName} ${pageName} run ${run} failed: ${String(err).split('\n')[0]}`);
      }
    }
    if (!samples.length) continue;
    const summary = { profile: profileName, page: pageName, failed: runs - samples.length };
    for (const key of Object.keys(samples[0])) summary[key] = stats(samples.map(s => Number(s[key] ?? 0)));
    report.results.push(summary);
    const s = summary;
    console.log(`webkit ${profileName.padEnd(18)} ${pageName.padEnd(16)} n=${runs} ttfb=${s.ttfb.p50} fcp=${s.fcp.p50} dcl=${s.dcl.p50} load=${s.load.p50} kb=${s.transferKB.p50} nodes=${s.nodes.p50} overflowX=${s.overflowX.p95}`);
  }
}

report.checks.webkit = await verifyInteractions(wk, 'webkit');
await wk.close();

if (!args['webkit-only']) {
  const cr = await chromium.launch();
  report.checks.chromium = await verifyInteractions(cr, 'chromium');
  await cr.close();
}

if (out) {
  const file = join(out, `webkit-${label}-${Date.now()}.json`);
  writeFileSync(file, JSON.stringify(report, null, 2));
  console.log('wrote', file);
}
