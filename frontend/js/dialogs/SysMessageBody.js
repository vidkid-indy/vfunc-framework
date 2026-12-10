// SPDX-License-Identifier: Apache-2.0
//
// The text of a system message (the terms of use, the privacy policy) in the language in use, with
// version history browsing (newest first). Which message is the terms and which the privacy policy
// is a setting (TERMS_MSG_KEY, PRIVACY_MSG_KEY); the privacy policy also names who answers privacy
// questions (PRIVACY_OFFICER_EMAIL).

import { call } from '../api/client.js';
import { openDialog } from './openDialog.js';

class SysMessageBody extends vf.VClass {
  async onInit() {
    const versions = await call('sysmessages.versions', { key: this.props.key, lang: vf.i18n.locale() }) || [];
    return { versions, index: 0, officer: this.props.officer || '' };
  }

  makeControls() {
    const versions = this.state.versions || [];
    if (versions.length > 1) {
      this.older = new vf.VButton({ label: vf.t('sysmsgView.older'), size: 'sm', disabled: false });
      this.newer = new vf.VButton({ label: vf.t('sysmsgView.newer'), size: 'sm', disabled: true });
      this.versionSelect = new vf.VSelect({
        ariaLabel: vf.t('sysmsgView.version'),
        size: 'sm',
        options: versions.map((v, i) => ({
          value: String(i),
          label: 'v' + v.version + (v.apply_date ? ' (' + v.apply_date + ')' : '') + (i === 0 ? ' · ' + vf.t('sysmsgView.latest') : '')
        })),
        value: '0'
      });
      this.older.on('click', () => this.selectIndex(this.state.index + 1));
      this.newer.on('click', () => this.selectIndex(this.state.index - 1));
      this.versionSelect.on('change', (e) => this.selectIndex(Number(e.data.value)));
      this.add(this.older, 'older');
      this.add(this.versionSelect, 'versionSelect');
      this.add(this.newer, 'newer');
    }
    const close = new vf.VButton({ label: vf.t('common.close'), variant: 'primary' });
    close.on('click', () => this.props.finish());
    this.add(close, 'close');
  }

  selectIndex(next) {
    const versions = this.state.versions || [];
    const index = Math.max(0, Math.min(versions.length - 1, next));
    if (this.versionSelect) this.versionSelect.setValue(String(index));
    if (this.older) this.older.setProps({ disabled: index >= versions.length - 1 });
    if (this.newer) this.newer.setProps({ disabled: index <= 0 });
    this.setState({ index });
  }

  template(state) {
    const versions = state.versions || [];
    const row = versions[state.index] || null;
    const version = row ? row.version : '';
    const applyDate = row ? row.apply_date : '';
    const text = row ? row.content : '';
    const officerHref = state.officer ? vf.safeUrl('mailto:' + state.officer) : '';
    const officerPrefix = state.officer ? vf.t('login.privacyOfficer', { email: '' }).trim() : '';
    return vf.html`<div class="sf-form">
      ${versions.length > 1 ? vf.html`<div class="sf-message__bar" data-ref="versionBar">${this.slot('older')}${this.slot('versionSelect')}${this.slot('newer')}</div>` : ''}
      <p class="sf-message__meta" data-ref="versionMeta">${version ? 'v' + version : ''}${applyDate ? ' · ' + vf.t('sysmsgView.effectiveDate', { date: applyDate }) : ''}</p>
      <p class="sf-message">${text}</p>
      <p class="sf-note" data-ref="retention">${vf.t('sysmsgView.retention')}</p>
      ${state.officer ? vf.html`<p class="sf-meta" data-ref="officer">${officerPrefix} ${officerHref ? vf.html`<a href="${officerHref}">${state.officer}</a>` : state.officer}</p>` : ''}
      <div class="sf-actions">${this.slot('close')}</div>
    </div>`;
  }
}

/** Opens the terms (`kind` 'terms') or the privacy policy (`kind` 'privacy'): the message the settings name. */
export async function showSysMessage(kind, title) {
  const config = await call('config.public');
  const privacy = kind === 'privacy';
  await openDialog(SysMessageBody, { key: privacy ? config.privacyKey : config.termsKey, officer: privacy ? config.privacyOfficerEmail : '' }, { title, size: 'md' });
}
