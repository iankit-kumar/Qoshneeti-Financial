(function () {
  const M = window.CalcMath;
  const amount = document.getElementById("mini-amount");
  const years = document.getElementById("mini-years");
  const RATE = 12;

  function update() {
    const a = Number(amount.value);
    const y = Number(years.value);
    const r = M.sipGrowth({ monthly: a, years: y, rate: RATE });
    document.getElementById("mini-amount-out").textContent = M.inr(a);
    document.getElementById("mini-years-out").textContent = y + (y === 1 ? " year" : " years");
    document.getElementById("mini-result").textContent = M.inr(r.value);
    document.getElementById("mini-bar").style.width = (100 * r.invested / r.value).toFixed(1) + "%";
    document.getElementById("mini-note").textContent =
      `You invest ${M.inr(r.invested)}. Assumes ${RATE}% a year. This is an estimate; returns are not guaranteed.`;
  }
  amount.addEventListener("input", update);
  years.addEventListener("input", update);
  update();
})();
