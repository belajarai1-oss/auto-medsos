# Prompt Aset Meja Guru (untuk Gemini atau generator gambar lain)

Tujuan: membuat semua gambar tokoh dan latar SEKALI, lalu dipakai ulang di setiap episode.
Simpan dengan nama file persis seperti di bawah, karena skill style-mejaguru mencari nama itu.

Cara menjaga tokoh tetap sama:
1. Lampirkan gambar acuan (folder `tokoh/` atau `acuan/` di paket ini).
2. Tambahkan kalimat: "Keep the character exactly the same as the reference image: same face, glasses, clothes and colors."
3. Setelah jadi, hapus latarnya (remove background) supaya PNG transparan.

## Gaya dasar (tempel di awal setiap prompt)

```
Flat 2D vector cartoon illustration, simple rounded shapes, soft flat shading, no gradients, clean thin dark outlines, warm Indonesian elementary school setting. Palette: deep chalkboard green #1F4E45, muted teal #2F6B5F, cream #FBF5E9, pencil yellow #F2B33D, wood brown #8A5A3B. No text, no logos, no watermark.
```

## 1. Tokoh (latar polos krem, seluruh badan, menghadap depan, lalu hapus latar)

Pola: `[GAYA DASAR] Full body character on plain cream background, front view, standing. [DESKRIPSI TOKOH]. Expression: [EKSPRESI].`

| Nama file | Deskripsi tokoh | Ekspresi |
| --- | --- | --- |
| arif_netral.png | Indonesian man around 30, short neat black hair, round black glasses, muted teal button-up shirt with sleeves rolled up, brown trousers, black shoes, holding a yellow pencil | calm small smile |
| arif_senang.png | (sama) | happy wide smile |
| arif_bingung.png | (sama) | confused, one eyebrow raised, wavy mouth, scratching head |
| arif_capek.png | (sama) | tired, half-closed eyes, flat mouth, small sweat drop |
| arif_ide.png | (sama) | excited, eyes wide, open smile, finger raised |
| laras_netral.png | Indonesian woman around 28, dark green hijab, cream long cardigan over green top, brown long skirt, round black glasses, holding a yellow pencil | calm warm smile |
| laras_senyum.png | (sama) | bright friendly smile |
| laras_bertanya.png | (sama) | curious, one eyebrow raised, small open mouth, hand on chin |
| hadi_netral.png | Indonesian man in his late 50s, black peci cap, brown batik shirt, grey mustache, holding a cup of tea | friendly but confused |
| dimas.png | Indonesian boy age 8, spiky black hair, white school shirt, red shorts, one sock falling down | energetic, mid-run |
| nara.png | Indonesian girl age 8, two pigtails, white school shirt, red skirt, hugging a book | shy, looking down |
| bima.png | Indonesian boy age 8, small round glasses, oversized backpack, white school shirt, red shorts | eager, raising hand |
| sasa.png | Indonesian girl age 8, short hair with yellow headband, white school shirt, red skirt | bored, yawning |
| kepsek.png | Indonesian man in his 50s, dark suit jacket over batik shirt | serious but fair |
| ibu_dimas.png | Indonesian mother around 35, simple hijab, long dress, carrying a handbag | worried |

Catatan: `arif_*` dan `laras_*` di folder `tokoh/` sudah bisa langsung dipakai. Bila ingin versi lebih detail dari Gemini, lampirkan file itu sebagai acuan.

## 2. Latar (tanpa orang, 9:16, sepertiga atas agak kosong untuk teks)

Denah tetap Kelas 3B (lihat `acuan/acuan-kelas-3b.png`): papan tulis hijau di tengah depan dengan jam di atasnya, papan aturan gabus di kanan papan tulis, meja guru di depan kiri, tiga jendela besar di dinding kiri menghadap lapangan, pintu kayu di depan kanan, kipas di tengah langit-langit, pojok baca di belakang kanan, gantungan tas di dinding belakang, 20 meja kayu kecil.

Pola: `[GAYA DASAR] Empty Indonesian elementary classroom, [SUDUT]. Cream walls, light wooden floor. [DENAH TETAP]. [KONDISI MODUL]. Vertical 9:16, empty top third. No people.`

Sudut kamera:
- A: `seen from the back of the room looking at the front wall; chalkboard centered, windows on the LEFT, door on the RIGHT`
- B: `seen from the front of the room at the teacher's eye level looking toward the students' desks; windows on the RIGHT, reading corner at the back left`
- C: `close view of the teacher desk at desk height, chalkboard edge visible behind`
- D: `close view of the reading corner at the back right of the classroom`

Kondisi per modul:

| Nama file | Kondisi |
| --- | --- |
| latar_A_m1.png, latar_B_m1.png | desks in 4 stiff rows of 5, empty cork rules board with only pins, dusty empty bookshelf, messy teacher desk with paper piles |
| latar_A_m2.png, latar_B_m2.png | rules board filled with kids' handwritten paper strips, desks grouped in clusters of four |
| latar_A_m3.png, latar_B_m3.png | as module 2, plus a star chart on the right wall |
| latar_A_m4.png, latar_B_m4.png, latar_D.png | as module 3, plus a cozy reading corner with books and floor cushions |
| latar_A_m6.png, latar_B_m6.png, latar_C.png | as module 4, teacher desk neat with labeled folders |
| latar_kantor.png | small teachers' room: young teacher's desk in the corner, a neat desk next to it, an old teacher's desk with paper piles, an old printer, window with afternoon light |

Buat latar modul berikutnya dari latar modul sebelumnya (lampirkan sebagai acuan), jangan dari nol, supaya ruangannya tetap sama.
