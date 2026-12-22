# Memasang Navira Hafiz Budgetin (PWA)

Aplikasi ini terdiri dari dua bagian:

| Bagian | Isi | Dipasang di |
|---|---|---|
| `apps-script` | API yang membaca dan menulis Google Sheet | Apps Script di spreadsheet |
| `pwa` (juga dikemas sebagai `budgetin-pwa.zip`) | Aplikasi yang dibuka di HP | Hosting situs statis, misalnya Netlify |

## 1. Pasang API di Apps Script

1. Buka spreadsheet **Navira Hafiz Budgetin 2027**, lalu **Ekstensi → Apps Script**.
2. Ganti isi `Code.gs` dengan berkas `apps-script/Code.gs`.
3. Buka **Pengaturan proyek**, centang **Tampilkan file manifes "appsscript.json"**, lalu ganti isinya dengan `apps-script/appsscript.json`.
4. Di editor, pilih fungsi **buatKunci** di bagian atas, klik **Jalankan**, dan izinkan akses. Salin kunci rahasia yang muncul di log.
5. **Terapkan → Deployment baru → Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Yang memiliki akses: **Siapa saja**
6. Salin **URL aplikasi web** (berakhiran `/exec`).

Kalau sebelumnya kamu sudah memasang versi lama, hapus file HTML `Index` di Apps Script. Lalu pakai **Kelola deployment → Edit → Versi baru** dengan dua pilihan di langkah 5.

## 2. Hosting aplikasinya

PWA butuh alamat `https`. Cara paling cepat dengan Netlify:

1. Buat akun gratis di netlify.com.
2. Buka app.netlify.com/drop, lalu seret `budgetin-pwa.zip` (atau folder `pwa`) ke halaman itu.
3. Salin alamat situs yang diberikan.

**Atau pakai GitHub Pages** dari repositori ini. Isi folder `pwa` sudah ada di branch `gh-pages`. Buka **Settings → Pages**, pilih **Deploy from a branch**, branch `gh-pages`, folder `/ (root)`, lalu **Save**. Alamatnya `https://hafizadi.github.io/Aplikasi-Budgeting/`.

Setelah mengubah folder `pwa` di `main`, perbarui juga branch `gh-pages`:

```
git subtree push --prefix pwa origin gh-pages
```

## 3. Pasang di HP dan sambungkan

1. Buka alamat situs di HP.
   - Android (Chrome): menu titik tiga, lalu **Instal aplikasi**.
   - iPhone (Safari): tombol Bagikan, lalu **Tambah ke Layar Utama**.
2. Buka aplikasi dari ikon di layar utama.
3. Ketuk **Mode demo** di bagian atas, isi URL `/exec` dan kunci rahasia, lalu **Sambungkan**.

Lakukan hal yang sama di HP Navira dengan URL dan kunci yang sama. Di iPhone, sambungkan dari aplikasi yang sudah terpasang, karena penyimpanannya terpisah dari Safari.

## Keamanan

- **Ubah akses spreadsheet menjadi Terbatas** (tombol Bagikan → Akses umum → Terbatas), lalu undang Navira sebagai Editor. Orang yang bisa mengedit spreadsheet juga bisa melihat kunci rahasia di Apps Script.
- Akses "Siapa saja" berarti URL API bisa dipanggil dari mana pun. Yang melindungi data adalah **kunci rahasia**. Siapa pun yang punya URL dan kunci bisa membaca serta mengubah data keuangan kalian.
- Jangan taruh kunci di repositori atau kirim di grup.
- Kalau kunci bocor atau HP hilang, jalankan **buatKunci** lagi. Kunci lama langsung tidak berlaku. Masukkan kunci baru di HP kalian.
- Ikon aplikasi memakai foto kalian, jadi foto itu bisa dilihat siapa pun yang membuka alamat situs.

## Saat offline

- Aplikasi tetap terbuka dan menampilkan data terakhir.
- Transaksi yang dicatat saat offline masuk antrean. Status di atas menunjukkan jumlahnya.
- Antrean dikirim saat aplikasi aktif dan internet tersambung lagi. Buka aplikasinya sekali setelah online.

## Cara kerja data

- Semua transaksi tersimpan di tab `Transaksi`. Kamu juga boleh mengisi langsung di sana.
- Kolom Terpakai, Sisa, Saldo, Terkumpul, dan Progress adalah rumus. Jangan diisi manual.
- **Saldo aktual** adalah isi dompet milik Hafiz dan milik Navira, ditampilkan terpisah.
- **Saldo tabungan bersama** adalah semua setoran ke target tabungan ditambah isi dompet milik `Bersama` (termasuk `Tunai`). Uang bersama yang disimpan di rekening pribadi tetap terhitung sebagai saldo aktual pemilik rekening.
- Setoran tabungan adalah transaksi bertipe `Tabungan`, dengan `Kategori` berisi nama target.
- Patungan dihitung dari transaksi `Bersama`. Pembayarnya dibaca dari pemilik dompet yang dipakai.

## Kalau ada masalah

- **"Kunci rahasia salah atau belum dibuat"**: jalankan `buatKunci` lalu salin ulang kuncinya.
- **"Gagal menghubungi"**: cek akses deployment sudah **Siapa saja** dan URL berakhiran `/exec`.
- **Setelah mengubah `Code.gs`**: **Kelola deployment → Edit → Versi baru**. URL tetap sama.
- **Setelah mengubah aplikasi**: unggah ulang folder `pwa` ke situs yang sama. HP mengambil versi baru saat dibuka dengan internet.
