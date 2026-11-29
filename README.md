# 🚆 Kereta Rindu

> Tiket kecil buat ngajak Diba ngedate di Bogor, **20–22 Desember 2026**.

![Preview Kereta Rindu](assets/img/og.png)

Bukan undangan biasa. Dibuka pakai PIN tanggal jadian, isinya tiket kereta Tegal → Bogor atas nama Diba. Tiketnya baru berlaku kalau dia jawab satu pertanyaan, dan jawabannya cuma boleh satu 😤

## ✨ Isinya

| | |
|---|---|
| <img src="docs/screenshots/0-pin.png" width="240" alt="Halaman PIN"> | **0. Kunci PIN**<br>Pembukanya halaman PIN 4 angka, isinya tanggal jadian. Kalau lupa ada tombol **Need a clue?** yang ngasih 3 petunjuk satu per satu. Salah 3 kali, clue pertama keluar sendiri. |
| <img src="docs/screenshots/1-tiket.png" width="240" alt="Tiket Kereta Rindu"> | **1. Tiket Kereta Rindu**<br>Ada kereta kecil yang masuk ke tiket. Penumpangnya Diba, kursinya *sebelah aku*. |
| <img src="docs/screenshots/2-kucing.png" width="240" alt="Stiker kucing"> | **2. "Sayang, mau nggak ngedate sama aku?"**<br>Tombol **Nggak** kabur tiap mau dipencet. Tiap kali dicoba, foto kucing di polaroid-nya ganti makin sedih: berkaca-kaca, nunduk, *PLEASE…*, nangis, ngintip, sampai mewek. Setelah 7 kali, tombol Nggak nyerah jadi "Mau deh 🥺". |
| <img src="docs/screenshots/3-yeay.png" width="240" alt="Popup perayaan"> | **3. Yeayyy!**<br>Popup perayaan: konfeti, balon, kucingnya seneng, tiketnya muncul dan dicap **DITERIMA**. |
| <img src="docs/screenshots/4-rencana.png" width="240" alt="Rencana tiga hari"> | **4. Rencana tiga hari**<br>Kartu per hari yang bisa digeser, lengkap sama ikon tiap kegiatan. |
| <img src="docs/screenshots/5-koper.png" width="240" alt="Game siapin koper"> | **5. Mini game siapin koper**<br>Ada jebakannya: *laptop & tugas*, *gengsi*, sama *ngambek* nggak boleh masuk koper. |
| <img src="docs/screenshots/6-kupon.png" width="240" alt="Kupon gosok"> | **6. Kupon gosok**<br>Tiga kupon yang dibuka pakai jari: bebas jajan, porter pribadi, sama fotografer sabar. |
| <img src="docs/screenshots/7-sampai-ketemu.png" width="240" alt="Hitung mundur"> | **7. Pilihan & hitung mundur**<br>Menu IKEA, gambar mug, jajanan, warna outfit couple, gaya foto, sama satu permintaan. Semua jawabannya bisa langsung dikirim ke WhatsApp. |

**Bonus:** pencet ikon awan di pojok kanan atas. Bogor kan kota hujan ☔

Tiap link dibuka, semuanya mulai lagi dari PIN.

## 🗂️ Struktur

```
date-bogor-diba/
├── index.html                # kerangka semua langkah + popup perayaan
├── style.css                 # pintu masuk, @import semua file di css/
├── css/
│   ├── 01-tokens-base.css    # warna natural, font, dasar
│   ├── 02-layout.css
│   ├── 03-buttons.css
│   ├── 04-pin.css            # kotak PIN, keypad, clue
│   ├── 05-ticket.css         # tiket, sobekan, barcode, cap DITERIMA
│   ├── 06-ask-sticker.css    # polaroid foto kucing, tombol kabur
│   ├── 07-celebrate.css      # popup Yeayyy, balon
│   ├── 08-plan.css
│   ├── 09-packing.css
│   ├── 10-coupons.css
│   ├── 11-pick.css
│   ├── 12-end.css
│   ├── 13-toast-fx.css
│   └── 14-motion.css         # versi tenang buat yang matiin animasi
├── js/
│   ├── config.js             # ⭐ SEMUA ISI ADA DI SINI
│   ├── main.js               # titik awal
│   ├── steps.js              # pindah langkah
│   ├── store.js              # jawaban selama halaman dibuka
│   ├── pin.js                # PIN, clue, cek hash
│   ├── ask.js                # tombol Nggak + foto kucing
│   ├── celebrate.js          # popup + konfeti
│   ├── plan.js · packing.js · coupons.js · pick.js · end.js
│   ├── fx.js                 # hujan Bogor, toast
│   └── util.js
├── assets/
│   ├── icons.svg             # semua ikon garis
│   ├── stickers/             # 7 foto kucing sedih + 2 kucing gambar (harap, seneng)
│   ├── img/                  # kereta, favicon, gambar preview WA
│   └── fonts/                # Dancing Script, Playfair Display, Quicksand, Space Mono (OFL)
└── docs/screenshots/
```

Nggak pakai framework atau build apa pun. HTML, CSS, dan JavaScript biasa.

## ✏️ Ubah isi

Semua teks ada di [`js/config.js`](js/config.js): `clues`, `waNumber`, `meetAt`, `catStart` + `nope` (kalimat + foto kucing), `days`, `packing`, `coupons`, `questions`.

**Ganti foto kucing:** taruh gambar baru di `assets/stickers/` (paling bagus persegi), terus tulis nama filenya di `nope` dalam `js/config.js`.

**Ganti PIN:** PIN-nya nggak disimpan polos, tapi sebagai hash SHA-256, jadi tanggal jadiannya nggak kelihatan di kode. Buat bikin hash baru, buka website-nya, buka console browser (F12), terus jalanin:

```js
crypto.subtle.digest('SHA-256', new TextEncoder().encode('kereta-rindu:' + '1234'))
  .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')))
```

Ganti `1234` sama PIN baru, terus tempel hasilnya ke `pinHash`.

> Ini cuma gembok lucu-lucuan, bukan keamanan beneran. PIN 4 angka tetap gampang ditebak pakai coba-coba.

## 🧪 Coba di laptop

Karena pakai ES module dan Web Crypto, jangan buka `index.html` langsung. Jalanin server kecil dulu:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

## 🌐 Online

GitHub Pages: **Settings → Pages → Branch `main` / root → Save**.

Link: **https://dvraaxx.github.io/date-bogor-diba/**

---

<p align="center">dibuat pelan-pelan, khusus buat Diba 🤍</p>
