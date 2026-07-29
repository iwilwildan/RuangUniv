# Ruang UNRI

Peminjaman ruang kuliah untuk dosen Universitas Riau. Lihat ruang mana yang kosong pada jam tertentu, langsung di atas denah per lantai, lalu ajukan pemakaian.

Mobile-first. Antarmuka berbahasa Indonesia.

## Fitur

- **Peta per lantai** — denah skematik dengan koridor dan area layanan (tangga, toilet, gudang). Ruang diwarnai menurut status.
- **Penggeser waktu** — geser dari 07.00 sampai 21.00 dan seluruh denah berubah mengikuti jam yang dipilih. Di atas penggeser ada pita ketersediaan: tinggi batang menunjukkan berapa ruang kosong pada setiap setengah jam.
- **Tiga status**
  - Hijau — kosong pada jam yang dipilih
  - Kuning — sudah dipesan untuk jam itu
  - Merah — ada dosen di dalam sekarang, baik terjadwal maupun tanpa jadwal
- **Filter tanggal** — tujuh hari ke depan. Status merah hanya berlaku untuk hari ini.
- **Pencarian dan filter fasilitas** — AC, proyektor, sound system, kapasitas kursi, dan "kosong sekarang".
- **Check-in** — dosen menandai kehadiran saat masuk ruang; ruang berubah merah bagi dosen lain. Ada juga "Saya pakai sekarang" untuk pemakaian mendadak pada ruang kosong.
- **Pengajuan booking** — pilih Sesi 1–6 (sesi yang bentrok otomatis nonaktif) atau atur jam sendiri. Status menunggu persetujuan bagian akademik.
- **Booking saya** — berlangsung, akan datang, dan riwayat; bisa check-in atau dibatalkan.
- **Ruang alternatif** — saat ruang terpakai, aplikasi menawarkan ruang kosong di lantai yang sama dengan kapasitas setara.

## Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan di terminal.

Untuk build produksi:

```bash
npm run build
npm run preview
```

## Catatan implementasi

Versi ini adalah prototipe antarmuka. Jadwal perkuliahan dibangkitkan secara deterministik dari hash nama ruang dan tanggal, sehingga tampilan konsisten setiap kali dibuka tanpa memerlukan backend. Booking yang diajukan disimpan di state React dan hilang saat halaman dimuat ulang.

Untuk versi produksi, bagian yang perlu diganti:

| Bagian | Sekarang | Perlu diganti dengan |
| --- | --- | --- |
| Jadwal kuliah | `gen()` — hash deterministik | Integrasi SIA/SIAKAD |
| Denah lantai | Konstanta `FLOORS` | Data ruang dari basis data, idealnya dari denah gedung |
| Booking | State React | API + persetujuan bagian akademik |
| Check-in | Tombol manual | QR di pintu, atau sensor daya AC/proyektor |
| Identitas dosen | Konstanta `ME` | SSO kampus |

Keandalan status merah bergantung sepenuhnya pada disiplin check-in. Pemindaian QR di pintu adalah peningkatan paling berdampak sebelum aplikasi dipakai luas.

## Struktur

```
src/
  App.jsx     seluruh aplikasi: data, logika status, dan komponen
  main.jsx    entry point
  index.css   reset minimal
```

Gaya visual ditulis sebagai satu blok CSS di dalam `App.jsx`. Tidak ada dependensi selain React.

## Lisensi

MIT
