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
        if (status) { status.textContent = "Bedankt! We nemen zo snel mogelijk contact met je op."; status.classList.add("show"); }
        return;
      } catch { /* val terug op WhatsApp */ }
    }
    const lines = [form.dataset.form === "partner" ? "Aanmelding vakpartner" : "Nieuwe aanvraag via de website"];
    for (const [k, v] of data.entries()) if (v && typeof v === "string") lines.push(`${k}: ${v}`);
    window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
    if (status) { status.textContent = "WhatsApp is geopend met je bericht. Voeg gerust foto's toe en druk op verzenden."; status.classList.add("show"); }
  });
});

// Hero-video: kleine versie op mobiel, niet afspelen bij "minder beweging", pauzeknop.
const hv = document.querySelector("video.hero-bg");
if (hv) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const btn = document.querySelector(".video-toggle");
  if (!reduce) {
    const add = (src, type) => { const s = document.createElement("source"); s.src = src; s.type = type; hv.appendChild(s); };
    if (innerWidth <= 820) add(hv.dataset.srcSmall, "video/mp4");
    else { add(hv.dataset.srcWebm, "video/webm"); add(hv.dataset.src, "video/mp4"); }
    hv.load();
    hv.play().catch(() => {});
  } else if (btn) btn.hidden = true;
  if (btn) btn.addEventListener("click", () => {
    if (hv.paused) { hv.play(); btn.textContent = "❚❚"; btn.setAttribute("aria-label", "Video pauzeren"); }
    else { hv.pause(); btn.textContent = "►"; btn.setAttribute("aria-label", "Video afspelen"); }
  });
}

// Transparante header boven de videohero; wordt dicht zodra je scrolt.
if (document.querySelector(".hero-video, .hero-photo")) {
  document.body.classList.add("has-video-hero");
  const hdr = document.querySelector(".site-header");
  const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 40 || !document.getElementById("mobile-nav").hidden);
  addEventListener("scroll", onScroll, { passive: true });
  document.querySelector(".menu-toggle")?.addEventListener("click", () => setTimeout(onScroll));
  onScroll();
}

// Gevelanimatie: alleen afspelen als hij in beeld is (en niet bij "minder beweging").
document.querySelectorAll(".anim-video").forEach((v) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!v.dataset.loaded) {
        // Desktop: vierkante versie; mobiel: staande versie (4:5)
        const base = innerWidth <= 820 ? v.dataset.tall : v.dataset.wide;
        for (const [ext, type] of [["webm", "video/webm"], ["mp4", "video/mp4"]]) {
          const src = document.createElement("source"); src.src = `${base}.${ext}`; src.type = type; v.appendChild(src);
        }
        v.dataset.loaded = "1"; v.load();
      }
      v.play().catch(() => {});
    }
    else v.pause();
  }, { threshold: 0.35 }).observe(v);
});
