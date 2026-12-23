/* Pure calculation functions. Used by the pages and by tests/calc-math.test.js.
   Rates are yearly percentages. Investments are made at the start of each period. */
(function (root) {
  // Monthly rate that compounds to the yearly rate
  const monthlyRate = yearly => Math.pow(1 + yearly / 100, 1 / 12) - 1;
  const compound = (amount, rate, years) => amount * Math.pow(1 + rate / 100, years);

  // Value of investing 1 every month, with the amount raised by stepUp % each year
  function sipFactor(rate, months, stepUp = 0) {
    const r = monthlyRate(rate);
    let value = 0;
    for (let m = 0; m < months; m++) {
      value = (value + Math.pow(1 + stepUp / 100, Math.floor(m / 12))) * (1 + r);
    }
    return value;
  }

  // Same, investing 1 every year
  function yearlyFactor(rate, years, stepUp = 0) {
    let value = 0;
    for (let y = 0; y < years; y++) {
      value = (value + Math.pow(1 + stepUp / 100, y)) * (1 + rate / 100);
    }
    return value;
  }

  function sipGrowth({ monthly, years, rate, stepUp = 0 }) {
    let invested = 0;
    for (let y = 0; y < years; y++) invested += 12 * monthly * Math.pow(1 + stepUp / 100, y);
    return { value: monthly * sipFactor(rate, years * 12, stepUp), invested };
  }

  function sipNeed({ target, years, rate, stepUp = 0 }) {
    const monthly = target / sipFactor(rate, years * 12, stepUp);
    return { monthly, invested: sipGrowth({ monthly, years, rate, stepUp }).invested };
  }

  // Starting late but stopping on the same date
  function sipDelay({ monthly, years, rate, delayMonths }) {
    const onTime = monthly * sipFactor(rate, years * 12);
    const delayed = monthly * sipFactor(rate, Math.max(0, years * 12 - delayMonths));
    return { onTime, delayed, cost: onTime - delayed };
  }

  // What is needed to reach a target, after counting existing investments
  function fundTarget({ target, years, rate, stepUp = 0, existing = 0, existingRate = 0 }) {
    const existingValue = compound(existing, existingRate, years);
    const gap = Math.max(0, target - existingValue);
    return {
      target,
      existingValue,
      gap,
      monthly: gap / sipFactor(rate, years * 12, stepUp),
      yearly: gap / yearlyFactor(rate, years, stepUp),
      oneTime: gap / Math.pow(1 + rate / 100, years)
    };
  }

  function goal({ cost, inflation, years, ...rest }) {
    return fundTarget({ target: compound(cost, inflation, years), years, ...rest });
  }

  function retirement({ age, retireAge, lifeAge, monthlyExpense, preInflation, postInflation, kittyReturn, ...rest }) {
    const years = retireAge - age;
    const expense = compound(monthlyExpense, preInflation, years);
    const months = (lifeAge - retireAge) * 12;
    // Return left over after inflation, per month
    const real = Math.pow((1 + kittyReturn / 100) / (1 + postInflation / 100), 1 / 12) - 1;
    const kitty = Math.abs(real) < 1e-12
      ? expense * months
      : expense * (1 - Math.pow(1 + real, -months)) / real * (1 + real);
    return { expense, ...fundTarget({ target: kitty, years, ...rest }) };
  }

  // Monthly withdrawals at the start of each month
  function swp({ amount, withdrawal, rate, increase = 0, startAfter = 0, years }) {
    const r = monthlyRate(rate);
    let balance = compound(amount, rate, startAfter);
    let withdrawn = 0;
    let fullInstalments = 0;
    for (let m = 0; m < years * 12; m++) {
      const want = withdrawal * Math.pow(1 + increase / 100, Math.floor(m / 12));
      const paid = Math.min(want, balance);
      withdrawn += paid;
      if (paid >= want) fullInstalments++;
      balance = (balance - paid) * (1 + r);
    }
    return { endValue: balance, withdrawn, fullInstalments, lasts: fullInstalments === years * 12 };
  }

  // Loan interest is charged monthly at rate / 12, as banks quote it
  function emi({ loan, years, rate, checkAfter = 0 }) {
    const r = rate / 1200;
    const n = years * 12;
    const payment = r === 0 ? loan / n : loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    const k = Math.min(n, checkAfter * 12);
    const outstanding = r === 0
      ? loan - payment * k
      : loan * Math.pow(1 + r, k) - payment * (Math.pow(1 + r, k) - 1) / r;
    return {
      payment,
      total: payment * n,
      interest: payment * n - loan,
      paid: payment * k,
      outstanding: Math.max(0, outstanding)
    };
  }

  const futureValue = ({ amount, rate, years }) => compound(amount, rate, years);
  const presentValue = ({ amount, rate, years }) => amount / Math.pow(1 + rate / 100, years);

  // flows: [{ year, amount }]. Year 0 is today.
  function cashFlows(flows, rate) {
    const end = Math.max(0, ...flows.map(f => f.year));
    return {
      end,
      total: flows.reduce((s, f) => s + f.amount, 0),
      present: flows.reduce((s, f) => s + presentValue({ amount: f.amount, rate, years: f.year }), 0),
      future: flows.reduce((s, f) => s + compound(f.amount, rate, end - f.year), 0)
    };
  }

  // items: [{ amount, rate }]
  function weightedReturn(items) {
    const total = items.reduce((s, i) => s + i.amount, 0);
    return { total, rate: total ? items.reduce((s, i) => s + i.amount * i.rate, 0) / total : 0 };
  }

  const inr = value => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(Math.round(value));

  const api = {
    sipGrowth, sipNeed, sipDelay, goal, retirement, swp, emi,
    futureValue, presentValue, cashFlows, weightedReturn, inr
  };
  if (typeof module !== "undefined") module.exports = api;
  else root.CalcMath = api;
})(this);
