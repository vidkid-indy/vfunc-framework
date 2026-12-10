// SPDX-License-Identifier: Apache-2.0
//
// The page of a visitor: the login form (layer 3 VLoginForm), the way to a new account or a lost
// password, the demo accounts (mock mode), the latest notices and questions, and the terms. A
// signed-out page may only call what routes.js marks public.

import { call, ApiError } from '../api/client.js';
import { config } from '../config.js';
import { DEMO_ACCOUNTS } from '../demo.js';
import { LOCALES, changeLocale } from '../i18n.js';
import { currentTheme, applyTheme, themeOptions } from '../theme.js';
import { register } from '../dialogs/RegisterBody.js';
import { forgotPassword } from '../dialogs/ForgotBody.js';
import { showSysMessage } from '../dialogs/SysMessageBody.js';
import { showLicenses } from '../dialogs/LicenseNoticeBody.js';
import { openDialog } from '../dialogs/openDialog.js';
import { PostViewBody } from '../dialogs/PostViewBody.js';

/** Signs in; a refusal is put into the words of the sample (the form shows userMessage). */
async function signIn(credentials) {
  try {
    return await call('auth.login', credentials);
  } catch (error) {
    const known = ['BAD_LOGIN', 'LOCKED', 'PENDING', 'NOT_ACTIVE'];
    const key = error instanceof ApiError && known.indexOf(error.code) >= 0 ? error.code : 'default';
    throw Object.assign(new Error(key), { userMessage: vf.t('login.error.' + key) });
  }
}

export class LoginPage extends vf.VClass {
  onInit() {
    return { notices: [], faq: [] };
  }

  async makeControls() {
    // The form takes its texts from the sample's own login.* messages; the calls to the server are here.
    this.login = new vf.VLoginForm({
      title: vf.t('login.title'),
      lead: vf.t('login.lead'),
      auth: {
        login: (credentials) => signIn(credentials),
        register: () => register(),
        forgotPassword: () => forgotPassword()
      },
      onSignedIn: (user) => this.props.onLogin(user)
    });
    this.terms = new vf.VButton({ label: vf.t('login.terms'), variant: 'ghost', size: 'sm' });
    this.privacy = new vf.VButton({ label: vf.t('login.privacy'), variant: 'ghost', size: 'sm' });
    this.licenses = new vf.VButton({ label: vf.t('login.licenses'), variant: 'ghost', size: 'sm' });
    this.theme = new vf.VSelect({ ariaLabel: vf.t('app.theme'), options: themeOptions(), value: currentTheme(), size: 'sm' });
    this.language = new vf.VSelectButton({ ariaLabel: vf.t('app.language'), options: LOCALES, value: vf.i18n.locale() });
    this.terms.on('click', () => showSysMessage('terms', vf.t('login.terms')));
    this.privacy.on('click', () => showSysMessage('privacy', vf.t('login.privacy')));
    this.licenses.on('click', () => showLicenses());
    this.theme.on('change', (e) => applyTheme(e.data.value));
    this.language.on('change', async (e) => {
      await changeLocale(e.data.value);
      this.props.relocalize();
    });
    ['login', 'terms', 'privacy', 'licenses', 'theme', 'language'].forEach((key) => this.add(this[key], key));
    if (config.mode === 'mock') {
      this.demo = DEMO_ACCOUNTS.map((account) => {
        const button = new vf.VButton({ label: account.userId + ' · ' + vf.t('role.' + account.role), size: 'sm' });
        button.on('click', () => {
          this.login.userId.setValue(account.userId);
          this.login.password.setValue(account.password);
        });
        return button;
      });
      this.demo.forEach((button, i) => this.add(button, 'demo' + i));
    }
  }

  async refreshControls() {
    const [notices, faq] = await Promise.all([call('boards.latest', { type: 'NOTICE', limit: 4 }), call('boards.latest', { type: 'FAQ', limit: 4 })]);
    this.setState({ notices, faq });
  }

  delegates() {
    return { 'click open-post': 'onOpenPost' };
  }

  async onOpenPost(e) {
    e.event.preventDefault();
    const el = e.target;
    const kind = el.getAttribute('data-kind');
    const id = Number(el.getAttribute('data-id'));
    const rows = kind === 'faq' ? this.state.faq : this.state.notices;
    const post = (rows || []).find((r) => Number(r.board_id) === id);
    if (!post) return;
    await openDialog(PostViewBody, { post: Object.assign({ view_count: 0 }, post, { can_write: false, can_answer: false }) }, { title: post.title, size: 'lg' });
  }

  template(state) {
    const list = (rows, kind) => (rows.length
      ? vf.html`<ul class="sf-login__list">${rows.map((r) => vf.html`<li><a href="#post-${r.board_id}" class="sf-link sf-login__item" data-action="open-post" data-kind="${kind}" data-id="${r.board_id}">${r.title}</a></li>`)}</ul>`
      : vf.html`<p class="sf-login__none">${vf.t('common.none')}</p>`);
    return vf.html`<div class="sf-login">
      <header class="sf-login__header"><h1 class="sf-login__title">${vf.t('app.title')}</h1><div class="sf-login__tools">${this.slot('theme')}${this.slot('language')}</div></header>
      <div class="sf-login__body">
        <div class="sf-login__card">
          ${this.slot('login')}
          ${config.mode === 'mock' ? vf.html`<section class="sf-login__demo" aria-label="${vf.t('login.demoTitle')}" data-ref="demo"><h3 class="sf-login__subheading">${vf.t('login.demoTitle')}</h3><p class="sf-login__hint">${vf.t('login.demoHint')}</p>
            <div class="sf-login__chips">${DEMO_ACCOUNTS.map((a, i) => this.slot('demo' + i))}</div></section>` : ''}
        </div>
        <div class="sf-login__side">
          <section class="sf-login__panel" data-ref="notices"><h3 class="sf-login__subheading">${vf.t('login.notices')}</h3>${list(state.notices, 'notices')}</section>
          <section class="sf-login__panel" data-ref="faq"><h3 class="sf-login__subheading">${vf.t('login.faq')}</h3>${list(state.faq, 'faq')}</section>
        </div>
      </div>
      <footer class="sf-login__footer">${this.slot('terms')}${this.slot('privacy')}${this.slot('licenses')}</footer>
    </div>`;
  }
}
