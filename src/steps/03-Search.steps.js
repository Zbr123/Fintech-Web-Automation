const { searchPage } = inject();

Given('I search the website for {string} from the header', async term => {
  await searchPage.searchFromHome(term);
});

Then('the search status should report results for {string}', async query => {
  await searchPage.verifyStatusFor(query);
});

Then('the search results should be highlighted and include the Budgets guide', async () => {
  await searchPage.verifyBudgetResults();
});

Given('I open the search results page for {string}', async query => {
  await searchPage.openResults(query);
});

When('I open the Budgets guide from the results', async () => {
  await searchPage.openBudgetGuide();
});

Then('the Budgets guide page should be displayed', async () => {
  await searchPage.verifyBudgetsGuideDisplayed();
});

When('I submit a new search for {string} from the search page', async term => {
  await searchPage.searchAgain(term);
});

Then('the search should report results for {string} with mortgage links', async query => {
  await searchPage.verifyMortgageResults(query);
});

Then('reloading the search url for {string} should reproduce the same search', async query => {
  await searchPage.reopenQuery(query);
});

Then('the search page should show no results for {string}', async query => {
  await searchPage.verifyNoResults(query);
});
