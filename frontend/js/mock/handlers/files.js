// SPDX-License-Identifier: Apache-2.0
//
// Mock handlers for common file attachments (mirrors backend FileService rules: allow-list extensions,
// 5 MB limit, owner-or-admin deletion). Stored in memory for the lifetime of the page.

import { ApiError } from '../../api/client.js';
import { requireUser } from './common.js';

const ALLOWED_EXT = new Set(['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'csv', 'xlsx', 'docx', 'pptx', 'zip']);
const MAX_BYTES = 5 * 1024 * 1024;
let seq = 1;
const store = new Map();

function extOf(name) {
  const i = name.lastIndexOf('.');
  return i < 0 || i === name.length - 1 ? '' : name.slice(i + 1).toLowerCase();
}

export const files = {
  'files.upload': (_db, params, session) => {
    const user = requireUser(session);
    const file = params && params.file;
    if (!file || !file.name) throw new ApiError('FILE_REQUIRED', 'Choose a file to upload.', 400);
    const size = Number(file.size) || 0;
    if (size <= 0) throw new ApiError('FILE_REQUIRED', 'The uploaded file is empty.', 400);
    if (size > MAX_BYTES) throw new ApiError('FILE_TOO_LARGE', 'The file exceeds the maximum allowed size.', 413);
    const ext = extOf(file.name);
    if (!ALLOWED_EXT.has(ext)) throw new ApiError('BAD_FILE_TYPE', 'This file extension is not allowed.', 400);
    const id = seq++;
    const item = {
      file_id: id,
      ref_type: String(params.refType || 'GENERAL').trim() || 'GENERAL',
      ref_id: String(params.refId == null ? '' : params.refId).trim(),
      original_name: file.name,
      content_type: file.type || 'application/octet-stream',
      file_size: size,
      sha256: 'mock',
      uploader_id: user.user_id,
      created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      blob: file
    };
    store.set(id, item);
    const { blob: _ignored, ...meta } = item;
    return meta;
  },

  'files.list': (_db, params, session) => {
    requireUser(session);
    const refType = String((params && params.refType) || '').trim();
    const refId = String((params && params.refId) || '').trim();
    return Array.from(store.values())
      .filter((f) => (!refType || f.ref_type === refType) && (!refId || f.ref_id === refId))
      .sort((a, b) => b.file_id - a.file_id)
      .map(({ blob: _ignored, ...meta }) => meta);
  },

  'files.download': (_db, params, session) => {
    requireUser(session);
    const id = Number(params && params.id);
    const item = store.get(id);
    if (!item) throw new ApiError('NOT_FOUND', 'File not found.', 404);
    return item;
  },

  'files.delete': (_db, params, session) => {
    const user = requireUser(session);
    const id = Number(params && params.fileId);
    const item = store.get(id);
    if (!item) throw new ApiError('NOT_FOUND', 'File not found.', 404);
    const isAdmin = (user.roles || []).indexOf('R_ADMIN') >= 0;
    if (!isAdmin && item.uploader_id !== user.user_id) {
      throw new ApiError('FORBIDDEN', 'Only the uploader or an administrator may delete this file.', 403);
    }
    store.delete(id);
    return { ok: true };
  }
};
