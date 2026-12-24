const { siteContractPage } = inject();

Then('the robots file should advertise a sitemap covering every key page', async () => {
  await siteContractPage.verifyRobotsAndSitemap();
});

Then('every key public page should answer HTTP 200 with its published title and heading', async () => {
  await siteContractPage.verifyKeyPagesContract();
});

Then('unknown routes should answer HTTP 404 with a link back home', async () => {
  await siteContractPage.verifyNotFoundContract();
});

Then('the homepage should be served over HTTPS with HSTS and support HEAD', async () => {
  await siteContractPage.verifySecurityHeaders();
});

Then('the homepage should expose canonical, OpenGraph, Twitter and hreflang metadata', async () => {
  await siteContractPage.verifyHomepageMetadata();
});

Then('the homepage JSON-LD graph should describe WebSite, Organization and SoftwareApplication', async () => {
  await siteContractPage.verifyHomepageStructuredData();
});

Then('the mortgage calculator page should publish WebApplication, FAQ and breadcrumb structured data', async () => {
  await siteContractPage.verifyMortgageStructuredData();
});

Then('the FAQ and guide pages should publish matching FAQPage and BreadcrumbList graphs', async () => {
  await siteContractPage.verifyFaqAndGuideStructuredData();
});

Then('all advertised locales should serve translated homepages with a consistent hreflang graph', async () => {
  await siteContractPage.verifyAllLocales();
});

Then('German localized pages should exist and unknown localized paths should return 404', async () => {
  await siteContractPage.verifyLocalizedRoutes();
});
