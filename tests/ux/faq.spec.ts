import { expect, test, type Locator } from '@playwright/test';

// [question, group title, group id]. Home links a question to its group only when the group holds more.
const FEATURED = [
  ['Is the profile review free, and what happens next?', 'Profile review', 'profile-review'],
  ['Is this right for my degree and stage?', 'The service', 'the-service'],
  ['When would I pay for mentoring?', 'Fees and terms', 'fees-and-terms'],
] as const;

/** A question on /faq: a native disclosure whose summary is the question. */
function faqQuestion(scope: Locator, name: string) {
  const details = scope.locator('details').filter({ has: scope.page().locator('summary').getByText(name, { exact: true }) });
  return { details, summary: details.locator('summary'), answer: details.locator(':scope > div') };
}

test('homepage FAQ stays compact and opens the matching full FAQ section at phone and desktop widths', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
    const faq = page.locator('#faq');
    const buttons = faq.getByRole('button');
    await expect(buttons).toHaveCount(FEATURED.length);
    for (const [index, [question]] of FEATURED.entries()) {
      const button = buttons.nth(index);
      await expect(button).toHaveAccessibleName(question);
      await expect(button).toHaveAttribute('aria-expanded', 'false');
    }
    await expect(faq.getByRole('link', { name: 'See all FAQs' })).toHaveAttribute('href', '/faq');

    for (const [question, title, section] of FEATURED) {
      await faq.getByRole('button', { name: question }).click();
      const answer = faq.getByRole('region', { name: question });
      const excerpt = await answer.locator('p').first().innerText();
      const more = answer.getByRole('link', { name: `More in the full FAQ: ${title}` });
      const group = page.getByRole('region', { name: title, exact: true });
      if (await more.count()) {
        await more.click();
      } else {
        // No link when the group on /faq holds only the question already shown.
        await expect(answer.getByRole('link', { name: /More in the full FAQ/ })).toHaveCount(0);
        await page.goto(`/faq#${section}`);
        await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
        await expect(group.locator('details')).toHaveCount(1);
      }
      await expect(page).toHaveURL(new RegExp(`/faq/?#${section}$`));
      await expect(group.getByRole('heading', { name: title, exact: true })).toBeInViewport();
      // A linked group holds more than the question Home shows.
      if (section !== 'profile-review') expect(await group.locator('details').count()).toBeGreaterThan(1);
      const full = faqQuestion(group, question);
      await full.summary.click();
      await expect(full.details).toHaveAttribute('open', '');
      await expect(full.answer).toHaveText(excerpt);
      await page.getByRole('main').getByRole('link', { name: 'Get my free profile review' }).click();
      await expect(page).toHaveURL(/\/#contact$/);
      await expect(page.locator('#contact').getByText(/We aim to reply within 24 hours/)).toBeInViewport();
    }
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every full FAQ answer is in the page and opens by clicking its question', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/faq');
    const questions = page.getByRole('main').locator('details');
    await expect(questions).toHaveCount(15);
    for (const question of await questions.all()) {
      await expect(question).not.toHaveAttribute('open', /.*/);
      const summary = question.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.click();
      await expect(question).toHaveAttribute('open', '');
    }
    await expect(page.getByText('Universities make every admission decision themselves.')).toBeVisible();
  });
});

test('open FAQ answers stay open when the section links are used or the written quote is linked', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/faq');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const main = page.getByRole('main');
  const payment = faqQuestion(main, 'When would I pay for mentoring?');
  const quote = faqQuestion(main, 'When do I get the terms in writing?');
  await payment.summary.click();
  await expect(payment.details).toHaveAttribute('open', '');

  const sections = page.getByRole('navigation', { name: 'FAQ sections' });
  await sections.getByRole('link', { name: 'Requirements', exact: true }).click();
  await expect(page).toHaveURL(/\/faq\/?#requirements$/);
  await sections.getByRole('link', { name: 'Fees and terms', exact: true }).click();
  await expect(page).toHaveURL(/\/faq\/?#fees-and-terms$/);
  await expect(page.getByRole('heading', { name: 'Fees and terms', level: 2 })).toBeFocused();
  await expect(payment.details).toHaveAttribute('open', '');
  await expect(quote.details).not.toHaveAttribute('open', /.*/);

  // Linking to the written quote opens it and leaves the open answer as it was.
  await page.evaluate(() => { window.location.hash = 'written-quote'; });
  await expect(page).toHaveURL(/\/faq\/?#written-quote$/);
  await expect(quote.details).toHaveAttribute('open', '');
  await expect(quote.summary).toBeFocused();
  await expect(payment.details).toHaveAttribute('open', '');
});

test('the old Home fees answer link opens the written quote answer on /faq', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#faq-fees');
  await expect(page).toHaveURL(/\/faq\/?#written-quote$/);
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const quote = faqQuestion(page.getByRole('main'), 'When do I get the terms in writing?');
  await expect(quote.details).toHaveAttribute('open', '');
  await expect(quote.summary).toBeFocused();
  await expect(quote.summary).toBeInViewport();
});
