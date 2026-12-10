/* Semua yang bisa diganti-ganti ada di sini.
   {dia} = nama lawan main, {kamu} = nama yang lagi giliran. Otomatis diganti pas kartu keluar. */

export const players = [
  { name: 'Danish', cat: 'kucing-kalung' },
  { name: 'Diba', cat: 'kucing-pita-senyum' },
];

// pilihan pion (nama file di ../assets/stickers)
export const cats = ['kucing-kalung', 'kucing-pita-senyum', 'kucing-senyum', 'kucing-sipit', 'kucing-mawar', 'kucing-tulip'];

export const passes = 2;          // jatah kartu "lewati" per orang
export const swapsPerCard = 1;    // boleh ganti kartu berapa kali per giliran

// tangga: dari kotak bawah ke kotak atas
export const ladders = { 8: 28, 10: 31, 24: 44, 43: 78, 48: 86, 62: 82, 71: 90 };
// ular: dari kepala (atas) ke ekor (bawah)
export const snakes = { 93: 69, 85: 57, 80: 61, 70: 32, 55: 35, 38: 22, 26: 15, 20: 2 };

// kotak spesial "berdua" (dua-duanya ikut jawab). 29 = tanggal jadian.
export const together = [29, 45, 77];
export const anniversaryTile = 29;

// pola kotak sisanya, diulang terus dari kotak 2 sampai 99
// (kotak yang ketiban gambar ular/tangga otomatis dikosongin biar nggak bingung)
export const pattern = ['T', 'D', 'T', 'D', '', 'D', 'T', 'D', 'T'];

export const anniversaryCard = 'Kotak 29, kayak tanggal jadian kita 🤍 Ceritain versi masing-masing: gimana sih awalnya kita bisa jadian? Yang lupa detail kena pantun.';

export const truths = [
  'Apa hal pertama yang bikin kamu tertarik sama {dia}?',
  'Kapan terakhir kali kamu kangen {dia} banget? Lagi ngapain waktu itu?',
  'Kebiasaan kecil {dia} apa yang diam-diam kamu suka?',
  'Momen videocall paling lucu sama {dia} yang mana?',
  'Kalau bisa teleport sekarang, hal pertama yang kamu lakuin pas ketemu {dia} apa?',
  'Lagu apa yang paling ngingetin kamu ke {dia}? Kenapa?',
  'Apa nama kontak {dia} di HP kamu? Tunjukin ke kamera!',
  'Jujur ya: siapa yang lebih gengsian di antara kalian?',
  'Siapa yang paling sering janji "nanti telpon" tapi malah ketiduran?',
  'Biasanya kamu ngapain kalau lagi kangen tapi {dia} belum bales?',
  'Foto {dia} yang paling kamu suka yang mana? Kenapa?',
  'Apa 3 barang teratas di keranjang belanja kamu sekarang? Tunjukin!',
  'Satu hal yang pengen kamu bilang ke {dia} tapi belum sempet, apa?',
  'Kalau {dia} jadi kucing, kira-kira kucing yang kayak gimana?',
  'Kamu punya julukan rahasia buat {dia} di kepala kamu? Sebutin!',
  'Kapan kamu ngerasa paling disayang sama {dia}?',
  'Makanan apa yang paling pengen kamu makan bareng {dia}?',
  'Satu kata buat ngegambarin {dia}. Terus jelasin kenapa.',
  'Apa yang kamu pikirin pas pertama kali chat sama {dia}?',
  'Kebiasaan kamu apa yang mungkin bikin {dia} gemes (atau kesel)? Ngaku aja.',
  'Kalau kisah kalian dijadiin film, judulnya apa?',
  'Doa apa yang sering kamu panjatkan buat {dia}?',
  'Dari suara {dia}, bagian apa yang paling bikin kangen?',
  'Hal kecil apa yang pernah {dia} lakuin dan bikin hari kamu jadi lebih baik?',
  'Satu hari full bareng {dia} tanpa HP, mau ngapain aja?',
  'Target kamu tahun depan apa yang pengen didukung {dia}?',
  'Menurut kamu, apa bagian paling susah dari LDR? Terus apa yang bikin kamu tetap bertahan?',
  'Hal apa dari {dia} yang bikin kamu yakin?',
  'Kalau {dia} lagi badmood, cara paling ampuh bikin dia senyum apa?',
  'Tempat mana yang pengen banget kamu datengin berdua suatu hari nanti?',
  'Kebiasaan {dia} pas videocall yang paling lucu apa?',
  'Emoji apa yang paling cocok buat {dia}? Kenapa?',
  'Hal paling random apa yang pernah bikin kamu tiba-tiba inget {dia}?',
  'Barang dari {dia} yang paling kamu jaga apa?',
  'Cara {dia} nunjukin sayang yang paling kamu suka yang mana?',
  'Hari paling berkesan bareng {dia} sejauh ini?',
  'Kalau sehari tukeran jadi {dia}, kamu mau ngapain?',
  'Jujur: pernah stalking akun {dia} sampai foto paling bawah?',
  'Kapan terakhir kali kamu senyum-senyum sendiri gara-gara chat {dia}?',
  'Apa yang paling kamu tunggu pas ketemuan sama {dia} nanti?',
  'Kalau bisa kasih {dia} hadiah apa aja tanpa mikirin harga, kamu kasih apa?',
  'Apa yang pengen kamu bilang ke diri kamu sendiri waktu awal kenal {dia}?',
];

export const dares = [
  'Tiruin kata-kata yang sering {dia} ucapin waktu videocall, pakai gaya suaranya!',
  'Nyanyiin bagian reff lagu favorit {dia}. Fals juga gapapa 🎤',
  'Gombalin {dia} pakai gombalan paling receh. Harus sampai dia senyum!',
  'Kirim voice note 10 detik ke {dia} sekarang. Isinya bebas, tapi harus manis.',
  'Pose kucing paling imut di depan kamera selama 5 detik 🐱',
  'Tulis nama {dia} pakai tangan kiri, terus tunjukin ke kamera.',
  'Ceritain hari kamu cuma pakai 3 emoji. {dia} harus nebak artinya.',
  'Biarin {dia} ganti nama kontak dia di HP kamu, minimal sampai besok.',
  'Kirim stiker paling aneh yang kamu punya ke {dia}.',
  'Bilang "aku sayang kamu" pakai logat Tegal, logat Sunda, sama bahasa Inggris.',
  'Peragain gaya {dia} pas lagi salting 🤭',
  'Tatap kamera 20 detik tanpa ketawa. Ketawa = ulang dari awal.',
  'Kasih senyum paling manis ke kamera. {dia} kasih nilai 1 sampai 10.',
  'Joget 10 detik pakai lagu pilihan {dia}.',
  'Puji {dia} 5 kali berturut-turut, nggak boleh ada yang diulang.',
  'Ceritain satu kejadian memalukan kamu yang belum pernah {dia} denger.',
  'Gambar muka {dia} dalam 30 detik, terus tunjukin hasilnya.',
  'Bikin pantun buat {dia} sekarang juga.',
  'Tiruin suara kucing yang lagi minta makan 🐾',
  'Kasih {dia} satu kupon bebas (misalnya kupon traktir boba atau kupon dimanja), dan harus ditepati.',
  'Scroll ke chat pertama kalian, terus bacain dengan dramatis kayak lagi baca puisi.',
  'Tunjukin 3 barang random di sekitar kamu ke kamera, terus ceritain asal-usulnya.',
  'Besok pagi kamu wajib chat good morning duluan ke {dia}, versi paling lebay.',
  'Jadi presenter berita 15 detik: "Berita terkini, {dia} hari ini..."',
  'Kasih {dia} nama panggilan baru. {dia} yang mutusin diterima atau nggak.',
  'Bikin muka paling jelek di kamera. {dia} boleh screenshot 📸',
  'Bilang "aku kangen kamu" tanpa senyum. Senyum = ulang.',
  'Kasih satu rekomendasi lagu buat {dia}, terus jelasin kenapa lagu itu.',
  'Tiruin cara {dia} ketawa.',
  'Peluk bantal atau boneka 10 detik, anggap aja itu {dia} 🫂',
  'Bikin satu janji kecil yang spesifik buat pas ketemuan nanti (misal: "nanti aku fotoin kamu 50 kali").',
  'Bikin jingle iklan 10 detik pakai nama {dia}.',
  'Lakuin satu tantangan bebas dari {dia} (yang wajar ya 😌).',
  'Ngomong pakai logat Tegal atau Sunda sampai giliran kamu berikutnya.',
  'Kirim selfie ke {dia} sekarang juga. Tanpa filter, tanpa retake.',
  'Ceritain ulang momen pertama kalian ketemu, versi drama Korea.',
  'Bikin {dia} ketawa dalam 30 detik. Gagal = tambah 3 pujian.',
  'Sebutin 5 hal yang kamu syukuri dari {dia}, secepat mungkin!',
  'Ngomong kayak anak kecil sampai giliran kamu berikutnya.',
  'Tebak warna baju {dia} kemarin. Salah = puji dia 3 kali.',
];

export const togetherCards = [
  'Hitungan 3, barengan sebutin satu hal yang paling ditunggu pas ketemuan nanti!',
  'Barengan tulis makanan yang pengen dimakan bareng di kertas, terus tunjukin bareng. Sama = jodoh 🤭',
  'Bikin pose love pakai jari ke kamera barengan, terus screenshot!',
  'Masing-masing sebutin satu kebiasaan baru biar LDR makin seru.',
  'Saling kasih satu pujian. Yang ketawa duluan kalah.',
  'Bikin satu janji kecil berdua buat minggu ini. Yang realistis ya.',
  'Hitungan 3, barengan sebut nama panggilan sayang masing-masing.',
  'Tebak-tebakan: masing-masing sebut lagu yang lagi sering diputer. Sama = traktir boba.',
];

export const prize = '{kalah} wajib nurutin satu permintaan {menang}. Yang wajar ya 😌';
