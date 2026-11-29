/* =========================================================
   UBAH ISI WEBSITE DI SINI AJA
   ========================================================= */

export const CONFIG = {
  // PIN pembuka. Disimpan sebagai hash SHA-256 dari `kereta-rindu:<PIN>`,
  // jadi tanggal jadiannya nggak kelihatan di kode. Cara ganti ada di README.
  pinSalt: 'kereta-rindu:',
  pinHash: 'dbfd909c1e8a8f0ad354bb6c515f6aff309033a78a05e2af7000e03e334d84ae',

  // clue yang keluar satu per satu tiap pencet "Need a clue?"
  clues: [
    'Hari waktu kita resmi jadi "kita" 🤍',
    'Formatnya tanggal + bulan, 4 angka. Contoh: 1402',
    'Bulannya Agustus, tanggalnya udah mau akhir bulan 🤭',
  ],

  // nomor WA aku, format 62xxxx. Kosongkan kalau mau Diba pilih kontak sendiri
  waNumber: '6281366931586',

  // waktu ketemu, buat hitung mundur
  meetAt: '2026-12-20T11:00:00+07:00',
  // waktu sampai Tegal, buat status setelah trip dan event kalender
  endAt: '2026-12-22T15:14:00+07:00',
  calendarTitle: 'Date di Bogor 🤍',
  calendarPlace: 'Bogor',

  // kalimat + foto kucing tiap kali tombol "Nggak" dipencet (file di assets/stickers/)
  catStart: 'mohon-pita.jpg',
  nope: [
    ['kok nggak? 🥺', 'tetes-biru.jpg'],
    ['yakin, sayang?', 'nunduk.jpg'],
    ['pliss, pikir lagi', 'please.jpg'],
    ['tiketnya udah dibeli lho', 'nangis-putih.jpg'],
    ['aku nungguin di sini…', 'ngintip.jpg'],
    ['masa tega sama aku', 'mewek.jpg'],
    ['udah, pencet Mau aja', 'mohon-pita.jpg'],
  ],

  // jadwal: [jam, kegiatan, ikon]. Ikon ada di assets/icons.svg
  days: [
    { day: 'Minggu', date: '20 Des', short: 'Min', title: 'Datang, istirahat, sorenya ke Sentul', items: [
      ['11.00', 'Aku jemput kamu, aku udah OTW dari jam 10', 'mobil'],
      ['12.00', 'Makan siang dulu', 'mangkok'],
      ['14.00', 'Check-in, kamu rebahan dulu', 'kasur'],
      ['17.30', 'IKEA Sentul City, makan malam di sana', 'tas'],
      ['19.30', 'Jalan-jalan di AEON Mall', 'toko'],
      ['20.15', 'Pulang, jam 9 udah di penginapan', 'bulan'],
    ]},
    { day: 'Senin', date: '21 Des', short: 'Sen', title: 'Safari, Kebun Raya, lukis mug, kulineran', items: [
      ['07.00', 'Berangkat ke Taman Safari', 'mobil'],
      ['08.30', 'Safari Journey dan ketemu panda', 'tapak'],
      ['14.15', 'Jalan sore di Kebun Raya', 'daun'],
      ['16.15', 'Lukis mug berdua di Visi Art', 'mug'],
      ['18.00', 'Kulineran di Surya Kencana', 'mangkok'],
      ['20.30', 'Pulang ke penginapan', 'bulan'],
    ]},
    { day: 'Selasa', date: '22 Des', short: 'Sel', title: 'Pulang bareng ke Tegal', items: [
      ['06.00', 'Sarapan dan check-out', 'kopi'],
      ['07.30', 'Naik KRL ke Jatinegara, biar nggak telat', 'kereta'],
      ['11.08', 'Kereta Tegal Bahari, kita duduk di sisi kiri', 'kereta'],
      ['15.14', 'Sampai Tegal, aku anter sampai rumah', 'hati'],
    ]},
  ],

  // game koper: need true = harus dibawa, false = jebakan
  packing: [
    { id: 'payung',  label: 'Payung',        icon: 'payung',  need: true,  note: 'Wajib, Bogor kan kota hujan' },
    { id: 'laptop',  label: 'Laptop & tugas', icon: 'laptop', need: false, note: 'Eh, ini liburan. Tugasnya tinggal dulu' },
    { id: 'jaket',   label: 'Jaket',         icon: 'jaket',   need: true,  note: 'Taman Safari dingin, biar kamu nggak menggigil' },
    { id: 'charger', label: 'Powerbank',     icon: 'charger', need: true,  note: 'Biar bisa foto-foto seharian' },
    { id: 'gengsi',  label: 'Gengsi',        icon: 'gengsi',  need: false, note: 'Gengsinya tinggal di Tegal, di Bogor manja aja sama aku' },
    { id: 'kaos',    label: 'Outfit couple', icon: 'kaos',    need: true,  note: 'Warnanya nanti kamu yang pilih' },
    { id: 'sendal',  label: 'Sendal nyaman', icon: 'sendal',  need: true,  note: 'Kebun Raya luas, kakinya harus bahagia' },
    { id: 'ngambek', label: 'Ngambek',       icon: 'ngambek', need: false, note: 'Yang ini nggak muat di koper, hehe' },
    { id: 'camilan', label: 'Camilan',       icon: 'camilan', need: true,  note: 'Buat di kereta, jangan lupa bagi aku' },
  ],

  // kupon gosok
  coupons: [
    { title: 'Bebas jajan',      body: 'Pilih jajan apa aja di Surya Kencana, aku yang bayar.' },
    { title: 'Porter pribadi',   body: 'Koper kamu aku yang bawain, dari jemput sampai Tegal.' },
    { title: 'Fotografer sabar', body: 'Foto sampai kamu puas, aku nggak boleh ngeluh.' },
  ],

  // surat "Buka kalau…". unlock kosong = bisa dibuka kapan aja. \n = ganti baris
  letters: [
    { title: 'Buka kalau kamu kangen aku', unlock: '',
      body: 'halo sayangg 🤭\nkalo lagi kangen sabar dulu yaa, tanggal 20 udah deket bangett\nnanti kangennya aku bayar lunas di bogor, sekalian martabak surya kencana\nsambil nunggu chat aku aja yaa, aku pasti bales' },
    { title: 'Buka kalau kamu lagi kesel sama aku', unlock: '',
      body: 'maaf yaa sayang kalo aku suka bikin km kesel\naku inget kok janji aku, aku coba berubah, bismillah\nkalo aku ngulangin lagi boleh tampol, tapi pelan aja yaa 🤭\naku sayang km' },
    { title: 'Buka pas kamu udah di kereta ke Bogor', unlock: '2026-12-20T05:00:00+07:00',
      body: 'BISMILLAH, hati hati di jalan sayangg\njangan lupa baca doa yaa\nduduk yang nyaman, camilannya dimakan, mau tidur juga gapapa\naku udah nungguin km di stasiun\nkabarin aku kalo udah deket yaa' },
    { title: 'Buka setelah date kita selesai', unlock: '2026-12-22T15:14:00+07:00',
      body: 'makasih yaa sayang udah mau jauh jauh ke bogor\nmakasih juga buat abi yang udah ngizinin\ntiga hari kemarin bakal aku inget terus\nsemoga kita bisa kayak gini lagi, aamiin\naku sayang km 🤍' },
  ],

  // dipakai buat progres Kereta Rindu: kapan tiketnya dikirim, dan jarak Tegal–Bogor (garis lurus)
  sentAt: '2026-11-29T15:12:00+07:00',
  distanceKm: 261,

  // pertanyaan pilihan
  questions: [
    { id: 'ikea',   q: 'Di IKEA mau makan apa?',         opts: ['Swedish meatballs', 'Hotdog', 'Es krim cone', 'Semuanya dong'] },
    { id: 'mug',    q: 'Mug kita mau dilukis apa?',      opts: ['Kucing', 'Bunga-bunga', 'Muka kita berdua', 'Nama kita'] },
    { id: 'jajan',  q: 'Jajan wajib di Surya Kencana?',  opts: ['Asinan', 'Martabak', 'Dua-duanya'] },
    { id: 'outfit', q: 'Outfit couple warna apa?',       opts: ['Putih', 'Hitam', 'Krem', 'Pink'] },
    { id: 'foto',   q: 'Gaya foto andalan nanti?',       opts: ['Candid aja', 'Peace', 'Muka jelek bareng', 'Terserah kamu aja'] },
  ],
};
