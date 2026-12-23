<div align="center">

<img src="public/logo.png" alt="AlurSense" width="320" />

### Ketahui langkah berikutnya. Tentukan lokasi dengan yakin.

Platform diagnostik jaringan pipa gedung: investigasi kebocoran yang sistematis,
transparan soal ketidakpastian, dan selalu menyerahkan keputusan akhir kepada manusia.

**[Buka demo](https://sellebeww.github.io/Alur-Sense/)**

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Status](https://img.shields.io/badge/mode-demo%20(data%20fiktif)-D69B38)
![License](https://img.shields.io/badge/license-All%20rights%20reserved-0E2A55)

</div>

> [!IMPORTANT]
> **Demo dengan data fiktif.** Seluruh data di aplikasi ini fiktif. Tidak ada sensor atau infrastruktur nyata yang terhubung, dan semua statistik dihitung dari data contoh, bukan hasil pengukuran. Lihat [Batasan](#batasan).

<p align="center">
  <img src="docs/screenshots/01-landing.png" alt="Halaman utama AlurSense" width="900" />
</p>

---

## Tentang AlurSense

Mencari sumber kebocoran di jaringan pipa gedung sering berujung pada tebak-tebakan: gambar pipa usang, pola pemakaian air yang misterius, dan banyak dugaan lokasi. **AlurSense** membantu tim pemeliharaan mengubah proses itu menjadi investigasi terstruktur:

1. **Petakan jaringan** dan tandai bagian mana yang sudah terverifikasi, belum terverifikasi, atau tidak diketahui.
2. **Buka investigasi** lengkap dengan bukti, gejala, dan hipotesis lokasi yang saling bersaing.
3. **Pilih pemeriksaan berikutnya** berdasarkan rekomendasi yang bisa dijelaskan, bukan sekadar insting.
4. **Review & dokumentasikan** hasilnya dalam laporan yang siap dicetak.

> **Prinsip desain.** AlurSense tidak pernah memulai pengujian fisik secara otomatis, tidak pernah menyatakan lokasi kebocoran sebagai "terkonfirmasi" tanpa bukti, dan selalu menampilkan ketidakpastian. Rekomendasi bersifat penjelasan informatif, bukan diagnosis.

---

## Fitur Utama

### Ringkasan operasional
Dasbor menampilkan investigasi aktif, kasus yang menunggu review, segmen jaringan yang belum terpetakan, serta daftar investigasi terbaru yang bisa difilter. Ada juga panel *Perlu Perhatian Anda*, aktivitas terkini, dan grafik tren.

<p align="center">
  <img src="docs/screenshots/03-dashboard.png" alt="Dasbor ringkasan" width="900" />
</p>

### Manajemen investigasi
Buat investigasi lewat wizard 5 langkah dengan validasi, lalu kelola status (*Draft → Berjalan → Menunggu Review → Ditunda → Selesai*), prioritas, dan penugasan teknisi. Pencarian dan filter bekerja langsung pada daftar.

<p align="center">
  <img src="docs/screenshots/04-investigasi.png" alt="Daftar investigasi" width="900" />
</p>

### Ruang kerja kasus
Setiap kasus punya ruang kerja sendiri: ringkasan kondisi dan bukti, peta jaringan, rencana diagnostik, catatan pemeriksaan, dan riwayat investigasi lengkap dengan lini masa.

<p align="center">
  <img src="docs/screenshots/05-workspace.png" alt="Ruang kerja investigasi" width="900" />
</p>

### Rekomendasi pemeriksaan yang bisa dijelaskan
Mesin rekomendasi menilai tiap pemeriksaan dengan model transparan:

```
Nilai = Perkiraan Perolehan Informasi − Penalti Upaya − Penalti Dampak Operasional
```

Hasilnya berupa peringkat, perbandingan antaropsi, dan bagian **"Mengapa rekomendasi ini?"** yang menjabarkan ketidakpastian waktu, topologi, dan lokasi. Pengguna bisa menerima rekomendasi, meminta review supervisor, memilih alternatif, atau menunda. Model ini ilustratif, bukan rumus rekayasa tervalidasi.

<p align="center">
  <img src="docs/screenshots/06-rencana-diagnostik.png" alt="Rencana diagnostik dan rekomendasi" width="900" />
</p>

Saat hasil pemeriksaan saling bertentangan, rencana diagnostik menampilkan peringatan dan menyembunyikan pemberitahuan "dukungan kuat". Label tingkat dukungan di kartu hipotesis tetap tampil.

<p align="center">
  <img src="docs/screenshots/12-bukti-bertentangan.png" alt="Peringatan hasil pemeriksaan yang bertentangan" width="900" />
</p>

### Peta jaringan pipa interaktif
Diagram skematik dengan geser, zoom, dan lapisan yang bisa dinyalakan atau dimatikan. Setiap elemen punya status dokumentasi (terverifikasi, terdokumentasi, belum terverifikasi, tidak diketahui). Status dan catatan elemen bisa diperbarui, dan perubahannya tercatat di riwayat.

<p align="center">
  <img src="docs/screenshots/07-jaringan-pipa.png" alt="Peta jaringan pipa" width="900" />
</p>

### Pustaka diagnostik
Katalog enam jenis pemeriksaan, dari inspeksi visual sampai pemeriksaan terkendali yang memerlukan otorisasi. Tiap entri memuat tujuan, tingkat upaya, ketersediaan, dan rujukan SOP.

<p align="center">
  <img src="docs/screenshots/08-pustaka-diagnostik.png" alt="Pustaka diagnostik" width="900" />
</p>

### Laporan & analitik
Lihat metrik operasional yang dihitung langsung dari data investigasi, buka laporan per investigasi, dan susun laporan yang bisa dicetak atau disimpan sebagai PDF.

<p align="center">
  <img src="docs/screenshots/09-laporan.png" alt="Laporan dan analitik" width="900" />
</p>

### Responsif di ponsel
Antarmuka menyesuaikan diri untuk teknisi di lapangan, dengan navigasi bawah dan target sentuh yang nyaman.

<p align="center">
  <img src="docs/screenshots/10-mobile-dashboard.png" alt="Dasbor di ponsel" width="260" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/screenshots/11-mobile-investigasi.png" alt="Investigasi di ponsel" width="260" />
</p>

### Lainnya
- **Peran & persetujuan**: lima peran (Teknisi, Supervisor, Maintenance Manager, Administrator, Viewer). Persetujuan hasil dan rencana hanya untuk Supervisor, Maintenance Manager, dan Administrator. Viewer hanya dapat melihat.
- **Manajemen tim**: undang, ubah peran, nonaktifkan, dan aktifkan kembali pengguna (Administrator).
- **Gedung & lokasi**, **notifikasi**, **pengaturan**, dan **pusat bantuan**.

---

## Teknologi

| Lapisan | Pilihan |
| --- | --- |
| UI | React 19, TypeScript |
| Routing | React Router (HashRouter) |
| Grafik | Recharts |
| Ikon | Lucide React |
| Build | Vite |
| Penyimpanan | `localStorage` di peramban (tanpa backend) |

---

## Menjalankan secara lokal

Prasyarat: [Node.js](https://nodejs.org) 22.12 atau lebih baru.

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan mode pengembangan
npm run dev
```

Buka alamat yang ditampilkan (biasanya `http://localhost:5173`). Kredensial login sudah terisi otomatis karena ini mode demo.

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Cek tipe TypeScript lalu build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build |
| `npm test` | Tes mesin rekomendasi, data, dan prinsip desain (Vitest) |
| `npm run test:browser -- firefox` | Uji asap hasil build di `chromium`, `firefox`, atau `webkit`. Jalankan `npm run build` dan `npx playwright install` lebih dulu |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run lint` | Lint dengan oxlint |

### CI dan deploy statis

Workflow [CI](.github/workflows/ci.yml) menjalankan audit dependensi, lint, test, cek tipe, build, serta uji asap di Chromium, Firefox, dan WebKit pada setiap push ke `main` dan setiap pull request.

Demo di GitHub Pages tidak diperbarui otomatis. Untuk menayangkan versi terbaru, buka **Actions → CI → Run workflow** pada cabang `main`; deploy berjalan setelah semua pemeriksaan lolos. Bila memakai fork, pilih dulu **Settings → Pages → Source: GitHub Actions**.

Isi `dist/` memakai path relatif dan hash routing, jadi dapat juga diunggah ke hosting statis lain tanpa aturan rewrite.

Bila data contoh di `data.ts` berubah, naikkan versi `KEY` di `store.tsx` supaya peramban lama memuat data baru. Data demo juga dapat dikembalikan lewat menu profil → **Reset data demo**.

---

## Arsitektur

Aplikasi berjalan sepenuhnya di peramban, tanpa backend.

```mermaid
flowchart LR
  data["data.ts<br/>tipe dan data demo fiktif"] --> store["store.tsx<br/>state global"]
  store <--> ls[("localStorage")]
  store --> pages["pages/<br/>tampilan"]
  pages -->|"catat hasil"| store
  store -->|"applyResult"| engine["engine.ts<br/>fungsi murni"]
  pages -->|"recommend"| engine
```

- **`recommend(inv, net)`** menghitung ketidakpastian waktu, topologi, dan lokasi, lalu memberi peringkat pemeriksaan beserta alasannya. Fungsi ini juga menandai bukti yang belum cukup, bertentangan, atau jaringan yang belum lengkap.
- **`applyResult(...)`** mencatat hasil pemeriksaan: menambah bukti, menggeser dukungan hipotesis satu tingkat (0 sampai 3), dan menyimpan peringkat sebelumnya ke riwayat. Data berkualitas rendah dicatat tanpa mengubah dukungan.
- **`rejectResult(...)`** membatalkan pengaruh hasil yang ditolak supervisor terhadap hipotesis dan ketidakpastian. Catatan dan buktinya tetap tersimpan dengan tanda ditolak.
- Pemeriksaan terkendali hanya bisa dicatat hasilnya setelah rencananya disetujui.
- Tingkat dukungan tertinggi adalah **"Dukungan kuat"**. Tidak ada status "terkonfirmasi" di model data hipotesis, dan prinsip ini dijaga oleh `engine.test.ts` serta `principle.test.tsx`.

## Batasan

- **Bukan alat diagnosis.** Bobot, penalti, dan persentase di mesin rekomendasi bersifat ilustratif dan belum divalidasi secara rekayasa atau terhadap kasus nyata.
- **Data hanya di satu peramban.** Tidak ada sinkronisasi antarpengguna, dan menghapus data situs akan menghapus perubahan.
- **Login, peran, undangan, dan berbagi laporan hanya simulasi.** Aplikasi membatasi aksi menurut peran, tetapi siapa pun dapat mengganti peran dari menu profil dan semuanya berjalan di peramban, jadi ini bukan kontrol keamanan. Tidak ada email yang dikirim. Jangan masukkan data sungguhan.
- **Diagram jaringan hanya tersedia untuk Gedung Sentra Utama.** Elemen baru belum bisa ditambahkan; hanya status dan catatan elemen demo yang bisa diubah.
- **Antarmuka hanya berbahasa Indonesia.**
- **Lampiran tidak diunggah, disimpan, atau dianalisis.** Aplikasi hanya membaca nama dan ukuran berkas. Tidak ada pula pembacaan sensor maupun ekstraksi jaringan otomatis dari dokumen.

---

## Struktur proyek

```
src/
├── App.tsx          # Rute dan tata letak aplikasi
├── engine.ts        # Mesin rekomendasi (transparan, ilustratif)
├── engine.test.ts   # Tes mesin
├── principle.test.tsx # Tes prinsip: tampilan tidak pernah mengklaim "terkonfirmasi"
├── data.ts          # Data demo fiktif dan definisi tipe
├── store.tsx        # State global dan persistensi
├── ui.tsx           # Komponen UI bersama
└── pages/           # Halaman: Dashboard, Investigations, Workspace, Networks, ...
public/              # Logo dan favicon
scripts/smoke.mjs    # Uji asap lintas peramban
docs/screenshots/    # Tangkapan layar untuk README
```

---

## Author & License

Created by Vassel Goleyu. Copyright (c) 2026 Vassel Goleyu. All rights reserved.

Kode sumber ini dipublikasikan agar dapat dilihat. Penggunaan, penyalinan, modifikasi, atau distribusi memerlukan izin tertulis dari pemiliknya. Lihat [LICENSE](LICENSE).
