import en from './en.js';
import fr from './fr.js';
import { setState } from '../state.js';

const catalogs = { en, fr };

function getByPath(obj, path) {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

/** Read locale from persisted state without importing state.js (avoids cycles). */
export function getLocale() {
  try {
    const raw = localStorage.getItem('asm_quest_state');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.locale === 'fr') return 'fr';
    }
  } catch {
    /* ignore */
  }
  return 'en';
}

export function t(key, vars = {}) {
  const locale = getLocale();
  let str = getByPath(catalogs[locale], key);
  if (str == null) str = getByPath(catalogs.en, key);
  if (str == null) str = key;
  if (typeof str !== 'string') return String(str);
  return str.replace(/\{(\w+)\}/g, (_, name) =>
    vars[name] != null ? String(vars[name]) : `{${name}}`
  );
}

/** Resolve bilingual `{ en, fr }` or plain string/array. */
export function pick(value, locale = getLocale()) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((v) => pick(v, locale));
  }
  if (typeof value === 'object' && ('en' in value || 'fr' in value)) {
    const chosen = value[locale] ?? value.en ?? value.fr;
    return pick(chosen, locale);
  }
  return value;
}

export function localizeLesson(lesson, locale = getLocale()) {
  if (!lesson) return lesson;
  return {
    ...lesson,
    title: pick(lesson.title, locale),
    sections: (lesson.sections || []).map((section) => ({
      ...section,
      title: pick(section.title, locale),
      content: section.content != null ? pick(section.content, locale) : section.content,
      headers: section.headers != null ? pick(section.headers, locale) : section.headers,
      rows: section.rows != null
        ? section.rows.map((row) => (Array.isArray(row) ? row.map((cell) => pick(cell, locale)) : pick(row, locale)))
        : section.rows
    }))
  };
}

export function setLocale(locale) {
  const next = locale === 'fr' ? 'fr' : 'en';
  setState({ locale: next });
  try {
    document.documentElement.lang = next;
  } catch {
    /* ignore */
  }
  return next;
}

/** Persist locale and refresh shell + current route. */
export async function applyLocale(locale) {
  setLocale(locale);

  const { renderNavbar, updateNavbarProgress } = await import('../components/Navbar.js');
  const navbar = document.getElementById('navbar');
  if (navbar) {
    navbar.innerHTML = renderNavbar();
    if (window.lucide) window.lucide.createIcons({ root: navbar });
  }
  updateNavbarProgress();

  const { renderSidebar } = await import('../components/Sidebar.js');
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.innerHTML = renderSidebar();
    if (window.lucide) window.lucide.createIcons({ root: sidebar });
  }

  const { router } = await import('../router.js');
  await router();
}
