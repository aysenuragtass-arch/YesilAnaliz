/**
 * YeşilAnaliz — Sıfır Bağımlılıklı Akademik Anket Dosya Ayrıştırıcı
 * Desteklenen formatlar: CSV, TSV, TXT, JSON ve XLSX (Excel 2007+)
 */
window.SurveyParser = (function () {
  "use strict";

  function decodeBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    // UTF-8 BOM kontrolü
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return new TextDecoder("utf-8").decode(bytes.subarray(3));
    }
    try {
      const utf8 = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      return utf8;
    } catch {
      // Türkçe Windows-1254 / ISO-8859-9 yedeği
      try {
        return new TextDecoder("windows-1254").decode(bytes);
      } catch {
        return new TextDecoder("iso-8859-9").decode(bytes);
      }
    }
  }

  function detectDelimiter(text) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0).slice(0, 10);
    if (lines.length === 0) return ",";
    const candidates = [";", ",", "\t", "|"];
    let bestDelim = ",";
    let bestScore = -1;

    for (const d of candidates) {
      const counts = lines.map((line) => countDelimOutsideQuotes(line, d));
      const first = counts[0];
      if (first === 0) continue;
      const consistent = counts.filter((c) => c === first).length;
      const score = consistent * 100 + first;
      if (score > bestScore) {
        bestScore = score;
        bestDelim = d;
      }
    }
    return bestDelim;
  }

  function countDelimOutsideQuotes(line, delim) {
    let inQuotes = false;
    let count = 0;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === delim && !inQuotes) {
        count++;
      }
    }
    return count;
  }

  function parseDelimitedText(text, forcedDelimiter) {
    const delimiter = forcedDelimiter || detectDelimiter(text);
    const rows = [];
    let currentRow = [];
    let currentCell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentCell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentCell += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          currentRow.push(currentCell);
          currentCell = "";
        } else if (ch === "\r" && next === "\n") {
          currentRow.push(currentCell);
          rows.push(currentRow);
          currentRow = [];
          currentCell = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          currentRow.push(currentCell);
          rows.push(currentRow);
          currentRow = [];
          currentCell = "";
        } else {
          currentCell += ch;
        }
      }
    }

    if (currentCell.length > 0 || currentRow.length > 0) {
      currentRow.push(currentCell);
      rows.push(currentRow);
    }

    return normalizeTableRows(rows);
  }

  function normalizeTableRows(rawRows) {
    const nonEmpty = rawRows.filter((r) => r.some((cell) => String(cell ?? "").trim() !== ""));
    if (nonEmpty.length < 2) {
      throw new Error("Dosyada en az bir başlık satırı ve bir veri satırı bulunmalıdır.");
    }

    const rawHeaders = nonEmpty[0].map((h, idx) => {
      const clean = String(h ?? "").trim();
      return clean || `Sutun_${idx + 1}`;
    });

    // Tekrarlı başlıkları benzersizleştir
    const seen = {};
    const headers = rawHeaders.map((h) => {
      if (!seen[h]) {
        seen[h] = 1;
        return h;
      }
      seen[h] += 1;
      return `${h}_${seen[h]}`;
    });

    const records = [];
    for (let r = 1; r < nonEmpty.length; r++) {
      const row = nonEmpty[r];
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = row[c] !== undefined && row[c] !== null ? String(row[c]) : "";
      }
      records.push(obj);
    }

    return { headers, rows: records };
  }

  function parseJSONText(text) {
    const parsed = JSON.parse(text);
    let arr = Array.isArray(parsed) ? parsed : parsed.data || parsed.rows || parsed.anket;
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error("JSON dosyası nesne dizisi içermelidir.");
    }
    const headerSet = new Set();
    arr.forEach((item) => {
      if (item && typeof item === "object") {
        Object.keys(item).forEach((k) => headerSet.add(k));
      }
    });
    const headers = Array.from(headerSet);
    const rows = arr.map((item) => {
      const obj = {};
      headers.forEach((h) => {
        const v = item && item[h] !== undefined && item[h] !== null ? item[h] : "";
        obj[h] = String(v);
      });
      return obj;
    });
    return { headers, rows };
  }

  // --- SAF JS XLSX (ZIP + XML) OKUYUCU ---
  async function parseXLSX(arrayBuffer) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Tarayıcınız yerleşik XLSX açma desteğini (DecompressionStream) desteklemiyor. Lütfen veriyi CSV olarak kaydedip yükleyin.");
    }

    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);

    // End of Central Directory (PK\x05\x06) imzasını bul
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (
        bytes[i] === 0x50 &&
        bytes[i + 1] === 0x4b &&
        bytes[i + 2] === 0x05 &&
        bytes[i + 3] === 0x06
      ) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) {
      throw new Error("Geçersiz XLSX dosyası (ZIP dizini bulunamadı). Eski .xls biçimi yerine .xlsx veya .csv kullanın.");
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);

    const entries = {};
    let ptr = cdOffset;
    const utf8Decoder = new TextDecoder("utf-8");

    for (let i = 0; i < totalEntries; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compression = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const fileNameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const name = utf8Decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + fileNameLen));

      entries[name] = { compression, compSize, localHeaderOffset };
      ptr += 46 + fileNameLen + extraLen + commentLen;
    }

    async function readZipEntryText(entryName) {
      const entry = entries[entryName];
      if (!entry) return null;
      const lh = entry.localHeaderOffset;
      if (view.getUint32(lh, true) !== 0x04034b50) return null;
      const lhNameLen = view.getUint16(lh + 26, true);
      const lhExtraLen = view.getUint16(lh + 28, true);
      const dataStart = lh + 30 + lhNameLen + lhExtraLen;
      const compressedSlice = bytes.subarray(dataStart, dataStart + entry.compSize);

      if (entry.compression === 0) {
        return utf8Decoder.decode(compressedSlice);
      }
      if (entry.compression === 8) {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(compressedSlice);
        writer.close();
        const decompressed = await new Response(ds.readable).arrayBuffer();
        return utf8Decoder.decode(decompressed);
      }
      throw new Error(`Desteklenmeyen XLSX sıkıştırma yöntemi: ${entry.compression}`);
    }

    // Shared Strings oku
    const sharedStrings = [];
    const ssXmlText = await readZipEntryText("xl/sharedStrings.xml");
    if (ssXmlText) {
      const ssDoc = new DOMParser().parseFromString(ssXmlText, "application/xml");
      const sis = ssDoc.getElementsByTagName("si");
      for (let i = 0; i < sis.length; i++) {
        const tNodes = sis[i].getElementsByTagName("t");
        let combined = "";
        for (let j = 0; j < tNodes.length; j++) {
          combined += tNodes[j].textContent || "";
        }
        sharedStrings.push(combined);
      }
    }

    // İlk çalışma sayfasını bul
    const sheetNames = Object.keys(entries)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort();
    if (sheetNames.length === 0) {
      throw new Error("XLSX dosyası içinde çalışma sayfası bulunamadı.");
    }

    const sheetXmlText = await readZipEntryText(sheetNames[0]);
    const sheetDoc = new DOMParser().parseFromString(sheetXmlText, "application/xml");
    const rowNodes = sheetDoc.getElementsByTagName("row");

    const grid = [];
    let maxCol = 0;

    function colLettersToIndex(letters) {
      let col = 0;
      for (let i = 0; i < letters.length; i++) {
        col = col * 26 + (letters.charCodeAt(i) - 64);
      }
      return col - 1;
    }

    for (let r = 0; r < rowNodes.length; r++) {
      const rowArr = [];
      const cells = rowNodes[r].getElementsByTagName("c");
      for (let c = 0; c < cells.length; c++) {
        const cell = cells[c];
        const ref = cell.getAttribute("r") || "";
        const match = /^([A-Z]+)\d+$/i.exec(ref);
        const colIdx = match ? colLettersToIndex(match[1].toUpperCase()) : c;
        if (colIdx > maxCol) maxCol = colIdx;

        const type = cell.getAttribute("t") || "";
        let value = "";
        if (type === "s") {
          const vNode = cell.getElementsByTagName("v")[0];
          const idx = vNode ? parseInt(vNode.textContent, 10) : -1;
          value = idx >= 0 && sharedStrings[idx] !== undefined ? sharedStrings[idx] : "";
        } else if (type === "inlineStr") {
          const tNodes = cell.getElementsByTagName("t");
          for (let j = 0; j < tNodes.length; j++) value += tNodes[j].textContent || "";
        } else {
          const vNode = cell.getElementsByTagName("v")[0];
          value = vNode ? vNode.textContent || "" : "";
        }
        rowArr[colIdx] = value;
      }

      for (let k = 0; k <= maxCol; k++) {
        if (rowArr[k] === undefined) rowArr[k] = "";
      }
      grid.push(rowArr);
    }

    return normalizeTableRows(grid);
  }

  async function parseFile(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const buffer = await file.arrayBuffer();

    if (ext === "xlsx") {
      return await parseXLSX(buffer);
    }
    if (ext === "xls") {
      throw new Error("Eski ikili .xls formatı desteklenmiyor. Lütfen dosyayı Excel'de .xlsx veya .csv olarak kaydedin.");
    }

    const text = decodeBuffer(buffer);
    if (ext === "json") {
      return parseJSONText(text);
    }
    if (ext === "tsv") {
      return parseDelimitedText(text, "\t");
    }
    return parseDelimitedText(text, null);
  }

  return {
    parseFile,
    parseDelimitedText,
    parseJSONText
  };
})();
