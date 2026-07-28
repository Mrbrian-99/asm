import { t } from './i18n/index.js';

const CHUNK_RELOAD_KEY = 'asm_quest_chunk_reload';

function isChunkLoadError(err) {
  const msg = String(err?.message || err || '');
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk [\d]+ failed/i.test(msg);
}

/** After a Vercel deploy, hashed chunks change; cached entry JS still asks for old files. */
function reloadForStaleChunks() {
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
  } catch {
    // still attempt one reload
  }
  window.location.reload();
  return true;
}

function clearChunkReloadFlag() {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    /* ignore */
  }
}

export const routes = {
  '/': () => import('./pages/Home.js').then(m => m.default()),
  '/lesson/:id': (params) => import('./pages/Lesson.js').then(m => m.default(params.id)),
  '/editor': () => import('./pages/Editor.js').then(m => m.default()),
  '/games': () => import('./pages/Games.js').then(m => m.default()),
  '/games/:id': (params) => import('./pages/Games.js').then(m => m.renderGame(params.id)),
  '/projects': () => import('./pages/Projects.js').then(m => m.default()),
  '/projects/:id': (params) => import('./pages/Projects.js').then(m => m.renderProject(params.id)),
  '/leaderboard': () => import('./pages/Leaderboard.js').then(m => m.default()),
  '/advanced': () => import('./pages/Advanced.js').then(m => m.default())
};

let routeToken = 0;

export async function router() {
  const rawHash = window.location.hash.slice(1) || '/';
  const hash = rawHash.split('?')[0] || '/';
  const appElement = document.getElementById('app');

  if (!appElement) {
    console.error('Router: #app element missing');
    return;
  }

  // Keep sidebar active states in sync with navigation
  try {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      const { renderSidebar } = await import('./components/Sidebar.js');
      sidebar.innerHTML = renderSidebar();
      if (window.lucide) window.lucide.createIcons({ root: sidebar });
    }
  } catch (e) {
    if (isChunkLoadError(e) && reloadForStaleChunks()) return;
    console.warn('Sidebar refresh failed:', e);
  }

  let matchedRoute = null;
  let params = {};

  // Prefer more specific routes (longer patterns) first
  const sortedRoutes = Object.entries(routes).sort((a, b) => b[0].length - a[0].length);

  for (const [routePattern, handler] of sortedRoutes) {
    const regexPattern = routePattern.replace(/:[a-zA-Z]+/g, '([^/]+)');
    const regex = new RegExp(`^${regexPattern}$`);
    const match = hash.match(regex);

    if (match) {
      matchedRoute = handler;
      const paramNames = (routePattern.match(/:[a-zA-Z]+/g) || []).map(n => n.slice(1));
      paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      break;
    }
  }

  const thisToken = ++routeToken;

  if (matchedRoute) {
    try {
      appElement.innerHTML = `<div class="loader">${t('common.loading')}</div>`;
      const content = await matchedRoute(params);

      // Stale navigation — a newer route already started
      if (thisToken !== routeToken) return;

      clearChunkReloadFlag();

      if (typeof content === 'string') {
        appElement.innerHTML = content;
      } else if (content instanceof HTMLElement) {
        appElement.innerHTML = '';
        appElement.appendChild(content);
      } else if (content == null) {
        appElement.innerHTML = `
          <div class="card">
            <h2>${t('common.emptyPage')}</h2>
            <p>${t('common.emptyPageDesc')}</p>
            <a href="#/" class="btn btn-primary">${t('common.goDashboard')}</a>
          </div>
        `;
      } else {
        appElement.innerHTML = String(content);
      }

      if (window.lucide) {
        window.lucide.createIcons({ root: appElement });
      }
    } catch (e) {
      if (thisToken !== routeToken) return;
      console.error('Route error:', e);

      if (isChunkLoadError(e) && reloadForStaleChunks()) {
        appElement.innerHTML = `<div class="loader">${t('common.staleChunk')}</div>`;
        return;
      }

      const message = escapeHtml(e?.message || String(e));
      const chunkHint = isChunkLoadError(e)
        ? `<button class="btn btn-primary" style="margin-top: 1rem; margin-right: 0.5rem;" onclick="location.reload()">${t('common.reloadApp')}</button>`
        : '';
      appElement.innerHTML = `
        <div class="card" style="border-color: var(--accent-red);">
          <h2 style="color: var(--accent-red);"><i data-lucide="alert-triangle"></i> ${t('common.pageError')}</h2>
          <p>${t('common.pageErrorDesc')}</p>
          <pre class="code-block">${message}</pre>
          ${chunkHint}
          <a href="#/" class="btn btn-primary" style="margin-top: 1rem;">${t('common.goDashboard')}</a>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons({ root: appElement });
    }
  } else {
    appElement.innerHTML = `
      <div class="card">
        <h2><i data-lucide="map-pin-off"></i> ${t('common.notFound')}</h2>
        <p>${t('common.notFoundDesc')}</p>
        <br/>
        <a href="#/" class="btn btn-primary">${t('common.goDashboard')}</a>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons({ root: appElement });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
