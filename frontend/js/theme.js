// SPDX-License-Identifier: Apache-2.0
//
// Runtime design theme switcher (Rule 21: changes only HTML data-vf-theme / data-theme attributes,
// never inline colors or styles). Persists UI preference in localStorage.

const KEY = 'vfunc.theme';

export const THEME_IDS = ['indigo', 'emerald', 'amber', 'midnight', 'classic'];

function safeRead() {
  try {
    const saved = localStorage.getItem(KEY);
    return THEME_IDS.indexOf(saved) >= 0 ? saved : 'indigo';
  } catch (error) {
    return 'indigo';
  }
}

export function currentTheme() {
  const active = document.documentElement.dataset.vfTheme;
  return THEME_IDS.indexOf(active) >= 0 ? active : safeRead();
}

export function applyTheme(id) {
  const next = THEME_IDS.indexOf(id) >= 0 ? id : 'indigo';
  document.documentElement.dataset.vfTheme = next;
  document.documentElement.dataset.theme = next === 'midnight' ? 'dark' : 'light';
  try {
    localStorage.setItem(KEY, next);
  } catch (error) {
    // ignore storage restriction
  }
  return next;
}

export function initTheme() {
  return applyTheme(safeRead());
}

export function themeOptions() {
  return THEME_IDS.map((id) => ({ value: id, label: vf.t('theme.' + id) }));
}
