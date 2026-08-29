# BOT WHATSAPP PENGADUAN & ASPIRASI
## YONIF TP 953 / HARIMAU RAWA

Bot ini dibuat menggunakan Node.js dan Baileys.

### Fitur
- Menu otomatis saat pengguna mengetik MENU / START / HALO.
- 3 pilihan layanan:
  1. Keadaan Darurat
  2. Pengawasan Anggota
  3. Sinergi dan Aspirasi
- Menerima laporan teks.
- Menerima foto/video/dokumen sebagai bukti pendukung.
- Perintah MENU untuk kembali ke menu utama.
- Login WhatsApp menggunakan QR code.

### Persyaratan
- Node.js 20 atau lebih baru disarankan.
- WhatsApp pada HP yang akan digunakan untuk menautkan perangkat.

### Cara menjalankan

1. Extract ZIP ini.
2. Buka Terminal / CMD pada folder bot.
3. Jalankan:

   npm install

4. Jalankan bot:

   npm start

5. QR Code akan muncul di Terminal.
6. Buka WhatsApp > Perangkat tertaut > Tautkan perangkat.
7. Scan QR Code.
8. Jika berhasil, terminal akan menampilkan:

   Bot aktif.

### Catatan
Folder `auth_info` akan dibuat otomatis untuk menyimpan sesi login.
Jangan membagikan folder `auth_info` kepada orang lain.

### Alur pengguna

Pengguna:
MENU

Bot:
Menampilkan menu layanan.

Pengguna:
1

Bot:
Menampilkan formulir/panduan Keadaan Darurat.

Pengguna:
Mengirim isi laporan.

Bot:
Mengonfirmasi bahwa laporan diterima.

Pengguna:
Mengirim foto/video jika ada.

Bot:
Mengonfirmasi bukti pendukung diterima.

### Pengembangan berikutnya
Bot ini masih menyimpan sesi secara lokal. Untuk penggunaan operasional yang lebih lengkap, dapat ditambahkan:
- Penyimpanan laporan ke database.
- Nomor admin/penerima laporan.
- Notifikasi otomatis ke admin.
- Nomor tiket laporan.
- Rekap laporan.
- Menu admin.
- Penyimpanan foto/video.
- Timestamp dan identitas pengirim.
