document.documentElement.classList.add("js");

// Mobiel menu
const toggle = document.querySelector(".menu-toggle");
const mnav = document.getElementById("mobile-nav");
if (toggle && mnav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    mnav.hidden = open;
  });
}

// Scroll-reveal
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" })
  : null;
document.querySelectorAll(".rv").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

// Formulieren: verstuur naar formEndpoint (bijv. Formspree) of val terug op WhatsApp met ingevulde tekst.
document.querySelectorAll("form[data-form]").forEach((form) => {
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const status = form.querySelector(".form-status");
    const cfg = window.SITE || {};
    if (cfg.formEndpoint) {
      try {
        const res = await fetch(cfg.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset();
        if (status) { status.textContent = "Bedankt! Stefan neemt zo snel mogelijk contact met je op."; status.classList.add("show"); }
        return;
      } catch { /* val terug op WhatsApp */ }
    }
    const lines = [form.dataset.form === "partner" ? "Aanmelding vakpartner" : "Nieuwe aanvraag via de website"];
    for (const [k, v] of data.entries()) if (v && typeof v === "string") lines.push(`${k}: ${v}`);
    window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    if (status) { status.textContent = "WhatsApp is geopend met je bericht. Voeg gerust foto's toe en druk op verzenden."; status.classList.add("show"); }
  });
});
