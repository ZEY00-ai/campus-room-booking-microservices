const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("./config/services");
const cors = require("cors");
const jwt = require("jsonwebtoken"); // BARU
const { randomUUID } = require("crypto");

// Fungsi untuk mencatat log dengan format JSON, termasuk requestId, level, dan data tambahan
const log = (level, data) =>
  console.log(JSON.stringify({ time: new Date().toISOString(), level, service: "gateway", ...data }));

const app = express(); //application express
app.use(cors({ origin: ["http://localhost:5173"], exposedHeaders: ["X-RateLimit-Remaining", "Retry-After"] }));// BARU: middleware untuk mengizinkan request dari frontend, dan menambahkan header X-RateLimit-Remaining dan Retry-After supaya bisa dibaca oleh frontend

// Middleware untuk logging request dan response, supaya bisa dilacak kalau ada error
app.use((req, res, next) => {
  const start = Date.now();
  const { method, path } = req; // disimpan dulu karena proxy bisa mengubah path
  const requestId = randomUUID();
  req.headers["x-request-id"] = requestId;
  res.setHeader("X-Request-ID", requestId);
  res.on("close", () => {
    const status = res.statusCode;
    const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";
    log(level, { requestId, method, path, status, ms: Date.now() - start });
  });
  next();
});

const PORT = process.env.PORT || 8080; //port gateway, defaultnya pakai docker-compose service name "gateway"

app.get("/health", (req, res) => res.json({ status: "ok" }));

// BARU: autentikasi dan otorisasi JWT
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET belum diisi");

const PUBLIC_PATHS = ["/api/auth/login", "/api/auth/register"]; //path yang bisa diakses tanpa autentikasi, selain itu harus pakai JWT
const ROOM_PREFIXES = ["/api/rooms", "/api/buildings", "/api/categories"]; //path yang bisa diakses tanpa autentikasi untuk GET, selain itu harus pakai JWT

// Middleware untuk autentikasi dan otorisasi JWT
app.use((req, res, next) => {
  const path = req.path.toLowerCase();//ambil path dari request, diubah ke lowercase supaya tidak case sensitive
  const isRoomData = ROOM_PREFIXES.some((p) => path.startsWith(p)); //cek apakah path yang diminta adalah data ruangan, supaya bisa diakses tanpa autentikasi untuk GET
  const isPublicGet = req.method === "GET" && (isRoomData || path === "/api/bookings/availability");//cek apakah path yang diminta adalah GET untuk data ruangan atau availability, supaya bisa diakses tanpa autentikasi

  if (!path.startsWith("/api") || PUBLIC_PATHS.includes(path) || isPublicGet) return next();//kalau path bukan /api, atau path ada di PUBLIC_PATHS, atau path adalah GET untuk data ruangan atau availability, lanjut ke middleware berikutnya tanpa autentikasi

  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token tidak ada" });
  }

  let user;
  try {
    user = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa" });
  }

  // selain GET pada data ruangan hanya untuk admin
  if (isRoomData && !["GET", "HEAD", "OPTIONS"].includes(req.method) && user.role !== "admin") {
    return res.status(403).json({ message: "Hanya admin yang boleh melakukan ini" });
  }
  next();
});

// Middleware untuk proxy request ke service lain
for (const { prefix, target, pathRewrite } of services) {
  if (!target) throw new Error(`URL service untuk ${prefix} belum diisi`);

  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
      proxyTimeout: 20000, //time out
      pathFilter: prefix,
      pathRewrite,
      on: {
        error: (err, req, res) => {
          log("error", { requestId: req.headers["x-request-id"], target, error: err.message });
          res.writeHead(502, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Layanan sedang tidak tersedia. Silakan coba lagi." }));
        },
      },
    }),
  );
}

// Middleware untuk menangani 404, supaya bisa dikirim ke client dengan format JSON
app.use((req, res) =>
  res.status(404).json({ message: "Halaman yang dituju tidak ditemukan" }),
);

app.listen(PORT, () => log("info", { message: `Gateway jalan di port ${PORT}` }));