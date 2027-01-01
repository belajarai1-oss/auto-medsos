# 10 · Paket Pasang Manual (hanya bisa dilakukan pemilik)

Dua hal ini tidak bisa saya kerjakan dari sini: aplikasi Instagram di HP, dan tab Postingan YouTube yang tidak tampil di browser bawaan.

## A. Instagram `@dari.mejaguru` (Edit profil, 3 menit)
1. **Foto:** pilih `02-mesin-video-pak-arif/out/foto-profil-hijau.png` (kirim ke HP lewat WhatsApp/Drive).
2. **Bio** (salin):
```
Cerita animasi guru baru di Kelas 3B 👓
Komedi sekolah, tingkah murid, trik ngajar
Isi 16 bangku kosong lewat komen, jadi teman semeja 👇
```
3. **Link:** `https://dari-mejaguru.pages.dev/` dan `https://www.youtube.com/@dari.mejaguru`. Hapus `mejaguru.pages.dev`.
4. **Sorotan (opsional):** `Kenalan 3B`, `Misi 16 Murid`, `Alat Gratis`.
5. **Story pertama besok** (stiker Polling): "Murid #5 paling seru?" dengan pilihan `Pinjam penghapus` / `Ketua kelas galak`. Stiker Pertanyaan: "Kelakuan murid paling absurd?".

## B. Polling Komunitas YouTube (Chrome desktop atau aplikasi YouTube HP)
Buat, Buat postingan, Polling teks.

Pertanyaan:
```
Di Kelas 3B masih ada 16 murid yang belum punya sifat! Murid #5 paling seru punya kebiasaan apa? 👓
```
Pilihan: `Hobi pinjam penghapus tapi lupa balik` / `Ketua kelas paling tegas sedunia` / `Tukang ngemil diam-diam di bangku belakang` / `Punya ide lebih kocak! (Tulis di komen 👇)`

## C. Besok pagi (2 Jan, sekitar 08:00 WIB)
Telegram akan mengirim storyboard Video 25 (J01). Tekan "Setuju & Mulai Render", tunggu pratinjau video, lalu "Setuju Upload (17:00)". Periksa pratinjau: hook banner tampil di area tengah atas, chip `SERIAL KELAS 3B` muncul, tidak ada kata "Pak Arif".

Jika Telegram tidak mengirim apa pun sampai pukul 09:00, jalankan manual di GitHub: Actions, "01 - Storyboard Harian", Run workflow, isi `jenis = short`, `target = 25`.
