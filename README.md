# 🏫 Campus Room Booking System

Sistem pemesanan ruangan kampus berbasis arsitektur **Microservices** dengan pendekatan *polyglot persistence* (multi-bahasa & multi-database). Komunikasi antar-service menggunakan **REST API** (synchronous) dan **RabbitMQ** (asynchronous, event-driven), serta dilindungi oleh *resilience patterns*.

> Proyek tugas individu Ujian Akhir Semester (UAS) — **Topik Group B**.

![React](https://img.shields.io/badge/Frontend-React%20(Vite)-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Gateway%20%26%20Booking-Node.js-339933?logo=nodedotjs&logoColor=white)
![Laravel](https://img.shields.io/badge/Auth-Laravel-FF2D20?logo=laravel&logoColor=white)
![FastAPI](https://img.shields.io/badge/Room-FastAPI-009688?logo=fastapi&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/Broker-RabbitMQ-FF6600?logo=rabbitmq&logoColor=white)
![Docker](https://img.shields.io/badge/Orkestrasi-Docker%20Compose-2496ED?logo=docker&logoColor=white)

---

## 📑 Daftar Isi

- [Arsitektur Sistem](#-arsitektur-sistem)
- [Tech Stack](#-tech-stack)
- [Struktur Repositori](#-struktur-repositori)
- [Fitur Utama](#-fitur-utama)
- [Cara Menjalankan](#-cara-menjalankan)
- [Daftar Endpoint API](#-daftar-endpoint-api)
- [Skenario Pengujian](#-skenario-pengujian)
- [Identitas Pengembang](#-identitas-pengembang)

---

## 🏗️ Arsitektur Sistem

```mermaid
flowchart TD
    UI["Frontend (React)"] -->|HTTP REST + JWT| GW["API Gateway (Node.js)"]

    GW -->|REST| AUTH["Auth Service<br/>Laravel + PHP"]
    GW -->|REST| ROOM["Room Service<br/>Python / FastAPI"]
    GW -->|"REST + Resilience"| BOOK["Booking Service<br/>Node.js / Express"]

    AUTH --> MYSQL[("MySQL")]
    ROOM --> PG[("PostgreSQL")]
    BOOK --> MONGO[("MongoDB")]

    BOOK -->|"Publish: booking.confirmed / booking.cancelled"| MQ{{"RabbitMQ"}}
    MQ -->|Consume| ROOM
```

<details>
<summary>Versi diagram teks (ASCII)</summary>

```text
                      [ UI / Frontend (React) ]
                                  |
                         (HTTP REST + JWT)
                                  v
                     [ API Gateway (Node.js) ]
                     /            |            \
          (REST)    /      (REST) |             \ (REST + Resilience)
                   v              v              v
      [ Auth Service ]    [ Room Service ]    [ Booking Service ]
      (Laravel + PHP)     (Python/FastAPI)    (Node.js/Express)
             |                    |                    |
             v                    v                    v
        [ MySQL ]          [ PostgreSQL ]         [ MongoDB ]
                                  ^                    |
                                  |                    | (Publish Event)
                                  +----- (Consume) ----+
                                     [ RabbitMQ Broker ]
                          (booking.confirmed / booking.cancelled)
```

</details>

---

## 🧰 Tech Stack

Setiap service memiliki database sendiri (*database-per-service*).

| Komponen | Bahasa / Framework | Database | Port | Tanggung Jawab |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | React (Vite) | – | `5173` / `80` | Antarmuka pengguna (cari jadwal, form reservasi) dan admin |
| **API Gateway** | Node.js (Express Proxy) | – | `8000` | *Single entry point*, validasi JWT, *routing*, **Circuit Breaker** |
| **Auth Service** | PHP (Laravel) | MySQL | `8001` | Registrasi, login, manajemen *role* (`admin`/`user`), penerbitan JWT |
| **Room Service** | Python (FastAPI) | PostgreSQL | `8002` | CRUD data ruangan (Admin), kapasitas, status ketersediaan jadwal |
| **Booking Service** | Node.js (Express) | MongoDB | `8003` | Proses reservasi, validasi kapasitas & bentrok jadwal, riwayat, pembatalan |
| **Message Broker** | RabbitMQ | – | `5672` (`15672` dashboard) | Pertukaran *event* asynchronous |

---

## 📁 Struktur Repositori

```text
campus-room-booking/
├── auth-service/          # Laravel + MySQL (autentikasi & manajemen user)
├── room-service/          # FastAPI + PostgreSQL (master ruangan & jadwal)
├── booking-service/       # Express + MongoDB (transaksi & validasi booking)
├── api-gateway/           # Express Proxy (JWT guard & circuit breaker)
├── frontend/              # React Vite (antarmuka user & admin)
├── docker-compose.yml     # Orkestrasi seluruh 9 container
├── .env.example           # Template environment variables
└── README.md              # Dokumentasi proyek
```

---

## ✨ Fitur Utama

### 1. Autentikasi & Otorisasi Berbasis Peran (RBAC)
Auth Service menerbitkan token JWT yang divalidasi langsung oleh API Gateway sebelum request diteruskan.

| Role | Hak Akses |
| :--- | :--- |
| **Admin** | Mengelola data ruangan (tambah, ubah, hapus) |
| **User** | Melihat ketersediaan ruangan berdasarkan tanggal/jam, membuat reservasi, melihat riwayat, membatalkan reservasi |

### 2. Komunikasi Synchronous (REST)
Booking Service memanggil Room Service (`GET /rooms/{id}`) untuk memastikan kapasitas mencukupi (`participants_count <= capacity`).

### 3. Komunikasi Asynchronous (RabbitMQ)

| Event | Pemicu | Efek di Room Service |
| :--- | :--- | :--- |
| `booking.confirmed` | Reservasi berhasil dibuat | Jadwal ruangan ditandai **BOOKED** |
| `booking.cancelled` | Reservasi dibatalkan | Status ruangan kembali **AVAILABLE** |

### 4. Resilience Patterns & Observability
- **Timeout & Retry** — pada komunikasi HTTP antar-service (Booking → Room).
- **Circuit Breaker** — pada API Gateway, mencegah *cascading failure* dengan respons *fallback* saat service mati.
- **Structured Logging** — log JSON di semua service dengan header `X-Correlation-ID` untuk *end-to-end tracing* lintas layanan.

---

## 🚀 Cara Menjalankan

### Prasyarat
- [Docker](https://www.docker.com/) & Docker Compose
- Git

### Langkah

**1. Clone repositori**
```bash
git clone https://github.com/username-anda/campus-room-booking.git
cd campus-room-booking
```

**2. Siapkan environment variables**

Salin `.env.example` menjadi `.env`, lalu sesuaikan jika perlu (pastikan `JWT_SECRET` terisi).
```bash
cp .env.example .env
```

**3. Jalankan seluruh container**
```bash
docker-compose up --build -d
```

**4. Verifikasi status container**

Pastikan ke-**9 container** berstatus `Up` / `Healthy`: `frontend`, `api-gateway`, `auth-service`, `room-service`, `booking-service`, `mysql`, `postgres`, `mongodb`, `rabbitmq`.
```bash
docker-compose ps
```

**5. Akses aplikasi**

| Layanan | URL |
| :--- | :--- |
| Frontend Web | http://localhost:5173 |
| API Gateway | http://localhost:8000 |
| RabbitMQ Dashboard | http://localhost:15672 (user/pass sesuai `.env`) |

---

## 🔌 Daftar Endpoint API

Seluruh endpoint diakses melalui **API Gateway** (`http://localhost:8000`).

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik | Registrasi akun baru |
| `POST` | `/api/auth/login` | Publik | Login & mendapatkan token JWT |
| `GET` | `/api/rooms` | User & Admin | Daftar ruangan & filter ketersediaan |
| `POST` | `/api/rooms` | **Admin** | Tambah ruangan baru |
| `PUT` | `/api/rooms/:id` | **Admin** | Perbarui data ruangan |
| `DELETE` | `/api/rooms/:id` | **Admin** | Hapus ruangan |
| `POST` | `/api/bookings` | **User** | Buat reservasi baru |
| `GET` | `/api/bookings/my` | **User** | Riwayat reservasi milik pengguna |
| `PATCH` | `/api/bookings/:id/cancel` | **User** | Batalkan reservasi aktif |

---

## 🧪 Skenario Pengujian

> *Bagian ini akan dilengkapi dengan screenshot & hasil uji coba setelah aplikasi selesai dibangun.*

### 1. End-to-End (E2E) Flow

- [ ] Login sebagai **Admin** → tambah ruangan (kapasitas 30 orang)
- [ ] Login sebagai **User** → cek ketersediaan → booking ruangan (20 peserta) → **Berhasil**
- [ ] Booking ruangan yang sama pada jam bentrok → **Ditolak (HTTP 409 Conflict)**
- [ ] Booking dengan 50 peserta (melebihi kapasitas) → **Ditolak (HTTP 400 Bad Request)**
- [ ] Batalkan booking → status ruangan kembali **Tersedia**

### 2. Failure Simulation (Circuit Breaker)

- [ ] Matikan Room Service: `docker stop room-service`
- [ ] Akses daftar ruangan via API Gateway → Gateway tidak *hang* dan mengembalikan respons *fallback* yang ramah pengguna
- [ ] Nyalakan kembali: `docker start room-service` → sistem pulih otomatis

---

## 👤 Identitas Pengembang

| | |
| :--- | :--- |
| **Nama** | [Daffa-Abrar] |
| **NIM** | [2401162003] |
| **Kelas / Mata Kuliah** | [SystemEnterprise] |
| **Topik UAS** | [Campus-Room-Booking-System] |