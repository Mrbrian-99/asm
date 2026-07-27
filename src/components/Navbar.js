import { getLocale, applyLocale, t } from '../i18n/index.js';

export function renderNavbar() {
  const locale = getLocale();
  const enActive = locale === 'en';
  const frActive = locale === 'fr';

  return `
    <div style="display: flex; align-items: center; gap: 1rem;">
      <a href="#/" style="display: flex; align-items: center; gap: 0.5rem; text-decoration: none;">
        <span style="font-family: 'JetBrains Mono', monospace; font-size: 1.5rem; font-weight: bold; color: var(--accent-green);">
          &gt;_
        </span>
        <span style="font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">
          ASM Quest
        </span>
      </a>
    </div>
    
    <div style="display: flex; align-items: center; gap: 1.25rem;">
      <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
        <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; font-weight: 600;">
          <span style="color: var(--accent-amber);"><i data-lucide="star" style="width: 14px; height: 14px;"></i> ${t('nav.level')} <span id="nav-level-display">1</span></span>
          <span style="color: var(--text-secondary);">|</span>
          <span style="color: var(--accent-green);"><span id="nav-xp-display">0</span> XP</span>
        </div>
        <div style="width: 150px; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
          <div id="nav-xp-progress" style="height: 100%; width: 0%; background: linear-gradient(90deg, var(--accent-blue), var(--accent-green)); transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div id="nav-lang-toggle" role="group" aria-label="Language" style="display: flex; align-items: center; gap: 0.25rem; font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; font-weight: 700;">
        <button type="button" class="btn btn-ghost" data-locale="en" aria-pressed="${enActive}"
          style="padding: 0.25rem 0.5rem; min-width: 0; color: ${enActive ? 'var(--accent-green)' : 'var(--text-secondary)'}; ${enActive ? 'border-bottom: 2px solid var(--accent-green);' : ''}">EN</button>
        <span style="color: var(--text-secondary);">|</span>
        <button type="button" class="btn btn-ghost" data-locale="fr" aria-pressed="${frActive}"
          style="padding: 0.25rem 0.5rem; min-width: 0; color: ${frActive ? 'var(--accent-green)' : 'var(--text-secondary)'}; ${frActive ? 'border-bottom: 2px solid var(--accent-green);' : ''}">FR</button>
      </div>
      
      <button class="btn btn-ghost" id="nav-settings-btn" title="${t('nav.settings')}">
        <i data-lucide="settings"></i>
      </button>
    </div>
  `;
}

export function bindNavbarEvents() {
  const btn = document.getElementById('nav-settings-btn');
  if (btn && btn.dataset.bound !== '1') {
    btn.dataset.bound = '1';
    btn.addEventListener('click', async () => {
      const { openSettings } = await import('./Settings.js');
      openSettings();
    });
  }

  const lang = document.getElementById('nav-lang-toggle');
  if (lang && lang.dataset.bound !== '1') {
    lang.dataset.bound = '1';
    lang.addEventListener('click', (e) => {
      const target = e.target.closest('[data-locale]');
      if (!target) return;
      const next = target.dataset.locale;
      if (next === getLocale()) return;
      applyLocale(next);
    });
  }
}

export function updateNavbarProgress() {
  let state = { xp: 0, level: 1 };
  try {
    const raw = localStorage.getItem('asm_quest_state');
    if (raw) state = { ...state, ...JSON.parse(raw) };
  } catch {
    // keep defaults
  }

  const levelDisplay = document.getElementById('nav-level-display');
  const xpDisplay = document.getElementById('nav-xp-display');
  const progressFill = document.getElementById('nav-xp-progress');

  if (levelDisplay) levelDisplay.textContent = state.level ?? 1;
  if (xpDisplay) xpDisplay.textContent = state.xp ?? 0;

  if (progressFill) {
    const xpInLevel = (state.xp ?? 0) % 200;
    const progressPercent = (xpInLevel / 200) * 100;
    progressFill.style.width = `${progressPercent}%`;
  }

  bindNavbarEvents();
}
