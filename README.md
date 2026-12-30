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
- Menambah, mengubah, dan menghapus data ruangan, kategori, dan gedung
- Memantau dan membatalkan reservasi
- Mengganti kata sandi mahasiswa yang lupa kata sandinya
- Mengubah pengaturan akunnya sendiri

**Aturan pemesanan**
- Jadwal yang bertabrakan ditolak
- Jumlah peserta tidak boleh melebihi daya tampung ruangan
- Jadwal yang dibatalkan dapat dipesan kembali

## 3. Bagian-Bagian Sistem

| Nama | Tugas | Teknologi | Basis data | Port |
|---|---|---|---|---|
| UI (`main-app`) | Halaman yang dipakai pengguna | React, Tailwind CSS | Tidak ada | 5173 |
| Gateway (`gateway`) | Meneruskan permintaan ke layanan yang tepat | Node.js | Tidak ada | 8080 |
| Auth Service (`auth-service`) | Akun, proses masuk, dan kata sandi | PHP (Laravel) | MySQL | 8000 |
| Room Service (`room-service`) | Ruangan, gedung, dan kategori ruangan | Python (Flask) | PostgreSQL | 8001 |
| Booking Service (`booking-service`) | Pemesanan dan pemeriksaan jadwal | Node.js | MongoDB | 3000 |
| Notification Consumer (`notification-consumer`) | Menerima kabar pemesanan baru | Python | Tidak ada | Tidak ada |
| RabbitMQ | Mengantarkan pesan antarlayanan | RabbitMQ | Tidak ada | 15672 (halaman pengelola) |

## 4. Susunan Sistem
Sistem dibagi menjadi beberapa layanan yang berdiri sendiri
(*microservices*). Setiap layanan utama punya basis data sendiri.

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
    RabbitMQ --> Consumer[Notification Consumer]
```

## 5. Cara Layanan Berkomunikasi
- **REST:** pengirim meminta sesuatu lalu **menunggu jawaban**.
- **RabbitMQ:** pengirim mengirim kabar lalu **tidak menunggu balasan**.

**Alur saat memesan ruangan**
1. UI mengirim pemesanan ke Gateway (REST).
2. Gateway meneruskannya ke Booking Service (REST).
3. Booking Service bertanya ke Room Service (REST).
4. Booking Service memeriksa jadwal bentrok, lalu menyimpan pemesanan.
5. Booking Service mengirim kabar `booking.created` (RabbitMQ).
6. Notification Consumer menerima kabar tersebut dan mencatatnya.

## 6. Keamanan
Setelah berhasil masuk, pengguna menerima tanda pengenal digital
(*JSON Web Token*). Permintaan data pemesanan tanpa tanda pengenal
ditolak dengan kode `401`.

## 7. Penanganan Gangguan
- **Batas waktu tunggu:** berhenti menunggu jika layanan terlalu lama menjawab.
- **Coba ulang:** permintaan yang gagal diulang sampai 2 kali.
- **Catatan aktivitas:** setiap permintaan diberi nomor pelacakan
  (`X-Request-ID`) agar sumber masalah mudah ditemukan.

**Alur saat Room Service mati**
1. Mahasiswa memesan ruangan.
2. Booking Service bertanya ke Room Service.
3. Tidak ada jawaban sampai batas waktu habis atau koneksi gagal.
4. Booking Service mencoba ulang 2 kali.
5. Jika tetap gagal, pengguna menerima pesan "Sistem sedang sibuk"
   dengan kode `502`.
6. Kejadian tersebut tercatat di catatan aktivitas.

## 8. Alamat Layanan Utama (lewat Gateway)

| Metode | Alamat | Kegunaan |
|---|---|---|
| POST | `/api/auth/login` | Masuk ke akun |
| GET | `/api/rooms` | Daftar ruangan |
| GET | `/api/categories` | Daftar kategori |
| GET | `/api/buildings` | Daftar gedung |
| GET | `/api/bookings/availability` | Ketersediaan ruangan |
| GET | `/api/bookings` | Daftar pemesanan |
| POST | `/api/bookings` | Membuat pemesanan |
| PATCH | `/api/bookings/{id}/cancel` | Membatalkan pemesanan |

## 9. Cara Menjalankan
Pasang Docker dan Docker Compose terlebih dahulu.

```bash
git clone https://github.com/ZEY00-ai/campus-room-booking-microservices.git
cd campus-room-booking-microservices
cp .env.example .env
cp auth-service/.env.example auth-service/.env
cp room-service/.env.example room-service/.env
cp gateway/.env.example gateway/.env
```

Isi nilai di setiap file `.env`, lalu jalankan:

```bash
docker compose up --build -d
```

Tabel dan data awal akun disiapkan otomatis. Buka
`http://localhost:5173` di peramban.

## 10. Hasil Pengujian
Foto hasil pengujian dapat dilihat di
[Google Drive](https://drive.google.com/drive/folders/1WL31tXnWhKr_cQLfWU5z8NOc0hCG4I6e?usp=sharing).

## 11. Tentang Pembuat
**Daffa Abrar**

https://daffaabrar.vercel.app/