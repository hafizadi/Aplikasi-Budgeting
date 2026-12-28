# Memasang Navira Hafiz Budgetin (PWA)

Alamat aplikasi: https://hafizadi.github.io/Aplikasi-Budgeting/

## 1. API di Apps Script (sekali saja, akun pemilik spreadsheet)

1. Di spreadsheet, buka **Ekstensi → Apps Script**.
2. Ganti isi `Code.gs` dengan `apps-script/Code.gs`.
3. Di **Pengaturan proyek**, tampilkan file manifes, lalu ganti isi `appsscript.json` dengan `apps-script/appsscript.json`.
4. Jalankan fungsi **buatKunci** dan izinkan aksesnya. Kunci rahasia muncul di log.
5. **Terapkan → Deployment baru → Aplikasi web**. Jalankan sebagai **Saya**, akses **Siapa saja**.

Buat deployment **baru**, jangan mengedit yang lama. Dengan begitu aplikasi versi lama tetap jalan di URL-nya sendiri.

## 2. Sambungkan HP

1. Buka alamat aplikasi, ketuk **Mode demo**, isi URL `/exec` dan kunci, lalu **Sambungkan**.
2. Untuk HP lain: ketuk status **Tersinkron → Salin link untuk HP lain**, lalu kirim link itu secara pribadi. Begitu dibuka, HP itu langsung tersambung.

## 3. Pasang di layar utama

- Android (Chrome): menu titik tiga → **Instal aplikasi**.
- iPhone (Safari): Bagikan → **Tambah ke Layar Utama**. Buka dari ikonnya, ketuk **Mode demo**, lalu tempel link sambungan. Penyimpanan aplikasi terpisah dari Safari.

## Keamanan

- Siapa pun yang punya link sambungan, atau URL API beserta kuncinya, bisa membaca dan mengubah data. Jangan kirim di grup.
- Ubah akses spreadsheet menjadi **Terbatas**. Orang yang bisa mengedit spreadsheet juga bisa melihat kunci di Apps Script.
- Kalau link bocor atau HP hilang, jalankan **buatKunci** lagi, lalu sambungkan ulang.

## Cara kerja data

- **Saldo aktual** adalah isi dompet milik Hafiz dan milik Navira, ditampilkan terpisah.
- **Saldo tabungan bersama** adalah setoran ke target tabungan ditambah isi dompet milik `Bersama`.
- Saat offline, transaksi masuk antrean dan dikirim ketika aplikasi dibuka dengan internet.
- Kolom Terpakai, Sisa, Saldo, Terkumpul, dan Progress adalah rumus. Jangan diisi manual.
