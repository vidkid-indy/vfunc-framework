// SPDX-License-Identifier: Apache-2.0
//
// Excel files through the layer 3 class VExcelSheetjs. SheetJS 0.20.3 (a big library, a copy in
// vendor/xlsx/) is loaded the first time a screen needs it, as a script with SRI, and handed to the
// class as `lib`; nothing else of this sample waits for it.

const SRC = new URL('../../vendor/xlsx/xlsx.full.min.js', import.meta.url).href;
const SRI = 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';

let loading = null;

/** @returns {Promise<Object>} SheetJS (the global XLSX) */
export function loadSheetJs() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SRC;
      script.integrity = SRI;
      script.onload = () => resolve(window.XLSX);
      script.onerror = () => { loading = null; script.remove(); reject(new Error('SheetJS could not be loaded.')); };
      document.head.appendChild(script);
    });
  }
  return loading;
}

/**
 * Downloads rows as an .xlsx file.
 * @param {{ rows: Array<Object>, columns: Array<{ key: string, label: string }>, fileName: string, sheetName?: string }} options
 */
export async function exportRows(options) {
  const lib = await loadSheetJs();
  await new vf.VExcelSheetjs({ lib }).exportRows(options);
}

/** @param {File} file @param {Object<string, string>} [headerMap] header text → key @returns {Promise<Array<Object>>} */
export async function importRows(file, headerMap) {
  const lib = await loadSheetJs();
  return new vf.VExcelSheetjs({ lib }).importRows(file, { headerMap });
}

/**
 * Compact Excel export/import icon buttons placed above a data grid.
 * Pass `onExport` and/or `onImport`; each renders a small green spreadsheet icon with tooltip and aria-label.
 */
export class ExcelIconButtons extends vf.VClass {
  delegates() {
    return { 'click export-excel': 'onExport', 'click import-excel': 'onImport' };
  }

  onExport() { if (this.props.onExport) this.props.onExport(); }
  onImport() { if (this.props.onImport) this.props.onImport(); }

  template() {
    const exportLabel = this.props.exportLabel || vf.t('common.exportExcel');
    const importLabel = this.props.importLabel || vf.t('api.importExcel');
    return vf.html`<div class="sf-pane__tools">
      ${this.props.onExport ? vf.html`<button type="button" class="sf-icon-btn sf-icon-btn--excel" data-action="export-excel" aria-label="${exportLabel}" title="${exportLabel}">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="2"/><path d="M4.2 5.2l2.6 5.6M6.8 5.2l-2.6 5.6"/><path d="M10.5 5v5.8M8.8 9.1l1.7 1.7 1.7-1.7"/></svg>
      </button>` : ''}
      ${this.props.onImport ? vf.html`<button type="button" class="sf-icon-btn sf-icon-btn--excel" data-action="import-excel" aria-label="${importLabel}" title="${importLabel}">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="2"/><path d="M4.2 5.2l2.6 5.6M6.8 5.2l-2.6 5.6"/><path d="M10.5 10.8V5M8.8 6.7L10.5 5l1.7 1.7"/></svg>
      </button>` : ''}
    </div>`;
  }
}
