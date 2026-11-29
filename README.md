# 🚆 Kereta Rindu

> Tiket kecil buat ngajak Diba ngedate di Bogor, **20–22 Desember 2026**.

![Preview Kereta Rindu](assets/img/og.png)

Bukan undangan biasa. Bentuknya tiket kereta Tegal → Bogor atas nama Diba. Tiketnya baru berlaku kalau dia jawab satu pertanyaan, dan jawabannya cuma boleh satu 😤

## ✨ Isinya

| | |
|---|---|
| <img src="docs/screenshots/1-tiket.png" width="240" alt="Tiket Kereta Rindu"> | **1. Tiket Kereta Rindu**<br>Ada kereta kecil yang masuk ke tiket. Penumpangnya Diba, kursinya *sebelah abang*. |
| <img src="docs/screenshots/2-tombol-kabur.png" width="240" alt="Tombol Nggak kabur"> | **2. "Mau nggak ngedate sama abang?"**<br>Tombol **Nggak** kabur tiap mau dipencet, keluar kalimat iseng, dan tombol **Mau** makin gede. Setelah 7 kali, tombol Nggak nyerah jadi "Mau deh 🥺". Abis itu tiketnya dicap **DITERIMA** dan hujan hati. |
| <img src="docs/screenshots/3-rencana.png" width="240" alt="Rencana tiga hari"> | **3. Rencana tiga hari**<br>Kartu per hari yang bisa digeser, lengkap sama ikon tiap kegiatan: IKEA & AEON Sentul, Taman Safari, Kebun Raya, lukis mug, Surya Kencana, sampai pulang bareng naik Tegal Bahari. |
| <img src="docs/screenshots/4-koper.png" width="240" alt="Game siapin koper"> | **4. Mini game siapin koper**<br>Diba milih barang yang perlu dibawa. Ada jebakannya: *laptop & tugas*, *gengsi*, sama *ngambek* nggak boleh masuk koper. |
| <img src="docs/screenshots/5-kupon.png" width="240" alt="Kupon gosok"> | **5. Kupon gosok**<br>Tiga kupon yang dibuka pakai jari: bebas jajan, porter pribadi, sama fotografer sabar. Berlaku selama di Bogor. |
| <img src="docs/screenshots/6-sampai-ketemu.png" width="240" alt="Hitung mundur"> | **6. Pilihan Diba & hitung mundur**<br>Diba milih menu IKEA, gambar mug, jajanan, warna outfit couple, gaya foto, terus nulis satu permintaan. Semua jawabannya bisa langsung dikirim ke WhatsApp abang. |

**Bonus:** pencet ikon awan di pojok kanan atas. Bogor kan kota hujan ☔

## 🗂️ Struktur

```
date-bogor-diba/
├── index.html              # kerangka semua langkah
├── style.css               # pintu masuk, @import semua file di css/
├── css/
│   ├── 01-tokens-base.css  # warna, font, dasar
│   ├── 02-layout.css       # kolom, titik progres, tombol awan
│   ├── 03-buttons.css
│   ├── 04-ticket.css       # tiket, sobekan, barcode, cap DITERIMA
│   ├── 05-ask.css          # tombol yang kabur
│   ├── 06-plan.css         # kartu rencana
│   ├── 07-packing.css      # koper dan barang
│   ├── 08-coupons.css      # kupon gosok
│   ├── 09-pick.css         # pilihan Diba
│   ├── 10-end.css          # hitung mundur dan ringkasan
│   ├── 11-toast-fx.css     # notifikasi kecil dan efek
│   └── 12-motion.css       # versi tenang buat yang matiin animasi
├── js/
│   ├── config.js           # ⭐ SEMUA ISI ADA DI SINI
│   ├── main.js             # titik awal
│   ├── steps.js            # pindah langkah
│   ├── store.js            # simpan progres di HP Diba
│   ├── ask.js              # tombol Nggak yang kabur, cap tiket
│   ├── plan.js             # kartu rencana
│   ├── packing.js          # game koper
│   ├── coupons.js          # kupon gosok
│   ├── pick.js             # pilihan
│   ├── end.js              # hitung mundur dan kirim ke WA
│   ├── fx.js               # hujan hati, hujan Bogor, toast
│   └── util.js
├── assets/
│   ├── icons.svg           # semua ikon garis
│   ├── img/                # kereta, favicon, gambar preview WA
│   └── fonts/              # Fredoka, Nunito, Space Mono (OFL)
└── docs/screenshots/
```

Nggak pakai framework atau build apa pun. HTML, CSS, dan JavaScript biasa.

## ✏️ Ubah isi

Semua teks ada di [`js/config.js`](js/config.js):

- `waNumber`: nomor WA abang buat tombol kirim jawaban
- `meetAt`: waktu ketemu buat hitung mundur
- `nope`: kalimat tiap tombol Nggak kabur
- `days`: jadwal per hari, plus nama ikonnya dari `assets/icons.svg`
- `packing`: barang di game koper (`need: false` = jebakan)
- `coupons`: isi kupon gosok
- `questions`: pertanyaan dan pilihannya

## 🧪 Coba di laptop

Karena pakai ES module, jangan buka `index.html` langsung. Jalanin server kecil dulu:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Progres disimpan di HP masing-masing, jadi Diba pasti mulai dari tiket paling awal. Kalau abang udah nyoba di HP sendiri dan mau ngulang, tambahin `?reset` di belakang link, misalnya `…/date-bogor-diba/?reset`.

## 🌐 Online

Pakai GitHub Pages: **Settings → Pages → Branch `main` / root → Save**.

Link: **https://dvraaxx.github.io/date-bogor-diba/**

---

<p align="center">dibuat abang pelan-pelan, buat Diba 🤍</p>
