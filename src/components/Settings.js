import { getState, setState, resetState } from '../state.js';
import { updateNavbarProgress } from './Navbar.js';
import { renderSidebar } from './Sidebar.js';
import { t } from '../i18n/index.js';

export function openSettings() {
  const state = getState();
  const container = document.getElementById('modal-container');
  if (!container) return;

  container.innerHTML = `
    <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="max-width: 420px; width: 100%; border-color: var(--accent-blue);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h2 style="margin: 0;">${t('settings.title')}</h2>
          <button id="settings-close" class="btn btn-ghost" aria-label="${t('settings.close')}"><i data-lucide="x"></i></button>
        </div>

        <label style="display: block; color: var(--text-secondary); margin-bottom: 0.35rem;">${t('settings.displayName')}</label>
        <input id="settings-username" type="text" value="${escapeAttr(state.username)}" maxlength="24"
          style="width: 100%; background: var(--bg-secondary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.65rem; border-radius: var(--radius-sm); font-family: 'JetBrains Mono', monospace; margin-bottom: 1rem;" />

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.75rem; margin-bottom: 1rem; font-size: 0.9rem;">
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">${t('settings.level')}</span><span>${state.level}</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">${t('settings.xp')}</span><span>${state.xp}</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">${t('settings.lessons')}</span><span>${(state.lessonsCompleted || []).length}/6</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">${t('settings.projects')}</span><span>${(state.projectsCompleted || []).length}/3</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">${t('settings.streak')}</span><span>${t('settings.days', { n: state.streakDays || 0 })}</span></div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <button id="settings-save" class="btn btn-primary" style="width: 100%;">${t('settings.save')}</button>
          <button id="settings-reset" class="btn btn-secondary" style="width: 100%; border-color: var(--accent-red); color: var(--accent-red);">${t('settings.reset')}</button>
        </div>
      </div>
    </div>
  `;

  if (window.lucide) window.lucide.createIcons({ root: container });

  const close = () => { container.innerHTML = ''; };
  document.getElementById('settings-close')?.addEventListener('click', close);
  container.firstElementChild?.addEventListener('click', (e) => {
    if (e.target === container.firstElementChild) close();
  });

  document.getElementById('settings-save')?.addEventListener('click', async () => {
    const input = document.getElementById('settings-username');
    const name = (input?.value || '').trim();
    if (name.length < 2) {
      window.showToast?.(t('settings.nameTooShort'), 'error');
      return;
    }
    setState({ username: name });
    updateNavbarProgress();
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.innerHTML = renderSidebar();
      if (window.lucide) window.lucide.createIcons({ root: sidebar });
    }
    const { router } = await import('../router.js');
    router();
    window.showToast?.(t('settings.saved'), 'success');
    close();
  });

  document.getElementById('settings-reset')?.addEventListener('click', () => {
    if (!confirm(t('settings.resetConfirm'))) return;
    resetState();
  });
}

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}
