/**
 * Route: /api/downloader
 *  - POST /tiktok     : download TikTok tanpa watermark (via tikwm.com API publik)
 *  - POST /instagram  : download Instagram (via API publik, multi-fallback)
 *  - POST /youtube    : info + link YouTube (via API publik)
 *
 * Catatan: semua memakai API publik gratis. Untuk produksi yang lebih stabil,
 * isi RAPIDAPI_KEY di .env (opsional) - lihat komentar di tiap fungsi.
 */
const express = require("express");
const router = express.Router();
const axios = require("axios");

const UA_MOBILE =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36";

/* ================== TIKTOK (tikwm.com) ================== */
router.post("/tiktok", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !/tiktok\.com|vt\.tiktok/i.test(url)) {
      return res.status(400).json({ status: false, message: "URL TikTok tidak valid" });
    }

    const { data } = await axios.post(
      "https://www.tikwm.com/api/",
      {},
      {
        headers: {
          Accept: "application/json, text/javascript, */*; q=0.01",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          Origin: "https://www.tikwm.com",
          Referer: "https://www.tikwm.com/",
          "User-Agent": UA_MOBILE,
          "X-Requested-With": "XMLHttpRequest",
        },
        params: { url, count: 12, cursor: 0, web: 1, hd: 1 },
        timeout: 30000,
      }
    );

    const r = data?.data;
    if (!r) return res.status(404).json({ status: false, message: "Video tidak ditemukan" });

    // Foto (image post) vs video
    if (r.duration === 0 && Array.isArray(r.images)) {
      return res.json({
        status: true,
        type: "image",
        result: {
          title: r.title || "TikTok Slideshow",
          author: r.author?.nickname || r.author?.unique_id || "-",
          images: r.images,
          music: r.music || null,
        },
      });
    }

    res.json({
      status: true,
      type: "video",
      result: {
        title: r.title || "TikTok Video",
        author: r.author?.nickname || r.author?.unique_id || "-",
        avatar: r.author?.avatar ? "https://www.tikwm.com" + r.author.avatar : null,
        cover: r.cover ? "https://www.tikwm.com" + r.cover : null,
        duration: r.duration || 0,
        play_count: r.play_count || 0,
        downloads: {
          no_watermark: r.play ? "https://www.tikwm.com" + r.play : null,
          no_watermark_hd: r.hdplay ? "https://www.tikwm.com" + r.hdplay : null,
          watermark: r.wmplay ? "https://www.tikwm.com" + r.wmplay : null,
          audio_mp3: r.music ? "https://www.tikwm.com" + r.music : null,
        },
      },
    });
  } catch (err) {
    console.error("[TIKTOK]", err.message);
    res.status(500).json({ status: false, message: "Gagal mengambil video TikTok. Coba lagi nanti." });
  }
});

/* ================== INSTAGRAM (API publik, fallback) ================== */
router.post("/instagram", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !/instagram\.com/i.test(url)) {
      return res.status(400).json({ status: false, message: "URL Instagram tidak valid" });
    }

    // Sumber 1: saveig-style publik
    const sources = [
      async () => {
        const { data } = await axios.post(
          "https://saveig.app/api/ajaxSearch",
          new URLSearchParams({ q: url, t: "media", lang: "id" }).toString(),
          {
            headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA_MOBILE },
            timeout: 25000,
          }
        );
        const html = data?.data || "";
        const links = [...html.matchAll(/href="(https:\/\/[^"]+?)"/g)].map((m) => m[1]);
        if (!links.length) throw new Error("no links");
        return links;
      },
    ];

    for (const src of sources) {
      try {
        const links = await src();
        return res.json({
          status: true,
          result: {
            title: "Instagram Download",
            media: links,
          },
        });
      } catch {
        /* coba sumber berikutnya */
      }
    }

    res.status(404).json({
      status: false,
      message: "Tidak dapat mengambil media. Pastikan akun publik & URL benar, atau coba lagi.",
    });
  } catch (err) {
    console.error("[IG]", err.message);
    res.status(500).json({ status: false, message: "Gagal mengambil media Instagram." });
  }
});

/* ================== YOUTUBE (info via noembed + link publik) ================== */
router.post("/youtube", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || !/youtube\.com|youtu\.be/i.test(url)) {
      return res.status(400).json({ status: false, message: "URL YouTube tidak valid" });
    }

    // Ambil metadata video via noembed (stabil, tanpa key)
    const { data } = await axios
      .get(`https://noembed.com/embed?url=${encodeURIComponent(url)}`, { timeout: 15000 })
      .catch(() => ({ data: {} }));

    const thumb = data.thumbnail_url || null;
    res.json({
      status: true,
      result: {
        title: data.title || "YouTube Video",
        author: data.author_name || "-",
        thumbnail: thumb,
        // Link unduh diarahkan ke layanan publik (bisa diganti API sendiri / RAPIDAPI_KEY)
        download_page: `https://ssyoutube.com/watch?v=${extractYouTubeId(url) || ""}`,
        note: "Klik tombol untuk membuka halaman unduh MP4/MP3.",
      },
    });
  } catch (err) {
    console.error("[YT]", err.message);
    res.status(500).json({ status: false, message: "Gagal mengambil info YouTube." });
  }
});

function extractYouTubeId(url) {
  const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

module.exports = router;
