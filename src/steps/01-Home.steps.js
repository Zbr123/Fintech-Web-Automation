const { homePage } = inject();

Given('I open the Bluecoins home page', async () => {
  await homePage.openHome();
});

Then('the browser title should be the Bluecoins headline', async () => {
  await homePage.verifyTitle();
});

Then('the hero headline should mention tracking every currency', async () => {
  await homePage.verifyHeroHeadline();
});

Then('the main call to actions should link to both app stores', async () => {
  await homePage.verifyStoreBadges();
});

Then('the footer should contain every required destination', async () => {
  await homePage.verifyFooterDestinations();
});

Then('every footer link opening a new tab should be hardened', async () => {
  await homePage.verifyFooterLinksHardened();
});

Then('the document should declare English and a main landmark with a single heading', async () => {
  await homePage.verifyDocumentFoundation();
});

Then('every image should provide alternative text', async () => {
  await homePage.verifyImageAlternatives();
});

Then('every interactive control should expose an accessible name', async () => {
  await homePage.verifyAccessibleControls();
});

Then('the skip link should target the main landmark', async () => {
  await homePage.verifySkipLink();
});
