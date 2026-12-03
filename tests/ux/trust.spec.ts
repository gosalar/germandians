import { expect, test } from '@playwright/test';

import { PUBLIC_PAGES } from '../../src/utils/publicPages.ts';

const TRACK_RECORD = 'We guided up to 70 students over two years, unpaid, before the paid service began.';
const AUDIENCE_LABEL = 'Community audience on Instagram and WhatsApp';
const HOUSING_AVAILABILITY = 'Housing depends on availability, so a room is not guaranteed.';
const COMPLIMENTARY = 'Help finding a temporary stay and guidance on part-time work are complimentary.';

/** Claims the site made before, which nothing on record supports. */
const REMOVED_CLAIMS = [
  '22,000-member',
  'students in the Germandians community',
  'More than 22,000 have joined',
  '22,000 members',
  'Members in the Germandians student community',
  'Why we are different',
  'Many agencies',
  'Many consultancies',
  'many consultancies',
  '100+ students',
  '1,000+ applications',
  'templated or reused',
  'outdated information',
  'reused template',
  'Often upfront',
  'by hand',
  'Standard, non-personalised SOP',
  'written with the student',
  'We write yours',
  'SOP, written with you',
  'Portal applications',
  'submit every application',
  'first week',
  'how your chances look',
];

/** The team's size is held for the capacity calculation, not published. Other uses of "six" are fine. */
const TEAM_COUNT = /\b(six|6)\s+(student\s+)?(mentors|students living in Germany)\b|\bteam of (six|6)\b|\ball (six|6) of us\b/i;

test('unsupported claims and the team size are absent from every site page', async ({ page }) => {
  for (const path of PUBLIC_PAGES.filter((entry) => entry.shell === 'site').map((entry) => entry.path)) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    for (const claim of REMOVED_CLAIMS) expect(text, `${path} still says "${claim}"`).not.toContain(claim);
    expect(text, `${path} states the team's size`).not.toMatch(TEAM_COUNT);
  }
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', /first week/);
  await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', TEAM_COUNT);
  // Closed answers and other months are not in the page text until they are opened.
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  for (const question of await page.locator('#faq').getByRole('button').all()) {
    if ((await question.getAttribute('aria-expanded')) === 'false') await question.click();
  }
  expect(await page.locator('#faq').innerText()).not.toMatch(TEAM_COUNT);
  await page.getByRole('button', { name: 'See an example month-by-month timeline' }).click();
  for (let month = 1; month <= 7; month++) {
    await page.getByRole('button', { name: `Month ${month}`, exact: true }).click();
    expect(await page.locator('#journey').innerText()).not.toMatch(TEAM_COUNT);
  }
});

test('audience size, direct guidance and intake places are told apart', async ({ page }) => {
  await page.goto('/');
  // The audience figure carries one label wherever it appears.
  await expect(page.locator('#community')).toContainText('22,000+');
  await expect(page.locator('#community')).toContainText(AUDIENCE_LABEL);
  await expect(page.locator('#top')).not.toContainText('22,000');
  await expect(page.locator('#top')).not.toContainText(TRACK_RECORD);
  await expect(page.locator('#top')).toContainText('Winter 2027/28 · 30 places.');
  await expect(page.locator('#story')).toHaveCount(0);
  await page.goto('/about');
  await expect(page.locator('main')).toContainText('The consultancy grew out of what they kept asking us.');
  // The community page shows the figure with the same label, and never as people guided.
  await page.goto('/community');
  await expect(page.locator('main')).toContainText('22,000+');
  await expect(page.locator('main')).toContainText(AUDIENCE_LABEL);
  await expect(page.locator('main')).not.toContainText(/students guided|members joined|clients/i);
});

test('the real case is separate from the short comparison and claims no cause', async ({ page }) => {
  await page.goto('/');
  const sop = page.locator('#sop');
  await expect(sop.getByRole('heading', { name: 'Before' })).toBeVisible();
  await expect(sop.getByRole('heading', { name: 'After' })).toBeVisible();
  await expect(sop.getByRole('heading', { name: 'Grades weren’t the whole story' })).toBeVisible();
  await expect(sop).toContainText('The applicant with the higher CGPA wasn’t admitted. The applicant with the lower CGPA was.');
  await expect(sop).not.toContainText('These outcomes don’t tell us why either decision was made.');
  // The revision example is labelled as invented and names each change in a sticker.
  await expect(sop).toContainText('Illustrative example. The student and details are invented.');
  await expect(sop.locator('mark')).toHaveCount(4);
  await expect(sop).toContainText('Links it to the course');
  await expect(sop).toContainText('Two students applied to the same German technical university in the Winter 2025 cycle.');
  await expect(sop).not.toContainText(/same programme|declined|withheld|permission|anonymous/i);
  await expect(sop).toContainText('Applicant B · Mentored by Germandians');
  await expect(sop).toContainText('Nothing is submitted until you’ve approved the final version.');
  await expect(sop.getByText('Not admitted', { exact: true })).toBeVisible();
  await expect(sop.getByText('Admitted', { exact: true })).toBeVisible();
  await expect(sop.getByRole('button', { name: 'Replay stamp animation' })).toHaveCount(0);
});

test('the mentor summary links to the team on desktop and phone', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#why');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(section).toContainText('up to five students at a time');
    await expect(section.getByRole('link', { name: 'Meet the mentors' })).toHaveAttribute('href', '/about#about-team');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('the receipt, journey and FAQ describe drafting and approval the same way', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#fees')).toContainText('SOP drafting and review');
  await expect(page.locator('#fees')).toContainText('Applications, approved by you');
  await expect(page.locator('#journey')).toContainText('work on your SOP with you');
  await page.getByRole('button', { name: 'See an example month-by-month timeline' }).click();
  await page.getByRole('button', { name: 'Month 4', exact: true }).click();
  await expect(page.getByTestId('month-tasks')).toContainText('once you have approved each one');
});

test('housing help names temporary stays with its availability limit beside the offer', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#housing');
  await expect(section.getByRole('heading', { level: 2, name: 'Our support doesn’t stop at admission.' })).toBeVisible();
  const offer = section.getByTestId('housing-offer');
  await expect(offer).toContainText('temporary stay');
  await expect(section).toContainText(HOUSING_AVAILABILITY);
  await expect(section).toContainText('city registration');
  await page.goto('/faq');
  const faq = page.getByRole('main');
  await faq.locator('summary').getByText('What help do you give with housing and settling in?', { exact: true }).click();
  for (const terms of [HOUSING_AVAILABILITY, COMPLIMENTARY]) await expect(faq).toContainText(terms);
});

test('the full FAQ groups fifteen questions, opens each on its own and works by keyboard', async ({ page }) => {
  await page.goto('/faq');
  await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
  const faq = page.getByRole('main');
  await expect(faq.getByRole('heading', { level: 2 })).toHaveText(['Profile review', 'The service', 'Fees and terms', 'Requirements', 'Get your profile reviewed']);
  // Each question is a native disclosure, closed until the visitor opens it.
  const questions = faq.locator('details');
  await expect(questions).toHaveCount(15);
  for (const question of await questions.all()) await expect(question).not.toHaveAttribute('open');
  const question = (name: string) => questions.filter({ has: page.locator('summary').getByText(name, { exact: true }) });
  const open = async (name: string) => question(name).locator('summary').click();
  const guarantee = question('Can you guarantee admission?');
  await open('Can you guarantee admission?');
  await expect(guarantee).toHaveAttribute('open');
  await expect(faq).toContainText('Universities make every admission decision themselves.');

  // Keyboard: Enter opens one answer and leaves the others as they were.
  const backlogs = question('Can I apply with backlogs?');
  await backlogs.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(backlogs).toHaveAttribute('open');
  await expect(guarantee).toHaveAttribute('open');
  await expect(faq).toContainText('whether it accepts a degree with exams still to clear');
  await page.keyboard.press('Enter');
  await expect(backlogs).not.toHaveAttribute('open');

  // Requirement answers stay programme-specific; none states a general rule.
  for (const name of ['Can I apply with backlogs?', 'Is a three-year bachelor’s degree enough?', 'Does a gap year matter?', 'Which language certificate do I need?']) {
    await open(name);
  }
  await expect(faq.getByText('That depends on the programme', { exact: false })).toHaveCount(4);

  // Payment edge cases and partial support point to the quote, in the fee section's words.
  await open('What if I’m not admitted, or my visa is refused?');
  await expect(faq).toContainText('an unsuccessful intake, a visa refusal or a funding failure');
  await expect(faq).toContainText('No admission means no service fee under our standard arrangement.');
  await open('Is this right for my degree and stage?');
  await expect(faq).toContainText('your written quote states what partial support includes');
  await open('Are you connected to any university?');
  await expect(faq).toContainText('none of them pay us');

  // Funding and degree answers point to their topic in the requirements guide.
  await open('Do you help with funding?');
  await expect(faq.getByRole('link', { name: 'Costs in the requirements guide' })).toHaveAttribute('href', '/requirements#costs');
  await expect(faq.getByRole('link', { name: 'Your degree', exact: true })).toHaveAttribute('href', '/requirements#degree');
  await expect(faq.getByRole('link', { name: 'Subject match and credits', exact: true })).toHaveAttribute('href', '/requirements#subject-credits');

  await faq.getByRole('link', { name: 'See what to check for each programme' }).click();
  await expect(page).toHaveURL(/\/requirements\/?$/);
  await expect(page).toHaveTitle('Requirements for a master’s in Germany | Germandians');
});
