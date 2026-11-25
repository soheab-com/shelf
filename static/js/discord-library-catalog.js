import { BottomSheet } from './components/bottom-sheet.js';
const panel = document.getElementById('catalog-filters');
const opener = document.getElementById('open-catalog-filters');
const close = document.getElementById('close-catalog-filters');
const handle = document.getElementById('catalog-filter-handle');
const backdrop = document.getElementById('catalog-filter-backdrop');
if (panel && opener instanceof HTMLButtonElement && close instanceof HTMLButtonElement
    && handle instanceof HTMLButtonElement && backdrop instanceof HTMLButtonElement) {
    const breakpoint = '(max-width: 720px)';
    const media = matchMedia(breakpoint);
    panel.hidden = media.matches;
    handle.hidden = false;
    const sheet = new BottomSheet(panel, {
        breakpoint,
        handle,
        backdrop,
        labelledBy: 'catalog-filter-title',
        initialFocus: close,
        snapPoints: [0.66, 0.92, 1],
        initialSnap: 0.92,
    });
    const updateLayout = () => {
        opener.hidden = !media.matches;
        close.hidden = !media.matches;
        if (media.matches) {
            void sheet.close({ animate: false });
        }
        else {
            sheet.open();
        }
    };
    updateLayout();
    media.addEventListener('change', updateLayout);
    opener.addEventListener('click', () => {
        sheet.open();
        sheet.animateEntrance();
    });
    close.addEventListener('click', () => void sheet.dismiss());
}
