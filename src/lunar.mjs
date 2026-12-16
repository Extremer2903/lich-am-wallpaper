// Vietnamese Lunar Calendar (Ho Ngoc Duc algorithm, UTC+7), Can Chi, Auspicious Hours (Gio Hoang Dao),
// and countdown to Mung 1 / Ram / Tet Nguyen Dan.

const PI = Math.PI;
const INT = (d) => Math.floor(d);

export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const CHI_HOURS = [
  '23–1', '1–3', '3–5', '5–7', '7–9', '9–11',
  '11–13', '13–15', '15–17', '17–19', '19–21', '21–23'
];
export const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

// Auspicious hours (Gio Hoang Dao) indexed by day's Earthly Branch (Chi 0..11)
// Standard Vietnamese Van Nien calendar table:
// Ty/Ngo -> Ty, Suu, Mao, Ngo, Than, Dau
// Suu/Mui -> Dan, Mao, Ty, Than, Tuat, Hoi
// Dan/Than -> Ty, Suu, Thin, Ty, Mui, Tuat
// Mao/Dau -> Ty, Dan, Mao, Ngo, Mui, Dau
// Thin/Tuat -> Dan, Thin, Ty, Than, Dau, Hoi
// Ty/Hoi -> Suu, Thin, Ngo, Mui, Tuat, Hoi
const HOANG_DAO_BY_CHI = [
  [0, 1, 3, 6, 8, 9],     // 0: Tý
  [2, 3, 5, 8, 10, 11],   // 1: Sửu
  [0, 1, 4, 5, 7, 10],    // 2: Dần
  [0, 2, 3, 6, 7, 9],     // 3: Mão
  [2, 4, 5, 8, 9, 11],    // 4: Thìn
  [1, 4, 6, 7, 10, 11],   // 5: Tỵ
  [0, 1, 3, 6, 8, 9],     // 6: Ngọ
  [2, 3, 5, 8, 10, 11],   // 7: Mùi
  [0, 1, 4, 5, 7, 10],    // 8: Thân
  [0, 2, 3, 6, 7, 9],     // 9: Dậu
  [2, 4, 5, 8, 9, 11],    // 10: Tuất
  [1, 4, 6, 7, 10, 11]    // 11: Hợi
];

export function jdFromDate(dd, mm, yy) {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

export function jdToDate(jd) {
  let a, b, c;
  if (jd > 2299160) {
    a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = INT((4 * c + 3) / 1461);
  const e = c - INT((1461 * d) / 4);
  const m = INT((5 * e + 2) / 153);
  const day = e - INT((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * INT(m / 10);
  const year = b * 100 + d - 4800 + INT(m / 10);
  return { day, month, year };
}

function newMoon(k) {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat;
  if (T < -11) {
    deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  return Jd1 + C1 - deltat;
}

function sunLongitude(jdn) {
  const T = (jdn - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - PI * 2 * INT(L / (PI * 2));
  return L;
}

function getSunLongitude(dayNumber, timeZone) {
  return INT((sunLongitude(dayNumber - 0.5 - timeZone / 24) / PI) * 6);
}

function getNewMoonDay(k, timeZone) {
  return INT(newMoon(k) + 0.5 + timeZone / 24);
}

function getLunarMonth11(yy, timeZone) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) nm = getNewMoonDay(k - 1, timeZone);
  return nm;
}

function getLeapMonthOffset(a11, timeZone) {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolar2Lunar(dd, mm, yy, timeZone = 7) {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) monthStart = getNewMoonDay(k, timeZone);
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let lunarLeap = 0;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) lunarLeap = 1;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap === 1, jd: dayNumber };
}

export function convertLunar2Solar(lunarDay, lunarMonth, lunarYear, lunarLeap = 0, timeZone = 7) {
  let a11, b11;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  let off = lunarMonth - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (lunarLeap && lunarMonth !== leapMonth) return null;
    if (lunarLeap || off >= leapOff) off += 1;
  }
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  const monthStart = getNewMoonDay(k + off, timeZone);
  return jdToDate(monthStart + lunarDay - 1);
}

export function yearCanChi(lunarYear) {
  return CAN[(lunarYear + 6) % 10] + ' ' + CHI[(lunarYear + 8) % 12];
}

export function monthCanChi(lunarMonth, lunarYear) {
  const canIdx = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIdx = (lunarMonth + 1) % 12;
  return CAN[canIdx] + ' ' + CHI[chiIdx];
}

export function dayCanChi(jd) {
  return CAN[(jd + 9) % 10] + ' ' + CHI[(jd + 1) % 12];
}

export function gioHoangDao(jd) {
  const dayChiIdx = (jd + 1) % 12;
  return HOANG_DAO_BY_CHI[dayChiIdx].map((idx) => ({
    chi: CHI[idx],
    range: CHI_HOURS[idx]
  }));
}

export function getLunarMonthName(m, leap) {
  if (m === 1 && !leap) return 'Tháng Giêng';
  if (m === 12 && !leap) return 'Tháng Chạp';
  return `Tháng ${m}${leap ? ' nhuận' : ''}`;
}

/** Find next Mung 1 / Ram / Tet countdown badge for the card. */
export function buildReminderBadge(dd, mm, yy, timeZone = 7) {
  const cur = convertSolar2Lunar(dd, mm, yy, timeZone);
  const jd = cur.jd;

  // Special days today
  if (cur.month === 1 && !cur.leap && cur.day >= 1 && cur.day <= 3) {
    return { kind: 'gold', icon: '🧧', text: `Mùng ${cur.day} Tết ${yearCanChi(cur.year)}` };
  }
  if (cur.day === 1) {
    return { kind: 'gold', icon: '🌙', text: `Hôm nay Mùng 1 ${getLunarMonthName(cur.month, cur.leap)}` };
  }
  if (cur.day === 15) {
    return { kind: 'gold', icon: '🌕', text: `Hôm nay Rằm ${getLunarMonthName(cur.month, cur.leap)}` };
  }

  // Scan forward up to 16 days to find exact days to next Mung 1 or Ram
  let toMung1 = null;
  let toRam = null;
  for (let delta = 1; delta <= 16; delta++) {
    const s = jdToDate(jd + delta);
    const l = convertSolar2Lunar(s.day, s.month, s.year, timeZone);
    if (l.day === 1 && toMung1 === null) toMung1 = delta;
    if (l.day === 15 && toRam === null) toRam = delta;
  }

  // Check countdown to next Tet Nguyen Dan
  const nextTetYear = cur.month === 1 && !cur.leap && cur.day === 1 ? cur.year : cur.year + 1;
  const tetSolar = convertLunar2Solar(1, 1, nextTetYear, 0, timeZone);
  const toTet = tetSolar ? jdFromDate(tetSolar.day, tetSolar.month, tetSolar.year) - jd : 999;

  if (toTet === 1) return { kind: 'gold', icon: '🎆', text: 'Đêm Giao Thừa · Mai Mùng 1 Tết' };
  if (toMung1 !== null && toMung1 <= 3) {
    return { kind: 'amber', icon: '🌙', text: toMung1 === 1 ? 'Mai là Mùng 1' : `Còn ${toMung1} ngày tới Mùng 1` };
  }
  if (toRam !== null && toRam <= 3) {
    return { kind: 'amber', icon: '🌕', text: toRam === 1 ? 'Mai là ngày Rằm' : `Còn ${toRam} ngày tới Rằm` };
  }
  if (toTet > 0 && toTet <= 60) {
    return { kind: 'rose', icon: '🧧', text: `Còn ${toTet} ngày tới Tết ${yearCanChi(nextTetYear)}` };
  }
  if (toRam !== null && (toMung1 === null || toRam < toMung1)) {
    return { kind: 'subtle', icon: '🌕', text: `Rằm: còn ${toRam} ngày` };
  }
  return { kind: 'subtle', icon: '🌙', text: `Mùng 1: còn ${toMung1} ngày` };
}

export function getDayInfo(dd, mm, yy, timeZone = 7) {
  const lunar = convertSolar2Lunar(dd, mm, yy, timeZone);
  const weekdayIdx = (lunar.jd + 1) % 7; // 0 = Sunday
  return {
    solar: { day: dd, month: mm, year: yy, weekday: WEEKDAYS[weekdayIdx] },
    lunar,
    lunarMonthLabel: getLunarMonthName(lunar.month, lunar.leap),
    canChiYear: yearCanChi(lunar.year),
    canChiMonth: monthCanChi(lunar.month, lunar.year),
    canChiDay: dayCanChi(lunar.jd),
    hoangDao: gioHoangDao(lunar.jd),
    badge: buildReminderBadge(dd, mm, yy, timeZone)
  };
}
