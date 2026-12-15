/*
  GRAND EVENTS & CATERING — SITE SETTINGS
  Before publishing, replace the blank values below.
  WhatsApp number format: country code + number, digits only.
  Example format for Pakistan: 923001234567 (do not include + or spaces).
*/
const SITE_CONFIG = {
  whatsappNumber: "923001234567", // TEST NUMBER: replace with the real business number before publishing
  businessName: "Grand Events & Catering"
};

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

document.getElementById("year").textContent = new Date().getFullYear();

const whatsappNumber = (SITE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
if (whatsappNumber) {
  const chatUrl = `https://wa.me/${whatsappNumber}`;
  const floatButton = document.getElementById("whatsappFloat");
  floatButton.href = chatUrl;
  floatButton.hidden = false;
  const contact = document.getElementById("whatsappContact");
  contact.textContent = "Fill in the form, or message us directly on WhatsApp: ";
  const link = document.createElement("a");
  link.href = chatUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `+${whatsappNumber}`;
  contact.append(link);
}

const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    const fields = [
      ["Name", data.get("name")],
      ["Phone", data.get("phone")],
      ["Event", data.get("event")],
      ["Date", data.get("date") || "Not specified"],
      ["Expected guests", data.get("guests") || "Not specified"],
      ["Services", data.get("service")],
      ["Venue / location", data.get("venue") || "Not specified"],
      ["Details", data.get("details") || "Not specified"]
    ];
    const message = `Booking enquiry for ${SITE_CONFIG.businessName}\n\n` +
      fields.map(([label, value]) => `${label}: ${value}`).join("\n");
    if (!whatsappNumber) {
      formMessage.textContent = "The enquiry form is ready. Add your WhatsApp number in script.js (SITE_CONFIG.whatsappNumber) to receive booking requests.";
      formMessage.style.color = "#9a5c22";
      return;
    }
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    formMessage.textContent = "Your booking enquiry has been prepared in WhatsApp. Please press Send there to submit it.";
    formMessage.style.color = "#4f7a57";
  });
}
