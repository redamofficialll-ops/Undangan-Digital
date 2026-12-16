export function generateWeddingAppsScript(params: {
  secret: string;
  serverOrigin: string;
  coupleTitle: string;
  spreadsheetId?: string;
}): string {
  const cleanOrigin = params.serverOrigin.trim().replace(/\/+$/, '');
  const safeSecret = params.secret.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const safeOrigin = cleanOrigin.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const safeTitle = (params.coupleTitle || 'Pernikahan').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const safeSpreadsheetId = (params.spreadsheetId || '').trim().replace(/\\/g, '\\\\').replace(/"/g, '\\"');

  return `/**
 * ============================================================================
 * NISKALA — GOOGLE APPS SCRIPT SINKRONISASI OTOMATIS 24/7
 * Undangan: ${safeTitle}
 * ============================================================================
 * Cara Pakai:
 * 1. Buka Google Spreadsheet Anda > klik menu Ekstensi (Extensions) > Apps Script.
 * 2. Hapus semua kode bawaan, tempel seluruh kode ini, lalu tekan Ctrl+S (Simpan).
 * 3. Klik Terapkan (Deploy) > Deployment baru (New deployment).
 * 4. Pilih jenis: Aplikasi web (Web app).
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 5. Klik Terapkan, izinkan akses Google, lalu salin URL Web App (/exec).
 * 6. Tempel URL Web App tersebut ke Portal Mempelai > menu Google Sheets.
 * ============================================================================
 */

const NISKALA_CONFIG = {
  SECRET: "${safeSecret}",
  SERVER_URL: "${safeOrigin}",
  SPREADSHEET_ID: "${safeSpreadsheetId}",
  SHEET_SUMMARY: "Ringkasan",
  SHEET_GUESTS: "Data Tamu",
  SHEET_GIFTS: "Hadiah & Amplop",
  SHEET_GUESTBOOK: "Buku Tamu"
};

/**
 * Menerima kiriman data otomatis (real-time push) setiap kali ada:
 * - Tamu mendaftar atau mengisi RSVP
 * - Tamu mengirim ucapan di Buku Tamu
 * - Tamu mengirim konfirmasi Hadiah / Amplop
 * - Mempelai menambah/mengubah data tamu di Portal
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Body request kosong." });
    }

    const payload = JSON.parse(e.postData.contents);
    if (!payload || payload.secret !== NISKALA_CONFIG.SECRET) {
      return jsonResponse({ ok: false, error: "Token rahasia tidak cocok. Salin ulang kode Apps Script terbaru dari Portal Mempelai lalu Deploy ulang." });
    }

    writeAllSheets(payload);

    return jsonResponse({
      ok: true,
      message: "Data undangan berhasil disinkronkan ke Google Sheets.",
      syncedAt: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

/**
 * Cek status Web App saat URL dibuka di browser.
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: "Niskala Wedding Auto-Sync",
    couple: "${safeTitle}",
    message: "Webhook Google Apps Script aktif dan siap menerima sinkronisasi otomatis."
  });
}

/**
 * Menambahkan menu khusus "Niskala Sync" di barisan menu Google Sheets.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Niskala Sync")
    .addItem("Tarik Data Terbaru dari Server", "tarikDataDariServer")
    .addSeparator()
    .addItem("Aktifkan Sinkron Otomatis Tiap 5 Menit", "aktifkanTriggerOtomatis")
    .addItem("Nonaktifkan Trigger Otomatis", "hapusTriggerOtomatis")
    .addToUi();
}

/**
 * Menarik data langsung dari server undangan ke Google Sheets.
 */
function tarikDataDariServer() {
  const baseUrl = String(NISKALA_CONFIG.SERVER_URL || "").trim().replace(/\\/+$/, "");
  if (!baseUrl) {
    throw new Error("SERVER_URL belum diisi pada NISKALA_CONFIG.");
  }
  if (!/^https?:\\/\\//i.test(baseUrl)) {
    throw new Error("SERVER_URL tidak valid (" + baseUrl + "). Pastikan diawali https://");
  }

  const url = baseUrl + "/api/apps-script/pull?secret=" + encodeURIComponent(NISKALA_CONFIG.SECRET);
  const res = UrlFetchApp.fetch(url, {
    method: "get",
    headers: {
      "x-apps-script-secret": NISKALA_CONFIG.SECRET,
      "Accept": "application/json"
    },
    followRedirects: true,
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  const bodyText = String(res.getContentText() || "");
  const trimmed = bodyText.trim();

  if (trimmed.charAt(0) === "<") {
    throw new Error(
      "Server mengembalikan halaman HTML, bukan JSON (HTTP " + code + "). " +
      "Pastikan SERVER_URL memakai URL Publik/Shared App (bukan URL preview privat ais-dev-...) atau jalankan sinkronisasi langsung dari tombol 'Sinkronkan Sekarang' di Portal Mempelai."
    );
  }

  let payload;
  try {
    payload = JSON.parse(trimmed);
  } catch (parseErr) {
    throw new Error("Respon server bukan JSON valid (HTTP " + code + "): " + trimmed.slice(0, 180));
  }

  if (code < 200 || code >= 300 || !payload || !payload.ok) {
    throw new Error((payload && payload.error) || ("Gagal mengambil data (HTTP " + code + ")."));
  }

  const ss = writeAllSheets(payload);
  try {
    if (ss) {
      ss.toast("Data undangan terbaru berhasil ditarik ke Google Sheets!", "Niskala Sync", 5);
    }
  } catch (toastErr) {
    // Abaikan jika dijalankan dari trigger otomatis tanpa UI aktif
  }
}

/**
 * Membuat trigger otomatis setiap 5 menit (opsional tambahan).
 */
function aktifkanTriggerOtomatis() {
  hapusTriggerOtomatis(true);
  ScriptApp.newTrigger("tarikDataDariServer")
    .timeBased()
    .everyMinutes(5)
    .create();
  SpreadsheetApp.getUi().alert("Berhasil! Google Sheet akan menarik data otomatis setiap 5 menit.");
}

/**
 * Menghapus trigger otomatis.
 */
function hapusTriggerOtomatis(silent) {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (trigger) {
    if (trigger.getHandlerFunction() === "tarikDataDariServer") {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  if (!silent) {
    SpreadsheetApp.getUi().alert("Trigger sinkronisasi terjadwal telah dinonaktifkan.");
  }
}

function extractSheetIdSafe(raw) {
  const str = String(raw || "").trim();
  if (!str) return "";
  const m = str.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9_-]+)/);
  return m && m[1] ? m[1] : str;
}

/**
 * Menulis dan merapikan seluruh 4 tab laporan secara aman & konsisten.
 */
function writeAllSheets(payload) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const fallbackSheetId = extractSheetIdSafe(payload.spreadsheetId || NISKALA_CONFIG.SPREADSHEET_ID);
    const ss = SpreadsheetApp.getActiveSpreadsheet() || (fallbackSheetId ? SpreadsheetApp.openById(fallbackSheetId) : null);
    if (!ss) {
      throw new Error("Spreadsheet tujuan tidak ditemukan. Pastikan script dipasang melalui Ekstensi > Apps Script dari dalam Google Spreadsheet atau isi SPREADSHEET_ID.");
    }
    const coupleTitle = payload.coupleTitle || "${safeTitle}";
    const originUrl = String(payload.originUrl || NISKALA_CONFIG.SERVER_URL || "").trim().replace(/\\/+$/, "");
    const guests = Array.isArray(payload.guests) ? payload.guests : [];
    const gifts = Array.isArray(payload.gifts) ? payload.gifts : [];
    const guestbook = Array.isArray(payload.guestbook) ? payload.guestbook : [];
    const stats = payload.stats || {};
    const nowText = formatDateTimeID(payload.syncedAt || new Date().toISOString());

    writeSummarySheet(ss, coupleTitle, stats, guests, gifts, guestbook, nowText);
    writeGuestsSheet(ss, guests, originUrl);
    writeGiftsSheet(ss, gifts);
    writeGuestbookSheet(ss, guestbook);
    return ss;
  } finally {
    lock.releaseLock();
  }
}

function clearSheetSafely(sheet) {
  try {
    const maxR = sheet.getMaxRows();
    const maxC = sheet.getMaxColumns();
    if (maxR > 0 && maxC > 0) {
      sheet.getRange(1, 1, maxR, maxC).breakApart();
    }
  } catch (e) {
    // Abaikan jika tidak ada sel tergabung
  }
  sheet.clear();
}

function writeSummarySheet(ss, coupleTitle, stats, guests, gifts, guestbook, nowText) {
  const sheet = getOrCreateSheet(ss, NISKALA_CONFIG.SHEET_SUMMARY);
  clearSheetSafely(sheet);

  const totalGiftNominal = gifts.reduce(function (sum, g) {
    return sum + (Number(g.amount) || 0);
  }, 0);

  const rows = [
    ["LAPORAN UNDANGAN PERNIKAHAN — " + coupleTitle.toUpperCase(), ""],
    ["Diperbarui Otomatis", nowText],
    ["", ""],
    ["RINGKASAN KEHADIRAN TAMU", "JUMLAH"],
    ["Total Tamu Terdaftar / Diundang", Number(stats.total_invited || guests.length || 0)],
    ["Konfirmasi Hadir (Undangan)", Number(stats.attending_count || 0)],
    ["Total Tamu Hadir (Pax)", Number(stats.total_pax_attending || 0)],
    ["Tidak Hadir", Number(stats.not_attending_count || 0)],
    ["Belum Konfirmasi (Menunggu)", Number(stats.pending_count || 0)],
    ["", ""],
    ["RINGKASAN HADIAH & BUKU TAMU", "TOTAL"],
    ["Total Konfirmasi Hadiah Masuk", gifts.length],
    ["Total Nominal Transfer Tercatat (Rp)", totalGiftNominal],
    ["Total Ucapan di Buku Tamu", guestbook.length]
  ];

  sheet.getRange(1, 1, rows.length, 2).setValues(rows);

  // Styling judul & header
  sheet.getRange("A1:B1")
    .merge()
    .setBackground("#1F4E3D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(12)
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 34);

  sheet.getRange("A2:B2")
    .setBackground("#F1F5F9")
    .setFontColor("#475569")
    .setFontSize(10);

  ["A4:B4", "A11:B11"].forEach(function (rng) {
    sheet.getRange(rng)
      .setBackground("#E6EFEA")
      .setFontColor("#1F4E3D")
      .setFontWeight("bold")
      .setFontSize(10);
  });

  sheet.getRange("B5:B9").setNumberFormat("#,##0").setHorizontalAlignment("right");
  sheet.getRange("B12").setNumberFormat("#,##0").setHorizontalAlignment("right");
  sheet.getRange("B13").setNumberFormat('"Rp "#,##0').setHorizontalAlignment("right").setFontWeight("bold");
  sheet.getRange("B14").setNumberFormat("#,##0").setHorizontalAlignment("right");

  sheet.setColumnWidth(1, 340);
  sheet.setColumnWidth(2, 220);
}

function writeGuestsSheet(ss, guests, originUrl) {
  const sheet = getOrCreateSheet(ss, NISKALA_CONFIG.SHEET_GUESTS);
  clearSheetSafely(sheet);

  const headers = [
    "ID",
    "Nama Tamu",
    "Kategori / Grup",
    "No. Telepon / WA",
    "Status Kehadiran",
    "Jumlah Pax",
    "Catatan",
    "Tautan Unik Undangan",
    "Waktu Konfirmasi",
    "Waktu Dibuat"
  ];

  const sorted = guests.slice().sort(function (a, b) {
    return Number(a.id) - Number(b.id);
  });

  const dataRows = sorted.map(function (g) {
    const inviteLink = originUrl ? originUrl + "/?tamu=" + encodeURIComponent(g.slug || "") : "?tamu=" + (g.slug || "");
    return [
      Number(g.id) || "",
      safeCell(g.name),
      safeCell(g.group_name || "Sahabat"),
      safeCell(g.phone || "-"),
      statusLabel(g.rsvp_status),
      g.rsvp_status === "attending" ? Number(g.pax_count || 1) : 0,
      safeCell(g.notes || "-"),
      inviteLink,
      g.rsvp_updated_at ? formatDateTimeID(g.rsvp_updated_at) : "-",
      g.created_at ? formatDateTimeID(g.created_at) : "-"
    ];
  });

  const allRows = [headers].concat(dataRows);
  sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  styleHeaderRow(sheet, headers.length);
  sheet.setFrozenRows(1);

  if (dataRows.length > 0) {
    sheet.getRange(2, 4, dataRows.length, 1).setNumberFormat("@");
    sheet.getRange(2, 1, dataRows.length, 1).setHorizontalAlignment("center");
    sheet.getRange(2, 6, dataRows.length, 1).setHorizontalAlignment("center").setNumberFormat("#,##0");

    for (var i = 0; i < dataRows.length; i++) {
      var rowIdx = i + 2;
      var bg = i % 2 === 1 ? "#F8FAFC" : "#FFFFFF";
      sheet.getRange(rowIdx, 1, 1, headers.length).setBackground(bg).setVerticalAlignment("middle");

      var statusCell = sheet.getRange(rowIdx, 5);
      var statusVal = dataRows[i][4];
      statusCell.setHorizontalAlignment("center").setFontWeight("bold");
      if (statusVal === "Hadir") {
        statusCell.setBackground("#DCFCE7").setFontColor("#166534");
      } else if (statusVal === "Tidak Hadir") {
        statusCell.setBackground("#FEE2E2").setFontColor("#991B1B");
      } else {
        statusCell.setBackground("#FEF3C7").setFontColor("#92400E");
      }
    }
  }

  for (var col = 1; col <= headers.length; col++) {
    try {
      sheet.autoResizeColumn(col);
    } catch (e) {
      // Abaikan jika gagal auto-resize
    }
  }
}

function writeGiftsSheet(ss, gifts) {
  const sheet = getOrCreateSheet(ss, NISKALA_CONFIG.SHEET_GIFTS);
  clearSheetSafely(sheet);

  const headers = [
    "ID",
    "Nama Pengirim",
    "Jenis Hadiah",
    "Tujuan Rekening / Alamat",
    "Nominal (Rp)",
    "Ucapan / Catatan",
    "Waktu Konfirmasi"
  ];

  const sorted = gifts.slice().sort(function (a, b) {
    return Number(b.id) - Number(a.id);
  });

  const dataRows = sorted.map(function (item) {
    return [
      Number(item.id) || "",
      safeCell(item.sender_name),
      item.gift_type === "kado" ? "Kado Fisik" : "Transfer / Amplop Digital",
      safeCell(item.target_account || "-"),
      Number(item.amount) || 0,
      safeCell(item.message || "-"),
      item.created_at ? formatDateTimeID(item.created_at) : "-"
    ];
  });

  const allRows = [headers].concat(dataRows);
  sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  styleHeaderRow(sheet, headers.length);
  sheet.setFrozenRows(1);

  if (dataRows.length > 0) {
    sheet.getRange(2, 1, dataRows.length, 1).setHorizontalAlignment("center");
    sheet.getRange(2, 5, dataRows.length, 1).setNumberFormat('"Rp "#,##0').setHorizontalAlignment("right");
    sheet.getRange(2, 6, dataRows.length, 1).setWrap(true);
  }

  for (var col = 1; col <= headers.length; col++) {
    try {
      sheet.autoResizeColumn(col);
    } catch (e) {
      // Abaikan
    }
  }
}

function writeGuestbookSheet(ss, guestbook) {
  const sheet = getOrCreateSheet(ss, NISKALA_CONFIG.SHEET_GUESTBOOK);
  clearSheetSafely(sheet);

  const headers = [
    "ID",
    "Nama Pengirim",
    "Status Kehadiran",
    "Ucapan & Doa Restu",
    "Waktu Kirim"
  ];

  const sorted = guestbook.slice().sort(function (a, b) {
    return Number(b.id) - Number(a.id);
  });

  const dataRows = sorted.map(function (entry) {
    return [
      Number(entry.id) || "",
      safeCell(entry.sender_name),
      statusLabel(entry.attendance_status),
      safeCell(entry.message),
      entry.created_at ? formatDateTimeID(entry.created_at) : "-"
    ];
  });

  const allRows = [headers].concat(dataRows);
  sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  styleHeaderRow(sheet, headers.length);
  sheet.setFrozenRows(1);

  if (dataRows.length > 0) {
    sheet.getRange(2, 1, dataRows.length, 1).setHorizontalAlignment("center");
    sheet.getRange(2, 4, dataRows.length, 1).setWrap(true);
  }

  sheet.setColumnWidth(1, 60);
  sheet.setColumnWidth(2, 220);
  sheet.setColumnWidth(3, 150);
  sheet.setColumnWidth(4, 420);
  sheet.setColumnWidth(5, 180);
}

function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function styleHeaderRow(sheet, colCount) {
  sheet.getRange(1, 1, 1, colCount)
    .setBackground("#1F4E3D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(10)
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 30);
}

function statusLabel(status) {
  if (status === "attending") return "Hadir";
  if (status === "not_attending") return "Tidak Hadir";
  return "Belum Konfirmasi";
}

function safeCell(val) {
  var str = val === null || val === undefined ? "" : String(val);
  if (/^[=+\\-@\\t\\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function formatDateTimeID(isoStr) {
  try {
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr || "-");
    return Utilities.formatDate(d, "Asia/Jakarta", "dd/MM/yyyy HH:mm:ss") + " WIB";
  } catch (e) {
    return String(isoStr || "-");
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
}
