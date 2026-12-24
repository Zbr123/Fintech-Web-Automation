import assert from 'node:assert/strict';
import BasePage from '../core/BasePage.js';
import { ROUTES } from '../config/routes.js';
import { FAQ } from '../config/site.js';

export default class FaqPage extends BasePage {
  question(index) {
    return `#faq-q-${index}`;
  }

  answer(index) {
    return `#faq-a-${index}`;
  }

  openFaq() {
    this.open(ROUTES.faq);
    return this.waitForVisible(this.question(1));
  }

  async grabQuestions() {
    return this.execute(() =>
      Array.from(document.querySelectorAll('[id^="faq-q-"]')).map(button => ({
        id: button.id,
        text: (button.textContent || '').replace(/\s+/g, ' ').trim(),
        expanded: button.getAttribute('aria-expanded') === 'true',
        controls: button.getAttribute('aria-controls'),
      })),
    );
  }

  async verifyQuestionList() {
    const questions = await this.grabQuestions();
    assert.equal(questions.length, FAQ.totalQuestions);
    assert.deepEqual(
      questions.map(question => question.text),
      [...FAQ.questions],
    );
    assert.deepEqual(
      questions.map(question => question.expanded),
      [true, false, false, false, false, false, false],
    );
    assert.equal(questions[0].controls, 'faq-a-1');
  }

  async verifyAnswerContains(index, expected) {
    assert.ok((await this.grabText(this.answer(index))).includes(expected));
  }

  async toggleQuestion(index, expanded) {
    this.click(this.question(index));
    await this.waitForCondition(
      ([targetId, state]) => document.querySelector(`#${targetId}`)?.getAttribute('aria-expanded') === String(state),
      [`faq-q-${index}`, expanded],
    );
  }

  async verifyQuestionState(index, expanded) {
    const isExpanded = (await this.grabAttribute(this.question(index), 'aria-expanded')) === 'true';
    assert.equal(isExpanded, expanded);
    if (expanded) this.assertVisible(this.answer(index));
    else this.assertHidden(this.answer(index));
  }

  async verifyAccordionState(openIndex, closedIndex) {
    await this.verifyQuestionState(openIndex, true);
    await this.verifyQuestionState(closedIndex, false);
  }

  async grabFaqSchema() {
    return this.execute(() => {
      for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
        try {
          const data = JSON.parse(script.textContent);
          const nodes = Array.isArray(data) ? data : data['@graph'] || [data];
          const faq = nodes.find(node => node['@type'] === 'FAQPage');
          if (faq) return faq;
        } catch {
          continue;
        }
      }
      return null;
    });
  }

  async verifySchemaMirrorsQuestions() {
    const schema = await this.grabFaqSchema();
    assert.ok(schema, 'FAQ page must publish a FAQPage JSON-LD block');
    assert.equal(schema['@type'], 'FAQPage');
    assert.equal(schema.mainEntity.length, FAQ.totalQuestions);
    const questions = await this.grabQuestions();
    assert.deepEqual(
      schema.mainEntity.map(entity => entity.name),
      questions.map(question => question.text),
    );
    for (const entity of schema.mainEntity) {
      assert.equal(entity['@type'], 'Question');
      assert.ok(entity.acceptedAnswer?.['@type'] === 'Answer' && entity.acceptedAnswer.text.length > 20);
    }
  }
}
