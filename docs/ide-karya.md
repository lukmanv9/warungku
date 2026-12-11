# Ide Karya — AWS Amplify Your Ideas

**Tanggal:** 11 Desember 2026
**Status:** Ide saja — TIDAK daftar, TIDAK kirim apa pun.
**Dasar:** `winner-research.md` (riset pemenang Amplify Your Ideas + lomba AWS/Devpost sebelumnya).
**Batas lomba:** 15 Jan 2027, 23:59 PST = **16 Jan 2027, 15:59 WIB**.
**Hadiah:** $100.000 tunai total — 5 Category Champion $15.000 + 5 Runner-up $5.000, masing-masing + $5.000 kredit AWS.

---

## 1. Ide yang dipilih (SATU saja)

### Nama kerja: **WarungKu — Katalog & Pesanan Warung dalam 10 Menit**

Aplikasi web untuk pemilik warung / toko kecil di Indonesia yang hari ini
menerima pesanan lewat chat WhatsApp yang berantakan: foto barang dikirim
satu-satu, harga ditanya berulang, stok dicatat di buku, dan pesanan
sering hilang di tengah chat.

WarungKu memberi pemilik warung sebuah **katalog online yang bisa dibuat
sendiri dalam 10 menit** (foto dari HP, nama, harga, stok), tautan katalog
yang bisa dibagikan ke WhatsApp, pelanggan memilih barang dan mengirim
pesanan sebagai satu pesan WhatsApp yang rapi, dan pemilik melihat semua
pesanan + stok di satu dasbor sederhana — tanpa instal aplikasi, tanpa
biaya bulanan, semua dalam Bahasa Indonesia.

### Kenapa ide ini (bukan yang lain)

- **Dekat pengalaman nyata Lukman.** Ini kelanjutan langsung dari produk
  yang sudah dibangun dan teruji: bot Telegram katalog + pesanan UMKM
  (45/45 tes, paket Rp299rb–Rp999rb, demo bot kuis @kuiskata_lukman_bot
  sudah hidup). Masalahnya sama, medianya berbeda: pelanggan warung
  di Indonesia hidup di WhatsApp, bukan Telegram — jadi versi web +
  WhatsApp ini menutup celah yang sudah terbukti ada.
- **Penggunanya spesifik, bukan "semua orang".** Satu profesi, satu alur
  kerja yang menyakitkan, diselesaikan end-to-end — pola pemenang
  Prescripify (30 Days of Amplify 2024) dan AegisAgent.
- **Bukan tempelan.** Ide ini lahir dari pekerjaan UMKM yang sudah ada,
  lalu dicocokkan ke kategori — bukan ide dibuat dulu lalu dipaksakan
  ke lomba (kesalahan #5 di riset).
- **Bisa didemo dalam 30 detik.** Buka katalog → pilih barang → kirim
  pesanan → pesanan muncul di dasbor. Pola pemenang Longtail (Build,
  Ship, Shape): tugas konkret yang langsung terasa.

---

## 2. Pengguna bernama & masalah mahal

### Pengguna: Bu Ratna (persona — pemilik warung kelontong)

> Bu Ratna, 48 tahun, pemilik warung kelontong di kampung. Pelanggannya
> tetangga dan pekerja sekitar. HP-nya Android murah, ia bisa WhatsApp
> dan foto, tapi tidak paham aplikasi kasir, tidak punya laptop, dan
> tidak mau bayar langganan bulanan.

*(Persona ini mewakili warung/toko kecil yang dikenal Lukman dan menjadi
target penawaran jasa bot UMKM — bukan klaim pelanggan nyata yang sudah
memakai aplikasi ini. Sebelum membangun, validasi dengan 1–2 pemilik
warung sungguhan dan kutip kata-kata mereka di artikel.)*

### Hari ini tanpa WarungKu (alur yang menyakitkan)

1. Pelanggan chat: "Bu, ada gula 1 kg? Berapa? Ada minyak?"
2. Bu Ratna membalas satu-satu, sambil melayani pembeli di warung.
3. Pelanggan lain chat hal yang sama — jawaban yang sama diketik ulang.
4. Pesanan dicatat di buku / diingat; kalau HP ramai, pesanan tenggelam.
5. Stok habis ketahuan saat pelanggan sudah datang / sudah transfer.

### Biaya masalahnya (kenapa "mahal")

- **Pesanan hilang = uang hilang.** 2–3 pesanan kecil/hari yang tenggelam
  di chat ≈ Rp50.000–Rp100.000/hari, atau **Rp1,5–3 juta/bulan** untuk
  warung kecil — besar untuk pemilik warung.
- **Waktu terbuang.** Menjawab pertanyaan harga/stok yang sama berulang
  kali ≈ 1–2 jam/hari yang seharusnya untuk melayani pembeli di toko.
- **Pelanggan pindah.** Kalau balasan lambat, pelanggan beli ke warung
  lain / minimarket — dan tidak kembali.

### Janji produk (satu kalimat)

> "Bu Ratna foto barang sekali, pelanggan pesan sendiri lewat tautan,
> dan tidak ada pesanan yang hilang lagi."

---

## 3. Kategori lomba

**Commercial potential** — aplikasi dengan model bisnis yang jelas.

Alasan: masalahnya langsung soal uang (pesanan hilang, waktu terbuang),
penggunanya pelaku usaha kecil, dan model bisnisnya bisa dijelaskan ke
juri (gratis untuk warung kecil, fitur lanjutan berbayar nanti — tapi
untuk lomba, semua fitur inti gratis). Kategori daily life enhancement
adalah cadangan, tapi commercial potential lebih tajam karena dampaknya
diukur dalam rupiah, bukan sekadar "lebih mudah".

Tag kategori di Builder Center: **Commercial potential** (satu tag saja).

---

## 4. Arsitektur AWS Amplify

### Diagram (teks — digambar sebagai diagram di README nanti)

```
Pelanggan (HP, browser)
   │  buka tautan katalog (tanpa login)
   ▼
AWS Amplify Hosting ── aplikasi web (React + Vite)
   │  Amplify Auth (Cognito) — hanya pemilik warung yang login
   │  Amplify Data (DynamoDB) — katalog, stok, pesanan
   │  Amplify Storage (S3) — foto barang
   ▼
Pemilik warung (dasbor) ── pesanan masuk, stok berkurang otomatis
   │  tombol "Balas via WhatsApp" (tautan wa.me, tanpa server)
   ▼
Amazon Bedrock (opsional, terkontrol) ── "Tulis deskripsi barang"
   (pemilik ketik "gula pasir 1kg", AI menulis deskripsi singkat;
    AI hanya menulis teks, tidak memutuskan harga/stok)
```

### Layanan yang dipakai + alasan arsitektur (bukan sekadar "pakai AWS")

| Layanan | Dipakai untuk | Alasan |
|---|---|---|
| **AWS Amplify Hosting** | Hosting aplikasi web | Syarat lomba (deploy di Amplify, free tier); deploy otomatis dari GitHub; URL publik live selama penjurian. |
| **Amplify Auth (Amazon Cognito)** | Login pemilik warung (email) | Pelanggan tidak perlu login (gesekan nol); hanya pemilik yang butuh akun — pemisahan ini disengaja demi kemudahan pelanggan. |
| **Amplify Data (DynamoDB)** | Katalog, stok, pesanan | Data warung kecil, pola baca-tulis sederhana; on-demand = bayar per pakai, cocok untuk free tier; pesanan tersimpan (tidak hilang di chat) adalah inti produk. |
| **Amplify Storage (S3)** | Foto barang dari HP | Foto adalah katalognya; S3 menyimpan gambar, DynamoDB hanya menyimpan tautannya. |
| **Amazon Bedrock** | Bantu tulis deskripsi barang | Satu fitur AI yang jelas gunanya (pemilik warung sulit menulis deskripsi); AI hanya menulis draf teks, keputusan harga/stok tetap di tangan pemilik — pola AskSafe Home (AI menjelaskan, bukan memutuskan). Dipakai hemat (hanya saat pemilik menekan tombol), supaya biaya tetap di free tier / nyaris nol. |
| **Amplify skill (AWS Agent Toolkit)** | Membangun aplikasi | Syarat wajib lomba — bukti skill terpasang + dipakai (screenshot/log disimpan sejak hari pertama). |

### Yang sengaja TIDAK dipakai

- **Tidak ada server sendiri / EC2.** Semua serverless via Amplify —
  pemilik warung tidak punya tim IT, dan biaya harus $0.
- **Tidak ada pembayaran di aplikasi.** Pembayaran tetap tunai / transfer
  seperti biasa di warung — menambah payment gateway akan menaikkan
  biaya, risiko, dan waktu build tanpa menambah nilai inti (pesanan
  tidak hilang).
- **Tidak ada chatbot AI untuk pelanggan.** Pelanggan cukup memilih
  barang; AI yang menebak pesanan justru berisiko salah pesan.

---

## 5. Fitur inti (sedikit, sampai tuntas)

1. **Buat katalog dari HP** — foto, nama, harga, stok; tersimpan langsung.
2. **Tautan katalog untuk WhatsApp** — satu tautan, dibagikan ke status /
   grup / pelanggan; pelanggan buka tanpa login dan tanpa instal aplikasi.
3. **Pesan sebagai satu pesanan rapi** — pelanggan pilih barang + jumlah,
   tekan "Pesan via WhatsApp", terkirim sebagai satu pesan terstruktur
   (bukan chat berantakan).
4. **Dasbor pesanan pemilik** — semua pesanan masuk tercatat dengan
   status (Baru → Disiapkan → Selesai); stok berkurang otomatis saat
   pesanan dikonfirmasi.
5. **Peringatan stok menipis** — barang di bawah batas tampil mencolok di
   dasbor, supaya Bu Ratna tahu harus kulak sebelum kehabisan.
6. **Bantu tulis deskripsi (Bedrock)** — tombol opsional, satu klik,
   draf deskripsi singkat yang bisa diedit pemilik.

Fitur yang sengaja ditunda (tulis di "What's Next", jangan dibangun):
laporan keuangan, multi-cabang, integrasi payment gateway, aplikasi
Android. Menambahnya sekarang = aplikasi serba-bisa yang dangkal
(kesalahan umum pemenang: kedalaman di satu alur, bukan lebar).

---

## 6. Rencana demo video (< 3 menit, rekaman layar asli)

**Aturan keras (pelajaran Codegeist): video HARUS rekaman layar aplikasi
yang benar-benar berjalan — bukan slide, bukan mockup. Aplikasi muncul
di layar dalam 10 detik pertama.**

| Detik | Isi (rekaman layar asli) | Narasi (Inggris, subtitle Inggris) |
|---|---|---|
| 0–10 | Bu Ratna membuka katalog WarungKu di HP (tampilan pelanggan) — langsung terlihat barang + harga | "Bu Ratna runs a small grocery shop. Every day, orders get lost in WhatsApp chats." |
| 10–40 | Pelanggan memilih gula, minyak, telur → tekan "Pesan via WhatsApp" → pesan rapi terkirim | "Now her customers pick items themselves and send one tidy order." |
| 40–70 | Dasbor pemilik: pesanan masuk, tekan "Disiapkan", stok berkurang otomatis | "Every order lands in one dashboard. Stock updates itself. Nothing gets lost." |
| 70–100 | Peringatan stok menipis + tombol Bedrock menulis deskripsi barang | "She sees low stock before it runs out — and AI helps her write descriptions." |
| 100–150 | Penutup: katalog dibagikan ke WhatsApp, Bu Ratna tersenyum melayani pembeli; teks: built with AWS Amplify | "WarungKu — built with AWS Amplify. One small shop, zero lost orders." |

- **Durasi target: ±2 menit 30 detik** (batas 3 menit, jangan mepet).
- Suara: text-to-speech Inggris boleh; tidak wajib tampil wajah.
- Data demo realistis: nama barang, harga rupiah, dan foto asli (bukan
  "lorem ipsum" / foto stok) — foto barang warung sungguhan.
- **Mode demo / kredensial uji:** tautan katalog demo publik tanpa login
  + akun demo pemilik di submission, supaya juri bisa mencoba sendiri.
- Cek sebelum kirim: tonton dari jendela privat / kondisi logout,
  pastikan video publik (bukan privat) dan URL live bisa dibuka.

---

## 7. Rencana artikel (500+ kata)

Judul kerja: **"WarungKu: How a Small Indonesian Grocery Shop Stopped
Losing Orders — Built with AWS Amplify"**

Struktur wajib (sesuai syarat lomba) — target **700–900 kata**:

1. **Gambaran build** — apa itu WarungKu, untuk siapa, dan alur
   pelanggan → pesanan → dasbor (150 kata).
2. **Kenapa penting & masalah yang diselesaikan** — cerita Bu Ratna,
   angka kerugian pesanan hilang (Rp1,5–3 juta/bulan), waktu terbuang
   menjawab harga berulang (150 kata).
3. **Momen "aha" selama build** — contoh jujur, mis. "ternyata pelanggan
   tidak boleh diminta login — satu langkah login saja membuat mereka
   kembali ke chat; jadi katalog dibuat tanpa login" (100 kata).
4. **Satu tips / sumber komunitas yang membantu** — sebut spesifik
   (mis. dokumentasi Amplify Gen 2 / tutorial komunitas tertentu yang
   benar-benar dipakai) (80 kata).
5. **Apa yang dipelajari & akan dilakukan berbeda** — jujur, mis.
   "saya membangun dasbor dulu sebelum menguji katalog di HP sungguhan
   — seharusnya uji di HP dulu" (100 kata).
6. **Biaya menjalankan aplikasi** — rincian di bagian 8 (100 kata).
7. **Penutup + What's Next** — 2–4 langkah konkret (validasi 2 warung
   sungguhan, laporan mingguan sederhana) (50 kata).

Artikel ditulis dalam Bahasa Inggris (bahasa lomba), dari sudut pengguna
(Bu Ratna), bukan tur fitur dari sudut pembuat.

---

## 8. Estimasi biaya operasional (jujur, untuk artikel + juri)

Target: **$0/bulan di free tier** untuk pemakaian warung kecil.
Angka di bawah adalah estimasi Amplify free tier (2026) — verifikasi
ulang di kalkulator AWS sebelum menulis artikel final.

| Komponen | Pemakaian (warung kecil, ~100 pelanggan/bulan) | Estimasi biaya |
|---|---|---|
| Amplify Hosting | Build + hosting situs statis | $0 (free tier) |
| Cognito (Auth) | 1 pemilik warung login | $0 (di bawah 50.000 MAU gratis) |
| DynamoDB on-demand | ~5.000 baca/tulis/bulan | $0 (25 GB + 200 jt request gratis) |
| S3 (foto barang) | ~200 foto, < 1 GB | $0 (5 GB gratis 12 bulan pertama) |
| Bedrock (deskripsi) | ~50 penulisan deskripsi/bulan | ~$0,01–0,05/bulan (on-demand, per token; hanya saat tombol ditekan) |
| **Total** | | **≈ $0/bulan (di bawah $0,10/bulan)** |

Kejujuran yang ditulis di artikel: biaya naik kalau warung besar
(ribuan foto / ratusan pesanan per hari), tapi untuk warung kecil
target, aplikasi ini praktis gratis — dan itu memang poinnya: pemilik
warung tidak mau langganan bulanan.

---

## 9. Winner-bar checklist (gerbang wajib sebelum kirim)

Jangan kirim sebelum SEMUA kotak di bawah ini dicentang dan diverifikasi
oleh orang kedua (Lukman) — aturan 8 Des 2026.

### Syarat resmi (8 syarat lomba)
- [ ] Bukti Amplify skill terpasang di AWS Agent Toolkit + dipakai membangun (screenshot/log tersimpan)
- [ ] Aplikasi di-deploy di AWS Amplify (free tier)
- [ ] Aplikasi LIVE di URL publik — diuji dari jendela privat / HP lain
- [ ] Repo GitHub publik: kode + README lengkap + diagram arsitektur + LICENSE
- [ ] Video demo < 3 menit, rekaman layar asli, aplikasi muncul < 10 detik, tautan publik (cek saat logout)
- [ ] Artikel 500+ kata, mencakup: gambaran build, masalah, momen "aha", tips/sumber, pelajaran, dan BIAYA operasional
- [ ] Satu tag kategori: Commercial potential
- [ ] Karya orisinal — belum pernah dipublikasikan

### Kualitas (pola pemenang)
- [ ] Satu pengguna spesifik bernama (Bu Ratna) + masalah mahal dengan angka
- [ ] Demo memakai data realistis (barang + harga rupiah + foto asli), bukan lorem ipsum
- [ ] Kredensial uji / mode demo tersedia untuk juri (katalog demo tanpa login + akun demo pemilik)
- [ ] README bisa diikuti orang luar untuk menjalankan repo (diuji satu orang luar)
- [ ] Video + artikel saling melengkapi, keduanya bercerita dari sudut pengguna
- [ ] Repo tidak tipis: kode rapi, fitur inti benar-benar jalan end-to-end
- [ ] Tidak ada klaim tanpa bukti ("AI", "real-time") — batasan ditulis jujur
- [ ] Bukan kirim ulang proyek lama dengan label baru

### Proses
- [ ] Repo dibuat jauh sebelum deadline (bukan menit terakhir)
- [ ] Buffer 3 hari sebelum 16 Jan 2027 15:59 WIB untuk polish video, artikel, README
- [ ] Semua tautan (video, URL live, repo) dicek sekali lagi di hari kirim
- [ ] Lukman menyetujui pengiriman ("Gas") sebelum tombol submit ditekan

---

## 10. Rencana kerja kasar (jika disetujui)

| Minggu | Kerja |
|---|---|
| 11–13 Des 2026 | Validasi: bicara dengan 1–2 pemilik warung sungguhan; kunci alur + nama barang demo |
| 14–20 Des 2026 | Bangun inti: katalog + tautan WhatsApp + pesanan + dasbor (Amplify skill dipakai sejak hari pertama) |
| 21–27 Des 2026 | Stok otomatis + peringatan + Bedrock deskripsi; uji di HP sungguhan |
| 28 Des 2026–3 Jan 2027 | Polish UI, README + diagram arsitektur, akun demo + katalog demo |
| 4–10 Jan 2027 | Rekam video demo (rekaman layar asli) + tulis artikel 700–900 kata |
| 11–13 Jan 2027 | Buffer: uji semua tautan dari jendela privat, winner-bar checklist, kirim |

**Catatan:** rencana ini baru jalan kalau Lukman menyetujui ide ini.
Alternatif yang dipertimbangkan tapi tidak dipilih: pelacak kebiasaan
(daily life — terlalu umum, sudah banyak di pasar) dan alat belajar
kosakata (sudah ada sebagai APK Kosakata Inggris — kirim ulang karya
lama = red flag juri).
