# French i18n Design

**Date:** 2026-07-27  
**Status:** Approved

## Goal

ASM Quest supports English and French for the full app: UI chrome and complete lesson content. Default is English; user switches via navbar; choice persists.

## Decisions

| Topic | Choice |
|--------|--------|
| Scope | Full app (UI + lessons) |
| Switcher | Navbar `EN \| FR` |
| Default | Always English until user picks French |
| Persistence | `locale` in `asm_quest_state` (`localStorage`) |
| Approach | Dictionary + `t()` for UI; parallel FR content on lessons |
| Assembly | Opcodes/mnemonics stay English; prose and comments may be FR |

## Architecture

### `src/i18n/`

- `en.js` / `fr.js` — flat/nested string catalogs for chrome
- `index.js` — `t(key, vars?)`, `getLocale()`, `setLocale(locale)`, `onLocaleChange(cb)`
- Locale stored via `state.js` (`locale: 'en' | 'fr'`)
- Missing keys fall back to English, then to the key string

### Navbar

- Compact toggle: `EN | FR` (active locale highlighted)
- On change: `setLocale` → persist → re-render current route (`router` refresh)

### Lessons

- Each lesson module exports bilingual content, e.g. `title: { en, fr }` and section fields likewise, **or** a helper `localizeLesson(lesson, locale)` that picks the right strings
- Prefer: keep structure, add `fr` sibling objects / `getContent(locale)` to avoid duplicating ids/xp/icons
- Quiz prompts, table headers (when prose), and section titles translate
- Code blocks: keep valid asm; translate `;` comments only where helpful

### Pages / components

All user-visible English strings in pages, sidebar, settings, games, projects, toasts use `t('...')`.

## Out of scope (v1)

- Browser language auto-detect
- Additional languages
- Translating register names / instruction mnemonics as “words”

## Success criteria

- Toggle in navbar switches EN ↔ FR without full page reload beyond router re-render
- Choice survives refresh
- Home, nav, sidebar, settings, games, projects, playground chrome, and all 6 lessons readable in French
- Existing simulator tests still pass
