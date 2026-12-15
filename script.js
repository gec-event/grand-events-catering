/*
  GRAND EVENTS & CATERING — SITE SETTINGS
  Before publishing, replace the blank values below.
  WhatsApp number format: country code + number, digits only.
  Example format for Pakistan: 923001234567 (do not include + or spaces).
*/
const SITE_CONFIG = {
  whatsappNumber: "923300730333",
  businessName: "Grand Events & Catering"
};

// Motion styles only apply once this runs, so the page stays fully visible if the script fails.
document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
};
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuToggle.focus(); } });
}

// Analytics: count taps on any direct WhatsApp link as a lead (the link itself carries no visitor data).
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href*="wa.me/"]');
  if (link && window.gtag) gtag("event", "generate_lead", { method: link.id === "whatsappFloat" ? "whatsapp_button" : "whatsapp_link" });
});

// Header: solid once the hero scrolls away.
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Hero entrance: wait briefly for fonts so the headline doesn't reflow mid-animation.
const hero = document.querySelector(".hero");
// Two frames so the closed state paints first; the photo needs no fonts, so it opens at once.
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-open")));
const startHero = () => requestAnimationFrame(() => hero.classList.add("is-ready"));
Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 600))]).then(startHero);

// Scroll reveals, once each.
const revealEls = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add("is-in"));
}

// Highlight the nav link for the section in view.
const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]:not(.nav-cta)')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });
// Sections without a nav link clear the highlight when they reach the middle of the screen.
document.querySelectorAll(".process-section, #faq, #booking").forEach(s => { if (!s.id) s.id = "how-it-works"; spy.observe(s); });

document.getElementById("year").textContent = new Date().getFullYear();

const whatsappNumber = (SITE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
if (whatsappNumber) {
  const chatUrl = `https://wa.me/${whatsappNumber}`;
  const floatButton = document.getElementById("whatsappFloat");
  floatButton.href = chatUrl;
  floatButton.target = "_blank";
  floatButton.rel = "noopener noreferrer";
  const contact = document.getElementById("whatsappContact");
  contact.textContent = "Fill in the form, or message us directly on WhatsApp: ";
  const link = document.createElement("a");
  link.href = chatUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `+${whatsappNumber}`;
  contact.append(link);
}

// Menu tabs (both panels stay visible if this script never runs).
const tabs = [...document.querySelectorAll(".menu-tab")];
const selectTab = (tab, focus) => {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step) selectTab(tabs[(i + step + tabs.length) % tabs.length], true);
  });
});
if (tabs.length) selectTab(tabs[0]);

// "Ask about this menu" fills the booking form and takes the visitor there.
document.querySelectorAll(".menu-pick").forEach(btn => btn.addEventListener("click", () => {
  const form = document.getElementById("bookingForm");
  const line = `I'm interested in ${btn.dataset.menu}.`;
  if (!form.details.value.includes(line)) form.details.value = form.details.value ? `${line}\n${form.details.value}` : line;
  if (!form.service.value) form.service.value = "Food & catering";
  document.getElementById("booking").scrollIntoView();
  form.name.focus({ preventScroll: true });
}));

const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    // Every field is optional: only what the visitor filled in goes into the message.
    const fields = [
      ["Name", data.get("name")],
      ["Event", data.get("event")],
      ["Date", data.get("date")],
      ["Expected guests", data.get("guests")],
      ["Services", data.get("service")],
      ["Venue / location", data.get("venue")],
      ["Details", data.get("details")]
    ].filter(([, value]) => value && value.trim());
    const message = `Booking enquiry for ${SITE_CONFIG.businessName}` +
      (fields.length ? "\n\n" + fields.map(([label, value]) => `${label}: ${value.trim()}`).join("\n") : "");
    if (!whatsappNumber) {
      formMessage.textContent = "The enquiry form is ready. Add your WhatsApp number in script.js (SITE_CONFIG.whatsappNumber) to receive booking requests.";
      formMessage.style.color = "#9a5c22";
      return;
    }
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    if (window.gtag) gtag("event", "generate_lead", { method: "whatsapp_form" });
    window.open(url, "_blank", "noopener,noreferrer");
    formMessage.textContent = "Your booking enquiry has been prepared in WhatsApp. Please press Send there to submit it.";
    formMessage.style.color = "#4f7a57";
  });
}
