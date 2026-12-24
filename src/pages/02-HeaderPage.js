import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { ROUTES } from '../config/routes.js';
import { LANGUAGES, NAV_SECTIONS, SITE, UI_TEXT } from '../config/site.js';

export default class HeaderPage extends BasePage {
  async openHeader() {
    this.open(ROUTES.home);
    await this.waitForVisible(this.headerNav);
    await this.waitForCondition(() => document.readyState === 'complete');
  }

  async grabThemeState() {
    return this.execute(() => ({
      theme: document.documentElement.dataset.theme,
      stored: localStorage.getItem('bc-theme'),
      background: getComputedStyle(document.body).backgroundColor,
    }));
  }

  async verifyDefaultLightTheme() {
    const state = await this.grabThemeState();
    assert.equal(state.theme, 'light');
    assert.equal(await this.grabThemeLabel(), UI_TEXT.themeLightLabel);
  }

  async verifyTheme(theme) {
    const state = await this.grabThemeState();
    assert.equal(state.theme, theme);
    assert.equal(state.stored, theme);
    const expectedLabel = theme === 'dark' ? UI_TEXT.themeDarkLabel : UI_TEXT.themeLightLabel;
    assert.equal(await this.grabThemeLabel(), expectedLabel);
    if (theme === 'dark') {
      const channels = state.background.match(/\d+/g).map(Number);
      assert.ok(channels[0] + channels[1] + channels[2] < 150, `Dark background expected but was ${state.background}`);
    }
  }

  async switchThemeTo(theme) {
    const current = await this.execute(() => document.documentElement.dataset.theme);
    if (current !== theme) this.toggleTheme();
    await this.waitForCondition(([expected]) => document.documentElement.dataset.theme === expected, [theme]);
  }

  async reloadAndVerifyTheme(theme) {
    this.open(ROUTES.home);
    await this.waitForCondition(([expected]) => document.documentElement.dataset.theme === expected, [theme]);
    await this.verifyTheme(theme);
  }

  verifyDesktopChrome() {
    this.assertHidden(this.navToggle);
    this.assertVisible(this.headerNav);
  }

  async usePhoneViewport() {
    this.resize(390, 844);
    await this.waitForVisible(this.navToggle);
    this.assertHidden(this.headerNav);
  }

  async verifyDrawerCollapsed() {
    this.assertVisible(this.navToggle);
    assert.deepEqual(await this.grabMobileToggleState(), { expanded: false, label: UI_TEXT.openMenuLabel });
    this.assertHidden(this.headerNav);
  }

  async openDrawer() {
    if ((await this.grabMobileToggleState()).expanded) return;
    this.toggleMobileMenu();
    await this.waitForCondition(() => document.querySelector('#nav-toggle')?.getAttribute('aria-expanded') === 'true');
  }

  async verifyDrawerExpanded() {
    assert.deepEqual(await this.grabMobileToggleState(), { expanded: true, label: UI_TEXT.closeMenuLabel });
    this.assertVisible(this.headerNav);
  }

  async closeDrawer() {
    if (!(await this.grabMobileToggleState()).expanded) return;
    this.toggleMobileMenu();
    await this.waitForCondition(() => document.querySelector('#nav-toggle')?.getAttribute('aria-expanded') === 'false');
  }

  navSection(label) {
    const section = NAV_SECTIONS.find(item => item.label === label);
    assert.ok(section, `Unknown navigation section "${label}"`);
    return section;
  }

  async clickNav(label) {
    const section = this.navSection(label);
    this.clickMainNav(label);
    await this.waitForCondition(([path]) => location.pathname === path, [section.path]);
  }

  async openDrawerAndNavigate(label) {
    await this.openDrawer();
    await this.clickNav(label);
  }

  async verifyCurrentSection(label) {
    const section = this.navSection(label);
    await this.waitForCondition(
      ([path, heading]) =>
        location.pathname === path && (document.querySelector('h1')?.innerText || '').includes(heading),
      [section.path, section.heading],
    );
    await this.assertHeadingContains(section.heading);
    this.assertUrl(section.path);
  }

  async verifyLanguageMenuOptions() {
    assert.equal(await this.grabLanguageSummaryLabel(), UI_TEXT.languageSummaryLabel);
    await this.openLanguageMenu();
    const links = await this.grabLanguageLinks();
    assert.equal(links.length, LANGUAGES.length - 1);
    assert.ok(links.some(link => link.hreflang === 'de' && link.href === '/de/'));
    assert.ok(links.some(link => link.hreflang === 'ja' && link.href === '/ja/'));
  }

  async switchLanguageTo(code) {
    await this.openLanguageMenu();
    this.chooseLanguage(code);
    await this.waitForCondition(([lang]) => document.documentElement.lang === lang, [code]);
  }

  async verifyGermanHome() {
    await this.waitForCondition(() => document.title.includes('Finanzen leicht gemacht'));
    const page = await this.execute(() => ({
      lang: document.documentElement.getAttribute('lang'),
      dir: document.documentElement.getAttribute('dir'),
      h1: (document.querySelector('h1')?.innerText || '').replace(/\s+/g, ' ').trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      alternates: Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]')).map(link => ({
        hreflang: link.getAttribute('hreflang'),
        href: link.getAttribute('href'),
      })),
    }));
    assert.equal(page.lang, 'de');
    assert.equal(page.dir, 'ltr');
    assert.ok(page.h1.includes('Verfolge jeden Dollar'), `German headline expected but was "${page.h1}"`);
    assert.equal(page.canonical, `${SITE.origin}/de/`);
    assert.equal(page.alternates.length, LANGUAGES.length + 1);
    assert.equal(page.alternates.find(link => link.hreflang === 'de')?.href, `${SITE.origin}/de/`);
    assert.ok(page.alternates.some(link => link.hreflang === 'x-default' && link.href === `${SITE.origin}/`));
    assert.ok((await this.grabText(this.languageSummary)).includes('Deutsch'));
  }

  async switchBackToEnglish() {
    await this.openLanguageMenu();
    this.chooseLanguage('en');
    await this.waitForCondition(([lang]) => document.documentElement.lang === lang, ['en']);
    await this.waitForCondition(([title]) => document.title === title, [SITE.homeTitle]);
  }

  async verifyEnglishHomeRestored() {
    assert.equal(await this.grabLanguageSummaryLabel(), UI_TEXT.languageSummaryLabel);
    this.assertTitle(SITE.homeTitle);
  }
}
