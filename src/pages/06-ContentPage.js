import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { ROUTES } from '../config/routes.js';
import { CONTACT, PAGE_HEADINGS, PAGE_TITLES, SITE, STORE_LINKS } from '../config/site.js';

export default class ContentPage extends BasePage {
  async openContent(path) {
    this.open(path);
    await this.waitForVisible(this.heading);
  }

  async verifyTitle(path, expectedTitle) {
    this.open(path);
    await this.waitForVisible(this.heading);
    assert.equal(await this.grabTitle(), expectedTitle);
  }

  async verifyCurrentHeadingEquals(expectedHeading) {
    assert.equal(await this.grabText(this.heading), expectedHeading);
  }

  async verifyHeadingEquals(path, expectedHeading) {
    await this.openContent(path);
    await this.verifyCurrentHeadingEquals(expectedHeading);
  }

  async grabPageHrefs() {
    return this.execute(() => Array.from(document.querySelectorAll('a[href]')).map(link => link.getAttribute('href')));
  }

  async grabContentHrefs() {
    return this.execute(() => Array.from(document.querySelectorAll('#main-content a')).map(link => link.getAttribute('href')));
  }

  async grabMainText() {
    return this.grabText(this.main);
  }

  async grabMeta() {
    return this.execute(() => ({
      lang: document.documentElement.getAttribute('lang'),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? null,
    }));
  }

  async verifyExternalStoreLink(href) {
    const link = await this.execute(url => {
      const anchor = document.querySelector(`a[href="${url}"]`);
      return anchor ? { target: anchor.getAttribute('target'), rel: anchor.getAttribute('rel') } : null;
    }, href);
    assert.equal(link?.target, '_blank');
    assert.match(link?.rel || '', /noopener/);
  }

  async verifyRequiredLinks(...hrefs) {
    const present = await this.grabPageHrefs();
    for (const href of hrefs) {
      assert.ok(present.includes(href), `Page must link to ${href}`);
    }
  }

  async verifyTipCalculatorLanding() {
    await this.verifyCurrentHeadingEquals('Travel,Tax & Tip Calculator');
    this.assertText('Split the bill, add tip and tax');
    await this.verifyRequiredLinks(STORE_LINKS.tipCalculatorGooglePlay, ROUTES.tipCalculatorGuide, ROUTES.tipCalculatorPrivacy);
    await this.verifyExternalStoreLink(STORE_LINKS.tipCalculatorGooglePlay);
  }

  async verifyTipCalculatorPages() {
    await this.verifyTitle(ROUTES.tipCalculatorGuide, PAGE_TITLES[ROUTES.tipCalculatorGuide]);
    await this.verifyTitle(ROUTES.tipCalculatorPrivacy, PAGE_TITLES[ROUTES.tipCalculatorPrivacy]);
  }

  async verifyMortgageAppLanding() {
    await this.verifyCurrentHeadingEquals('BC Mortgage Calculator');
    await this.verifyRequiredLinks(
      STORE_LINKS.mortgageAppGooglePlay,
      ROUTES.mortgageAppGuide,
      ROUTES.mortgageAppPrivacy,
      ROUTES.mortgageCalculator,
    );
  }

  async verifyMortgageAppPages() {
    await this.verifyTitle(ROUTES.mortgageAppGuide, PAGE_TITLES[ROUTES.mortgageAppGuide]);
    await this.verifyTitle(ROUTES.mortgageAppPrivacy, PAGE_TITLES[ROUTES.mortgageAppPrivacy]);
  }

  async verifyGuideHub() {
    await this.verifyCurrentHeadingEquals('Guide');
    const hrefs = await this.grabContentHrefs();
    assert.ok(hrefs.includes(ROUTES.guideBudget));
    assert.ok(hrefs.includes(ROUTES.guideDebtsLoans));
    assert.ok(hrefs.filter(href => href?.startsWith('/guide/')).length >= 20);
  }

  openDebtsLoansGuide() {
    this.click(`#main-content a[href="${ROUTES.guideDebtsLoans}"]`);
  }

  async verifyDebtsLoansDisplayed() {
    await this.assertHeadingContains('Debts, loans, and receivables');
    this.assertUrl(ROUTES.guideDebtsLoans);
  }

  async verifySettingsHub() {
    await this.verifyCurrentHeadingEquals('Settings');
    const hrefs = await this.grabContentHrefs();
    assert.ok(hrefs.includes(ROUTES.settingsPremium));
    assert.ok(hrefs.includes(ROUTES.settingsDashboard));
    assert.ok(hrefs.includes('/settings/currency/'));
    assert.ok(hrefs.filter(href => href?.startsWith('/settings/') && href !== ROUTES.settings).length >= 10);
  }

  async verifyEditorialPage(path, expectedHeading) {
    await this.verifyHeadingEquals(path, expectedHeading);
    const text = await this.grabMainText();
    assert.ok(text.length > 400, `${path} should render substantial content`);
    const meta = await this.grabMeta();
    assert.equal(meta.lang, 'en');
    assert.ok(meta.description);
    assert.ok(meta.canonical?.startsWith(`${SITE.origin}/`));
  }

  async verifyEditorialPages(...paths) {
    for (const path of paths) {
      await this.verifyEditorialPage(path, PAGE_HEADINGS[path]);
    }
  }

  async verifyPrivacyCommitment() {
    await this.openContent(ROUTES.privacy);
    const text = await this.grabMainText();
    assert.ok(text.includes('Bluecoins'));
    assert.ok(text.includes('No bank login') || text.includes('never logs into your bank'));
  }

  async verifySupportPage() {
    await this.verifyCurrentHeadingEquals('Support development');
    await this.verifyRequiredLinks(CONTACT.supportEmail, CONTACT.iosSupportEmail);
  }
}
