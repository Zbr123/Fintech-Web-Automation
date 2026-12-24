import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { ROUTES } from '../config/routes.js';
import { FOOTER_LINKS, SITE, STORE_LINKS, UI_TEXT } from '../config/site.js';

export default class HomePage extends BasePage {
  constructor() {
    super();
    this.heroHeadline = '#main-content h1';
  }

  openHome() {
    this.open(ROUTES.home);
    return this.waitForVisible(this.heroHeadline);
  }

  verifyTitle() {
    this.assertTitle(SITE.homeTitle);
  }

  async verifyHeroHeadline() {
    const headline = await this.grabText(this.heroHeadline);
    assert.ok(
      headline.includes(SITE.homeHeadline),
      `Hero headline should mention "${SITE.homeHeadline}" but was "${headline}"`,
    );
  }

  async grabStoreBadges() {
    return this.execute(() =>
      Array.from(document.querySelectorAll('#main-content a'))
        .map(link => ({
          href: link.getAttribute('href') || '',
          target: link.getAttribute('target'),
          rel: link.getAttribute('rel'),
        }))
        .filter(link => /play\.google\.com|apps\.apple\.com/.test(link.href)),
    );
  }

  async verifyStoreBadges() {
    const badges = await this.grabStoreBadges();
    const play = badges.find(badge => badge.href === STORE_LINKS.bluecoinsGooglePlay);
    const appStore = badges.find(badge => badge.href === STORE_LINKS.bluecoinsAppStore);
    assert.ok(play, 'Google Play badge must link to the Bluecoins listing');
    assert.ok(appStore, 'App Store badge must link to the Bluecoins listing');
    for (const badge of [play, appStore]) {
      assert.equal(badge.target, '_blank');
      assert.match(badge.rel || '', /noopener/);
    }
    this.assertText('Google Play', this.main);
    this.assertText('App Store', this.main);
  }

  async verifyFooterDestinations() {
    this.scrollToFooter();
    const links = await this.grabFooterLinks();
    const hrefs = new Set(links.map(link => link.href));
    for (const required of FOOTER_LINKS) {
      assert.ok(hrefs.has(required), `Footer must link to ${required}`);
    }
  }

  async verifyFooterLinksHardened() {
    this.scrollToFooter();
    const links = await this.grabFooterLinks();
    const external = links.filter(link => /^https?:\/\//.test(link.href || '') && link.target === '_blank');
    assert.ok(external.length >= 2, 'Footer store badges must open in a new tab');
    for (const link of external) {
      assert.match(link.rel || '', /noopener/, `External link ${link.href} must set rel=noopener`);
    }
  }

  async grabMarkupAudit() {
    return this.execute(() => {
      const skipLink = document.querySelector('a[href="#main-content"]');
      return {
        htmlLang: document.documentElement.getAttribute('lang'),
        h1Count: document.querySelectorAll('h1').length,
        images: document.querySelectorAll('img').length,
        imagesWithoutAlt: document.querySelectorAll('img:not([alt])').length,
        skipLinkHref: skipLink?.getAttribute('href') ?? null,
        skipLinkText: (skipLink?.textContent || '').trim(),
        hasMainLandmark: Boolean(document.querySelector('main#main-content')),
        unnamedButtons: Array.from(document.querySelectorAll('button')).filter(
          button => !(button.getAttribute('aria-label') || (button.textContent || '').trim()),
        ).length,
        externalBlankLinksWithoutRel: Array.from(document.querySelectorAll('a[target="_blank"]')).filter(
          link => !/noopener|noreferrer/.test(link.getAttribute('rel') || ''),
        ).length,
      };
    });
  }

  async verifyDocumentFoundation() {
    const audit = await this.grabMarkupAudit();
    assert.equal(audit.htmlLang, 'en');
    assert.equal(audit.h1Count, 1);
    assert.ok(audit.hasMainLandmark);
  }

  async verifyImageAlternatives() {
    const audit = await this.grabMarkupAudit();
    assert.ok(audit.images > 0);
    assert.equal(audit.imagesWithoutAlt, 0);
  }

  async verifyAccessibleControls() {
    const audit = await this.grabMarkupAudit();
    assert.equal(audit.unnamedButtons, 0);
    assert.equal(audit.externalBlankLinksWithoutRel, 0);
  }

  async verifySkipLink() {
    const audit = await this.grabMarkupAudit();
    assert.equal(audit.skipLinkHref, '#main-content');
    assert.equal(audit.skipLinkText, UI_TEXT.skipLink);
  }
}
