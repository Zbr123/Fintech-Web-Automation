import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { LANGUAGES, PAGE_HEADINGS, PAGE_TITLES, SITE } from '../config/site.js';
import { ROUTES } from '../config/routes.js';
import {
  decodeHtmlEntities,
  extractH1Texts,
  extractJsonLdNodes,
  extractLinkTags,
  extractMetaTags,
  extractTitle,
  getSiteResource,
} from '../support/siteHttp.js';

const KEY_ROUTES = [
  ROUTES.home,
  ROUTES.gettingStarted,
  ROUTES.guide,
  ROUTES.guideDebtsLoans,
  ROUTES.settings,
  ROUTES.settingsPremium,
  ROUTES.settingsDashboard,
  ROUTES.faq,
  ROUTES.changelog,
  ROUTES.news,
  ROUTES.support,
  ROUTES.privacy,
  ROUTES.tipCalculator,
  ROUTES.tipCalculatorGuide,
  ROUTES.tipCalculatorPrivacy,
  ROUTES.mortgageCalculator,
  ROUTES.mortgageApp,
  ROUTES.mortgageAppGuide,
  ROUTES.mortgageAppPrivacy,
];

const LOCALIZED_ROUTES = [ROUTES.faq, ROUTES.guideBudget, ROUTES.guideDebtsLoans];

export default class SiteContractPage extends BasePage {
  async verifyRobotsAndSitemap() {
    const robots = await getSiteResource(ROUTES.robots);
    assert.equal(robots.status, 200);
    assert.match(robots.body, /User-agent:\s*\*/);
    assert.match(robots.body, /Allow:\s*\//);
    const sitemapUrl = /Sitemap:\s*(\S+)/.exec(robots.body)?.[1];
    assert.ok(sitemapUrl?.endsWith('/sitemap-index.xml'));

    const sitemapIndex = await getSiteResource(ROUTES.sitemapIndex);
    assert.equal(sitemapIndex.status, 200);
    const childSitemaps = [...sitemapIndex.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.ok(childSitemaps.some(loc => loc.endsWith('/sitemap-0.xml')));

    const sitemap = await getSiteResource(ROUTES.sitemap);
    assert.equal(sitemap.status, 200);
    assert.ok(sitemap.body.includes('<urlset'));
    const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    assert.ok(urls.length > 500);
    for (const path of [ROUTES.home, ROUTES.faq, ROUTES.guideBudget, ROUTES.mortgageCalculator, ROUTES.tipCalculator, '/de/', '/ja/']) {
      const absolute = new URL(path, `${SITE.origin}/`).toString();
      assert.ok(urls.includes(absolute), `Sitemap is missing ${absolute}`);
    }
    assert.ok(urls.every(url => url.startsWith(`${SITE.origin}/`)));
  }

  async verifyKeyPagesContract() {
    const violations = [];
    for (const path of KEY_ROUTES) {
      const page = await getSiteResource(path);
      if (page.status !== 200) {
        violations.push(`${path} -> HTTP ${page.status}`);
        continue;
      }
      const title = decodeHtmlEntities(extractTitle(page.body));
      if (title !== PAGE_TITLES[path]) violations.push(`${path} title "${title}" != "${PAGE_TITLES[path]}"`);
      const h1s = extractH1Texts(page.body);
      if (h1s.length === 0) violations.push(`${path} has no <h1>`);
      else if (PAGE_HEADINGS[path] && !h1s[0].includes(PAGE_HEADINGS[path])) violations.push(`${path} h1 mismatch`);
      if (!/<html[^>]*\blang="en"/.test(page.body)) violations.push(`${path} is missing lang="en"`);
    }
    assert.deepEqual(violations, [], `Key page contract violations:\n${violations.join('\n')}`);
  }

  async verifyNotFoundContract() {
    const missing = await getSiteResource(ROUTES.missing);
    assert.equal(missing.status, 404);
    assert.equal(decodeHtmlEntities(extractTitle(missing.body)), SITE.notFoundTitle);
    assert.ok(missing.body.includes('Page not found'));
    assert.match(missing.body, /<a[^>]+href="\/"/);
  }

  async verifySecurityHeaders() {
    const home = await getSiteResource(ROUTES.home);
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type') || '', /^text\/html/);
    assert.match(home.headers.get('strict-transport-security') || '', /max-age=\d+/);
    const head = await getSiteResource(ROUTES.home, { method: 'HEAD' });
    assert.equal(head.status, 200);
  }

  async verifyHomepageMetadata() {
    const home = await getSiteResource(ROUTES.home);
    assert.equal(home.status, 200);
    const links = extractLinkTags(home.body);
    assert.equal(links.find(link => link.rel === 'canonical')?.href, `${SITE.origin}/`);
    const alternates = links.filter(link => link.rel === 'alternate' && link.hreflang);
    assert.equal(alternates.length, LANGUAGES.length + 1);
    assert.ok(alternates.some(link => link.hreflang === 'x-default' && link.href === `${SITE.origin}/`));
    for (const language of LANGUAGES) {
      const expectedHref = new URL(language.path, `${SITE.origin}/`).toString();
      assert.ok(alternates.some(link => link.hreflang === language.code && link.href === expectedHref));
    }

    const metas = extractMetaTags(home.body);
    const meta = key => metas.find(entry => entry.property === key || entry.name === key)?.content ?? null;
    assert.equal(meta('description'), 'Track every dollar, euro and peso — all in one place.');
    assert.equal(meta('og:type'), 'website');
    assert.equal(meta('og:site_name'), SITE.name);
    assert.equal(meta('og:title'), SITE.homeTitle);
    assert.equal(meta('og:url'), `${SITE.origin}/`);
    assert.equal(meta('og:image'), `${SITE.origin}/og-image.png`);
    assert.equal(meta('og:locale'), 'en_US');
    assert.equal(metas.filter(entry => entry.property === 'og:locale:alternate').length, LANGUAGES.length - 1);
    assert.equal(meta('twitter:card'), 'summary_large_image');
    assert.equal(meta('twitter:title'), SITE.homeTitle);
    assert.equal(meta('twitter:image'), `${SITE.origin}/og-image.png`);
  }

  async verifyHomepageStructuredData() {
    const home = await getSiteResource(ROUTES.home);
    const nodes = extractJsonLdNodes(home.body);
    const byType = Object.fromEntries(nodes.map(node => [node['@type'], node]));
    for (const type of ['WebSite', 'Organization', 'SoftwareApplication']) {
      assert.ok(byType[type], `JSON-LD graph must contain a ${type} node`);
    }
    assert.equal(byType.WebSite.name, SITE.name);
    assert.equal(byType.WebSite.publisher['@id'], `${SITE.origin}/#organization`);
    assert.equal(byType.Organization.name, SITE.name);
    assert.equal(byType.Organization.logo, `${SITE.origin}/og-image.png`);
    assert.ok(byType.Organization.sameAs.includes('https://play.google.com/store/apps/details?id=com.rammigsoftware.bluecoins'));
    assert.ok(byType.Organization.sameAs.includes('https://apps.apple.com/us/app/bluecoins-finance-budget/id1590297575'));
    const app = byType.SoftwareApplication;
    assert.equal(app.name, SITE.name);
    assert.equal(app.applicationCategory, 'FinanceApplication');
    assert.equal(app.operatingSystem, 'Android');
    assert.ok(app.aggregateRating.ratingValue > 0 && app.aggregateRating.ratingValue <= 5);
    assert.ok(app.aggregateRating.ratingCount > 0);
  }

  async verifyMortgageStructuredData() {
    const page = await getSiteResource(ROUTES.mortgageCalculator);
    const nodes = extractJsonLdNodes(page.body);
    const byType = Object.fromEntries(nodes.map(node => [node['@type'], node]));
    const webApp = byType.WebApplication;
    assert.ok(webApp);
    assert.equal(webApp.name, 'Mortgage Calculator');
    assert.equal(webApp.url, `${SITE.origin}${ROUTES.mortgageCalculator}`);
    assert.equal(webApp.offers.price, '0');
    assert.equal(webApp.offers.priceCurrency, 'USD');
    const faq = byType.FAQPage;
    assert.ok(faq);
    assert.equal(faq.mainEntity.length, 6);
    for (const question of faq.mainEntity) {
      assert.equal(question['@type'], 'Question');
      assert.ok(question.name.length > 0 && question.acceptedAnswer.text.length > 20);
    }
    assert.deepEqual(
      byType.BreadcrumbList.itemListElement.map(item => item.name),
      ['Bluecoins', 'Mortgage Calculator'],
    );
  }

  async verifyFaqAndGuideStructuredData() {
    const faqPage = await getSiteResource(ROUTES.faq);
    const faq = extractJsonLdNodes(faqPage.body).find(node => node['@type'] === 'FAQPage');
    assert.ok(faq);
    assert.equal(faq.mainEntity.length, 7);
    assert.ok(faq.mainEntity.every(question => question.acceptedAnswer?.text));

    const guidePage = await getSiteResource(ROUTES.guideBudget);
    const breadcrumb = extractJsonLdNodes(guidePage.body).find(node => node['@type'] === 'BreadcrumbList');
    assert.ok(breadcrumb);
    assert.deepEqual(
      breadcrumb.itemListElement.map(item => item.name),
      ['Home', 'Guide', 'Budgets'],
    );
    assert.ok(extractH1Texts(guidePage.body).length > 0);
  }

  async verifyAllLocales() {
    const violations = [];
    const alternateCounts = new Set();
    let englishTitle = null;
    for (const language of LANGUAGES) {
      const page = await getSiteResource(language.path);
      const expectedUrl = new URL(language.path, `${SITE.origin}/`).toString();
      if (page.status !== 200) {
        violations.push(`${language.path} -> HTTP ${page.status}`);
        continue;
      }
      const htmlLang = /<html[^>]*\blang="([^"]+)"/.exec(page.body)?.[1];
      if (htmlLang !== language.code) violations.push(`${language.path} lang "${htmlLang}" != "${language.code}"`);
      const dir = /<html[^>]*\bdir="([^"]+)"/.exec(page.body)?.[1];
      const expectedDir = language.code === 'ar' ? 'rtl' : 'ltr';
      if (dir !== expectedDir) violations.push(`${language.path} dir "${dir}" != "${expectedDir}"`);
      const title = decodeHtmlEntities(extractTitle(page.body));
      if (!title || !title.startsWith(SITE.name)) violations.push(`${language.path} title "${title}" invalid`);
      if (language.code === 'en') englishTitle = title;
      else if (title === englishTitle) violations.push(`${language.path} is not translated`);
      const links = extractLinkTags(page.body);
      if (links.find(link => link.rel === 'canonical')?.href !== expectedUrl) violations.push(`${language.path} canonical mismatch`);
      const alternates = links.filter(link => link.rel === 'alternate' && link.hreflang);
      alternateCounts.add(alternates.length);
      if (alternates.length !== LANGUAGES.length + 1) violations.push(`${language.path} alternate count ${alternates.length}`);
      if (!alternates.some(link => link.hreflang === language.code && link.href === expectedUrl)) {
        violations.push(`${language.path} hreflang set misses itself`);
      }
    }
    assert.deepEqual(violations, [], `Localization violations:\n${violations.join('\n')}`);
    assert.equal(alternateCounts.size, 1);
  }

  async verifyLocalizedRoutes() {
    for (const path of LOCALIZED_ROUTES) {
      const page = await getSiteResource(`/de${path}`);
      assert.equal(page.status, 200, `/de${path} must exist`);
      assert.match(page.body, /<html[^>]*\blang="de"/);
      const canonical = extractLinkTags(page.body).find(link => link.rel === 'canonical')?.href;
      assert.equal(canonical, `${SITE.origin}/de${path}`);
    }
    const missingLocalized = await getSiteResource('/de/definitely-not-a-page-xyz/');
    assert.equal(missingLocalized.status, 404);
  }
}
