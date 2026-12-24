import { ROUTES } from './routes.js';

export const SITE = Object.freeze({
  name: 'Bluecoins',
  origin: 'https://www.bluecoinsapp.com',
  homeTitle: 'Bluecoins — Finance made easy! | Expense & Budget App',
  homeHeadline: 'Track every dollar, euro and peso',
  notFoundTitle: 'Page not found — Bluecoins',
  themeStorageKey: 'bc-theme',
});

export const PAGE_TITLES = Object.freeze({
  [ROUTES.home]: SITE.homeTitle,
  [ROUTES.gettingStarted]: 'Getting Started with Bluecoins — First Steps & Setup',
  [ROUTES.guide]: 'Guide — Bluecoins',
  [ROUTES.guideDebtsLoans]: 'Debts, loans, and receivables — Bluecoins guide',
  [ROUTES.settings]: 'Bluecoins Settings Guide — Currency, Sync, Security & Data',
  [ROUTES.settingsPremium]: 'Premium — Bluecoins settings',
  [ROUTES.settingsDashboard]: 'Dashboard — Bluecoins settings',
  [ROUTES.faq]: 'FAQ — Bluecoins',
  [ROUTES.changelog]: 'Changelog — Bluecoins',
  [ROUTES.news]: 'News — Bluecoins',
  [ROUTES.support]: 'Support development — Bluecoins',
  [ROUTES.privacy]: 'Privacy — Bluecoins',
  [ROUTES.search]: 'Search — Bluecoins',
  [ROUTES.tipCalculator]: 'Travel,Tax & Tip Calculator — tips, tax and bill splitting',
  [ROUTES.tipCalculatorGuide]: 'Tip & Tax user guide — how to use Travel,Tax & Tip Calculator',
  [ROUTES.tipCalculatorPrivacy]: 'Privacy policy — Tip, Tax & Travel Calculator',
  [ROUTES.mortgageCalculator]: 'Mortgage Calculator — payment, amortization and payoff',
  [ROUTES.mortgageApp]: 'BC Mortgage Calculator — payments, amortization and payoff',
  [ROUTES.mortgageAppGuide]: 'BC Mortgage Calculator user guide — payments, schedule and settings',
  [ROUTES.mortgageAppPrivacy]: 'Privacy policy — BC Mortgage Calculator',
});

export const PAGE_HEADINGS = Object.freeze({
  [ROUTES.home]: SITE.homeHeadline,
  [ROUTES.gettingStarted]: 'Getting started with Bluecoins',
  [ROUTES.guide]: 'Guide',
  [ROUTES.guideDebtsLoans]: 'Debts, loans, and receivables',
  [ROUTES.settings]: 'Settings',
  [ROUTES.settingsPremium]: 'Premium',
  [ROUTES.settingsDashboard]: 'Dashboard',
  [ROUTES.faq]: 'FAQ',
  [ROUTES.changelog]: 'Changelog',
  [ROUTES.news]: 'News',
  [ROUTES.support]: 'Support development',
  [ROUTES.privacy]: 'Privacy',
  [ROUTES.search]: 'Search',
  [ROUTES.tipCalculator]: 'Travel,Tax & Tip Calculator',
  [ROUTES.mortgageApp]: 'BC Mortgage Calculator',
});

export const STORE_LINKS = Object.freeze({
  bluecoinsGooglePlay: 'https://play.google.com/store/apps/details?id=com.rammigsoftware.bluecoins',
  bluecoinsAppStore: 'https://apps.apple.com/us/app/bluecoins-finance-budget/id1590297575',
  tipCalculatorGooglePlay: 'https://play.google.com/store/apps/details?id=com.mabuhaysoftware.tipcalculator',
  mortgageAppGooglePlay: 'https://play.google.com/store/apps/details?id=com.bluecoinsapp.mortgageapp',
});

export const CONTACT = Object.freeze({
  supportEmail: 'mailto:support@bluecoinsapp.com',
  iosSupportEmail: 'mailto:ios-support@bluecoinsapp.com',
});

export const LANGUAGES = Object.freeze([
  { code: 'en', path: '/' },
  { code: 'id', path: '/id/' },
  { code: 'cs', path: '/cs/' },
  { code: 'de', path: '/de/' },
  { code: 'es', path: '/es/' },
  { code: 'fr', path: '/fr/' },
  { code: 'it', path: '/it/' },
  { code: 'hu', path: '/hu/' },
  { code: 'nl', path: '/nl/' },
  { code: 'pl', path: '/pl/' },
  { code: 'pt', path: '/pt/' },
  { code: 'vi', path: '/vi/' },
  { code: 'tr', path: '/tr/' },
  { code: 'kk', path: '/kk/' },
  { code: 'ru', path: '/ru/' },
  { code: 'uk', path: '/uk/' },
  { code: 'ar', path: '/ar/' },
  { code: 'th', path: '/th/' },
  { code: 'ko', path: '/ko/' },
  { code: 'ja', path: '/ja/' },
  { code: 'zh-Hans', path: '/zh-Hans/' },
  { code: 'zh-Hant', path: '/zh-Hant/' },
]);

export const UI_TEXT = Object.freeze({
  skipLink: 'Skip to main content',
  openMenuLabel: 'Open menu',
  closeMenuLabel: 'Close menu',
  themeLightLabel: 'Theme: light. Click to switch to dark.',
  themeDarkLabel: 'Theme: dark. Click to switch to light.',
  languageSummaryLabel: 'Language: English',
  searchPlaceholder: 'Search Bluecoins…',
  resultsFor: (count, query) => `${count} results for "${query}".`,
  noResultsFor: query => `No results for "${query}".`,
  faqBankAnswer: 'No. Bluecoins never logs into your bank and never stores bank credentials.',
  faqWebAppAnswer: 'there is no web or desktop version',
  linkCopied: 'Link copied',
  shareButton: 'Copy share link',
});

export const FAQ = Object.freeze({
  totalQuestions: 7,
  questions: Object.freeze([
    'Does Bluecoins connect to my bank?',
    'Is there a web app?',
    'Is there an iOS version?',
    'Is Bluecoins free? Is there a subscription?',
    'Are transfers counted as expenses?',
    "How can I support the app's development?",
    'How do I track a debt or loan?',
  ]),
});

export const NAV_SECTIONS = Object.freeze([
  { label: 'Getting started', path: ROUTES.gettingStarted, heading: PAGE_HEADINGS[ROUTES.gettingStarted] },
  { label: 'Guide', path: ROUTES.guide, heading: PAGE_HEADINGS[ROUTES.guide] },
  { label: 'Settings', path: ROUTES.settings, heading: PAGE_HEADINGS[ROUTES.settings] },
  { label: 'FAQ', path: ROUTES.faq, heading: PAGE_HEADINGS[ROUTES.faq] },
  { label: 'Changelog', path: ROUTES.changelog, heading: PAGE_HEADINGS[ROUTES.changelog] },
  { label: 'News', path: ROUTES.news, heading: PAGE_HEADINGS[ROUTES.news] },
]);

export const FOOTER_LINKS = Object.freeze([
  STORE_LINKS.bluecoinsGooglePlay,
  STORE_LINKS.bluecoinsAppStore,
  ROUTES.gettingStarted,
  ROUTES.guide,
  ROUTES.settings,
  ROUTES.changelog,
  ROUTES.faq,
  CONTACT.supportEmail,
  CONTACT.iosSupportEmail,
  ROUTES.support,
  ROUTES.tipCalculator,
  ROUTES.mortgageCalculator,
  ROUTES.mortgageApp,
  ROUTES.privacy,
]);
