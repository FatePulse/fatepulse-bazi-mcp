import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateBasicBazi } from '@fatepulse/bazi-engine';

function pillarsOf(chart) {
  return [
    chart.pillars.year.ganZhi,
    chart.pillars.month.ganZhi,
    chart.pillars.day.ganZhi,
    chart.pillars.hour?.ganZhi ?? null,
  ];
}

test('公曆四柱 + 真太陽時：1998-12-13 12:00 北京', () => {
  const chart = calculateBasicBazi({
    year: 1998, month: 12, day: 13, hour: 12, minute: 0, longitude: 116.39, timezone: 8,
  });
  assert.deepEqual(pillarsOf(chart), ['戊寅', '甲子', '甲午', '庚午']);
  assert.equal(chart.metadata.trueSolarTimeApplied, true);
  assert.equal(chart.pillars.year.stemTenGod, '偏財');
  assert.equal(chart.solarTimeInfo?.timezoneResolution, 'FIXED_OFFSET');
});

test('公曆四柱 + 真太陽時：1990-05-17 14:30 東經 116.4', () => {
  const chart = calculateBasicBazi({
    year: 1990, month: 5, day: 17, hour: 14, minute: 30, longitude: 116.4, timezone: 8,
  });
  assert.deepEqual(pillarsOf(chart), ['庚午', '辛巳', '壬午', '丁未']);
});

test('換日口徑：23:30 在兩種模式下日柱不同', () => {
  const midnight = calculateBasicBazi({
    year: 2000, month: 1, day: 1, hour: 23, minute: 30, dayBoundaryMode: 'MIDNIGHT_00',
  });
  const ziHour = calculateBasicBazi({
    year: 2000, month: 1, day: 1, hour: 23, minute: 30, dayBoundaryMode: 'ZI_HOUR_23',
  });
  assert.deepEqual(pillarsOf(midnight), ['己卯', '丙子', '戊午', '甲子']);
  assert.deepEqual(pillarsOf(ziHour), ['己卯', '丙子', '己未', '甲子']);
});

test('立春換年邊界：2024-02-04 16:00 / 17:00', () => {
  const before = calculateBasicBazi({ year: 2024, month: 2, day: 4, hour: 16, minute: 0 });
  const after = calculateBasicBazi({ year: 2024, month: 2, day: 4, hour: 17, minute: 0 });
  assert.deepEqual(pillarsOf(before), ['癸卯', '乙丑', '戊戌', '庚申']);
  assert.deepEqual(pillarsOf(after), ['甲辰', '丙寅', '戊戌', '辛酉']);
});

test('農曆閏月輸入：2023 閏二月初一 → 公曆 2023-03-22', () => {
  const chart = calculateBasicBazi({
    year: 2023, month: 2, day: 1, hour: 12, calendarType: 'lunar', isLeapMonth: true,
  });
  assert.equal(chart.calendar.solarDate, '2023-03-22');
  assert.equal(chart.calendar.lunar.isLeapMonth, true);
});

test('基礎地支關係：子午沖', () => {
  const chart = calculateBasicBazi({ year: 1998, month: 12, day: 13, hour: 12, minute: 0 });
  assert.ok(chart.interactions.some((r) => r.type === 'CLASH' && r.branches.includes('子') && r.branches.includes('午')));
  assert.ok(chart.interactions.every((r) => typeof r.id === 'string'));
});

test('未知出生時辰：時柱爲 null 且仍可排前三柱', () => {
  const chart = calculateBasicBazi({ year: 1990, month: 5, day: 17 });
  assert.equal(chart.pillars.hour, null);
  assert.equal(chart.pillars.day.ganZhi, '壬午');
  assert.equal(chart.metadata.trueSolarTimeApplied, false);
});

test('IANA 夏令時邊界：2024-03-10 02:30 紐約', () => {
  const chart = calculateBasicBazi({
    year: 2024, month: 3, day: 10, hour: 2, minute: 30, longitude: -74.006, timezoneId: 'America/New_York',
  });
  assert.equal(chart.solarTimeInfo?.timezoneResolution, 'GAP_SHIFTED');
  assert.ok(chart.solarTimeInfo?.trueSolarDateTime.includes('02:23'));
});

test('拒絕非法日期與缺少時區', () => {
  assert.throws(() => calculateBasicBazi({ year: 2024, month: 2, day: 30, hour: 12 }), /日期無效/);
  assert.throws(
    () => calculateBasicBazi({ year: 2024, month: 1, day: 1, hour: 12, longitude: 116.4 }),
    /timezoneId 或 timezone/,
  );
});
