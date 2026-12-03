import { expect, test } from '@playwright/test';

test('the home tools buttons lead directly to the directory and the checklist opens at its questions', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#top');
  await expect(hero.getByRole('link', { name: 'Try the free tools' })).toHaveAttribute('href', '/tools');
  const invitation = page.getByRole('region', { name: 'Plan every step yourself, free.' });
  // A preview of four tools, each linked, then the way to all of them.
  await expect(invitation.getByRole('listitem')).toHaveCount(4);
  await expect(invitation.getByRole('link', { name: /Grade check/ })).toHaveAttribute('href', '/check');
  await invitation.getByRole('link', { name: 'See all free tools' }).click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.getByRole('heading', { name: 'Every free tool, in the order you’ll need them.' })).toBeVisible();
  const cards = page.locator('section#before, section#while, section#after').getByRole('link');
  await expect(cards).toHaveCount(9);
  await expect(cards.first()).toContainText('Start here if you’re new');
  await cards.first().click();
  await expect(page).toHaveURL(/\/requirements#questions$/);
  await expect(page.locator('#questions').getByRole('heading').first()).toBeInViewport();
});

for (const width of [1219, 1220, 1221]) {
  test(`free tools discovery works at ${width}px without hover`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
    const header = page.locator('nav').filter({ has: page.getByRole('link', { name: 'Germandians', exact: true }) }).first();
    if (width < 1220) await header.getByRole('button', { name: 'Menu', exact: true }).click();
    const label = header.getByRole('link', { name: 'Free tools', exact: true });
    const toggle = header.getByRole('button', { name: 'Free tools menu' });
    await expect(label).toHaveAttribute('href', '/tools');
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    for (const name of ['Before you apply', 'While you apply', 'After admission']) {
      await expect(header.getByRole('group', { name, exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await toggle.press('Escape');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await label.click();
    await expect(page).toHaveURL(/\/tools$/);
    const review = page.getByRole('region', { name: 'Get your profile reviewed' });
    await review.getByRole('link', { name: 'Get my free profile review', exact: true }).click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(page.locator('#contact').getByText('Your profile review is free.', { exact: false })).toBeInViewport();
  });
}

test('a link below the open free tools list in the phone menu opens its page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const header = page.locator('nav').filter({ has: page.getByRole('link', { name: 'Germandians', exact: true }) }).first();
  await header.getByRole('button', { name: 'Menu', exact: true }).click();
  const toggle = header.getByRole('button', { name: 'Free tools menu' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(header.getByRole('group', { name: 'After admission', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  // The open list sits in the menu's flow above this link: the press must not collapse it and move the link away.
  await header.getByRole('link', { name: 'Requirements guide', exact: true }).click();
  await expect(page).toHaveURL(/\/requirements$/);
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute('aria-expanded', 'false');
});
