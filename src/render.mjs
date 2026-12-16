// Renders iPhone 12 Pro Max (1284x2778) Liquid Glass Vietnamese Lunar Calendar card:
// - out/overlay.png : 100% transparent background PNG (for iOS Shortcuts Overlay Image on wife's photos)
// - out/preview.png : simulated iPhone 12 Pro Max Lock Screen preview so the owner can inspect proportions
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { getDayInfo } from './lunar.mjs';
import { memeForJd } from './memes.mjs';
import { fetchHcmWeather, getSeasonTheme, getWeatherBoxVisual } from './weather.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function nowVnParts() {
  const vn = new Date(Date.now() + 7 * 3600000);
  return { day: vn.getUTCDate(), month: vn.getUTCMonth() + 1, year: vn.getUTCFullYear() };
}

function parseDateArg(arg) {
  if (!arg) return nowVnParts();
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(arg.trim());
  if (!m) throw new Error('Invalid --date format, expected YYYY-MM-DD');
  return { year: +m[1], month: +m[2], day: +m[3] };
}

function findChrome() {
  const envBin = process.env.CHROME_PATH;
  if (envBin && fs.existsSync(envBin)) return envBin;
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('No Chrome/Chromium/Edge binary found for PNG rendering');
}

function badgePalette(kind) {
  if (kind === 'gold') {
    return {
      bg: 'rgba(245, 198, 86, 0.24)',
      border: 'rgba(255, 224, 138, 0.55)',
      color: '#FFE79A'
    };
  }
  if (kind === 'amber') {
    return {
      bg: 'rgba(255, 169, 77, 0.22)',
      border: 'rgba(255, 198, 128, 0.50)',
      color: '#FFD59E'
    };
  }
  if (kind === 'rose') {
    return {
      bg: 'rgba(255, 107, 129, 0.22)',
      border: 'rgba(255, 158, 173, 0.50)',
      color: '#FFC0CB'
    };
  }
  return {
    bg: 'rgba(255, 255, 255, 0.12)',
    border: 'rgba(255, 255, 255, 0.22)',
    color: 'rgba(255, 255, 255, 0.90)'
  };
}

const CHI_FILE = {
  'Tý': 'ty', 'Sửu': 'suu', 'Dần': 'dan', 'Mão': 'mao',
  'Thìn': 'thin', 'Tỵ': 'ty2', 'Ngọ': 'ngo', 'Mùi': 'mui',
  'Thân': 'than', 'Dậu': 'dau', 'Tuất': 'tuat', 'Hợi': 'hoi'
};

const dongHoCache = new Map();
function dongHoDataUri(chi) {
  const key = CHI_FILE[chi];
  if (!key) return '';
  if (dongHoCache.has(key)) return dongHoCache.get(key);
  const p = path.join(ROOT, 'assets', 'dongho', `${key}.png`);
  if (!fs.existsSync(p)) return '';
  const uri = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
  dongHoCache.set(key, uri);
  return uri;
}

export function buildHtml(info, meme, { preview = false, position = 'bottom', weather = null, seasonOverride = '' } = {}) {
  const pad2 = (n) => String(n).padStart(2, '0');
  const bp = badgePalette(info.badge.kind);
  const season = getSeasonTheme(info.lunar.month, seasonOverride);
  const wEffect = weather ? weather.effect : 'cloudy';
  const wVis = getWeatherBoxVisual(wEffect);
  const lunarDayStr = pad2(info.lunar.day);
  const lunarMonthNum = pad2(info.lunar.month) + (info.lunar.leap ? 'N' : '');
  const solarShort = `${info.solar.weekday}, ${pad2(info.solar.day)} tháng ${info.solar.month}`;

  // Safe placement for iPhone 12 Pro Max (1284x2778):
  // - bottom (default): sits cleanly above flashlight/camera buttons (~295px from bottom),
  //   leaving top ~1820px completely clear for iOS clock + wife's portrait face!
  // - middle: sits just below iOS Lock Screen clock (~960px from top)
  const cardPositionCss = position === 'middle'
    ? 'top: 960px;'
    : 'bottom: 295px;';

  const weatherBoxHtml = `
        <div class="weather-box">
          ${wVis.svg}
          <div class="wbox-content">
            <div class="wbox-city">${esc(weather ? weather.city : 'TP.HCM')}</div>
            <div class="wbox-temp">${weather ? `${weather.tempMin}°–${weather.tempMax}°` : '--°'}</div>
            <div class="wbox-cond">${esc(weather ? weather.label : 'Đang cập nhật')}</div>
            <div class="wbox-rain">${weather && weather.rainProb != null ? `💧 ${weather.rainProb}%` : ''}</div>
          </div>
        </div>`;

  const hoursHtml = info.hoangDao.map((h) => {
    const imgUri = dongHoDataUri(h.chi);
    return `
    <div class="plaque">
      <div class="plaque-inner">
        <div class="plaque-art">
          ${imgUri ? `<img src="${imgUri}" alt="${esc(h.chi)}" />` : ''}
        </div>
        <div class="plaque-chi">${esc(h.chi)}</div>
        <div class="plaque-time">${esc(h.range)}h</div>
      </div>
    </div>`;
  }).join('');

  const previewChrome = preview ? `
    <div class="mock-bg"></div>
    <div class="mock-portrait-hint">
      <div class="hint-circle"></div>
      <div class="hint-label">Vùng ảnh vợ anh hiển thị thoáng (không bị che mặt)</div>
    </div>
    <div class="mock-status">
      <span>16:30</span>
      <span class="mock-icons">5G · 88%</span>
    </div>
    <div class="mock-clock">
      <div class="mock-date">${esc(solarShort)}</div>
      <div class="mock-time">08:30</div>
    </div>
    <div class="mock-bottom-btns">
      <div class="circle-btn">🔦</div>
      <div class="circle-btn">📷</div>
    </div>
    <div class="mock-homebar"></div>
  ` : '';

  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1284px;
    height: 2778px;
    overflow: hidden;
    background: transparent;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    color: #ffffff;
  }
  .canvas {
    position: relative;
    width: 1284px;
    height: 2778px;
    background: transparent;
  }

  /* Preview-only simulated Lock Screen backdrop */
  .mock-bg {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 24% 22%, rgba(255, 168, 198, 0.34), transparent 46%),
      radial-gradient(circle at 78% 36%, rgba(124, 152, 255, 0.30), transparent 52%),
      radial-gradient(circle at 50% 82%, rgba(255, 196, 130, 0.22), transparent 48%),
      linear-gradient(168deg, #1b1f33 0%, #27223a 48%, #161824 100%);
  }
  .mock-portrait-hint {
    position: absolute;
    left: 50%;
    top: 1020px;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    opacity: 0.42;
  }
  .hint-circle {
    width: 340px;
    height: 340px;
    border-radius: 50%;
    border: 3px dashed rgba(255, 255, 255, 0.42);
    background: radial-gradient(circle, rgba(255,255,255,0.08), transparent 70%);
  }
  .hint-label {
    font-size: 30px;
    font-weight: 500;
    letter-spacing: 0.3px;
    color: rgba(255, 255, 255, 0.85);
    text-align: center;
  }
  .mock-status {
    position: absolute;
    top: 46px;
    left: 84px;
    right: 84px;
    display: flex;
    justify-content: space-between;
    font-size: 34px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.92);
  }
  .mock-clock {
    position: absolute;
    top: 230px;
    left: 0;
    right: 0;
    text-align: center;
  }
  .mock-date {
    font-size: 52px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.90);
    margin-bottom: 6px;
  }
  .mock-time {
    font-size: 256px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -6px;
    color: rgba(255, 255, 255, 0.94);
    text-shadow: 0 10px 36px rgba(0, 0, 0, 0.25);
  }
  .mock-bottom-btns {
    position: absolute;
    bottom: 120px;
    left: 118px;
    right: 118px;
    display: flex;
    justify-content: space-between;
  }
  .circle-btn {
    width: 136px;
    height: 136px;
    border-radius: 50%;
    background: rgba(20, 22, 32, 0.48);
    border: 1.5px solid rgba(255, 255, 255, 0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 52px;
  }
  .mock-homebar {
    position: absolute;
    bottom: 26px;
    left: 50%;
    transform: translateX(-50%);
    width: 440px;
    height: 15px;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.85);
  }

  /* Liquid Glass Lunar Card — Traditional East Asian × Modern iOS Glass × Seasonal Mood */
  .card {
    position: absolute;
    left: 56px;
    right: 56px;
    ${cardPositionCss}
    padding: 32px 38px 28px;
    border-radius: 52px;
    overflow: hidden;
    background:
      ${season.glowTop},
      ${season.glowBottom},
      ${season.cardBg};
    border: 1.8px solid ${season.border};
    box-shadow:
      0 28px 64px rgba(0, 0, 0, 0.48),
      inset 0 2px 0 rgba(255, 240, 200, 0.28),
      inset 0 -1px 0 rgba(244, 213, 141, 0.12);
    backdrop-filter: blur(28px) saturate(160%);
  }

  /* Soft top specular reflection tinted by season */
  .card::before {
    content: "";
    position: absolute;
    top: 0;
    left: 44px;
    right: 44px;
    height: 2px;
    background: linear-gradient(90deg, transparent, ${season.specular}, transparent);
    border-radius: 2px;
    z-index: 2;
  }

  /* Subtle inner traditional hairline frame */
  .card::after {
    content: "";
    position: absolute;
    inset: 10px;
    border-radius: 42px;
    border: 1px solid ${season.innerBorder};
    pointer-events: none;
    z-index: 2;
  }

  .season-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }

  .card-content {
    position: relative;
    z-index: 1;
  }

  .header {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: 22px;
  }
  .header-left {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
  }
  .lunar-main {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .lunar-date-box {
    display: flex;
    align-items: baseline;
    gap: 2px;
  }
  .lunar-num {
    font-family: Georgia, "Palatino Linotype", "Times New Roman", serif;
    font-size: 98px;
    font-weight: 700;
    line-height: 0.90;
    letter-spacing: -2px;
    background: linear-gradient(180deg, #FFFDF5 0%, #F4D58D 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .lunar-slash {
    font-family: Georgia, "Palatino Linotype", serif;
    font-size: 44px;
    font-weight: 500;
    color: rgba(244, 213, 141, 0.56);
    margin-left: 2px;
  }
  .lunar-meta {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .lunar-title {
    font-size: 33px;
    font-weight: 600;
    color: rgba(255, 252, 245, 0.96);
    letter-spacing: -0.2px;
    white-space: nowrap;
  }
  .lunar-sub {
    font-size: 25px;
    font-weight: 400;
    color: rgba(244, 228, 198, 0.76);
    white-space: nowrap;
  }
  .badge-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .badge {
    flex-shrink: 0;
    padding: 9px 20px;
    border-radius: 999px;
    background: ${bp.bg};
    border: 1.5px solid ${bp.border};
    color: ${bp.color};
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 0.1px;
    white-space: nowrap;
  }
  .season-pill {
    flex-shrink: 0;
    padding: 9px 18px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1.2px solid rgba(255, 255, 255, 0.18);
    color: ${season.accent};
    font-size: 22px;
    font-weight: 600;
    white-space: nowrap;
  }

  /* Expanded Weather Box (top-right, 1.5x wider) with live weather SVG visual effect */
  .weather-box {
    position: relative;
    width: 270px;
    height: 178px;
    flex-shrink: 0;
    border-radius: 30px;
    overflow: hidden;
    background: ${wVis.bg};
    border: 1.6px solid ${wVis.border};
    box-shadow:
      0 10px 24px rgba(0, 0, 0, 0.34),
      inset 0 1.5px 0 rgba(255, 255, 255, 0.32);
  }
  .wbox-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }
  .wbox-content {
    position: relative;
    z-index: 1;
    height: 100%;
    padding: 16px 18px 15px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .wbox-city {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.5px;
    color: rgba(255, 252, 245, 0.92);
    text-transform: uppercase;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 170px;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
  }
  .wbox-temp {
    font-size: 42px;
    font-weight: 700;
    line-height: 1.05;
    color: #FFFFFF;
    font-variant-numeric: tabular-nums;
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.48);
    margin-top: 4px;
  }
  .wbox-cond {
    font-size: 22px;
    font-weight: 600;
    color: rgba(255, 252, 245, 0.94);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
  }
  .wbox-rain {
    font-size: 21px;
    font-weight: 600;
    color: #B8E2FF;
    text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
  }

  .divider {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 22px 0 18px;
  }
  .divider-line {
    flex: 1;
    height: 1.2px;
    background: linear-gradient(90deg, transparent, rgba(244, 213, 141, 0.34), transparent);
  }
  .divider-label {
    font-size: 21px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: #F4D58D;
    white-space: nowrap;
  }
  .divider-simple {
    height: 1.2px;
    margin: 20px 0 18px;
    background: linear-gradient(90deg, transparent, rgba(244, 213, 141, 0.28), transparent);
  }

  /* Traditional 6-plaque row with Dong Ho woodblock zodiac prints */
  .hours-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 12px;
  }
  .plaque {
    position: relative;
    padding: 4px;
    border-radius: 22px;
    background: linear-gradient(
      180deg,
      rgba(244, 213, 141, 0.16) 0%,
      rgba(138, 38, 38, 0.16) 55%,
      rgba(24, 18, 26, 0.58) 100%
    );
    border: 1.4px solid rgba(244, 213, 141, 0.42);
    box-shadow:
      inset 0 1px 0 rgba(255, 236, 188, 0.25),
      0 6px 16px rgba(0, 0, 0, 0.28);
  }
  .plaque-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 10px 6px 11px;
    border-radius: 18px;
    border: 1px solid rgba(244, 213, 141, 0.18);
    background: linear-gradient(180deg, rgba(255, 244, 214, 0.04), rgba(0, 0, 0, 0.22));
  }
  .plaque-art {
    width: 118px;
    height: 118px;
    border-radius: 15px;
    overflow: hidden;
    border: 1.6px solid rgba(244, 213, 141, 0.62);
    background: #F4E7C8;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.36);
    margin-bottom: 2px;
  }
  .plaque-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .plaque-chi {
    font-family: Georgia, "Palatino Linotype", "Times New Roman", serif;
    font-size: 27px;
    font-weight: 700;
    color: #FFF5DC;
    letter-spacing: 0.2px;
    line-height: 1.12;
  }
  .plaque-time {
    font-size: 21px;
    font-weight: 500;
    color: rgba(244, 213, 141, 0.88);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.2px;
  }

  .meme {
    font-size: 28px;
    line-height: 1.38;
    font-weight: 450;
    color: rgba(255, 250, 240, 0.88);
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .meme-quote {
    font-family: Georgia, serif;
    color: #F4D58D;
    font-size: 38px;
    line-height: 1;
    flex-shrink: 0;
  }
</style>
</head>
<body>
  <div class="canvas">
    ${previewChrome}
    <section class="card">
      ${season.svgDecor}
      <div class="card-content">
        <div class="header">
          <div class="header-left">
            <div class="lunar-main">
              <div class="lunar-date-box">
                <div class="lunar-num">${esc(lunarDayStr)}</div>
                <div class="lunar-slash">/${esc(lunarMonthNum)}</div>
              </div>
              <div class="lunar-meta">
                <div class="lunar-title">${esc(info.lunarMonthLabel)} Âm · ${esc(info.canChiYear)}</div>
                <div class="lunar-sub">Ngày ${esc(info.canChiDay)} · Tháng ${esc(info.canChiMonth)}</div>
              </div>
            </div>
            <div class="badge-row">
              <div class="badge">${esc(info.badge.icon)} ${esc(info.badge.text)}</div>
              <div class="season-pill">${esc(season.icon)} Mùa ${esc(season.name)}</div>
            </div>
          </div>
          ${weatherBoxHtml}
        </div>

        <div class="divider">
          <div class="divider-line"></div>
          <div class="divider-label">❖ Giờ Hoàng Đạo ❖</div>
          <div class="divider-line"></div>
        </div>

        <div class="hours-grid">
          ${hoursHtml}
        </div>

        <div class="divider-simple"></div>

        <div class="meme">
          <span class="meme-quote">“</span>
          <span>${esc(meme)}</span>
        </div>
      </div>
    </section>
  </div>
</body>
</html>`;
}

function renderHtmlToPng(html, outPng) {
  const chrome = findChrome();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lich-am-'));
  const htmlPath = path.join(tmpDir, 'card.html');
  fs.writeFileSync(htmlPath, html, 'utf8');
  fs.mkdirSync(path.dirname(outPng), { recursive: true });
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  try {
    execFileSync(chrome, [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      '--force-device-scale-factor=1',
      '--window-size=1284,2778',
      '--screenshot=' + outPng,
      fileUrl
    ], { stdio: 'pipe', timeout: 30000 });
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

// CLI execution
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const getArg = (prefix, fallback = '') => {
    const found = args.find((a) => a.startsWith(prefix));
    return found ? found.slice(prefix.length) : fallback;
  };
  const dateArg = getArg('--date=');
  const posArg = getArg('--pos=', 'bottom');
  const seasonArg = getArg('--season=');
  const latArg = getArg('--lat=');
  const lonArg = getArg('--lon=');
  const cityArg = getArg('--city=');
  const effectOverride = getArg('--weather-effect=');
  const wantPreview = args.includes('--preview');
  const skipWeather = args.includes('--no-weather');

  const d = parseDateArg(dateArg);
  const info = getDayInfo(d.day, d.month, d.year, 7);
  const meme = memeForJd(info.lunar.jd);
  let weather = skipWeather
    ? null
    : await fetchHcmWeather({
        latitude: latArg || undefined,
        longitude: lonArg || undefined,
        city: cityArg || undefined
      });
  if (weather && effectOverride) {
    weather = { ...weather, effect: effectOverride };
  }
  const season = getSeasonTheme(info.lunar.month, seasonArg);

  const outDir = path.join(ROOT, 'out');
  const overlayPng = path.join(outDir, 'overlay.png');
  renderHtmlToPng(buildHtml(info, meme, { preview: false, position: posArg, weather, seasonOverride: seasonArg }), overlayPng);
  console.log('Rendered overlay:', overlayPng, fs.statSync(overlayPng).size, 'bytes');

  if (wantPreview) {
    const previewPng = path.join(outDir, 'preview.png');
    renderHtmlToPng(buildHtml(info, meme, { preview: true, position: posArg, weather, seasonOverride: seasonArg }), previewPng);
    console.log('Rendered preview:', previewPng, fs.statSync(previewPng).size, 'bytes');
  }

  // Write JSON metadata too (useful for debugging / Shortcuts)
  fs.writeFileSync(path.join(outDir, 'today.json'), JSON.stringify({ info, meme, weather, season: season.key }, null, 2), 'utf8');
}
