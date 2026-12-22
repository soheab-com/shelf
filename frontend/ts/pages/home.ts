import { repositorySearch } from '../components/repository-search.js';
import { onPage, onPageLeave } from '../core/page.js';
import { visit } from '../navigation/visit.js';
import { emptyShelf } from './home-shelf.js';
import { suggest } from './home-suggestions.js';

onPageLeave(emptyShelf);
onPage(signal => {
  // Already done when Home was loaded in full, but not when it opened in place.
  suggest();
  const search = document.querySelector<HTMLInputElement>('[data-open-repository]');
  if (search) repositorySearch(search, signal, match => void visit(new URL(match.href, location.href)));
});
