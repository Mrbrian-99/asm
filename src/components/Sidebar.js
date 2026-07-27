import { t } from '../i18n/index.js';

export function renderSidebar() {
  const hash = window.location.hash || '#/';
  
  const isActive = (path) => {
    const current = hash.split('?')[0] || '#/';
    if (path === '#/') return current === '#/' || current === '';
    if (path === '#/projects' || path === '#/games') {
      return current === path;
    }
    return current === path || current.startsWith(path + '/');
  };
  
  const renderItem = (path, icon, text) => `
    <a href="${path}" class="sidebar-item ${isActive(path) ? 'active' : ''}">
      <i data-lucide="${icon}" class="sidebar-item-icon"></i>
      <span>${text}</span>
    </a>
  `;

  return `
    <div style="padding: 0 1.5rem 2rem 1.5rem;">
      <a href="#/" class="sidebar-item ${isActive('#/') ? 'active' : ''}">
        <i data-lucide="layout-dashboard" class="sidebar-item-icon"></i>
        <span>${t('sidebar.dashboard')}</span>
      </a>
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">${t('sidebar.learn')}</div>
      ${renderItem('#/lesson/registers', 'cpu', t('sidebar.registers'))}
      ${renderItem('#/lesson/stack', 'layers', t('sidebar.stack'))}
      ${renderItem('#/lesson/arithmetic', 'calculator', t('sidebar.arithmetic'))}
      ${renderItem('#/lesson/bitwise', 'binary', t('sidebar.bitwise'))}
      ${renderItem('#/lesson/strings', 'type', t('sidebar.strings'))}
      ${renderItem('#/lesson/fileio', 'file-code', t('sidebar.fileio'))}
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">${t('sidebar.practice')}</div>
      ${renderItem('#/projects', 'hammer', t('sidebar.allProjects'))}
      ${renderItem('#/projects/xor', 'lock', t('sidebar.xor'))}
      ${renderItem('#/projects/converter', 'arrow-left-right', t('sidebar.converter'))}
      ${renderItem('#/projects/sorter', 'bar-chart-2', t('sidebar.sorter'))}
    </div>
    
    <div class="sidebar-section">
      <div class="sidebar-title">${t('sidebar.play')}</div>
      ${renderItem('#/games', 'gamepad-2', t('sidebar.miniGames'))}
      ${renderItem('#/leaderboard', 'trophy', t('sidebar.leaderboard'))}
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">${t('sidebar.advanced')}</div>
      ${renderItem('#/advanced', 'terminal', t('sidebar.demos'))}
    </div>
    
    <div class="sidebar-section" style="margin-top: 2rem;">
      ${renderItem('#/editor', 'code-2', t('sidebar.playground'))}
    </div>
  `;
}
