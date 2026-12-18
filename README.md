RUANGKITA - WEBSITE SIMULASI PEMINJAMAN RUANG KELAS

CARA MENJALANKAN
1. Ekstrak ZIP ke satu folder.
2. Buka folder RuangKita_Final di Visual Studio Code.
3. Pastikan koneksi internet tersedia untuk memuat jQuery CDN.
4. Klik kanan index.html lalu pilih Open with Live Server.
5. Jangan membuka index.html langsung dengan double-click karena AJAX JSON membutuhkan server lokal.

STRUKTUR
- index.html: halaman website
- css/style.css: desain responsif
- js/script.js: interaksi, validasi, jQuery, localStorage
- data/ruangan.json: data ruangan yang dimuat dengan AJAX
- assets/denah-ruangan.pdf: denah asli enam lantai

CATATAN DATA
Nomor ruangan ditata menurut kode A/B/C dan lantai yang terbaca pada denah. Untuk lantai 3-6, nama jurusan ditampilkan pada legenda per lantai, bukan dipaksakan pada tiap nomor, karena warna pembagian prodi di denah tidak cukup jelas untuk pemetaan per ruang. Lantai 5 tidak menampilkan blok B yang dapat dipastikan. Selalu cocokkan nomor dan posisi pada PDF asli sebelum mengirim pengajuan. Data jadwal merupakan contoh simulasi.