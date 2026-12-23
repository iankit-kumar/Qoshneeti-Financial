/* GitHub Pages has no server, so the enquiry is handed to WhatsApp. */
document.getElementById("enquiry").addEventListener("submit", event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value.trim();
  const text = [
    "New website enquiry",
    `Name: ${value("name")}`,
    `Mobile: ${value("mobile")}`,
    `Interested in: ${value("interest")}`,
    value("message") && `Message: ${value("message")}`
  ].filter(Boolean).join("\n");
  window.open(`https://wa.me/${window.SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
