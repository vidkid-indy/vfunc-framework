// SPDX-License-Identifier: Apache-2.0
//
// File attachments (SCR_SYS_05, VSearchGridForm): search by reference type/id, upload a file via
// multipart/form-data (or mock store), download with attachment header, and delete with confirmation.

import { label } from '../i18n.js';
import { notify } from '../common/notify.js';
import { describe } from '../common/errors.js';
import { confirmAction } from '../common/confirm.js';
import { listAttachments, uploadAttachment, downloadAttachment, deleteAttachment, formatBytes } from '../common/files.js';

export class FileManageForm extends vf.VSearchGridForm {
  onInit() {
    return { title: label('menu.file'), pageSize: 10, selectable: 'single' };
  }

  makeControls() {
    this.refTypeField = new vf.VInput({ label: vf.t('files.refType'), name: 'refType', autocomplete: 'off' });
    this.refIdField = new vf.VInput({ label: vf.t('files.refId'), name: 'refId', autocomplete: 'off' });
    this.fields = new vf.VHBox({ gap: 'sm', wrap: true });
    this.fields.add(this.refTypeField);
    this.fields.add(this.refIdField);
    this.bar = new vf.VToolbar({ items: [
      { key: 'upload', label: vf.t('files.upload'), variant: 'primary', busy: false, onClick: () => this.pickAndUpload() },
      { key: 'download', label: vf.t('files.download'), disabled: true, onClick: () => this.downloadSelected() },
      { key: 'del', label: vf.t('common.delete'), variant: 'danger', disabled: true, busy: false, onClick: () => this.deleteSelected() }
    ] });
  }

  getSearchFields() { return this.fields; }
  getBodyButtonsLayout() { return this.bar; }

  getGridColumns() {
    return [
      { key: 'file_id', label: vf.t('files.id'), align: 'end' },
      { key: 'ref_type', label: vf.t('files.refType') },
      { key: 'ref_id', label: vf.t('files.refId') },
      { key: 'original_name', label: vf.t('files.name') },
      { key: 'size_text', label: vf.t('files.size'), align: 'end' },
      { key: 'uploader_id', label: vf.t('files.uploader') },
      { key: 'created_at', label: vf.t('files.createdAt'), format: 'datetime' }
    ];
  }

  async getGridData() {
    const rows = await listAttachments(this.refTypeField.getValue(), this.refIdField.getValue());
    return rows.map((row) => Object.assign({
      id: row.file_id,
      size_text: formatBytes(row.file_size)
    }, row));
  }

  onGridSelect() {
    const chosen = this.chosen();
    this.bar.setDisabled('download', !chosen);
    this.bar.setDisabled('del', !chosen);
  }

  chosen() {
    return this.grid ? this.grid.getSelection()[0] : null;
  }

  async reload() {
    this.grid.clearSelection();
    await this.refreshGrid();
    this.onGridSelect();
  }

  pickAndUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        await uploadAttachment(file, this.refTypeField.getValue() || 'GENERAL', this.refIdField.getValue() || '');
        notify(vf.t('common.saved'), 'success');
        await this.reload();
      } catch (error) {
        notify(describe(error), 'danger');
      }
    };
    input.click();
  }

  async downloadSelected() {
    const row = this.chosen();
    if (!row) return;
    try {
      await downloadAttachment(row.file_id, row.original_name);
    } catch (error) {
      notify(describe(error), 'danger');
    }
  }

  async deleteSelected() {
    const row = this.chosen();
    if (!row) return;
    if (!await confirmAction({ title: vf.t('common.deleteWhat', { what: row.original_name }), confirmLabel: vf.t('common.delete'), danger: true })) return;
    try {
      await deleteAttachment(row.file_id);
      notify(vf.t('common.deleted'), 'success');
      await this.reload();
    } catch (error) {
      notify(describe(error), 'danger');
    }
  }
}
