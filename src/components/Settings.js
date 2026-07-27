import { getState, setState, resetState } from '../state.js';
import { updateNavbarProgress } from './Navbar.js';
import { renderSidebar } from './Sidebar.js';

export function openSettings() {
  const state = getState();
  const container = document.getElementById('modal-container');
  if (!container) return;

  container.innerHTML = `
    <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem;">
      <div class="card" style="max-width: 420px; width: 100%; border-color: var(--accent-blue);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;">
          <h2 style="margin: 0;">Settings</h2>
          <button id="settings-close" class="btn btn-ghost" aria-label="Close"><i data-lucide="x"></i></button>
        </div>

        <label style="display: block; color: var(--text-secondary); margin-bottom: 0.35rem;">Display name</label>
        <input id="settings-username" type="text" value="${escapeAttr(state.username)}" maxlength="24"
          style="width: 100%; background: var(--bg-secondary); border: 1px solid var(--border); color: var(--text-primary); padding: 0.65rem; border-radius: var(--radius-sm); font-family: 'JetBrains Mono', monospace; margin-bottom: 1rem;" />

        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.75rem; margin-bottom: 1rem; font-size: 0.9rem;">
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">Level</span><span>${state.level}</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">XP</span><span>${state.xp}</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">Lessons</span><span>${(state.lessonsCompleted || []).length}/6</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">Projects</span><span>${(state.projectsCompleted || []).length}/3</span></div>
          <div style="display: flex; justify-content: space-between;"><span style="color: var(--text-secondary);">Streak</span><span>${state.streakDays || 0} days</span></div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.5rem;">
          <button id="settings-save" class="btn btn-primary" style="width: 100%;">Save Changes</button>
          <button id="settings-reset" class="btn btn-secondary" style="width: 100%; border-color: var(--accent-red); color: var(--accent-red);">Reset All Progress</button>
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
      window.showToast?.('Name must be at least 2 characters', 'error');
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
    window.showToast?.('Settings saved', 'success');
    close();
  });

  document.getElementById('settings-reset')?.addEventListener('click', () => {
    if (!confirm('Reset all XP, lessons, projects, and badges? This cannot be undone.')) return;
    resetState();
  });
}

function escapeAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}
