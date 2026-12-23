/* Builds the 12 calculators on calculators.html from the definitions below. */
(function () {
  const M = window.CalcMath;
  const inr = M.inr;

  // [id, label, default, min, max, step]
  const money = (id, label, value, max = 100000000, min = 0) => ({ id, label: label + " (₹)", value, min, max, step: 500 });
  const pct = (id, label, value, max = 30, min = 0) => ({ id, label: label + " (% a year)", value, min, max, step: 0.5 });
  const num = (id, label, value, min, max) => ({ id, label, value, min, max, step: 1, whole: true });

  const returns = pct("rate", "Expected return", 12);
  const stepUp = pct("stepUp", "Raise the investment every year by", 0, 25);

  // Life goal calculators keep their less-used fields in folding sections
  const inSection = (section, field, short, unit = "%") => ({ ...field, section, short, unit });
  const SECTIONS = { assumptions: "Assumptions", savings: "Existing savings and yearly step-up" };
  const goalStepUp = inSection("savings", pct("stepUp", "Yearly step-up in investment", 0, 25), "Step-up");
  const existing = [
    inSection("savings", money("existing", "Money already saved for this", 0), "Saved", "money"),
    inSection("savings", pct("existingRate", "Return on that money", 8), "Return on it")
  ];

  const planRows = r => [
    ["Invest every month", inr(r.monthly)],
    ["Or every year", inr(r.yearly)],
    ["Or once today", inr(r.oneTime)],
    ["Existing savings will become", inr(r.existingValue)],
    ["Still to be arranged", inr(r.gap)]
  ];

  const goalCalc = (id, name, about, cost, years) => ({
    id, group: "Life goals", name, about,
    fields: [
      money("cost", "Cost today", cost),
      num("years", "Years remaining", years, 1, 50),
      pct("inflation", "Price rise (inflation)", 6, 15),
      returns, ...existing, goalStepUp
    ],
    run: v => {
      const r = M.goal(v);
      return { label: "Amount you will need", value: inr(r.target), rows: planRows(r) };
    }
  });

  const calculators = [
    {
      id: "retirement", group: "Life goals", name: "Retirement",
      about: "How much money you need to retire, and how much to invest for it.",
      fields: [
        { ...num("age", "Your age", 30, 18, 70), third: true },
        { ...num("retireAge", "Retirement age", 60, 30, 80), third: true },
        { ...num("lifeAge", "Plan until age", 85, 50, 100), third: true },
        money("monthlyExpense", "Monthly expenses today", 50000, 5000000),
        returns,
        inSection("assumptions", pct("preInflation", "Inflation before retirement", 6, 15), "Inflation before"),
        inSection("assumptions", pct("postInflation", "Inflation after retirement", 6, 15), "after"),
        inSection("assumptions", pct("kittyReturn", "Return after retirement", 8, 20), "Return after"),
        ...existing, goalStepUp
      ],
      check: v => v.retireAge <= v.age ? "Retirement age must be more than your age."
        : v.lifeAge <= v.retireAge ? "“Plan until age” must be more than retirement age." : "",
      run: v => {
        const r = M.retirement(v);
        return {
          label: "Retirement fund you need", value: inr(r.target),
          rows: [["Monthly expenses when you retire", inr(r.expense)], ...planRows(r)]
        };
      }
    },
    goalCalc("education", "Child education", "What a course will cost later, and how to save for it.", 1500000, 15),
    goalCalc("marriage", "Child marriage", "Plan for the wedding well in advance.", 1000000, 18),
    goalCalc("other-goal", "Other goal", "A house, a car, a trip or anything else.", 2000000, 10),
    {
      id: "sip-growth", group: "Financial", name: "SIP growth",
      about: "What a monthly investment could become.",
      fields: [money("monthly", "Monthly investment", 10000, 10000000, 500), num("years", "Years", 10, 1, 50), returns, stepUp],
      run: v => {
        const r = M.sipGrowth(v);
        return { label: "Estimated value", value: inr(r.value), rows: [["You invest", inr(r.invested)], ["Estimated gain", inr(r.value - r.invested)]] };
      }
    },
    {
      id: "sip-need", group: "Financial", name: "SIP need",
      about: "The monthly investment needed to reach a target.",
      fields: [money("target", "Target amount", 5000000, 1000000000), num("years", "Years", 10, 1, 50), returns, stepUp],
      run: v => {
        const r = M.sipNeed(v);
        return { label: v.stepUp ? "Monthly SIP in the first year" : "Monthly SIP needed", value: inr(r.monthly), rows: [["You invest in total", inr(r.invested)], ["Target amount", inr(v.target)]] };
      }
    },
    {
      id: "sip-delay", group: "Financial", name: "Cost of delay",
      about: "What you lose by starting your SIP late.",
      fields: [money("monthly", "Monthly investment", 10000, 10000000), num("years", "Years until you need the money", 15, 1, 50), returns, num("delayMonths", "Delay in months", 12, 0, 120)],
      check: v => v.delayMonths >= v.years * 12 ? "The delay must be shorter than the investment period." : "",
      run: v => {
        const r = M.sipDelay(v);
        return { label: "Cost of waiting", value: inr(r.cost), rows: [["If you start now", inr(r.onTime)], ["If you start late", inr(r.delayed)]] };
      }
    },
    {
      id: "swp", group: "Financial", name: "Monthly withdrawal (SWP)",
      about: "Take a regular income from a lump sum and see what remains.",
      fields: [
        money("amount", "Amount invested", 5000000, 1000000000),
        money("withdrawal", "Monthly withdrawal", 30000, 10000000),
        num("years", "Withdraw for (years)", 20, 1, 50),
        returns,
        pct("increase", "Raise the withdrawal every year by", 0, 20),
        num("startAfter", "Start withdrawing after (years)", 0, 0, 30)
      ],
      run: v => {
        const r = M.swp(v);
        return {
          label: "Value left at the end", value: inr(r.endValue),
          rows: [
            ["Total withdrawn", inr(r.withdrawn)],
            ["Full withdrawals paid", `${r.fullInstalments} of ${v.years * 12}`],
            ["Does the money last?", r.lasts ? "Yes" : "No, it runs out"]
          ]
        };
      }
    },
    {
      id: "emi", group: "Financial", name: "Loan EMI",
      about: "Your monthly loan instalment and total interest.",
      fields: [money("loan", "Loan amount", 2500000, 1000000000, 1000), num("years", "Loan period (years)", 15, 1, 30), pct("rate", "Interest rate", 9, 36), num("checkAfter", "Show balance after (years)", 5, 0, 30)],
      check: v => v.checkAfter > v.years ? "“Show balance after” cannot be longer than the loan period." : "",
      run: v => {
        const r = M.emi(v);
        return {
          label: "Monthly EMI", value: inr(r.payment),
          rows: [["Total you will pay", inr(r.total)], ["Total interest", inr(r.interest)], [`Paid in ${v.checkAfter} years`, inr(r.paid)], ["Loan still outstanding", inr(r.outstanding)]]
        };
      }
    },
    {
      id: "single-amount", group: "Quick tools", name: "Single amount",
      about: "Future value of money today, or today's value of money you will get later.",
      fields: [
        { id: "mode", label: "Calculate", options: [["future", "Future value"], ["present", "Present value"]] },
        money("amount", "Amount", 100000, 1000000000),
        num("years", "Years", 5, 1, 50),
        pct("rate", "Return or inflation rate", 8)
      ],
      run: v => {
        const future = v.mode === "future";
        return {
          label: future ? "Future value" : "Present value",
          value: inr(future ? M.futureValue(v) : M.presentValue(v)),
          rows: [["Amount entered", inr(v.amount)]]
        };
      }
    },
    {
      id: "cash-flow", group: "Quick tools", name: "Irregular cash flow",
      about: "Value of different amounts paid in different years. Year 0 is today.",
      fields: [pct("rate", "Return or inflation rate", 8)],
      list: { columns: [["year", "After years", 0, 50, true], ["amount", "Amount (₹)", 0, 1000000000]], start: [[0, 100000], [3, 50000]] },
      run: (v, items) => {
        const r = M.cashFlows(items, v.rate);
        return { label: `Value after ${r.end} years`, value: inr(r.future), rows: [["Total of the amounts", inr(r.total)], ["Value today", inr(r.present)]] };
      }
    },
    {
      id: "weighted-return", group: "Quick tools", name: "Weighted average return",
      about: "The combined return of several investments.",
      fields: [],
      list: { columns: [["amount", "Amount (₹)", 0, 1000000000], ["rate", "Return %", -100, 100]], start: [[100000, 10], [200000, 13]] },
      run: (v, items) => {
        const r = M.weightedReturn(items);
        return { label: "Weighted average return", value: r.rate.toFixed(2) + "%", rows: [["Total invested", inr(r.total)]] };
      }
    }
  ];

  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  // Empty or out-of-range typing is pulled back into the allowed range
  const read = (input, f) => {
    let n = Number(input.value);
    if (!Number.isFinite(n)) n = 0;
    if (f.whole) n = Math.round(n);
    return Math.min(f.max, Math.max(f.min, n));
  };

  let active;

  function render(calc) {
    active = calc;
    $("calc-name").textContent = calc.name;
    $("calc-about").textContent = calc.about;
    const form = $("calc-form");
    form.textContent = "";
    const getters = {};
    const sectioned = calc.fields.some(f => f.section);
    form.parentElement.classList.toggle("sectioned", sectioned);

    // Main fields first, then one folding section per group. Its heading shows the current values.
    const main = sectioned ? el("div", { className: "field-grid" }) : form;
    if (sectioned) form.append(main);
    const sections = {};
    const sectionFor = key => {
      if (!sections[key]) {
        const note = el("small");
        const grid = el("div", { className: "field-grid" });
        form.append(el("details", { className: "fold" }, el("summary", {}, el("span", { textContent: SECTIONS[key] }), note), grid));
        sections[key] = { grid, note };
      }
      return sections[key];
    };

    calc.fields.forEach(f => {
      const id = "f-" + f.id;
      const box = el("div", { className: f.third ? "field third" : "field" }, el("label", { htmlFor: id, textContent: f.label }));
      if (f.options) {
        const select = el("select", { id }, ...f.options.map(([value, text]) => el("option", { value, textContent: text })));
        select.addEventListener("input", update);
        box.append(select);
        getters[f.id] = () => select.value;
      } else {
        const input = el("input", { id, type: "number", min: f.min, max: f.max, step: "any", value: f.value, inputMode: "decimal" });
        box.append(input);
        // Sliders only where the range is small enough to drag accurately
        if (f.max <= 120) {
          const slider = el("input", { type: "range", min: f.min, max: f.max, step: f.step, value: f.value });
          slider.setAttribute("aria-label", f.label);
          slider.addEventListener("input", () => { input.value = slider.value; update(); });
          input.addEventListener("input", () => { slider.value = input.value; update(); });
          input.addEventListener("change", () => { input.value = read(input, f); slider.value = input.value; });
          box.append(slider);
        } else {
          input.addEventListener("input", update);
          input.addEventListener("change", () => { input.value = read(input, f); });
        }
        getters[f.id] = () => read(input, f);
      }
      (f.section ? sectionFor(f.section).grid : main).append(box);
    });

    let rows;
    if (calc.list) {
      rows = el("div");
      const addRow = (values = []) => {
        const row = el("div", { className: "row" });
        calc.list.columns.forEach(([key, label, min, max, whole], i) => {
          const input = el("input", { type: "number", min, max, step: "any", value: values[i] ?? 0 });
          input.dataset.key = key;
          input.addEventListener("input", update);
          input.addEventListener("change", () => { input.value = read(input, { min, max, whole }); });
          row.append(el("label", {}, label, input));
        });
        const remove = el("button", { type: "button", className: "link-btn", textContent: "Remove" });
        remove.addEventListener("click", () => { row.remove(); update(); });
        row.append(remove);
        rows.append(row);
      };
      calc.list.start.forEach(addRow);
      const add = el("button", { type: "button", className: "link-btn", textContent: "+ Add row" });
      add.addEventListener("click", () => { addRow(); update(); });
      form.append(rows, add);
    }

    function update() {
      const values = Object.fromEntries(Object.entries(getters).map(([k, get]) => [k, get()]));
      const items = rows ? [...rows.children].map(row => Object.fromEntries(calc.list.columns.map(([key, , min, max, whole]) =>
        [key, read(row.querySelector(`[data-key="${key}"]`), { min, max, whole })]))) : [];
      const error = calc.check ? calc.check(values) : "";
      Object.entries(sections).forEach(([key, section]) => {
        section.note.textContent = calc.fields.filter(f => f.section === key)
          .map(f => `${f.short} ${f.unit === "money" ? inr(values[f.id]) : values[f.id] + "%"}`).join(" · ");
      });
      const result = error ? null : calc.run(values, items);
      $("result-label").textContent = result ? result.label : "Please check your inputs";
      $("result-value").textContent = result ? result.value : "—";
      $("result-error").textContent = error;
      $("result-rows").replaceChildren(...(result ? result.rows : []).map(([k, v]) =>
        el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));
    }
    update();
  }

  function chips(container, items, selected, onPick) {
    container.replaceChildren(...items.map(([value, text]) => {
      const b = el("button", { type: "button", className: "chip", textContent: text });
      b.setAttribute("aria-pressed", String(value === selected));
      b.addEventListener("click", () => onPick(value));
      return b;
    }));
  }

  // The address (calculators.html#emi) decides which calculator is open
  function show() {
    const calc = calculators.find(c => c.id === location.hash.slice(1)) || calculators[0];
    const groups = [...new Set(calculators.map(c => c.group))];
    chips($("groups"), groups.map(g => [g, g]), calc.group, g => { location.hash = calculators.find(c => c.group === g).id; });
    chips($("subs"), calculators.filter(c => c.group === calc.group).map(c => [c.id, c.name]), calc.id, id => { location.hash = id; });
    if (calc !== active) render(calc);
  }
  window.addEventListener("hashchange", show);
  show();
})();
