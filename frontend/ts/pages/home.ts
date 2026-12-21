import { repositorySearch } from '../components/repository-search.js';
import { onPage } from '../core/page.js';
import { visit } from '../navigation/visit.js';
import { suggest } from './home-suggestions.js';

onPage(signal => {
  // Already done when Home was loaded in full, but not when it opened in place.
  suggest();
  const search = document.querySelector<HTMLInputElement>('[data-open-repository]');
  if (search) repositorySearch(search, signal, match => void visit(new URL(match.href, location.href)));
});
