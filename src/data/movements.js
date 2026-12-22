export const AGE_GROUPS = [
  { id: '0-2', label: '0–2 Tahun', className: 'Tiny Movers', subtitle: 'Eksplorasi Sensori-Motorik', color: '#1D9A8E', softBg: '#E2F7F4', textDark: '#136B63', defaultDuration: 40 },
  { id: '2-4', label: '2–4 Tahun', className: 'Active Explorers', subtitle: 'Fondasi Motorik Kasar & Ritme', color: '#F47B38', softBg: '#FFF0E4', textDark: '#B84D12', defaultDuration: 45 },
  { id: '4-6', label: '4–6 Tahun', className: 'Junior Athletes', subtitle: 'Kelincahan, Gimnastik & Kekuatan Inti', color: '#E85D4A', softBg: '#FDECE9', textDark: '#9E2B1C', defaultDuration: 50 }
];

export const SCORE_LEVELS = [
  { value: 1, short: 'Baru Mengenal', emoji: '🌱', coachLabel: 'Perlu Bantuan Penuh', color: '#F59E0B', bg: '#FEF3C7', desc: 'Mulai mencoba dengan bantuan fisik penuh dari coach.' },
  { value: 2, short: 'Mulai Percaya Diri', emoji: '🌿', coachLabel: 'Mulai Berkembang', color: '#10B981', bg: '#D1FAE5', desc: 'Mampu melakukan gerakan dengan contoh visual/bantuan ringan.' },
  { value: 3, short: 'Mandiri & Stabil', emoji: '⭐', coachLabel: 'Berkembang Sesuai Harapan', color: '#0EA5E9', bg: '#E0F2FE', desc: 'Melakukan gerakan secara mandiri dengan teknik yang aman.' },
  { value: 4, short: 'Lincah & Konsisten', emoji: '🏆', coachLabel: 'Sangat Mahir', color: '#8B5CF6', bg: '#EDE9FE', desc: 'Menguasai ritme & kontrol tubuh prima, siap variasi lanjutan.' }
];

export const MOOD_OPTIONS = [
  { id: 'antusias', label: 'Sangat Antusias', emoji: '🤩', bg: '#FEF3C7', color: '#B45309' },
  { id: 'ceria', label: 'Ceria & Fokus', emoji: '😊', bg: '#DCFCE7', color: '#15803D' },
  { id: 'semangat', label: 'Cukup Semangat', emoji: '🙂', bg: '#E0F2FE', color: '#0369A1' },
  { id: 'pendampingan', label: 'Perlu Pendampingan', emoji: '😌', bg: '#F3E8FF', color: '#7E22CE' }
];

export const DOMAIN_LABELS = {
  gross: 'Motorik Kasar',
  balance: 'Keseimbangan',
  agility: 'Kelincahan & Arah',
  coordination: 'Koordinasi & Inti'
};

export const BABY_SUBGROUPS = [
  { id: '0-12', label: '0–12 Bulan (Belum Jalan)', short: '0–12 bln', emoji: '👶', color: '#0F766E', bg: '#CCFBF1' },
  { id: '12-24', label: '12–24 Bulan (Mulai Jalan)', short: '12–24 bln', emoji: '👣', color: '#0369A1', bg: '#E0F2FE' }
];

export const MOVEMENTS = [
  // === 0-2 TAHUN (12 GERAKAN: 6 sub 0-12 bln + 6 sub 12-24 bln) ===
  {
    id: 'kc-01', code: 'KC-01', title: 'Tummy Time & Angkat Kepala', ageGroup: '0-2', subGroup: '0-12', subAge: '3–8 bln',
    domain: 'Kekuatan Leher & Punggung Atas', domainKey: 'coordination', gif: '/gifs/kc-01.gif',
    equipment: 'Playmat + Cermin/Mainan', durationSec: 60,
    safetyCue: 'Pastikan matras rata & empuk; panggil bayi sejajar pandangan mata agar leher tidak mendongak ekstrem.',
    steps: ['Tengkurap nyaman di atas playmat', 'Topang dada ringan dengan kedua siku', 'Pancing dengan cermin/mainan agar kepala terangkat'],
    homeTip: 'Lakukan 2–3 menit setelah ganti popok saat bayi sedang ceria dan tidak mengantuk.'
  },
  {
    id: 'kc-02', code: 'KC-02', title: 'Berguling Kanan–Kiri (Baby Roll)', ageGroup: '0-2', subGroup: '0-12', subAge: '4–9 bln',
    domain: 'Vestibular & Rotasi Batang Tubuh', domainKey: 'balance', gif: '/gifs/kc-02.gif',
    equipment: 'Playmat + Mainan Bintang', durationSec: 60,
    safetyCue: 'Kosongkan area samping dari benda keras; arahkan pinggul lembut tanpa menarik lengan bayi.',
    steps: ['Letakkan mainan cerah di sisi kanan/kiri', 'Bantu miringkan pinggul perlahan', 'Biarkan bayi menyelesaikan gulingan secara alami'],
    homeTip: 'Gunakan mainan bunyi lembut di sisi kanan dan kiri secara bergantian.'
  },
  {
    id: 'kc-03', code: 'KC-03', title: 'Duduk Seimbang & Oper Bola', ageGroup: '0-2', subGroup: '0-12', subAge: '6–12 bln',
    domain: 'Stabilitas Core & Koordinasi Tangan', domainKey: 'coordination', gif: '/gifs/kc-03.gif',
    equipment: 'Bola Kain / Bola Pantai Empuk', durationSec: 90,
    safetyCue: 'Sanggah pinggul bayi dari belakang bila keseimbangan duduk masih goyah.',
    steps: ['Duduk tegak dengan kedua kaki terbuka stabil', 'Dorong bola empuk perlahan ke depan', 'Tangkap kembali saat bola menggelinding balik'],
    homeTip: 'Duduk berhadapan di karpet dan mainkan oper bola sambil menyebut warna bola.'
  },
  {
    id: 'kc-04', code: 'KC-04', title: 'Merangkak & Raih Bola', ageGroup: '0-2', subGroup: '0-12', subAge: '8–12 bln',
    domain: 'Koordinasi Silang (Cross-Crawl)', domainKey: 'gross', gif: '/gifs/kc-04.gif',
    equipment: 'Playmat + Bola Pantai Warna', durationSec: 120,
    safetyCue: 'Gunakan pakaian nyaman yang tidak licin di lutut agar pola silang tangan-lutut mantap.',
    steps: ['Posisi bertumpu pada telapak tangan dan lutut', 'Gerakkan tangan kanan dan lutut kiri bergantian', 'Raih bola warna-warni yang menggelinding di depan'],
    homeTip: 'Letakkan bola favorit 1 meter di depan anak lalu geser pelan saat anak mendekat.'
  },
  {
    id: 'kc-29', code: 'KC-29', title: 'Ayunan Kain Vestibular', ageGroup: '0-2', subGroup: '0-12', subAge: '3–10 bln',
    domain: 'Vestibular & Bonding Orang Tua', domainKey: 'balance', gif: '/gifs/kc-29.gif',
    equipment: 'Kain Selimut Katun Tebal + Matras Bawah', durationSec: 60,
    safetyCue: 'WAJIB dipegang 2 orang dewasa (orang tua & coach) tepat di atas matras empuk (tinggi ≤ 25 cm), ayun lembut tanpa sentakan.',
    steps: ['Baringkan bayi nyaman di tengah kain selimut tebal', 'Ayunkan lembut ke kanan dan kiri dengan ritme tenang', 'Ajak tersenyum dan bernyanyi sambil menatap mata bayi'],
    homeTip: 'Lakukan bersama Ayah & Bunda di atas kasur lantai selama 1–2 menit sambil menyanyikan lagu tenang.'
  },
  {
    id: 'kc-30', code: 'KC-30', title: 'Eksplorasi Papan Sensori', ageGroup: '0-2', subGroup: '0-12', subAge: '4–12 bln',
    domain: 'Taktil & Stimulasi Sensori', domainKey: 'coordination', gif: '/gifs/kc-30.gif',
    equipment: 'Papan/Bantal 4 Tekstur Aman', durationSec: 90,
    safetyCue: 'Pastikan seluruh tekstur kain/busa terjahit kuat tanpa manik-manik lepas yang berisiko tertelan.',
    steps: ['Ajak bayi menyentuh tekstur halus dan lembut', 'Tepuk ringan bantal bintik dan garis gelombang', 'Sebutkan sensasinya ("halus", "empuk", "bergelombang")'],
    homeTip: 'Kenalkan tekstur aman di rumah seperti handuk lembut, spons bersih, dan kain flanel.'
  },
  {
    id: 'kc-05', code: 'KC-05', title: 'Merangkak Lewati Bantal', ageGroup: '0-2', subGroup: '12-24', subAge: '10–18 bln',
    domain: 'Proprioseptif & Kekuatan Bahu', domainKey: 'gross', gif: '/gifs/kc-05.gif',
    equipment: 'Bantal Busa Rendah Anti-Slip', durationSec: 120,
    safetyCue: 'Tinggi bantal maksimal 10 cm dan tidak mudah bergeser di lantai.',
    steps: ['Ajak anak mendekati bantal empuk rendah', 'Panjat naik perlahan dengan tangan dan lutut', 'Turun stabil ke sisi seberang playmat'],
    homeTip: 'Gunakan bantal sofa rendah di ruang keluarga sebagai jalur petualangan mini.'
  },
  {
    id: 'kc-06', code: 'KC-06', title: 'Berdiri Pegangan & Merambat', ageGroup: '0-2', subGroup: '12-24', subAge: '10–18 bln',
    domain: 'Kekuatan Tungkai & Transisi Berdiri', domainKey: 'balance', gif: '/gifs/kc-06.gif',
    equipment: 'Palang / Busa Pegangan Empuk', durationSec: 120,
    safetyCue: 'Pastikan pinggiran pegangan empuk dan kokoh; biarkan anak bertumpu tanpa ditarik berdiri paksa.',
    steps: ['Pegang palang empuk dengan kedua tangan', 'Dorong kaki hingga berdiri mantap', 'Melangkah menyamping kanan–kiri mengikuti mainan'],
    homeTip: 'Letakkan mainan favorit di ujung sofa yang rendah agar anak termotivasi merambat.'
  },
  {
    id: 'kc-07', code: 'KC-07', title: 'Jalan Dorong & Langkah Pertama', ageGroup: '0-2', subGroup: '12-24', subAge: '12–20 bln',
    domain: 'Keseimbangan Dinamis', domainKey: 'balance', gif: '/gifs/kc-07.gif',
    equipment: 'Push Walker Stabil', durationSec: 120,
    safetyCue: 'Biarkan kaki telanjang (barefoot) di playmat untuk grip telapak dan sensorik kaki maksimal.',
    steps: ['Pegang gagang push-walker dengan seimbang', 'Langkahkan kaki kanan dan kiri perlahan', 'Jaga pandangan lurus ke depan dengan ceria'],
    homeTip: 'Berikan pemberat ringan di keranjang dorongan agar roda tidak meluncur terlalu cepat.'
  },
  {
    id: 'kc-08', code: 'KC-08', title: 'Jongkok Ambil Bola & Keranjang', ageGroup: '0-2', subGroup: '12-24', subAge: '15–24 bln',
    domain: 'Kontrol Lutut (Squat) & Motorik Halus', domainKey: 'coordination', gif: '/gifs/kc-08.gif',
    equipment: 'Bola Warna + Keranjang Anyam', durationSec: 120,
    safetyCue: 'Gunakan bola berukuran aman (diameter ≥ 7 cm) agar tidak berisiko tertelan.',
    steps: ['Jongkok penuh untuk mengambil bola di matras', 'Berdiri stabil sambil membawa bola', 'Masukkan bola ke dalam keranjang dengan gembira'],
    homeTip: 'Ajak anak merapikan mainan ke keranjang setiap sore sambil berhitung 1–5.'
  },
  {
    id: 'kc-31', code: 'KC-31', title: 'Jalan Matras Sensori', ageGroup: '0-2', subGroup: '12-24', subAge: '12–24 bln',
    domain: 'Barefoot & Sensori Telapak Kaki', domainKey: 'balance', gif: '/gifs/kc-31.gif',
    equipment: '4 Panel Matras Tekstur Anti-Slip', durationSec: 120,
    safetyCue: 'Wajib tanpa sepatu/kaus kaki (barefoot) di atas matras anti-slip; pegang lembut 1 tangan bila baru mulai berjalan.',
    steps: ['Lepas alas kaki sebelum naik ke jalur sensori', 'Langkahkan kaki pelan menginjak tiap warna tekstur', 'Rentangkan tangan untuk menjaga keseimbangan tubuh'],
    homeTip: 'Susun keset tekstur empuk, handuk terlipat, dan playmat berurutan di rumah.'
  },
  {
    id: 'kc-32', code: 'KC-32', title: 'Tendang Bola Besar', ageGroup: '0-2', subGroup: '12-24', subAge: '14–24 bln',
    domain: 'Koordinasi Kaki & Bola Besar', domainKey: 'gross', gif: '/gifs/kc-32.gif',
    equipment: 'Bola Pantai / Bola Busa Besar', durationSec: 120,
    safetyCue: 'Gunakan bola besar yang sangat ringan dan empuk agar balita tidak terpeleset jika menginjak bola.',
    steps: ['Dekati bola besar dengan kedua tangan seimbang', 'Ayunkan satu kaki ke depan menyentuh bola', 'Soraki saat bola menggelinding ceria ke depan!'],
    homeTip: 'Main tendang bola pantai ringan di ruang tamu tanpa barang pecah belah.'
  },

  // === 2-4 TAHUN (10 GERAKAN) ===
  {
    id: 'kc-09', code: 'KC-09', title: 'Lompat Katak (Frog Jump)', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Daya Ledak Kaki & Kontrol Mendarat', domainKey: 'gross', gif: '/gifs/kc-09.gif',
    equipment: 'Matras / Target Lingkaran', durationSec: 90,
    safetyCue: 'Ingatkan selalu lutut menekuk empuk saat mendarat agar tidak menghentak tumit.',
    steps: ['Jongkok siap, tangan turun seperti katak', 'Tolak kuat kedua kaki melompat tinggi!', 'Mendarat empuk dengan lutut mengeper'],
    homeTip: 'Tempelkan 2 kertas warna di lantai sebagai daun teratai tempat katak melompat.'
  },
  {
    id: 'kc-10', code: 'KC-10', title: 'Lompat Lingkaran Lantai (Lurus)', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Ritme Lompat 2 Kaki & Fokus Target', domainKey: 'agility', gif: '/gifs/kc-10.gif',
    equipment: '3–5 Ring Lantai Warna', durationSec: 120,
    safetyCue: 'Gunakan ring datar anti-slip agar anak tidak terpeleset jika menginjak pinggir ring.',
    steps: ['Bidik lingkaran pertama di depan', 'Lompat dua kaki serempak ke tengah lingkaran', 'Lanjutkan ritmis 1 → 2 → 3 tanpa terburu-buru'],
    homeTip: 'Bisa memakai lakban kertas berbentuk kotak/lingkaran di lantai ruang tengah.'
  },
  {
    id: 'kc-11', code: 'KC-11', title: 'Lompat Trampolin (Trampoline)', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Keseimbangan & Proprioseptif', domainKey: 'balance', gif: '/gifs/kc-11.gif',
    equipment: 'Mini Trampolin Berpengaman', durationSec: 90,
    safetyCue: 'WAJIB 1 anak per giliran, lepas sepatu (pakai kaus kaki grip/barefoot), mendarat di tengah matras.',
    steps: ['Tekuk lutut dan dorong matras elastis', 'Melambung ceria dengan lengan seimbang', 'Mendarat stabil tepat di lingkaran tengah'],
    homeTip: 'Latih aba-aba "Lompat — Stop!" agar anak bisa mengerem pantulan dengan lutut.'
  },
  {
    id: 'kc-12', code: 'KC-12', title: 'Jalan Binatang (Bear Walk)', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Kekuatan Bahu, Core & Pola Silang', domainKey: 'gross', gif: '/gifs/kc-12.gif',
    equipment: 'Matras Panjang', durationSec: 90,
    safetyCue: 'Pastikan telapak tangan terbuka rata menumpu di matras dan pandangan agak ke depan.',
    steps: ['Tumpukan telapak tangan dan telapak kaki di matras', 'Angkat pinggul membentuk huruf V terbalik', 'Melangkah bergantian tangan dan kaki seperti beruang'],
    homeTip: 'Ajak main tebak suara binatang sambil berjalan dari ruang tamu ke kamar.'
  },
  {
    id: 'kc-13', code: 'KC-13', title: 'Melompati Rintangan Bantal', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Keberanian & Lompat Maju', domainKey: 'gross', gif: '/gifs/kc-13.gif',
    equipment: 'Tumpukan Bantal Busa Empuk', durationSec: 90,
    safetyCue: 'Gunakan bantal busa rendah (10–15 cm) dan empuk sehingga aman bila tersenggol kaki.',
    steps: ['Jongkok siap di depan bantal rendah', 'Ayun tangan dan lompat melewati bantal', 'Mendarat dua kaki secara empuk di depan'],
    homeTip: 'Mulai dari 1 bantal tipis dulu, naikkan jadi 2 bantal setelah anak percaya diri.'
  },
  {
    id: 'kc-14', code: 'KC-14', title: 'Lempar & Tangkap Bola Empuk', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Koordinasi Mata–Tangan', domainKey: 'coordination', gif: '/gifs/kc-14.gif',
    equipment: 'Bola Pantai / Bola Busa Besar', durationSec: 120,
    safetyCue: 'Gunakan bola besar yang ringan dan lembut agar anak tidak takut terkena wajah.',
    steps: ['Pegang bola besar dengan kedua telapak tangan', 'Lempar lambung pelan lurus ke atas', 'Tangkap dan peluk bola dengan dua tangan'],
    homeTip: 'Latih di jarak 1 meter dengan lemparan bawah pelan sambil berseru "Tangkap!"'
  },
  {
    id: 'kc-15', code: 'KC-15', title: 'Meniti Garis Lurus', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Keseimbangan Statis & Dinamis', domainKey: 'balance', gif: '/gifs/kc-15.gif',
    equipment: 'Lakban Warna / Balance Tape', durationSec: 90,
    safetyCue: 'Pastikan lantai kering & tidak licin; beri ruang kosong di kanan–kiri jalur.',
    steps: ['Rentangkan kedua tangan seperti sayap pesawat', 'Langkahkan kaki tepat di atas garis warna', 'Jaga tubuh tetap tegak dan seimbang sampai ujung'],
    homeTip: 'Pasang lakban warna sepanjang 2 meter di rumah sebagai "jembatan pelangi".'
  },
  {
    id: 'kc-16', code: 'KC-16', title: 'Merayap Terowongan', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Kesadaran Ruang (Spatial Awareness)', domainKey: 'agility', gif: '/gifs/kc-16.gif',
    equipment: 'Terowongan Kain Anak', durationSec: 90,
    safetyCue: 'Coach menyambut di ujung keluar agar anak yang pemalu merasa aman dan ceria.',
    steps: ['Masuk mulut terowongan dengan posisi merangkak', 'Merangkak lincah ke depan di dalam terowongan', 'Keluar ceria disambut tos dari coach!'],
    homeTip: 'Bisa membuat terowongan seru dari deretan kursi yang ditutup selimut tipis.'
  },
  {
    id: 'kc-17', code: 'KC-17', title: 'Menari & Freeze Dance', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Ritme & Kontrol Impuls', domainKey: 'coordination', gif: '/gifs/kc-17.gif',
    equipment: 'Speaker Musik Ceria', durationSec: 120,
    safetyCue: 'Beri jarak antar anak saat menari agar tidak saling bertabrakan ketika berhenti mendadak.',
    steps: ['Gerakkan badan bebas mengikuti irama musik', 'Dengarkan saat musik mendadak berhenti', 'Langsung jadi patung seimbang ("FREEZE!")'],
    homeTip: 'Putar lagu favorit anak di rumah dan bergantian menjadi DJ yang menekan pause.'
  },
  {
    id: 'kc-18', code: 'KC-18', title: 'Pendinginan Napas Balon', ageGroup: '2-4', subAge: '2–4 th',
    domain: 'Regulasi Napas & Relaksasi', domainKey: 'balance', gif: '/gifs/kc-18.gif',
    equipment: 'Matras Yoga / Playmat', durationSec: 90,
    safetyCue: 'Lakukan dengan tempo pelan dan suara lembut agar detak jantung turun bertahap.',
    steps: ['Duduk bersila tegak dan rileks', 'Tarik napas dalam sambil angkat tangan seperti balon besar', 'Hembuskan perlahan sambil turunkan lengan'],
    homeTip: 'Cocok dilakukan 3 kali sebelum tidur siang atau saat anak sedang tantrum ringan.'
  },

  // === 4-6 TAHUN (10 GERAKAN) ===
  {
    id: 'kc-19', code: 'KC-19', title: 'Lompat Lingkaran Zig-Zag', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Kelincahan Lateral & Arah Ruang', domainKey: 'agility', gif: '/gifs/kc-19.gif',
    equipment: '4–6 Ring Lantai Zig-Zag', durationSec: 120,
    safetyCue: 'Jaga jarak antar ring (40–55 cm) sesuai tinggi anak; pastikan ring datar anti-slip.',
    steps: ['Bidik lingkaran serong di sisi kanan/kiri', 'Lompat serong zig-zag (↗ ↘) secara ritmis', 'Mendarat seimbang tepat di tengah lingkaran'],
    homeTip: 'Buat jalur zig-zag 4 titik di lantai dan tantang anak menyelesaikan tanpa keluar garis.'
  },
  {
    id: 'kc-20', code: 'KC-20', title: 'Kop Roll (Guling Depan)', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Gimnastik Dasar & Vestibular', domainKey: 'gross', gif: '/gifs/kc-20.gif',
    equipment: 'Matras Gimnastik Tebal', durationSec: 150,
    safetyCue: 'WAJIB: "Dagu tempel dada!" Pastikan tengkuk/punggung atas yang menyentuh matras, BUKAN ubun-ubun. Coach wajib spotting di samping.',
    steps: ['Jongkok, telapak tangan datar di matras & dagu tempel dada', 'Gulingkan punggung membulat 360° ke depan', 'Tumpu kaki lalu bangkit berdiri tegak "HEBAT!"'],
    homeTip: 'Latih posisi "dagu tempel dada" dulu sambil memeluk boneka kecil di bawah dagu (tanpa berguling di lantai keras).'
  },
  {
    id: 'kc-21', code: 'KC-21', title: 'Panjat Tali (Rope Climb)', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Kekuatan Genggam, Lengan & Inti', domainKey: 'gross', gif: '/gifs/kc-21.gif',
    equipment: 'Tali Bersimpul + Matras Tebal', durationSec: 120,
    safetyCue: 'WAJIB matras crash-pad di bawah tali, ketinggian maksimal 1,5–2 m untuk anak 4–6 th, dan coach selalu siaga spotting.',
    steps: ['Pegang simpul tali erat dengan kedua tangan', 'Jepit tali dengan kedua kaki dan tarik tubuh naik', 'Raih simpul atas secara bergantian (hand-over-hand)'],
    homeTip: 'Latih kekuatan genggaman di rumah lewat permainan bergelantungan ringan di monkey bar taman.'
  },
  {
    id: 'kc-22', code: 'KC-22', title: 'Keseimbangan Bangau (Flamingo)', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Keseimbangan 1 Kaki & Fokus', domainKey: 'balance', gif: '/gifs/kc-22.gif',
    equipment: 'Balance Pad / Tanpa Alat', durationSec: 90,
    safetyCue: 'Ajak mata fokus pada 1 titik diam di dinding depan agar tidak pusing.',
    steps: ['Rentangkan kedua tangan lebar ke samping', 'Angkat satu lutut tinggi membentuk pose bangau', 'Tahan stabil 5–10 detik lalu ganti kaki'],
    homeTip: 'Lomba tahan pose bangau sambil menyikat gigi atau saat menunggu makanan siap.'
  },
  {
    id: 'kc-23', code: 'KC-23', title: 'Lompat Bintang (Jumping Jack)', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Koordinasi Bilateral & Kardio', domainKey: 'coordination', gif: '/gifs/kc-23.gif',
    equipment: 'Tanpa Alat / Matras Tipis', durationSec: 90,
    safetyCue: 'Gunakan sepatu olahraga ringan dan mendarat lembut di ujung depan telapak kaki.',
    steps: ['Berdiri tegak dengan kaki rapat dan tangan di samping', 'Lompat buka kaki lebar sambil tepuk tangan di atas kepala', 'Lompat kembali ke sikap rapat secara berirama'],
    homeTip: 'Lakukan 10 kali lompat bintang bersama di pagi hari sebelum berangkat sekolah.'
  },
  {
    id: 'kc-24', code: 'KC-24', title: 'Meniti Balok Rendah', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Kontrol Postur & Keberanian', domainKey: 'balance', gif: '/gifs/kc-24.gif',
    equipment: 'Balok Keseimbangan Rendah + Matras', durationSec: 120,
    safetyCue: 'Tinggi balok maksimal 20 cm dengan matras pengaman penuh di bawahnya.',
    steps: ['Naik pelan dan arahkan pandangan lurus ke ujung balok', 'Rentangkan tangan untuk menjaga keseimbangan', 'Melangkah mantap satu per satu hingga ujung'],
    homeTip: 'Latih berjalan di atas garis ubin lurus di rumah tanpa menyentuh ubin sebelahnya.'
  },
  {
    id: 'kc-25', code: 'KC-25', title: 'Lari Slalom Cone', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Kelincahan & Belok Cepat', domainKey: 'agility', gif: '/gifs/kc-25.gif',
    equipment: '5 Soft Cone', durationSec: 120,
    safetyCue: 'Gunakan soft cone lentur agar aman jika terinjak; ingatkan tekuk lutut saat berbelok.',
    steps: ['Mulai dengan lari ringan ke cone pertama', 'Meliuk cepat ke kanan dan kiri membentuk huruf S', 'Jaga kecepatan tanpa menjatuhkan cone'],
    homeTip: 'Susun 4 botol plastik kosong di halaman sebagai rintangan slalom sore hari.'
  },
  {
    id: 'kc-26', code: 'KC-26', title: 'Guling Kayu (Log Roll)', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Integrasi Sensori & Kekuatan Inti', domainKey: 'coordination', gif: '/gifs/kc-26.gif',
    equipment: 'Matras Gimnastik Panjang', durationSec: 90,
    safetyCue: 'Pastikan jalur matras bebas halangan; beri jeda 5 detik jika anak merasa sedikit pusing.',
    steps: ['Berbaring lurus seperti pensil dengan kaki rapat', 'Luruskan kedua lengan rapat di atas kepala', 'Berguling menyamping lurus mengikuti garis matras'],
    homeTip: 'Bisa dicoba di atas karpet empuk atau kasur lantai dengan pengawasan orang tua.'
  },
  {
    id: 'kc-27', code: 'KC-27', title: 'Lempar Target Keranjang', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Akurasi Mata–Tangan & Kontrol Tenaga', domainKey: 'coordination', gif: '/gifs/kc-27.gif',
    equipment: 'Beanbag / Bola Empuk + Keranjang', durationSec: 120,
    safetyCue: 'Atur garis lempar jelas (1,5–2 m) agar anak tidak berebut maju ke depan lintasan lempar.',
    steps: ['Berdiri stabil di garis lempar dan bidik keranjang', 'Ayun lengan lembut dari bawah ke atas', 'Lepaskan beanbag tepat menuju sasaran'],
    homeTip: 'Main lempar gulungan kaus kaki bersih ke keranjang cucian dari jarak 1,5 meter.'
  },
  {
    id: 'kc-28', code: 'KC-28', title: 'Peregangan Kucing–Sapi', ageGroup: '4-6', subAge: '4–6 th',
    domain: 'Fleksibilitas Tulang Belakang', domainKey: 'balance', gif: '/gifs/kc-28.gif',
    equipment: 'Matras Yoga', durationSec: 90,
    safetyCue: 'Gerakkan punggung pelan seiring napas tanpa memaksa lengkungan berlebihan.',
    steps: ['Posisi merangkak nyaman dengan telapak tangan rata', 'Lengkungkan punggung ke atas seperti kucing (↑)', 'Turunkan punggung lembut sambil tersenyum (↓)'],
    homeTip: 'Ajak anak menirukan suara "Meong!" saat melengkung naik dan "Mooo!" saat turun.'
  }
];

export const MOVEMENTS_BY_ID = Object.fromEntries(MOVEMENTS.map(m => [m.id, m]));
