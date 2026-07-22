/**
 * ============================================================
 *  ⚡ ALL TOOLS KYY - Server Utama
 *  Developer: Rifkyy sensei
 * ============================================================
 *  Express server yang menyajikan frontend (folder public/)
 *  dan menyediakan REST API untuk semua tools.
 * ============================================================
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const infoRoutes = require("./src/routes/info");
const toolsRoutes = require("./src/routes/tools");
const downloaderRoutes = require("./src/routes/downloader");

const app = express();

// Percaya pada header proxy (Railway memakai reverse proxy di depan app)
app.set("trust proxy", true);

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Sajikan file statis (frontend) dari folder public/
app.use(express.static(path.join(__dirname, "public")));

// ================= ROUTES API =================
app.get("/api/health", (req, res) => {
  res.json({
    status: true,
    app: "All Tools KYY",
    developer: "Rifkyy sensei",
    uptime: process.uptime(),
    time: new Date().toISOString(),
  });
});

app.use("/api/info", infoRoutes);
app.use("/api/tools", toolsRoutes);
app.use("/api/downloader", downloaderRoutes);

// Fallback -> kembali ke index.html (SPA friendly)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Error handler global
app.use((err, req, res, next) => {
  console.error("[ERROR]", err.message);
  res.status(500).json({ status: false, message: err.message || "Server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("============================================");
  console.log(" ⚡ ALL TOOLS KYY by Rifkyy sensei");
  console.log(` 🚀 Server berjalan di http://localhost:${PORT}`);
  console.log("============================================");
});
