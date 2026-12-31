const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("./config/services");
const cors = require("cors");
const jwt = require("jsonwebtoken"); // BARU
const { randomUUID } = require("crypto");

const log = (level, data) =>
  console.log(JSON.stringify({ time: new Date().toISOString(), level, service: "gateway", ...data }));

const app = express();
app.use(cors({ origin: ["http://localhost:5173"], exposedHeaders: ["X-RateLimit-Remaining", "Retry-After"] }));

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

const PORT = process.env.PORT || 8080;

app.get("/health", (req, res) => res.json({ status: "ok" }));

// BARU: autentikasi dan otorisasi JWT
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET belum diisi");

const PUBLIC_PATHS = ["/api/auth/login", "/api/auth/register"];
const ROOM_PREFIXES = ["/api/rooms", "/api/buildings", "/api/categories"];

app.use((req, res, next) => {
  const path = req.path.toLowerCase();
  const isRoomData = ROOM_PREFIXES.some((p) => path.startsWith(p));
  const isPublicGet = req.method === "GET" && (isRoomData || path === "/api/bookings/availability");

  if (!path.startsWith("/api") || PUBLIC_PATHS.includes(path) || isPublicGet) return next();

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

for (const { prefix, target, pathRewrite } of services) {
  if (!target) throw new Error(`URL service untuk ${prefix} belum diisi`);

  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
      proxyTimeout: 20000, // BARU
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

app.use((req, res) =>
  res.status(404).json({ message: "Halaman yang dituju tidak ditemukan" }),
);

app.listen(PORT, () => log("info", { message: `Gateway jalan di port ${PORT}` }));