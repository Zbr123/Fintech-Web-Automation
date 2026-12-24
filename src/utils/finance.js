const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthlyPayment(principal, annualRatePercent, months) {
  if (!(principal > 0) || !(months > 0)) return 0;
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) return principal / months;
  const growth = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * growth) / (growth - 1);
}

export function simulateLoan({ principal, annualRatePercent, months, extraMonthly = 0 }) {
  const monthlyRate = annualRatePercent / 100 / 12;
  const roundCents = value => Math.round((value + Number.EPSILON) * 100) / 100;

  const payment = roundCents(monthlyPayment(principal, annualRatePercent, months));
  let balance = principal;
  let totalInterestCents = 0;
  let paidMonths = 0;
  let firstMonth = null;
  let lastPayment = payment;

  const hardStop = months * 2 + 24;
  while (balance > 0.004 && paidMonths < hardStop) {
    const interest = roundCents(balance * monthlyRate);
    const interestCents = Math.round(interest * 100);
    let principalPart = roundCents(payment - interest + extraMonthly);
    if (principalPart > balance) principalPart = balance;
    const nextBalance = roundCents(balance - principalPart);

    if (!firstMonth) {
      firstMonth = {
        paymentCents: Math.round(payment * 100),
        interestCents,
        principalCents: Math.round((principalPart - extraMonthly) * 100),
        balanceCents: Math.round(nextBalance * 100),
      };
    }

    lastPayment = roundCents(principalPart + interest);
    totalInterestCents += interestCents;
    balance = nextBalance;
    paidMonths += 1;
  }

  return {
    paymentCents: Math.round(payment * 100),
    totalInterestCents,
    paidMonths,
    monthsSaved: months - paidMonths,
    firstMonth,
    lastPaymentCents: Math.round(lastPayment * 100),
  };
}

export function addMonths(yearMonth, monthOffset) {
  const [year, month] = yearMonth.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + monthOffset, 1));
}

export function formatMonthYear(yearMonth, monthOffset = 0) {
  const date = addMonths(yearMonth, monthOffset);
  return `${MONTH_NAMES[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatPayoffLabel(date) {
  return `${MONTH_NAMES[date.getUTCMonth()]} '${String(date.getUTCFullYear()).slice(-2)}`;
}

export function formatDuration(totalMonths) {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} yr`);
  if (months > 0 || years === 0) parts.push(`${months} mo`);
  return parts.join(' ');
}
