const { mortgageCalculatorPage } = inject();

Given('I open the BC Mortgage Calculator', async () => {
  await mortgageCalculatorPage.openCalculator();
});

Then('the calculator should show the default sample loan inputs', async () => {
  await mortgageCalculatorPage.verifyDefaults();
});

Then('the sample loan summary should match the amortization oracle', async () => {
  await mortgageCalculatorPage.verifySampleLoanSummary();
});

Then('the first and last amortization rows should match the oracle with 31 year groups', async () => {
  await mortgageCalculatorPage.verifyDefaultSchedule();
});

When('I enter the property value {string}', async value => {
  await mortgageCalculatorPage.setPropertyValue(value);
});

Then('the payment summary should match the amortization oracle', async () => {
  await mortgageCalculatorPage.verifySummaryMatchesOracle();
});

Then('the aria live announcer should read out the recalculated payment', async () => {
  await mortgageCalculatorPage.verifyAnnouncerReadsPayment();
});

When('I set the interest rate to {string} and the term to {string} years', async (rate, years) => {
  await mortgageCalculatorPage.setRateAndTerm(rate, years);
});

Then('the payoff month should be {int} months after the first payment', async months => {
  await mortgageCalculatorPage.verifyPayoffMonths(months);
});

Then('the schedule should contain {int} monthly rows', async count => {
  await mortgageCalculatorPage.verifyScheduleRows(count);
});

When('I convert the down payment to an amount', async () => {
  await mortgageCalculatorPage.convertDownPaymentToAmount();
});

When('I convert the down payment back to a percentage', async () => {
  await mortgageCalculatorPage.convertDownPaymentBackToPercent();
});

When('I override the principal to {string}', async value => {
  await mortgageCalculatorPage.overridePrincipal(value);
});

Then('I relink the principal to the property value', async () => {
  await mortgageCalculatorPage.relinkAndVerifySampleLoan();
});

When('I set a down payment amount of {string}', async value => {
  await mortgageCalculatorPage.setDownPaymentAmount(value);
});

Then('converting back to a percentage should show {string} percent', async expectedPercent => {
  await mortgageCalculatorPage.convertAmountBackToPercent(expectedPercent);
});

When('I add HOA dues of {string}, property tax of {string} and home insurance of {string}', async (hoa, propertyTax, insurance) => {
  await mortgageCalculatorPage.addEscrowExpenses(hoa, propertyTax, insurance);
});

Then('the escrow breakdown should add {string} per month to the payment', async expectedMonthlyText => {
  await mortgageCalculatorPage.verifyEscrowBreakdown(expectedMonthlyText);
});

When('I set an extra monthly payment of {string}', async value => {
  await mortgageCalculatorPage.setExtraMonthly(value);
});

Then('the extra monthly payment should shorten the payoff by {string} and save interest', async expectedEarlyLabel => {
  await mortgageCalculatorPage.verifyExtraMonthlyImpact(expectedEarlyLabel);
});

When('I set an extra yearly payment of {string}', async value => {
  await mortgageCalculatorPage.setExtraAnnual(value);
});

Then('the yearly extra should lower interest without changing the scheduled payment', async () => {
  await mortgageCalculatorPage.verifyYearlyExtraImpact();
});

When('I switch the currency to {string}', async code => {
  await mortgageCalculatorPage.switchCurrencyTo(code);
});

Then('every figure should use the euro symbol with unchanged numbers', async () => {
  await mortgageCalculatorPage.verifyEuroFormatting();
});

When('I switch the currency back to {string}', async code => {
  await mortgageCalculatorPage.switchCurrencyTo(code);
});

Then('the original dollar formatting should be restored', async () => {
  await mortgageCalculatorPage.verifyDollarRestored();
});

When('I clear the property value', async () => {
  await mortgageCalculatorPage.clearPropertyValue();
});

Then('the calculator should show the property error {string}', async message => {
  await mortgageCalculatorPage.verifyValidationProblems(message);
});

Then('the calculator should show the incomplete loan state', async () => {
  await mortgageCalculatorPage.verifyIncompleteLoanState();
});

When('I set the loan term to {string} years', async years => {
  await mortgageCalculatorPage.setTermYears(years);
});

Then('the calculator should show the term error {string}', async message => {
  await mortgageCalculatorPage.verifyValidationProblems(message);
});

When('I set the loan term to {string} years and the down payment to {string} percent', async (years, percent) => {
  await mortgageCalculatorPage.setTermYearsAndDownPayment(years, percent);
});

Then('the calculator should show the down payment errors', async () => {
  await mortgageCalculatorPage.verifyDownPaymentErrors();
});

When('I set the down payment to {string} percent', async percent => {
  await mortgageCalculatorPage.setDownPaymentValue(percent);
});

Then('the validation should clear and the summary should match the oracle', async () => {
  await mortgageCalculatorPage.verifyValidationCleared();
});

Given('clipboard access is granted for the share link', async () => {
  await mortgageCalculatorPage.grantClipboardAccess();
});

When('I configure a shared loan with property {string}, rate {string} and term {string} years', async (property, rate, years) => {
  await mortgageCalculatorPage.configureSharedLoan(property, rate, years);
});

When('I copy the share link', async () => {
  await mortgageCalculatorPage.copyAndCaptureSharedLink();
});

Then('the shared link should point at the calculator with the configured values', async () => {
  await mortgageCalculatorPage.verifySharedLink();
});

When('I open the shared link in a fresh visit', async () => {
  await mortgageCalculatorPage.openSharedLink();
});

Then('the shared loan inputs and summary should match the oracle', async () => {
  await mortgageCalculatorPage.verifySharedLoanRestored();
});

When('I customise the loan with a new property value, rate, escrow, extra payment and currency', async () => {
  await mortgageCalculatorPage.customiseLoan();
});

Then('resetting the calculator should restore the sample loan', async () => {
  await mortgageCalculatorPage.resetAndVerifySampleLoan();
});

Then('toggling the starting year should collapse and reopen it', async () => {
  await mortgageCalculatorPage.verifyFirstYearToggle();
});

Then('a neighbouring year should open alongside the first year', async () => {
  await mortgageCalculatorPage.verifyNeighbourYearOpens();
});

When('I collapse all schedule years', async () => {
  await mortgageCalculatorPage.collapseAllYears();
});

Then('no year groups or monthly rows should be visible', async () => {
  await mortgageCalculatorPage.verifyCollapsedAll();
});

When('I expand all schedule years', async () => {
  await mortgageCalculatorPage.expandAllYears();
});

Then('every year group and all 360 monthly rows should be visible', async () => {
  await mortgageCalculatorPage.verifyExpandedAll();
});
