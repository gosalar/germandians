# Germandians development

Germandians is a student-led consultancy for Indian applicants to German universities. Read `README.md` first for setup, settings and the page directory. `src/utils/pageRegistry.ts` lists the public routes. This guide records the owner’s decisions and the conventions to follow when changing the site.

## Hard rules

1. **Work on a task branch.** Run `git status --short --branch` first. From a clean checkout use `git switch -c feat/<task>`. If the current checkout has someone else’s work, use a separate worktree from the intended base. A new worktree starts from a commit. Check whether the task depends on staged or unstaged changes in the original checkout.
2. **Commit, push, merge or open a PR only when the user asks for that action.** A push to `main` starts the Pages workflow. A successful run deploys the checked build.
3. **Never push `main` wholesale.** When the user authorises a push, fetch `origin/main` and inspect `git log --oneline origin/main..<sha>` for the named commit. `git push origin <sha>:main` publishes every missing ancestor too. Proceed only if the update is a fast-forward and the entire range is authorised. Otherwise stop and identify the extra commits or divergence. Report what stayed local.
4. **Preserve other people’s work.** Check both the index and the working tree. Leave others’ changes, including untracked files, in place. Never revert, reformat, stage or commit them, or switch branches over them without asking. Preserve a `.Codex/` entry in `.gitignore` if present.
5. **Never run commands that discard work:** `git clean`, `git stash -u`, `git reset --hard`, `git checkout -- .`, force-push. Untracked files here can be someone's only copy.
6. **Never send a real enquiry.** Tests intercept every form request. A delivery test against a real endpoint or inbox is the owner's step.
7. **Never invent facts** about the business or about German admissions: no prices, counts, names, cases, quotes, success rates, deadlines, guarantees or partnerships. Details about real people (names, photos, their stories) come only from the owner. Ask, or leave the claim out.
8. **Keep page loads and student tools free of third-party requests.** Self-host fonts and assets. No analytics, provider scripts, remote fonts or profiling CAPTCHAs. The permitted external form request is a visitor’s deliberate, consented submission to that form’s configured Google Sheets web app, including its response redirect.
9. **Write commit and PR text in the owner’s voice.** Use a plain imperative subject, like the existing history. Omit tool names, AI attribution, session links, generated-by lines and co-author trailers from commit messages, PR titles and PR descriptions.
10. **If your environment can't write inside `.git`,** say so and carry on with the file changes. Don't work around it; the user creates the branch or commit.
11. **Stay in scope.** Fix what you were asked to fix. Report other problems you notice; don't change them.

## Commands

```bash
npm ci
npm run dev                  # http://localhost:5173
npm run lint
npm run check:bank           # validate the dMAT question bank
npm run test:unit            # Node's built-in runner over tests/unit/
npm run lint:copy            # check site copy against the writing rules
npm run check:sources        # report official-source drift and unreachable URLs
npm run check:sources -- --strict  # also return failure for either result
npm run typecheck            # route types, then TypeScript
npm run build                # typecheck, production build, prerender into build/client/
npm run preview              # serves build/client at http://localhost:4173
npm run test:ux              # build both pinned variants and run the Playwright suite
npm run test:recheck         # viewport sweep of an already-served build (see README)
```

## Stack and structure

React 19, React Router 8 in framework mode with build-time prerendering, Vite 8, strict TypeScript, Mantine 9 with a brand theme, SCSS modules, React Compiler.

- **Page structure.** Keep pages in `src/pages/`. Home sections use `index.tsx`, `styles.module.scss` and, where needed, `data.ts` or `data.tsx`. Give Home introductions a short summary and a link to the full page. Home has no dMAT introduction: visitors reach the guide and practice through the Admissions menu and the free tools directory (`/tools`), which `ToolsInvitation` links to.
- **Public routes.** Add a thin route module in `src/routes/` and an entry in `src/utils/pageRegistry.ts`. Put the title, description and share-card fields in `src/utils/publicPages.ts`. These modules must load in plain Node. Keep JSX, styles, images and browser APIs out of their imports. The route module's `meta` calls `pageMetadata`. The registry drives routing, prerendering and the sitemap. List the section IDs the page actually renders. A `site` page needs `top` for the footer and a focusable `<main id="main-content" tabIndex={-1}>` for skip links and route changes. When adding a page, give its key the appropriate artwork in `scripts/generate-social.mjs` (the default is the privacy design). For new or revised share cards run `node scripts/generate-social.mjs` and review the generated image in `public/social/`. Keep share cards free of anything that can change (fees, intake, numbers). To link the page, add a destination and a `PAGE_LINKS` entry in `constants.ts`, add it to `FOOTER_LINKS` in `src/components/SiteFooter/data.ts` and link it from the pages it relates to; see Navigation for the header.
- **Copy and rules.** On `/check`, put scale presets and result wording in `src/pages/Check/data.ts` and build the result in `logic.ts`. Keep conversion, validation and the shared summary grade line in `src/utils/gradeConversion.ts`. On `/requirements`, keep section copy beside the section, one topic per file in `Guide/topics/`, topic shapes in `Guide/types.ts`, and questions, IDs and decision logic in `src/utils/requirements/`. Components render these decisions.
- **Where the admissions detail lives.** `/check` converts grades. `/requirements` holds the rest of the admissions detail and the costs paid to other organisations. Home keeps the short fee section and three introductory questions; detailed quote terms and payment timing live on `/faq`. Germandians' own fee wording never appears in `/requirements`'s own content.
- **Where dMAT detail lives.** `/dmat` explains the test format, registration, test day and results. The requirements topic explains when the test applies and where it fits in the APS procedure. Both pages read dated official facts from `applicationFacts.ts`. The Admissions navigation group links to `/requirements`, `/dmat` and `/dmat/practice`. Free tools links to the practice page.
- **dMAT practice.** Load question sets and the test and record screens when the practice needs them, fetching the next ones ahead (`screens.ts`). The pause and break screen ships with the page, so a test can always reach its next section. Keep the running test screen plain and report task counts and explanations in the practice record. Official scores, percentiles and pass or fail labels belong to the test provider. The practice session stays in the visitor's browser and is never attached to an enquiry. Keep official practice material outside the repository. Edit Core generators or academic passage sources under `scripts/dmat/`. Run `node scripts/dmat/build-bank.ts` and `npm run check:bank` after a bank change. Preserve support for the `figureRevision` of saved sessions and history. Use the dev-only `/_dmat` route to preview practice screens.
- **Cross-page constants** (nav links, contact details, shared wording such as `FEE_PROMISE`) are in `src/utils/constants.ts`. Section ids live in `src/utils/sections.ts` and are re-exported from `constants.ts`. Routes are derived from the page registry, not typed in `constants.ts`.
- **One source per fact.** Reuse `siteConfig.intake` for the intake. Keep team size, students per mentor and intake places in `src/utils/constants.ts`. Team size is for the capacity calculation only and must never be published. The Home community and German lessons sections and their full pages share `COMMUNITY` and `GERMAN_LESSONS` for their respective facts. `ORIGIN_STORY` belongs to About and `DMAT_PRACTICE` to the dMAT practice page and the terms; Home no longer shows either.
- **Settings.** Validate public `VITE_*` values in `src/utils/siteConfig.ts`. Use `contactSettings.ts` for contact validators and `publicSite.ts` for the public origin so the browser and build agree. Document a new public setting in `config/.env.example`, the README Settings table, `src/vite-env.d.ts` and the Pages build environment. Pin its test values in `tests/ux/build.mjs` so local settings cannot leak into the suite. Empty or invalid public settings need a safe fallback. `SITE_BASE_PATH` is a separate build variable validated in `scripts/site-base.ts`.
- **Option lists are `as const` arrays with types derived from them.** An invalid value should be a type error.
- **Profile-review form.** Home, `/check`, `/requirements`, `/dmat` and `/dmat/practice` import the public entry in `src/components/Contact/`. Only the checker and requirements guide offer a summary. Show the visitor the full text. Attach it only when they tick the initially empty checkbox and clear the selection when the summary empties. Include only their actual entries and require a valid grade conversion for the checker.
- **Each enquiry has its own form.** The profile-review and German-lessons forms have separate questions, consent, receipts, email subjects and sheets. The lessons form is on `/learn-german#german-lessons-form`. Ticking “Teach me German” on a profile review adds `germanLessons: true`, names lessons in the consent, shows the terms and links to that lessons form in a new tab.
- Both forms use `src/services/enquiry.ts`. `ENQUIRY_ENDPOINTS` in `constants.ts` holds their public web app URLs. An unconfigured form opens an email draft. A configured form posts JSON as `text/plain`, follows the Apps Script redirect and requires a 2xx JSON acknowledgement with `received: true` and no `error` or `errors` field. A retry with identical normalised fields reuses its `submissionId` and `consentAt`. Keep the comparison key in memory. When the payload changes, update the relevant Apps Script under `scripts/google-sheets/`, its columns, the README Google Sheets section and the affected tests. The owner publishes a new version of that script on the same deployment.
- Shared components, services and fact modules never import from a page folder.
- **Section links.** Use `HomeSectionLink` for shared Home anchors. It resolves the hash on the current page if the registry lists it and otherwise routes to Home. For a section owned by another page, link to its route and hash together, as the lessons form requires. Use plain local anchors (`hashLink`) for topics on `/requirements` and `requirementsHref` from other pages.
- **Navigation.** `NAV_ENTRIES` in `src/utils/constants.ts` drives `NAV_MENU` for the header and phone menu. The footer chooses from the shared destinations in `src/components/SiteFooter/data.ts`. A header group is a disclosure button that opens on click, Enter or Space. Escape returns focus to the trigger. An outside click, focus leaving, link selection or navigation closes it. Keep the phone groups as labelled lists and the desktop groups keyboard accessible. At 1220px the header row has no room for another top-level link, so related pages share a group and a new page joins the header only inside one. Recheck the header with each group open at 1219, 1220 and 1221px when changing its entries.
- **Site shell.** `src/routes/site-layout.tsx` supplies the header, footer, phone action bar, `PageChromeProvider` and `VisitAnswersProvider`. Hide chrome during immersive dMAT sections and breaks and in print. Clear immersion on navigation. Grade inputs and requirements answers survive client-side navigation in memory and clear on reload. Keep them out of storage and URLs. Privacy and the 404 use minimal navigation. The error page must render without site providers. Use the shared page header and container on utility pages.
- **Shared controls come from Mantine** with a brand theme in `src/themes/`. See "Mantine" below.

## Mantine

Mantine 9 is used with its own styles: not in unstyled mode, and not through a CSS-in-JS library.

- **Styles load per component, inside a cascade layer.** `src/themes/mantine-styles.ts` imports each component's `.layer.css`. The site's SCSS is unlayered, so it always wins without `!important`. Never import `@mantine/core/styles.css` or any unlayered Mantine stylesheet.
- **Theme overrides.** `src/themes/index.ts` builds the theme with `createTheme` and registers overrides from `src/themes/<Component>/`. Keep each component’s options and `classNames` in its `index.ts` or `index.tsx` and its styles in `styles.module.scss`. Style variants and sizes through their data attributes.
- **Use the themed controls for shared UI:** buttons, text fields, accordions and status badges. `Button` takes `variant` (`navy`, `navy-step`, `yellow`, `yellow-dark`, `ring`, `ring-dark`, `outline`, `menu`) and `size` (`nav`, `md`, `lg`, `step`, `submit`, `menu`). A link that looks like a button is a `Button` with `component="a"`, `component={Link}` or `component={HomeSectionLink}`.
- **A new look is a new variant in the theme,** not a one-off override in a page's stylesheet.
- **Adding a component:** add its `.layer.css`, and those of any component it depends on, to `mantine-styles.ts`. If it needs brand styling, add its override folder and register it in `src/themes/index.ts`. Add it to the dev-only preview at `/_theme` (`src/routes/theme.tsx`), then review it in the browser and check its affected uses as described below.
- **Per-instance styling** uses `className` or `classNames` with SCSS module classes. Reserve inline styles for values supplied by data.
- **Forms use `@mantine/form`** (`useForm` with a `validate` map, as in `ProfileReviewForm`). Reach for `@mantine/hooks` (`useIntersection`, `useReducedMotion`, `useWindowEvent`) before writing your own hook.
- **The theme sets the cross-cutting behaviour:** light scheme only, the focus ring (`focusClassName`), `respectReducedMotion`, and font families through CSS variables. Don't override those per component.
- **Bespoke controls.** Preserve the receipt, stamp cards, comparison tables, month explorer, native consent checkbox and the requirements questionnaire, next-steps slip and “Für dich” stamp. Keep bespoke visuals in their feature folders, and keep a control custom when no shared variant can reproduce its design. Keep native `<details>` for requirements topics, the requirements common questions and the `/faq` questions so they open without JavaScript. The About profile sheet uses `<dialog>` with Escape, close-button and backdrop dismissal and returns focus to the portrait. Learn German word cards use `aria-pressed` and expose both faces to screen readers.

## Code conventions

- **Prerendering must stay clean.** Pages are rendered to HTML at build time and hydrated in the browser. Anything that reads `window`, `document`, `matchMedia`, storage or the clock runs after mount. Zero hydration warnings and zero console errors.
- **React Compiler is on.** Don't add `useMemo`, `useCallback` or `memo` by hand.
- **No new runtime dependencies** unless the task is impossible without one. Say why if you add one. Don't add a third-party test framework: put pure logic in `tests/unit/` with Node's built-in runner, and extend `tests/ux/` for behaviour.
- **External links** open in a new tab with `rel="noopener"`.
- **Facts from outside organisations** (APS, dMAT, uni-assist, visas, tuition) come from the official source, are re-read when you change them, and are shown with a source link and a "last reviewed" date kept in data.
- **Saved work stays in the browser.** dMAT sessions and history, the application plan, credit worksheet, budget, SOP outline, arrival ticks and word-deck progress store visitor entries in `localStorage`. Use each tool’s storage module. The word decks live on `/learn-german` and use `src/pages/LearnGerman/WordDeckStorage.ts`. `/german-words` is the glossary. Document new saved data in the privacy note.
- The application plan, credit-matching worksheet, budget, SOP planner and arrival checklist pass their storage adapters to `useSharedDraft`. It merges independent edits under a Web Lock and asks the visitor to resolve competing changes. Where Web Locks are unavailable, an empty IndexedDB store coordinates writes. Give new collection entries a stable ID across tabs and keep the storage adapter compatible with saved entries.
- **Keep the README true.** Update the pages list, the Settings table, the Structure tree, the test counts and the Notes when your change affects them.
- **Logic and state:** keep substantial pure logic, interaction state and network calls apart where it helps; keep shared context narrow.
- **Documentation upkeep:** a change that alters one of these conventions updates `AGENTS.md` in the same change; a one-off exception is recorded with its scope.

## Styling

- SCSS modules plus the Mantine theme. No other styling system.
- Colours, fonts and breakpoints come from `src/utils/styles/_tokens.scss`; shared patterns from `_mixins.scss` (`from`, `below`, `section-padding`, `container`, `touch-area`, the typography mixins). Don't hard-code a value a token covers. Keep brand colours in step with `src/themes/colors.ts`.
- Breakpoints are CSS media queries through `from($bp-…)` and `below($bp-…)`, never JavaScript resize state. `$bp-nav` is 1220px; `/check`'s own two columns use `$bp-check-columns` (1100px), not `$bp-nav`.
- No `!important`. No setting `element.style` from event handlers; use CSS states and data attributes.
- About, Community and Learn German share `pop-shadow`, `sticker`, `reveal-on-scroll` and `float` from `_mixins.scss`. Keep their keyframes in the mixins for CSS Modules scoping. Run motion only under `prefers-reduced-motion: no-preference` and show the finished state otherwise.
- Touch targets are at least 44px on touch screens (`touch-area`).
- The visual identity stays: the receipt, the stamp cards, the form styled as a German form, the palette. Change them only when the task says so.

## Typography

Three self-hosted brand fonts, used by role:

| Role | Font | Shared definition |
| --- | --- | --- |
| Page and section headings, display numbers | Archivo Variable | `$font-display`, `display-heading`, `sub-heading` |
| Prose, form questions, page introductions, navigation and action buttons | Hanken Grotesk Variable | `$font-body`, `body-copy`, `page-lead`, `navigation-font` |
| Metadata labels, compact choices and data-entry values | Barlow Semi Condensed | `$font-label`, `label-font` |

- `_tokens.scss` owns the family stacks; `global.scss` exposes them as CSS variables for the Mantine theme. Don't write literal family stacks in components, and don't change family at a breakpoint.
- Use `display-heading($size)` for page titles and `page-lead($size)` for their introductions. Utility pages may use smaller sizes than the home hero; family, weight and heading width stay the same for the same role.
- Content shown twice, in compact and full layouts, uses the same role. Both grade classifications use `label-font(700, 16px)`; every checker answer and preset button uses `label-font(700, 15px)`.
- Inline and phone navigation share `navigation-font` (Hanken 600). Journey phase labels and phone phase choices use Barlow 700. Adjust size for touch layouts while preserving the family and weight.
- Load Hanken and Archivo at weights 400–900 and Barlow at 400, 500, 600, 700 and 800. Use the Archivo `wdth` files for both its weight and width axes.
- Fonts load locally from Fontsource. Keep the Archivo and Hanken Latin preloads in `src/root.tsx` in step with `fonts.scss`, and let Vite generate their URLs so the base path is respected.
- Keep `text-size-adjust: 100%` and its WebKit prefix so phones don't inflate text. Browser and accessibility zoom must keep working.
- Headings, body copy and metadata are meant to differ. Consistency means one definition per role, not one font or size everywhere.

## Copy

- Plain and direct, short sentences, British spelling ("programme", "organisations", "personalised"). No hype words, no exclamation marks, no "guaranteed".
- Never predict admission or suggest suitability from a grade. Universities decide; requirements are programme-specific.
- Team profiles use only owner-approved names, roles, biographies, photos and optional details. With an empty `TEAM`, omit the team section. The owner-approved exception is the six `standIn(n, animal)` entries in `src/pages/About/data.ts`. Keep “Team member n”, “Mentor”, the labelled animal from `Portraits.tsx` and only the details true of every mentor. The build warns while stand-ins remain. Replace each with its approved profile and keep the team size out of public copy.
- Describe a service as help or guidance through the concrete things the team does, not "we handle everything". Wherever the offer is described, state its availability limit beside it; a one-line summary that only names the help can leave the limit to the section it points to. The service's scope comes from the owners: an official source supports a rule, never the claim that Germandians offers something.
- No claims about other consultancies or schools without a source.
- Don't decide legal questions (which privacy law, tax or disclosure applies). Build the place for the answer and flag what's missing.
- Describe what is on the page. Don't tell visitors what was left out or why (that a detail was withheld, that someone asked not to be named, that something needed permission).
- List every copy change in your report as before → after.

## Requirements guidance

- Requirements guidance is programme-specific and never predicts admission. The programme's own rules win over general guidance: APS is the source for APS, the test provider for the test, the German missions for visas. Where official guidance is unclear, say so and name who to ask.
- An unknown answer never establishes an exemption. Give unresolved questions a “Find out” step. For dMAT, a reported outcome that already settles the question takes precedence over uncertainty about another exemption. Keep follow-up visibility, clearing and outcome order together in `src/utils/requirements/logic.ts`. Hidden answers must disappear from both the slip and any enquiry summary.
- Reported evidence is not verified evidence. The slip says what the visitor reported, never that a certificate or document has been checked.
- Keep the guide, next steps and optional enquiry summary consistent with the shared facts. For dMAT, distinguish passing both JEE exams from passing one. For a VPD, distinguish the uni-assist request, the university application and the final document deadline. Attribute a university’s pending-document procedure to that university.
- A summary is sent only when the visitor ticks it. Answers go nowhere while the visitor answers.
- Every topic follows one pattern: what it is, who it applies to, what to do and where to check, with more detail underneath. It ends in something to do and somewhere to click; "check with your programme" is never the whole answer, so show where a programme publishes its rules, using a real programme as a labelled example. Explain each acronym (APS, dMAT, uni-assist, VPD, ECTS, anabin) in one plain sentence where it first appears in a topic, and translate German words.
- Figures: a figure one official body sets for everyone (a fee, a test date, the monthly living-money rate) may appear with its source and review date, as may a named programme's own published rule shown as an example with source and date, and the sourced facts already in `applicationFacts.ts`. Never show "typical" or "competitive" test scores, grade cut-offs, percentage-to-grade bands, admission chances, an ECTS total worked out from years of study, a CGPA multiplier, or universal deadlines, processing times, file-size limits or document-age limits. Read programme examples from the programme's own page when the copy is written.
- Every official page the guide links is one `SOURCES` entry in `applicationFacts.ts`, with its review date: the date the source was read, not the date the copy was edited.

## Accessibility and layout

- Keyboard access, visible focus, labels, ARIA and reduced-motion behaviour must keep working wherever you touch them. Errors are announced and understandable without colour.
- Sticky elements (the nav, sticky section intros, the phone action bar) must never cover the focused element.
- For UI changes, review affected pages or components in a real browser at phone, tablet and desktop widths: 320, 390, 768, 1024 and 1440, plus the in-between widths around any breakpoint you touched. Check wrapping, spacing, clipping, sideways scrolling and sticky overlap, and exercise affected controls by keyboard and pointer. Review shared layout or theme changes on their affected page types; unrelated pages do not need a fresh sweep for every edit.
- Visual quality is assessed in the rendered UI; tests do not replace that review.

## Tests

| Suite | Covers | Notes |
| --- | --- | --- |
| `npm run lint`, `npm run typecheck` | ESLint, route types, TypeScript | |
| `npm run build` | Production build and prerender | Reads `config/.env.local` if present |
| `npm run check:bank` | Generated dMAT bank, question checks and the four independent audits in `scripts/dmat/audit/` | Runs in CI before the build |
| `npm run test:unit` | Shared pure logic: grade conversion and summary lines, three-way draft merge, SOP outline storage and analysis, CSV escaping, focus visibility, dMAT marking | Node's built-in runner over `tests/unit/`; no dependency, no browser |
| `npm run test:ux` | Public routes, accessibility, responsive layouts, grade conversion, requirements, enquiry delivery, dMAT practice and saved student tools, including cross-tab conflicts | Builds `endpoint` and `email` under `test-results/ux-builds/`. The first pins fictitious Sheets endpoints and a WhatsApp number. The second exercises fallback settings. `playwright.ux.config.ts` selects the specs for each variant. |

`npm run lint:copy` reports unapproved wording and exits with code 1. It checks `constants.ts`, `data.ts`/`data.tsx`, requirements topic modules and page `index.tsx` files. Additional rules cover dMAT code and data. Keep reviewed exceptions, with their reasons, in `scripts/lint-copy.allow.json`.

`npm run check:sources` compares live official pages with `scripts/sources-snapshot.json`. The default command and the weekly or manually dispatched `.github/workflows/sources.yml` report changes and fetch failures. Use `npm run check:sources -- --strict` to make either fail the comparison. Re-read affected sources before updating facts or review dates. `--update` rewrites the whole snapshot. For a partial review, ensure `test-results/` exists, generate a candidate with `node scripts/check-sources.mjs --update --snapshot test-results/sources-candidate.json` and copy only successfully fetched, reviewed entries into the tracked snapshot. Keep other drift visible.

`.github/workflows/pages.yml` runs lint, the dMAT bank check, the production build (including typechecking) and the UX suite for PRs targeting `main`, pushes to `main` and manual dispatches. Only PRs run copy lint in that workflow. A successful push or manual run on `main` can deploy `build/client/`.

- **Keep automated tests proportional to the risk.** Extend the relevant Playwright spec for changes to navigation, enquiry consent and retries, calculations, dMAT timing and completion, saved work or keyboard access. Reuse existing coverage.
- **Routine edits should stay lightweight.** Copy, spacing, colour and static-content edits do not automatically need new tests. Use browser review for their visual impact. Add an automated check only when there is a specific behaviour or defect worth protecting.
- **Assert outcomes.** Select controls by role, label and accessible name, or by stable ID. Assert exact text where wording matters, such as consent or fees. Keep meaningful accessible-name checks.
- **Run the checks affected by the change.** Use focused existing specs for local work; run the full UX suite for changes spanning shared behaviour or when narrower coverage cannot address the risk. Broaden or repeat checks when new edits, failures or unresolved concerns justify it.
- **New public pages join the shared checks through the registry.** Metadata, sitemap, accessibility, skip-link, console and viewport specs loop over `PUBLIC_PAGES`; still assert a required page by its path where the task names it, since a list compared with itself proves little.
- **Settings need configured and fallback coverage when their behaviour changes.** Use the pinned UX variants: `endpoint` for the configured state and `email` for the defaults. Tests must continue to intercept every enquiry request.
- **Add pure logic to `tests/unit/`.** A test's path mirrors its module under `src/utils/`, module for module: `tests/unit/utils/dmat/session.test.ts` covers `src/utils/dmat/session.ts`. Cover the pure logic (conversion, merge, marking, session timing, requirements rules and their question data), not pages or browser-bound modules; those stay with the UX suite. `tests/unit/support/register.mjs` resolves the `@/` alias for Node, so the tests import application modules as written; there is no extra dependency. Storybook stays deferred until a feature needs it.

### Visual review and the retired reference approach

The reference HTML was an independent target for porting the original design into production React. That porting role is finished. The production React components are now the implementation to maintain.

- Do not mirror intentional React changes into a second HTML implementation or introduce mandatory screenshot baselines. Review the rendered changes at the representative widths above, including neighbouring content that could be affected.

## Environment

- **Builds force production mode** (`vite.config.ts`, `scripts/build.mjs`) because a machine-wide `NODE_ENV` would otherwise ship React's development build. Don't remove the guards; use `npm run build`.
- **Windows with PowerShell and Git Bash.** Write files with editing tools, not shell heredocs. In Git Bash, set `MSYS_NO_PATHCONV=1` when passing a path that starts with `/`, such as `SITE_BASE_PATH=/germandians/`.
- **Local servers.** The dev and preview defaults are 5173 and 4173. Playwright starts its own pair at 5603 and 5604. Set `UX_PORT_BASE` to move the pair when needed. Stop only servers started for the task. Local UX runs use installed Chrome, and CI uses Playwright Chromium.
- **Node 24 in CI.** Use a local Node version with native TypeScript support for scripts that import `.ts` directly.
- **Git-ignored output:** `build/`, `test-results/`, `playwright-report/`. Save measurements and other scratch output under `test-results/`.
- **Sass prints `map-get` deprecation warnings** from `fonts.scss` during builds. Known noise.
- **Measure scroll positions in headless Playwright,** not in a browser pane that may be hidden: the site uses smooth scrolling, which stalls in background tabs.
- **Pages deployment.** The workflow defaults `SITE_BASE_PATH` to the repository path. For a root-mounted custom domain use `/` and set `VITE_SITE_ORIGIN` to its HTTPS origin. Keep asset and link URLs valid under the configured base. The README describes the subpath preview.

## Plans

Read the whole plan the owner points to and any shared brief before editing. Plans may live outside the repository or under the local `FeatureScopes/` folder. Finished plans are archived locally under `ImplementedFeatures/`. Keep these files out of commits. Follow the owner’s plan where it differs from a project convention and report the difference.

## Before you report

1. For application code or configuration changes run `npm run lint` and `npm run build`. The build runs `npm run typecheck` before the production build and prerender. Run `npm run lint:copy` for visitor wording. For documentation-only changes, check the diff and verify examples and claims against their owning files.
2. Run the relevant behaviour checks as described above and report their results. New tests are justified by risk, not required for every edit.
3. For UI changes, review the rendered result at the representative widths above and exercise affected interactions, with zero console or hydration errors.

Then report: what changed and where, every copy change as before → after, new or changed settings, test results with counts, and plainly what you could not verify. Chrome device emulation is not a test on a physical phone or in Safari; name the engines and viewports you actually used.
