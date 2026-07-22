/**
 * Helper umum: parsing User-Agent (device & browser) tanpa library tambahan.
 */

function detectBrowser(ua = "") {
  const u = ua.toLowerCase();
  if (u.includes("edg/")) return "Microsoft Edge";
  if (u.includes("opr/") || u.includes("opera")) return "Opera";
  if (u.includes("chrome") || u.includes("crios")) return "Chrome";
  if (u.includes("firefox") || u.includes("fxios")) return "Firefox";
  if (u.includes("safari") && !u.includes("chrome")) return "Safari";
  if (u.includes("bot") || u.includes("spider") || u.includes("crawl")) return "Bot/Crawler";
  return "Unknown";
}

function detectDevice(ua = "") {
  const u = ua.toLowerCase();
  if (/mobile|android|iphone|ipad|ipod|windows phone/.test(u)) {
    return /ipad|tablet/.test(u) ? "Tablet" : "Mobile";
  }
  return "Desktop";
}

function detectOS(ua = "") {
  const u = ua.toLowerCase();
  if (u.includes("windows")) return "Windows";
  if (u.includes("android")) return "Android";
  if (u.includes("iphone") || u.includes("ipad") || u.includes("ios")) return "iOS";
  if (u.includes("mac os")) return "macOS";
  if (u.includes("linux")) return "Linux";
  return "Unknown";
}

module.exports = { detectBrowser, detectDevice, detectOS };
