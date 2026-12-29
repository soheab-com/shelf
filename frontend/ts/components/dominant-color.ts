/** The color a picture has most of, for the band over a profile. Pictures of hosts that keep them closed have none. */
const SIDE = 32;
const known = new Map<string, Promise<string>>();

function measure(image: HTMLImageElement): string {
  const canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, SIDE, SIDE);
  const { data } = context.getImageData(0, 0, SIDE, SIDE);
  // Colors that are nearly the same count together, and the answer is the middle of the largest group.
  const groups = new Map<number, [count: number, red: number, green: number, blue: number]>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = (data[i] >> 5) << 6 | (data[i + 1] >> 5) << 3 | data[i + 2] >> 5;
    const group = groups.get(key) ?? [0, 0, 0, 0];
    group[0]++;
    for (let part = 0; part < 3; part++) group[part + 1] += data[i + part];
    groups.set(key, group);
  }
  const largest = [...groups.values()].sort((a, b) => b[0] - a[0])[0];
  if (!largest) throw new Error('The picture is empty');
  return `rgb(${largest.slice(1).map(sum => Math.round(sum / largest[0])).join(' ')})`;
}

export function dominantColor(src: string): Promise<string> {
  let color = known.get(src);
  if (!color) {
    const image = Object.assign(new Image(), { crossOrigin: 'anonymous', referrerPolicy: 'no-referrer', src });
    color = image.decode().then(() => measure(image));
    known.set(src, color);
  }
  return color;
}
