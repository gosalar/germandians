# Germandians website

Landing page, a free tools directory, a full FAQ, German grade conversion, a beginner's guide to master's requirements, a dMAT guide and practice tests, an application plan, a credit-matching worksheet, a study budget planner, an SOP planner, a German words glossary, an arrival checklist, a guide for parents, questions to ask an adviser before paying, About us, Community and Learn German pages, a privacy note and terms of use for Germandians. The grade check and the requirements questions start empty and do not predict admission or recommend universities.

## Stack

React 19 · React Router 8 framework mode with build-time prerendering · Vite 8 · TypeScript · Mantine 9 · SCSS modules · React Compiler

## Getting started

Use Node 24 or newer. CI runs Node 24, and `npm run build`, `npm run check:bank` and the bank scripts run `.ts` files directly, which needs Node's built-in TypeScript support.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run typecheck  # generate route types and check TypeScript
npm run build      # type-check, build, and prerender into build/client/
npm run preview    # serve the default build at http://localhost:4173
npm run lint
npm run check:bank # validate the dMAT question bank
npm run lint:copy  # check site copy against the writing rules
npm run check:sources # compare official pages with the local snapshot
npm run test:unit  # fast tests for shared pure logic
```

`build/client/` contains ready-to-serve HTML for every page in the page registry, including `/dmat/` and `/dmat/practice/`. Configure your static host to serve directory indexes and to answer missing pages with `404.html` (a copy of the SPA fallback that the build writes). GitHub Pages and the preview server do both.

To preview the Pages subpath locally, build with `SITE_BASE_PATH=/germandians/`, copy `build/client/` to a folder named `germandians` inside a temporary directory, and serve that parent directory. Open `/germandians/`, `/germandians/about/` and `/germandians/privacy/`. For ordinary local preview, leave `SITE_BASE_PATH` unset. In Git Bash on Windows, also set `MSYS_NO_PATHCONV=1`, otherwise Git Bash rewrites `/germandians/` into a Windows path and the build rejects it.

## Tests

```bash
npm run test:unit     # Node's built-in runner over tests/unit/
npm run test:ux       # includes the dMAT guide, practice flows, clock and browser storage
npm run test:recheck  # viewport sweep of a build you are already serving
```

`npm run test:unit` runs Node's built-in test runner (no extra dependency) over `tests/unit/`, whose tree mirrors `src/utils/` module for module. It covers the shared pure logic: grade conversion and its summary lines, the three-way draft merge, SOP outline storage and analysis, CSV escaping, focus visibility, dMAT marking, session timing and stamps, and the requirements rules and question data. A small resolve hook (`tests/unit/support/register.mjs`) lets it import the app's `@/` alias. It runs in seconds and does not need a browser; the UX suite still covers behaviour in the rendered page.

`npm run test:ux` builds two isolated production variants under `test-results/ux-builds/` and runs the Playwright suite in `tests/ux/` against them: 493 cases in 32 spec files. `playwright.ux.config.ts` chooses the specs for each variant. Locally the tests use your installed Chrome; CI uses Playwright's Chromium. No test sends a real enquiry.

| Variant | What it pins |
| --- | --- |
| `endpoint` | A fictitious WhatsApp number, public origin and WhatsApp community invitation, and two fictitious Apps Script web apps, one per form, which every spec that sends a form intercepts. Winter 2027/28, the fee label “Test quote” and fictitious values for all five privacy settings. |
| `email` | No web apps, an invalid public origin, no WhatsApp number and no community invitation. Summer 2027, an empty fee and empty privacy settings. |

Both variants also pin the intake status and the seat settings. What the suite checks:

- **Enquiry forms.** The profile-review form on Home, `/check` and `/requirements` at phone and desktop widths: optional-field validation, success, the plain-text request Apps Script needs (and, with a stand-in fetch, that its redirect is followed), body-level errors, network failure, timeout, retry and the email draft. The German lessons form: validation order, its payload to its own sheet, its email draft and its terms. The “Teach me German” tick box on the profile-review form. The sheet-retry spec runs both Apps Scripts in an offline VM harness.
- **Grade check.** The checker layouts.
- **Pages and navigation.** The home links to the about, community and German pages, the About group in the header and the phone menu, and direct loads of each page with and without a trailing slash.
- **Requirements.** The guide is in the page HTML without any answers, and every topic shows an official source with its review date. The dMAT detail, the costs and the common questions. How answers drive the next steps and the stamps, including the JEE exemption and VPD deadlines. A follow-up loses its answer when it is hidden. An answers summary goes with a request only when the visitor ticks it. Answers and a valid grade survive client-side navigation and clear on reload. The phone question flow by keyboard.
- **dMAT.** Guide navigation, all three practice modes, the four mocks, keyboard answers, the clock, local storage, legacy v1 figure sessions, the practice record, attempt history and a test screen that fails to load.
- **Student tools.** Independent edits and conflicts in two tabs, the fallback when Web Locks are unavailable, and blocked saves and clears, across all five `useSharedDraft` tools (the application plan, credit worksheet, budget, SOP planner and arrival checklist).
- **Shared checks.** An axe accessibility scan (development dependency `@axe-core/playwright`), keyboard focus against the sticky elements, the skip link, sharing metadata, the sitemap, and a sweep of every page at 22 viewport sizes for sideways overflow, console errors and the main controls, including the header row at 1219, 1220 and 1221px.

To run one spec against those freshly built variants, build them and pass the spec to Playwright:

```bash
node tests/ux/build.mjs && npx playwright test --config playwright.ux.config.ts tests/ux/enquiry.spec.ts
```

A focused spec is enough while a change stays inside one flow. Run the full `npm run test:ux` when a change spans shared behaviour, or when one spec cannot cover the risk. Playwright serves the two variants on ports 5603 and 5604 by default, or on `UX_PORT_BASE` and `UX_PORT_BASE + 1` when `UX_PORT_BASE` is set.

`npm run test:recheck` runs the same viewport sweep against a build you serve yourself, by default at `http://localhost:5611/germandians` (set `RECHECK_BASE_URL` for another address). Use it for the Pages subpath: build with `SITE_BASE_PATH=/germandians/`, copy `build/client/` into a `germandians` folder, copy its `404.html` into the parent as well (GitHub Pages answers a project site's missing paths with that site's `404.html`), and serve the parent with `node scripts/serve.mjs <parent> 5611`.

## GitHub Pages

In the repository's **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. To override the public site settings listed below, add repository variables under **Settings → Secrets and variables → Actions → Variables** before building.

Pull requests targeting `main` run lint, the copy check, the dMAT bank check, TypeScript checks, a production build and Playwright tests. A successful push to `main` publishes `build/client/` at [gosalar.github.io/germandians](https://gosalar.github.io/germandians/). The workflow builds with `SITE_BASE_PATH` (default `/germandians/`) for both Vite assets and router links. The build places the prerendered pages at their artifact-relative paths, writes the SPA fallback as `404.html`, and writes `sitemap.xml`, `robots.txt` and `llms.txt`. To redeploy after changing a variable, run **Site CI and Pages deployment** manually on `main` from the Actions tab.

**Moving to a custom domain.** After the domain is bought and its DNS points at GitHub Pages (see GitHub's custom-domain documentation), set the domain under **Settings → Pages → Custom domain** and turn on **Enforce HTTPS**. Then set two repository variables: `SITE_BASE_PATH` to `/` and `VITE_SITE_ORIGIN` to the domain's HTTPS origin, for example `https://example.com`. A workflow deployment needs no `CNAME` file. Canonical URLs, sharing tags, the sitemap and `robots.txt` follow these two settings. A new business mailbox replaces `CONTACT.email` in `src/utils/constants.ts`; update the privacy note's description of the email provider at the same time.

## Settings

The site's public settings are `VITE_*` environment variables, validated in `src/utils/siteConfig.ts`. Copy `config/.env.example` to `config/.env.local` and fill in what you need:

| Variable | Allowed value and default behaviour |
| --- | --- |
| `VITE_SITE_ORIGIN` | Public HTTPS origin without a path, used for canonical, sharing and sitemap URLs; combined with `SITE_BASE_PATH`. Missing: `https://gosalar.github.io`; invalid: the same, with a build warning |
| `VITE_WHATSAPP_NUMBER` | International number, 10–15 digits after stripping punctuation, first digit nonzero. Missing or invalid: “Open review form” / “Profile review” links go to the form, with a production warning |
| `VITE_WHATSAPP_COMMUNITY_URL` | Invitation to the WhatsApp community that may be published: an HTTPS `chat.whatsapp.com/…` or `whatsapp.com/channel/…` link. Set: the community page shows “Join the WhatsApp community”. Missing or invalid: no join link; the WhatsApp row offers “Message us on Instagram about joining WhatsApp” instead (invalid values warn at build time) |
| `VITE_FEE_AFTER_ADMISSION` | Advertised service fee; empty shows "Written quote". Timing and any exception are agreed in the written quote. Values longer than 16 characters appear in full in the fee explanation, with "See quote" on the receipt |
| `VITE_INTAKE_STATUS` | `Not confirmed` shows no badge; `Enquiries open`, `Waitlist only`, `Enquiries closed` show one |
| `VITE_INTAKE_SEASON` | `Summer`; accepts `Winter` or `Summer`. Winter uses academic-year notation |
| `VITE_INTAKE_YEAR` | `2027`; accepts a four-digit starting year from `1000` to `9999`. Winter + 2027 displays `Winter 2027/28`; summer displays `Summer 2027` |
| `VITE_PRIVACY_NAMES` | Registered business name / responsible entity, plain text. Shown in the privacy note and in the footer as "Operated by …"; omitted from both in production if empty, with a build warning |
| `VITE_PRIVACY_ADDRESS` | Business postal address, plain text. Shown with the name in both places; omitted in production if empty |
| `VITE_PRIVACY_HOSTING_PROVIDER` | Hosting provider; omitted in production if empty |
| `VITE_PRIVACY_RETENTION` | Confirmed retention period as plain text; omitted in production if empty |
| `VITE_PRIVACY_AUTHORITY` | Relevant data protection authority; example clause omitted in production if empty |
| `VITE_SHOW_SEAT_COUNT` / `VITE_SEATS_LEFT` | `true` shows “N places still open” in the mentors section on Home and the intake with “N of 30 places open” in the footer (for example “Summer 2027: 12 of 30 places open”); any other value hides both (default: hidden). `VITE_SEATS_LEFT` is rounded and kept between 0 and the 30 intake places (`INTAKE_SEATS` in `src/utils/constants.ts`); empty or not a number gives 30 |

CI runs the UX suite. Its builds use `test-results/ux-builds/`, preserving the Pages build in `build/client/` and its configured base path for artifact upload.

## Google Sheets

Each enquiry form sends to its own Google Sheet. Profile reviews (from Home, `/check`, `/requirements`, `/dmat` and `/dmat/practice`) go to the admissions sheet, and the Learn German form goes to the German lessons sheet. A small Apps Script inside each sheet receives the form, adds one row and answers. The two web app URLs are not settings: they are `ENQUIRY_ENDPOINTS` in `src/utils/constants.ts`, because the visitor's browser posts to them and they are public anyway. Until a URL is filled in, that form opens an email draft instead, and the build warns.

**Linking a sheet.** Do this once for each sheet, signed in to the Google account that should own the enquiries:

1. Create the spreadsheet in Google Sheets.
2. Open **Extensions → Apps Script**, replace the code in the editor with `scripts/google-sheets/admissions-sheet.gs` (or `german-lessons-sheet.gs` for the lessons sheet) and save.
3. Choose `setUp` in the function list beside **Run**, press **Run** and allow access. Google may warn that it hasn't verified the app; it is your own script, so choose **Advanced** and continue. A "Profile reviews" (or "German lessons") tab with its headings appears.
4. Choose **Deploy → New deployment**, select the type **Web app**, set **Execute as: Me** and **Who has access: Anyone**, and deploy. If **Anyone** isn't offered, the account is a Google Workspace account whose admin restricts web apps; use another account or ask the admin.
5. Copy the **Web app URL**, which looks like `https://script.google.com/macros/s/…/exec`. Paste it into `ENQUIRY_ENDPOINTS.profileReview` (or `ENQUIRY_ENDPOINTS.germanLessons`) in `src/utils/constants.ts`, then commit and push to `main` to deploy the site.
6. Open the URL in a private window. It shows `{"ready":true,…}`; a Google sign-in page means access isn't set to **Anyone**. Then send one enquiry from the live form and check that its row arrives. That delivery test is the owners' step; the automated tests never reach a real sheet.

After changing a script, publish it under the same URL before deploying a website change that depends on it: **Deploy → Manage deployments**, edit the deployment, choose **Version: New version** and deploy for both sheets, then deploy the updated site and run the live delivery check. A new deployment gets a new URL, which would have to be pasted again. Columns can be moved, and your own columns (a status, for example) added: the script fills its columns by heading, and adds back any of its headings that has gone missing. Rows stay in the sheet until someone deletes them, so delete them in line with the retention period the privacy note states.

**What each sheet receives.** Each form posts one JSON object, and blank optional answers are left out.

| Field | Profile review | German lessons |
| --- | --- | --- |
| `enquiry` | never sent | `"german-lessons"` |
| `name`, `whatsapp` | required | required |
| `email` | when filled in | when filled in |
| `snapshot` | only when the visitor ticks the box that attaches the summary shown above the form | not sent |
| `germanLessons` | `true`, only when the visitor ticks “Teach me German”; the admissions sheet shows “Interested” | not sent |
| `language` | not sent | required |
| `purpose`, `experience` | not sent | when filled in |
| `submissionId`, `consentAt` | see below | see below |
| `consent` | `true` | `true` |
| `source` | `"germandians-website"` | `"germandians-website"` |

- `snapshot` holds that page's summary lines joined with ` · `: the German grade with the marks it came from when the conversion is valid (the grade check), or the answered requirements questions followed by that grade line when the conversion is valid (the requirements page). No example profile or grade band is submitted.
- `submissionId` is a random 36-character UUID, generated when a visitor first sends a form to a Google Sheet and held in memory for that form instance. Retries of the same normalised outbound fields reuse it, so a lost acknowledgement does not append a duplicate row.
- `consentAt` is an ISO timestamp, frozen alongside `submissionId` on the first attempt of that submission and reused on identical retries.
- Editing any outbound detail (including attaching or changing a summary or the “Teach me German” box), choosing “Send another”, or loading a new form instance generates a fresh `submissionId` and `consentAt`. Email drafts get neither.

| Sheet | Tab | Columns |
| --- | --- | --- |
| Admissions | Profile reviews | Received, Name, WhatsApp, Email, Summary, German lessons, Consent given, Submission ID |
| German lessons | German lessons | Received, Name, WhatsApp, Email, Language for explanations, What they need German for, German they already have, Consent given, Submission ID |

**Acknowledgement.** The script answers `{ "received": true }` only after it has written the row, or confirmed an identical retry by `Submission ID`.

- **Retries.** Under the script lock, each script ensures its headings (adding `Submission ID` if an existing sheet lacks it), looks up the `Submission ID` column by heading and checks data rows for an exact UUID match.
  - The same ID with the same recognised enquiry fields (excluding the server-generated `Received` timestamp and ignoring extra owner columns) gets `{ "received": true }`, without another row and without stored row data in the reply.
  - The same ID with materially different fields gets `{ "received": false, "error": "This submission ID was already used with different details." }`, and the stored row stays untouched.
  - A `submissionId` that is present but malformed gets `{ "received": false, "error": "submissionId must be a valid UUID." }`.
  - Existing rows with a blank `Submission ID` stay valid, and older clients that omit `submissionId` keep their original append behaviour during rollout.
- **Refusals.** The script also answers `{ "received": false, "error": … }` when it turns away a request not from the website, without consent, with a missing or overlong field, or meant for the other sheet (which happens if the two URLs are swapped).
- **How the site sends.** Apps Script answers no CORS preflight, so the site sends the JSON as `text/plain`, which keeps it a simple cross-origin request, and follows the redirect through which Apps Script answers (`script.googleusercontent.com`).
- **What counts as received.** HTTP errors, empty or malformed responses and body-level failures do not. The request and response share a 15-second timeout. A failed request keeps the details for retry and shows the email alternative. A lost acknowledgement can still mean the row was written, so the retry messages explain this ambiguity.

**Limits.** The web app URL is public, so anyone who finds it can post to it. The script accepts only requests shaped like the website's forms, with consent, but it cannot tell a visitor from someone imitating the form; delete junk rows if any appear. Text is stored exactly as typed, never as a formula, number or date. The site loads no provider script and no tracking CAPTCHA.

With no web app URL for a form, its button says “Open email draft” and explains the handoff before submission. Opening a draft does not show a receipt. The draft includes the page's summary only when the visitor has ticked it, and the address and copyable details remain available if no email app opens. The privacy note follows the links: a form with a sheet is described as received by Google and kept in Google Sheets, and a form without one keeps the email-draft sentence.

The UX suite never uses the URLs in `constants.ts`. Its `endpoint` build sends to two fictitious web apps (`tests/ux/endpoints.ts`), which every spec that sends a form intercepts, and its `email` build has none. `vite.config.ts` swaps them in only for those builds (`UX_BUILD`).

## Structure

```txt
.github/workflows/pages.yml         # checks pull requests and pushes to main; deploys main to GitHub Pages
.github/workflows/sources.yml       # weekly and manual official-source check
config/.env.example                 # public site settings; copy to config/.env.local
public/                             # favicon, app icons, manifest.json and social preview images (copied into build)
react-router.config.ts              # base path and prerendered pages; writes 404.html, sitemap.xml, robots.txt and llms.txt after the build
vite.config.ts                      # production-mode guard, reads settings from config/, build year, UX test endpoints
playwright.ux.config.ts             # the UX suite: two build variants and the specs each one runs
playwright.recheck.config.ts        # viewport sweep of a build you serve yourself
scripts/build.mjs                   # production build: settings warnings and build year, then the React Router build
scripts/serve.mjs                   # static server for npm run preview and the UX suite
scripts/site-base.ts                # validates SITE_BASE_PATH
scripts/llms-txt.ts                 # generates llms.txt from PUBLIC_PAGES and shared facts
scripts/generate-icons.mjs          # regenerates public/apple-touch-icon.png, icon-192.png and icon-512.png
scripts/generate-social.mjs         # regenerates public/social/*.png from PUBLIC_PAGES with local fonts
scripts/check-sources.mjs           # compares live official pages in SOURCES against scripts/sources-snapshot.json
scripts/sources-snapshot.json       # HTTP status and content hash of each official page when last reviewed
scripts/lint-copy.mjs               # checks site copy against British spelling, tone and dMAT wording rules (scripts/lint-copy.allow.json)
scripts/dmat/                       # dMAT question bank: build-bank.ts writes it, check-bank.ts verifies it
├── core/                           # seeded Core generators: figure sequences, equations, Latin squares
├── passages/                       # academic passage sources, one file per passage in items/
└── audit/                          # four independent audits that check-bank.ts runs on the selected Core tasks
scripts/google-sheets/              # Apps Scripts to paste into the admissions and German lessons sheets
tests/ux/                           # Playwright specs; build.mjs builds the two variants, endpoints.ts holds their fictitious web apps
src/
├── root.tsx, routes.ts             # document, Mantine provider, skip link, route configuration
├── vite-env.d.ts                   # types for the VITE_ settings and the build-time constants
├── routes/                         # metadata, shared site layout, dev-only previews at /_theme and /_dmat
├── pages/
│   ├── Home/                       # one folder per section: index.tsx + styles.module.scss (+ data.ts, hooks);
│   │                               # CommunityIntro and LearnGermanIntro (separate sections) and ToolsInvitation lead to the pages below
│   ├── Tools/                      # free tools directory at /tools: guides and the tool groups, read from shared constants
│   ├── Faq/                        # full FAQ at /faq: answers in data.tsx, grouped under the ids in utils/faqSections.ts
│   ├── Check/                      # grade check only; data.ts holds its copy, logic.ts builds the result from the conversion
│   ├── Requirements/               # beginner's guide to master's admission; copy in each folder's data.ts:
│   │                               # Opening, Questions (the Fragebogen), NextSteps (the Laufzettel), Guide, CommonQuestions, OtherApplicants;
│   │                               # Guide holds TopicCard, CostsTable, Stamp and one file per topic in topics/
│   ├── Dmat/                       # official format, registration and test-day guide
│   ├── DmatPractice/               # start and breaks; the runner, record and question files load on demand (screens.ts, bank/, bank/legacy-v1/);
│   │                               # History lists past attempts as task counts, saved in this browser only
│   ├── ApplicationPlan/            # programme list with dates, document lists and export; slices PlanToolbar, RouteSelector, AddProgrammeForm, ProgrammeCard
│   ├── CreditMatch/                # subject credits and course mappings; slices Toolbar, ProgrammeContextPanel, SubjectAreasPanel, CoursesPanel, SummarySheet, SourcesPanel
│   ├── GermanWords/                # searchable glossary, grouped by topic
│   ├── Budget/                     # study budget planner in euros and rupees; slices WorksheetHeader, BudgetInputs, OfficialFeesSection, BudgetSummary; copy in data.ts
│   ├── Arrival/                    # arrival checklist: steps after landing, ticked in this browser only; copy and sources in data.ts
│   ├── SopPlanner/                 # five-part Statement of Purpose outline and stock-phrase check; slices PartCard, SummarySidebar, MentoringBand; copy in data.ts
│   ├── About/                      # data.ts holds the copy and TEAM; TeamGallery (portraits and profile dialog), Portraits (stand-in animals), ExperienceRecord
│   ├── Community/                  # community page; channels and copy in data.ts
│   ├── LearnGerman/                # German lessons page, enquiry form and themed word decks
│   ├── ChoosingHelp/               # six questions to ask any adviser, with Germandians' answers read from shared constants
│   ├── Parents/                    # guide for parents: costs, blocked account, scope of help, fee timing
│   ├── Privacy/                    # standalone privacy note
│   ├── Terms/                      # standalone terms of use
│   └── ErrorPage/                  # 404 and route errors; copy in data.ts
├── components/
│   ├── Contact/                    # shared enquiry form for /, /check, /requirements, /dmat and /dmat/practice
│   ├── CommunityBand/, MentoringOffer/  # reusable community and service sections
│   ├── ContentContainer/, MinimalNav/, PageHeader/  # shared layout pieces
│   ├── DraftConflict/              # conflict message and version choices for saved worksheets and checklists
│   ├── InlineConfirm/              # Cancel-first destructive confirmation group (useInlineConfirm)
│   └── SiteHeader (with NavGroup and ToolsNav), SiteFooter, MobileActionBar, SkipLink, Brand, HomeSectionLink, SourceNote, DmatNote
├── contexts/PageChrome/            # menu state, hero/form visibility and immersive practice screens
├── contexts/VisitAnswers/          # marks typed on /check and answers given on /requirements, kept in memory for the visit
├── hooks/                          # useReplayOnFirstView, useSettleHashScroll
├── services/                      # enquiry.ts sends to a Google Sheet or opens an email draft; profileReview.ts, germanLessons.ts
├── assets/images/                  # site images; owner-approved team photos go in team/ (see Team profiles)
├── themes/                         # palettes, layered styles, component overrides
└── utils/                          # constants (nav, contact, shared wording); sections.ts (section ids,
                                    # re-exported from constants.ts); pageRegistry (one entry per public page);
                                    # publicPages (titles and descriptions); faqSections (anchor ids on /faq); siteConfig (env); applicationFacts
                                    # (dated sources and costs); gradeConversion (marks to German grade, shared by
                                    # /check and /requirements); requirements/ (topics, questions, logic);
                                    # dmat/ (session timing, marking, history and storage); budget/ (budget totals and storage);
                                    # applicationPlan/ (programme planning and export); creditMatch/ (course mappings and export);
                                    # useSharedDraft, mergeDraft and draftLock (coordinate local worksheet edits);
                                    # sopPlanner/ (word counts, stock-phrase check and useSharedDraft storage adapter);
                                    # csv (shared RFC 4180 + formula-injection escaper), browserFile (text download),
                                    # focus (scroll focus clear of the sticky header and phone action bar);
                                    # communityChannels (the community rows), germanWords (everyday word cards for
                                    # Learn German and the dMAT break), createItemId (IDs for new worksheet entries),
                                    # motion (reduced-motion check); metadata, publicSite, contactSettings, styles
```

## Notes

Conventions for code, styling, typography, copy, accessibility and tests are in [AGENTS.md](AGENTS.md), including the steps for adding a page or a Mantine component and the rules for fonts and breakpoints. These notes describe where content lives and how the main features work.

### Content and facts

- **Process and costs.** Shared fee wording lives in `constants.ts`; intake labels and readiness in `siteConfig.ts`; dMAT, housing, tuition and external costs with dated official sources in `applicationFacts.ts`. Re-read the official page before changing a figure there, and update its review date. The seven-month journey is an overlapping example, not a duration promise. The fee promise is the standard arrangement; the written quote defines exceptions and payment terms.
- **Requirements page.** The ten guide topics are data: one file each in `src/pages/Requirements/Guide/topics/`, in the shape of `Guide/types.ts`, shown by `TopicCard`. Topic ids, titles (`REQUIREMENT_TOPIC_TITLES`) and anchors are in `src/utils/requirements/topics.ts`, and links from other pages use its `requirementsHref`. The six questions, the next-steps logic and the summary lines are in `src/utils/requirements/`; the step wording is `STEP_COPY` in `NextSteps/data.ts`. The guide is in the prerendered HTML and reads without JavaScript; only the questions and the slip need it. Answers are held in `contexts/VisitAnswers/`, mounted by the site shell, so they survive moving between pages and clear on reload. Nothing is stored. The costs topic and the dMAT detail read `applicationFacts.ts`, and every official page the guide links is one `SOURCES` entry there, with its review date.
- **Housing and settling in.** The home section of that name has two cards, “Before you fly” and “Once you land”, each with practical points, and the availability line under them. The first card covers room applications and temporary stays (`HOUSING` in `applicationFacts.ts`) and that rent and deposits go to the landlord or residence (`HOUSING_SUPPORT.costs`). The second covers city registration and the bank account (`SETTLING_IN`) and links to the arrival checklist. Their official sources are listed under the cards. The line under the cards adds that help finding a temporary stay is complimentary and outside the standard service (`ARRIVAL_SUPPORT.complimentary`) and that the written quote sets out what the support covers (`ARRIVAL_SUPPORT.quote`). The sentences the journey, the commitments table and the FAQ share (the availability limit, the after-arrival summary, which help is complimentary and the quote sentence) are `ARRIVAL_SUPPORT` in `constants.ts`. Complimentary help is outside the standard service, so the receipt doesn't list it. The scope of the help comes from the owners; official housing facts and their sources stay in `applicationFacts.ts`.
- **Claims about the team.** The community audience and unpaid guidance figures each have one constant in `constants.ts`. About tells the origin story in full and lists the mentors; Home links directly to the profiles. The audience figure is never used as a count of students guided. The team's size is held only to work out students per mentor; the owners have chosen to publish the cap per mentor and the intake places, not the number of mentors. The one exception is the About page's six stand-in team cards, which the owners chose to show until the real profiles arrive. Don't add a statement about other consultancies, a mentor's details or a student's case without a source from the owner.
- **Business identity and copyright year.** The footer names the operating business from the privacy settings and shows nothing when they are empty. The year is fixed at build time (`BUILD_YEAR` in `scripts/build.mjs`, passed through `vite.config.ts`), so the prerendered page and the browser always agree.
- **Team profiles.** `TEAM` in `src/pages/About/data.ts` holds six stand-ins (`standIn(1, 'peacock')` to `standIn(6, 'owl')`: "Team member n" with a drawn animal from `Portraits.tsx`) until the owners send the real profiles, and `npm run build` warns while any remain. AGENTS.md (Copy) says what a profile may contain. To add a person, replace a stand-in line with a full profile whose `portrait` is `{ kind: 'photo', … }`. Keep each photo's original where the owner provided it and add an optimised JPEG (about 800px on the long edge) as `src/assets/images/team/<id>.jpg`, imported in `data.ts` with its width, height, alt text naming the person and an optional focal point. `data.ts` imports images, so the registry and metadata modules never import it. Each portrait opens the person's profile sheet in a dialog.
- **German lessons.** The charge, certificate and language sentences, the email subject and the “Teach me German” wording are `GERMAN_LESSONS` in `constants.ts`; the home intro, the page, its form and the tick box read them and show the charge and certificate terms beside each action. Lessons are separate from the admissions service and its fee promise. The enquiry has its own form on the page (`src/pages/LearnGerman/GermanLessonsForm.tsx`, service `src/services/germanLessons.ts`) and its own Google Sheet; the profile-review form only notes an interest, which goes to the admissions sheet, and links to it. Neither goes through WhatsApp. No teaching languages, levels, formats, schedules or prices are published until the owners confirm them.
- **Community.** The community page shows the audience figure with its shared label, the channels, how the community shaped the consultancy and how it differs from the paid mentoring. The WhatsApp row offers a join link only when `VITE_WHATSAPP_COMMUNITY_URL` is set.
- **Privacy settings.** They accept plain text without brackets. Missing details remain highlighted in development builds. Production omits missing clauses and prints a warning for each missing setting; the team must still confirm these details before launch. For a form with no Google Sheet linked, production explains that the visitor sends the form through their email app.

### dMAT practice

- **dMAT question bank.** The Core questions are generated with seeded runs and the academic passages are maintained in `scripts/dmat/`. Both follow the task formats published by g.a.s.t. Regenerate the bank with `node scripts/dmat/build-bank.ts`, then run `npm run check:bank`. Change the generators or passages when updating the content. Besides its own checks, `npm run check:bank` runs four independent audits in `scripts/dmat/audit/` on the selected Core tasks: the figure sequences, the equations, the Latin squares, and the worked solutions and wrong-option notes. The practice route loads the selected mock's sections when needed (using `bank/legacy-v1/` only to resume or review pre-revision `figureRevision: 1` sessions), and the homepage never fetches the bank. Finished attempts stay in the browser and support an untimed review of missed questions.

### Checks

- **Official source checks.** `.github/workflows/sources.yml` runs `node scripts/check-sources.mjs` each week and on manual dispatch against `scripts/sources-snapshot.json`, writing changed or unreachable `SOURCES` URLs to the workflow summary without running on pushes or pull requests. After re-reading a changed official page and updating its review date in `applicationFacts.ts`, refresh only that page's entry in the snapshot, as AGENTS.md (Tests) describes: `--update` on its own rewrites the whole snapshot, which would also hide changes on pages nobody has re-read.
- **Copy checks.** `node scripts/lint-copy.mjs` scans site copy and JSX text for American spellings, exclamation marks, guarantee wording, hype words, and forbidden dMAT terms (`AI`, `artificial intelligence`, `generated`), allowing only the reviewed entries in `scripts/lint-copy.allow.json`.

### Pages, navigation and builds

- **Adding pages.** A public page is one entry in `PAGE_REGISTRY` (`src/utils/pageRegistry.ts`) with a thin route module in `src/routes/` and its title, description and preview-image labels in `src/utils/publicPages.ts`. Routes, prerendering, the sitemap and the UX suite's shared checks follow that entry. AGENTS.md (Public routes) lists the steps, including linking the page and drawing its preview image.
- **Navigation.** The header reads `NAV_MENU` (`NAV_ENTRIES` in `constants.ts`). The Free tools label links to `/tools`; the adjacent button expands the same stage groups that appear on the directory. Admissions and About keep their existing groups. FAQ opens `/faq`, and the profile-review button lands at the introduction above the form. Below 1220px (`$bp-nav`) the phone menu replaces the inline row. The footer uses the same `PAGE_LINKS`.
- **Homepage and FAQ.** Home follows the offer with fees, the journey (its example month-by-month timeline stays closed until opened), housing, the community, German lessons, mentorship, the SOP revision example and the admissions case, the featured questions and the profile-review form. After the form, the free tools strip previews four tools and links to `/tools`. The FAQ route and homepage share the same answer data; a featured question links to its group on the full FAQ when that group holds more answers, and the written-quote link opens that answer. Old `/#faq-fees` links forward to `/faq#written-quote`.
- **Sharing metadata.** Canonical, Open Graph and Twitter tags are absolute URLs built from `VITE_SITE_ORIGIN` and the base path. The 404 page and `/_theme` are `noindex` and are left out of the sitemap. Crawlers read `robots.txt` only at the root of a host, so it takes effect once the site is served from a custom domain; until then the sitemap can be submitted to search engines directly. Real link previews in WhatsApp and Instagram can only be checked once the site is public.
- **Builds are always production builds**, even when a machine has `NODE_ENV` set to something else (see `vite.config.ts`).
