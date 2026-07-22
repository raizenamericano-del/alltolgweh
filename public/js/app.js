/* ============================================================
   ⚡ ALL TOOLS KYY - Frontend Logic
   Developer: Rifkyy sensei
   ============================================================ */

/* ================= DATA TOOLS ================= */
const TOOLS = [
  // ---- Downloader ----
  { id: "tiktok", cat: "downloader", icon: "🎵", name: "TikTok Downloader", desc: "Video no watermark + MP3", badge: "MP4" },
  { id: "instagram", cat: "downloader", icon: "📸", name: "Instagram", desc: "Download foto & video", badge: "HD" },
  { id: "youtube", cat: "downloader", icon: "▶️", name: "YouTube", desc: "Info video & link unduh", badge: "MP4/MP3" },
  // ---- Maker ----
  { id: "windows-quotes", cat: "maker", icon: "🪟", name: "Windows Quotes", desc: "Quote ala popup Windows", badge: "Meme" },
  { id: "meme-gen", cat: "maker", icon: "😂", name: "Meme Generator", desc: "Upload + teks atas/bawah", badge: "Lucu" },
  { id: "quote-card", cat: "maker", icon: "💬", name: "Quote Card", desc: "Kartu quote estetik", badge: "Custom" },
  // ---- Tools ----
  { id: "qrcode", cat: "tools", icon: "🔳", name: "QR Generator", desc: "Buat QR code instan", badge: "Instant" },
  { id: "calculator", cat: "tools", icon: "🧮", name: "Calculator", desc: "Hitung cepat & akurat", badge: "Math" },
  { id: "password", cat: "tools", icon: "🔐", name: "Password Gen", desc: "Password kuat & aman", badge: "Secure" },
  { id: "morse", cat: "tools", icon: "📡", name: "Morse Code", desc: "Konversi teks + audio", badge: "Audio" },
  { id: "base64", cat: "tools", icon: "🔣", name: "Base64 Tool", desc: "Encode / decode teks", badge: "Text" },
  { id: "counter", cat: "tools", icon: "🔢", name: "Word Counter", desc: "Hitung kata & karakter", badge: "Text" },
];

/* ================= UTIL DOM ================= */
const $ = (sel) => document.querySelector(sel);
const toastWrap = $("#toastWrap");

function toast(msg, type = "info") {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  toastWrap.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .4s"; setTimeout(() => el.remove(), 400); }, 3000);
}

async function api(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

/* ================= RENDER KARTU ================= */
const grid = $("#toolsGrid");
const emptyState = $("#emptyState");
let currentCat = "all";
let currentSearch = "";

function renderCards() {
  const list = TOOLS.filter((t) => {
    const okCat = currentCat === "all" || t.cat === currentCat;
    const okSearch = (t.name + " " + t.desc).toLowerCase().includes(currentSearch);
    return okCat && okSearch;
  });

  grid.innerHTML = "";
  emptyState.hidden = list.length !== 0;

  list.forEach((t, i) => {
    const card = document.createElement("div");
    card.className = "tool-card";
    card.style.animationDelay = `${i * 0.04}s`;
    card.innerHTML = `
      <span class="tool-badge">${t.badge}</span>
      <div class="tool-icon">${t.icon}</div>
      <div class="tool-name">${t.name}</div>
      <div class="tool-desc">${t.desc}</div>`;
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
    card.addEventListener("click", () => openTool(t));
    grid.appendChild(card);
  });
}

/* ================= TAB & SEARCH ================= */
$("#tabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  currentCat = btn.dataset.cat;
  renderCards();
});
$("#searchInput").addEventListener("input", (e) => {
  currentSearch = e.target.value.toLowerCase().trim();
  renderCards();
});

/* ================= MODAL ================= */
const overlay = $("#modalOverlay");
const modalTitle = $("#modalTitle");
const modalBody = $("#modalBody");

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  overlay.hidden = true;
  modalBody.innerHTML = "";
  document.body.style.overflow = "";
}
$("#modalClose").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

/* ================= BUKA TIAP TOOL ================= */
function openTool(tool) {
  const builders = {
    tiktok: toolTiktok, instagram: toolInstagram, youtube: toolYoutube,
    "windows-quotes": toolWindowsQuotes, "meme-gen": toolMemeGen, "quote-card": toolQuoteCard,
    qrcode: toolQR, calculator: toolCalc, password: toolPassword,
    morse: toolMorse, base64: toolBase64, counter: toolCounter,
  };
  openModal(`${tool.icon} ${tool.name}`, "");
  (builders[tool.id] || (() => { modalBody.innerHTML = "<p>Tool belum tersedia.</p>"; }))();
}

/* ---------- DOWNLOADER: TikTok ---------- */
function toolTiktok() {
  modalBody.innerHTML = `
    <div class="field"><label>Link TikTok</label>
      <input type="text" id="ttUrl" placeholder="https://www.tiktok.com/@user/video/..." /></div>
    <button class="btn btn-block" id="ttBtn">🔽 Download</button>
    <div id="ttResult"></div>`;
  $("#ttBtn").onclick = async () => {
    const url = $("#ttUrl").value.trim();
    if (!url) return toast("Masukkan link TikTok dulu", "error");
    const btn = $("#ttBtn"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Memproses…';
    $("#ttResult").innerHTML = "";
    try {
      const d = await api("/api/downloader/tiktok", { url });
      if (!d.status) throw new Error(d.message);
      const r = d.result;
      if (d.type === "image") {
        $("#ttResult").innerHTML = `<div class="result-box"><b>${r.title}</b><br>👤 ${r.author}
          <div class="dl-links">${r.images.map((img, i) => `<a class="btn btn-ghost" href="${img}" target="_blank">🖼 Foto ${i + 1}</a>`).join("")}</div></div>`;
      } else {
        const dl = r.downloads;
        $("#ttResult").innerHTML = `<div class="result-box">
          ${r.cover ? `<img class="thumb-preview" src="${r.cover}">` : ""}
          <b>${r.title}</b><br>👤 ${r.author} · ⏱ ${r.duration}s · ▶ ${r.play_count?.toLocaleString() || 0}
          <div class="dl-links">
            ${dl.no_watermark_hd ? `<a class="btn" href="${dl.no_watermark_hd}" target="_blank">⬇ Video HD (No WM)</a>` : ""}
            ${dl.no_watermark ? `<a class="btn" href="${dl.no_watermark}" target="_blank">⬇ Video (No WM)</a>` : ""}
            ${dl.audio_mp3 ? `<a class="btn btn-ghost" href="${dl.audio_mp3}" target="_blank">🎵 Audio MP3</a>` : ""}
          </div></div>`;
      }
      toast("Berhasil! Klik tombol untuk unduh.", "success");
    } catch (err) { toast(err.message || "Gagal download", "error"); }
    btn.disabled = false; btn.innerHTML = "🔽 Download";
  };
}

/* ---------- DOWNLOADER: Instagram ---------- */
function toolInstagram() {
  modalBody.innerHTML = `
    <div class="field"><label>Link Instagram (post/reel)</label>
      <input type="text" id="igUrl" placeholder="https://www.instagram.com/p/..." /></div>
    <button class="btn btn-block" id="igBtn">🔽 Download</button>
    <div id="igResult"></div>`;
  $("#igBtn").onclick = async () => {
    const url = $("#igUrl").value.trim();
    if (!url) return toast("Masukkan link Instagram dulu", "error");
    const btn = $("#igBtn"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Memproses…';
    try {
      const d = await api("/api/downloader/instagram", { url });
      if (!d.status) throw new Error(d.message);
      $("#igResult").innerHTML = `<div class="result-box"><b>${d.result.title}</b>
        <div class="dl-links">${d.result.media.map((m, i) => `<a class="btn" href="${m}" target="_blank">⬇ Media ${i + 1}</a>`).join("")}</div></div>`;
      toast("Media ditemukan!", "success");
    } catch (err) { toast(err.message || "Gagal download", "error"); }
    btn.disabled = false; btn.innerHTML = "🔽 Download";
  };
}

/* ---------- DOWNLOADER: YouTube ---------- */
function toolYoutube() {
  modalBody.innerHTML = `
    <div class="field"><label>Link YouTube</label>
      <input type="text" id="ytUrl" placeholder="https://youtu.be/..." /></div>
    <button class="btn btn-block" id="ytBtn">🔍 Ambil Info & Link</button>
    <div id="ytResult"></div>`;
  $("#ytBtn").onclick = async () => {
    const url = $("#ytUrl").value.trim();
    if (!url) return toast("Masukkan link YouTube dulu", "error");
    const btn = $("#ytBtn"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Memproses…';
    try {
      const d = await api("/api/downloader/youtube", { url });
      if (!d.status) throw new Error(d.message);
      const r = d.result;
      $("#ytResult").innerHTML = `<div class="result-box">
        ${r.thumbnail ? `<img class="thumb-preview" src="${r.thumbnail}">` : ""}
        <b>${r.title}</b><br>📺 ${r.author}
        <div class="dl-links"><a class="btn" href="${r.download_page}" target="_blank">⬇ Buka Halaman Unduh (MP4/MP3)</a></div>
        <small style="color:var(--text-dim)">${r.note}</small></div>`;
      toast("Info video ditemukan!", "success");
    } catch (err) { toast(err.message || "Gagal", "error"); }
    btn.disabled = false; btn.innerHTML = "🔍 Ambil Info & Link";
  };
}

/* ---------- MAKER: Windows Quotes ---------- */
function toolWindowsQuotes() {
  modalBody.innerHTML = `
    <div class="field"><label>Judul jendela</label><input type="text" id="wqTitle" value="System Error" /></div>
    <div class="field"><label>Isi pesan / quote</label><textarea id="wqText">Hidup itu seperti coding, kalau error ya diperbaiki, bukan ditinggal.</textarea></div>
    <button class="btn btn-block" id="wqBtn">🎨 Buat Gambar</button>
    <div id="wqResult"></div>`;
  $("#wqBtn").onclick = () => {
    const title = $("#wqTitle").value || "System";
    const text = $("#wqText").value || "...";
    const c = document.createElement("canvas"); c.width = 640; c.height = 340;
    const x = c.getContext("2d");
    // body jendela
    x.fillStyle = "#ece9d8"; x.fillRect(0, 0, 640, 340);
    x.strokeStyle = "#0054e3"; x.lineWidth = 6; x.strokeRect(3, 3, 634, 334);
    // title bar
    const g = x.createLinearGradient(0, 6, 0, 42);
    g.addColorStop(0, "#0058e6"); g.addColorStop(1, "#3d95ff");
    x.fillStyle = g; x.fillRect(6, 6, 628, 38);
    x.fillStyle = "#fff"; x.font = "bold 18px Tahoma, sans-serif";
    x.fillText(title, 16, 31);
    // tombol X
    x.fillStyle = "#e81123"; x.fillRect(596, 11, 30, 28);
    x.fillStyle = "#fff"; x.font = "bold 18px sans-serif"; x.fillText("✕", 604, 31);
    // ikon warning
    x.font = "56px serif"; x.fillText("⚠️", 30, 140);
    // teks pesan (wrap)
    x.fillStyle = "#000"; x.font = "19px Tahoma, sans-serif";
    wrapText(x, text, 110, 120, 500, 28);
    // tombol OK
    x.fillStyle = "#fff"; x.strokeStyle = "#003c74"; x.lineWidth = 2;
    roundRect(x, 270, 270, 100, 36, 4); x.fill(); x.stroke();
    x.fillStyle = "#000"; x.font = "16px Tahoma"; x.fillText("OK", 308, 293);
    const url = c.toDataURL("image/png");
    $("#wqResult").innerHTML = `<div class="result-box"><img src="${url}">
      <div class="dl-links"><button class="btn" id="wqDl">⬇ Download PNG</button></div></div>`;
    $("#wqDl").onclick = () => downloadDataUrl(url, "windows-quote-kyy.png");
    toast("Gambar berhasil dibuat!", "success");
  };
}

/* ---------- MAKER: Meme Generator ---------- */
function toolMemeGen() {
  modalBody.innerHTML = `
    <div class="field"><label>Upload gambar</label><input type="file" id="memeFile" accept="image/*" /></div>
    <div class="field"><label>Teks atas</label><input type="text" id="memeTop" placeholder="TEKS ATAS" /></div>
    <div class="field"><label>Teks bawah</label><input type="text" id="memeBottom" placeholder="TEKS BAWAH" /></div>
    <button class="btn btn-block" id="memeBtn">😂 Buat Meme</button>
    <div id="memeResult"></div>`;
  $("#memeBtn").onclick = () => {
    const file = $("#memeFile").files[0];
    if (!file) return toast("Pilih gambar dulu", "error");
    const img = new Image();
    img.onload = () => {
      const maxW = 600;
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement("canvas");
      c.width = img.width * scale; c.height = img.height * scale;
      const x = c.getContext("2d");
      x.drawImage(img, 0, 0, c.width, c.height);
      const fs = Math.floor(c.width / 11);
      x.font = `bold ${fs}px Impact, sans-serif`;
      x.textAlign = "center"; x.fillStyle = "#fff";
      x.strokeStyle = "#000"; x.lineWidth = fs / 9; x.lineJoin = "round";
      const top = $("#memeTop").value.toUpperCase();
      const bottom = $("#memeBottom").value.toUpperCase();
      if (top) { x.strokeText(top, c.width / 2, fs + 8); x.fillText(top, c.width / 2, fs + 8); }
      if (bottom) { x.strokeText(bottom, c.width / 2, c.height - 12); x.fillText(bottom, c.width / 2, c.height - 12); }
      const url = c.toDataURL("image/png");
      $("#memeResult").innerHTML = `<div class="result-box"><img src="${url}">
        <div class="dl-links"><button class="btn" id="memeDl">⬇ Download Meme</button></div></div>`;
      $("#memeDl").onclick = () => downloadDataUrl(url, "meme-kyy.png");
      toast("Meme jadi! 😂", "success");
    };
    img.src = URL.createObjectURL(file);
  };
}

/* ---------- MAKER: Quote Card ---------- */
function toolQuoteCard() {
  modalBody.innerHTML = `
    <div class="field"><label>Quote</label><textarea id="qcText">Bermimpilah besar, mulailah dari yang kecil.</textarea></div>
    <div class="field"><label>Nama penulis</label><input type="text" id="qcAuthor" value="Rifkyy sensei" /></div>
    <button class="btn btn-block" id="qcBtn">💬 Buat Kartu</button>
    <div id="qcResult"></div>`;
  $("#qcBtn").onclick = () => {
    const text = $("#qcText").value || "...";
    const author = $("#qcAuthor").value || "Anonim";
    const c = document.createElement("canvas"); c.width = 800; c.height = 420;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 800, 420);
    g.addColorStop(0, "#5b21b6"); g.addColorStop(0.5, "#7c3aed"); g.addColorStop(1, "#db2777");
    x.fillStyle = g; x.fillRect(0, 0, 800, 420);
    // aksen lingkaran
    x.fillStyle = "rgba(255,255,255,0.08)";
    x.beginPath(); x.arc(700, 60, 140, 0, 7); x.fill();
    x.beginPath(); x.arc(80, 380, 100, 0, 7); x.fill();
    // tanda kutip
    x.fillStyle = "rgba(255,255,255,0.35)"; x.font = "bold 120px Georgia"; x.fillText('"', 40, 140);
    // teks quote
    x.fillStyle = "#fff"; x.font = "bold 38px Poppins, sans-serif";
    wrapText(x, text, 80, 190, 640, 50);
    // penulis
    x.font = "italic 24px Poppins, sans-serif"; x.fillStyle = "rgba(255,255,255,0.85)";
    x.fillText("— " + author, 80, 380);
    const url = c.toDataURL("image/png");
    $("#qcResult").innerHTML = `<div class="result-box"><img src="${url}">
      <div class="dl-links"><button class="btn" id="qcDl">⬇ Download Kartu</button></div></div>`;
    $("#qcDl").onclick = () => downloadDataUrl(url, "quote-card-kyy.png");
    toast("Kartu quote dibuat!", "success");
  };
}

/* ---------- TOOLS: QR Generator ---------- */
function toolQR() {
  modalBody.innerHTML = `
    <div class="field"><label>Teks / URL</label><input type="text" id="qrText" placeholder="https://..." /></div>
    <div class="field"><label>Ukuran (px)</label><input type="number" id="qrSize" value="300" min="100" max="800" /></div>
    <button class="btn btn-block" id="qrBtn">🔳 Generate QR</button>
    <div id="qrResult"></div>`;
  $("#qrBtn").onclick = async () => {
    const text = $("#qrText").value.trim();
    if (!text) return toast("Isi teks/URL dulu", "error");
    const btn = $("#qrBtn"); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Membuat…';
    try {
      const d = await api("/api/tools/qrcode", { text, size: $("#qrSize").value });
      if (!d.status) throw new Error(d.message);
      $("#qrResult").innerHTML = `<div class="result-box"><img src="${d.result}">
        <div class="dl-links"><button class="btn" id="qrDl">⬇ Download QR</button></div></div>`;
      $("#qrDl").onclick = () => downloadDataUrl(d.result, "qrcode-kyy.png");
      toast("QR code dibuat!", "success");
    } catch (err) { toast(err.message, "error"); }
    btn.disabled = false; btn.innerHTML = "🔳 Generate QR";
  };
}

/* ---------- TOOLS: Calculator ---------- */
function toolCalc() {
  modalBody.innerHTML = `
    <div class="field"><input type="text" id="calcScreen" readonly value="0" style="font-size:24px;text-align:right;font-family:monospace" /></div>
    <div id="calcPad" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div>`;
  const keys = ["C", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "%", "="];
  const pad = $("#calcPad"); const screen = $("#calcScreen");
  let expr = "";
  keys.forEach((k) => {
    const b = document.createElement("button");
    b.className = "btn " + (["÷", "×", "-", "+", "="].includes(k) ? "" : "btn-ghost");
    b.textContent = k;
    b.style.padding = "16px 0";
    b.onclick = async () => {
      if (k === "C") { expr = ""; screen.value = "0"; }
      else if (k === "=") {
        try {
          const d = await api("/api/tools/calc", { expression: expr });
          if (!d.status) throw new Error(d.message);
          screen.value = d.result; expr = String(d.result);
        } catch (err) { screen.value = "Error"; expr = ""; toast(err.message, "error"); }
      } else { expr += k; screen.value = expr; }
    };
    pad.appendChild(b);
  });
}

/* ---------- TOOLS: Password Generator ---------- */
function toolPassword() {
  modalBody.innerHTML = `
    <div class="field"><label>Panjang: <b id="pwLenVal">16</b></label>
      <input type="range" id="pwLen" min="6" max="64" value="16" style="width:100%" /></div>
    <div class="checkbox-row">
      <label><input type="checkbox" id="pwUpper" checked> Huruf besar</label>
      <label><input type="checkbox" id="pwNum" checked> Angka</label>
      <label><input type="checkbox" id="pwSym" checked> Simbol</label>
    </div>
    <button class="btn btn-block" id="pwBtn">🔐 Generate Password</button>
    <div id="pwResult"></div>`;
  $("#pwLen").oninput = (e) => $("#pwLenVal").textContent = e.target.value;
  $("#pwBtn").onclick = async () => {
    try {
      const d = await api("/api/tools/password", {
        length: $("#pwLen").value, uppercase: $("#pwUpper").checked,
        numbers: $("#pwNum").checked, symbols: $("#pwSym").checked,
      });
      if (!d.status) throw new Error(d.message);
      $("#pwResult").innerHTML = `<div class="result-box">
        <div style="font-family:monospace;font-size:18px;letter-spacing:1px">${d.result.password}</div>
        <div style="margin-top:8px;color:var(--cyan)">Kekuatan: <b>${d.result.strength}</b></div>
        <div class="dl-links"><button class="btn" id="pwCopy">📋 Salin</button></div></div>`;
      $("#pwCopy").onclick = () => { navigator.clipboard.writeText(d.result.password); toast("Password disalin!", "success"); };
    } catch (err) { toast(err.message, "error"); }
  };
}

/* ---------- TOOLS: Morse Code ---------- */
function toolMorse() {
  modalBody.innerHTML = `
    <div class="field"><label>Mode</label>
      <select id="moMode"><option value="encode">Teks → Morse</option><option value="decode">Morse → Teks</option></select></div>
    <div class="field"><label>Input</label><textarea id="moText" placeholder="Ketik di sini…"></textarea></div>
    <button class="btn btn-block" id="moBtn">📡 Konversi</button>
    <div id="moResult"></div>`;
  $("#moBtn").onclick = async () => {
    const text = $("#moText").value;
    if (!text.trim()) return toast("Isi input dulu", "error");
    try {
      const d = await api("/api/tools/morse", { text, mode: $("#moMode").value });
      if (!d.status) throw new Error(d.message);
      $("#moResult").innerHTML = `<div class="result-box" style="font-family:monospace">${d.result || "(kosong)"}</div>
        <div class="dl-links" style="flex-direction:row">
          <button class="btn" id="moCopy">📋 Salin</button>
          <button class="btn btn-ghost" id="moPlay">🔊 Putar Audio</button></div>`;
      $("#moCopy").onclick = () => { navigator.clipboard.writeText(d.result); toast("Disalin!", "success"); };
      $("#moPlay").onclick = () => playMorse($("#moMode").value === "encode" ? d.result : $("#moText").value);
    } catch (err) { toast(err.message, "error"); }
  };
}

function playMorse(morseStr) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const dot = 90; let t = ctx.currentTime;
    const beep = (dur) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.frequency.value = 600; osc.connect(gain); gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.2, t); osc.start(t); osc.stop(t + dur / 1000);
      t += dur / 1000;
    };
    morseStr.split("").forEach((ch) => {
      if (ch === ".") { beep(dot); t += dot / 1000; }
      else if (ch === "-") { beep(dot * 3); t += dot / 1000; }
      else if (ch === " ") t += (dot * 2) / 1000;
      else if (ch === "/") t += (dot * 4) / 1000;
    });
    toast("Memutar audio morse…", "info");
  } catch { toast("Browser tidak mendukung audio", "error"); }
}

/* ---------- TOOLS: Base64 ---------- */
function toolBase64() {
  modalBody.innerHTML = `
    <div class="field"><label>Mode</label>
      <select id="b64Mode"><option value="encode">Encode</option><option value="decode">Decode</option></select></div>
    <div class="field"><label>Input</label><textarea id="b64Text" placeholder="Teks…"></textarea></div>
    <button class="btn btn-block" id="b64Btn">🔣 Proses</button>
    <div id="b64Result"></div>`;
  $("#b64Btn").onclick = async () => {
    const text = $("#b64Text").value;
    if (!text.trim()) return toast("Isi input dulu", "error");
    try {
      const d = await api("/api/tools/base64", { text, mode: $("#b64Mode").value });
      if (!d.status) throw new Error(d.message);
      $("#b64Result").innerHTML = `<div class="result-box" style="font-family:monospace">${d.result}</div>
        <div class="dl-links"><button class="btn" id="b64Copy">📋 Salin</button></div>`;
      $("#b64Copy").onclick = () => { navigator.clipboard.writeText(d.result); toast("Disalin!", "success"); };
    } catch (err) { toast(err.message, "error"); }
  };
}

/* ---------- TOOLS: Word Counter ---------- */
function toolCounter() {
  modalBody.innerHTML = `
    <div class="field"><label>Teks</label><textarea id="wcText" oninput="window.__wcUpdate()" placeholder="Ketik / tempel teks…" style="min-height:140px"></textarea></div>
    <div class="result-box" id="wcOut">Kata: 0 · Karakter: 0 · Kalimat: 0 · Paragraf: 0</div>`;
  window.__wcUpdate = () => {
    const t = $("#wcText").value;
    const words = (t.trim().match(/\S+/g) || []).length;
    const sentences = (t.match(/[.!?]+/g) || []).length;
    const paragraphs = t.trim() ? t.trim().split(/\n+/).filter(Boolean).length : 0;
    $("#wcOut").textContent = `Kata: ${words} · Karakter: ${t.length} · Kalimat: ${sentences} · Paragraf: ${paragraphs}`;
  };
}

/* ================= HELPER CANVAS ================= */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" "); let line = ""; let yy = y;
  for (const w of words) {
    const test = line + w + " ";
    if (ctx.measureText(test).width > maxWidth && line !== "") {
      ctx.fillText(line, x, yy); line = w + " "; yy += lineHeight;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* ================= INFO PENGUNJUNG ================= */
async function loadVisitorInfo() {
  try {
    const res = await fetch("/api/info");
    const d = await res.json();
    if (d.status) {
      $("#infoCountry").textContent = d.country + (d.city ? ` (${d.city})` : "");
      $("#infoDevice").textContent = d.device;
      $("#infoBrowser").textContent = d.browser;
      $("#infoOS").textContent = d.os;
    }
  } catch { /* diamkan saja */ }
  // animasi progress bar
  setTimeout(() => { $("#progressBar").style.width = "100%"; }, 300);
}

/* Jam lokal */
function startClock() {
  const el = $("#infoClock");
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };
  tick(); setInterval(tick, 1000);
}

/* ================= TYPING EFFECT ================= */
function typeEffect() {
  const el = $("#typingText");
  const full = el.textContent; let i = 0; el.textContent = "";
  const iv = setInterval(() => {
    el.textContent = full.slice(0, ++i);
    if (i >= full.length) clearInterval(iv);
  }, 45);
}

/* ================= PARTICLES ================= */
function initParticles() {
  const canvas = $("#particles"); const ctx = canvas.getContext("2d");
  let w, h, parts = [];
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize(); addEventListener("resize", resize);
  const colors = ["#a855f7", "#22d3ee", "#ec4899"];
  for (let i = 0; i < 55; i++) {
    parts.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2 + 0.6, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      c: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  (function loop() {
    ctx.clearRect(0, 0, w, h);
    parts.forEach((p) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fillStyle = p.c; ctx.globalAlpha = 0.6; ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })();
}

/* ================= INIT ================= */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderCards();
  loadVisitorInfo();
  startClock();
  typeEffect();
  initParticles();
});
