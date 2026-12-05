import { expect, test } from '@playwright/test';

import { SOURCES } from '../../src/utils/applicationFacts.ts';

test.describe('touch source links', () => {
  test.use({ hasTouch: true });
  test('official source links have a 44px touch target', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const source = page.locator('#journey a[href="https://aps-india.de/dmat/"]');
    expect((await source.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});

test('fee conditions and intake readiness agree across pages and metadata', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /standard arrangement/);
  await expect(page.locator('#top')).not.toContainText('standard arrangement');
  await expect(page.locator('#fees')).toContainText('whether any exceptions apply');
  await expect(page.locator('#top')).not.toContainText('visa lead time');
  await expect(page.locator('#why').getByText('2,000+', { exact: true })).toHaveCount(0);
  await expect(page.locator('#top')).toContainText('Winter 2027/28');
  await expect(page.locator('#fees')).toContainText('Test quote');
  // The receipt lists the service; the readiness sentence is stated once, beside the intake in the opening.
  await expect(page.locator('#fees').getByText('Included', { exact: true })).toHaveCount(10);
  await expect(page.locator('#fees')).toContainText('Due now, as standard');
  for (const id of ['#community', '#fees', '#why']) await expect(page.locator(id)).not.toContainText('Your profile review tells you whether');
  await page.goto('/check');
  await expect(page.locator('main')).toContainText('standard arrangement');
});

test('the fees section links directly to the written quote answer and the costs topic', async ({ page }) => {
  // Without smooth scrolling the jump is immediate, so the landing position can be measured.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const fees = page.locator('#fees');
  // The outside costs are on /requirements now; the section keeps the headline, receipt and actions.
  await expect(fees).not.toContainText('Paid separately');
  await expect(fees.getByRole('link', { name: 'Other costs to plan for' })).toHaveAttribute('href', '/requirements#costs');
  await fees.getByRole('link', { name: 'How the quote works' }).click();
  await expect(page).toHaveURL(/\/faq\/?#written-quote$/);
  // Each /faq question is a native disclosure; the written quote's has the anchor id.
  const terms = page.locator('details#written-quote');
  const question = terms.locator('summary');
  await expect(question).toHaveText('When do I get the terms in writing?');
  await expect(question).toBeInViewport();
  await expect(question).toBeFocused();
  await expect(terms).toHaveAttribute('open', '');
  await expect(terms).toContainText('conditional, private and backup offers');
  await expect(terms).toContainText('visa refusal');
  await expect(terms.getByRole('listitem')).toHaveCount(8);
  const nextQuestion = page.locator('details').filter({ has: page.locator('summary').getByText('When would I pay for mentoring?', { exact: true }) });
  await nextQuestion.locator('summary').click();
  await expect(nextQuestion).toHaveAttribute('open', '');
  await expect(nextQuestion.locator(':scope > div')).toHaveText(
    'Under the standard arrangement, the service fee becomes due after a university admits you. Your written quote states what triggers payment.',
  );
  await expect(terms).toHaveAttribute('open', '');
});

test('the FAQ gives the one-line dMAT rule with its source and links to the guide topic', async ({ page }) => {
  await page.goto('/faq');
  const question = page.getByRole('main').locator('details').filter({ has: page.locator('summary').getByText('Do I need dMAT for APS?', { exact: true }) });
  await question.locator('summary').click();
  await expect(question).toHaveAttribute('open', '');
  const answer = question.locator(':scope > div');
  await expect(answer).toContainText('both JEE Main and JEE Advanced');
  await expect(answer).toContainText(`Last reviewed ${SOURCES.dmat.reviewed}`);
  await expect(answer.getByRole('link', { name: 'APS India: dMAT rules' })).toBeVisible();
  // The full rule, its dates and the fee are in the guide topic, not in the answer.
  for (const detail of ['16 January 2027', '13 March 2027', '€150', 'officially confirmed exchange']) {
    await expect(answer).not.toContainText(detail);
  }
  for (const label of ['dMAT fields:', 'Who is exempt:', 'Earlier APS applications:', 'dMAT and APS:', 'Test dates:', 'Test fee:']) {
    await expect(answer).not.toContainText(label);
  }
  await expect(answer.getByRole('link', { name: 'APS and dMAT in the requirements guide' })).toHaveAttribute('href', '/requirements#aps-dmat');
});

for (const width of [390, 768, 1440]) {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    test(`overlapping journey preserves pointer and keyboard controls at ${width}, ${reducedMotion}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ reducedMotion });
      await page.goto('/');
      await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
      const journey = page.locator('#journey');
      await expect(journey).toContainText('one example');
      await journey.getByRole('button', { name: 'See an example month-by-month timeline' }).click();
      await expect(journey).toContainText('Programme research');
      await expect(journey).toContainText('Waiting on');
      // The stages say what the mentors do, and nothing is phrased as a disclaimer.
      await expect(journey).toContainText('We shortlist universities');
      await expect(journey).toContainText('you approve every submission.');
      await expect(journey).toContainText('Official sources for these stages');
      for (let month = 1; month <= 7; month++) {
        await page.getByRole('button', { name: `Month ${month}`, exact: true }).click();
        await expect(page.getByRole('slider', { name: 'Journey month' })).toHaveAttribute('aria-valuenow', String(month));
        await expect(journey.getByTestId('month-tasks')).toContainText('What we work on');
        await expect(journey.getByTestId('month-tasks')).not.toContainText(/does not promise|do not assume|not fixed to/);
      }
      const slider = page.getByRole('slider', { name: 'Journey month' });
      await slider.scrollIntoViewIfNeeded();
      const track = (await slider.boundingBox())!;
      await page.mouse.move(track.x + track.width / 14, track.y + track.height / 2);
      await page.mouse.down();
      for (let month = 1; month <= 7; month++) {
        await page.mouse.move(track.x + track.width * (month - 0.5) / 7, track.y + track.height / 2);
        await expect(slider).toHaveAttribute('aria-valuenow', String(month));
        await expect(slider).toHaveAttribute('aria-valuetext', new RegExp(`Month ${month} of 7`));
      }
      await page.mouse.up();
      await slider.focus();
      await slider.press('Home');
      await expect(slider).toHaveAttribute('aria-valuenow', '1');
      await slider.press('ArrowRight');
      await expect(slider).toHaveAttribute('aria-valuenow', '2');
      await expect(journey).toContainText('Housing');
      await slider.press('End');
      await expect(slider).toHaveAttribute('aria-valuenow', '7');
    });
  }
}
