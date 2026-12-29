/** Pictures that go along with feedback: chosen, dropped or pasted, and made smaller here before they are sent. */
const LIMIT = 3, SIDE = 1800;

async function shrink(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d')!;
  // What is see-through would turn black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No picture.')), 'image/jpeg', .88));
}

/** Returns the pictures that are in the form now, and a way to empty it. */
export function mountPictures(form: HTMLFormElement): { files(): Blob[]; clear(): void } {
  const input = form.querySelector<HTMLInputElement>('input[type=file]')!;
  const list = form.querySelector<HTMLElement>('[data-picture-list]')!;
  const note = form.querySelector<HTMLElement>('[data-picture-note]')!;
  const adder = input.closest<HTMLElement>('label')!;
  const chosen = new Map<HTMLElement, Blob>();
  const say = (text: string): void => { note.textContent = text; };

  function remove(item: HTMLElement): void {
    URL.revokeObjectURL(item.querySelector('img')!.src);
    chosen.delete(item);
    item.remove();
    adder.hidden = chosen.size >= LIMIT;
  }
  async function add(files: Iterable<File>): Promise<void> {
    say('');
    for (const file of files) {
      if (!file.type.startsWith('image/')) { say('Only pictures can be added.'); continue; }
      if (chosen.size >= LIMIT) { say(`You can add ${LIMIT} pictures.`); break; }
      let blob: Blob;
      try { blob = await shrink(file); } catch { say('Your browser can’t open that picture. Try a PNG or JPEG.'); continue; }
      // Another one can have arrived while this one was made smaller.
      if (chosen.size >= LIMIT) break;
      const item = document.createElement('li'), picture = new Image(), button = document.createElement('button');
      picture.src = URL.createObjectURL(blob);
      picture.alt = file.name || 'Pasted picture';
      button.type = 'button';
      button.textContent = '×';
      button.setAttribute('aria-label', `Remove ${picture.alt}`);
      button.addEventListener('click', () => {
        remove(item);
        input.focus();
      });
      item.append(picture, button);
      list.append(item);
      chosen.set(item, blob);
      adder.hidden = chosen.size >= LIMIT;
    }
  }
  input.addEventListener('change', () => {
    const files = [...input.files ?? []];
    // Emptied, so the same file can be chosen again after it was removed.
    input.value = '';
    void add(files);
  });
  form.addEventListener('paste', event => {
    const files = [...event.clipboardData?.files ?? []];
    if (!files.length) return;
    event.preventDefault();
    void add(files);
  });
  form.addEventListener('dragover', event => { if (event.dataTransfer?.types.includes('Files')) event.preventDefault(); });
  form.addEventListener('drop', event => {
    if (!event.dataTransfer?.files.length) return;
    event.preventDefault();
    void add(event.dataTransfer.files);
  });
  return {
    files: () => [...chosen.values()],
    clear() {
      for (const item of [...chosen.keys()]) remove(item);
      say('');
    },
  };
}
