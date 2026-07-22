/**
 * Route: /api/tools
 * Kumpulan tools yang diproses di server:
 *  - POST /qrcode    : generate QR code (PNG data URL)
 *  - POST /password  : generate password acak yang aman
 *  - POST /morse     : konversi teks <-> morse
 *  - POST /base64    : encode/decode base64
 *  - POST /calc      : kalkulator (evaluasi ekspresi matematika aman)
 */
const express = require("express");
const router = express.Router();
const QRCode = require("qrcode");

/* ============ QR CODE ============ */
router.post("/qrcode", async (req, res) => {
  try {
    const { text = "", size = 300 } = req.body;
    if (!text) return res.status(400).json({ status: false, message: "Teks/URL tidak boleh kosong" });
    const dataUrl = await QRCode.toDataURL(String(text), {
      width: Math.min(Number(size) || 300, 800),
      margin: 2,
      color: { dark: "#0f0f1a", light: "#ffffff" },
    });
    res.json({ status: true, result: dataUrl });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

/* ============ PASSWORD GENERATOR ============ */
router.post("/password", (req, res) => {
  try {
    const {
      length = 16,
      uppercase = true,
      numbers = true,
      symbols = true,
    } = req.body;

    const lower = "abcdefghijklmnopqrstuvwxyz";
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const digit = "0123456789";
    const symbol = "!@#$%^&*()-_=+[]{};:,.<>?";

    let pool = lower;
    if (uppercase) pool += upper;
    if (numbers) pool += digit;
    if (symbols) pool += symbol;

    const len = Math.max(4, Math.min(Number(length) || 16, 128));
    // crypto-grade randomness
    const crypto = require("crypto");
    let out = "";
    const bytes = crypto.randomBytes(len);
    for (let i = 0; i < len; i++) out += pool[bytes[i] % pool.length];

    // Hitung skor kekuatan sederhana
    let strength = 0;
    if (len >= 8) strength++;
    if (len >= 16) strength++;
    if (/[a-z]/.test(out) && /[A-Z]/.test(out)) strength++;
    if (/\d/.test(out)) strength++;
    if (/[^a-zA-Z0-9]/.test(out)) strength++;
    const strengthLabel = ["Sangat Lemah", "Lemah", "Cukup", "Kuat", "Sangat Kuat", "Ultra Aman"][strength] || "Kuat";

    res.json({ status: true, result: { password: out, strength: strengthLabel } });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

/* ============ MORSE CODE ============ */
const MORSE_MAP = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.",
  H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.",
  O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-",
  V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "!": "-.-.--", "/": "-..-.",
  "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...", ";": "-.-.-.",
  "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-", '"': ".-..-.",
  "$": "...-..-", "@": ".--.-.",
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

router.post("/morse", (req, res) => {
  try {
    const { text = "", mode = "encode" } = req.body;
    let result;
    if (mode === "encode") {
      result = String(text)
        .toUpperCase()
        .split(" ")
        .map((word) =>
          word
            .split("")
            .map((ch) => MORSE_MAP[ch] || "")
            .filter(Boolean)
            .join(" ")
        )
        .join(" / ");
    } else {
      result = String(text)
        .trim()
        .split("/")
        .map((word) =>
          word
            .trim()
            .split(" ")
            .map((code) => MORSE_REV[code] || "")
            .join("")
        )
        .join(" ");
    }
    res.json({ status: true, result });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
});

/* ============ BASE64 ============ */
router.post("/base64", (req, res) => {
  try {
    const { text = "", mode = "encode" } = req.body;
    const result =
      mode === "encode"
        ? Buffer.from(String(text), "utf-8").toString("base64")
        : Buffer.from(String(text), "base64").toString("utf-8");
    res.json({ status: true, result });
  } catch (err) {
    res.status(400).json({ status: false, message: "Input tidak valid untuk base64" });
  }
});

/* ============ KALKULATOR (evaluasi aman) ============ */
router.post("/calc", (req, res) => {
  try {
    let { expression = "" } = req.body;
    // Normalisasi simbol kalkulator umum
    let expr = String(expression)
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/,/g, ".")
      .replace(/\s+/g, "");

    // Hanya izinkan karakter matematika yang aman
    if (!/^[0-9+\-*/.()%]*$/.test(expr)) {
      return res.status(400).json({ status: false, message: "Ekspresi mengandung karakter tidak valid" });
    }
    if (!expr) return res.status(400).json({ status: false, message: "Ekspresi kosong" });

    // Ganti % menjadi /100
    expr = expr.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    // eslint-disable-next-line no-new-func
    const value = Function(`"use strict"; return (${expr});`)();
    if (typeof value !== "number" || !isFinite(value)) {
      return res.status(400).json({ status: false, message: "Hasil tidak valid (mis. bagi nol)" });
    }
    res.json({ status: true, result: Number(value.toFixed(10)) });
  } catch {
    res.status(400).json({ status: false, message: "Ekspresi matematika tidak valid" });
  }
});

module.exports = router;
