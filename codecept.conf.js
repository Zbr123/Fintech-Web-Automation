import { env } from './src/config/env.js';
import { waitForApplicationReady } from './src/support/bootstrap.js';

export const config = {
  output: env.outputDir,
  gherkin: {
    features: './features/*.feature',
    steps: [
      './src/steps/01-Home.steps.js',
      './src/steps/02-Header.steps.js',
      './src/steps/03-Search.steps.js',
      './src/steps/04-Faq.steps.js',
      './src/steps/05-MortgageCalculator.steps.js',
      './src/steps/06-Content.steps.js',
      './src/steps/07-SiteContract.steps.js',
    ],
    avoidDuplicateSteps: true,
  },
  bootstrap: async () => {
    await waitForApplicationReady();
  },
  helpers: {
    Playwright: {
      url: env.baseUrl,
      browser: env.browser,
      show: !env.headless,
      windowSize: env.windowSize,
      timeout: env.timeout,
      waitForTimeout: env.timeout,
      waitForAction: 100,
      waitForNavigation: 'domcontentloaded',
      ignoreLog: ['warning'],
    },
  },
  include: {
    homePage: './src/pages/01-HomePage.js',
    headerPage: './src/pages/02-HeaderPage.js',
    searchPage: './src/pages/03-SearchPage.js',
    faqPage: './src/pages/04-FaqPage.js',
    mortgageCalculatorPage: './src/pages/05-MortgageCalculatorPage.js',
    contentPage: './src/pages/06-ContentPage.js',
    siteContractPage: './src/pages/07-SiteContractPage.js',
  },
  plugins: {
    retryFailedStep: {
      enabled: true,
    },
    screenshot: {
      enabled: true,
      on: 'fail',
      uniqueScreenshotNames: true,
    },
    junitReporter: {
      enabled: true,
      outputName: 'report.xml',
      testGroupName: 'Bluecoins_Web',
    },
    testomatio: {
      enabled: true,
      require: '@testomatio/reporter/codecept',
      html: true,
      reportDir: 'output/report',
    },
  },
  noGlobals: true,
};
