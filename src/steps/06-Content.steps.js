import { ROUTES } from '../config/routes.js';

const { contentPage } = inject();

Given('I open the tip calculator landing page', async () => {
  await contentPage.openContent(ROUTES.tipCalculator);
});

Then('the tip calculator landing should link to its store, guide and privacy policy', async () => {
  await contentPage.verifyTipCalculatorLanding();
});

Then('the tip calculator guide and privacy pages should show their published titles', async () => {
  await contentPage.verifyTipCalculatorPages();
});

Given('I open the BC Mortgage Calculator app landing page', async () => {
  await contentPage.openContent(ROUTES.mortgageApp);
});

Then('the app landing should link to its store listing, guide, privacy policy and web calculator', async () => {
  await contentPage.verifyMortgageAppLanding();
});

Then('the app guide and privacy pages should show their published titles', async () => {
  await contentPage.verifyMortgageAppPages();
});

Given('I open the guide hub', async () => {
  await contentPage.openContent(ROUTES.guide);
});

Then('the guide hub should list the documentation tree', async () => {
  await contentPage.verifyGuideHub();
});

When('I open the debts and loans guide', async () => {
  await contentPage.openDebtsLoansGuide();
});

Then('the debts and loans guide should be displayed', async () => {
  await contentPage.verifyDebtsLoansDisplayed();
});

Given('I open the settings hub', async () => {
  await contentPage.openContent(ROUTES.settings);
});

Then('the settings hub should list every settings section', async () => {
  await contentPage.verifySettingsHub();
});

When('I open the premium settings page', async () => {
  await contentPage.openContent(ROUTES.settingsPremium);
});

Then('the premium settings page heading should be {string}', async heading => {
  await contentPage.verifyCurrentHeadingEquals(heading);
});

When('I open the dashboard settings page', async () => {
  await contentPage.openContent(ROUTES.settingsDashboard);
});

Then('the dashboard settings page heading should be {string}', async heading => {
  await contentPage.verifyCurrentHeadingEquals(heading);
});

Given('the getting started, changelog, news, support and privacy pages render content', async () => {
  await contentPage.verifyEditorialPages(
    ROUTES.gettingStarted,
    ROUTES.changelog,
    ROUTES.news,
    ROUTES.support,
    ROUTES.privacy,
  );
});

Then('the privacy page should state that no bank credentials are collected', async () => {
  await contentPage.verifyPrivacyCommitment();
});

Given('I open the support page', async () => {
  await contentPage.openContent(ROUTES.support);
});

Then('the support page should expose the general and iOS mailboxes', async () => {
  await contentPage.verifySupportPage();
});
