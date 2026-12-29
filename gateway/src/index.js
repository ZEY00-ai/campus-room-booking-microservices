const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const services = require("./config/services");
const cors = require('cors')

const app = express();
app.use(cors({ origin: ['http://localhost:5173'], exposedHeaders: ['X-RateLimit-Remaining', 'Retry-After'] }))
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
          console.log(`${prefix}: ${err.message}`);
          res.writeHead(502, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "Service tidak Tersedia" }));
        },
      },
    }),
  );
}

app.use((req, res) =>
  res.status(404).json({ message: "Route Tidak Ditemukan" }),
);
app.listen(PORT, () => console.log(`GATEWAY jalan di port ${PORT}`));
