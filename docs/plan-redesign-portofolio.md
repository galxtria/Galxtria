# Plan redesign portofolio monokrom

Portofolio akan diarahkan menjadi pengalaman monokrom yang lebih sinematik, dengan transisi antar section, animasi berbasis scroll, dan WebGL yang dipakai secara terukur. Fondasi React, Tailwind, Framer Motion, hook scroll, tema terang/gelap, dan komponen section yang sudah ada tetap menjadi titik awal.

## In scope

- Menetapkan bahasa visual monokrom yang konsisten untuk layout, tipografi, kontras, tekstur, dan state hover.
- Mendesain ulang perjalanan halaman dari hero hingga contact agar perpindahan section terasa terarah.
- Menambahkan sistem animasi scroll yang konsisten untuk reveal, parallax, pinning, dan progress navigasi.
- Menentukan satu atau beberapa titik WebGL yang mendukung identitas portofolio tanpa mengambil alih konten.
- Menetapkan fallback untuk perangkat lambat, reduced motion, dan layar kecil.
- Menentukan cara verifikasi kualitas visual, performa, dan aksesibilitas.

## Temuan awal

- Proyek sudah menggunakan React, Tailwind CSS, Framer Motion, dan hook scroll.
- Aplikasi memiliki Hero, Work, Skills, Experience, Contact, splash screen, section dots, dan BackToTop.
- CSS sudah memiliki sistem reveal, outline text, latar monokrom berbasis gradient, dan transisi tema.
- WebGL belum terlihat sebagai dependency utama, sehingga integrasi perlu dipilih dengan mempertimbangkan ukuran bundle dan fallback.

## Usulan arah desain

- Gunakan satu alur vertikal sinematik dengan ritme yang jelas. Setiap section memiliki motif animasi berbeda, tetapi tetap memakai easing, durasi, dan kontras yang konsisten.
- Jadikan hero sebagai anchor visual dengan objek atau tekstur WebGL monokrom yang merespons pointer secara halus.
- Gunakan perubahan skala, clipping, parallax, dan perpindahan tipografi untuk transisi section. Hindari animasi berlebihan pada semua elemen secara bersamaan.
- Pertahankan konten sebagai lapisan paling mudah dibaca. Efek visual berada di belakang atau di tepi komposisi.
- Sediakan reduced-motion mode yang mengganti pinning, parallax, dan efek WebGL dengan transisi opacity atau transform sederhana.

## Open questions

- Pengalaman utama berupa satu perjalanan sinematik panjang dengan section yang saling terhubung.
- WebGL dipusatkan di Hero dan berkembang mengikuti progress scroll. Gaya portrait partikel 3D dipilih abstrak dan eksperimental, dengan identitas wajah tetap terbaca.
- Struktur section boleh dirombak agar alurnya lebih sinematik. Hero perlu dirancang ulang dari komposisi figur sentral saat ini menjadi pengalaman pembuka yang lebih kuat.
- Prioritas utama adalah kesan visual dan pengalaman imersif.
- Desktop menjadi pengalaman utama. Mobile memakai kualitas WebGL dan jumlah partikel yang lebih ringan.
