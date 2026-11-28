# PulangKan — Prototipe Semifinal (STACK 2026)

**PulangKan: A Community Network for Bringing Lost Older Adults with Dementia Home**
Tim Pasar Kebayoran · Universitas Pertamina · Case 2: Stronger Communities and Everyday Services

Ini adalah **prototipe statis yang bisa diklik** untuk alur 1–4 PulangKan, ditambah **satu QR asli** yang bisa dipindai kamera HP biasa. Prototipe ini **tidak punya backend**: tidak ada data yang dikirim atau disimpan di server, dan semua profil adalah **data sintetis**.

> Antarmuka berbahasa Indonesia karena pengguna nyatanya keluarga, penemu, dan warga RW di Indonesia.

---

## Status fitur (jujur, per 28 Nov 2026)

| Alur | Fitur | Status di prototipe |
|---|---|---|
| 1 | Pendaftaran: nama panggilan, foto, 1–3 kontak darurat, persetujuan keluarga + lansia | **Layar berfungsi, simulasi.** Validasi formulir berjalan; data tidak dikirim ke mana pun. Verifikasi pengurus RT/RW disimulasikan (langsung disetujui). |
| 2 | Tag QR siap cetak (kartu + stiker) dengan teks ajakan dan kode pendek | **QR asli.** Semua pendaftaran memakai QR contoh yang sama. |
| 3 | Halaman penemu: nama panggilan + 4 poin panduan + tombol "Beri tahu keluarga", persetujuan lokasi | **Berfungsi** (memakai geolocation browser sungguhan setelah persetujuan). Hasilnya hanya disimpan di `sessionStorage` browser penemu untuk keperluan demo. |
| 3b | Kode pendek cadangan `XXXX-XXXX` (Crockford Base32) | **Simulasi.** Hanya kode contoh yang dikenali; pengecekan dilakukan di browser. |
| 4 | Pesan ke keluarga berisi waktu + lokasi (opsional) | **Simulasi.** Ditampilkan sebagai tiruan pesan; tidak ada WhatsApp/SMS yang terkirim. |
| 5 | Peringatan foto ke tetangga terverifikasi di RW, berhenti saat kasus ditutup | **Belum dibangun** (hanya ditampilkan sebagai kotak "mockup" di Gambar 1 proposal). |
| — | Dasbor verifikator RT/RW | **Belum dibangun.** |
| — | Menonaktifkan tag, pembatasan notifikasi berulang, pembatasan percobaan kode | **Belum dibangun** (butuh backend). |

### Batasan yang diketahui
- Tidak ada backend, database, autentikasi, atau pengiriman pesan sungguhan.
- Satu profil contoh ("Eyang Tini") dan satu token/kode contoh untuk semua demo.
- Token dan kode contoh tercantum di repo publik ini, jadi **tidak rahasia**. Di versi Final, token dibuat acak per tag di server dan tidak pernah disimpan di kode sumber.
- Validasi kode pendek dilakukan di browser; di versi Final dilakukan di server dengan pembatasan percobaan.

### Yang sengaja TIDAK ditampilkan ke penemu
Halaman penemu tidak memuat foto, alamat, diagnosis, nama lengkap, atau nomor telepon. Isinya hanya nama panggilan, panduan, dan tombol. Ini dicek otomatis oleh uji alur (lihat "Pengujian").

---

## Struktur

```
index.html                     Daftar layar (hub demo)
daftar/index.html              Alur 1 — pendaftaran dengan persetujuan
tag/index.html                 Alur 2 — tag QR siap cetak
t/<token>/index.html           Alur 3 — halaman penemu (alamat yang ada di QR)
kode/index.html                Alur 3b — masukkan kode pendek
terkirim/index.html            Konfirmasi untuk penemu setelah menekan tombol
notifikasi/index.html          Alur 4 — pesan yang diterima keluarga (simulasi)
404.html                       Halaman umum untuk tautan/token yang tidak dikenal
assets/style.css, app.js       Gaya dan logika (tanpa library eksternal, tanpa font eksternal)
assets/qr-demo.svg, .png       QR contoh
scripts/buat-qr.mjs            Membuat ulang QR (library `qrcode`)
vercel.json                    Header keamanan + URL bersih untuk Vercel
```

Data contoh: nama panggilan **Eyang Tini**, token `qHL_dqNeCEZDJwrSt27RaA`, kode pendek **SCSA-2G62**.
QR berisi: `https://pulangkan.vercel.app/t/qHL_dqNeCEZDJwrSt27RaA`

---

## Menjalankan di komputer sendiri

Tidak perlu build. Cukup server file statis dari folder ini. Lingkungan yang didukung: browser modern (Chrome/Edge/Firefox/Safari terbaru, Android dan iOS).

**Pilihan A — Python (sudah ada di banyak komputer):**
```
python -m http.server 3000
```
lalu buka http://localhost:3000

**Pilihan B — Node.js:**
```
npm run dev
```
lalu buka http://localhost:3000

Catatan: lokasi (geolocation) hanya bekerja di `localhost` atau `https`. Membuka file langsung (`file://`) tidak didukung karena tautan memakai path absolut.

## Deploy ke Vercel (untuk QR asli)

1. Unggah folder ini ke repo GitHub **publik** (tanpa kunci API atau data asli).
2. Di Vercel: *Add New → Project*, pilih repo itu, **Framework Preset: Other**, tanpa build command, output directory = root.
3. Beri nama proyek **`pulangkan`** sehingga alamatnya `https://pulangkan.vercel.app`.
4. Buka `https://pulangkan.vercel.app/t/qHL_dqNeCEZDJwrSt27RaA` untuk memastikan halaman penemu tampil, lalu pindai `assets/qr-demo.png` dengan HP.

**Bila nama `pulangkan` sudah dipakai orang lain** (misalnya jadi `pulangkan-id`), alamat di QR harus diganti **sebelum tag dicetak**:
1. Ubah `PUBLIC_HOST` di `assets/app.js`.
2. Jalankan `npm install` lalu `npm run qr -- https://pulangkan-id.vercel.app`.
3. Commit dan deploy ulang.

## Membuat ulang QR

```
npm install
npm run qr                                    # memakai https://pulangkan.vercel.app
npm run qr -- https://<alamat-lain>.vercel.app
```
QR dibuat dengan tingkat koreksi galat **Q (±25%)** agar tetap terbaca meski sedikit tergores atau terlipat.

Catatan asal file: `assets/qr-demo.svg` dan `.png` versi 28 Nov dibuat dengan encoder QR karya Kazuhiko Arase (lisensi MIT) yang dibawa paket `qrcode-terminal`, karena lingkungan pembuatan tidak punya akses internet untuk memasang `qrcode`. Isinya sudah diverifikasi terbaca dengan OpenCV (lihat "Pengujian"). Pembuatan ulang memakai `scripts/buat-qr.mjs` dengan library `qrcode`.

## Pengujian

Yang sudah dilakukan (28 Nov 2026, oleh Engineer dengan bantuan AI, di browser Chromium headless, ukuran layar HP 390×844):
- Uji otomatis alur 1–4: formulir (1 kontak wajib, maks. 3, persetujuan wajib), tag, halaman penemu (dengan lokasi, tanpa lokasi, dan izin lokasi ditolak), pesan keluarga, kode pendek (benar, salah, format otomatis), token palsu (halaman umum 404), dan konsol tanpa error termasuk pelanggaran Content Security Policy.
- Halaman penemu dicek otomatis tidak memuat foto, alamat, diagnosis, nama kontak, atau nomor telepon.
- QR didekode dengan OpenCV pada tiga ukuran gambar, setelah sebagian kodenya sengaja dirusak, dan dari hasil cetak PDF ukuran A4.

**Belum dilakukan:** uji pemindaian dengan HP sungguhan (Android dan iPhone). Ini dijadwalkan Riza setelah deploy ([PM→R-05] di `KOORDINASI.md`).

## Keamanan dan privasi (prototipe)
- Header di `vercel.json`: Content-Security-Policy ketat (hanya sumber dari situs sendiri, `connect-src 'none'`, sehingga halaman tidak bisa mengirim data ke mana pun), `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, dan `Permissions-Policy` yang hanya mengizinkan lokasi.
- Tidak ada skrip, font, atau analitik pihak ketiga.
- Foto di formulir hanya dipratinjau di browser dan tidak diunggah.

## Rencana versi Final (7–16 Des)
Next.js + Supabase (PostgreSQL dengan row-level security, Auth, Storage privat) di Vercel. Penemu tidak punya akses langsung ke tabel; halaman penemu memanggil satu fungsi server yang hanya mengembalikan nama panggilan dan panduan. Lihat Gambar 2 di proposal.

## Sumber pihak ketiga
- Panduan pendampingan di halaman penemu disarikan dari Alzheimer's Society (Inggris): https://www.alzheimers.org.uk/node/34921 dan https://alzheimers.org.uk/blog/what-to-do-find-someone-with-dementia-lost
- Encoder QR: Kazuhiko Arase, "QRCode for JavaScript" (MIT), lewat paket `qrcode-terminal`; library `qrcode` (MIT) untuk pembuatan ulang.
- Tautan peta di pesan simulasi mengarah ke OpenStreetMap (© kontributor OpenStreetMap).

## Pengungkapan penggunaan AI
The only AI tool used in this project is Claude (Anthropic). The static prototype code, the QR generation script, and the figures were generated with Claude under the direction of Riza Maulana, who defined the product requirements, reviewed the output, tested it on real phones, and deployed the prototype. Claude also assisted with searching and extracting the news cases used for validation and with drafting the proposal. The PulangKan product itself does not use AI.

## Kontribusi
Up to the semifinal submission (30 November 2026), all work was carried out by Riza Maulana (team leader): problem research, news case analysis, product design, directing and reviewing the AI-generated prototype, deployment, and the proposal. Raditya Rahmanda Putra, Khairul Hilmi Musywar, and Umran Zuhdy CH Bourlyn join from the development phase starting 7 December 2026.

## Versi
- **v0.1.0 (28 Nov 2026):** prototipe statis semifinal, alur 1–4 + QR asli + kode pendek.
