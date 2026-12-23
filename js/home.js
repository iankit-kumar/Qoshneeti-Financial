/* Quick SIP estimate on the Home page. */
(function () {
  const M = window.CalcMath;
  const form = document.getElementById("mini-sip");
  const amount = document.getElementById("mini-amount");
  const years = document.getElementById("mini-years");
  const set = (id, text) => { document.getElementById(id).textContent = text; };

  // Colours the part of the slider track left of the handle
  const fill = input => input.style.setProperty("--fill", `${100 * (input.value - input.min) / (input.max - input.min)}%`);

  function update() {
    const a = Number(amount.value);
    const y = Number(years.value);
    const rate = Number(form.elements["mini-rate"].value);
    const r = M.sipGrowth({ monthly: a, years: y, rate });
    set("mini-amount-out", M.inr(a));
    set("mini-years-out", y + (y === 1 ? " year" : " years"));
    set("mini-result", M.inr(r.value));
    set("mini-invested", M.inr(r.invested));
    set("mini-gain", M.inr(r.value - r.invested));
    set("mini-note", `Assumes ${rate}% a year. This is an estimate; returns are not guaranteed.`);
    document.getElementById("mini-donut").style.setProperty("--invested", `${(100 * r.invested / r.value).toFixed(1)}%`);
    fill(amount);
    fill(years);
  }
  form.addEventListener("input", update);
  update();
})();
