// Single source of truth for Galxtria portfolio projects, experience, education, socials, and skills.

export const PROJECTS = [
  {
    slug: 'tamiang-keyboard',
    title: 'Tamiang 3D - Balinese Script Mechanical Keyboard',
    short: 'Tamiang 3D',
    tagline: 'Interactive Three.js GLB product showcase for a 76-key UV Direct Balinese script keyboard',
    info: 'WebGL · 3D UI',
    desc: {
      en: 'Interactive 3D mechanical keyboard configurator featuring 76 Balinese script UV Direct keycaps, live key press physics, and multiple edition themes.',
      id: 'Konfigurator keyboard mekanikal 3D interaktif dengan 76 keycap aksara Bali UV Direct, simulasi tekan tombol, dan beragam tema edisi.',
    },
    fullDesc: {
      en: 'Tamiang 3D is an interactive Three.js product experience presenting the Tamiang Signature wireless mechanical keyboard with 76 UV Direct Balinese script keycaps. Built with procedural 3D GLB rendering, edition theme switching, real-time key actuation feedback, camera zoom controls, and an adaptive 2D slider fallback.',
      id: 'Tamiang 3D adalah pengalaman produk Three.js interaktif yang menampilkan keyboard mekanikal nirkabel Tamiang Signature beraksara Bali UV Direct (76 tombol). Dibangun dengan rendering 3D GLB, pergantian tema edisi, simulasi tekan tombol real-time, kontrol zoom kamera, serta slider 2D adaptif.',
    },
    tech: ['Three.js', 'WebGL', 'Tailwind CSS', 'JavaScript', 'GLB 3D'],
    highlights: {
      en: [
        'Real-time Three.js 3D keyboard stage with interactive camera zoom and key press simulation',
        'Multi-edition theme engine including Tamiang Signature, Budaya Go, Gothic Ink, and Temple Waves',
        '285.4 × 120.3 × 23 mm compact 76-key Balinese script layout with responsive 2D fallback',
      ],
      id: [
        'Panggung 3D Three.js real-time dengan zoom kamera interaktif dan simulasi tekan tombol',
        'Mesin tema multi-edisi termasuk Tamiang Signature, Budaya Go, Gothic Ink, dan Temple Waves',
        'Tata letak ringkas 76 tombol aksara Bali dengan fallback 2D yang responsif',
      ],
    },
    challenge: {
      en: 'Delivering crisp UV-mapped Balinese script legends on 3D geometry while preserving smooth responsiveness across desktop and mobile viewports.',
      id: 'Menampilkan legenda aksara Bali yang tajam pada geometri 3D sambil menjaga performa tetap ringan di desktop maupun mobile.',
    },
    learning: {
      en: 'Three.js material lighting, custom GLB scene controls, and interactive product storytelling.',
      id: 'Pencahayaan material Three.js, kontrol adegan GLB, dan penceritaan produk interaktif.',
    },
    tags: { en: ['WebGL', '3D UI'], id: ['WebGL', '3D UI'] },
    category: { en: 'Frontend Build', id: 'Proyek Frontend' },
    role: 'Frontend Developer',
    demo: '/demos/tamiang.html',
    year: '2026',
    shot: '/shots/tamiang.webp',
    frame: 'browser',
  },
  {
    slug: 'nusa-archive',
    title: 'NusaArchive - Interactive 3D Cultural Archive',
    short: 'NusaArchive',
    tagline: 'Interactive 3D Nusantara artifact platform ("Warisan Nusantara, ruang digital.")',
    info: 'WebGL · 3D Archive',
    desc: {
      en: 'Digital 3D cultural heritage museum featuring digitized Nusantara artifacts like Topeng Raja Naga with drag-to-rotate, zoom, and ID/EN curation.',
      id: 'Museum arsip budaya Nusantara 3D interaktif dengan artefak digital seperti Topeng Raja Naga, lengkap dengan putar 3D, zoom, dan kurasi ID/EN.',
    },
    fullDesc: {
      en: 'NusaArchive is an interactive 3D cultural heritage platform designed to preserve and showcase Indonesian artifacts in digital 3D space. Visitors can inspect scanned models like Topeng Raja Naga with drag-to-rotate and scroll-to-zoom controls, switch between Indonesian and English, and browse curated artifact histories.',
      id: 'NusaArchive adalah platform arsip budaya Nusantara 3D interaktif untuk melestarikan artefak Indonesia dalam ruang digital. Pengunjung dapat memutar dan memperbesar model 3D hasil pemindaian seperti Topeng Raja Naga, mengganti bahasa ID/EN, serta menjelajahi asal-usul artefak.',
    },
    tech: ['React', 'Three.js', 'WebGL', 'Tailwind CSS'],
    highlights: {
      en: [
        'Interactive 3D artifact viewer stage with spotlight presentation and drag/zoom controls',
        'Curated heritage catalog highlighting regional provenance (Topeng Raja Naga & temples)',
        'Bilingual ID/EN interface with dark spotlight gallery presentation',
      ],
      id: [
        'Panggung penampil artefak 3D interaktif dengan pencahayaan sorot serta kontrol putar/zoom',
        'Katalog warisan budaya terkurasi lengkap dengan asal-usul dan cerita artefak',
        'Antarmuka dwibahasa ID/EN dengan nuansa galeri gelap bergaya kuratorial',
      ],
    },
    challenge: {
      en: 'Balancing museum-grade 3D artifact spotlight lighting with fast responsive interactions and legible curatorial copy.',
      id: 'Menyeimbangkan pencahayaan sorot model 3D bergaya museum dengan interaksi responsif dan tipografi kuratorial yang terbaca jelas.',
    },
    learning: {
      en: 'Interactive 3D stage lighting, spatial inspection ergonomics, and cultural catalog storytelling.',
      id: 'Pencahayaan panggung 3D interaktif, ergonomi inspeksi spasial, dan penceritaan katalog budaya.',
    },
    github: 'https://github.com/galxtria/NusaArchive',
    role: 'Frontend Developer',
    year: '2026',
    shot: '/shots/nusaarchive.jpg',
    liveCover: 'nusaarchive',
    frame: 'browser',
  },
  {
    slug: 'campuscare',
    title: 'CampusCare - Campus Facility Reporting & SLA System',
    short: 'CampusCare',
    tagline: 'React 19 + jsQR camera scanner and Gemini assistant UI for campus facility triage',
    info: 'Frontend · AI UI',
    desc: {
      en: 'Campus facility ticketing web app with live jsQR room scanning, Gemini AI chat interface, and real-time SLA status dashboards.',
      id: 'Aplikasi web pelaporan fasilitas kampus dengan pemindai QR ruangan jsQR, antarmuka chat AI Gemini, dan dasbor status SLA.',
    },
    fullDesc: {
      en: 'CampusCare pairs a React 19 + Tailwind CSS frontend—featuring instant jsQR camera scanning, an integrated Gemini AI chat assistant, Admin & Room dashboards, and PDF report exports—with a structured Laravel 12 SLA escalation backend.',
      id: 'CampusCare menghadirkan frontend React 19 + Tailwind CSS lengkap dengan pemindai kamera jsQR, asisten chat AI Gemini, dasbor Admin & Ruangan, dan ekspor laporan PDF di atas backend Laravel 12.',
    },
    tech: ['React', 'Tailwind', 'jsQR', 'Laravel', 'SQLite'],
    highlights: {
      en: [
        'Instant camera QR room lookup with jsQR for rapid issue reporting',
        'Integrated AI chat assistant alongside Admin & Room status dashboards',
        'PDF export flows and automated SLA priority indicators',
      ],
      id: [
        'Pemindaian QR ruangan langsung dengan jsQR untuk pelaporan cepat',
        'Asisten chat AI terintegrasi bersama dasbor status Admin dan Ruangan',
        'Alur ekspor PDF dan indikator prioritas SLA otomatis',
      ],
    },
    challenge: {
      en: 'Designing a frictionless mobile-first QR scanner and multi-role dashboard hierarchy without visual overload.',
      id: 'Merancang pemindai QR mobile-first yang cepat dan dasbor multi-peran tanpa kepadatan visual.',
    },
    learning: {
      en: 'Camera-driven QR UI states, AI assistant streaming UX, and client-side PDF workflows.',
      id: 'State UI kamera QR, UX asisten AI, dan alur ekspor PDF di sisi klien.',
    },
    runLocal: 'git clone https://github.com/galxtria/CampusCare.git',
    tags: { en: ['Frontend', 'Campus'], id: ['Frontend', 'Kampus'] },
    category: { en: 'Real Project', id: 'Proyek Nyata' },
    role: 'Frontend Developer',
    github: 'https://github.com/galxtria/CampusCare',
    year: '2026',
    shot: '/shots/campuscare-cover.jpg',
    liveCover: 'campuscare',
    frame: 'browser',
  },
  {
    slug: 'moneytrackerv2',
    title: 'MoneyTrackerV2 - Smart Budget Planner',
    short: 'MoneyTrackerV2',
    tagline: 'Offline-first budgeting with daily safe-spend clarity',
    info: 'Web App',
    desc: {
      en: 'Smart budget planner with daily safe-spend limits and automatic insights.',
      id: 'Perencana anggaran cerdas dengan batas belanja harian dan wawasan otomatis.',
    },
    fullDesc: {
      en: 'MoneyTrackerV2 is a budget planner that works fully offline, built with React, TypeScript, and Tailwind. Monthly budget tracking with a daily safe-spend allowance, expense logging stored locally via Dexie.js (IndexedDB), charts with Recharts, and installable PWA support.',
      id: 'MoneyTrackerV2 adalah perencana anggaran yang bekerja sepenuhnya offline, dibangun dengan React, TypeScript, dan Tailwind. Dilengkapi pelacakan anggaran bulanan beserta batas belanja harian, pencatatan pengeluaran yang tersimpan lokal melalui Dexie.js (IndexedDB), grafik dengan Recharts, serta dukungan PWA yang dapat diinstal.',
    },
    tech: ['React', 'TypeScript', 'Tailwind', 'Dexie.js', 'Recharts'],
    highlights: {
      en: [
        'Offline-first budgeting with Dexie.js (IndexedDB) persistence',
        'Daily safe-spend allowance derived from monthly budget',
        'Recharts insights plus installable PWA support',
      ],
      id: [
        'Anggaran offline-first dengan penyimpanan Dexie.js (IndexedDB)',
        'Batas belanja harian otomatis dari anggaran bulanan',
        'Wawasan Recharts plus dukungan PWA yang bisa diinstal',
      ],
    },
    challenge: {
      en: 'Modeling safe-spend edge cases (early-month overspend, empty days) with no backend to reconcile.',
      id: 'Memodelkan kasus tepi batas belanja (boros di awal bulan, hari kosong) tanpa backend pembanding.',
    },
    learning: {
      en: 'Local-first state design, IndexedDB schema versioning, and PWA caching.',
      id: 'Desain state local-first, versioning skema IndexedDB, dan caching PWA.',
    },
    runLocal: 'git clone https://github.com/galxtria/MoneyTrackerV2.git; npm i; npm run dev',
    stackLinks: {
      'Dexie.js': 'https://dexie.org',
      Recharts: 'https://recharts.org',
    },
    tags: { en: ['Web App', 'Personal'], id: ['Aplikasi Web', 'Personal'] },
    category: { en: 'Real Project', id: 'Proyek Nyata' },
    role: 'Frontend Developer',
    github: 'https://github.com/galxtria/MoneyTrackerV2.git',
    demo: 'https://moneytrackerv2-woad.vercel.app',
    year: '2026',
    shot: '/shots/moneytrackerv2_new.png',
    frame: 'phone',
  },
  {
    slug: 'kosthub-web',
    title: 'KostHub Web - Property Platform',
    short: 'KostHub Web',
    tagline: 'Interactive React property discovery, Leaflet maps, and booking interface',
    info: 'Frontend · Maps',
    desc: {
      en: 'Boarding house web platform featuring interactive Leaflet maps, Zustand state management, and admin/user booking interfaces.',
      id: 'Platform web kos dengan peta interaktif Leaflet, manajemen state Zustand, dan antarmuka pemesanan admin maupun pengguna.',
    },
    fullDesc: {
      en: 'KostHub Web centers on a fast React and Vite frontend powered by React Router, Zustand, Tailwind CSS, Leaflet maps, and QR code flows, paired cleanly with a Laravel 12 API. Includes a property management dashboard and a responsive user discovery portal.',
      id: 'KostHub Web berfokus pada frontend React dan Vite cepat berbasis React Router, Zustand, Tailwind CSS, peta Leaflet, dan alur QR yang terhubung rapi ke API Laravel 12.',
    },
    tech: ['React', 'Tailwind', 'Zustand', 'Leaflet', 'Laravel'],
    highlights: {
      en: [
        'Interactive Leaflet map discovery paired with reactive Zustand state',
        'Admin dashboard for listings and orders plus QR-ready booking UI',
        'Structured REST integration with Laravel 12 & Sanctum auth',
      ],
      id: [
        'Eksplorasi peta interaktif Leaflet dengan state reaktif Zustand',
        'Dasbor admin properti dan pesanan serta UI pemesanan berbasis QR',
        'Integrasi REST terstruktur dengan Laravel 12 dan Sanctum auth',
      ],
    },
    challenge: {
      en: 'Keeping map filters, booking drawer states, and multi-role routes responsive across viewports.',
      id: 'Menjaga filter peta, state pemesanan, dan rute multi-peran tetap responsif di berbagai layar.',
    },
    learning: {
      en: 'Map-first UI ergonomics, modular Zustand stores, and API client state sync.',
      id: 'Ergonomi UI berbasis peta, store Zustand modular, dan sinkronisasi state klien API.',
    },
    runLocal: 'git clone https://github.com/galxtria/KostHub_Web.git; composer install; npm i; npm run dev',
    stackLinks: {
      Laravel: 'https://laravel.com',
      Leaflet: 'https://leafletjs.com',
      Zustand: 'https://zustand.docs.pmnd.rs',
    },
    tags: { en: ['Frontend', 'KostHub'], id: ['Frontend', 'KostHub'] },
    category: { en: 'Real Project', id: 'Proyek Nyata' },
    role: 'Frontend Developer',
    github: 'https://github.com/galxtria/KostHub_Web.git',
    year: '2026',
    shot: '/shots/kosthub-web.jpg',
    frame: 'browser',
  },
  {
    slug: 'my-music',
    title: 'My Music - Automated Music Player',
    short: 'My Music',
    tagline: 'Automated music library indexing and seamless playback',
    info: 'Web App',
    desc: {
      en: 'Automated music player with intelligent playlist organization and seamless audio playback.',
      id: 'Pemutar musik otomatis dengan pengelolaan playlist cerdas dan pemutaran yang mulus.',
    },
    fullDesc: {
      en: 'My Music is a Laravel 12 and React music library app with Bootstrap and Tailwind styling, React Router navigation, and SQLite storage. The backend handles library indexing, metadata parsing, and preference storage with a Vite build setup.',
      id: 'My Music adalah aplikasi pustaka musik Laravel 12 dan React dengan gaya Bootstrap dan Tailwind, navigasi React Router, serta penyimpanan SQLite. Backend-nya menangani pengindeksan pustaka, penguraian metadata, dan penyimpanan preferensi, dibangun dengan konfigurasi Vite.',
    },
    tech: ['Laravel', 'React', 'Bootstrap', 'Tailwind', 'SQLite'],
    highlights: {
      en: [
        'Laravel 12 library indexing with metadata parsing',
        'React Router library UI with Bootstrap + Tailwind styling',
        'SQLite-backed preferences with Vite build setup',
      ],
      id: [
        'Pengindeksan pustaka Laravel 12 dengan penguraian metadata',
        'UI pustaka React Router dengan gaya Bootstrap + Tailwind',
        'Preferensi berbasis SQLite dengan setup build Vite',
      ],
    },
    challenge: {
      en: 'Indexing a large local library fast while normalizing inconsistent audio metadata.',
      id: 'Mengindeks pustaka lokal besar dengan cepat sambil menormalkan metadata audio yang tidak konsisten.',
    },
    learning: {
      en: 'Background indexing, preference persistence, and build tuning.',
      id: 'Pengindeksan latar, penyimpanan preferensi, dan tuning build.',
    },
    runLocal: 'git clone https://github.com/galxtria/MyMusic.git; composer install; npm i; npm run dev',
    stackLinks: {
      Laravel: 'https://laravel.com',
    },
    tags: { en: ['Web App', 'Audio'], id: ['Web App', 'Audio'] },
    category: { en: 'Real Project', id: 'Proyek Nyata' },
    role: 'Frontend Developer',
    github: 'https://github.com/galxtria/MyMusic.git',
    year: '2025',
    shot: '/shots/mymusic.jpg',
    frame: 'browser',
  },
]

export const EDUCATION = [
  {
    id: 'instiki',
    period: '2024 — Present',
    badge: { en: 'Undergraduate', id: 'Mahasiswa' },
    place: 'Institut Bisnis dan Teknologi Indonesia',
    role: { en: 'S1 · Informatics', id: 'S1 · Informatika' },
    desc: {
      en: 'Focused on frontend development, multi-platform apps, and AI integration.',
      id: 'Berfokus pada pengembangan frontend, aplikasi lintas platform, dan integrasi AI.',
    },
  },
  {
    id: 'smkn1',
    period: '2021 — 2024',
    badge: null,
    place: 'SMK Negeri 1 Denpasar',
    role: 'Rekayasa Perangkat Lunak (RPL)',
    desc: {
      en: 'Vocational foundation in software engineering, covering programming fundamentals and web basics.',
      id: 'Dasar rekayasa perangkat lunak dari SMK, meliputi fundamental pemrograman dan web.',
    },
  },
]

export const WORK_EXPERIENCE = [
  {
    id: 'arcom',
    period: 'Okt 2026 — Present',
    badge: { en: 'Internship', id: 'Magang' },
    place: 'PT Teknologi Arcom Mediaksa',
    role: 'Frontend Developer',
    desc: {
      en: 'Building and maintaining responsive frontend interfaces, collaborating with the team to ship clean and usable web experiences.',
      id: 'Membangun dan memelihara antarmuka frontend yang responsif, berkolaborasi dengan tim untuk menghadirkan pengalaman web yang bersih dan mudah digunakan.',
    },
  },
  {
    id: 'benlaris',
    period: 'Des 2022 – Feb 2023 • Jun 2023 – Sep 2023',
    badge: { en: 'Internship', id: 'Magang' },
    place: 'PT Benlaris Sahabat Dewata',
    role: { en: 'Web & Graphic Design Intern', id: 'Magang Web & Desain Grafis' },
    desc: {
      en: "Supported the company's web presence and visual design, covering responsive web pages and graphic design assets.",
      id: 'Mendukung website dan desain visual perusahaan, mulai dari halaman web responsif hingga aset grafis.',
    },
  },
]

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/galxtria' },
  { label: 'Instagram', href: 'https://www.instagram.com/galxtria/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/praditautama25' },
  { label: 'Email', href: 'mailto:utamapradita5@gmail.com' },
]

export const SKILLS = [
  {
    group: { en: 'Frontend Core', id: 'Inti Frontend' },
    items: [
      { name: 'React', icon: 'react', core: true },
      { name: 'TypeScript', icon: 'ts', core: true },
      { name: 'Three.js', icon: 'three', core: true },
      { name: 'Tailwind CSS', icon: 'tailwind', core: true },
      { name: 'Vite', icon: 'vite', core: true },
      { name: 'Zustand', icon: null, core: true },
      { name: 'JavaScript', icon: 'js', core: false },
      { name: 'Bootstrap', icon: 'bootstrap', core: false },
      { name: 'Sass', icon: 'sass', core: false },
    ],
  },
  {
    group: { en: 'UI Libraries & Data', id: 'Pustaka UI & Data' },
    items: [
      { name: 'Lenis', icon: null, core: false },
      { name: 'Recharts', icon: null, core: true },
      { name: 'Leaflet', icon: null, core: false },
      { name: 'Dexie.js', icon: null, core: false },
      { name: 'IndexedDB', icon: null, core: false },
      { name: 'PWA', icon: null, core: false },
    ],
  },
  {
    group: { en: 'Supporting Ecosystem', id: 'Ekosistem Pendukung' },
    subs: [
      {
        label: { en: 'API Integration', id: 'Integrasi API' },
        items: [
          { name: 'Laravel', icon: 'laravel', core: false },
          { name: 'REST API', icon: null, core: false },
          { name: 'Sanctum Auth', icon: null, core: false },
          { name: 'SQLite', icon: 'sqlite', core: false },
        ],
      },
      {
        label: { en: 'Design & Tooling', id: 'Desain & Perkakas' },
        items: [
          { name: 'Git & GitHub', icon: 'git', core: false },
          { name: 'Vercel', icon: 'vercel', core: false },
          { name: 'Figma', icon: 'figma', core: false },
          { name: 'VS Code', icon: 'vscode', core: false },
        ],
      },
    ],
  },
]
