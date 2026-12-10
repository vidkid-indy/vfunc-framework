// SPDX-License-Identifier: Apache-2.0
//
// Reusable attachment helpers shared across screens (upload, list, download, delete).

import { call, uploadFile, downloadFileUrl } from '../api/client.js';
import { config } from '../config.js';

export function listAttachments(refType, refId) {
  return call('files.list', { refType: refType || '', refId: refId == null ? '' : String(refId) });
}

export function uploadAttachment(file, refType, refId) {
  return uploadFile(file, { refType: refType || 'GENERAL', refId: refId == null ? '' : String(refId) });
}

export function deleteAttachment(fileId) {
  return call('files.delete', { fileId: Number(fileId) });
}

export async function downloadAttachment(fileId, fallbackName) {
  if (config.mode === 'http') {
    const link = document.createElement('a');
    link.href = vf.safeUrl(downloadFileUrl(fileId));
    link.download = fallbackName || '';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return;
  }
  const item = await call('files.download', { id: Number(fileId) });
  const blob = item && item.blob instanceof Blob ? item.blob : new Blob([item && item.text ? item.text : '']);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = (item && item.original_name) || fallbackName || 'download';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
  return (n / (1024 * 1024)).toFixed(2) + ' MB';
}
