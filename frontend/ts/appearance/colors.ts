type Rgb = [number, number, number];

const fromHex = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
const toHex = (rgb: Rgb): string => '#' + rgb.map(value => Math.round(value * 255).toString(16).padStart(2, '0')).join('');

/** WCAG relative luminance. */
function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(value => (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
}

function fromHsl(hue: number, saturation: number, lightness: number): Rgb {
  const s = saturation / 100, l = lightness / 100;
  const channel = (n: number): number => {
    const k = (n + hue / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

/** Black or white, whichever reads better on `hex`. */
export function textOn(hex: string): string {
  const light = luminance(fromHex(hex)) + .05;
  return light / .05 > 1.05 / light ? '#060607' : '#ffffff';
}

/** The Material palette that grows from one colour. */
export function palette(hex: string): Record<'--seed' | '--petal' | '--spark', string> {
  const [r, g, b] = fromHex(hex);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), range = max - min;
  let hue = 0;
  if (range) hue = 60 * (max === r ? ((g - b) / range) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4);
  hue = (hue + 360) % 360;
  let lightness = (max + min) / 2 * 100;
  const saturation = range ? range / (1 - Math.abs(2 * lightness / 100 - 1)) * 100 : 0;
  // Seed text sits on white and on the pale petal, so it must pass 4.5:1 against the petal.
  const petal = fromHsl(hue, Math.min(saturation, 85), 90);
  const pale = luminance(petal) + .05;
  while (lightness > 5 && pale / (luminance(fromHsl(hue, saturation, lightness)) + .05) < 4.6) lightness -= 1;
  return {
    '--seed': toHex(fromHsl(hue, saturation, lightness)),
    '--petal': toHex(petal),
    '--spark': toHex(fromHsl((hue + 45) % 360, Math.min(saturation, 70), 86)),
  };
}
