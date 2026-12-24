/** Everything Shelf does after the page is drawn. Features register themselves in `core/page.ts`. */
import './core/pointer-focus.js';
import './appearance/holographic.js';
import './components/controls.js';
import './components/describe-box.js';
import './components/dialogs.js';
import './components/favorites.js';
import './components/health-history.js';
import './components/popovers.js';
import './components/peek.js';
import './components/tips.js';
import './components/lightbox.js';
import './components/media.js';
import './components/banner-art.js';
import './components/menus.js';
import './components/notice.js';
import './components/person-sheet.js';
import './components/scenes.js';
import './components/share.js';
import './components/tour.js';
import './navigation/material-header.js';
import './navigation/navbar.js';
import './navigation/section-tabs.js';
import './account/activity.js';
import './pages/activity-calendar.js';
import './pages/admin.js';
import './pages/catalog.js';
import './pages/catalog-search.js';
import './pages/compare.js';
import './pages/design.js';
import './pages/features.js';
import './pages/health.js';
import './pages/home.js';
import './pages/library.js';
import './pages/navbar-order.js';
import './pages/presets.js';
import './pages/reset-settings.js';
import './pages/settings.js';
import './pages/understood.js';
import './core/usage.js';
import './core/here.js';
import './pages/sharing.js';
import './reviews/invitation.js';
import './reviews/preview-trial.js';
import './reviews/votes.js';
import './reviews/write.js';
import { onContent, onPage, showPage } from './core/page.js';
import { configureSync } from './core/preferences.js';
import { renderRelativeTimes } from './core/time.js';
import { rememberFirstPage } from './navigation/pages.js';
import { restoreAfterReload } from './navigation/scroll.js';
import { watchScan } from './navigation/visit.js';
// Last, so every feature sees a click before it becomes a visit.
import './navigation/links.js';

onContent(renderRelativeTimes);
onPage(configureSync);

// Safari ignores the viewport's zoom limits. Visitors can allow pinching in Settings.
document.addEventListener('gesturestart', event => {
  if (!document.documentElement.hasAttribute('data-catalog-touch-zoom')) event.preventDefault();
});

if (!document.body.hasAttribute('data-catalog-busy')) rememberFirstPage();
showPage();
watchScan();
restoreAfterReload();
