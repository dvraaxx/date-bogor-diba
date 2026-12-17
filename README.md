# 🚆 Kereta Rindu

> Tiket kecil buat ngajak Diba ngedate di Bogor, **20–22 Desember 2026**.

![Preview link Kereta Rindu](assets/img/og.jpg)

Bukan undangan biasa. Mulainya dari pesan rahasia yang dikunci PIN tanggal jadian, isinya tiket kereta Tegal → Bogor atas nama Diba. Tiketnya baru berlaku kalau dia jawab satu pertanyaan, dan jawabannya cuma boleh satu 😤

## ✨ Isinya

| | |
|---|---|
| <img src="docs/screenshots/0-pesan-rahasia.png" width="240" alt="Pesan rahasia"> | **0. Pesan rahasia**<br>Pembukanya amplop bersegel hati, dianter kucing bawa mawar. Ketuk amplopnya, segelnya lepas, tutupnya kebuka, suratnya naik… |
| <img src="docs/screenshots/1-pin.png" width="240" alt="Halaman PIN"> | **1. Eh, ternyata dikunci**<br>"Pesan ini khusus pacarku, Adiba. Cuma dia yang tahu PIN-nya." PIN 4 angka tanggal jadian, kucingnya ngeliatin curiga. Ada **Need a clue?** yang ngasih 3 petunjuk satu per satu. Kalau bener, kucingnya senyum. |
| <img src="docs/screenshots/2-tiket.png" width="240" alt="Tiket Kereta Rindu"> | **2. Tiket Kereta Rindu**<br>Ada kereta kecil yang masuk ke tiket. Penumpangnya Diba, kursinya *sebelah aku*. |
| <img src="docs/screenshots/3-kucing.png" width="240" alt="Foto kucing sedih"> | **3. "Sayang, mau nggak ngedate sama aku?"**<br>Tombol **Nggak** kabur tiap mau dipencet. Tiap kali dicoba, foto kucing di polaroid-nya ganti makin sedih: berkaca-kaca, nunduk, *PLEASE…*, nangis, ngintip, sampai mewek. Setelah 7 kali, tombol Nggak nyerah jadi "Mau deh 🥺". |
| <img src="docs/screenshots/4-yeay.png" width="240" alt="Popup perayaan"> | **4. Yeayyy!**<br>Popup perayaan: konfeti, balon, kucing bawa buket tulip, tiketnya muncul dan dicap **DITERIMA**. |
| <img src="docs/screenshots/5-rencana.png" width="240" alt="Rencana tiga hari"> | **5. Rencana tiga hari**<br>Kartu per hari yang bisa digeser, lengkap sama ikon tiap kegiatan. |
| <img src="docs/screenshots/6-koper.png" width="240" alt="Game siapin koper"> | **6. Mini game siapin koper**<br>Ada jebakannya: *laptop & tugas*, *gengsi*, sama *ngambek* nggak boleh masuk koper. |
| <img src="docs/screenshots/7-kupon.png" width="240" alt="Kupon gosok"> | **7. Kupon gosok**<br>Tiga kupon yang dibuka pakai jari: bebas jajan, porter pribadi, sama fotografer sabar. |
| <img src="docs/screenshots/8-surat.png" width="240" alt="Surat Buka kalau"> | **8. Pilihan, tanda tangan, dan surat "Buka kalau…"**<br>Diba milih menu IKEA, gambar mug, jajanan, outfit couple, gaya foto, nulis satu permintaan, terus **tanda tangan pakai jari** biar tiketnya sah. Abis itu ada 4 surat kecil. Dua bisa dibuka kapan aja, dua lagi **dikunci waktu**: baru kebuka pas Diba udah di kereta ke Bogor, dan setelah date-nya selesai. |
| <img src="docs/screenshots/9b-tiket-sah.png" width="240" alt="Tiket sah"> | **9. Sampai ketemu di Bogor**<br>Hitung mundur, **progres Kereta Rindu** (jarak Tegal–Bogor ± 261 km yang makin dekat tiap hari), dan **tiket yang udah sah**: lengkap sama pilihan dan tanda tangan Diba plus cap DITERIMA, bisa disimpan ke galeri atau dibagiin ke story. Semua jawabannya juga bisa langsung dikirim ke WhatsApp. |

**Bonus kecil:**

- 🎵 **Kotak musik.** Lagu kotak musik pelan mulai pas amplop dibuka. Lagunya dibikin langsung pakai Web Audio, jadi nggak ada file mp3. Bisa dimatiin dari ikon not balok di kiri atas.
- ☔ **Hujan Bogor.** Pencet ikon awan di kanan atas.
- 📳 **Getar halus** di HP Android pas salah PIN, pencet Nggak, sama pas Yeayyy.
- ↩️ **Tombol back HP** balik ke langkah sebelumnya, nggak langsung keluar dari website.
- 📅 **Simpan ke kalender.** Ada link Google Calendar, plus file `.ics` buat iPhone (pakai pengingat H-1).
- ⏳ **Hitung mundur yang tahu waktu.** Selama 20–22 Des tulisannya jadi "Lagi di Bogor bareng aku 🤍". Setelahnya jadi "Makasih udah mau ke Bogor 🤍".

Tiap link dibuka, semuanya mulai lagi dari amplop. Kalau Diba udah pernah sampai akhir, di halaman tiket muncul jalan pintas *"langsung ke surat-surat 💌"*, jadi pas tanggal 20 dia gampang buka surat yang baru kebuka.

## 🗂️ Struktur

```
date-bogor-diba/
├── index.html                # kerangka semua langkah + popup perayaan
├── style.css                 # pintu masuk, @import semua file di css/
├── css/
│   ├── 01-tokens-base.css    # warna natural, font, dasar
│   ├── 02-layout.css
│   ├── 03-buttons.css
│   ├── 04-letter.css         # stiker foto, amplop pesan rahasia
│   ├── 05-pin.css            # kotak PIN, keypad, clue
│   ├── 06-ticket.css         # tiket, sobekan, barcode, cap DITERIMA
│   ├── 07-ask-sticker.css    # polaroid foto kucing, tombol kabur
│   ├── 08-celebrate.css      # popup Yeayyy, balon
│   ├── 09-plan.css
│   ├── 10-packing.css
│   ├── 11-coupons.css
│   ├── 12-pick.css           # pilihan + kotak tanda tangan
│   ├── 13-letters.css        # surat "Buka kalau…" + kertas surat
│   ├── 14-end.css            # hitung mundur, progres Kereta Rindu, tiket sah
│   ├── 15-toast-fx.css
│   └── 16-motion.css         # versi tenang buat yang matiin animasi
├── js/
│   ├── config.js             # ⭐ SEMUA ISI ADA DI SINI
│   ├── main.js               # titik awal
│   ├── steps.js              # pindah langkah
│   ├── store.js              # jawaban selama halaman dibuka
│   ├── letter.js             # amplop pesan rahasia
│   ├── sound.js              # kotak musik + efek bunyi (Web Audio)
│   ├── pin.js                # PIN, clue, cek hash
│   ├── ask.js                # tombol Nggak + foto kucing
│   ├── celebrate.js          # popup + konfeti
│   ├── plan.js · packing.js · coupons.js · pick.js
│   ├── sign.js               # tanda tangan pakai jari
│   ├── letters.js            # surat yang dikunci waktu
│   ├── ticketimg.js          # gambar tiket sah (canvas) + simpan/bagikan
│   ├── end.js                # hitung mundur, kirim WA, kalender
│   ├── fx.js                 # hujan Bogor, toast
│   └── util.js
├── assets/
│   ├── icons.svg             # semua ikon garis
│   ├── stickers/             # 7 foto kucing sedih + 6 kucing seneng (kucing-*.jpg)
│   ├── img/                  # kereta, favicon, og.jpg (gambar preview link)
│   └── fonts/                # Dancing Script, Playfair Display, Quicksand, Space Mono (OFL)
└── docs/screenshots/
```

Nggak pakai framework atau build apa pun. HTML, CSS, dan JavaScript biasa.

## ✏️ Ubah isi

Semua teks ada di [`js/config.js`](js/config.js): `clues`, `waNumber`, `meetAt`, `endAt`, `calendarTitle`, `letters` (isi surat + kapan kebukanya), `sentAt`, `distanceKm`, `catStart` + `nope` (kalimat + foto kucing), `days`, `packing`, `coupons`, `questions`.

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

Pas link dikirim lewat WhatsApp, yang muncul gambar amplop rahasia, judul *"psst… ada pesan rahasia buat kamu 💌"*, sama deskripsinya. Tiketnya tetap jadi kejutan.


GitHub Pages: **Settings → Pages → Branch `main` / root → Save**.

Link: **https://dvraaxx.github.io/date-bogor-diba/**

## 🐍🪜 Bonus: Ular Tangga LDR

Game ular tangga *truth or dare* buat dimainin berdua pas videocall. Ada di folder [`ular-tangga/`](ular-tangga/).

Link: **https://dvraaxx.github.io/date-bogor-diba/ular-tangga/**

- **Mode 1 HP:** satu orang buka link-nya terus **share screen** pas videocall, kocok dadu gantian.
- **Mode online:** satu orang pilih *Online · HP masing²* terus **Bikin room**, kirim link-nya lewat WA. Yang satunya buka link itu, dan kalian main dari HP sendiri-sendiri. Papan, dadu, sama kartunya sinkron, dan tombol kocok cuma aktif di HP yang lagi giliran.
- Kotak **T** = Truth, **D** = Dare, **♥** = dua-duanya ikut. Kotak 29 = kartu khusus tanggal jadian.
- Tangga naik, ular turun, harus pas di 100. Kalau kelebihan, mantul balik.
- Tiap orang punya 2 kartu **lewati**, dan boleh ganti kartu sekali tiap giliran.
- Progres kesimpen otomatis di HP, jadi kalau videocall putus bisa dilanjutin. Di mode online, buka lagi link room-nya, nanti nyambung sendiri.

Mode online pakai server MQTT publik yang gratis (`broker.emqx.io`, cadangannya `broker.hivemq.com`), jadi nggak perlu daftar apa-apa. Yang dikirim cuma posisi pion, giliran, sama nomor kartu. Jawaban truth/dare tetap diomongin langsung di telpon. Library-nya [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT) ada di `ular-tangga/vendor/`, dan baru dimuat kalau pilih mode online.

Tampilannya tema neon malam: pemain 1 warna cyan, pemain 2 magenta, kotak berdua & finish emas. Tangga digambar kayak berkas cahaya, ular kayak tabung neon. Fontnya [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) buat judul & angka, [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) buat teks (dua-duanya SIL OFL, ada di `assets/fonts/`). Warna-warnanya ada di bagian atas [`ular-tangga/css/01-base.css`](ular-tangga/css/01-base.css).

Mau ganti pertanyaan, posisi ular/tangga, atau hadiah buat yang menang? Semuanya ada di [`ular-tangga/js/config.js`](ular-tangga/js/config.js). Kotak yang ketiban gambar ular/tangga otomatis dikosongin biar papannya nggak ramai.

```
ular-tangga/
├─ index.html        layar awal, papan, kartu, menu
├─ style.css         @import semua file di css/
├─ og.jpg            gambar preview pas link dikirim
├─ vendor/           MQTT.js buat mode online
├─ css/              base, setup, papan, dadu & panel, kartu & dialog, animasi
└─ js/
   ├─ config.js      nama, pion, ular & tangga, semua kartu
   ├─ board.js       gambar papan + ular & tangga (SVG), posisi pion
   ├─ game.js        jalannya giliran, kartu, menang, menu
   ├─ dice.js        dadu (acak pakai crypto biar adil)
   ├─ cards.js       tumpukan kartu, nggak ada yang keluar dobel sebelum habis
   ├─ online.js      room online: konek server, kirim/terima state, status online
   ├─ setup.js       layar awal, layar "diajak main", lanjutin game
   ├─ sound.js       efek suara Web Audio
   ├─ store.js       simpan progres di localStorage
   └─ win.js         konfeti
```

---

## 📸 Bonus: Photobooth LDR

Photobooth online buat berdua. Latar kamera kalian dihapus otomatis, terus kalian ditaruh di satu ruangan virtual yang sama.

Link: **https://dvraaxx.github.io/date-bogor-diba/photobooth/**

- Isi nama, **Nyalain kamera**, terus **Ajak pasangan** buat kirim link room lewat WA. Pasangan tinggal buka link itu dari HP atau laptopnya.
- Ada 5 latar: Kamar hangat, Kafe sore, Senja pantai, Malam di Bogor, dan Studio krem. Semuanya digambar pakai kode, nggak pakai foto.
- **Tunjuk pakai telunjuk** ke arah pasangan buat ngirim petir ⚡. Kalau kena badan, ada percikan dan dihitung.
- **Monyongin bibir** buat ngirim love 💋. Mata kamu jadi love, dan pipi pasangan merah pas love-nya nyampe.
- Di menu **Atur** bisa ngatur terang, kontras, hangat, zoom, geser, cermin, siapa di depan, halus tepi, sama bersihin latar. Ada juga preset dan tombol **Rapiin otomatis** buat nyamain besar kepala dan tinggi mata.
- **Foto** atau **Strip 4**: hitung mundurnya jalan bareng di dua HP, terus hasilnya keluar berbingkai nama, tanggal, dan bisa diunduh atau dibagikan.

Video nyambung langsung HP ke HP (WebRTC). Server MQTT publik cuma dipakai buat "kenalan" di awal. Telponannya tetap lewat WA, di sini cuma video tanpa suara.

Kalau sering gagal nyambung (biasanya kalau dua-duanya pakai data seluler), tambahin server TURN di `ICE_SERVERS` dalam [`photobooth/js/config.js`](photobooth/js/config.js).

AI kameranya pakai [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe) (Apache 2.0): selfie segmenter, hand landmarker, dan face landmarker. Semuanya disimpan di `photobooth/vendor/`, sekitar 25 MB, dan cuma di-download sekali sama browser.

```
photobooth/
├─ index.html        layar awal, panggung, panel atur, hasil foto
├─ style.css         css/base.css (gaya dasar warna natural) + css/booth.css
├─ og.jpg            gambar preview pas link dikirim
├─ vendor/           MediaPipe (wasm + model)
└─ js/
   ├─ config.js      server, resolusi, pengaturan awal, preset
   ├─ vision.js      hapus latar, deteksi tangan & wajah
   ├─ camera.js      kamera sendiri → video [kamera | mask] buat dikirim
   ├─ net.js         room, sinyal lewat MQTT, WebRTC HP ke HP
   ├─ people.js      potongan badan, gerakan, posisi di panggung
   ├─ scene.js       susun latar + orang + efek
   ├─ effects.js     petir, love, percikan, pipi merah
   ├─ backgrounds.js 5 latar yang digambar pakai kode
   ├─ capture.js     hitung mundur, foto, photo strip
   ├─ ui.js          panel atur & pilihan latar
   └─ main.js        nyambungin semuanya
```

---

<p align="center">dibuat pelan-pelan, khusus buat Diba 🤍</p>
