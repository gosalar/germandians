import { expect, test } from '@playwright/test';
import { mergeDraft } from '../../src/utils/mergeDraft';

test('merges nested records by identity and preserves independently added checklist items', () => {
  const entry = { id: 'p1', name: 'First', dates: [{ id: 'd1', date: '2027-01-10' }] };
  const local = { ...entry, dates: [...entry.dates, { id: 'd2', date: '2027-01-20' }] };
  const saved = { ...entry, name: 'Renamed' };
  expect(mergeDraft([entry], [local], [saved])).toEqual({
    value: [{ ...saved, dates: local.dates }], conflict: false,
  });
  expect(mergeDraft(['a'], ['a', 'b'], ['c'])).toEqual({ value: ['c', 'b'], conflict: false });
});

test('flags a deletion competing with an edit and retains unrelated saved changes', () => {
  const initial = [{ id: 'a', text: 'First' }, { id: 'b', text: 'Second' }];
  const saved = [{ id: 'a', text: 'Updated' }, { id: 'b', text: 'Updated independently' }];
  expect(mergeDraft(initial, [initial[1]], saved)).toEqual({ value: [saved[1]], conflict: true });
});

test('keeps simultaneous budget edits when the browser has no Web Locks', async ({ page, context }) => {
  await context.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  const other = await context.newPage();
  await Promise.all([page, other].map(async (tab) => {
    await tab.goto('/budget');
    await tab.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  }));

  await Promise.all([
    page.getByLabel('Monthly rent and utilities (€)').fill('520'),
    other.getByLabel('Number of months').fill('12'),
  ]);
  await expect.poll(() => page.evaluate(() => {
    const raw = localStorage.getItem('germandians:budget');
    if (!raw) return null;
    const budget = JSON.parse(raw);
    return [budget.monthly.rent, budget.months];
  })).toEqual(['520', '12']);

  await other.reload();
  await expect(other.getByTestId('budget-period-eur')).toHaveText('€6,240');
});
