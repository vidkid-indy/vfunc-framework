// SPDX-License-Identifier: Apache-2.0
//
// Agreement audit history for a single user (tb_user_agreements): terms, privacy, marketing and night
// consent records with version and timestamp. Administrator only.

import { call } from '../api/client.js';
import { openDialog } from './openDialog.js';

const TYPE_KEYS = {
  TERMS: 'users.agreeType.TERMS',
  PRIVACY: 'users.agreeType.PRIVACY',
  MARKETING: 'users.agreeType.MARKETING',
  MARKETING_NIGHT: 'users.agreeType.MARKETING_NIGHT'
};

class AgreementsBody extends vf.VClass {
  async onInit() {
    const rows = await call('users.agreements', { userId: this.props.user.user_id });
    return { rows: rows || [] };
  }

  makeControls() {
    const data = this.state.rows.map((r) => ({
      id: r.agree_id,
      type_label: TYPE_KEYS[r.agree_type] ? vf.t(TYPE_KEYS[r.agree_type]) : r.agree_type,
      yn_label: r.agree_yn === 'Y' ? vf.t('common.yes') : vf.t('common.no'),
      agree_version: r.agree_version ? 'v' + r.agree_version : '',
      agreed_at: r.agreed_at
    }));
    this.grid = new vf.VGrid({
      columns: [
        { key: 'type_label', label: vf.t('users.agreeTypeLabel') },
        { key: 'yn_label', label: vf.t('users.agreeStatus') },
        { key: 'agree_version', label: vf.t('users.agreeVersion') },
        { key: 'agreed_at', label: vf.t('users.agreedAt'), format: 'datetime' }
      ],
      data,
      pageSize: 10,
      emptyText: vf.t('common.none')
    });
    this.close = new vf.VButton({ label: vf.t('common.close'), variant: 'primary' });
    this.close.on('click', () => this.props.finish());
    this.add(this.grid, 'grid');
    this.add(this.close, 'close');
  }

  template() {
    return vf.html`<div class="sf-form">
      <p class="sf-meta" data-ref="agreementsUser">${vf.t('users.agreementsLead', { id: this.props.user.user_id, name: this.props.user.user_name })}</p>
      ${this.slot('grid')}
      <div class="sf-actions">${this.slot('close')}</div>
    </div>`;
  }
}

export async function showUserAgreements(user) {
  await openDialog(AgreementsBody, { user }, { title: vf.t('users.agreementsTitle', { id: user.user_id }), size: 'lg' });
}
