import assert from 'node:assert/strict';
import { inject } from 'codeceptjs';
import { normalizeWhitespace } from '../utils/money.js';

const { I } = inject();

export default class BasePage {
  constructor() {
    this.main = '#main-content';
    this.heading = 'h1';
    this.headerNav = '#site-nav';
    this.searchInput = '#site-search-input';
    this.themeToggle = '#theme-toggle';
    this.navToggle = '#nav-toggle';
    this.languageSwitcher = 'nav[data-language-switcher]';
    this.languageSummary = 'nav[data-language-switcher] summary';
    this.languageDetails = 'nav[data-language-switcher] details';
    this.footer = 'footer';
  }

  open(path) {
    I.amOnPage(path);
  }

  resize(width, height) {
    I.resizeWindow(width, height);
  }

  click(locator, context) {
    if (context) I.click(locator, context);
    else I.click(locator);
  }

  fill(locator, value) {
    I.fillField(locator, value);
  }

  pressEnter() {
    I.pressKey('Enter');
  }

  selectOption(locator, value) {
    I.selectOption(locator, value);
  }

  scrollTo(locator) {
    I.scrollTo(locator);
  }

  assertVisible(locator) {
    I.seeElement(locator);
  }

  assertHidden(locator) {
    I.dontSeeElement(locator);
  }

  assertText(text, context) {
    if (context) I.see(text, context);
    else I.see(text);
  }

  assertTitle(title) {
    I.seeInTitle(title);
  }

  assertUrl(url) {
    I.seeInCurrentUrl(url);
  }

  waitForVisible(locator) {
    return I.waitForVisible(locator);
  }

  waitForCondition(fn, args) {
    return I.waitForFunction(fn, args);
  }

  wait(seconds) {
    I.wait(seconds);
  }

  async grabText(locator) {
    return normalizeWhitespace(await I.grabTextFrom(locator));
  }

  async grabValue(locator) {
    return (await I.grabValueFrom(locator)).trim();
  }

  async grabAttribute(locator, name) {
    return I.grabAttributeFrom(locator, name);
  }

  async grabTitle() {
    return I.grabTitle();
  }

  async execute(fn, arg) {
    return I.executeScript(fn, arg);
  }

  usePlaywrightTask(description, task) {
    return I.usePlaywrightTo(description, task);
  }

  async assertHeadingContains(expected) {
    const text = await this.grabText(this.heading);
    assert.ok(text.includes(expected), `Expected heading to contain "${expected}" but got "${text}"`);
  }

  clickMainNav(label) {
    this.click(label, this.headerNav);
  }

  submitHeaderSearch(term) {
    this.fill(this.searchInput, term);
    this.pressEnter();
  }

  toggleTheme() {
    this.click(this.themeToggle);
  }

  toggleMobileMenu() {
    this.click(this.navToggle);
  }

  async openLanguageMenu() {
    const isOpen = await this.execute(
      selector => document.querySelector(selector)?.open === true,
      this.languageDetails,
    );
    if (isOpen) return;
    this.click(this.languageSummary);
    await this.waitForCondition(
      ([selector]) => document.querySelector(selector)?.open === true,
      [this.languageDetails],
    );
  }

  chooseLanguage(code) {
    this.click(`${this.languageSwitcher} a[hreflang="${code}"]`);
  }

  async grabThemeLabel() {
    return this.grabAttribute(this.themeToggle, 'aria-label');
  }

  async grabLanguageSummaryLabel() {
    return this.grabAttribute(this.languageSummary, 'aria-label');
  }

  async grabLanguageLinks() {
    return this.execute(
      selector =>
        Array.from(document.querySelectorAll(`${selector} a`)).map(link => ({
          hreflang: link.getAttribute('hreflang'),
          href: link.getAttribute('href'),
          label: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        })),
      this.languageSwitcher,
    );
  }

  async grabMobileToggleState() {
    return this.execute(selector => {
      const toggle = document.querySelector(selector);
      return {
        expanded: toggle ? toggle.getAttribute('aria-expanded') === 'true' : null,
        label: toggle ? toggle.getAttribute('aria-label') : null,
      };
    }, this.navToggle);
  }

  scrollToFooter() {
    this.scrollTo(this.footer);
  }

  async grabFooterLinks() {
    return this.execute(selector =>
      Array.from(document.querySelectorAll(`${selector} a`)).map(link => ({
        text: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        href: link.getAttribute('href'),
        target: link.getAttribute('target'),
        rel: link.getAttribute('rel'),
      })),
    this.footer);
  }
}
