import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

import { STORAGE_KEY } from '../../src/utils/sopPlanner/storage.ts';
import { UX_ENDPOINTS } from './endpoints.ts';

const LEGACY_RECOVERY_KEY = 'germandians:sop-planner-recovery';

async function waitForHydration(page: Page) {
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
}

async function openSopTab(context: BrowserContext): Promise<Page> {
  const tab = await context.newPage();
  await tab.route(UX_ENDPOINTS.profileReview, (route) => route.abort());
  await tab.route(UX_ENDPOINTS.germanLessons, (route) => route.abort());
  await tab.goto('/sop-planner');
  await waitForHydration(tab);
  return tab;
}

async function readStoredEntries(page: Page): Promise<Record<string, string> | null> {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as { entries: Record<string, string> }).entries;
  }, STORAGE_KEY);
}

function captureConsoleIssues(page: Page): string[] {
  const issues: string[] = [];
  page.on('pageerror', (error) => issues.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    const type = message.type();
    const text = message.text();
    if (type === 'error') {
      issues.push(`error: ${text}`);
    } else if (type === 'warning' && /hydrat|mismatch|did not match/i.test(text)) {
      issues.push(`hydration: ${text}`);
    }
  });
  return issues;
}

test.beforeEach(async ({ page }) => {
  await page.route(UX_ENDPOINTS.profileReview, (route) => route.abort());
  await page.route(UX_ENDPOINTS.germanLessons, (route) => route.abort());
});

test('prerendered HTML and sitemap include the SOP planner without JavaScript', async ({
  browser,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/sop-planner/</loc>');

  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/sop-planner');
  await expect(page.getByRole('heading', { level: 1, name: 'SOP planner' })).toBeVisible();
  for (const title of [
    'Why this subject',
    'What my record shows (including the hard semesters)',
    "What I've done beyond it",
    'Why this programme',
    'What comes next',
  ]) {
    await expect(page.getByRole('heading', { level: 3, name: title, exact: true })).toBeVisible();
  }
  await context.close();
});

test('main flow: five parts, live word counts, case-insensitive stock-phrase check, and links', async ({
  page,
}) => {
  const issues = captureConsoleIssues(page);
  const externalRequests: string[] = [];
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('http://localhost:') && !url.startsWith('http://127.0.0.1:') && !url.startsWith('data:')) {
      externalRequests.push(url);
    }
  });

  await page.goto('/sop-planner');
  await waitForHydration(page);

  await expect(page.getByTestId('sop-total-words')).toHaveText('0 words');

  const part1 = page.getByLabel('Why this subject', { exact: true });
  const part2 = page.getByLabel('What my record shows (including the hard semesters)', {
    exact: true,
  });
  const part3 = page.getByLabel("What I've done beyond it", { exact: true });
  const part4 = page.getByLabel('Why this programme', { exact: true });
  const part5 = page.getByLabel('What comes next', { exact: true });

  await part1.fill('Since MY Childhood I have been PASSIONATE ABOUT fluid machinery.');
  await expect(page.getByTestId('word-count-why-subject')).toHaveText('10 words');
  await expect(page.getByTestId('sop-total-words')).toHaveText('10 words');

  // Stock-phrase matches in Part 1: case-insensitive, highlighted with numbered marks, with why + prompt.
  const part1Matches = page.getByTestId('stock-matches-why-subject');
  await expect(part1Matches).toBeVisible();
  const marks = part1Matches.locator('mark');
  await expect(marks).toHaveCount(2);
  await expect(marks.nth(0)).toContainText('Since MY Childhood');
  await expect(marks.nth(0)).toContainText('[1]');
  await expect(marks.nth(1)).toContainText('PASSIONATE ABOUT');
  await expect(marks.nth(1)).toContainText('[2]');
  await expect(part1Matches).toContainText('Starts too far back and says nothing about your degree');
  await expect(part1Matches).toContainText('Names a feeling without showing any work you have done');
  await expect(part1Matches).toContainText('Write what happened instead:');

  await part2.fill('Due to some personal reasons I failed four exams in semester four, then cleared all four.');
  await part3.fill('Built a centrifugal pump test rig for my final-year project.');
  await part4.fill('This course at my dream university covers turbomachinery and cutting-edge research.');
  await part5.fill('Work in industrial pump testing after graduation.');

  await expect(page.getByTestId('word-count-record')).toHaveText('16 words');
  await expect(page.getByTestId('word-count-beyond')).toHaveText('10 words');
  await expect(page.getByTestId('word-count-why-programme')).toHaveText('11 words');
  await expect(page.getByTestId('word-count-next')).toHaveText('7 words');
  await expect(page.getByTestId('sop-total-words')).toHaveText('54 words');
  await expect(page.getByTestId('sop-stock-summary')).toContainText('5 stock phrases flagged');

  // Revising Part 1 in the visitor's own concrete words removes its stock-phrase warning.
  await part1.fill('Diagnosing hydraulic faults at a repair workshop led me to pump design.');
  await expect(page.getByTestId('stock-matches-why-subject')).toHaveCount(0);
  await expect(page.getByTestId('sop-stock-summary')).toContainText('3 stock phrases flagged');

  // Accessibility check while stock-phrase highlights are active.
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
    .analyze();
  expect(axe.violations).toEqual([]);

  // Cross-links to Requirements Documents topic and Home SOP section.
  await expect(
    page.getByRole('link', { name: /Documents in the requirements guide/ }),
  ).toHaveAttribute('href', /\/requirements#documents$/);

  const sopLink = page.getByRole('link', { name: /See how we work on your SOP/ });
  await expect(sopLink).toHaveAttribute('href', /\/#sop$/);
  await sopLink.click();
  await expect(page).toHaveURL(/\/#sop$/);
  await expect(page.locator('#sop')).toBeVisible();

  expect(externalRequests).toEqual([]);
  expect(issues).toEqual([]);
});

test('browser storage survives reload, discards invalid data, and clears on request', async ({
  page,
}) => {
  const issues = captureConsoleIssues(page);
  await page.goto('/sop-planner');
  await waitForHydration(page);

  const part1 = page.getByLabel('Why this subject', { exact: true });
  const part3 = page.getByLabel("What I've done beyond it", { exact: true });

  await part1.fill('Studied control systems in semester five and built a PID temperature loop.');
  await part3.fill('Six-month internship testing PLC panels.');

  await expect
    .poll(() => readStoredEntries(page))
    .toMatchObject({
      'why-subject': 'Studied control systems in semester five and built a PID temperature loop.',
      beyond: 'Six-month internship testing PLC panels.',
    });

  await page.reload();
  await waitForHydration(page);

  await expect(part1).toHaveValue(
    'Studied control systems in semester five and built a PID temperature loop.',
  );
  await expect(part3).toHaveValue('Six-month internship testing PLC panels.');
  await expect(page.getByTestId('sop-total-words')).toHaveText('17 words');

  // Clear my entries wipes the outline and removes the localStorage key.
  await page.getByRole('button', { name: 'Clear my entries', exact: true }).click();
  await page.getByRole('button', { name: 'Yes, clear', exact: true }).click();
  await expect(part1).toHaveValue('');
  await expect(part3).toHaveValue('');
  await expect(page.getByTestId('sop-total-words')).toHaveText('0 words');
  await expect
    .poll(() => page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY))
    .toBeNull();

  await page.reload();
  await waitForHydration(page);
  await expect(part1).toHaveValue('');

  // Invalid stored shapes are discarded cleanly on mount without errors.
  await page.evaluate((key) => {
    window.localStorage.setItem(key, '{"version":99,"unexpected":true}');
  }, STORAGE_KEY);
  await page.reload();
  await waitForHydration(page);
  await expect(part1).toHaveValue('');
  expect(await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY)).toBeNull();

  expect(issues).toEqual([]);
});

test('edits to different sections merge across two tabs and survive reload', async ({
  context,
  page,
}) => {
  const issuesA = captureConsoleIssues(page);
  await page.goto('/sop-planner');
  await waitForHydration(page);

  const other = await openSopTab(context);
  const issuesB = captureConsoleIssues(other);

  await page.getByRole('textbox', { name: 'Why this subject' }).fill('Sample engineering project');
  await expect.poll(() => readStoredEntries(page)).toMatchObject({
    'why-subject': 'Sample engineering project',
  });

  await other.getByRole('textbox', { name: 'What comes next' }).fill('Sample research direction');
  await expect.poll(() => readStoredEntries(other)).toMatchObject({
    'why-subject': 'Sample engineering project',
    next: 'Sample research direction',
  });

  await page.reload();
  await waitForHydration(page);
  await expect(page.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    'Sample engineering project',
  );
  await expect(page.getByRole('textbox', { name: 'What comes next' })).toHaveValue(
    'Sample research direction',
  );

  await other.reload();
  await waitForHydration(other);
  await expect(other.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    'Sample engineering project',
  );
  await expect(other.getByRole('textbox', { name: 'What comes next' })).toHaveValue(
    'Sample research direction',
  );

  expect(issuesA).toEqual([]);
  expect(issuesB).toEqual([]);
  await other.close();
});

test('same-section conflict surfaces DraftConflict and resolves both ways', async ({
  context,
  page,
}) => {
  const issuesA = captureConsoleIssues(page);
  await page.goto('/sop-planner');
  await waitForHydration(page);

  await page.getByRole('textbox', { name: 'Why this subject' }).fill('Shared starting text');
  await expect.poll(() => readStoredEntries(page)).toMatchObject({
    'why-subject': 'Shared starting text',
  });

  const other = await openSopTab(context);
  const issuesB = captureConsoleIssues(other);
  await expect(other.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    'Shared starting text',
  );

  // Tab A saves first, then Tab B types a different value: B sees the shared conflict notice.
  await page.getByRole('textbox', { name: 'Why this subject' }).fill('Version saved in tab A');
  await expect.poll(() => readStoredEntries(page)).toMatchObject({
    'why-subject': 'Version saved in tab A',
  });

  await other.getByRole('textbox', { name: 'Why this subject' }).fill('Version typed in tab B');
  await expect(other.getByRole('alert')).toBeVisible();
  await expect(other.getByRole('alert')).toContainText(
    'Another tab changed the saved version. Your changes are still on this page.',
  );

  // Keep this tab's changes persists Tab B's text.
  await other.getByRole('button', { name: 'Keep this tab’s changes', exact: true }).click();
  await expect(other.getByRole('alert')).toHaveCount(0);
  await expect.poll(() => readStoredEntries(other)).toMatchObject({
    'why-subject': 'Version typed in tab B',
  });

  // Reload Tab A onto the new saved version, then trigger a second conflict and adopt it.
  await page.reload();
  await waitForHydration(page);
  await page.getByRole('textbox', { name: 'Why this subject' }).fill('Second round in tab A');
  await expect.poll(() => readStoredEntries(page)).toMatchObject({
    'why-subject': 'Second round in tab A',
  });

  await other.getByRole('textbox', { name: 'Why this subject' }).fill('Second round in tab B');
  await expect(other.getByRole('alert')).toBeVisible();
  await other.getByRole('button', { name: 'Use saved version', exact: true }).click();
  await expect(other.getByRole('alert')).toHaveCount(0);
  await expect(other.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    'Second round in tab A',
  );

  expect(issuesA).toEqual([]);
  expect(issuesB).toEqual([]);
  await other.close();
});

test('missing Web Locks API still merges and persists via the IndexedDB fallback', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'locks', { value: undefined, configurable: true });
  });

  const page = await context.newPage();
  const other = await context.newPage();
  const issuesA = captureConsoleIssues(page);
  const issuesB = captureConsoleIssues(other);

  for (const tab of [page, other]) {
    await tab.route(UX_ENDPOINTS.profileReview, (route) => route.abort());
    await tab.route(UX_ENDPOINTS.germanLessons, (route) => route.abort());
    await tab.goto(`${baseURL!.replace(/\/$/, '')}/sop-planner`);
    await waitForHydration(tab);
  }

  await Promise.all([
    page.getByRole('textbox', { name: 'Why this subject' }).fill('Lock-free subject notes'),
    other.getByRole('textbox', { name: 'What comes next' }).fill('Lock-free research direction'),
  ]);

  await expect.poll(() => readStoredEntries(page)).toMatchObject({
    'why-subject': 'Lock-free subject notes',
    next: 'Lock-free research direction',
  });

  await page.reload();
  await waitForHydration(page);
  await expect(page.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    'Lock-free subject notes',
  );
  await expect(page.getByRole('textbox', { name: 'What comes next' })).toHaveValue(
    'Lock-free research direction',
  );

  // Autosave stays on: no unavailable warning is shown.
  await expect(
    page.getByText('Automatic saving is unavailable in this browser session.'),
  ).toHaveCount(0);

  expect(issuesA).toEqual([]);
  expect(issuesB).toEqual([]);
  await context.close();
});

test('clear racing an edit surfaces DraftConflict, and legacy recovery leftovers are swept on clear', async ({
  context,
  page,
}) => {
  const issues = captureConsoleIssues(page);
  const seeded = {
    version: 1,
    entries: {
      'why-subject': '  Leading spaces line 1\n\nSecond paragraph.\n  Indented line  ',
      record: 'Semester 3:\n- Fluid mechanics\n- Heat transfer\n',
      beyond: '',
      'why-programme': 'Module A\n\nModule B',
      next: 'Turbomachinery design  ',
    },
  };

  await page.goto('/sop-planner');
  await waitForHydration(page);
  await page.evaluate(
    ([key, payload]) => {
      window.localStorage.setItem(key, JSON.stringify(payload));
    },
    [STORAGE_KEY, seeded] as const,
  );
  await page.evaluate((key) => {
    window.localStorage.setItem(key, JSON.stringify({ version: 1, conflicts: {} }));
  }, LEGACY_RECOVERY_KEY);

  await page.reload();
  await waitForHydration(page);

  const part1 = page.getByRole('textbox', { name: 'Why this subject' });
  await expect(part1).toHaveValue(seeded.entries['why-subject']);
  await expect(page.getByRole('textbox', { name: 'Why this programme' })).toHaveValue(
    seeded.entries['why-programme'],
  );

  // A confirmed clear removes both the outline and the legacy recovery key.
  await page.getByRole('button', { name: 'Clear my entries', exact: true }).click();
  await page.getByRole('button', { name: 'Yes, clear', exact: true }).click();
  await expect(part1).toHaveValue('');
  await expect
    .poll(() => page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY))
    .toBeNull();
  await expect
    .poll(() => page.evaluate((key) => window.localStorage.getItem(key), LEGACY_RECOVERY_KEY))
    .toBeNull();

  // Re-seed, open the clear confirmation in Tab A, then edit the same section in Tab B.
  await page.evaluate(
    ([key, payload]) => {
      window.localStorage.setItem(key, JSON.stringify(payload));
    },
    [STORAGE_KEY, seeded] as const,
  );
  await page.reload();
  await waitForHydration(page);

  const other = await openSopTab(context);
  const issuesB = captureConsoleIssues(other);
  await expect(other.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(
    seeded.entries['why-subject'],
  );

  await page.getByRole('button', { name: 'Clear my entries', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Clear all entries?' })).toBeVisible();

  await other.getByRole('textbox', { name: 'What comes next' }).fill('Edit from tab B');
  await expect.poll(() => readStoredEntries(other)).toMatchObject({ next: 'Edit from tab B' });

  await page.getByRole('button', { name: 'Yes, clear', exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Another tab changed the saved version.');

  // Tab B's saved work is not silently deleted.
  await expect.poll(() => readStoredEntries(page)).toMatchObject({ next: 'Edit from tab B' });
  expect(await page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY)).not.toBeNull();

  expect(issues).toEqual([]);
  expect(issuesB).toEqual([]);
  await other.close();
});

test('rapid typing preserves order and full text across reload', async ({ page }) => {
  const issues = captureConsoleIssues(page);
  await page.goto('/sop-planner');
  await waitForHydration(page);

  const rapidText =
    'Built a test bench for measuring pump cavitation across four impeller geometries.';
  const part1 = page.getByRole('textbox', { name: 'Why this subject' });
  await part1.click();
  await part1.pressSequentially(rapidText, { delay: 0 });
  await expect(part1).toHaveValue(rapidText);

  await expect
    .poll(() => readStoredEntries(page))
    .toMatchObject({ 'why-subject': rapidText });

  await page.reload();
  await waitForHydration(page);
  await expect(page.getByRole('textbox', { name: 'Why this subject' })).toHaveValue(rapidText);
  expect(issues).toEqual([]);
});

test('storage write exception keeps in-memory text and surfaces the save warning', async ({
  page,
}) => {
  const issues = captureConsoleIssues(page);
  await page.goto('/sop-planner');
  await waitForHydration(page);

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
  });

  const part1 = page.getByRole('textbox', { name: 'Why this subject' });
  await part1.fill('Keep these words visible despite storage error');

  await expect(part1).toHaveValue('Keep these words visible despite storage error');
  await expect(page.getByTestId('word-count-why-subject')).toHaveText('7 words');
  await expect(page.getByRole('alert')).toContainText(
    'Browser storage is unavailable right now. Your latest changes may not be saved.',
  );
  expect(issues).toEqual([]);
});

test('warns when saved notes could not be removed', async ({ page }) => {
  await page.goto('/sop-planner');
  await waitForHydration(page);
  await page.getByLabel('Why this subject', { exact: true }).fill('Private notes');
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => { throw new Error('Storage removal blocked'); };
  });
  await page.getByRole('button', { name: 'Clear my entries', exact: true }).click();
  await page.getByRole('button', { name: 'Yes, clear', exact: true }).click();
  await expect(page.getByText('The notes were cleared on screen, but the saved outline could not be removed from this browser.')).toBeVisible();
  await expect(page.getByText('Cleared all five parts and removed the saved outline from this browser.')).toBeHidden();
});

test('clearing asks first, focuses Cancel, and Escape or Cancel restores the trigger without clearing', async ({ page }) => {
  await page.goto('/sop-planner');
  await waitForHydration(page);
  const part1 = page.getByLabel('Why this subject', { exact: true });
  await part1.fill('Keep these notes');

  const clear = page.getByRole('button', { name: 'Clear my entries', exact: true });
  await clear.click();
  const group = page.getByRole('group', { name: 'Clear all entries?' });
  await expect(group).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await expect(part1).toHaveValue('Keep these notes');

  // Pressing Enter on the focused Cancel button cancels and restores focus to the trigger.
  await page.keyboard.press('Enter');
  await expect(group).toHaveCount(0);
  await expect(clear).toBeFocused();
  await expect(part1).toHaveValue('Keep these notes');
  await expect
    .poll(() => page.evaluate((key) => window.localStorage.getItem(key), STORAGE_KEY))
    .not.toBeNull();

  // Escape also cancels and restores focus.
  await clear.click();
  await expect(group).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(group).toHaveCount(0);
  await expect(clear).toBeFocused();
});

test('keyboard navigation, skip link, and print layout work cleanly', async ({ page }) => {
  const issues = captureConsoleIssues(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sop-planner');
  await waitForHydration(page);

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  const part1 = page.getByLabel('Why this subject', { exact: true });
  await part1.focus();
  await page.keyboard.type('Thermal analysis module in semester six.');
  await expect(page.getByTestId('word-count-why-subject')).toHaveText('6 words');

  // Print stylesheet displays the full notes text and hides interactive controls.
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('p', { hasText: 'Thermal analysis module in semester six.' })).toBeVisible();
  await expect(part1).toBeHidden();
  await expect(page.getByRole('button', { name: 'Clear my entries', exact: true })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

  await page.emulateMedia({ media: 'screen' });
  const clearButton = page.getByRole('button', { name: 'Clear my entries', exact: true });
  await clearButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(part1).toHaveValue('Thermal analysis module in semester six.');
  await expect(clearButton).toBeFocused();

  expect(issues).toEqual([]);
});

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1024, 900],
  [1440, 900],
] as const) {
  test(`responsive layout, touch targets, and zero overflow at ${width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 1024,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const issues = captureConsoleIssues(page);

    await page.goto(`${baseURL!.replace(/\/$/, '')}/sop-planner`);
    await waitForHydration(page);

    await page
      .getByLabel('Why this subject', { exact: true })
      .fill('Since my childhood I was hardworking, dedicated and sincere.');
    await expect(page.getByTestId('stock-matches-why-subject')).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    // Action buttons meet the 44px minimum target height.
    for (const name of ['Print outline', 'Clear my entries']) {
      const box = await page.getByRole('button', { name, exact: true }).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }

    // Save a competing value from another tab, then edit Part 1 here so the shared conflict
    // notice appears. Verify layout, target sizes and keyboard resolution at this width.
    const other = await context.newPage();
    await other.route(UX_ENDPOINTS.profileReview, (route) => route.abort());
    await other.route(UX_ENDPOINTS.germanLessons, (route) => route.abort());
    await other.goto(`${baseURL!.replace(/\/$/, '')}/sop-planner`);
    await waitForHydration(other);
    await other
      .getByLabel('Why this subject', { exact: true })
      .fill('Alternative version saved from another tab.');
    await expect.poll(() => readStoredEntries(other)).toMatchObject({
      'why-subject': 'Alternative version saved from another tab.',
    });

    await page
      .getByLabel('Why this subject', { exact: true })
      .fill('Competing version typed from this tab.');

    const conflictNotice = page.getByRole('alert');
    await expect(conflictNotice).toBeVisible();

    const conflictOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(conflictOverflow).toBeLessThanOrEqual(0);

    for (const name of ['Use saved version', 'Keep this tab’s changes']) {
      const button = page.getByRole('button', { name, exact: true });
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
    }

    const useMine = page.getByRole('button', { name: 'Keep this tab’s changes', exact: true });
    await useMine.focus();
    await page.keyboard.press('Enter');
    await expect(conflictNotice).toHaveCount(0);

    await other.close();
    expect(issues).toEqual([]);
    await context.close();
  });
}
