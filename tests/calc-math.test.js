// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
const M = require("../js/calc-math.js");

const near = (actual, expected, tolerance = 1) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

test("SIP growth", () => {
  const r = M.sipGrowth({ monthly: 10000, years: 10, rate: 12 });
  near(r.value, 2240359);
  near(r.invested, 1200000);
});

test("step-up SIP invests more and ends higher", () => {
  const flat = M.sipGrowth({ monthly: 10000, years: 2, rate: 12 });
  const up = M.sipGrowth({ monthly: 10000, years: 2, rate: 12, stepUp: 10 });
  near(up.invested, 252000);
  assert.ok(up.value > flat.value);
});

test("SIP need reverses SIP growth", () => {
  near(M.sipNeed({ target: 2240359, years: 10, rate: 12 }).monthly, 10000);
});

test("SIP delay cost", () => {
  const r = M.sipDelay({ monthly: 10000, years: 10, rate: 12, delayMonths: 12 });
  near(r.cost, r.onTime - M.sipGrowth({ monthly: 10000, years: 9, rate: 12 }).value);
  near(M.sipDelay({ monthly: 10000, years: 10, rate: 12, delayMonths: 0 }).cost, 0);
});

test("retirement plan", () => {
  const r = M.retirement({
    age: 30, retireAge: 60, lifeAge: 85, monthlyExpense: 50000,
    preInflation: 6, postInflation: 6, kittyReturn: 8, rate: 12
  });
  near(r.expense, 287175);
  near(r.target, 68877314, 2);
  near(r.monthly, 22356);
  near(r.yearly, 254825);
  near(r.oneTime, 2299000, 100);
});

test("goal counts existing investments", () => {
  const base = { cost: 1000000, inflation: 6, years: 10, rate: 12 };
  near(M.goal(base).target, 1790848);
  const covered = M.goal({ ...base, existing: 5000000, existingRate: 8 });
  assert.strictEqual(covered.gap, 0);
  assert.strictEqual(covered.monthly, 0);
});

test("EMI", () => {
  const r = M.emi({ loan: 1000000, years: 10, rate: 9, checkAfter: 10 });
  near(r.payment, 12668);
  near(r.outstanding, 0);
  near(M.emi({ loan: 120000, years: 1, rate: 0 }).payment, 10000);
});

test("SWP with no return runs out on time", () => {
  const r = M.swp({ amount: 120000, withdrawal: 10000, rate: 0, years: 2 });
  assert.strictEqual(r.fullInstalments, 12);
  near(r.withdrawn, 120000);
  near(r.endValue, 0);
  assert.strictEqual(r.lasts, false);
});

test("present and future value", () => {
  near(M.presentValue({ amount: 100000, rate: 8, years: 5 }), 68058);
  near(M.futureValue({ amount: 100000, rate: 8, years: 5 }), 146933);
});

test("cash flows", () => {
  const r = M.cashFlows([{ year: 0, amount: 1000 }, { year: 2, amount: 1000 }], 10);
  near(r.future, 2210, 0.01);
  near(r.present, 1826.45, 0.01);
});

test("weighted average return", () => {
  near(M.weightedReturn([{ amount: 100, rate: 10 }, { amount: 300, rate: 14 }]).rate, 13, 0.001);
  assert.strictEqual(M.weightedReturn([]).rate, 0);
});
