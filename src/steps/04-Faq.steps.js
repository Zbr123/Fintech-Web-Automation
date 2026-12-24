import { UI_TEXT } from '../config/site.js';

const { faqPage } = inject();

Given('I open the FAQ page', async () => {
  await faqPage.openFaq();
});

Then('the FAQ should list seven questions in order with the first answer expanded', async () => {
  await faqPage.verifyQuestionList();
});

Then('the first answer should explain that Bluecoins never connects to bank accounts', async () => {
  await faqPage.verifyAnswerContains(1, UI_TEXT.faqBankAnswer);
});

When('I expand the second FAQ question', async () => {
  await faqPage.toggleQuestion(2, true);
});

Then('the second answer should be expanded and the first collapsed', async () => {
  await faqPage.verifyAccordionState(2, 1);
});

Then('the second answer should explain that there is no web app', async () => {
  await faqPage.verifyAnswerContains(2, UI_TEXT.faqWebAppAnswer);
});

When('I collapse the second FAQ question', async () => {
  await faqPage.toggleQuestion(2, false);
});

Then('the second answer should be collapsed', async () => {
  await faqPage.verifyQuestionState(2, false);
});

Then('the structured FAQ data should list the same seven questions as the page', async () => {
  await faqPage.verifySchemaMirrorsQuestions();
});
