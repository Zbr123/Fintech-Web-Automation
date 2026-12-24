import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { ROUTES } from '../config/routes.js';
import { UI_TEXT } from '../config/site.js';

export default class SearchPage extends BasePage {
  constructor() {
    super();
    this.pageInput = '#site-search-page-input';
    this.status = '#site-search-status';
    this.results = '#site-search-results';
  }

  async searchFromHome(term) {
    this.open(ROUTES.home);
    await this.waitForVisible(this.searchInput);
    this.submitHeaderSearch(term);
    this.assertUrl('/search/');
    await this.waitForResultCount(term);
  }

  waitForSettledSearch() {
    return this.waitForCondition(() => {
      const status = document.querySelector('#site-search-status');
      if (!status) return false;
      const content = status.innerText || '';
      if (/^No results for/.test(content)) return true;
      const match = /(\d+) results? for/.exec(content);
      if (!match) return false;
      return document.querySelectorAll('#site-search-results > li a').length >= Number(match[1]);
    });
  }

  waitForResultCount(term) {
    return this.waitForCondition(
      ([phrase]) => {
        const status = document.querySelector('#site-search-status');
        const content = status?.innerText || '';
        if (!content.includes(`"${phrase}"`)) return false;
        const match = /(\d+) results? for/.exec(content);
        if (!match) return false;
        return document.querySelectorAll('#site-search-results > li a').length >= Number(match[1]);
      },
      [term],
    );
  }

  async openResults(query) {
    this.open(ROUTES.searchFor(query));
    await this.waitForSettledSearch();
  }

  async grabResults() {
    return this.execute(
      selector =>
        Array.from(document.querySelectorAll(`${selector} > li`))
          .map(item => {
            const link = item.querySelector('a');
            const spans = link ? Array.from(link.querySelectorAll('span')) : [];
            return {
              href: link ? link.getAttribute('href') : null,
              title: spans[0] ? (spans[0].textContent || '').trim() : '',
              snippet: spans[1] ? (spans[1].textContent || '').replace(/\s+/g, ' ').trim() : '',
              highlighted: item.querySelectorAll('mark').length > 0,
            };
          })
          .filter(item => item.href),
      this.results,
    );
  }

  async verifyStatusFor(query) {
    const status = await this.grabText(this.status);
    assert.match(status, new RegExp(`^\\d+ results for "${query}"\\.$`));
    assert.equal(await this.grabValue(this.pageInput), query);
  }

  async verifyBudgetResults() {
    const results = await this.grabResults();
    assert.ok(results.length >= 5, `Expected several results for "budget" but got ${results.length}`);
    const budgetGuide = results.find(result => result.href === ROUTES.guideBudget);
    assert.ok(budgetGuide, 'The Budgets guide must rank among the results');
    assert.equal(budgetGuide.title, 'Budgets');
    assert.ok(budgetGuide.highlighted, 'Matched terms must be highlighted');
    assert.ok(budgetGuide.snippet.length > 20);
    assert.ok(results.every(result => result.href.startsWith('/')));
  }

  resultLink(href) {
    return `${this.results} a[href="${href}"]`;
  }

  openBudgetGuide() {
    this.click(this.resultLink(ROUTES.guideBudget));
  }

  async verifyBudgetsGuideDisplayed() {
    await this.assertHeadingContains('Budgets');
    this.assertUrl(ROUTES.guideBudget);
    this.assertTitle('Bluecoins');
  }

  async searchAgain(term) {
    this.fill(this.pageInput, term);
    this.pressEnter();
    await this.waitForCondition(([query]) => location.search.includes(`q=${query}`), [term]);
    await this.waitForResultCount(term);
    await this.waitForVisible(this.resultLink(ROUTES.mortgageCalculator));
  }

  async verifyMortgageResults(query) {
    await this.verifyStatusFor(query);
    const results = await this.grabResults();
    assert.ok(results.some(result => result.href === ROUTES.mortgageCalculator), 'Mortgage calculator must be found');
    assert.ok(results.some(result => result.href === ROUTES.mortgageApp), 'Mortgage app landing must be found');
  }

  async verifyNoResults(query) {
    assert.equal(await this.grabText(this.status), UI_TEXT.noResultsFor(query));
    assert.equal(await this.grabValue(this.pageInput), query);
    assert.deepEqual(await this.grabResults(), []);
  }

  async reopenQuery(query) {
    await this.openResults(query);
    await this.verifyStatusFor(query);
  }
}
