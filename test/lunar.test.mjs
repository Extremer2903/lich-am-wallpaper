import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  convertSolar2Lunar,
  convertLunar2Solar,
  yearCanChi,
  dayCanChi,
  gioHoangDao,
  getDayInfo
} from '../src/lunar.mjs';
import { memeForJd, MEMES } from '../src/memes.mjs';

describe('Vietnamese Lunar Calendar accuracy (Ho Ngoc Duc, UTC+7)', () => {
  it('matches known Tet Nguyen Dan dates 2024–2027', () => {
    const tets = [
      [10, 2, 2024, 2024, 'Giáp Thìn'],
      [29, 1, 2025, 2025, 'Ất Tỵ'],
      [17, 2, 2026, 2026, 'Bính Ngọ'],
      [6, 2, 2027, 2027, 'Đinh Mùi']
    ];
    for (const [d, m, y, ly, cc] of tets) {
      const l = convertSolar2Lunar(d, m, y, 7);
      assert.equal(l.day, 1, `${d}/${m}/${y}`);
      assert.equal(l.month, 1, `${d}/${m}/${y}`);
      assert.equal(l.year, ly, `${d}/${m}/${y}`);
      assert.equal(l.leap, false);
      assert.equal(yearCanChi(l.year), cc);
      const back = convertLunar2Solar(1, 1, ly, 0, 7);
      assert.deepEqual(back, { day: d, month: m, year: y });
    }
  });

  it('detects leap month 6 in 2025 (25/07/2025 = 01/06 nhuận Ất Tỵ)', () => {
    const l = convertSolar2Lunar(25, 7, 2025, 7);
    assert.equal(l.day, 1);
    assert.equal(l.month, 6);
    assert.equal(l.leap, true);
    assert.equal(l.year, 2025);
  });

  it('2026-12-16 produces valid lunar date, Can Chi, 6 auspicious hours, and badge', () => {
    const info = getDayInfo(16, 12, 2026, 7);
    assert.equal(info.solar.weekday, 'Thứ Tư');
    assert.equal(info.lunar.year, 2026);
    assert.equal(info.canChiYear, 'Bính Ngọ');
    assert.equal(info.hoangDao.length, 6);
    assert.ok(info.badge.text.length > 0);
    // Round-trip solar -> lunar -> solar
    const back = convertLunar2Solar(info.lunar.day, info.lunar.month, info.lunar.year, info.lunar.leap ? 1 : 0, 7);
    assert.deepEqual(back, { day: 16, month: 12, year: 2026 });
  });

  it('round-trips every day of 2026 without error', () => {
    const d = new Date(Date.UTC(2026, 0, 1));
    let count = 0;
    while (d.getUTCFullYear() === 2026) {
      const dd = d.getUTCDate();
      const mm = d.getUTCMonth() + 1;
      const yy = d.getUTCFullYear();
      const l = convertSolar2Lunar(dd, mm, yy, 7);
      const back = convertLunar2Solar(l.day, l.month, l.year, l.leap ? 1 : 0, 7);
      assert.deepEqual(back, { day: dd, month: mm, year: yy }, `${dd}/${mm}/${yy}`);
      assert.equal(gioHoangDao(l.jd).length, 6);
      assert.ok(dayCanChi(l.jd).includes(' '));
      d.setUTCDate(d.getUTCDate() + 1);
      count++;
    }
    assert.equal(count, 365);
  });

  it('meme rotation covers pool deterministically', () => {
    assert.ok(MEMES.length >= 40);
    const m1 = memeForJd(2461000);
    const m2 = memeForJd(2461001);
    assert.notEqual(m1, m2);
  });
});
