/** Settings → Discord embeds and Share images: pick a library by searching instead of from one long list. */
import { repositorySearch } from '../components/repository-search.js';
import { onPage } from '../core/page.js';

onPage(signal => {
  const search = document.querySelector<HTMLInputElement>('[data-sharing-picker] input');
  const select = document.querySelector<HTMLSelectElement>('[data-sharing-native] select');
  if (!search || !select) return;
  search.addEventListener('focus', () => search.select(), { signal });
  repositorySearch(search, signal, match => {
    const id = String(match.id);
    if (![...select.options].some(option => option.value === id)) return;
    search.value = match.repo;
    select.value = id;
    select.form!.requestSubmit();
  });
});
