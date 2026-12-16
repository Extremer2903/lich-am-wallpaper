// Open-Meteo daily forecast for Ho Chi Minh City (no API key required)
// + Weather visual effects (sunny / cloudy / rain / storm / fog)
// + Full-card Vietnamese Lunar Season backgrounds (Xuân / Hạ / Thu / Đông).

export const HCM_COORDS = {
  name: 'TP.HCM',
  latitude: 10.8231,
  longitude: 106.6297,
  timezone: 'Asia/Ho_Chi_Minh'
};

export function describeWeatherCode(code) {
  const c = Number(code);
  if (c === 0) return { icon: '☀️', label: 'Trời quang', effect: 'sunny' };
  if (c === 1) return { icon: '🌤️', label: 'Nắng nhẹ', effect: 'sunny' };
  if (c === 2) return { icon: '⛅', label: 'Ít mây', effect: 'cloudy' };
  if (c === 3) return { icon: '☁️', label: 'Nhiều mây', effect: 'cloudy' };
  if (c === 45 || c === 48) return { icon: '🌫️', label: 'Sương mù', effect: 'fog' };
  if (c >= 51 && c <= 57) return { icon: '🌦️', label: 'Mưa phùn', effect: 'rain' };
  if (c >= 61 && c <= 65) return { icon: '🌧️', label: 'Có mưa', effect: 'rain' };
  if (c >= 66 && c <= 67) return { icon: '🌧️', label: 'Mưa lạnh', effect: 'rain' };
  if (c >= 71 && c <= 77) return { icon: '❄️', label: 'Tuyết', effect: 'cloudy' };
  if (c >= 80 && c <= 82) return { icon: '🌦️', label: 'Mưa rào', effect: 'rain' };
  if (c >= 85 && c <= 86) return { icon: '❄️', label: 'Mưa tuyết', effect: 'cloudy' };
  if (c >= 95 && c <= 99) return { icon: '⛈️', label: 'Mưa dông', effect: 'storm' };
  return { icon: '🌤️', label: 'Ổn định', effect: 'sunny' };
}

export function formatWeatherSummary(raw, city = HCM_COORDS.name) {
  if (!raw || raw.tempMin == null || raw.tempMax == null) return null;
  const info = describeWeatherCode(raw.code);
  const tMin = Math.round(Number(raw.tempMin));
  const tMax = Math.round(Number(raw.tempMax));
  const rain = raw.rainProb != null ? Math.max(0, Math.min(100, Math.round(Number(raw.rainProb)))) : null;
  const rainPart = rain != null ? ` · Mưa ${rain}%` : '';
  return {
    city,
    icon: info.icon,
    label: info.label,
    effect: info.effect,
    tempMin: tMin,
    tempMax: tMax,
    rainProb: rain,
    text: `${city} ${tMin}°–${tMax}° · ${info.label}${rainPart}`
  };
}

export function getWeatherBoxVisual(effect = 'cloudy') {
  const key = String(effect || 'cloudy').toLowerCase();
  const map = {
    sunny: {
      bg: 'linear-gradient(148deg, rgba(255, 194, 72, 0.36) 0%, rgba(214, 118, 38, 0.30) 58%, rgba(44, 24, 18, 0.74) 100%)',
      border: 'rgba(255, 224, 130, 0.62)',
      svg: `
        <svg class="wbox-svg" viewBox="0 0 270 178" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="sunGlow" cx="80%" cy="28%" r="58%">
              <stop offset="0%" stop-color="#FFF3B0" stop-opacity="0.88"/>
              <stop offset="48%" stop-color="#FFB703" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="#FFB703" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="270" height="178" fill="url(#sunGlow)"/>
          <g transform="translate(210,54)" stroke="#FFE599" stroke-width="2.6" stroke-linecap="round" opacity="0.90">
            <circle cx="0" cy="0" r="22" fill="#FFD166" stroke="none"/>
            <line x1="0" y1="-38" x2="0" y2="-28"/>
            <line x1="0" y1="28" x2="0" y2="38"/>
            <line x1="-38" y1="0" x2="-28" y2="0"/>
            <line x1="28" y1="0" x2="38" y2="0"/>
            <line x1="-27" y1="-27" x2="-20" y2="-20"/>
            <line x1="20" y1="20" x2="27" y2="27"/>
            <line x1="27" y1="-27" x2="20" y2="-20"/>
            <line x1="-20" y1="20" x2="-27" y2="27"/>
          </g>
        </svg>`
    },
    cloudy: {
      bg: 'linear-gradient(148deg, rgba(132, 168, 214, 0.32) 0%, rgba(56, 76, 114, 0.36) 58%, rgba(18, 24, 38, 0.78) 100%)',
      border: 'rgba(196, 222, 255, 0.48)',
      svg: `
        <svg class="wbox-svg" viewBox="0 0 270 178" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <radialGradient id="cloudGlow" cx="82%" cy="24%" r="55%">
              <stop offset="0%" stop-color="#FFE8A3" stop-opacity="0.46"/>
              <stop offset="100%" stop-color="#9AC6FF" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="270" height="178" fill="url(#cloudGlow)"/>
          <circle cx="218" cy="46" r="21" fill="#FFD97D" opacity="0.65"/>
          <g fill="#E6F0FF" opacity="0.58">
            <path d="M162,72 C162,58 174,48 188,50 C194,38 212,35 222,47 C235,47 245,57 245,69 C245,80 235,88 223,88 L178,88 C168,88 162,81 162,72 Z"/>
          </g>
          <g fill="#C9DEFA" opacity="0.26">
            <path d="M98,44 C98,35 106,29 116,30 C121,22 134,20 141,29 C149,29 156,36 156,44 C156,51 149,56 141,56 L110,56 C103,56 98,51 98,44 Z"/>
          </g>
        </svg>`
    },
    rain: {
      bg: 'linear-gradient(155deg, rgba(64, 116, 178, 0.42) 0%, rgba(30, 56, 98, 0.50) 58%, rgba(14, 22, 40, 0.84) 100%)',
      border: 'rgba(138, 198, 255, 0.55)',
      svg: `
        <svg class="wbox-svg" viewBox="0 0 270 178" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g fill="#C6DDF7" opacity="0.56">
            <path d="M154,60 C154,47 166,37 180,39 C187,27 205,25 215,37 C228,37 239,47 239,59 C239,70 229,77 217,77 L170,77 C160,77 154,70 154,60 Z"/>
          </g>
          <g stroke="#8ED1FF" stroke-width="2.6" stroke-linecap="round" opacity="0.78">
            <line x1="170" y1="86" x2="160" y2="112"/>
            <line x1="196" y1="84" x2="186" y2="112"/>
            <line x1="222" y1="86" x2="212" y2="112"/>
            <line x1="246" y1="82" x2="236" y2="108"/>
            <line x1="184" y1="126" x2="174" y2="152"/>
            <line x1="212" y1="128" x2="202" y2="154"/>
            <line x1="238" y1="122" x2="228" y2="148"/>
            <line x1="42" y1="24" x2="34" y2="46"/>
            <line x1="118" y1="30" x2="110" y2="52"/>
          </g>
        </svg>`
    },
    storm: {
      bg: 'linear-gradient(155deg, rgba(72, 62, 122, 0.50) 0%, rgba(32, 34, 68, 0.58) 58%, rgba(14, 14, 28, 0.88) 100%)',
      border: 'rgba(255, 214, 102, 0.58)',
      svg: `
        <svg class="wbox-svg" viewBox="0 0 270 178" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g fill="#AEBBD6" opacity="0.52">
            <path d="M150,58 C150,45 162,35 176,37 C183,25 201,23 211,35 C225,35 236,45 236,57 C236,68 226,75 214,75 L166,75 C156,75 150,68 150,58 Z"/>
          </g>
          <polygon points="204,72 184,112 198,112 186,148 222,98 206,98" fill="#FFD166" opacity="0.92"/>
          <g stroke="#8EC5FF" stroke-width="2.4" stroke-linecap="round" opacity="0.62">
            <line x1="168" y1="84" x2="158" y2="108"/>
            <line x1="234" y1="84" x2="224" y2="110"/>
            <line x1="246" y1="122" x2="236" y2="146"/>
          </g>
        </svg>`
    },
    fog: {
      bg: 'linear-gradient(155deg, rgba(160, 178, 198, 0.34) 0%, rgba(68, 82, 104, 0.38) 58%, rgba(20, 26, 36, 0.80) 100%)',
      border: 'rgba(210, 224, 240, 0.48)',
      svg: `
        <svg class="wbox-svg" viewBox="0 0 270 178" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <g stroke="#DCE8F5" stroke-width="4.5" stroke-linecap="round" opacity="0.34">
            <line x1="120" y1="42" x2="246" y2="42"/>
            <line x1="150" y1="62" x2="254" y2="62"/>
            <line x1="136" y1="132" x2="248" y2="132"/>
            <line x1="168" y1="150" x2="252" y2="150"/>
          </g>
        </svg>`
    }
  };
  return map[key] || map.cloudy;
}

export async function fetchHcmWeather({ latitude = HCM_COORDS.latitude, longitude = HCM_COORDS.longitude, city = HCM_COORDS.name, timeoutMs = 8000 } = {}) {
  const lat = Number.isFinite(Number(latitude)) ? Number(latitude) : HCM_COORDS.latitude;
  const lon = Number.isFinite(Number(longitude)) ? Number(longitude) : HCM_COORDS.longitude;
  const cityLabel = String(city || HCM_COORDS.name).trim() || HCM_COORDS.name;
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=auto&forecast_days=1`;

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) return null;
    const data = await res.json();
    const d = data && data.daily;
    if (!d || !Array.isArray(d.temperature_2m_max) || d.temperature_2m_max.length === 0) return null;
    return formatWeatherSummary({
      code: d.weather_code?.[0],
      tempMin: d.temperature_2m_min?.[0],
      tempMax: d.temperature_2m_max?.[0],
      rainProb: d.precipitation_probability_max?.[0]
    }, cityLabel);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function getSeasonKey(lunarMonth, override = '') {
  const ov = String(override || '').trim().toLowerCase();
  if (['xuan', 'ha', 'thu', 'dong'].includes(ov)) return ov;
  const m = Number(lunarMonth);
  if (m >= 1 && m <= 3) return 'xuan';
  if (m >= 4 && m <= 6) return 'ha';
  if (m >= 7 && m <= 9) return 'thu';
  return 'dong';
}

export function getSeasonTheme(lunarMonth, override = '') {
  const key = getSeasonKey(lunarMonth, override);
  const themes = {
    xuan: {
      key: 'xuan',
      name: 'Xuân',
      icon: '🌸',
      cardBg: 'linear-gradient(148deg, rgba(62, 24, 42, 0.78) 0%, rgba(36, 16, 30, 0.84) 52%, rgba(20, 12, 22, 0.88) 100%)',
      border: 'rgba(255, 198, 212, 0.48)',
      innerBorder: 'rgba(255, 218, 162, 0.18)',
      specular: 'rgba(255, 214, 226, 0.78)',
      accent: '#FFD97D',
      glowTop: 'radial-gradient(ellipse at 18% 12%, rgba(255, 152, 184, 0.30), transparent 56%)',
      glowBottom: 'radial-gradient(ellipse at 82% 88%, rgba(255, 214, 112, 0.24), transparent 54%)',
      svgDecor: `
        <svg class="season-svg" viewBox="0 0 1172 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- Full-card Spring apricot & peach blossom canopy -->
          <path d="M-20,160 Q240,80 510,120 T960,55" fill="none" stroke="rgba(255,210,175,0.16)" stroke-width="5" stroke-linecap="round"/>
          <path d="M260,104 Q360,52 440,34" fill="none" stroke="rgba(255,210,175,0.14)" stroke-width="3" stroke-linecap="round"/>
          <g opacity="0.34">
            <g transform="translate(88,128) scale(1.15)"><circle cx="0" cy="-12" r="8" fill="#FFB7C5"/><circle cx="11" cy="-4" r="8" fill="#FFC8D4"/><circle cx="7" cy="10" r="8" fill="#FFB7C5"/><circle cx="-7" cy="10" r="8" fill="#FFC8D4"/><circle cx="-11" cy="-4" r="8" fill="#FFB7C5"/><circle cx="0" cy="0" r="4" fill="#FFE082"/></g>
            <g transform="translate(420,48) scale(0.95)"><circle cx="0" cy="-12" r="8" fill="#FFE082"/><circle cx="11" cy="-4" r="8" fill="#FFD166"/><circle cx="7" cy="10" r="8" fill="#FFE082"/><circle cx="-7" cy="10" r="8" fill="#FFD166"/><circle cx="-11" cy="-4" r="8" fill="#FFE082"/><circle cx="0" cy="0" r="3.5" fill="#E07A5F"/></g>
            <g transform="translate(770,84) scale(1.05)"><circle cx="0" cy="-12" r="8" fill="#FFB7C5"/><circle cx="11" cy="-4" r="8" fill="#FFC8D4"/><circle cx="7" cy="10" r="8" fill="#FFB7C5"/><circle cx="-7" cy="10" r="8" fill="#FFC8D4"/><circle cx="-11" cy="-4" r="8" fill="#FFB7C5"/><circle cx="0" cy="0" r="4" fill="#FFE082"/></g>
            <g transform="translate(1070,615) scale(1.1)"><circle cx="0" cy="-12" r="8" fill="#FFE082"/><circle cx="11" cy="-4" r="8" fill="#FFD166"/><circle cx="7" cy="10" r="8" fill="#FFE082"/><circle cx="-7" cy="10" r="8" fill="#FFD166"/><circle cx="-11" cy="-4" r="8" fill="#FFE082"/><circle cx="0" cy="0" r="4" fill="#E07A5F"/></g>
            <ellipse cx="220" cy="240" rx="9" ry="4.5" transform="rotate(-24 220 240)" fill="#FFB7C5"/>
            <ellipse cx="560" cy="195" rx="8" ry="4" transform="rotate(28 560 195)" fill="#FFE082"/>
            <ellipse cx="890" cy="260" rx="9" ry="4.5" transform="rotate(-18 890 260)" fill="#FFB7C5"/>
            <ellipse cx="140" cy="605" rx="8" ry="4" transform="rotate(22 140 605)" fill="#FFE082"/>
            <ellipse cx="640" cy="625" rx="9" ry="4.5" transform="rotate(-15 640 625)" fill="#FFB7C5"/>
          </g>
        </svg>`
    },
    ha: {
      key: 'ha',
      name: 'Hạ',
      icon: '🪷',
      cardBg: 'linear-gradient(148deg, rgba(16, 48, 48, 0.78) 0%, rgba(12, 30, 36, 0.84) 55%, rgba(10, 18, 26, 0.88) 100%)',
      border: 'rgba(138, 226, 198, 0.44)',
      innerBorder: 'rgba(244, 213, 141, 0.18)',
      specular: 'rgba(168, 240, 216, 0.72)',
      accent: '#F7D774',
      glowTop: 'radial-gradient(ellipse at 20% 8%, rgba(255, 218, 108, 0.28), transparent 54%)',
      glowBottom: 'radial-gradient(ellipse at 82% 92%, rgba(72, 208, 174, 0.26), transparent 54%)',
      svgDecor: `
        <svg class="season-svg" viewBox="0 0 1172 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- Full-card Summer sunbeams & lotus pond ripples -->
          <polygon points="0,0 260,0 560,680 180,680" fill="rgba(255,224,130,0.06)"/>
          <polygon points="340,0 520,0 840,680 620,680" fill="rgba(255,224,130,0.045)"/>
          <g fill="none" stroke="rgba(138,226,198,0.14)" stroke-width="1.8">
            <ellipse cx="180" cy="610" rx="160" ry="38"/>
            <ellipse cx="990" cy="600" rx="180" ry="42"/>
          </g>
          <g opacity="0.32">
            <g transform="translate(84,606) scale(1.25)">
              <path d="M0,14 C-10,-8 -10,-22 0,-32 C10,-22 10,-8 0,14 Z" fill="#FF9EBB"/>
              <path d="M-5,14 C-22,0 -28,-12 -24,-22 C-12,-17 -5,-5 -5,14 Z" fill="#FFB3C9"/>
              <path d="M5,14 C22,0 28,-12 24,-22 C12,-17 5,-5 5,14 Z" fill="#FFB3C9"/>
            </g>
            <g transform="translate(1070,618) scale(1.05)">
              <path d="M0,14 C-10,-8 -10,-22 0,-32 C10,-22 10,-8 0,14 Z" fill="#FF9EBB"/>
              <path d="M-5,14 C-22,0 -28,-12 -24,-22 C-12,-17 -5,-5 -5,14 Z" fill="#FFB3C9"/>
              <path d="M5,14 C22,0 28,-12 24,-22 C12,-17 5,-5 5,14 Z" fill="#FFB3C9"/>
            </g>
            <circle cx="540" cy="84" r="3.5" fill="#FFD97D"/>
            <circle cx="780" cy="142" r="3" fill="#8AE2C6"/>
          </g>
        </svg>`
    },
    thu: {
      key: 'thu',
      name: 'Thu',
      icon: '🍁',
      cardBg: 'linear-gradient(148deg, rgba(58, 30, 20, 0.80) 0%, rgba(34, 18, 18, 0.85) 55%, rgba(18, 12, 16, 0.88) 100%)',
      border: 'rgba(244, 180, 108, 0.48)',
      innerBorder: 'rgba(244, 213, 141, 0.18)',
      specular: 'rgba(255, 208, 148, 0.74)',
      accent: '#F6C270',
      glowTop: 'radial-gradient(ellipse at 24% 12%, rgba(244, 162, 97, 0.30), transparent 56%)',
      glowBottom: 'radial-gradient(ellipse at 82% 88%, rgba(233, 196, 106, 0.22), transparent 54%)',
      svgDecor: `
        <svg class="season-svg" viewBox="0 0 1172 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- Full-card Autumn harvest moon halo & drifting maple leaves -->
          <circle cx="585" cy="110" r="140" fill="rgba(255,216,138,0.08)"/>
          <circle cx="585" cy="110" r="78" fill="rgba(255,224,158,0.09)"/>
          <g opacity="0.36">
            <g transform="translate(110,90) scale(1.2) rotate(-20)" fill="#E76F51"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
            <g transform="translate(470,68) scale(0.95) rotate(28)" fill="#F4A261"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
            <g transform="translate(820,136) scale(1.1) rotate(-32)" fill="#E9C46A"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
            <g transform="translate(190,612) scale(1.1) rotate(18)" fill="#F4A261"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
            <g transform="translate(1050,606) scale(1.25) rotate(-18)" fill="#E76F51"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
            <g transform="translate(650,636) scale(0.85) rotate(40)" fill="#E9C46A"><path d="M0,-14 L4,-4 L14,-6 L6,2 L10,12 L0,6 L-10,12 L-6,2 L-14,-6 L-4,-4 Z"/></g>
          </g>
        </svg>`
    },
    dong: {
      key: 'dong',
      name: 'Đông',
      icon: '❄️',
      cardBg: 'linear-gradient(150deg, rgba(22, 36, 62, 0.80) 0%, rgba(16, 24, 44, 0.85) 55%, rgba(11, 15, 28, 0.90) 100%)',
      border: 'rgba(186, 224, 255, 0.44)',
      innerBorder: 'rgba(244, 213, 141, 0.18)',
      specular: 'rgba(210, 236, 255, 0.78)',
      accent: '#F4D58D',
      glowTop: 'radial-gradient(ellipse at 22% 10%, rgba(146, 206, 255, 0.28), transparent 56%)',
      glowBottom: 'radial-gradient(ellipse at 82% 92%, rgba(180, 218, 255, 0.20), transparent 52%)',
      svgDecor: `
        <svg class="season-svg" viewBox="0 0 1172 680" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <!-- Full-card Winter crystal snowfall & frost aurora -->
          <defs>
            <linearGradient id="frostBand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#B8E0FF" stop-opacity="0.14"/>
              <stop offset="50%" stop-color="#E4F2FF" stop-opacity="0.04"/>
              <stop offset="100%" stop-color="#8EC5FF" stop-opacity="0.12"/>
            </linearGradient>
          </defs>
          <path d="M0,120 Q340,40 680,130 T1172,95 L1172,0 L0,0 Z" fill="url(#frostBand)"/>
          <g opacity="0.34" stroke="#D8EEFF" stroke-linecap="round" fill="none">
            <g transform="translate(96,86) scale(1.15)" stroke-width="2"><line x1="0" y1="-24" x2="0" y2="24"/><line x1="-21" y1="-12" x2="21" y2="12"/><line x1="-21" y1="12" x2="21" y2="-12"/><path d="M-5,-16 L0,-11 L5,-16 M-5,16 L0,11 L5,16"/><circle cx="0" cy="0" r="3.5" fill="#EAF5FF"/></g>
            <g transform="translate(520,62) scale(0.9)" stroke-width="2"><line x1="0" y1="-22" x2="0" y2="22"/><line x1="-19" y1="-11" x2="19" y2="11"/><line x1="-19" y1="11" x2="19" y2="-11"/><circle cx="0" cy="0" r="3" fill="#EAF5FF"/></g>
            <g transform="translate(835,112) scale(1.05)" stroke-width="2"><line x1="0" y1="-22" x2="0" y2="22"/><line x1="-19" y1="-11" x2="19" y2="11"/><line x1="-19" y1="11" x2="19" y2="-11"/><path d="M-4,-15 L0,-11 L4,-15 M-4,15 L0,11 L4,15"/></g>
            <g transform="translate(150,618) scale(0.95)" stroke-width="2"><line x1="0" y1="-20" x2="0" y2="20"/><line x1="-17" y1="-10" x2="17" y2="10"/><line x1="-17" y1="10" x2="17" y2="-10"/></g>
            <g transform="translate(1068,610) scale(1.1)" stroke-width="2"><line x1="0" y1="-22" x2="0" y2="22"/><line x1="-19" y1="-11" x2="19" y2="11"/><line x1="-19" y1="11" x2="19" y2="-11"/><circle cx="0" cy="0" r="3" fill="#EAF5FF"/></g>
          </g>
          <g fill="#E4F3FF" opacity="0.36">
            <circle cx="240" cy="48" r="3.5"/><circle cx="370" cy="148" r="2.5"/><circle cx="660" cy="96" r="3"/>
            <circle cx="745" cy="220" r="2.2"/><circle cx="290" cy="240" r="2.5"/><circle cx="960" cy="260" r="3"/>
            <circle cx="80" cy="340" r="2.4"/><circle cx="1115" cy="330" r="2.8"/><circle cx="420" cy="635" r="3"/>
            <circle cx="790" cy="628" r="2.5"/><circle cx="950" cy="645" r="2.2"/><circle cx="590" cy="610" r="2"/>
          </g>
        </svg>`
    }
  };
  return themes[key];
}
