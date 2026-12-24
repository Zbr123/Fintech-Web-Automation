# Bluecoins Web Automation Framework

BDD + POM end-to-end UI and HTTP test automation framework for **<https://www.bluecoinsapp.com>**, the
official website of the Bluecoins personal-finance app (expense tracking, budgets, reports, web
mortgage calculator and companion Tip & Tax app).

Built with **CodeceptJS 4 + Playwright**, it follows a strict **1 feature ↔ 1 page object ↔ 1 step
spec file** layout, runs **sequentially** (deterministic, no worker races) and ships a ready-to-use
**GoCD** pipeline.

---

## 1. Why this website

| Requirement | How bluecoinsapp.com satisfies it |
| --- | --- |
| Genuine fintech | Real product site of Bluecoins, a long-running personal finance / budgeting app (Android, iOS, web tools). |
| Will not block your IP | Static Astro site served by Vercel - no Cloudflare/WAF bot challenge, no login, no rate limiting. Automated headless traffic is never challenged. |
| Something real to test | Multi-language marketing site (22 locales), site search (Pagefind), FAQ accordion, theme switching, responsive mobile drawer, SEO/JSON-LD metadata - and a full client-side **mortgage calculator** with amortization schedule, escrow, extra payments, validation and shareable deep links. |

---

## 2. Tech stack

- **Node.js >= 22.12** (CodeceptJS 4 requirement)
- **CodeceptJS 4.2.12** (native ESM, native Gherkin BDD, `noGlobals: true`, built-in `junitReporter` / `screenshot` / `retryFailedStep` plugins)
- **Playwright 1.66.1** (Chromium; installed browsers are reused by CodeceptJS' Playwright helper)
- **ESLint 10** (flat config, no external plugins)
- **dotenv** for environment configuration

---

## 3. Quick start

```bash
npm ci
npx playwright install chromium
npm test
```

Optional local overrides: copy `.env.example` to `.env`.

Artifacts produced by every run:

- `output/report.xml` - JUnit XML including every scenario and step (for GoCD test results and other CI test tabs)
- `output/result.json` - CodeceptJS bookkeeping used by `npm run test:last-failed`
- `output/*.png` - full failure screenshots (`screenshot` plugin, `on: fail`)

---

## 4. Project structure

```
WEB_Fintech/
├── features/                        # Gherkin specifications (1 file per feature)
│   ├── 01-Home.feature
│   ├── 02-Header.feature
│   ├── 03-Search.feature
│   ├── 04-Faq.feature
│   ├── 05-MortgageCalculator.feature
│   ├── 06-Content.feature
│   └── 07-SiteContract.feature
├── src/
│   ├── config/
│   │   ├── env.js                   # Environment configuration (BASE_URL, browser, timeouts)
│   │   ├── routes.js                # Route catalogue (single source of truth for URLs)
│   │   ├── site.js                  # Titles, headings, store links, languages, copy, FAQ, nav
│   │   └── mortgage.js              # Calculator defaults, validation copy, currencies
│   ├── core/
│   │   └── BasePage.js              # All shared methods: waits, grabbers, asserts, header & footer chrome
│   ├── pages/                       # Page objects - exactly one per feature
│   │   ├── 01-HomePage.js
│   │   ├── 02-HeaderPage.js
│   │   ├── 03-SearchPage.js
│   │   ├── 04-FaqPage.js
│   │   ├── 05-MortgageCalculatorPage.js
│   │   ├── 06-ContentPage.js
│   │   └── 07-SiteContractPage.js
│   ├── steps/                       # Step spec files - exactly one per feature
│   │   ├── 01-Home.steps.js
│   │   ├── 02-Header.steps.js
│   │   ├── 03-Search.steps.js
│   │   ├── 04-Faq.steps.js
│   │   ├── 05-MortgageCalculator.steps.js
│   │   ├── 06-Content.steps.js
│   │   └── 07-SiteContract.steps.js
│   ├── support/
│   │   ├── bootstrap.js             # Readiness gate: waits until the homepage answers 200
│   │   └── siteHttp.js              # HTTP client + static HTML parsers (title/h1/link/meta/JSON-LD)
│   └── utils/
│       ├── finance.js               # Independent amortization oracle (formula + simulation)
│       ├── money.js                 # Cents parsing/formatting with thousands separators
│       └── http.js                  # fetch with bounded retry for transient transport errors
├── scripts/
│   └── ci-test.js                   # CI runner: sequential run + --last-failed reruns
├── pipeline/
│   ├── Dockerfile                   # Reproducible CI agent image (Playwright noble image)
│   └── gocd/pipeline.gocd.yaml      # GoCD config-repo pipeline
├── codecept.conf.js                 # Gherkin features/steps, DI pages, Playwright, plugins
├── eslint.config.js                 # ESLint 10 flat config (Node + browser + BDD globals)
├── .env.example                     # Environment template
└── package.json
```

---

## 5. BDD + POM conventions

Every feature follows the same strict 1:1:1 contract:

| Layer | Location | Responsibility |
| --- | --- | --- |
| Feature | `features/NN-Name.feature` | Business-readable Gherkin feature with one end-to-end scenario written in Given/When/Then steps. No technical detail. |
| Page object | `src/pages/NN-NamePage.js` | Locators, actions, grabbers and verification methods for that feature. Extends `BasePage` only. |
| Step spec | `src/steps/NN-Name.steps.js` | Thin one-line delegations from Gherkin phrases to the matching page object. |

Rules enforced across the codebase:

- **One feature, one page, one step spec.** Files share the same numbered prefix (`01-Home`, `02-Header`, ...).
- **One end-to-end scenario per feature.** All checks of a feature are chained in a single Scenario flow
  (like the CTX user-flow features), so the opening `Given` runs once and is not repeated.
- **Common behaviour lives in `BasePage`.** Navigation, clicks, fills, waits, grabbers, assertions,
  header chrome (nav, search, theme, burger, language menu) and footer helpers are defined once and
  inherited by every page object.
- **No cascading.** Page objects never instantiate or call another page object; they only extend
  `BasePage`. Cross-page journeys are orchestrated by the step spec file of that feature.
- **No duplications or repetitions.** Locators are declared once per page (or in `BasePage` when
  shared), routes/copy live in `src/config`, and `gherkin.avoidDuplicateSteps: true` makes the run
  fail fast if two step files define the same phrase.
- **Best locators.** Stable IDs and semantic attributes first (`#mv-summary`, `#site-search-status`,
  `nav[data-language-switcher]`, `aria-*`), text/role scoped queries only where IDs do not exist.
- **Sequential automation.** Single process, deterministic order (01 → 07), no `Promise.all`,
  no workers, fresh browser context per scenario.
- **Readable code, zero comments.** Names and structure carry the intent; no comments in source,
  feature, config, CI or script files.

---

## 6. npm scripts

One unified suite - every feature and scenario runs together, with no smoke/regression split.

| Script | What it runs |
| --- | --- |
| `npm test` | Full BDD suite (7 end-to-end scenarios, one per feature) |
| `npm run test:headed` | Full suite with a visible browser (`HEADLESS=false`) |
| `npm run test:last-failed` | Reruns only scenarios that failed in the previous run |
| `npm run test:ci` | CI runner: full sequential run + automatic `--last-failed` reruns (see section 10) |
| `npm run lint` | ESLint over the whole repository |

All test scripts pass `--features` to CodeceptJS so Gherkin is always executed. Features run in
numeric order (`01-Home` → `07-SiteContract`):

```bash
npx codeceptjs run --features
```

---

## 7. Feature and scenario inventory (7 scenarios)

Each feature file holds one end-to-end BDD scenario built from Given/When/Then steps.

| # | Feature file | Page object | Step spec | Scenario |
| --- | --- | --- | --- | --- |
| 01 | `01-Home.feature` | `01-HomePage.js` | `01-Home.steps.js` | 1 |
| 02 | `02-Header.feature` | `02-HeaderPage.js` | `02-Header.steps.js` | 1 |
| 03 | `03-Search.feature` | `03-SearchPage.js` | `03-Search.steps.js` | 1 |
| 04 | `04-Faq.feature` | `04-FaqPage.js` | `04-Faq.steps.js` | 1 |
| 05 | `05-MortgageCalculator.feature` | `05-MortgageCalculatorPage.js` | `05-MortgageCalculator.steps.js` | 1 |
| 06 | `06-Content.feature` | `06-ContentPage.js` | `06-Content.steps.js` | 1 |
| 07 | `07-SiteContract.feature` | `07-SiteContractPage.js` | `07-SiteContract.steps.js` | 1 |

Highlights by feature:

- **01 Home** - hero headline and store badges (`target=_blank`, `rel=noopener`), footer destinations,
  accessibility baseline (single `h1`, alt text, accessible control names, skip link).
- **02 Header** - dark/light theme toggle with `aria-label` and `localStorage` persistence across reload,
  mobile drawer open/close/navigate, language menu (22 translations), navigation across six
  primary sections.
- **03 Search** - header search results with `<mark>` highlights, opening the Budgets guide, re-search
  and deep-link hydration, friendly empty state.
- **04 FAQ** - single-open accordion (`aria-expanded`/`aria-controls`), answer content, FAQPage JSON-LD
  mirroring the visible questions.
- **05 Mortgage Calculator** - default sample loan and first/last amortization rows against the oracle,
  live recalculation with aria-live announcement, down payment mode conversion, principal override and
  relink, escrow expenses, extra monthly and yearly payments, currency reformatting, validation and
  recovery, share link round-trip, reset, schedule year toggles and collapse/expand all.
- **06 Content** - Tip calculator and Mortgage app landings with store/guide/privacy links, guide and
  settings hubs, editorial/legal pages metadata, support mailboxes.
- **07 Site contract** - robots/sitemap graph, 19 key pages HTTP 200 with published titles and headings,
  real 404 with recovery link, HTTPS/HSTS/HEAD, homepage metadata and JSON-LD graph, mortgage and FAQ/guide
  structured data, all 22 locales with consistent hreflang graph, localized routes and 404s.

Approximate runtime: **~2 minutes** for the full suite against the live site.

---

## 8. Engineering practices

1. **Independent financial oracle, not snapshots.** The calculator is verified against the standard
   annuity formula `P·r·(1+r)^n / ((1+r)^n − 1)` and a month-by-month amortization simulation
   (`src/utils/finance.js`). Expected payment, total interest, payoff month, first schedule row and
   early-payoff savings are computed per check with a ±5 cents tolerance.
2. **Money is compared in integer cents.** `parseMoneyToCents("$2,022.62") -> 202262`; currency
   symbols are stripped so the currency-switch steps prove the numbers stay identical.
3. **Settled-state waits, not fixed sleeps.** Search waits for the status count **and** that many result
   links; the mortgage summary waits for a rendered amount and start month; schedule visibility uses
   `checkVisibility()`; a short settle pause follows calculator input mutations only.
4. **Clean state per feature.** Fresh browser context per scenario keeps `localStorage`, theme and history
   clean; where a long flow changes calculator state, the reset step restores the sample loan before the
   next block.
5. **Accessibility is asserted.** `aria-expanded`/`aria-controls`, `aria-label` swapping on theme and
   burger buttons, `aria-live` announcer, skip link, alt text, named buttons, `rel=noopener`.
6. **SEO and localization are contracts.** Sitemap graph, canonical, 23 hreflang alternates (22 locales +
   x-default), OpenGraph/Twitter, JSON-LD types and schema/UI consistency; all 22 homepages checked for
   `lang`, `dir` (Arabic RTL), canonical and translated titles.
7. **Hybrid static + dynamic strategy.** Pure HTTP checks cover hundreds of pages in milliseconds;
   browser flows focus on interactive value.
8. **Robustness without hiding failures.** `retryFailedStep` retries transient step failures, `fetch`
   retries network-layer hiccups with backoff, CI reruns only failed scenarios via `--last-failed`, and
   the bootstrap fails fast if the deployment is unreachable.
9. **No coupling to third-party noise.** Tests wait on first-party state; `waitForNavigation` is
   `domcontentloaded` so slow ad iframes cannot stall navigation.

---

## 9. Environment configuration

| Variable | Default | Description |
| --- | --- | --- |
| `BASE_URL` | `https://www.bluecoinsapp.com` | Target deployment (preview URL or local Astro build) |
| `BROWSER` | `chromium` | Playwright browser engine |
| `HEADLESS` | `true` | Set `false` (or `npm run test:headed`) to watch |
| `WINDOW_SIZE` | `1440x900` | Desktop viewport (mobile drawer steps resize to 390x844 themselves) |
| `TIMEOUT` | `15000` | Wait timeout in ms |
| `OUTPUT_DIR` | `./output` | Artifacts directory |

---

## 10. CI/CD integration

Pipeline steps: `npm ci` → `npx playwright install --with-deps chromium` (skip inside `pipeline/Dockerfile`)
→ `npm run lint` → `npm run test:ci` → publish `output/report.xml` and `output/*.png`.

`scripts/ci-test.js` runs `codeceptjs run --features` sequentially and, when anything fails, reruns
only the failed scenarios with `codeceptjs run --features --last-failed` (CodeceptJS keeps the failed
set in `output/result.json`). The job exits non-zero only if scenarios still fail after the rerun
budget.

Overridable per pipeline:

| Variable | Default | Meaning |
| --- | --- | --- |
| `CI_RERUNS` | `2` | Maximum `--last-failed` reruns |

### GoCD

Load `pipeline/gocd/pipeline.gocd.yaml` through a GoCD config-repo (YAML plugin):

- Stage `test` → job `e2e` (resource `nodejs`) runs `npm ci` → `npx playwright install --with-deps chromium` → `npm run lint` → `npm run test:ci`;
- Artifacts `output/report.xml` → `test-results`, `output/*.png` → `failure-screenshots`;
- Configure `BASE_URL` as an environment variable on the pipeline;
- Update the `materials.git.git` URL/branch and make sure an agent with the `nodejs` resource is available.

In the GoCD job, add a **JUnit** test report lookup pointing at `test-results/report.xml` to publish the scenario results in the GoCD test tab.

### Docker agent image

```bash
docker build -f pipeline/Dockerfile -t bluecoins-e2e .
docker run --rm bluecoins-e2e
```

Based on `mcr.microsoft.com/playwright:v1.66.1-noble` (browsers pre-installed).

---

## 11. Extending the suite (adding feature 08)

1. Add any new routes/copy to `src/config/routes.js` or `src/config/site.js`.
2. Create `src/pages/08-YourFeaturePage.js` extending `BasePage` - locators in the constructor,
   actions/grabbers/verifications as methods. Never call another page object.
3. Create `src/steps/08-YourFeature.steps.js` with unique step phrases delegating to the page via
   `const { yourFeaturePage } = inject();`.
4. Create `features/08-YourFeature.feature` using those exact phrases in Given/When/Then steps.
5. Register the page in `include` and the step file in `gherkin.steps` of `codecept.conf.js`.
6. Run `npm run lint` then `npm test`.

---

## 12. Troubleshooting

| Symptom | Remedy |
| --- | --- |
| `Application at ... did not become ready` | Wrong `BASE_URL`, offline network, or preview deployment cold-start. |
| Browser executable missing | `npx playwright install chromium` (CI: `--with-deps`). |
| `Step '...' is already defined` | A step phrase exists in two step files - reword one (duplicate steps are rejected on purpose). |
| `No steps matching "..."` | Feature wording differs from the step definition - align the phrase or add the missing step delegation. |
| Share-link scenario fails locally | Needs Chromium with clipboard permission - the scenario grants it via `usePlaywrightTask`; other engines are not supported for this scenario. |
| A copy/content assertion fails after a site release | Update the copy constant in `src/config/site.js` or `src/config/mortgage.js` - the single point of change. |
| Calculator drifts by a few dollars | Re-check the site's rounding policy vs `src/utils/finance.js`; tolerance is `CENTS_TOLERANCE = 5` in `05-MortgageCalculatorPage.js`. |
