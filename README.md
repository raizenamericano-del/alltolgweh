# ⚡ All Tools KYY

Portal **tools all-in-one** modern (downloader, maker, utilitas) dengan tema *dark cyber / neon glassmorphism*.

> Developed with 💜 by **Rifkyy sensei**

---

## ✨ Fitur

| Kategori | Tools |
|---|---|
| **Downloader** | TikTok (no watermark + MP3), Instagram, YouTube |
| **Maker** | Windows Quotes (meme), Meme Generator, Quote Card |
| **Tools** | QR Generator, Calculator, Password Generator, Morse Code (+audio), Base64, Word Counter |

Plus: deteksi pengunjung (negara/device/browser/OS), jam lokal, search real-time, filter tab, animasi partikel, responsif mobile.

## 🧱 Struktur Project

```
all-tools-kyy/
├── server.js              # Entry point Express
├── package.json
├── Dockerfile             # untuk deploy Railway (Docker)
├── railway.json           # config Railway (Nixpacks)
├── .env.example           # contoh environment variables
├── src/
│   ├── routes/
│   │   ├── info.js        # /api/info  (deteksi pengunjung)
│   │   ├── tools.js       # /api/tools (qr, password, morse, base64, calc)
│   │   └── downloader.js  # /api/downloader (tiktok, instagram, youtube)
│   └── utils/helpers.js   # parsing user-agent
└── public/                # frontend statis
    ├── index.html
    ├── css/style.css
    └── js/app.js
```

## 🖥️ Jalankan Lokal

```bash
# 1. install dependency
npm install

# 2. (opsional) salin env
cp .env.example .env

# 3. jalankan
npm start
# buka http://localhost:3000
```

Mode development (auto-reload, butuh Node 18+):
```bash
npm run dev
```

## 🚀 Deploy ke Railway

### Opsi A — Via GitHub (paling gampang)
1. Push folder ini ke repository GitHub kamu.
2. Buka [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
3. Pilih repo-nya. Railway otomatis detect `package.json` / `Dockerfile`.
4. Klik **Deploy**. Selesai! 🎉
5. Aktifkan domain publik: **Settings → Networking → Generate Domain**.

### Opsi B — Via Railway CLI
```bash
npm i -g @railway/cli
railway login
railway init
railway up
```

### Environment Variables (opsional)
| Nama | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Otomatis di-set Railway |
| `RAPIDAPI_KEY` | *(kosong)* | Opsional, untuk downloader yang lebih stabil |

> Health check tersedia di `GET /api/health`.

## ⚖️ Catatan Penggunaan
- Downloader memakai **API publik gratis**; bisa berubah sewaktu-waktu. Ganti endpoint di `src/routes/downloader.js` bila perlu.
- Gunakan dengan bijak. **Hormati hak cipta & ketentuan (ToS) tiap platform.**

---
© 2026 All Tools KYY — Rifkyy sensei
