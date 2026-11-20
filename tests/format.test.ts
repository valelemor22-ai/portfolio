import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatDateRange,
  formatYearMonth,
  isValidIsoYearMonth,
  parseIsoYearMonth,
} from '../src/i18n/format.ts';

test('parseIsoYearMonth and isValidIsoYearMonth validate YYYY-MM strictly', () => {
  assert.deepEqual(parseIsoYearMonth('2024-01'), { year: 2024, month: 1 });
  assert.deepEqual(parseIsoYearMonth('2026-12'), { year: 2026, month: 12 });

  assert.equal(isValidIsoYearMonth('2025-06'), true);
  assert.equal(isValidIsoYearMonth('2025-00'), false);
  assert.equal(isValidIsoYearMonth('2025-13'), false);
  assert.equal(isValidIsoYearMonth('2025-6'), false);
  assert.equal(isValidIsoYearMonth('2025/06'), false);
  assert.equal(isValidIsoYearMonth('1969-12'), false);
  assert.equal(isValidIsoYearMonth('invalid'), false);
});

test('formatYearMonth formats localized dates deterministically in UTC via Intl', () => {
  const es = formatYearMonth('2024-01', 'es');
  const en = formatYearMonth('2024-01', 'en');

  assert.match(es, /2024/);
  assert.match(en, /Jan\s+2024/);
});

test('formatDateRange formats closed and ongoing ranges in ES and EN', () => {
  const ongoingEs = formatDateRange('2024-01', null, 'es');
  const ongoingEn = formatDateRange('2024-01', null, 'en');
  assert.match(ongoingEs, /2024.*– Actualidad$/);
  assert.match(ongoingEn, /^Jan 2024 – Present$/);

  const closedEn = formatDateRange('2022-03', '2023-12', 'en');
  assert.equal(closedEn, 'Mar 2022 – Dec 2023');

  const closedEs = formatDateRange('2022-03', '2023-12', 'es');
  assert.match(closedEs, /2022.*–.*2023/);
});

test('formatDateRange throws when endDate precedes startDate or dates are invalid', () => {
  assert.throws(() => formatDateRange('2024-05', '2024-04', 'es'), /precedes startDate/);
  assert.throws(() => formatDateRange('2024-13', null, 'en'), /Invalid ISO year-month/);
});
