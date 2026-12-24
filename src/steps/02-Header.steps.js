const { headerPage } = inject();

Given('I open the Bluecoins home page header', async () => {
  await headerPage.openHeader();
});

Then('the header should start in light mode', async () => {
  await headerPage.verifyDefaultLightTheme();
});

When('I switch the theme to dark', async () => {
  await headerPage.switchThemeTo('dark');
});

Then('the dark theme should be applied and persisted', async () => {
  await headerPage.verifyTheme('dark');
});

Then('the dark theme should still be active after reloading the page', async () => {
  await headerPage.reloadAndVerifyTheme('dark');
});

When('I switch the theme back to light', async () => {
  await headerPage.switchThemeTo('light');
});

Then('the light theme should be applied and persisted', async () => {
  await headerPage.verifyTheme('light');
});

Then('the desktop navigation should be visible instead of the burger', async () => {
  await headerPage.verifyDesktopChrome();
});

When('I use a phone viewport', async () => {
  await headerPage.usePhoneViewport();
});

Then('the burger should be visible with the drawer closed', async () => {
  await headerPage.verifyDrawerCollapsed();
});

When('I open the mobile drawer', async () => {
  await headerPage.openDrawer();
});

Then('the drawer should be expanded with a close label', async () => {
  await headerPage.verifyDrawerExpanded();
});

When('I close the mobile drawer', async () => {
  await headerPage.closeDrawer();
});

Then('the burger should show the drawer closed', async () => {
  await headerPage.verifyDrawerCollapsed();
});

When('I open the mobile drawer and choose {string}', async section => {
  await headerPage.openDrawerAndNavigate(section);
});

Then('the {string} section should be displayed', async section => {
  await headerPage.verifyCurrentSection(section);
});

Then('the language menu should advertise every translation including German and Japanese', async () => {
  await headerPage.verifyLanguageMenuOptions();
});

When('I switch the language to {string}', async code => {
  await headerPage.switchLanguageTo(code);
});

Then('the German home page should be translated with consistent alternates', async () => {
  await headerPage.verifyGermanHome();
});

When('I switch the language back to English', async () => {
  await headerPage.switchBackToEnglish();
});

Then('the English home page should be restored', async () => {
  await headerPage.verifyEnglishHomeRestored();
});

When('I follow the primary navigation to {string}', async section => {
  await headerPage.clickNav(section);
});
