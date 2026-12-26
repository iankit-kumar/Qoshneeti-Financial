/* Shared header, footer, icons and placeholder filling for every page. */
(function () {
  const S = window.SITE;
  const pages = [
    ["index.html", "Home"],
    ["about.html", "About"],
    ["services.html", "Services"],
    ["calculators.html", "Calculators"],
    ["contact.html", "Contact"]
  ];
  const tools = [
    ["retirement", "Retirement planner"],
    ["education", "Child education"],
    ["sip-growth", "SIP calculator"],
    ["swp", "SWP calculator"],
    ["emi", "Loan EMI"]
  ];
  const current = document.body.dataset.page;

  // 24x24 outline icons
  const ICONS = {
    phone: '<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3 4 6v5c0 5 3.400 8.500 8 10 4.600-1.500 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',
    chart: '<path d="M4 19h16"/><path d="m5 15 4-4 3 3 7-7"/><path d="M15 7h4v4"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="m7 21-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/>',
    heart: '<path d="M12 20S4 15 4 9.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15 12 20 12 20z"/>',
    home: '<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.500" cy="6.500" r=".500"/>',
    Facebook: '<path d="M14 21v-8h3l.500-4H14V7c0-1.200.500-2 2-2h2V2.200A22 22 0 0 0 15 2c-3 0-4.500 1.800-4.500 4.700V9h-3v4h3v8"/>',
    LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.010M12 17v-7M12 13c0-4 5-4 5 0v4"/>',
    YouTube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
    X: '<path d="M4 4l16 16M20 4 4 20"/>'
  };
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  const tel = `tel:${S.phone.replace(/\s/g, "")}`;

  const brand = `
    <a class="brand" href="index.html">
      <img src="assets/logo-mark.png?v=7" alt="" width="84" height="52">
      <span><strong>${S.shortName}</strong><small>Financial Services Pvt Ltd</small></span>
    </a>`;

  const header = document.getElementById("site-header");
  header.innerHTML = `
    <a class="skip" href="#main">Skip to content</a>
    <div class="topbar"><div class="wrap">
      <span class="top-item">${icon("shield")}${S.arn} · ${S.tagline}</span>
      <span class="top-contact">
        <a class="top-item" href="${tel}">${icon("phone")}${S.phone}</a>
        <a class="top-item" href="mailto:${S.email}">${icon("mail")}${S.email}</a>
      </span>
    </div></div>
    <div class="navbar">
      <div class="wrap nav">
        ${brand}
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span></span><span></span><span></span></button>
        <nav id="menu" aria-label="Main">
          <div class="links">
            ${pages.map(([href, label]) =>
              `<a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
          </div>
          <a class="btn btn-small" href="contact.html#enquiry">Talk to us <span aria-hidden="true">→</span></a>
        </nav>
      </div>
    </div>`;

  const btn = header.querySelector(".menu-btn");
  const menu = header.querySelector("#menu");
  const setMenu = open => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  const navbar = header.querySelector(".navbar");
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const social = Object.entries(S.social).map(([name, url]) => url
    ? `<a href="${url}" target="_blank" rel="noopener" aria-label="${name}" title="${name}">${icon(name)}</a>`
    : `<span role="img" aria-label="${name} (coming soon)" title="${name} (coming soon)">${icon(name)}</span>`).join("");

  document.getElementById("site-footer").innerHTML = `
    <div class="wrap footer-grid">
      <div class="footer-about">
        ${brand}
        <p>Goal-based mutual fund investing, explained in plain words.</p>
        <p class="reg">${icon("shield")}<span><strong>${S.arn}</strong><br>${S.tagline}</span></p>
        <div class="social">${social}</div>
      </div>
      <div>
        <h4>Company</h4>
        ${pages.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
      </div>
      <div>
        <h4>Calculators</h4>
        ${tools.map(([id, label]) => `<a href="calculators.html#${id}">${label}</a>`).join("")}
      </div>
      <div class="footer-contact">
        <h4>Get in touch</h4>
        <p>${icon("pin")}<span>${S.address}</span></p>
        <a href="${tel}">${icon("phone")}<span>${S.phone}</span></a>
        <a href="mailto:${S.email}">${icon("mail")}<span>${S.email}</span></a>
        <p>${icon("clock")}<span>${S.hours}</span></p>
      </div>
    </div>
    <div class="wrap">
      <p class="risk">Mutual Fund investments are subject to market risks, read all scheme related documents carefully.</p>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${S.name}. All rights reserved.</span>
        <a href="disclaimer.html">Disclaimer &amp; Privacy</a>
      </div>
    </div>`;

  // <span data-site="phone"></span> anywhere in a page gets the value from config.js
  document.querySelectorAll("[data-site]").forEach(el => { el.textContent = S[el.dataset.site]; });
  // <div data-icon="chart"></div> gets an icon
  document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  // Floating WhatsApp and Call buttons, with a small reminder that comes back now and then
  const help = document.createElement("div");
  help.className = "fab";
  help.innerHTML = `
    <div class="fab-tip">
      <a href="${tel}"><strong>Get in touch</strong><span>Tap to call us</span></a>
      <button type="button" aria-label="Close this message">×</button>
    </div>
    <a class="fab-btn fab-call" href="${tel}" aria-label="Call us">${icon("phone")}<span>Call us</span></a>
    <a class="fab-btn fab-wa" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon("chat")}<span>WhatsApp</span></a>`;
  document.body.appendChild(help);

  const tip = help.querySelector(".fab-tip");
  let dismissed = false;
  try { dismissed = sessionStorage.getItem("tipClosed") === "1"; } catch (e) { /* storage blocked */ }
  const popTip = () => {
    if (dismissed) return;
    tip.classList.add("show");
    setTimeout(() => {
      // stay open while the visitor is on it
      if (!tip.matches(":hover, :focus-within")) tip.classList.remove("show");
      setTimeout(popTip, 20000);
    }, 7000);
  };
  setTimeout(popTip, 5000);
  tip.querySelector("button").addEventListener("click", () => {
    dismissed = true;
    tip.classList.remove("show");
    try { sessionStorage.setItem("tipClosed", "1"); } catch (e) { /* storage blocked */ }
  });

  // Sections fade up as they scroll into view
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const seen = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      seen.unobserve(entry.target);
    }), { threshold: 0.12 });
    document.querySelectorAll("main .section .card, main .section h2, main .sip-panel").forEach(el => {
      if (el.closest("#calc-form, #enquiry")) return;
      el.classList.add("reveal");
      el.style.setProperty("--delay", `${[...el.parentElement.children].indexOf(el) % 4 * 90}ms`);
      seen.observe(el);
    });
  }
})();
