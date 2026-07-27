import { router } from './router.js';
import { renderNavbar, updateNavbarProgress } from './components/Navbar.js';
import { renderSidebar } from './components/Sidebar.js';
import { getState, initBadgeCheckInterval, setState } from './state.js';
import { getLocale, t } from './i18n/index.js';

document.addEventListener('DOMContentLoaded', () => {
  try {
    const state = getState();
    document.documentElement.lang = getLocale();

    if (state.username === 'Learner') {
      renderSigninModal();
    }

    const navbar = document.getElementById('navbar');
    const sidebar = document.getElementById('sidebar');
    if (navbar) navbar.innerHTML = renderNavbar();
    if (sidebar) sidebar.innerHTML = renderSidebar();

    if (window.lucide) {
      window.lucide.createIcons();
    }

    updateNavbarProgress();

    window.addEventListener('hashchange', router);
    router();

    initBadgeCheckInterval();
  } catch (e) {
    console.error('App bootstrap failed:', e);
    const app = document.getElementById('app');
    if (app) {
      app.innerHTML = `<div class="card"><h2>${t('common.startupError')}</h2><pre class="code-block">${e.message}</pre></div>`;
    }
  }
});

// Expose a global toast notification function
window.showToast = function(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) {
    console.log(`[toast:${type}]`, message);
    return;
  }
  const toast = document.createElement('div');
  
  let borderColor = 'var(--border)';
  if (type === 'success') borderColor = 'var(--accent-green)';
  if (type === 'error') borderColor = 'var(--accent-red)';
  if (type === 'warning') borderColor = 'var(--accent-amber)';
  
  toast.style.cssText = `
    background: var(--bg-card);
    border: 1px solid ${borderColor};
    color: var(--text-primary);
    padding: 1rem 1.5rem;
    border-radius: var(--radius-sm);
    box-shadow: 0 4px 12px rgba(0,0,0,0.5);
    animation: slideInRight 0.3s ease forwards;
    display: flex;
    align-items: center;
    gap: 10px;
  `;
  
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle';
  if (type === 'error') iconName = 'alert-octagon';
  if (type === 'warning') iconName = 'alert-triangle';

  const safeMessage = String(message ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  toast.innerHTML = `
    <i data-lucide="${iconName}" style="color: ${borderColor};"></i>
    <span>${safeMessage}</span>
  `;
  
  container.appendChild(toast);
  if (window.lucide) window.lucide.createIcons({ root: toast });
  
  setTimeout(() => {
    toast.style.animation = 'slideOutRight 0.3s ease forwards';
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3000);
};

// CSS for toasts
const style = document.createElement('style');
style.innerHTML = `
@keyframes slideInRight {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}
@keyframes slideOutRight {
  from { transform: translateX(0); opacity: 1; }
  to { transform: translateX(100%); opacity: 0; }
}
`;
document.head.appendChild(style);

// Sign-in logic
function renderSigninModal() {
  const container = document.getElementById('modal-container');
  container.innerHTML = `
    <div style="position: fixed; inset: 0; background: var(--bg-primary); z-index: 3000; display: flex; align-items: center; justify-content: center;">
      <div class="card" style="text-align: center; max-width: 400px; width: 100%; padding: 3rem 2rem; border-color: var(--accent-green); box-shadow: 0 0 40px rgba(0, 255, 136, 0.1);">
        <div style="font-size: 4rem; color: var(--accent-green); margin-bottom: 1rem;">
          <i data-lucide="terminal" style="width: 80px; height: 80px;"></i>
        </div>
        <h2 class="glow-text" style="color: var(--text-primary); margin-bottom: 0.5rem;">${t('signin.title')}</h2>
        <p style="color: var(--text-secondary); margin-bottom: 2rem;">${t('signin.subtitle')}</p>
        
        <input type="text" id="signin-username" placeholder="${t('signin.placeholder')}" style="width: 100%; background: var(--bg-secondary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.75rem; font-family: 'JetBrains Mono', monospace; font-size: 1.2rem; margin-bottom: 1.5rem; text-align: center; border-radius: var(--radius-sm);" autocomplete="off" />
        
        <button id="signin-btn" class="btn btn-primary" style="width: 100%; font-size: 1.1rem; padding: 0.75rem;">${t('signin.button')}</button>
      </div>
    </div>
  `;
  
  if (window.lucide) window.lucide.createIcons();
  
  const input = document.getElementById('signin-username');
  const btn = document.getElementById('signin-btn');
  
  const handleSignin = () => {
    const val = input.value.trim();
    if (val.length < 2) {
      window.showToast(t('signin.tooShort'), 'error');
      return;
    }
    
    setState({ username: val });
    container.innerHTML = '';
    window.showToast(t('signin.welcome', { name: val }), 'success');
    if (window.location.hash === '#/' || window.location.hash === '') {
      router();
    }
  };
  
  btn.addEventListener('click', handleSignin);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSignin();
  });
}

