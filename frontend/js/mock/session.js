// SPDX-License-Identifier: Apache-2.0
//
// Mock-server-only session store (never used in http mode: a real server keeps the session in an
// HttpOnly cookie). Uses sessionStorage so pressing F5 in /demo/ keeps the demo user signed in and
// preserves the current hash route; signing out or closing the tab clears it.

const KEY = 'vfunc.mock.session';

function restore() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.id === 'string' && Array.isArray(parsed.roles) ? parsed : null;
  } catch (error) {
    return null;
  }
}

let current = restore();

export const session = {
  /** { id, name, email, roles: [role ids] } or null. */
  get user() { return current; },
  start(user) {
    current = user;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(user));
    } catch (error) {
      // ignore storage restriction
    }
  },
  end() {
    current = null;
    try {
      sessionStorage.removeItem(KEY);
    } catch (error) {
      // ignore storage restriction
    }
  }
};
