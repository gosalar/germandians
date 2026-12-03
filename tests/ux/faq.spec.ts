import { expect, test } from '@playwright/test';

const FEATURED = [
  ['Is the profile review free, and what happens next?', 'Profile review', 'profile-review'],
  ['Is this right for my degree and stage?', 'The service', 'the-service'],
  ['When would I pay for mentoring?', 'Fees and terms', 'fees-and-terms'],
] as const;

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
      await answer.getByRole('link', { name: `More in the full FAQ: ${title}` }).click();
      await expect(page).toHaveURL(new RegExp(`/faq/?#${section}$`));
      const group = page.getByRole('region', { name: title, exact: true });
      await expect(group.getByRole('heading', { name: title, exact: true })).toBeInViewport();
      await group.getByRole('button', { name: question }).click();
      await expect(group.getByRole('region', { name: question })).toHaveText(excerpt);
      await page.getByRole('main').getByRole('link', { name: 'Get my free profile review' }).click();
      await expect(page).toHaveURL(/\/#contact$/);
      await expect(page.locator('#contact').getByText(/We aim to reply within 24 hours/)).toBeInViewport();
    }
  }
});
