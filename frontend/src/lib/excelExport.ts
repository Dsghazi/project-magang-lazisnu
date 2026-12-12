/**
 * Generator Excel Native (.xlsx / OOXML) murni TypeScript tanpa dependensi eksternal.
 * Menghasilkan workbook multi-sheet dengan lebar kolom otomatis, header hijau NU,
 * zebra rows, border rapi, format angka/Rupiah asli, freeze header, dan auto-filter
 * sehingga langsung terbaca rapi di Microsoft Excel, WPS Office, maupun LibreOffice Calc.
 */

export type ExcelCellFormat = "text" | "number" | "currency" | "percent";

export type ExcelRowVariant =
  | "title"
  | "meta"
  | "section"
  | "header"
  | "data"
  | "zebra"
  | "total"
  | "blank";

export interface ExcelCell {
  value: string | number | null | undefined;
  format?: ExcelCellFormat;
  align?: "left" | "center" | "right";
}

export interface ExcelRow {
  variant: ExcelRowVariant;
  cells: Array<ExcelCell | string | number | null | undefined>;
  mergeAcross?: number;
  height?: number;
}

export interface ExcelSheetDefinition {
  name: string;
  rows: ExcelRow[];
  freezeRow?: number;
  autoFilterRange?: string;
  minColWidth?: number;
  maxColWidth?: number;
  colWidths?: number[];
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(raw: string): string {
  // Hapus karakter kontrol ilegal XML 1.0 agar file selalu valid di Excel/WPS
  const sanitized = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  return sanitized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colIndexToLetters(colZeroBased: number): string {
  let n = colZeroBased + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function sanitizeSheetName(name: string, index: number, used: Set<string>): string {
  const cleaned = name
    .replace(/[\\/?*[\]:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 31);
  const base = cleaned || `Sheet${index + 1}`;
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate.toLowerCase())) {
    const tag = ` (${suffix})`;
    candidate = base.slice(0, Math.max(1, 31 - tag.length)) + tag;
    suffix++;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

function normalizeCell(raw: ExcelCell | string | number | null | undefined): ExcelCell {
  if (raw !== null && typeof raw === "object") {
    return raw;
  }
  if (typeof raw === "number") {
    return { value: raw, format: "number", align: "right" };
  }
  return { value: raw ?? "", format: "text", align: "left" };
}

interface XfSpec {
  fontId: number;
  fillId: number;
  borderId: number;
  numFmtId: number;
  horizontal: "left" | "center" | "right";
  vertical: "center" | "top" | "bottom";
  wrapText: boolean;
}

class StyleRegistry {
  private map = new Map<string, number>();
  private specs: XfSpec[] = [];

  constructor() {
    // Style 0 bawaan wajib ada pada index 0
    this.register({
      fontId: 0,
      fillId: 0,
      borderId: 0,
      numFmtId: 0,
      horizontal: "left",
      vertical: "center",
      wrapText: false,
    });
  }

  private register(spec: XfSpec): number {
    const key = JSON.stringify(spec);
    const existing = this.map.get(key);
    if (existing !== undefined) return existing;
    const idx = this.specs.length;
    this.specs.push(spec);
    this.map.set(key, idx);
    return idx;
  }

  getIndex(
    variant: ExcelRowVariant,
    format: ExcelCellFormat,
    align: "left" | "center" | "right",
    colIdx: number
  ): number {
    const numFmtId =
      format === "currency"
        ? 164
        : format === "number"
          ? 165
          : format === "percent"
            ? 166
            : 0;

    switch (variant) {
      case "title":
        return this.register({
          fontId: 1,
          fillId: 2,
          borderId: 2,
          numFmtId: 0,
          horizontal: "left",
          vertical: "center",
          wrapText: false,
        });
      case "meta":
        return this.register({
          fontId: colIdx === 0 ? 5 : 6,
          fillId: 0,
          borderId: 5,
          numFmtId,
          horizontal: align,
          vertical: "center",
          wrapText: true,
        });
      case "section":
        return this.register({
          fontId: 3,
          fillId: 3,
          borderId: 3,
          numFmtId: 0,
          horizontal: "left",
          vertical: "center",
          wrapText: false,
        });
      case "header":
        return this.register({
          fontId: 2,
          fillId: 2,
          borderId: 2,
          numFmtId: 0,
          horizontal: align || "center",
          vertical: "center",
          wrapText: true,
        });
      case "total":
        return this.register({
          fontId: 4,
          fillId: 4,
          borderId: 4,
          numFmtId,
          horizontal: align,
          vertical: "center",
          wrapText: false,
        });
      case "zebra":
        return this.register({
          fontId: 0,
          fillId: 5,
          borderId: 1,
          numFmtId,
          horizontal: align,
          vertical: "center",
          wrapText: false,
        });
      case "blank":
        return 0;
      case "data":
      default:
        return this.register({
          fontId: 0,
          fillId: 6,
          borderId: 1,
          numFmtId,
          horizontal: align,
          vertical: "center",
          wrapText: false,
        });
    }
  }

  toXml(): string {
    const xfsXml = this.specs
      .map(
        (s) =>
          `<xf numFmtId="${s.numFmtId}" fontId="${s.fontId}" fillId="${s.fillId}" borderId="${s.borderId}" xfId="0"` +
          ` applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"${s.numFmtId > 0 ? ' applyNumberFormat="1"' : ""}>` +
          `<alignment horizontal="${s.horizontal}" vertical="${s.vertical}"${s.wrapText ? ' wrapText="1"' : ""}/>` +
          `</xf>`
      )
      .join("");

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="3">
    <numFmt numFmtId="164" formatCode="&quot;Rp &quot;#,##0"/>
    <numFmt numFmtId="165" formatCode="#,##0"/>
    <numFmt numFmtId="166" formatCode="0.0%"/>
  </numFmts>
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF064E3B"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF064E3B"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF334155"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF334155"/><name val="Calibri"/></font>
  </fonts>
  <fills count="7">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF006837"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD1FAE5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill>
  </fills>
  <borders count="6">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FF0A4D2E"/></left>
      <right style="thin"><color rgb="FF0A4D2E"/></right>
      <top style="thin"><color rgb="FF0A4D2E"/></top>
      <bottom style="thin"><color rgb="FF0A4D2E"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left/><right/><top/>
      <bottom style="medium"><color rgb="FF006837"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFA7F3D0"/></left>
      <right style="thin"><color rgb="FFA7F3D0"/></right>
      <top style="thin"><color rgb="FF006837"/></top>
      <bottom style="double"><color rgb="FF006837"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left/><right/><top/>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="${this.specs.length}">${xfsXml}</cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
  }
}

function estimateDisplayLength(cell: ExcelCell): number {
  const val = cell.value;
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return 1;
    if (cell.format === "currency") {
      return `Rp ${Math.round(val).toLocaleString("id-ID")}`.length + 2;
    }
    if (cell.format === "percent") {
      return `${(val * 100).toFixed(1)}%`.length + 2;
    }
    return Math.round(val).toLocaleString("id-ID").length + 1;
  }
  const str = String(val);
  // Batasi agar kolom deskripsi/doa panjang tidak membuat kolom terlalu lebar
  return Math.min(str.length, 44);
}

function defaultRowHeight(variant: ExcelRowVariant): number {
  switch (variant) {
    case "title":
      return 28;
    case "header":
      return 25;
    case "section":
    case "total":
      return 22;
    case "blank":
      return 10;
    default:
      return 20;
  }
}

function buildWorksheetXml(
  sheet: ExcelSheetDefinition,
  styles: StyleRegistry
): string {
  const minW = sheet.minColWidth ?? 10;
  const maxW = sheet.maxColWidth ?? 46;

  let maxCols = 1;
  for (const r of sheet.rows) {
    maxCols = Math.max(maxCols, r.cells.length, (r.mergeAcross ?? 0) + 1);
  }

  const colLengths = new Array<number>(maxCols).fill(minW);
  const merges: string[] = [];
  const rowsXml: string[] = [];

  sheet.rows.forEach((row, rowIdx) => {
    const excelRowNum = rowIdx + 1;
    const height = row.height ?? defaultRowHeight(row.variant);

    if (row.variant === "blank" || row.cells.length === 0) {
      rowsXml.push(`<row r="${excelRowNum}" ht="${height}" customHeight="1"/>`);
      return;
    }

    const totalCells =
      row.mergeAcross !== undefined
        ? Math.max(row.cells.length, row.mergeAcross + 1)
        : row.cells.length;

    if (row.mergeAcross && row.mergeAcross > 0) {
      const endCol = colIndexToLetters(row.mergeAcross);
      merges.push(`<mergeCell ref="A${excelRowNum}:${endCol}${excelRowNum}"/>`);
    }

    const cellsXml: string[] = [];
    for (let colIdx = 0; colIdx < totalCells; colIdx++) {
      const rawCell = colIdx < row.cells.length ? row.cells[colIdx] : "";
      const cell = normalizeCell(rawCell);
      const format = cell.format ?? (typeof cell.value === "number" ? "number" : "text");
      const align =
        cell.align ??
        (row.variant === "header"
          ? "center"
          : typeof cell.value === "number"
            ? "right"
            : "left");

      // Jangan hitung baris yang di-merge (judul/section) ke lebar kolom individu A
      if (!row.mergeAcross) {
        const est = estimateDisplayLength({ ...cell, format }) + (row.variant === "header" ? 4 : 3);
        if (est > colLengths[colIdx]) {
          colLengths[colIdx] = Math.min(maxW, Math.max(minW, est));
        }
      }

      const styleIdx = styles.getIndex(row.variant, format, align, colIdx);
      const ref = `${colIndexToLetters(colIdx)}${excelRowNum}`;

      if (typeof cell.value === "number" && Number.isFinite(cell.value)) {
        cellsXml.push(`<c r="${ref}" t="n" s="${styleIdx}"><v>${cell.value}</v></c>`);
      } else {
        const str = cell.value === null || cell.value === undefined ? "" : String(cell.value);
        if (str === "") {
          cellsXml.push(`<c r="${ref}" s="${styleIdx}"/>`);
        } else {
          const needsPreserve = /^\s|\s$/.test(str);
          cellsXml.push(
            `<c r="${ref}" t="inlineStr" s="${styleIdx}"><is><t${
              needsPreserve ? ' xml:space="preserve"' : ""
            }>${escapeXml(str)}</t></is></c>`
          );
        }
      }
    }

    rowsXml.push(
      `<row r="${excelRowNum}" ht="${height}" customHeight="1">${cellsXml.join("")}</row>`
    );
  });

  const colsXml = colLengths
    .map((autoW, idx) => {
      const w = sheet.colWidths?.[idx] ?? autoW;
      const colNum = idx + 1;
      return `<col min="${colNum}" max="${colNum}" width="${w}" customWidth="1"/>`;
    })
    .join("");

  const sheetViewInner =
    sheet.freezeRow && sheet.freezeRow > 0
      ? `<pane ySplit="${sheet.freezeRow}" topLeftCell="A${sheet.freezeRow + 1}" activePane="bottomLeft" state="frozen"/>`
      : "";

  const autoFilterXml = sheet.autoFilterRange
    ? `<autoFilter ref="${escapeXml(sheet.autoFilterRange)}"/>`
    : "";

  const mergeXml =
    merges.length > 0
      ? `<mergeCells count="${merges.length}">${merges.join("")}</mergeCells>`
      : "";

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0">${sheetViewInner}</sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml.join("")}</sheetData>
  ${autoFilterXml}
  ${mergeXml}
  <pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
</worksheet>`;
}

interface ZipEntryInput {
  path: string;
  data: Uint8Array;
}

function createZipStore(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const data = entry.data;
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;
  for (const part of centralParts) {
    centralSize += part.length;
  }

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLength = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLength);
  let cursor = 0;

  for (const part of localParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    out.set(part, cursor);
    cursor += part.length;
  }
  out.set(eocd, cursor);

  return out;
}

export function buildXlsxUint8Array(sheets: ExcelSheetDefinition[]): Uint8Array {
  if (sheets.length === 0) {
    throw new Error("Minimal harus ada satu sheet untuk ekspor Excel.");
  }

  const encoder = new TextEncoder();
  const styles = new StyleRegistry();
  const usedNames = new Set<string>();
  const normalizedSheets = sheets.map((s, idx) => ({
    ...s,
    name: sanitizeSheetName(s.name, idx, usedNames),
  }));

  const worksheetFiles = normalizedSheets.map((sheet, idx) => ({
    path: `xl/worksheets/sheet${idx + 1}.xml`,
    xml: buildWorksheetXml(sheet, styles),
  }));

  const overridesXml = normalizedSheets
    .map(
      (_, idx) =>
        `<Override PartName="/xl/worksheets/sheet${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("\n  ");

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${overridesXml}
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookSheetsXml = normalizedSheets
    .map(
      (s, idx) =>
        `<sheet name="${escapeXml(s.name)}" sheetId="${idx + 1}" r:id="rId${idx + 1}"/>`
    )
    .join("\n    ");

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${workbookSheetsXml}
  </sheets>
</workbook>`;

  const workbookRelsList = [
    ...normalizedSheets.map(
      (_, idx) =>
        `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`
    ),
    `<Relationship Id="rId${normalizedSheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`,
  ].join("\n  ");

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${workbookRelsList}
</Relationships>`;

  const entries: ZipEntryInput[] = [
    { path: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
    { path: "_rels/.rels", data: encoder.encode(rootRelsXml) },
    { path: "xl/workbook.xml", data: encoder.encode(workbookXml) },
    { path: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
    { path: "xl/styles.xml", data: encoder.encode(styles.toXml()) },
    ...worksheetFiles.map((wf) => ({
      path: wf.path,
      data: encoder.encode(wf.xml),
    })),
  ];

  return createZipStore(entries);
}

export function downloadExcelWorkbook(
  filename: string,
  sheets: ExcelSheetDefinition[]
): void {
  const bytes = buildXlsxUint8Array(sheets);
  const buffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
