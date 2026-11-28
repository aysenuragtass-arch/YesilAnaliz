/**
 * YeşilAnaliz — Ana Uygulama Denetleyicisi
 * Kimlik doğrulama, veri yükleme, temizleme akışı, analiz seçimi ve akademik raporlama
 */
(function () {
  "use strict";

  const AUTH_USER = "ayşe";
  const AUTH_PASS = "ayşe123";
  const SESSION_KEY = "yesilanaliz_session_v1";

  const SAMPLE_CSV = `Katilimci_ID;Cinsiyet;Fakulte;Sinif;Yas;GNO;M1_Derse_Ilgi;M2_Ogretim_Kalitesi;M3_Materyal_Yeterliligi;M4_Motivasyon;M5_Akademik_Destek;Genel_Memnuniyet
101;Kadın;Eğitim;3;21;3,25;4;5;4;4;5;4,4
102;erkek ;Mühendislik;2;20;2,85;3;4;3;3;4;3,4
103;Kadın;İİBF;4;22;3.40;5;5;4;5;4;4,6
104;Erkek;Mühendislik;1;19;2,60;3;3;4;3;3;3,2
105;kadın;Eğitim;2;20;3,10;4;4;4;4;4;4,0
106;Erkek;Fen-Edebiyat;3;21;2,95;4;3;3;4;3;3,4
107;Kadın;İİBF;4;23;3,65;5;5;5;5;4;4,8
108;ERKEK;Mühendislik;3;145;3,15;4;4;3;4;4;3,8
109;Kadın;Eğitim;1;18;2,75;3;4;4;3;4;3,6
110;Erkek;Fen-Edebiyat;4;22;3,05;4 puan;4;3;4;4;3,8
111;Kadın;İİBF;2;20;12,80;5;4;4;5;4;4,4
112;Erkek;Eğitim;3;21;2,90;3;3;3;3;3;3,0
113;Kadın;Mühendislik;4;22;3,55;5;5;4;5;5;4,8
114;Erkek;İİBF;1;19;2,45;2;3;2;2;3;2,4
115;Kadın;Fen-Edebiyat;2;20;3,30;4;4;5;4;4;4,2
116;Erkek;Mühendislik;3;-4;2,80;3;4;3;3;3;3,2
117;Kadın;Eğitim;4;23;3,75;5;5;5;5;5;5,0
118;Erkek;Fen-Edebiyat;1;19;2,55;3;2;3;3;2;2,6
119;Kadın;İİBF;3;21;3,20;4;4;4;99;4;4,0
120;Erkek;Mühendislik;2;20;3,00;4;4;3;4;4;3,8
121;Kadın;Eğitim;3;21;3,45;5;4;4;4;5;4,4
122;Erkek;İİBF;4;24;3,12;4;3;4;4;3;3,6
123;Kadın;Fen-Edebiyat;2;20;2,88;3;4;3;4;4;3,6
124;Erkek;Mühendislik;1;18;2,70;3;3;4;3;3;3,2
125;Kadın;Eğitim;3;21;3,25;4;5;4;4;5;4,4
;;;;;;;;;;;
126;Erkek;İİBF;2;20;NA;4;4;3;4;4;3,8
127;Kadın;Mühendislik;3;21;3,60;5;5;4;5;4;4,6
128;Erkek;Fen-Edebiyat;4;23;3,18;4;4;4;3;4;3,8
129;Kadın;Eğitim;2;19;3,08;4;4;4;4;4;4,0
130;Erkek;Mühendislik;3;22;3,35;4;5;4;4;4;4,2
131;Kadın;İİBF;1;18;2,92;3;4;3;4;4;3,6
132;Erkek;Fen-Edebiyat;2;20;2,65;2;3;2;3;2;2,4
133;Kadın;Eğitim;4;22;3,80;5;5;5;5;5;5,0
134;Erkek;Mühendislik;4;23;3,42;5;4;4;5;4;4,4
135;Kadın;İİBF;3;21;3,15;4;4;3;4;4;3,8
136;Erkek;Fen-Edebiyat;3;21;2,98;3;4;4;3;4;3,6
137;Kadın;Mühendislik;1;19;3,10;4;4;4;4;3;3,8
138;Erkek;Eğitim;2;20;2,82;3;3;3;3;3;3,0
139;Kadın;İİBF;4;22;3,50;5;5;4;4;5;4,6
140;Erkek;Fen-Edebiyat;1;19;2,40;2;2;3;2;2;2,2
141;Kadın;Mühendislik;2;20;3,22;4;4;4;4;4;4,0
142;Erkek;İİBF;3;21;3,05;4;3;4;4;3;3,6
143;Kadın;Eğitim;3;21;3,38;5;4;5;4;4;4,4
144;Erkek;Mühendislik;4;23;3,48;4;5;4;5;4;4,4
145;Kadın;Fen-Edebiyat;4;22;3,28;4;4;4;4;5;4,2
146;Erkek;İİBF;2;20;2,78;3;3;3;4;3;3,2
147;Kadın;Eğitim;1;19;3,02;4;4;3;4;4;3,8
148;Erkek;Mühendislik;3;21;3,12;4;4;4;3;4;3,8
149;Kadın;Fen-Edebiyat;3;21;3,35;4;5;4;4;4;4,2
150;Erkek;İİBF;4;22;3,58;5;4;5;5;4;4,6
151;Kadın;Eğitim;2;20;3,15;4;4;4;4;4;4,0
152;Erkek;Mühendislik;1;19;2,68;3;3;2;3;3;2,8
153;Kadın;İİBF;3;21;3,44;5;4;4;5;4;4,4
154;Erkek;Fen-Edebiyat;2;20;2,90;3;4;3;3;4;3,4
155;Kadın;Eğitim;4;23;3,70;5;5;5;4;5;4,8
156;Erkek;Mühendislik;4;22;3,32;4;4;4;5;4;4,2
157;Kadın;İİBF;1;18;2,85;3;4;4;3;3;3,4
158;Erkek;Fen-Edebiyat;3;21;3,04;4;3;3;4;4;3,6
159;Kadın;Mühendislik;2;20;3,26;4;4;4;4;5;4,2
160;Erkek;Eğitim;3;21;2,96;3;4;4;3;4;3,6`;

  const state = {
    fileName: "",
    headers: [],
    rawRows: [],
    schema: [],
    cleanResult: null,
    lastAnalyses: null
  };

  // --- YARDIMCILAR ---
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    const box = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3600);
  }

  function $(id) {
    return document.getElementById(id);
  }

  // --- KİMLİK DOĞRULAMA ---
  function isLoggedIn() {
    return (
      sessionStorage.getItem(SESSION_KEY) === AUTH_USER ||
      localStorage.getItem(SESSION_KEY) === AUTH_USER
    );
  }

  function showApp() {
    $("login-screen").classList.add("hidden");
    $("app-shell").classList.remove("hidden");
    $("user-display").textContent = AUTH_USER;
    $("user-avatar").textContent = AUTH_USER.charAt(0).toLocaleUpperCase("tr-TR");
  }

  function showLogin() {
    $("app-shell").classList.add("hidden");
    $("login-screen").classList.remove("hidden");
    $("login-error").classList.add("hidden");
    $("password").value = "";
  }

  function initAuth() {
    if (isLoggedIn()) {
      showApp();
    }

    $("toggle-password").addEventListener("click", () => {
      const pwd = $("password");
      pwd.type = pwd.type === "password" ? "text" : "password";
    });

    $("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const user = $("username").value.trim();
      const pass = $("password").value;
      const remember = $("remember-me").checked;
      const errEl = $("login-error");

      if (user === AUTH_USER && pass === AUTH_PASS) {
        errEl.classList.add("hidden");
        if (remember) {
          localStorage.setItem(SESSION_KEY, AUTH_USER);
        } else {
          sessionStorage.setItem(SESSION_KEY, AUTH_USER);
        }
        showApp();
        showToast("Hoş geldiniz, ayşe!");
      } else {
        errEl.textContent = "Hatalı kullanıcı adı veya şifre! Lütfen bilgilerinizi kontrol edin.";
        errEl.classList.remove("hidden");
      }
    });

    $("logout-btn").addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      showLogin();
      showToast("Oturumunuz kapatıldı.");
    });
  }

  // --- ADIM GEÇİŞLERİ ---
  function switchStep(stepName) {
    document.querySelectorAll(".step-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.step === stepName);
    });
    document.querySelectorAll(".step-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `step-${stepName}`);
    });
  }

  function setStepEnabled(stepName, enabled) {
    const btn = document.querySelector(`.step-tab[data-step="${stepName}"]`);
    if (btn) btn.disabled = !enabled;
  }

  function initNavigation() {
    document.querySelectorAll(".step-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!btn.disabled) switchStep(btn.dataset.step);
      });
    });

    $("goto-clean-btn").addEventListener("click", () => {
      runCleaningPipeline();
      setStepEnabled("clean", true);
      switchStep("clean");
    });

    $("goto-analyze-btn").addEventListener("click", () => {
      populateAnalysisSelectors();
      setStepEnabled("analyze", true);
      switchStep("analyze");
    });

    $("goto-report-btn").addEventListener("click", () => {
      if (!state.lastAnalyses) {
        runSelectedAnalyses();
      }
      setStepEnabled("report", true);
      switchStep("report");
    });
  }

  // --- VERİ YÜKLEME ---
  function loadParsedData(fileName, parsed) {
    state.fileName = fileName;
    state.headers = parsed.headers;
    state.rawRows = parsed.rows;
    state.schema = window.SurveyCleaner.inferColumnSchema(parsed.headers, parsed.rows);
    state.cleanResult = null;
    state.lastAnalyses = null;

    setStepEnabled("clean", true);
    setStepEnabled("analyze", false);
    setStepEnabled("report", false);

    renderRawOverview();
    $("upload-status").classList.remove("hidden");
    showToast(`"${fileName}" başarıyla yüklendi (${parsed.rows.length} katılımcı).`);
  }

  function renderRawOverview() {
    const rows = state.rawRows;
    const cols = state.headers;
    const totalCells = rows.length * cols.length;
    let missingCells = 0;
    for (const r of rows) {
      for (const h of cols) {
        const v = String(r[h] ?? "").trim().toLowerCase();
        if (!v || v === "na" || v === "null" || v === "nan" || v === "-") missingCells++;
      }
    }

    const likertCount = state.schema.filter((s) => s.type === "likert").length;
    const numCount = state.schema.filter((s) => s.type === "numeric").length;
    const catCount = state.schema.filter((s) => s.type === "categorical").length;

    $("raw-kpis").innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Ham Katılımcı</div><div class="kpi-value">${rows.length}</div><div class="kpi-sub">Satır sayısı</div></div>
      <div class="kpi-card"><div class="kpi-label">Anket Değişkeni</div><div class="kpi-value">${cols.length}</div><div class="kpi-sub">${likertCount} Likert · ${numCount} Sayısal · ${catCount} Kategorik</div></div>
      <div class="kpi-card ${missingCells > 0 ? "warn" : ""}"><div class="kpi-label">Eksik / Şüpheli Hücre</div><div class="kpi-value">${missingCells}</div><div class="kpi-sub">Toplam ${totalCells} hücrede %${((missingCells / (totalCells || 1)) * 100).toFixed(1)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Dosya</div><div class="kpi-value" style="font-size:1.05rem;word-break:break-word">${esc(state.fileName)}</div><div class="kpi-sub">Temizlemeye hazır</div></div>
    `;

    // Sütun şema tablosu
    const typeOptions = [
      { v: "likert", l: "Likert Ölçek Maddesi" },
      { v: "numeric", l: "Sayısal (Sürekli)" },
      { v: "categorical", l: "Kategorik (Demografik)" },
      { v: "id", l: "Katılımcı Kimliği (ID)" },
      { v: "text", l: "Açık Uçlu Metin" }
    ];

    let schemaHtml = `
      <thead><tr><th>Sütun Adı</th><th>Algılanan Tür</th><th>Geçerli Gözlem</th><th>Eksik</th><th>Benzersiz Değer</th></tr></thead>
      <tbody>
    `;
    state.schema.forEach((col, idx) => {
      const opts = typeOptions
        .map((o) => `<option value="${o.v}" ${col.type === o.v ? "selected" : ""}>${o.l}</option>`)
        .join("");
      schemaHtml += `
        <tr>
          <td><strong>${esc(col.name)}</strong></td>
          <td><select class="schema-type-select" data-idx="${idx}">${opts}</select></td>
          <td>${col.nonMissing}</td>
          <td>${col.missingCount}</td>
          <td>${col.uniqueCount}</td>
        </tr>
      `;
    });
    schemaHtml += "</tbody>";
    $("column-schema-table").innerHTML = schemaHtml;

    document.querySelectorAll(".schema-type-select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const idx = parseInt(e.target.dataset.idx, 10);
        state.schema[idx].type = e.target.value;
      });
    });

    // Ham önizleme
    $("raw-file-meta").textContent = `Toplam ${rows.length} satırdan ilk ${Math.min(25, rows.length)} satır gösteriliyor.`;
    renderDataTable($("raw-preview-table"), cols, rows.slice(0, 25));
  }

  function renderDataTable(tableEl, headers, rows, fixedSets = null) {
    let html = "<thead><tr><th>#</th>" + headers.map((h) => `<th>${esc(h)}</th>`).join("") + "</tr></thead><tbody>";
    rows.forEach((row, idx) => {
      html += `<tr><td>${idx + 1}</td>`;
      headers.forEach((h) => {
        const val = row[h];
        const isMissing = val === null || val === undefined || String(val).trim() === "";
        const isFixed = fixedSets && fixedSets[idx] && fixedSets[idx].has(h);
        const cls = isMissing ? "cell-missing" : isFixed ? "cell-fixed" : "";
        const display = isMissing ? "Boş" : esc(val);
        html += `<td class="${cls}">${display}</td>`;
      });
      html += "</tr>";
    });
    html += "</tbody>";
    tableEl.innerHTML = html;
  }

  function initUpload() {
    const dropzone = $("dropzone");
    const fileInput = $("file-input");

    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone.addEventListener("drop", async (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      const file = e.dataTransfer.files[0];
      if (file) await handleFile(file);
    });

    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (file) await handleFile(file);
      fileInput.value = "";
    });

    $("load-sample-btn").addEventListener("click", () => {
      const parsed = window.SurveyParser.parseDelimitedText(SAMPLE_CSV, ";");
      loadParsedData("ornek_akademik_anket.csv", parsed);
    });
  }

  async function handleFile(file) {
    try {
      const parsed = await window.SurveyParser.parseFile(file);
      loadParsedData(file.name, parsed);
    } catch (err) {
      alert("Dosya okunurken hata oluştu: " + err.message);
    }
  }

  // --- TEMİZLEME ADIMI ---
  function getCleanOptions() {
    return {
      removeEmpty: $("opt-remove-empty").checked,
      removeDuplicates: $("opt-remove-duplicates").checked,
      normalizeText: $("opt-normalize-text").checked,
      extractNumbers: $("opt-extract-numbers").checked,
      removeStraightline: $("opt-remove-straightline").checked,
      missingRowThreshold: Number($("opt-missing-row-threshold").value) || 50,
      missingStrategy: $("opt-missing-strategy").value,
      outlierMethod: $("opt-outlier-method").value,
      outlierAction: $("opt-outlier-action").value,
      enforceLikert: $("opt-enforce-likert").checked,
      likertMin: Number($("opt-likert-min").value) || 1,
      likertMax: Number($("opt-likert-max").value) || 5
    };
  }

  function runCleaningPipeline() {
    if (!state.rawRows.length) return;
    const opts = getCleanOptions();
    const res = window.SurveyCleaner.cleanDataset(state.rawRows, state.schema, opts);
    state.cleanResult = res;

    $("download-clean-csv-btn").disabled = false;
    $("goto-analyze-btn").disabled = false;
    setStepEnabled("analyze", true);

    renderCleaningResults(res);
    showToast(`Temizleme tamamlandı: ${res.stats.cleanRowCount} temiz kayıt hazır.`);
  }

  function renderCleaningResults(res) {
    const s = res.stats;
    $("clean-kpis").innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Temiz Katılımcı</div><div class="kpi-value">${s.cleanRowCount}</div><div class="kpi-sub">Başlangıç: ${s.rawRowCount} (−${s.totalRemovedRows} çıkarıldı)</div></div>
      <div class="kpi-card ${s.outliersDetectedCount > 0 ? "warn" : ""}"><div class="kpi-label">Aykırı Değer</div><div class="kpi-value">${s.outliersDetectedCount}</div><div class="kpi-sub">${s.outliersFixedCount} müdahale edildi</div></div>
      <div class="kpi-card"><div class="kpi-label">Gürültülü Kayıt</div><div class="kpi-value">${s.emptyRemoved + s.duplicatesRemoved + s.straightLineRemoved + s.highMissingRemoved}</div><div class="kpi-sub">${s.duplicatesRemoved} mükerrer · ${s.straightLineRemoved} düz işaretleme</div></div>
      <div class="kpi-card"><div class="kpi-label">Hücre Düzeltme</div><div class="kpi-value">${s.textNormalizedCount + s.numericExtractedCount + s.missingImputedCount}</div><div class="kpi-sub">${s.numericExtractedCount} sayısal gürültü · ${s.missingImputedCount} eksik doldurma</div></div>
    `;

    // Sütun bazlı özet
    let sumHtml = `
      <thead><tr><th>Değişken</th><th>Tür</th><th>Alt Sınır</th><th>Üst Sınır</th><th>Tespit Edilen Aykırı</th><th>Düzeltilen Aykırı</th><th>Doldurulan Eksik</th></tr></thead>
      <tbody>
    `;
    res.columnSummaries.forEach((c) => {
      sumHtml += `
        <tr>
          <td><strong>${esc(c.name)}</strong></td>
          <td><span class="badge badge-green">${esc(c.type)}</span></td>
          <td>${c.lowerBound !== null ? c.lowerBound : "—"}</td>
          <td>${c.upperBound !== null ? c.upperBound : "—"}</td>
          <td>${c.outliersDetected > 0 ? `<span class="badge badge-warn">${c.outliersDetected}</span>` : "0"}</td>
          <td>${c.outliersFixed}</td>
          <td>${c.missingFixed}</td>
        </tr>
      `;
    });
    sumHtml += "</tbody>";
    $("clean-column-summary-table").innerHTML = sumHtml;

    // Audit log
    $("audit-count-badge").textContent = `${res.auditLog.length} işlem`;
    const logEl = $("audit-log-list");
    if (res.auditLog.length === 0) {
      logEl.innerHTML = `<div class="alert alert-info">Veri setinde kritik gürültü veya aykırı değer tespit edilmedi.</div>`;
    } else {
      logEl.innerHTML = res.auditLog
        .slice(0, 120)
        .map(
          (item) => `
          <div class="audit-item ${item.category}">
            <div><strong>Satır ${item.row} · ${esc(item.column)}:</strong> ${esc(item.detail)}</div>
            <span class="badge ${item.category === "outlier" ? "badge-warn" : "badge-danger"}">${item.category === "outlier" ? "Aykırı" : "Gürültü"}</span>
          </div>
        `
        )
        .join("");
    }

    renderDataTable(
      $("clean-preview-table"),
      state.headers,
      res.cleanedRows.slice(0, 25),
      res.fixedCellCoords.slice(0, 25)
    );
  }

  function initCleaning() {
    $("run-clean-btn").addEventListener("click", runCleaningPipeline);
    $("download-clean-csv-btn").addEventListener("click", () => {
      if (!state.cleanResult) return;
      const csv = window.SurveyCleaner.toCSV(state.headers, state.cleanResult.cleanedRows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "temizlenmis_" + (state.fileName.replace(/\.[^.]+$/, "") || "anket") + ".csv";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Temizlenmiş anket verisi CSV olarak indirildi.");
    });
  }

  // --- ANALİZ SEÇİMİ VE ÇALIŞTIRMA ---
  function getColsByType(types) {
    return state.schema.filter((s) => types.includes(s.type)).map((s) => s.name);
  }

  function fillSelect(selectEl, options, selectAllCount = 0) {
    selectEl.innerHTML = options
      .map(
        (name, idx) =>
          `<option value="${esc(name)}" ${selectAllCount === -1 || idx < selectAllCount ? "selected" : ""}>${esc(name)}</option>`
      )
      .join("");
  }

  function getSelectedValues(selectEl, fallbackList) {
    const selected = Array.from(selectEl.selectedOptions).map((o) => o.value);
    return selected.length ? selected : fallbackList;
  }

  function populateAnalysisSelectors() {
    const numericAll = getColsByType(["numeric", "likert"]);
    const likertCols = getColsByType(["likert"]);
    const catCols = getColsByType(["categorical"]);

    fillSelect($("param-desc-cols"), numericAll, -1);
    fillSelect($("param-freq-cols"), catCols, -1);
    fillSelect($("param-rel-cols"), likertCols.length >= 2 ? likertCols : numericAll, -1);
    fillSelect($("param-norm-cols"), numericAll, -1);
    fillSelect($("param-corr-cols"), numericAll, Math.min(6, numericAll.length));

    fillSelect($("param-group-cat"), catCols, 1);
    fillSelect($("param-group-num"), numericAll, 1);
    // Bağımlı değişken olarak son sayısal sütunu (örn. Genel_Memnuniyet) varsayılan seç
    if (numericAll.length > 0) {
      $("param-group-num").value = numericAll[numericAll.length - 1];
    }

    fillSelect($("param-chi-col1"), catCols, 1);
    fillSelect($("param-chi-col2"), catCols, 0);
    if (catCols.length >= 2) $("param-chi-col2").value = catCols[1];

    fillSelect($("param-reg-y"), numericAll, 0);
    if (numericAll.length > 0) $("param-reg-y").value = numericAll[numericAll.length - 1];
    const defaultXs = numericAll.slice(0, Math.max(1, numericAll.length - 1));
    $("param-reg-x").innerHTML = numericAll
      .map((name) => `<option value="${esc(name)}" ${defaultXs.includes(name) ? "selected" : ""}>${esc(name)}</option>`)
      .join("");
  }

  function runSelectedAnalyses() {
    if (!state.cleanResult || !state.cleanResult.cleanedRows.length) {
      showToast("Analiz yapılacak temiz veri bulunamadı.");
      return;
    }

    const rows = state.cleanResult.cleanedRows;
    const numericAll = getColsByType(["numeric", "likert"]);
    const catAll = getColsByType(["categorical"]);
    const selectedTypes = Array.from(document.querySelectorAll(".analysis-toggle:checked")).map(
      (cb) => cb.value
    );

    if (selectedTypes.length === 0) {
      showToast("Lütfen en az bir analiz türü seçin.");
      return;
    }

    const container = $("analysis-results-container");
    container.innerHTML = "";
    const reportSections = [];

    for (const type of selectedTypes) {
      if (type === "descriptive") {
        const cols = getSelectedValues($("param-desc-cols"), numericAll);
        const res = window.SurveyStats.descriptiveStats(rows, cols);
        const html = renderDescriptiveCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: "Betimsel İstatistik Bulguları", html });
      } else if (type === "frequency") {
        const cols = getSelectedValues($("param-freq-cols"), catAll);
        const res = window.SurveyStats.frequencyAnalysis(rows, cols);
        const html = renderFrequencyCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: "Demografik ve Frekans Dağılımı", html });
      } else if (type === "reliability") {
        const cols = getSelectedValues($("param-rel-cols"), getColsByType(["likert"]));
        const res = window.SurveyStats.cronbachAlpha(rows, cols);
        const html = renderReliabilityCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: "Ölçek Güvenirlik Analizi (Cronbach's Alpha)", html });
      } else if (type === "normality") {
        const cols = getSelectedValues($("param-norm-cols"), numericAll);
        const res = window.SurveyStats.normalityTest(rows, cols);
        const html = renderNormalityCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: "Normallik Varsayımı İncelemesi", html });
      } else if (type === "correlation") {
        const cols = getSelectedValues($("param-corr-cols"), numericAll);
        const method = $("param-corr-method").value;
        const res = window.SurveyStats.correlationAnalysis(rows, cols, method);
        const html = renderCorrelationCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: "Korelasyon Analizi", html });
      } else if (type === "group_compare") {
        const catCol = $("param-group-cat").value;
        const numCol = $("param-group-num").value;
        const mode = $("param-group-test").value;
        if (!catCol || !numCol) {
          container.insertAdjacentHTML("beforeend", renderErrorCard("Grup Karşılaştırma", "Geçerli kategorik ve sayısal sütun seçilmelidir."));
        } else {
          const res = window.SurveyStats.groupComparison(rows, catCol, numCol, mode);
          const html = renderGroupCompareCard(res);
          container.insertAdjacentHTML("beforeend", html);
          reportSections.push({ title: `Grup Karşılaştırması (${catCol} → ${numCol})`, html });
        }
      } else if (type === "chisquare") {
        const c1 = $("param-chi-col1").value;
        const c2 = $("param-chi-col2").value;
        const res = window.SurveyStats.chiSquareTest(rows, c1, c2);
        const html = renderChiSquareCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: `Ki-Kare Bağımsızlık Testi (${c1} × ${c2})`, html });
      } else if (type === "regression") {
        const yCol = $("param-reg-y").value;
        const xCols = getSelectedValues($("param-reg-x"), []);
        const res = window.SurveyStats.linearRegression(rows, yCol, xCols);
        const html = renderRegressionCard(res);
        container.insertAdjacentHTML("beforeend", html);
        reportSections.push({ title: `Doğrusal Regresyon Analizi (Y = ${yCol})`, html });
      }
    }

    state.lastAnalyses = reportSections;
    renderFullReport(reportSections);
    setStepEnabled("report", true);
    showToast(`${selectedTypes.length} analiz başarıyla tamamlandı.`);
  }

  // --- ANALİZ KARTI RENDER FONKSİYONLARI ---
  function renderErrorCard(title, msg) {
    return `<div class="card analysis-result-card"><h3>${esc(title)}</h3><div class="alert alert-error">${esc(msg)}</div></div>`;
  }

  function renderDescriptiveCard(list) {
    if (!list.length) return renderErrorCard("Betimsel İstatistikler", "Sayısal değişken seçilmedi.");
    let rowsHtml = list
      .map(
        (d) => `
      <tr>
        <td><strong>${esc(d.column)}</strong></td>
        <td>${d.n}</td>
        <td>${d.mean.toFixed(2)}</td>
        <td>${d.sd.toFixed(2)}</td>
        <td>${d.median.toFixed(2)}</td>
        <td>${d.mode.toFixed(2)}</td>
        <td>${d.min.toFixed(2)} – ${d.max.toFixed(2)}</td>
        <td>${d.iqr.toFixed(2)}</td>
        <td>${d.skewness.toFixed(2)}</td>
        <td>${d.kurtosis.toFixed(2)}</td>
      </tr>
    `
      )
      .join("");

    const chartsHtml = list
      .slice(0, 4)
      .map(
        (d) => `<div class="chart-box"><h4>${esc(d.column)} Dağılımı</h4>${window.SurveyCharts.renderHistogramSVG(d.values, d.column)}</div>`
      )
      .join("");

    const highest = [...list].sort((a, b) => b.mean - a.mean)[0];
    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Betimsel İstatistikler</h3><span class="badge badge-green">${list.length} değişken</span></div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Değişken</th><th>N</th><th>Ort. (X̄)</th><th>SS</th><th>Medyan</th><th>Mod</th><th>Min – Maks</th><th>IQR</th><th>Çarpıklık</th><th>Basıklık</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="apa-box">
          <strong>Akademik Yorum:</strong> İncelenen değişkenler arasında en yüksek ortalamaya <em>${esc(highest.column)}</em> (X̄ = ${highest.mean.toFixed(2)}, SS = ${highest.sd.toFixed(2)}) sahiptir.
        </div>
        <div class="charts-row">${chartsHtml}</div>
      </div>
    `;
  }

  function renderFrequencyCard(tables) {
    if (!tables.length) return renderErrorCard("Frekans Analizi", "Kategorik değişken bulunamadı.");
    const blocks = tables
      .map((t) => {
        const rows = t.items
          .map(
            (it) => `
          <tr>
            <td>${esc(it.label)}</td>
            <td>${it.count}</td>
            <td>%${it.totalPct.toFixed(1)}</td>
            <td>%${it.validPct.toFixed(1)}</td>
            <td>%${it.cumPct.toFixed(1)}</td>
          </tr>
        `
          )
          .join("");
        return `
          <div style="margin-bottom:18px;">
            <h4 style="margin:0 0 8px;color:#14532d">${esc(t.column)} (Geçerli N = ${t.validN})</h4>
            <div class="charts-row" style="margin-top:0">
              <div class="table-scroll">
                <table class="data-table">
                  <thead><tr><th>Kategori</th><th>Frekans (f)</th><th>Genel %</th><th>Geçerli %</th><th>Yığılmalı %</th></tr></thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>
              <div class="chart-box">${window.SurveyCharts.renderBarChartSVG(t.items)}</div>
            </div>
          </div>
        `;
      })
      .join("");

    return `<div class="card analysis-result-card"><div class="card-header"><h3>Frekans ve Demografik Dağılım Analizi</h3></div>${blocks}</div>`;
  }

  function renderReliabilityCard(res) {
    if (res.error) return renderErrorCard("Güvenirlik Analizi (Cronbach's Alpha)", res.error);
    const rows = res.itemStats
      .map(
        (it) => `
      <tr>
        <td><strong>${esc(it.column)}</strong></td>
        <td>${it.mean.toFixed(2)}</td>
        <td>${it.sd.toFixed(2)}</td>
        <td>${it.correctedItemTotalCorr.toFixed(3)}</td>
        <td>${Number.isNaN(it.alphaIfDeleted) ? "—" : it.alphaIfDeleted.toFixed(3)}</td>
      </tr>
    `
      )
      .join("");

    return `
      <div class="card analysis-result-card">
        <div class="card-header">
          <h3>Güvenirlik Analizi (Cronbach's Alpha)</h3>
          <span class="badge ${res.alpha >= 0.7 ? "badge-green" : "badge-warn"}">α = ${res.alpha.toFixed(3)} (${esc(res.level)})</span>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Cronbach's Alpha (α)</div><div class="kpi-value">${res.alpha.toFixed(3)}</div><div class="kpi-sub">${esc(res.level)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Madde Sayısı (k)</div><div class="kpi-value">${res.k}</div><div class="kpi-sub">Analize alınan N = ${res.n}</div></div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Ölçek Maddesi</th><th>Madde Ort.</th><th>Madde SS</th><th>Düzeltilmiş Madde-Toplam r</th><th>Madde Silinirse α</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="apa-box">
          <strong>APA Özeti:</strong> ${res.k} maddeden oluşan ölçeğin iç tutarlılık güvenirlik katsayısı Cronbach's α = ${res.alpha.toFixed(3)} (N = ${res.n}) olarak hesaplanmıştır; bu değer literatür ölçütlerine göre <strong>${esc(res.level.toLowerCase())}</strong> düzeyindedir.
        </div>
      </div>
    `;
  }

  function renderNormalityCard(list) {
    if (!list.length) return renderErrorCard("Normallik Testi", "Sayısal değişken seçilmedi.");
    const rows = list
      .map(
        (r) => `
      <tr>
        <td><strong>${esc(r.column)}</strong></td>
        <td>${r.n}</td>
        <td>${r.skewness.toFixed(3)}</td>
        <td>${r.kurtosis.toFixed(3)}</td>
        <td>${r.jb.toFixed(2)}</td>
        <td>${window.SurveyStats.fmtP(r.jbP)}</td>
        <td><span class="badge ${r.practicalNormal ? "badge-green" : "badge-warn"}">${r.practicalNormal ? "Normal Dağılım (±1.5)" : "Normal Dışı"}</span></td>
        <td>${esc(r.recommendation)}</td>
      </tr>
    `
      )
      .join("");

    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Normallik Testi ve Test Seçim Önerisi</h3></div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Değişken</th><th>N</th><th>Çarpıklık</th><th>Basıklık</th><th>Jarque-Bera χ²</th><th>JB p-değeri</th><th>Durum</th><th>Önerilen Yöntem</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCorrelationCard(res) {
    if (res.error) return renderErrorCard("Korelasyon Analizi", res.error);
    const label = res.method === "spearman" ? "Spearman's ρ" : "Pearson r";
    let head = "<tr><th>Değişken</th>" + res.cols.map((c) => `<th>${esc(c)}</th>`).join("") + "</tr>";
    let body = res.cols
      .map((c, i) => {
        const cells = res.cols
          .map((_, j) => {
            if (i === j) return `<td><strong>1.000</strong></td>`;
            const r = res.rMatrix[i][j];
            const p = res.pMatrix[i][j];
            const star = window.SurveyStats.sigStars(p);
            return `<td>${Number.isNaN(r) ? "—" : r.toFixed(3)} <small>${star !== "ad" ? star : ""}</small><br><small class="muted">p=${window.SurveyStats.fmtP(p)}</small></td>`;
          })
          .join("");
        return `<tr><td><strong>${esc(c)}</strong></td>${cells}</tr>`;
      })
      .join("");

    const top = res.topPair;
    const scatterHtml = top
      ? `<div class="chart-box"><h4>En Güçlü İlişki: ${esc(top.var1)} &amp; ${esc(top.var2)} (r = ${top.r.toFixed(3)})</h4>${window.SurveyCharts.renderScatterSVG(top.xs, top.ys, top.var1, top.var2)}</div>`
      : "";

    const apaText = top
      ? `Değişkenler arasındaki en güçlü ${label} ilişkisi <em>${esc(top.var1)}</em> ile <em>${esc(top.var2)}</em> arasında bulunmuştur (r = ${top.r.toFixed(3)}, p ${window.SurveyStats.fmtP(top.p).startsWith("<") ? window.SurveyStats.fmtP(top.p) : "= " + window.SurveyStats.fmtP(top.p)}, N = ${top.n}).`
      : "Korelasyon çifti hesaplanamadı.";

    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Korelasyon Analizi (${esc(label)})</h3><span class="badge badge-green">* p&lt;.05 · ** p&lt;.01 · *** p&lt;.001</span></div>
        <div class="table-scroll"><table class="data-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>
        <div class="apa-box"><strong>APA Özeti:</strong> ${apaText}</div>
        <div class="charts-row">
          <div class="chart-box"><h4>Korelasyon Isı Haritası</h4>${window.SurveyCharts.renderHeatmapSVG(res.cols, res.rMatrix, res.pMatrix)}</div>
          ${scatterHtml}
        </div>
      </div>
    `;
  }

  function renderGroupCompareCard(res) {
    if (res.error) return renderErrorCard("Grup Karşılaştırma Testi", res.error);

    const groupRows = res.groups
      .map(
        (g) => `<tr><td><strong>${esc(g.name)}</strong></td><td>${g.n}</td><td>${g.mean.toFixed(2)}</td><td>${g.sd.toFixed(2)}</td><td>${g.median.toFixed(2)}</td></tr>`
      )
      .join("");

    let testBlocks = "";
    let apaParts = [];

    if (res.parametric) {
      const pr = res.parametric;
      if (res.groupCount === 2) {
        const sig = pr.p < 0.05;
        testBlocks += `
          <div class="alert alert-info">
            <strong>${esc(pr.testName)}:</strong> t(${pr.df.toFixed(1)}) = ${pr.t.toFixed(3)}, p = ${window.SurveyStats.fmtP(pr.p)}, Cohen's d = ${pr.cohenD.toFixed(3)} ·
            Levene F = ${pr.leveneF.toFixed(2)} (p = ${window.SurveyStats.fmtP(pr.leveneP)}) → <strong>${sig ? "Anlamlı fark vardır (p < 0.05)" : "Anlamlı fark yoktur (p ≥ 0.05)"}</strong>.
          </div>`;
        apaParts.push(`${pr.testName} sonucuna göre ${esc(res.catCol)} grupları arasında ${esc(res.numCol)} puanları açısından istatistiksel olarak ${sig ? "anlamlı bir fark bulunmuştur" : "anlamlı bir fark bulunmamıştır"} (t(${pr.df.toFixed(1)}) = ${pr.t.toFixed(2)}, p = ${window.SurveyStats.fmtP(pr.p)}, d = ${pr.cohenD.toFixed(2)}).`);
      } else {
        const sig = pr.p < 0.05;
        const postRows = pr.postHoc
          .map((ph) => `<tr><td>${esc(ph.g1)} vs ${esc(ph.g2)}</td><td>${ph.meanDiff.toFixed(3)}</td><td>${window.SurveyStats.fmtP(ph.pBonf)}</td><td>${ph.pBonf < 0.05 ? "Anlamlı *" : "Anlamlı Değil"}</td></tr>`)
          .join("");
        testBlocks += `
          <div class="alert alert-info">
            <strong>${esc(pr.testName)}:</strong> F(${pr.df1}, ${pr.df2}) = ${pr.f.toFixed(3)}, p = ${window.SurveyStats.fmtP(pr.p)}, η² = ${pr.etaSq.toFixed(3)} ·
            <strong>${sig ? "Gruplar arasında anlamlı fark vardır (p < 0.05)" : "Gruplar arasında anlamlı fark yoktur (p ≥ 0.05)"}</strong>.
          </div>
          <details style="margin-bottom:10px">
            <summary style="cursor:pointer;font-weight:600;color:#14532d">Bonferroni İkili Karşılaştırma (Post-Hoc) Tablosunu Göster</summary>
            <div class="table-scroll" style="margin-top:8px">
              <table class="data-table"><thead><tr><th>Grup Çifti</th><th>Ortalama Farkı</th><th>Bonferroni p</th><th>Karar</th></tr></thead><tbody>${postRows}</tbody></table>
            </div>
          </details>`;
        apaParts.push(`Tek Yönlü ANOVA sonucuna göre ${esc(res.catCol)} değişkenine göre ${esc(res.numCol)} ortalamaları arasında ${sig ? "anlamlı fark saptanmıştır" : "anlamlı fark saptanmamıştır"} (F(${pr.df1}, ${pr.df2}) = ${pr.f.toFixed(2)}, p = ${window.SurveyStats.fmtP(pr.p)}, η² = ${pr.etaSq.toFixed(3)}).`);
      }
    }

    if (res.nonparametric) {
      const np = res.nonparametric;
      const sig = np.p < 0.05;
      if (res.groupCount === 2) {
        testBlocks += `
          <div class="alert alert-info">
            <strong>${esc(np.testName)}:</strong> U = ${np.u.toFixed(1)}, z = ${np.z.toFixed(3)}, p = ${window.SurveyStats.fmtP(np.p)}, etki r = ${np.rEffect.toFixed(3)} →
            <strong>${sig ? "Anlamlı fark vardır (p < 0.05)" : "Anlamlı fark yoktur (p ≥ 0.05)"}</strong>.
          </div>`;
        apaParts.push(`${np.testName} ile U = ${np.u.toFixed(1)}, p = ${window.SurveyStats.fmtP(np.p)} elde edilmiştir.`);
      } else {
        testBlocks += `
          <div class="alert alert-info">
            <strong>${esc(np.testName)}:</strong> χ²(${np.df}) = ${np.h.toFixed(3)}, p = ${window.SurveyStats.fmtP(np.p)}, ε² = ${np.epsSq.toFixed(3)} →
            <strong>${sig ? "Anlamlı fark vardır (p < 0.05)" : "Anlamlı fark yoktur (p ≥ 0.05)"}</strong>.
          </div>`;
        apaParts.push(`${np.testName} sonucuna göre H = ${np.h.toFixed(2)} (sd = ${np.df}, p = ${window.SurveyStats.fmtP(np.p)}) bulunmuştur.`);
      }
    }

    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Grup Karşılaştırma Testi: ${esc(res.catCol)} → ${esc(res.numCol)}</h3></div>
        ${testBlocks}
        <div class="charts-row">
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>Grup</th><th>n</th><th>Ortalama</th><th>SS</th><th>Medyan</th></tr></thead>
              <tbody>${groupRows}</tbody>
            </table>
          </div>
          <div class="chart-box"><h4>Grup Ortalamaları (±1 SS)</h4>${window.SurveyCharts.renderGroupMeansSVG(res.groups, res.numCol)}</div>
        </div>
        <div class="apa-box"><strong>APA Özeti:</strong> ${apaParts.join(" ")}</div>
      </div>
    `;
  }

  function renderChiSquareCard(res) {
    if (res.error) return renderErrorCard("Ki-Kare Bağımsızlık Testi", res.error);
    const head = `<tr><th>${esc(res.col1)} \\ ${esc(res.col2)}</th>` + res.colLabels.map((c) => `<th>${esc(c)}</th>`).join("") + `<th>Toplam</th></tr>`;
    const body = res.rowLabels
      .map(
        (rLbl, i) =>
          `<tr><td><strong>${esc(rLbl)}</strong></td>` +
          res.matrix[i].map((v) => `<td>${v}</td>`).join("") +
          `<td><strong>${res.rowTotals[i]}</strong></td></tr>`
      )
      .join("");

    const sig = res.p < 0.05;
    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Ki-Kare Bağımsızlık Testi (${esc(res.col1)} × ${esc(res.col2)})</h3></div>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Ki-Kare (χ²)</div><div class="kpi-value">${res.chi2.toFixed(3)}</div><div class="kpi-sub">sd = ${res.df}</div></div>
          <div class="kpi-card"><div class="kpi-label">Anlamlılık (p)</div><div class="kpi-value">${window.SurveyStats.fmtP(res.p)}</div><div class="kpi-sub">${sig ? "İlişki anlamlı" : "İlişki anlamlı değil"}</div></div>
          <div class="kpi-card"><div class="kpi-label">Cramér's V</div><div class="kpi-value">${res.cramersV.toFixed(3)}</div><div class="kpi-sub">Etki büyüklüğü (N=${res.n})</div></div>
        </div>
        ${res.lowExpectedCells > 0 ? `<div class="alert alert-error">Uyarı: ${res.lowExpectedCells} hücrede beklenen frekans 5'ten küçüktür; yorumlarken dikkatli olunmalıdır.</div>` : ""}
        <div class="table-scroll"><table class="data-table"><thead>${head}</thead><tbody>${body}</tbody></table></div>
        <div class="apa-box"><strong>APA Özeti:</strong> ${esc(res.col1)} ile ${esc(res.col2)} arasındaki ilişki Ki-Kare bağımsızlık testi ile incelenmiş ve iki değişken arasında istatistiksel olarak ${sig ? "anlamlı bir ilişki bulunmuştur" : "anlamlı bir ilişki bulunmamıştır"} (χ²(${res.df}, N = ${res.n}) = ${res.chi2.toFixed(2)}, p = ${window.SurveyStats.fmtP(res.p)}, Cramér's V = ${res.cramersV.toFixed(3)}).</div>
      </div>
    `;
  }

  function renderRegressionCard(res) {
    if (res.error) return renderErrorCard("Doğrusal Regresyon Analizi", res.error);
    const coefRows = res.coefficients
      .map(
        (c) => `
      <tr>
        <td><strong>${esc(c.name)}</strong></td>
        <td>${c.b.toFixed(4)}</td>
        <td>${c.se.toFixed(4)}</td>
        <td>${c.t.toFixed(3)}</td>
        <td>${window.SurveyStats.fmtP(c.p)}</td>
        <td><span class="badge ${c.p < 0.05 ? "badge-green" : "badge-warn"}">${c.p < 0.05 ? "Anlamlı" : "Anlamsız"}</span></td>
      </tr>
    `
      )
      .join("");

    const sig = res.fP < 0.05;
    return `
      <div class="card analysis-result-card">
        <div class="card-header"><h3>Doğrusal Regresyon Modeli (Bağımlı: ${esc(res.yCol)})</h3></div>
        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">R² (Açıklanan Varyans)</div><div class="kpi-value">%${(res.r2 * 100).toFixed(1)}</div><div class="kpi-sub">Düzeltilmiş R² = ${res.adjR2.toFixed(3)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Model F Testi</div><div class="kpi-value">${res.fStat.toFixed(2)}</div><div class="kpi-sub">F(${res.dfModel}, ${res.dfRes}), p = ${window.SurveyStats.fmtP(res.fP)}</div></div>
          <div class="kpi-card"><div class="kpi-label">RMSE</div><div class="kpi-value">${res.rmse.toFixed(3)}</div><div class="kpi-sub">N = ${res.n} gözlem</div></div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Değişken</th><th>B (Katsayı)</th><th>Std. Hata</th><th>t</th><th>p-değeri</th><th>Anlamlılık</th></tr></thead>
            <tbody>${coefRows}</tbody>
          </table>
        </div>
        <div class="apa-box">
          <strong>APA Özeti:</strong> ${res.xCols.map((x) => esc(x)).join(", ")} değişkenlerinin <em>${esc(res.yCol)}</em> üzerindeki yordayıcı etkisini incelemek üzere kurulan regresyon modeli istatistiksel olarak ${sig ? "anlamlıdır" : "anlamlı değildir"} (F(${res.dfModel}, ${res.dfRes}) = ${res.fStat.toFixed(2)}, p = ${window.SurveyStats.fmtP(res.fP)}). Model toplam varyansın %${(res.r2 * 100).toFixed(1)}'ini açıklamaktadır (Düzeltilmiş R² = ${res.adjR2.toFixed(3)}).
        </div>
      </div>
    `;
  }

  // --- AKADEMİK RAPOR ---
  function renderFullReport(sections) {
    const s = state.cleanResult.stats;
    const now = new Date().toLocaleString("tr-TR");
    const reportEl = $("report-document");

    reportEl.innerHTML = `
      <div class="report-header">
        <h2>Akademik Anket Veri Temizleme ve İstatistiksel Analiz Raporu</h2>
        <p class="muted">Veri Seti: <strong>${esc(state.fileName)}</strong> · Araştırmacı: <strong>${AUTH_USER}</strong> · Tarih: ${esc(now)}</p>
      </div>

      <div class="report-section">
        <h3>1. Veri Hazırlama, Gürültü ve Aykırı Değer Temizliği Özeti</h3>
        <p>
          Başlangıçta veri setinde <strong>${s.rawRowCount}</strong> katılımcı kaydı bulunmaktaydı.
          Yapılan otomatik ön işleme sürecinde; <strong>${s.emptyRemoved}</strong> boş satır,
          <strong>${s.duplicatesRemoved}</strong> mükerrer kayıt,
          <strong>${s.straightLineRemoved}</strong> düz işaretleme (düşük varyanslı gürültülü yanıt) ve
          <strong>${s.highMissingRemoved}</strong> aşırı eksik veri içeren katılımcı ile
          <strong>${s.outlierRowsRemoved}</strong> aykırı satır çıkarılmıştır.
          Toplam <strong>${s.outliersDetectedCount}</strong> istatistiksel/ölçek dışı aykırı değer tespit edilerek
          <strong>${s.outliersFixedCount}</strong> müdahale gerçekleştirilmiş,
          <strong>${s.numericExtractedCount + s.textNormalizedCount}</strong> gürültülü hücre düzeltilmiştir.
          Tüm analizler temizlenmiş <strong>N = ${s.cleanRowCount}</strong> geçerli katılımcı verisi üzerinden yürütülmüştür.
        </p>
      </div>

      ${sections
        .map(
          (sec, idx) => `
        <div class="report-section">
          <h3>${idx + 2}. ${esc(sec.title)}</h3>
          ${sec.html}
        </div>
      `
        )
        .join("")}
    `;
  }

  function initAnalysesAndReport() {
    $("run-selected-analyses-btn").addEventListener("click", runSelectedAnalyses);
    $("print-report-btn").addEventListener("click", () => {
      window.print();
    });
  }

  // --- BAŞLATMA ---
  document.addEventListener("DOMContentLoaded", () => {
    initAuth();
    initNavigation();
    initUpload();
    initCleaning();
    initAnalysesAndReport();
  });
})();
