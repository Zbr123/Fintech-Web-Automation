import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { MORTGAGE_COPY, MORTGAGE_DEFAULTS } from '../config/mortgage.js';
import { ROUTES } from '../config/routes.js';
import { SITE, UI_TEXT } from '../config/site.js';
import { addMonths, formatDuration, formatMonthYear, formatPayoffLabel, simulateLoan } from '../utils/finance.js';
import { formatCents, parseMoneyToCents } from '../utils/money.js';

const SETTLE_SECONDS = 0.3;
const CENTS_TOLERANCE = 5;

export default class MortgageCalculatorPage extends BasePage {
  constructor() {
    super();
    this.summary = '#mv-summary';
    this.problems = '#mv-problems';
    this.announcer = '#mv-announcer';
    this.property = '#mv-property';
    this.downPaymentValue = '#mv-dp-value';
    this.downPaymentSuffix = '#mv-dp-suffix';
    this.downPaymentHint = '#mv-dp-hint';
    this.modePercent = '[data-dp-mode="percent"]';
    this.modeAmount = '[data-dp-mode="amount"]';
    this.principal = '#mv-principal';
    this.relink = '#mv-relink';
    this.rate = '#mv-rate';
    this.termYears = '#mv-term-years';
    this.termMonths = '#mv-term-months';
    this.startMonth = '#mv-start';
    this.expensesDetails = '#mv-details-expenses';
    this.hoa = '#mv-hoa';
    this.propertyTax = '#mv-tax';
    this.insurance = '#mv-ins';
    this.escrowHint = '#mv-escrow-hint';
    this.extrasDetails = '#mv-details-extras';
    this.extraMonthly = '#mv-extra-monthly';
    this.extraAnnual = '#mv-extra-annual';
    this.currency = '#mv-currency';
    this.copyLinkButton = '#mv-copy-link';
    this.resetButton = '#mv-reset';
    this.expandYearsButton = '#mv-expand-years';
    this.collapseYearsButton = '#mv-collapse-years';
    this.currencyBaseline = null;
    this.sharedLoan = null;
    this.firstScheduleYear = null;
  }

  openCalculator() {
    this.open(ROUTES.mortgageCalculator);
    return this.waitForCondition(() => {
      const summary = document.querySelector('#mv-summary');
      const start = document.querySelector('#mv-start');
      return Boolean(summary && /\$[\d,]+\.\d{2}/.test(summary.innerText) && start && start.value);
    });
  }

  fillAndSettle(locator, value) {
    this.fill(locator, value);
    this.wait(SETTLE_SECONDS);
  }

  setPropertyValue(value) {
    this.fillAndSettle(this.property, value);
  }

  clearPropertyValue() {
    this.fillAndSettle(this.property, '');
  }

  setRate(value) {
    this.fillAndSettle(this.rate, value);
  }

  setTermYears(value) {
    this.fillAndSettle(this.termYears, value);
  }

  setRateAndTerm(rate, years) {
    this.setRate(rate);
    this.setTermYears(years);
  }

  setTermYearsAndDownPayment(years, percent) {
    this.setTermYears(years);
    this.setDownPaymentValue(percent);
  }

  setDownPaymentValue(value) {
    this.fillAndSettle(this.downPaymentValue, value);
  }

  setPrincipalOverride(value) {
    this.fillAndSettle(this.principal, value);
  }

  switchDownPaymentMode(mode) {
    this.click(mode === 'amount' ? this.modeAmount : this.modePercent);
    this.wait(SETTLE_SECONDS);
  }

  relinkPrincipal() {
    this.click(this.relink);
    this.wait(SETTLE_SECONDS);
  }

  ensureDetailsOpen(selector) {
    this.execute(detailsSelector => {
      const element = document.querySelector(detailsSelector);
      if (element && !element.open) element.querySelector('summary').click();
    }, selector);
  }

  setExpense(locator, value) {
    this.ensureDetailsOpen(this.expensesDetails);
    this.fillAndSettle(locator, value);
  }

  addEscrowExpenses(hoa, propertyTax, insurance) {
    this.setExpense(this.hoa, hoa);
    this.setExpense(this.propertyTax, propertyTax);
    this.setExpense(this.insurance, insurance);
  }

  setExtraMonthly(value) {
    this.ensureDetailsOpen(this.extrasDetails);
    this.fillAndSettle(this.extraMonthly, value);
  }

  setExtraAnnual(value) {
    this.ensureDetailsOpen(this.extrasDetails);
    this.fillAndSettle(this.extraAnnual, value);
  }

  selectCurrency(code) {
    this.selectOption(this.currency, code);
    this.wait(SETTLE_SECONDS);
  }

  resetLoan() {
    this.click(this.resetButton);
    this.wait(SETTLE_SECONDS + 0.1);
  }

  copyShareLink() {
    this.click(this.copyLinkButton);
    this.wait(SETTLE_SECONDS);
  }

  expandAllYears() {
    this.click(this.expandYearsButton);
    this.wait(SETTLE_SECONDS);
  }

  collapseAllYears() {
    this.click(this.collapseYearsButton);
    this.wait(SETTLE_SECONDS);
  }

  toggleYear(year) {
    this.click(`#mv-schedule details[data-year="${year}"] summary`);
    this.wait(0.25);
  }

  async grabFieldValue(locator) {
    return this.grabValue(locator);
  }

  async grabFieldValues() {
    return {
      propertyValue: await this.grabFieldValue(this.property),
      downPaymentValue: await this.grabFieldValue(this.downPaymentValue),
      downPaymentSuffix: await this.grabText(this.downPaymentSuffix),
      downPaymentHint: await this.grabText(this.downPaymentHint),
      principal: await this.grabFieldValue(this.principal),
      rate: await this.grabFieldValue(this.rate),
      termYears: await this.grabFieldValue(this.termYears),
      termMonths: await this.grabFieldValue(this.termMonths),
      startMonth: await this.grabFieldValue(this.startMonth),
      currency: await this.grabFieldValue(this.currency),
    };
  }

  async currentLoan() {
    const fields = await this.grabFieldValues();
    return {
      fields,
      principal: Number(fields.principal),
      rate: Number(fields.rate),
      months: Number(fields.termYears) * 12 + Number(fields.termMonths),
      startMonth: fields.startMonth,
    };
  }

  async grabSummary() {
    const text = await this.grabText(this.summary);
    const pick = pattern => {
      const match = pattern.exec(text);
      return match ? match[1] : null;
    };
    return {
      text,
      monthlyPaymentText: pick(/ESTIMATED MONTHLY PAYMENT\s+([$€£¥][\d,.]+)/),
      interestText: pick(/INTEREST\s+([$€£¥][\d,.]+)/),
      payoff: pick(/PAYOFF\s+([A-Z][a-z]{2} '\d{2})/),
      term: pick(/TERM\s+(\d+\s*yr)/),
      principalAndInterestText: pick(/P&I\s+([$€£¥][\d,.]+)/),
      taxesAndFeesText: pick(/Taxes & fees\s+([$€£¥][\d,.]+)/),
      extraText: pick(/(\+[$€£¥][\d,.]+)\s+extra/),
      savedText: pick(/SAVED\s+([$€£¥][\d,.]+)/),
    };
  }

  assertMoneyNear(actualText, expectedCents, label, tolerance = CENTS_TOLERANCE) {
    assert.ok(actualText, `${label}: expected a money value but none was rendered`);
    const actualCents = parseMoneyToCents(actualText);
    assert.ok(
      Math.abs(actualCents - expectedCents) <= tolerance,
      `${label}: expected ${formatCents(expectedCents)} but the UI rendered "${actualText}"`,
    );
  }

  async verifySummaryMatchesOracle({ extraMonthly = 0 } = {}) {
    const loan = await this.currentLoan();
    const expected = simulateLoan({
      principal: loan.principal,
      annualRatePercent: loan.rate,
      months: loan.months,
      extraMonthly,
    });
    const summary = await this.grabSummary();
    this.assertMoneyNear(summary.monthlyPaymentText, expected.paymentCents, 'Monthly payment');
    this.assertMoneyNear(summary.interestText, expected.totalInterestCents, 'Total interest');
    assert.equal(summary.payoff, formatPayoffLabel(addMonths(loan.startMonth, loan.months - 1)));
    assert.equal(summary.term, `${Math.floor(loan.months / 12)} yr`);
    return { loan, expected, summary };
  }

  async grabProblems() {
    return this.execute(() => {
      const element = document.querySelector('#mv-problems');
      if (!element || element.hidden) return { visible: false, text: '' };
      return { visible: true, text: (element.innerText || '').replace(/\s+/g, ' ').trim() };
    });
  }

  async verifyProblemsHidden() {
    assert.deepEqual(await this.grabProblems(), { visible: false, text: '' });
  }

  async grabAnnouncer() {
    return this.grabText(this.announcer);
  }

  async verifyAnnouncerReadsPayment() {
    const loan = await this.currentLoan();
    const expected = simulateLoan({ principal: loan.principal, annualRatePercent: loan.rate, months: loan.months });
    assert.equal(await this.grabAnnouncer(), `Monthly payment ${formatCents(expected.paymentCents)}`);
  }

  async verifyDefaults() {
    const fields = await this.grabFieldValues();
    assert.equal(fields.propertyValue, MORTGAGE_DEFAULTS.propertyValue);
    assert.equal(fields.downPaymentValue, MORTGAGE_DEFAULTS.downPaymentPercent);
    assert.equal(fields.downPaymentSuffix, '%');
    assert.equal(fields.downPaymentHint, MORTGAGE_COPY.downPaymentHint);
    assert.equal(fields.principal, MORTGAGE_DEFAULTS.principal);
    assert.equal(fields.rate, MORTGAGE_DEFAULTS.annualRatePercent);
    assert.equal(fields.termYears, MORTGAGE_DEFAULTS.termYears);
    assert.equal(fields.termMonths, MORTGAGE_DEFAULTS.termMonths);
    assert.equal(fields.currency, MORTGAGE_DEFAULTS.currency);
    assert.match(fields.startMonth, /^\d{4}-\d{2}$/);
    await this.verifyProblemsHidden();
  }

  async verifySampleLoanSummary() {
    const { summary } = await this.verifySummaryMatchesOracle();
    assert.match(summary.text, /Principal & interest only/);
  }

  async verifyPayoffMonths(months) {
    const { startMonth } = await this.currentLoan();
    const summary = await this.grabSummary();
    assert.equal(summary.payoff, formatPayoffLabel(addMonths(startMonth, months - 1)));
  }

  async grabSchedule() {
    return this.execute(() => {
      const normalize = value => (value || '').replace(/\s+/g, ' ').trim();
      const groups = Array.from(document.querySelectorAll('#mv-schedule details[data-year]'));
      const rows = Array.from(document.querySelectorAll('#mv-schedule table tbody tr'));
      const isVisible = row =>
        typeof row.checkVisibility === 'function'
          ? row.checkVisibility({ checkVisibilityCSS: true })
          : row.getClientRects().length > 0;
      return {
        yearGroups: groups.length,
        openYears: groups.filter(group => group.open).map(group => Number(group.dataset.year)),
        rowCount: rows.length,
        visibleRows: rows.filter(isVisible).length,
        firstRowText: rows.length ? normalize(rows[0].textContent) : '',
        lastRowText: rows.length ? normalize(rows[rows.length - 1].textContent) : '',
        yearSummaries: Object.fromEntries(
          groups.map(group => [group.dataset.year, normalize(group.querySelector('summary').textContent)]),
        ),
        scheduleText: normalize(document.querySelector('#mv-schedule').innerText),
      };
    });
  }

  async verifyDefaultSchedule() {
    const expected = simulateLoan({ principal: 320000, annualRatePercent: 6.5, months: 360 });
    const { fields } = await this.currentLoan();
    const schedule = await this.grabSchedule();
    assert.equal(schedule.yearGroups, 31);
    assert.equal(schedule.openYears.length, 1);
    assert.equal(schedule.rowCount, 360);
    assert.equal(schedule.visibleRows, 1);
    const firstRow = schedule.firstRowText;
    assert.ok(firstRow.startsWith(formatMonthYear(fields.startMonth)));
    assert.ok(firstRow.includes(formatCents(expected.firstMonth.paymentCents)));
    assert.ok(firstRow.includes(formatCents(expected.firstMonth.interestCents)));
    assert.ok(firstRow.includes(formatCents(expected.firstMonth.principalCents)));
    assert.ok(firstRow.includes(formatCents(expected.firstMonth.balanceCents)));
    const startYear = Number(fields.startMonth.slice(0, 4));
    const secondYear = schedule.yearSummaries[String(startYear + 1)];
    assert.ok(secondYear.includes('12 payments'));
    assert.ok(secondYear.includes('Principal') && secondYear.includes('Interest') && secondYear.includes('Balance'));
    assert.ok(schedule.lastRowText.endsWith('$0.00'));
  }

  async verifyScheduleRows(count) {
    const schedule = await this.grabSchedule();
    assert.equal(schedule.rowCount, count);
    assert.ok(schedule.lastRowText.endsWith('$0.00'));
  }

  async convertDownPaymentToAmount() {
    const before = (await this.grabSummary()).text;
    this.switchDownPaymentMode('amount');
    const fields = await this.grabFieldValues();
    assert.equal(fields.downPaymentValue, MORTGAGE_DEFAULTS.downPaymentAmount);
    assert.equal(fields.downPaymentSuffix, '');
    assert.equal((await this.grabSummary()).text, before);
  }

  async convertDownPaymentBackToPercent() {
    this.switchDownPaymentMode('percent');
    const fields = await this.grabFieldValues();
    assert.equal(fields.downPaymentValue, MORTGAGE_DEFAULTS.downPaymentPercent);
    assert.equal(fields.downPaymentSuffix, '%');
  }

  async overridePrincipal(value) {
    this.setPrincipalOverride(value);
    this.assertVisible(this.relink);
    const { summary } = await this.verifySummaryMatchesOracle();
    assert.match(summary.text, /Principal & interest only/);
  }

  async relinkAndVerifySampleLoan() {
    this.relinkPrincipal();
    assert.equal((await this.grabFieldValues()).principal, MORTGAGE_DEFAULTS.principal);
    this.assertHidden(this.relink);
    await this.verifySampleLoanSummary();
  }

  async setDownPaymentAmount(value) {
    this.switchDownPaymentMode('amount');
    this.setDownPaymentValue(value);
    assert.equal((await this.grabFieldValues()).principal, '280000');
    await this.verifySummaryMatchesOracle();
  }

  async convertAmountBackToPercent(expectedPercent) {
    this.switchDownPaymentMode('percent');
    assert.equal((await this.grabFieldValues()).downPaymentValue, expectedPercent);
  }

  async verifyEscrowBreakdown(expectedMonthlyText) {
    const hoaCents = parseMoneyToCents(await this.grabFieldValue(this.hoa));
    const taxCents = parseMoneyToCents(await this.grabFieldValue(this.propertyTax));
    const insuranceCents = parseMoneyToCents(await this.grabFieldValue(this.insurance));
    const monthlyCents = hoaCents + Math.round((taxCents + insuranceCents) / 12);
    const annualCents = monthlyCents * 12;
    assert.equal(formatCents(monthlyCents), expectedMonthlyText);
    assert.equal(
      await this.grabText(this.escrowHint),
      `${expectedMonthlyText} per month (${formatCents(annualCents)} a year)`,
    );
    const loan = await this.currentLoan();
    const base = simulateLoan({ principal: loan.principal, annualRatePercent: loan.rate, months: loan.months });
    const summary = await this.grabSummary();
    assert.equal(summary.principalAndInterestText, formatCents(base.paymentCents));
    assert.equal(summary.taxesAndFeesText, expectedMonthlyText);
    this.assertMoneyNear(summary.monthlyPaymentText, base.paymentCents + monthlyCents, 'Monthly payment with escrow');
    this.assertMoneyNear(summary.interestText, base.totalInterestCents, 'Interest with escrow');
    assert.ok(summary.text.includes(`· Taxes & fees ${expectedMonthlyText}`));
  }

  async verifyExtraMonthlyImpact(expectedEarlyLabel) {
    const extraCents = parseMoneyToCents(await this.grabValue(this.extraMonthly));
    const loan = await this.currentLoan();
    const baseline = simulateLoan({ principal: loan.principal, annualRatePercent: loan.rate, months: loan.months });
    const accelerated = simulateLoan({
      principal: loan.principal,
      annualRatePercent: loan.rate,
      months: loan.months,
      extraMonthly: extraCents / 100,
    });
    const summary = await this.grabSummary();
    assert.equal(summary.extraText, `+${formatCents(extraCents)}`);
    this.assertMoneyNear(summary.monthlyPaymentText, baseline.paymentCents, 'Scheduled payment with extra');
    this.assertMoneyNear(summary.interestText, accelerated.totalInterestCents, 'Interest with extra payments');
    assert.equal(summary.payoff, formatPayoffLabel(addMonths(loan.startMonth, accelerated.paidMonths - 1)));
    this.assertMoneyNear(
      summary.savedText,
      baseline.totalInterestCents - accelerated.totalInterestCents,
      'Saved interest',
    );
    const earlyLabel = formatDuration(accelerated.monthsSaved);
    assert.equal(earlyLabel, expectedEarlyLabel);
    assert.ok(summary.text.includes(`Paid off ${earlyLabel} early`));
  }

  async verifyYearlyExtraImpact() {
    const loan = await this.currentLoan();
    const baseline = simulateLoan({ principal: loan.principal, annualRatePercent: loan.rate, months: loan.months });
    const baselinePayoff = formatPayoffLabel(addMonths(loan.startMonth, baseline.paidMonths - 1));
    const summary = await this.grabSummary();
    this.assertMoneyNear(summary.monthlyPaymentText, baseline.paymentCents, 'Scheduled payment with yearly extra');
    const acceleratedInterest = parseMoneyToCents(summary.interestText);
    assert.ok(acceleratedInterest < baseline.totalInterestCents - 4_000_000);
    assert.notEqual(summary.payoff, baselinePayoff);
    this.assertMoneyNear(summary.savedText, baseline.totalInterestCents - acceleratedInterest, 'Saved interest', 10);
    assert.ok(summary.text.includes('Paid off') && summary.text.includes('early'));
  }

  async switchCurrencyTo(code) {
    if (code !== MORTGAGE_DEFAULTS.currency) this.currencyBaseline = await this.grabSummary();
    this.selectCurrency(code);
  }

  async verifyEuroFormatting() {
    assert.ok(this.currencyBaseline, 'A dollar summary must be captured before switching currency');
    const euro = await this.grabSummary();
    assert.equal(euro.monthlyPaymentText, this.currencyBaseline.monthlyPaymentText.replace('$', '€'));
    assert.equal(euro.interestText, this.currencyBaseline.interestText.replace('$', '€'));
    assert.equal(parseMoneyToCents(euro.monthlyPaymentText), parseMoneyToCents(this.currencyBaseline.monthlyPaymentText));
    assert.ok(euro.text.includes('€'));
    assert.ok(!euro.text.includes('$'));
  }

  async verifyDollarRestored() {
    const restored = await this.grabSummary();
    assert.equal(restored.text, this.currencyBaseline.text);
    this.currencyBaseline = null;
  }

  async verifyValidationProblems(...expectedParts) {
    const problems = await this.grabProblems();
    assert.equal(problems.visible, true);
    assert.ok(problems.text.startsWith(MORTGAGE_COPY.validationPrefix));
    for (const part of expectedParts) {
      assert.ok(problems.text.includes(part), `Expected "${part}" in "${problems.text}"`);
    }
    assert.equal(await this.grabAnnouncer(), MORTGAGE_COPY.incompleteAnnouncer);
  }

  async verifyDownPaymentErrors() {
    await this.verifyValidationProblems(MORTGAGE_COPY.downPaymentTooLarge, MORTGAGE_COPY.zeroLoan);
  }

  async verifyIncompleteLoanState() {
    const summary = await this.grabSummary();
    assert.ok(summary.text.includes(MORTGAGE_COPY.emptySummary));
    const schedule = await this.grabSchedule();
    assert.ok(schedule.scheduleText.includes(MORTGAGE_COPY.noSchedule));
  }

  async verifyValidationCleared() {
    await this.verifyProblemsHidden();
    await this.verifySummaryMatchesOracle();
  }

  async grantClipboardAccess() {
    await this.usePlaywrightTask('grant clipboard permissions', async ({ browserContext }) => {
      await browserContext.grantPermissions(['clipboard-read', 'clipboard-write']);
    });
  }

  configureSharedLoan(property, rate, years) {
    const down = MORTGAGE_DEFAULTS.downPaymentPercent;
    this.sharedLoan = {
      property,
      rate,
      years,
      down,
      principal: String(Math.round(Number(property) * (1 - Number(down) / 100))),
    };
    this.setPropertyValue(property);
    this.setRate(rate);
    this.setTermYears(years);
  }

  async copyAndCaptureSharedLink() {
    this.copyShareLink();
    assert.equal(await this.grabText(this.copyLinkButton), UI_TEXT.linkCopied);
    this.sharedLink = await this.execute(() => navigator.clipboard.readText());
  }

  verifySharedLink() {
    const shared = new URL(this.sharedLink);
    assert.equal(`${shared.origin}${shared.pathname}`, `${SITE.origin}${ROUTES.mortgageCalculator}`);
    assert.equal(shared.searchParams.get('property'), this.sharedLoan.property);
    assert.equal(shared.searchParams.get('rate'), this.sharedLoan.rate);
    assert.equal(shared.searchParams.get('years'), this.sharedLoan.years);
    assert.equal(shared.searchParams.get('down'), this.sharedLoan.down);
    assert.equal(shared.searchParams.get('downMode'), 'percent');
  }

  async openSharedLink() {
    this.open(this.sharedLink);
    await this.waitForCondition(() => /\$[\d,]+\.\d{2}/.test(document.querySelector('#mv-summary')?.innerText || ''));
  }

  async verifySharedLoanRestored() {
    const fields = await this.grabFieldValues();
    assert.equal(fields.propertyValue, this.sharedLoan.property);
    assert.equal(fields.rate, this.sharedLoan.rate);
    assert.equal(fields.termYears, this.sharedLoan.years);
    assert.equal(fields.principal, this.sharedLoan.principal);
    await this.verifySummaryMatchesOracle();
  }

  customiseLoan() {
    this.setPropertyValue('525000');
    this.setRate('5.75');
    this.setExpense(this.hoa, '100');
    this.setExtraMonthly('150');
    this.selectCurrency('EUR');
  }

  async resetAndVerifySampleLoan() {
    this.resetLoan();
    const fields = await this.grabFieldValues();
    assert.equal(fields.propertyValue, MORTGAGE_DEFAULTS.propertyValue);
    assert.equal(fields.downPaymentValue, MORTGAGE_DEFAULTS.downPaymentPercent);
    assert.equal(fields.principal, MORTGAGE_DEFAULTS.principal);
    assert.equal(fields.rate, MORTGAGE_DEFAULTS.annualRatePercent);
    assert.equal(fields.termYears, MORTGAGE_DEFAULTS.termYears);
    assert.equal(fields.currency, MORTGAGE_DEFAULTS.currency);
    assert.equal(await this.grabFieldValue(this.hoa), '');
    assert.equal(await this.grabFieldValue(this.extraMonthly), '');
    await this.verifyProblemsHidden();
    await this.verifySampleLoanSummary();
  }

  async verifyFirstYearToggle() {
    const initial = await this.grabSchedule();
    assert.equal(initial.openYears.length, 1);
    const [firstYear] = initial.openYears;
    this.firstScheduleYear = firstYear;
    this.toggleYear(firstYear);
    const collapsed = await this.grabSchedule();
    assert.deepEqual(collapsed.openYears, []);
    assert.equal(collapsed.visibleRows, 0);
    this.toggleYear(firstYear);
    const reopened = await this.grabSchedule();
    assert.deepEqual(reopened.openYears, [firstYear]);
  }

  async verifyNeighbourYearOpens() {
    const neighbour = this.firstScheduleYear + 1;
    this.toggleYear(neighbour);
    const schedule = await this.grabSchedule();
    assert.deepEqual(
      [...schedule.openYears].sort((a, b) => a - b),
      [this.firstScheduleYear, neighbour],
    );
  }

  async verifyCollapsedAll() {
    const schedule = await this.grabSchedule();
    assert.deepEqual(schedule.openYears, []);
    assert.equal(schedule.visibleRows, 0);
    assert.equal(schedule.rowCount, 360);
  }

  async verifyExpandedAll() {
    const schedule = await this.grabSchedule();
    assert.equal(schedule.openYears.length, schedule.yearGroups);
    assert.equal(schedule.visibleRows, 360);
    assert.ok(schedule.lastRowText.endsWith('$0.00'));
  }
}
