# WarungKu — Katalog & Pesanan Warung dalam 10 Menit

AWS Amplify Your Ideas — kategori **Commercial potential**.
Batas lomba: 16 Jan 2027, 15:59 WIB. Status: **aplikasi inti jalan (lokal/demo)** — belum daftar, belum kirim.

> Bu Ratna foto barang sekali, pelanggan pesan sendiri lewat tautan, dan tidak ada pesanan yang hilang lagi.

## Masalah
Pesanan warung kecil hilang di chat WhatsApp: 2–3 pesanan/hari ≈ **Rp1,5–3 juta/bulan**, plus 1–2 jam/hari menjawab harga berulang.

## Fitur inti (semua jalan, teruji)
1. **Buat katalog dari HP** — foto (dari HP), nama, harga, stok, batas stok menipis; validasi input.
2. **Tautan katalog untuk WhatsApp** — bagikan via `wa.me`, salin tautan; pelanggan buka tanpa login (`?demo=1`).
3. **Pesan sebagai satu pesanan rapi** — keranjang → satu pesan WhatsApp terstruktur (barang, jumlah, total, nama, no. pesanan) via `wa.me/<nomor>?text=...`.
4. **Dasbor pesanan pemilik** — status Baru → Disiapkan → Selesai; stok berkurang otomatis **sekali** saat pesanan dikonfirmasi (Baru → Disiapkan); tombol "Balas via WhatsApp".
5. **Peringatan stok menipis** — barang di bawah batas tampil mencolok di katalog & dasbor.
6. **Bantu tulis deskripsi** — tombol draf deskripsi (demo lokal deterministik; di produksi memakai Amazon Bedrock — AI hanya menulis teks, tidak memutuskan harga/stok).

## Cara menjalankan (lokal, tanpa AWS)
```bash
cd warungku
python3 -m http.server 8000
# buka http://localhost:8000/?demo=1
```
Akun demo pemilik: `demo@warungku.id` / `demo1234`.
Data demo: 16 item realistis rupiah dalam 3 kategori — Kelontong (gula, minyak, telur, beras, kopi sachet, mie), Makanan (nasi ayam goreng, nasi ikan lele, nasi ikan nila, nasi ayam bakar, sayur lodeh, sambal terasi), Minuman (kopi tubruk, es teh, es jeruk, teh hangat); 2 di antaranya stok menipis. Setiap item punya foto produk (folder `images/`). Data tersimpan di `localStorage` perangkat.

## Tes
```bash
node tests/run-tests.js   # 9 tes, semua harus PASS
```
Tes mencakup: validasi produk, total pesanan, tolak stok berlebih, format pesan WhatsApp, stok berkurang tepat sekali, draf deskripsi, data demo.

## Arsitektur AWS Amplify (target deploy)
| Layanan | Dipakai untuk |
|---|---|
| Amplify Hosting | Hosting aplikasi web (deploy otomatis dari GitHub) |
| Amplify Auth (Cognito) | Login pemilik warung; pelanggan tanpa login |
| Amplify Data (DynamoDB) | Katalog, stok, pesanan |
| Amplify Storage (S3) | Foto barang |
| Amazon Bedrock | Bantu tulis deskripsi barang (opsional, saat tombol ditekan) |

Struktur `amplify/` di repo ini berisi definisi backend Amplify Gen 2 (Auth + Data) sebagai titik awal deploy; `src/core.js` adalah logika bisnis yang sama dipakai UI dan tes. Penyimpanan lokal di build ini adalah pengganti sementara DynamoDB agar aplikasi bisa diuji tanpa akun AWS — skema datanya sama dengan yang di `amplify/data/resource.ts`.

## Alur demo (untuk video, < 3 menit)
1. Buka katalog demo → pilih gula, minyak, telur.
2. "Pesan via WhatsApp" → pesan rapi terkirim.
3. Dasbor pemilik → pesanan masuk → "Disiapkan" → stok berkurang.
4. Peringatan stok menipis + tombol tulis deskripsi.

## Batasan jujur
- Belum ter-deploy di AWS Amplify (butuh akun AWS + Amplify skill; deploy menyusul).
- Penyimpanan masih lokal (localStorage), bukan DynamoDB — belum multi-perangkat.
- Nomor WhatsApp warung masih contoh (`6281234567890`).
- Foto barang demo adalah foto produk AI realistis (bukan foto warung sungguhan) — diganti foto asli warung saat deploy.

## Lisensi
MIT — lihat `LICENSE`.
