import test from 'node:test';
import assert from 'node:assert/strict';
import { describeWeatherCode, formatWeatherSummary, getSeasonKey, getSeasonTheme, getWeatherBoxVisual } from '../src/weather.mjs';
import { MEMES } from '../src/memes.mjs';

test('Weather WMO code mapping, effects & formatting', () => {
  assert.equal(describeWeatherCode(0).label, 'Trời quang');
  assert.equal(describeWeatherCode(0).effect, 'sunny');
  assert.equal(describeWeatherCode(2).label, 'Ít mây');
  assert.equal(describeWeatherCode(2).effect, 'cloudy');
  assert.equal(describeWeatherCode(63).label, 'Có mưa');
  assert.equal(describeWeatherCode(63).effect, 'rain');
  assert.equal(describeWeatherCode(95).label, 'Mưa dông');
  assert.equal(describeWeatherCode(95).effect, 'storm');

  for (const eff of ['sunny', 'cloudy', 'rain', 'storm', 'fog']) {
    const vis = getWeatherBoxVisual(eff);
    assert.ok(vis.bg && vis.border && vis.svg.includes('<svg'));
  }

  const w = formatWeatherSummary({ code: 80, tempMin: 24.4, tempMax: 33.6, rainProb: 45 }, 'Đà Lạt');
  assert.equal(w.tempMin, 24);
  assert.equal(w.tempMax, 34);
  assert.equal(w.city, 'Đà Lạt');
  assert.equal(w.effect, 'rain');
  assert.equal(w.text, 'Đà Lạt 24°–34° · Mưa rào · Mưa 45%');

  // Control case: missing data returns null safely
  assert.equal(formatWeatherSummary(null), null);
  assert.equal(formatWeatherSummary({ code: 0 }), null);
});

test('Lunar season mapping covers all 4 Vietnamese seasons & overrides', () => {
  assert.equal(getSeasonKey(1), 'xuan');
  assert.equal(getSeasonKey(3), 'xuan');
  assert.equal(getSeasonKey(4), 'ha');
  assert.equal(getSeasonKey(6), 'ha');
  assert.equal(getSeasonKey(7), 'thu');
  assert.equal(getSeasonKey(9), 'thu');
  assert.equal(getSeasonKey(10), 'dong');
  assert.equal(getSeasonKey(12), 'dong');

  assert.equal(getSeasonTheme(11, 'xuan').name, 'Xuân');
  assert.equal(getSeasonTheme(11, 'ha').name, 'Hạ');
  assert.equal(getSeasonTheme(11, 'thu').name, 'Thu');
  assert.equal(getSeasonTheme(11).name, 'Đông');
});

test('Meme pool has exactly 365 unique concise lines', () => {
  assert.equal(MEMES.length, 365);
  assert.equal(new Set(MEMES).size, 365);
  for (const line of MEMES) {
    assert.ok(line.length >= 15 && line.length <= 115, `Unexpected length (${line.length}): ${line}`);
  }
});
