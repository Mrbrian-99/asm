export function renderSidebar() {
  const hash = window.location.hash || '#/';
  
  const isActive = (path) => {
    const current = hash.split('?')[0] || '#/';
    if (path === '#/') return current === '#/' || current === '';
    // Exact match for hubs that are prefixes of child routes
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
        <span>Dashboard</span>
      </a>
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">Learn</div>
      ${renderItem('#/lesson/registers', 'cpu', 'Registers')}
      ${renderItem('#/lesson/stack', 'layers', 'The Stack')}
      ${renderItem('#/lesson/arithmetic', 'calculator', 'Arithmetic')}
      ${renderItem('#/lesson/bitwise', 'binary', 'Bitwise')}
      ${renderItem('#/lesson/strings', 'type', 'Strings')}
      ${renderItem('#/lesson/fileio', 'file-code', 'File I/O')}
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">Practice</div>
      ${renderItem('#/projects', 'hammer', 'All Projects')}
      ${renderItem('#/projects/xor', 'lock', 'XOR Cipher')}
      ${renderItem('#/projects/converter', 'arrow-left-right', 'Converter')}
      ${renderItem('#/projects/sorter', 'bar-chart-2', 'Sorter')}
    </div>
    
    <div class="sidebar-section">
      <div class="sidebar-title">Play</div>
      ${renderItem('#/games', 'gamepad-2', 'Mini Games')}
      ${renderItem('#/leaderboard', 'trophy', 'Leaderboard')}
    </div>

    <div class="sidebar-section">
      <div class="sidebar-title">Advanced</div>
      ${renderItem('#/advanced', 'terminal', 'Demos')}
    </div>
    
    <div class="sidebar-section" style="margin-top: 2rem;">
      ${renderItem('#/editor', 'code-2', 'Code Playground')}
    </div>
  `;
}
