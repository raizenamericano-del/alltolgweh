/**
 * Route: /api/info
 * Mendeteksi info pengunjung (negara, device, browser, OS, IP).
 * Negara diambil dari ipapi.co dengan cache 10 menit supaya hemat request.
 */
const express = require("express");
const router = express.Router();
const axios = require("axios");
const { detectBrowser, detectDevice, detectOS } = require("../utils/helpers");

// Cache sederhana: { ip: { data, expiry } }
const geoCache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 menit

async function getGeo(ip) {
  const cached = geoCache.get(ip);
  if (cached && Date.now() < cached.expiry) return cached.data;

  let data = { country: "Tidak terdeteksi", countryCode: "", city: "", timezone: "" };
  try {
    // ipapi.co mendukung "ip" kosong untuk mendeteksi IP peminta dari sisi server
    const target = !ip || ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1" ? "" : ip;
    const res = await axios.get(`https://ipapi.co/${target}/json/`, { timeout: 6000 });
    if (res.data && !res.data.error) {
      data = {
        country: res.data.country_name || "Tidak terdeteksi",
        countryCode: res.data.country_code || "",
        city: res.data.city || "",
        timezone: res.data.timezone || "",
      };
    }
  } catch {
    // gagal -> pakai data default (jangan sampai endpoint error)
  }

  geoCache.set(ip, { data, expiry: Date.now() + CACHE_TTL });
  return data;
}

router.get("/", async (req, res) => {
  const ua = req.headers["user-agent"] || "";
  const ip = req.ip || req.connection.remoteAddress || "";
  const geo = await getGeo(ip);

  res.json({
    status: true,
    device: detectDevice(ua),
    browser: detectBrowser(ua),
    os: detectOS(ua),
    ip,
    country: geo.country,
    countryCode: geo.countryCode,
    city: geo.city,
    timezone: geo.timezone || "Asia/Jakarta",
    serverTime: new Date().toISOString(),
  });
});

module.exports = router;
