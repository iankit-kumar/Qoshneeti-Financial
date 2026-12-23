/* One enquiry form, used in the popup and on the Home and Contact pages.
   It is emailed through EmailJS once the three keys in config.js are filled in. */
(function () {
  const S = window.SITE;
  const keys = S.emailjs;
  const ready = Boolean(keys.serviceId && keys.templateId && keys.publicKey);
  let count = 0;

  const markup = id => `
    <form class="enquiry-form">
      <h2 id="${id}-title">Send an enquiry</h2>
      <p class="hint">Share your details and our team will contact you.</p>
      <div class="field"><label for="${id}-name">Your name</label><input id="${id}-name" name="name" required maxlength="80" autocomplete="name"></div>
      <div class="field"><label for="${id}-mobile">Mobile number</label><input id="${id}-mobile" name="mobile" type="tel" required autocomplete="tel" pattern="[0-9+ \\-]{10,16}" title="Enter a valid mobile number"></div>
      <div class="field"><label for="${id}-email">Email (optional)</label><input id="${id}-email" name="email" type="email" maxlength="120" autocomplete="email"></div>
      <div class="field">
        <label for="${id}-interest">I am interested in</label>
        <select id="${id}-interest" name="interest">
          <option>Starting a SIP</option>
          <option>Retirement planning</option>
          <option>Child education or marriage</option>
          <option>Tax-saving funds</option>
          <option>Portfolio review</option>
          <option>Something else</option>
        </select>
      </div>
      <div class="field"><label for="${id}-message">Message (optional)</label><textarea id="${id}-message" name="message" rows="3" maxlength="500"></textarea></div>
      <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn" type="submit">Submit enquiry</button>
      <p class="error" role="alert"></p>
      <p class="hint">Please do not share PAN, Aadhaar or bank details.</p>
    </form>
    <div class="thanks" role="status" hidden>
      <div class="tick" aria-hidden="true">✓</div>
      <h2>Thank you so much!</h2>
      <p>Our team will get in touch with you.</p>
      <button type="button" class="link-btn again">Send another enquiry</button>
    </div>`;

  async function send(data) {
    if (!ready) {
      console.warn("Enquiry not delivered: add the EmailJS keys in js/config.js");
      return;
    }
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: keys.serviceId,
        template_id: keys.templateId,
        user_id: keys.publicKey,
        template_params: data
      })
    });
    if (!response.ok) throw new Error(`EmailJS ${response.status}`);
  }

  function mount(box) {
    box.innerHTML = markup(`enq${++count}`);
    const form = box.querySelector("form");
    const thanks = box.querySelector(".thanks");
    const button = form.querySelector("button[type=submit]");
    const error = form.querySelector(".error");

    form.addEventListener("submit", async event => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const bot = data.website; // hidden field that people never fill in
      delete data.website;
      data.page = document.title;
      button.disabled = true;
      button.textContent = "Sending…";
      error.textContent = "";
      try {
        if (!bot) await send(data);
        form.reset();
        form.hidden = true;
        thanks.hidden = false;
      } catch (e) {
        error.textContent = `Sorry, your enquiry could not be sent. Please try again or call ${S.phone}.`;
      }
      button.disabled = false;
      button.textContent = "Submit enquiry";
    });
    thanks.querySelector(".again").addEventListener("click", () => {
      thanks.hidden = true;
      form.hidden = false;
    });
  }

  document.querySelectorAll("[data-enquiry]").forEach(mount);

  // "Talk to us" and similar links open the form in a popup
  const dialog = document.createElement("dialog");
  if (!dialog.showModal) return; // very old browsers follow the link to the Contact page
  dialog.className = "popup";
  dialog.setAttribute("aria-label", "Send an enquiry");
  dialog.innerHTML = `<button type="button" class="close" aria-label="Close">×</button><div></div>`;
  document.body.append(dialog);
  const body = dialog.lastElementChild;
  mount(body);

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href$="#enquiry"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const thanks = body.querySelector(".thanks");
    thanks.hidden = true;
    body.querySelector("form").hidden = false;
    dialog.showModal();
  });
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
})();
