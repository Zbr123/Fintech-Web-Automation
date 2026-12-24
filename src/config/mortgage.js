export const MORTGAGE_DEFAULTS = Object.freeze({
  propertyValue: '400000',
  downPaymentPercent: '20',
  downPaymentAmount: '80000',
  principal: '320000',
  annualRatePercent: '6.5',
  termYears: '30',
  termMonths: '0',
  currency: 'USD',
});

export const MORTGAGE_COPY = Object.freeze({
  validationPrefix: 'Please check the loan details:',
  propertyValue: 'Enter a property value.',
  termTooShort: 'Enter a term of at least one month.',
  downPaymentTooLarge: 'The down payment cannot be more than the property value.',
  zeroLoan: 'The loan amount must be more than zero.',
  incompleteAnnouncer: 'Loan details incomplete',
  emptySummary: 'Complete the loan details to see your payment.',
  noSchedule: 'No schedule yet',
  downPaymentHint: '$80,000.00 down (20% of the property value)',
});

export const MORTGAGE_CURRENCIES = Object.freeze(['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'PHP', 'INR', 'MXN', 'BRL', 'JPY']);

export default MORTGAGE_DEFAULTS;
