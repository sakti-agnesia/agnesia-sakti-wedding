# Agnesia & Sakti — Wedding Website

Website undangan digital Classic Luxury dengan palet champagne, cream, dan earth tone. Dibuat dengan HTML, CSS, dan JavaScript untuk GitHub Pages.

## 1. Publikasikan di GitHub Pages

1. Login ke GitHub dengan username `sakti-agnesia`.
2. Buat repository baru bernama `agnesia-sakti-wedding`.
3. Pilih **Public** dan buat repository.
4. Upload seluruh isi folder ini (index.html, style.css, script.js, README.md, dan folder apps-script).
5. Buka **Settings → Pages**.
6. Pada **Build and deployment**, pilih **Deploy from a branch**.
7. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
8. Tunggu beberapa menit. URL yang diharapkan:
   https://sakti-agnesia.github.io/agnesia-sakti-wedding/

## 2. Personalisasi nama tamu

Tambahkan parameter `?to=` di belakang URL dan gunakan URL-encoding untuk spasi.

Contoh:
`https://sakti-agnesia.github.io/agnesia-sakti-wedding/?to=Keluarga%20Budi`

Nama tamu akan tampil pada cover dan otomatis mengisi nama pada form RSVP.

## 3. Aktifkan RSVP ke Google Sheets

1. Buat Google Sheet baru.
2. Buka **Extensions → Apps Script**.
3. Salin isi file `apps-script/Code.gs` ke editor Apps Script.
4. Simpan, lalu pilih **Deploy → New deployment → Web app**.
5. Set **Execute as: Me** dan **Who has access: Anyone**. Lakukan deploy dan berikan otorisasi.
6. Salin URL Web App yang berakhiran `/exec`.
7. Buka `script.js`, isi `APPS_SCRIPT_URL` dengan URL tersebut.
8. Upload ulang `script.js` ke repository.

Catatan: RSVP menyimpan nama, pilihan hadir, jumlah tamu, dan ucapan ke spreadsheet. Uji dengan satu RSVP percobaan sebelum membagikan undangan.

## 4. Ganti foto

Siapkan foto milik sendiri, optimalkan ukuran file, lalu unggah ke folder `assets/`. Untuk saat ini, area foto masih berupa placeholder agar foto final dapat dipilih belakangan. Setelah foto siap, elemen `.story-photo` dan `.gallery-grid` dapat diganti menjadi tag `<img>` dengan sumber `assets/nama-file.jpg`.

## 5. Tambahkan musik

Unggah file audio yang Anda punya hak untuk menggunakannya ke folder `assets/`. Di `index.html`, ubah elemen audio menjadi:
`<audio id="weddingAudio" loop preload="none" src="assets/musik.mp3"></audio>`

Browser biasanya memerlukan interaksi pengguna sebelum musik dapat diputar. Tombol musik tersedia di pojok kanan atas.

## 6. Isi wedding gift

Di `index.html`, cari bagian `Wedding Gift`, lalu ganti:
- `Nama Bank`
- `0000000000`
- `Nama Penerima`

Ganti dengan informasi rekening yang memang ingin dipublikasikan.

## 7. Data acara saat ini

- Mempelai: Agnesia & Sakti
- Tanggal: 7 Februari 2027
- Akad: 15.30–17.00 WIB
- Resepsi: 18.30–21.00 WIB
- Venue: Karsa Land Bandung, Lembang, Kabupaten Bandung Barat

## Catatan privasi dan keamanan

GitHub Pages adalah hosting publik. Jangan masukkan data pribadi yang tidak ingin terlihat publik. URL personalisasi nama tamu bukan sistem keamanan; siapa pun yang memiliki tautan dapat membukanya. Lindungi Google Sheet dan jangan membagikan akses edit kepada tamu.
