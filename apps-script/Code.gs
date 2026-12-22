/**
 * Navira Hafiz Budgetin: API Google Apps Script untuk aplikasi PWA.
 * Membaca dan menulis tab di Google Sheet. Setiap permintaan wajib membawa kunci rahasia.
 *
 * Sekali saja setelah menempel kode ini: pilih fungsi buatKunci lalu klik Jalankan.
 */

// Kolom kunci tiap tab dan kolom bertipe tanggal.
const TABS = {
  Transaksi: { key: 'ID', date: ['Tanggal'] },
  Dompet:    { key: 'Nama Dompet', date: [] },
  Kategori:  { key: 'Kategori', date: [] },
  Budget:    { key: 'Kategori', date: [] },
  Tabungan:  { key: 'ID', date: ['Tenggat'] },
  Tagihan:   { key: 'ID', date: ['Terakhir Dibayar'] },
  Utang:     { key: 'ID', date: ['Tanggal'] }
};

// Rumus kolom hitung. {r} diganti nomor baris.
const T_ = 'Transaksi!';
const FORMULAS = {
  Dompet: {
    'Total Masuk': '=SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$H$2:$H,$A{r},' + T_ + '$F$2:$F,"Pemasukan")+SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$K$2:$K,$A{r},' + T_ + '$F$2:$F,"Transfer")',
    'Total Keluar': '=SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$H$2:$H,$A{r})-SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$H$2:$H,$A{r},' + T_ + '$F$2:$F,"Pemasukan")',
    'Saldo Saat Ini': '=C{r}+D{r}-E{r}'
  },
  Budget: {
    'Terpakai': '=SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$G$2:$G,$A{r},' + T_ + '$F$2:$F,"Pengeluaran",' + T_ + '$C$2:$C,Ringkasan!$B$3,' + T_ + '$D$2:$D,Ringkasan!$B$4)',
    'Sisa': '=B{r}-C{r}',
    'Persentase': '=IF(B{r}=0,0,C{r}/B{r})'
  },
  Tabungan: {
    'Terkumpul': '=SUMIFS(' + T_ + '$I$2:$I,' + T_ + '$F$2:$F,"Tabungan",' + T_ + '$G$2:$G,$B{r})',
    'Sisa': '=C{r}-E{r}',
    'Progress': '=IF(C{r}=0,0,E{r}/C{r})'
  },
  Utang: {
    'Sisa': '=E{r}-F{r}',
    'Status': '=IF(G{r}<=0,"Lunas","Belum lunas")'
  }
};

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

/** Jalankan dari editor untuk membuat (atau mengganti) kunci rahasia. Lihat hasilnya di log. */
function buatKunci() {
  const kunci = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 40);
  const props = PropertiesService.getScriptProperties();
  props.setProperty('API_KEY', kunci);
  // ID spreadsheet disimpan di properti script, tidak ditulis di kode.
  props.setProperty('SHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  Logger.log('Kunci rahasia: ' + kunci);
}

function doGet() {
  return ContentService.createTextOutput('API Navira Hafiz Budgetin aktif.');
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const kunci = PropertiesService.getScriptProperties().getProperty('API_KEY');
    if (!kunci || req.key !== kunci) return json_({ ok: false, code: 'auth', error: 'Kunci rahasia salah atau belum dibuat' });
    let data = null;
    if (req.action === 'getData') data = getData_();
    else if (req.action === 'upsertRow') data = upsertRow_(req.tab, req.obj);
    else if (req.action === 'removeRow') data = removeRow_(req.tab, req.id);
    else throw new Error('Aksi tidak dikenal');
    return json_({ ok: true, data: data });
  } catch (err) {
    return json_({ ok: false, code: 'error', error: String(err && err.message || err) });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Teks yang diawali = + - @ disimpan sebagai teks, bukan dijalankan sebagai rumus. */
function aman_(v) {
  return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
}

/** setFormula memakai koma; kalau spreadsheet menolaknya, ulangi dengan titik koma. */
// Locale tertentu (termasuk Indonesia) memisahkan argumen rumus dengan titik koma.
// Argumen rumus di sini tidak ada yang mengandung koma di dalam teks, jadi aman diganti.
function setFormula_(range, f) {
  const locale = range.getSheet().getParent().getSpreadsheetLocale();
  const titikKoma = f.replace(/,/g, ';');
  const urutan = /^(in|id)/.test(locale) ? [titikKoma, f] : [f, titikKoma];
  range.setFormula(urutan[0]);
  SpreadsheetApp.flush();
  if (String(range.getDisplayValue()).indexOf('#ERROR') === 0) range.setFormula(urutan[1]);
}

function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Jalankan fungsi buatKunci dulu dari Apps Script di spreadsheet');
  return SpreadsheetApp.openById(id);
}

function tz_() {
  return ss_().getSpreadsheetTimeZone();
}

function toDate_(s) {
  const p = String(s).slice(0, 10).split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function readTab_(name) {
  const sh = ss_().getSheetByName(name);
  if (!sh || sh.getLastRow() < 1) return [];
  const vals = sh.getDataRange().getValues();
  const head = vals.shift().map(String);
  const keyIdx = head.indexOf(TABS[name].key);
  const tz = tz_();
  const out = [];
  vals.forEach(function (r) {
    if (r[keyIdx] === '' || r[keyIdx] === null) return;
    const o = {};
    head.forEach(function (h, i) {
      let v = r[i];
      if (v instanceof Date) v = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
      o[h] = v;
    });
    out.push(o);
  });
  return out;
}

/** Seluruh data sekali jalan. */
function getData_() {
  const d = {};
  Object.keys(TABS).forEach(function (n) { d[n] = readTab_(n); });
  return d;
}

/** Tambah atau ubah satu baris. Baris dicari lewat kolom kunci tab. */
function upsertRow_(tab, obj) {
  const cfg = TABS[tab];
  if (!cfg) throw new Error('Tab tidak dikenal: ' + tab);
  if (obj[cfg.key] === undefined || obj[cfg.key] === '') throw new Error('Kolom ' + cfg.key + ' wajib diisi');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ss_().getSheetByName(tab);
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const keyCol = head.indexOf(cfg.key) + 1;
    const last = sh.getLastRow();
    const keys = last > 1 ? sh.getRange(2, keyCol, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    const idx = keys.indexOf(String(obj[cfg.key]));
    const row = idx >= 0 ? idx + 2 : last + 1;
    const fcols = FORMULAS[tab] || {};

    if (tab === 'Transaksi' && obj.Tanggal) {
      const d = toDate_(obj.Tanggal);
      obj.Bulan = BULAN[d.getMonth()];
      obj.Tahun = d.getFullYear();
    }
    const conv = function (h, v) {
      if (cfg.date.indexOf(h) >= 0) return v ? toDate_(v) : '';
      return aman_(v);
    };

    if (idx < 0) {
      const vals = head.map(function (h) {
        if (h in fcols) return '';
        return (h in obj) ? conv(h, obj[h]) : '';
      });
      sh.getRange(row, 1, 1, head.length).setValues([vals]);
    } else {
      head.forEach(function (h, i) {
        if (!(h in fcols) && (h in obj)) sh.getRange(row, i + 1).setValue(conv(h, obj[h]));
      });
    }
    head.forEach(function (h, i) {
      if (h in fcols) setFormula_(sh.getRange(row, i + 1), fcols[h].replace(/\{r\}/g, row));
    });
    return { row: row };
  } finally {
    lock.releaseLock();
  }
}

/** Hapus satu baris berdasarkan nilai kolom kunci. */
function removeRow_(tab, key) {
  const cfg = TABS[tab];
  if (!cfg) throw new Error('Tab tidak dikenal: ' + tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = ss_().getSheetByName(tab);
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    const keyCol = head.indexOf(cfg.key) + 1;
    const last = sh.getLastRow();
    if (last < 2) return false;
    const keys = sh.getRange(2, keyCol, last - 1, 1).getValues().map(function (r) { return String(r[0]); });
    const idx = keys.indexOf(String(key));
    if (idx < 0) return false;
    sh.deleteRow(idx + 2);
    return true;
  } finally {
    lock.releaseLock();
  }
}
