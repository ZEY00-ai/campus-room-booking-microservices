# Auth Service

Service autentikasi untuk proyek **campus-room-booking**. Menangani registrasi, login, logout, dan refresh token berbasis **JWT**, serta pembatasan akses berdasarkan role.

## Teknologi

- Laravel (PHP 8.4)
- JWT: [php-open-source-saver/jwt-auth](https://packagist.org/packages/php-open-source-saver/jwt-auth)
- MySQL 8
- Docker & Docker Compose
- Pest untuk testing

## Struktur Singkat

```
Request -> Middleware -> Controller -> Service -> Model/Database
```

- `AuthController`: validasi input dan bentuk respons
- `AuthService`: logika register, login, logout, refresh
- `EnsureUserHasRole`: middleware `role` untuk membatasi akses per role
- Middleware logging: mencatat setiap request sebagai JSON ke stderr (`docker compose logs`)

## Role

| Role | Keterangan |
|---|---|
| `user` | Default untuk user yang mendaftar lewat `/api/register` |
| `admin` | Dibuat lewat seeder |

Role tidak bisa diisi lewat request register. Role ikut tersimpan di dalam token sebagai claim `role`.

## Endpoint

Base URL: `http://localhost:8001/api`

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| POST | `/register` | - | Daftar user baru, langsung mendapat token |
| POST | `/login` | - | Login (maks. 5 percobaan per menit) |
| GET | `/me` | Bearer | Data user yang sedang login |
| POST | `/logout` | Bearer | Mematikan token saat ini (masuk blacklist) |
| POST | `/refresh` | Bearer | Menukar token yang masih berlaku dengan token baru |
| GET | `/users` | Bearer + role `admin` | Daftar user (paginasi) |

### Contoh

Login:

```json
POST /api/login
{"email": "admin@kampus.test", "password": "12345678"}
```

Respons:

```json
{
  "user": {"id": 1, "name": "Admin", "email": "admin@kampus.test", "role": "admin"},
  "token": "eyJ0eXAiOiJKV1QiLCJhbGciOi...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

Pakai token di request berikutnya:

```
Authorization: Bearer <token>
```

### Kode Status

| Kode | Arti |
|---|---|
| 200 / 201 | Berhasil |
| 401 | Tidak login, token salah atau kedaluwarsa, atau email/password salah |
| 403 | Login, tetapi role tidak punya akses |
| 422 | Validasi input gagal |
| 429 | Terlalu banyak percobaan login |

## Menjalankan dengan Docker

Struktur folder:

```
campus-room-booking/
├── docker-compose.yml
└── auth-service/
    ├── Dockerfile
    ├── .dockerignore
    └── ...
```

1. Siapkan environment:

```bash
cd auth-service
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
```

2. Jalankan dari folder yang berisi `docker-compose.yml`:

```bash
docker compose up -d --build
docker compose exec auth-service php artisan db:seed
```

Migrasi berjalan otomatis setiap container start.

| Komponen | Alamat |
|---|---|
| Auth service | `http://localhost:8001` |
| MySQL (dari host) | `localhost:3307` |
| Auth service dari service lain di jaringan Docker | `http://auth-service:8000` |

> Compose tidak memakai bind mount. Setiap perubahan kode perlu `docker compose up -d --build` agar masuk ke container.

## Menjalankan Tanpa Docker

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan serve
```

Atur `DB_*` di `.env` sesuai database lokal.

## Environment Penting

| Variabel | Keterangan |
|---|---|
| `APP_KEY` | Kunci enkripsi Laravel (`php artisan key:generate`) |
| `JWT_SECRET` | Kunci penandatangan JWT (`php artisan jwt:secret`) |
| `JWT_TTL` | Masa berlaku token dalam menit (default 60) |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Koneksi database (di Docker diisi lewat `docker-compose.yml`) |

## Akun Admin Awal (Development)

Dibuat oleh `DatabaseSeeder`:

- Email: `admin@pnp.ac.id`
- Password: `12345678`

**Ganti password ini sebelum dipakai di luar development.**

## Integrasi dengan Service Lain

Ada dua cara memverifikasi token:

1. **Tanya auth-service.** Teruskan header `Authorization` ke `GET http://auth-service:8000/api/me`. Jika `200`, token valid dan respons berisi `id` dan `role`.
2. **Verifikasi sendiri.** Decode JWT dengan `JWT_SECRET` yang sama (HS256) dan baca claim `role` dari payload.

> Dengan HS256, setiap service yang memegang `JWT_SECRET` bisa memalsukan token. Untuk isolasi lebih kuat, gunakan RS256 dan bagikan kunci publik saja.

## Testing

```bash
php artisan test
```

Tes memakai SQLite in-memory dari `phpunit.xml`, sehingga database MySQL tidak tersentuh.