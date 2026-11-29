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

// Stappen-animatie: icoontjes + bolletje dat over de lijn reist (voor de scroll-reveal ingevoegd)
const STEP_PHOTOS = ["stap-1.jpg", "stap-2.jpg", "stap-3.jpg", "stap-4-lijmwerk.jpg"];
const STEP_ICONS = [
  '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1.3" fill="currentColor"/><circle cx="12.5" cy="10.5" r="1.3" fill="currentColor"/><circle cx="16" cy="10.5" r="1.3" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 11h7M9 15h7M9 7h4" stroke="currentColor" stroke-width="2.2"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M4 12.5 9.5 18 20 6.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
];
document.querySelectorAll("ol.steps").forEach((ol) => {
  ol.classList.add("steps-anim");
  [...ol.children].forEach((li, i) => {
    li.style.setProperty("--i", i);
    li.insertAdjacentHTML("afterbegin", `<figure class="step-photo" aria-hidden="true"><img src="assets/img/${STEP_PHOTOS[Math.min(i, 3)]}" width="640" height="480" alt="" loading="lazy" decoding="async"></figure><span class="step-ico" aria-hidden="true">${STEP_ICONS[i] || STEP_ICONS[3]}</span><span class="step-dot" aria-hidden="true"></span>`);
  });
});

// Scroll-reveal
const io = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" })
  : null;
document.querySelectorAll(".rv").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

// Formulieren: versturen als e-mail via FormSubmit (formEndpoint), met WhatsApp als reserve.
document.querySelectorAll("form[data-form]").forEach((form) => {
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get("_honey")) return; // spam-bot
    const status = form.querySelector(".form-status");
    const btn = form.querySelector('button[type="submit"]');
    const cfg = { whatsapp: document.body.dataset.whatsapp, formEndpoint: document.body.dataset.formEndpoint };
    const subject = form.dataset.form === "partner" ? "Aanmelding vakpartner via de website" : "Nieuwe aanvraag via de website";
    const show = (msg, ok = true) => { if (status) { status.textContent = msg; status.classList.toggle("is-error", !ok); status.classList.add("show"); } };
    if (cfg.formEndpoint) {
      data.append("_subject", subject);
      data.append("_template", "table");
      data.append("_captcha", "false");
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = "Bezig met versturen…"; }
      try {
        const res = await fetch(cfg.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === "false" || json.success === false) throw new Error(json.message || "versturen mislukt");
        form.reset();
        show("Bedankt! Je bericht is verstuurd. We nemen zo snel mogelijk contact met je op. Foto's sturen? Dat kan via WhatsApp.");
        return;
      } catch (e) {
        show("Het versturen lukte niet. We openen WhatsApp met je bericht, zodat het toch aankomt.", false);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
      }
    }
    const lines = [subject];
    for (const [k, v] of new FormData(form).entries()) if (v && typeof v === "string" && !k.startsWith("_")) lines.push(`${k}: ${v}`);
    window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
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

// Fotogalerij met lightbox (projecten)
const lb = document.querySelector(".lightbox");
const items = [...document.querySelectorAll(".gal-item")];
if (lb && items.length && lb.showModal) {
  const img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
  let cur = 0;
  const show = (i) => { cur = (i + items.length) % items.length; img.src = items[cur].href; img.alt = items[cur].querySelector("img").alt; cap.textContent = `${cur + 1} / ${items.length} · ${items[cur].dataset.caption}`; };
  items.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); show(i); lb.showModal(); }));
  lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
  lb.querySelector(".lb-prev").addEventListener("click", () => show(cur - 1));
  lb.querySelector(".lb-next").addEventListener("click", () => show(cur + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "FIGURE") lb.close(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
}

// Contact: zakelijke ingang vooraf selecteren via ?type=zakelijk
if (new URLSearchParams(location.search).get("type") === "zakelijk") {
  const r = document.querySelectorAll('[name="Klanttype"]')[1]; if (r) r.checked = true;
}
