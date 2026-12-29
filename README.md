# AbrarCampusSpace
Sistem Reservasi Ruangan Kampus

## 1. Tentang Aplikasi
Aplikasi untuk memesan ruangan kampus, baik untuk kegiatan akademik
maupun nonakademik. Pengguna dapat melihat ruangan yang kosong lalu
memesannya. Aplikasi menolak jadwal yang bertabrakan.

## 2. Fitur

**Mahasiswa**
- Mendaftar dan masuk ke akun
- Melihat daftar ruangan, daya tampung, dan ketersediaannya
- Memesan ruangan dengan tanggal, jam mulai, jam selesai, dan jumlah peserta
- Melihat status dan riwayat pemesanan
- Membatalkan pemesanan sendiri

**Administrator**
- Menambah, mengubah, dan menghapus data ruangan
- Mengganti kata sandi mahasiswa yang lupa kata sandinya
- Mengubah pengaturan akunnya sendiri

**Aturan pemesanan**
- Jadwal yang bertabrakan ditolak
- Jumlah peserta tidak boleh melebihi daya tampung ruangan
- Jadwal yang dibatalkan dapat dipesan kembali

## 3. Bagian-Bagian Sistem

| Nama | Tugas | Teknologi | Basis data | Alamat |
|---|---|---|---|---|
| UI (`main-app`) | Halaman yang dipakai pengguna | React, Tailwind CSS | Tidak ada | Lewat Gateway |
| Gateway (`gateway`) | Meneruskan permintaan ke layanan yang tepat | Node.js | Tidak ada | Port 8080 |
| Auth Service (`auth-service`) | Akun, proses masuk, dan kata sandi | PHP (Laravel) | MySQL | Port 8000 |
| Room Service (`room-service`) | Ruangan, gedung, dan kategori ruangan | Python (Flask) | PostgreSQL | Port 8001 |
| Booking Service (`booking-service`) | Pemesanan dan pemeriksaan jadwal | Node.js | MongoDB | Port 3000 |
| RabbitMQ | Mengantarkan pesan antarlayanan | RabbitMQ | Tidak ada | Di dalam Docker |

## 4. Susunan Sistem
Sistem dibagi menjadi beberapa layanan yang berdiri sendiri
(*microservices*). Setiap layanan punya tugas dan basis data sendiri.

```mermaid
flowchart TD
    Pengguna[Pengguna] --> UI[UI]
    UI -- REST --> Gateway[Gateway]
    Gateway -- REST --> Auth[Auth Service]
    Gateway -- REST --> Room[Room Service]
    Gateway -- REST --> Booking[Booking Service]
    Auth --> MySQL[(MySQL)]
    Room --> PostgreSQL[(PostgreSQL)]
    Booking --> MongoDB[(MongoDB)]
    Booking -- REST --> Room
    Booking -- booking.created --> RabbitMQ[[RabbitMQ]]
```

## 5. Cara Layanan Berkomunikasi
Sistem memakai dua cara komunikasi:

- **REST:** pengirim meminta sesuatu lalu **menunggu jawaban**.
- **RabbitMQ:** pengirim mengirim kabar lalu **tidak menunggu balasan**.

| Komunikasi | Cara | Alasan |
|---|---|---|
| UI ke Gateway | REST | Pengguna perlu melihat hasilnya |
| Gateway ke Auth, Room, dan Booking Service | REST | Jawaban layanan diteruskan ke pengguna |
| Booking Service ke Room Service | REST | Ruangan dan daya tampung harus diketahui sebelum pemesanan disimpan |
| Booking Service ke RabbitMQ (`booking.created`) | RabbitMQ | Hanya memberi kabar bahwa pemesanan sudah dibuat |

**Alur saat memesan ruangan**
1. UI mengirim pemesanan ke Gateway.
2. Gateway meneruskannya ke Booking Service.
3. Booking Service bertanya ke Room Service.
4. Booking Service memeriksa jadwal bentrok, lalu menyimpan pemesanan.
5. Booking Service mengirim kabar `booking.created`.

## 6. Keamanan
Setelah berhasil masuk, pengguna menerima tanda pengenal digital
(*JSON Web Token*) yang diperiksa sebelum memakai fitur tertentu.

## 7. Penanganan Gangguan
- **Batas waktu tunggu:** berhenti menunggu jika layanan terlalu lama menjawab.
- **Coba ulang:** mengulang permintaan yang gagal.
- **Catatan aktivitas:** setiap permintaan diberi nomor pelacakan
  (`X-Request-ID`) agar sumber masalah mudah ditemukan.

**Alur saat Room Service mati**
1. Mahasiswa memesan ruangan.
2. Booking Service bertanya ke Room Service.
3. Tidak ada jawaban sampai batas waktu habis atau koneksi gagal.
4. Booking Service mencoba ulang.
5. Jika tetap gagal, pemesanan tidak disimpan dan pengguna menerima pesan gangguan.
6. Kejadian tersebut tercatat di catatan aktivitas.

## 8. Cara Menjalankan
Pasang Docker dan Docker Compose terlebih dahulu.

```bash
git clone https://github.com/ZEY00-ai/campus-room-booking-microservices.git
cd campus-room-booking-microservices
cp auth-service/.env.example auth-service/.env
cp room-service/.env.example room-service/.env
cp booking-service/.env.example booking-service/.env
cp gateway/.env.example gateway/.env
docker compose up --build -d
docker compose exec auth-service php artisan migrate --seed
```

Buka `http://localhost:8080` di peramban.

## 9. Tentang Pembuat
**Daffa Abrar**

https://daffaabrar.vercel.app/