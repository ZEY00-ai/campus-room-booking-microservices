const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("./config/services");
const cors = require("cors");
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

for (const { prefix, target, pathRewrite } of services) {
  if (!target) throw new Error(`URL service untuk ${prefix} belum diisi`);

  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,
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