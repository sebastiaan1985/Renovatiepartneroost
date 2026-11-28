// Eenvoudige statische site-generator zonder dependencies.
// Gebruik: node build.mjs  → schrijft de site naar ./public
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync } from "node:fs";
import { join } from "node:path";

const cfg = JSON.parse(readFileSync("site.config.json", "utf8"));
import { createHash } from "node:crypto";
const ASSET_V = createHash("sha1").update(readFileSync("assets/styles.css")).update(readFileSync("assets/main.js")).digest("hex").slice(0, 8);
const OUT = "public";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync("assets", join(OUT, "assets"), { recursive: true });

const nav = [
  ["Diensten", "diensten.html", [
    ["Klussen & onderhoud", "klussen-onderhoud.html"],
    ["Renovatie & verbetering", "renovatie.html"],
    ["Gevelrenovatie", "gevelrenovatie.html"],
    ["Levensloopbestendig wonen", "levensloopbestendig-wonen.html"],
    ["Isolatie & verduurzaming", "isolatie-verduurzaming.html"],
    ["Advies & projectbegeleiding", "advies-projectbegeleiding.html"],
  ]],
  ["Werkwijze", "werkwijze.html"],
  ["Projecten", "projecten.html"],
  ["Kennisbank", "kennisbank.html"],
  ["Over ons", "over-ons.html"],
];

// Gevel van blokjes in metselverband voor de hero (wordt bij laden "gelijmd").
const wall = (() => {
  const rows = [["f", "f", "f"], ["h", "f", "f", "h"]];
  let d = 0.3, out = "";
  for (let r = 0; r < 7; r++) for (const c of rows[r % 2]) { out += `<span class="${c}" style="animation-delay:${d.toFixed(2)}s"></span>`; d += 0.055; }
  return `<div class="wall" aria-hidden="true">${out}</div>`;
})();

// Vervang {{sleutel}} door waarden uit de config.
const fill = (s) =>
  s.replace(/\{\{wall\}\}/g, wall).replace(/\{\{(\w+)\}\}/g, (_, k) => (k in cfg ? String(cfg[k]) : `{{${k}}}`))
   .replace(/\{\{areasList\}\}/g, cfg.areas.map((a) => `<li>${a}</li>`).join(""));

function parse(file) {
  const raw = readFileSync(join("src/pages", file), "utf8");
  const m = raw.match(/^<!--([\s\S]*?)-->\s*/);
  const meta = {};
  if (m) for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: raw.slice(m ? m[0].length : 0) };
}

const localBusiness = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": cfg.url + "/#bedrijf",
  name: cfg.name,
  slogan: cfg.tagline,
  description: "Klussen, onderhoud, gevelrenovatie, isolatie en renovatie voor particulieren, verhuurders en vastgoedbeheerders in Twente en Overijssel. Eén vertrouwd aanspreekpunt dat zelf uitvoert of het regelt via een netwerk van vakmensen.",
  url: cfg.url,
  logo: cfg.url + "/assets/logo.jpg",
  image: cfg.url + "/assets/og-image.jpg",
  telephone: cfg.phoneE164,
  email: cfg.email,
  vatID: undefined,
  identifier: cfg.kvk ? { "@type": "PropertyValue", propertyID: "KVK", value: cfg.kvk } : undefined,
  founder: { "@type": "Person", name: cfg.contactPerson, jobTitle: "Eigenaar" },
  address: { "@type": "PostalAddress", streetAddress: cfg.street, postalCode: cfg.postalCode, addressLocality: cfg.city, addressRegion: "Overijssel", addressCountry: "NL" },
  areaServed: cfg.areas.map((a) => ({ "@type": "City", name: a })),
  knowsAbout: ["Gevelrenovatie", "Gevelreparatie", "Voegwerk", "Lijmwerk metselwerk", "Impregneren", "Isolatie", "Verduurzaming", "Overkappingen", "Timmerwerk", "Renovatie", "Levensloopbestendig wonen"],
  sameAs: [cfg.facebook, cfg.instagram, cfg.googleReviews].filter(Boolean),
};

const WA_ICON = `<svg class="wa-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.9 1 3.9.8a3.3 3.3 0 0 0 2.2-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4Z"/></svg>`;

function header(current) {
  const items = nav.map(([label, href, sub]) => {
    const active = current === href || (sub && sub.some(([, h]) => h === current));
    if (!sub) return `<li><a href="${href}"${active ? ' aria-current="page"' : ""}>${label}</a></li>`;
    return `<li class="has-sub"><a href="${href}"${active ? ' aria-current="page"' : ""}>${label}</a>
      <ul class="sub">${sub.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></li>`;
  }).join("");
  return `
<a class="skip" href="#main">Naar inhoud</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="index.html" aria-label="${cfg.name} – home">
      <img class="logo-mark" src="assets/logo-icon.png" width="52" height="52" alt="">
      <span class="logo-text"><b>Renovatiepartner</b><i>Oost</i></span>
    </a>
    <nav class="main-nav" aria-label="Hoofdmenu">
      <ul>${items}</ul>
    </nav>
    <div class="header-cta">
      <a class="btn btn-ghost" href="tel:${cfg.phoneE164}">Bel ${cfg.phoneDisplay}</a>
      <a class="btn btn-wa" href="https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent("Hallo, ik heb een vraag over een klus:")}">${WA_ICON} WhatsApp ons</a>
    </div>
    <button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span><span class="sr">Menu</span></button>
  </div>
  <nav id="mobile-nav" class="mobile-nav" aria-label="Mobiel menu" hidden>
    <ul>${nav.flatMap(([l, h, sub]) => [[l, h], ...(sub || []).map(([sl, sh]) => ["— " + sl, sh])]).map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join("")}
      <li><a href="verhuurders-beheerders.html">Verhuurders &amp; beheerders</a></li>
      <li><a href="werkgebied.html">Werkgebied</a></li>
      <li><a href="partner-worden.html">Vakpartner worden</a></li>
      <li><a href="contact.html">Contact</a></li></ul>
  </nav>
</header>`;
}

function footer() {
  // Social-iconen: worden links zodra de URL in site.config.json staat, tot die tijd alleen icoon.
  const ICONS = {
    Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z"/></svg>',
    Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/></svg>',
  };
  const social = [["Facebook", cfg.facebook], ["Instagram", cfg.instagram]].map(([l, u]) => u
    ? `<a class="social-btn" href="${u}" rel="noopener" aria-label="${cfg.name} op ${l}">${ICONS[l]}</a>`
    : `<span class="social-btn is-soon" role="img" aria-label="${l} (binnenkort)" title="${l}: binnenkort">${ICONS[l]}</span>`).join("");
  return `
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="footer-logo" href="index.html" aria-label="${cfg.name} – home"><img src="assets/logo-icon.png" width="64" height="64" alt="" loading="lazy"><span class="footer-brand">Renovatiepartner <span>Oost</span></span></a>
      <p>${cfg.tagline}<br>${cfg.subline}</p>
      <p class="stamp-inline">Afspraak is afspraak.</p>
    </div>
    <div>
      <h2>Diensten</h2>
      <ul>${nav[0][2].map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul>
    </div>
    <div>
      <h2>Meer</h2>
      <ul><li><a href="verhuurders-beheerders.html">Verhuurders &amp; beheerders</a></li>
      <li><a href="werkwijze.html">Werkwijze &amp; kwaliteitsbelofte</a></li>
      <li><a href="kennisbank.html">Kennisbank</a></li>
      <li><a href="werkgebied.html">Werkgebied</a></li>
      <li><a href="partner-worden.html">Vakpartner worden</a></li>
      <li><a href="contact.html">Contact</a></li></ul>
    </div>
    <div>
      <h2>Contact</h2>
      <ul class="contact-list">
        <li><a href="tel:${cfg.phoneE164}">${cfg.phoneDisplay}</a></li>
        <li><a href="https://wa.me/${cfg.whatsapp}">WhatsApp</a></li>
        <li><a href="mailto:${cfg.email}">${cfg.email}</a></li>
        <li>${cfg.street}<br>${cfg.postalCode} ${cfg.city}</li>
        <li>Werkgebied: ${cfg.region}</li>
      </ul>
      <div class="social-row">${social}</div>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span><a href="privacy.html">Privacyverklaring</a> · <a href="ai-verklaring.html">AI-verklaring</a> · © ${new Date().getFullYear()} ${cfg.name}${cfg.kvk ? ` · KVK ${cfg.kvk}` : ""}${cfg.vestigingsnummer ? ` · Vestigingsnr. ${cfg.vestigingsnummer}` : ""}</span>
    <span>Gevelrenovatie, isolatie en renovatie in ${cfg.areas.slice(0, 6).join(", ")} en omgeving</span>
  </div>
  <div class="wrap made-by">
    <a href="https://elev8-solutions.vercel.app" rel="noopener" target="_blank">
      <span>Made by</span>
      <img src="assets/img/elev8-mark.png" width="28" height="28" alt="" loading="lazy">
      <strong>Elev8 Solutions</strong>
      <span>2026</span>
    </a>
  </div>
</footer>
<div class="mobile-bar" role="navigation" aria-label="Snel contact">
  <a href="tel:${cfg.phoneE164}">Bellen</a>
  <a class="wa" href="https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent("Hallo, ik heb een vraag over een klus:")}">${WA_ICON} WhatsApp</a>
</div>
<a class="wa-float" href="https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent("Hallo, ik heb een vraag over een klus:")}" aria-label="Stuur ons een WhatsApp-bericht">${WA_ICON}<span>WhatsApp ons</span></a>`;
}

// Gewone pagina's + lokale landingspagina's per plaats (src/templates/plaats.html)
const pages = readdirSync("src/pages").filter((f) => f.endsWith(".html"))
  .map((file) => ({ file, ...parse(file) }));
const slug = (p) => p.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const tpl = readFileSync("src/templates/plaats.html", "utf8");
const tm = tpl.match(/^<!--([\s\S]*?)-->\s*/);
for (const plaats of cfg.localPages) {
  const sub = (x) => x.replaceAll("[plaats]", plaats).replaceAll("[andere]",
    cfg.localPages.filter((o) => o !== plaats).map((o) => `<li><a href="gevelrenovatie-${slug(o)}.html">${o}</a></li>`).join(""));
  const meta = {};
  for (const line of sub(tm[1]).split("\n")) { const i = line.indexOf(":"); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  pages.push({ file: `gevelrenovatie-${slug(plaats)}.html`, meta, body: sub(tpl.slice(tm[0].length)) });
}
const sitemap = [];
for (const { file, meta, body } of pages) {
  const title = meta.title ? (meta.title.length + cfg.name.length + 3 <= 65 ? `${meta.title} | ${cfg.name}` : meta.title) : `${cfg.name} – ${cfg.tagline}`;
  const canonical = `${cfg.url}/${file === "index.html" ? "" : file}`;
  sitemap.push(canonical);
  const ld = [localBusiness];
  if (meta.service) ld.push({
    "@context": "https://schema.org", "@type": "Service", name: meta.service, serviceType: meta.service,
    provider: { "@id": cfg.url + "/#bedrijf" }, areaServed: meta.area || cfg.region, description: meta.description,
  });
  // FAQ's: elk <details class="faq"> met <summary> + antwoord wordt FAQPage-data
  const faqs = [...body.matchAll(/<details class="faq"[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([, q, a]) => ({ "@type": "Question", name: q.replace(/<[^>]+>/g, "").trim(),
      acceptedAnswer: { "@type": "Answer", text: fill(a).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() } }));
  if (faqs.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs });

  const html = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${fill(meta.description || "")}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${fill(meta.description || "")}">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:image" content="${cfg.url}/assets/og-image.jpg">
<meta name="theme-color" content="#15271e">
<link rel="icon" href="assets/favicon.ico" sizes="any">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="assets/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800;900&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/styles.css?v=${ASSET_V}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="page-${file.replace(".html", "")}" data-whatsapp="${cfg.whatsapp}" data-form-endpoint="${cfg.formEndpoint}">
${header(file)}
<main id="main">
${fill(meta.hero ? body.replace('<section class="page-hero bricks-bg grain">',
  `<section class="page-hero hero-photo"><img class="hero-bg" src="assets/img/hero-${meta.hero}.jpg" width="1280" height="720" alt="" fetchpriority="high"><div class="hero-shade" aria-hidden="true"></div>`) : body)}
</main>
${footer()}
<script src="assets/main.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
  writeFileSync(join(OUT, file), html);
}

writeFileSync(join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
cpSync("assets/favicon.ico", join(OUT, "favicon.ico"));
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${cfg.url}/sitemap.xml\n`);
// llms.txt: korte, feitelijke samenvatting voor AI-zoekmachines (GEO)
writeFileSync(join(OUT, "llms.txt"), `# ${cfg.name}

> ${localBusiness.description}

- Eigenaar: ${cfg.contactPerson}
- Adres: ${cfg.street}, ${cfg.postalCode} ${cfg.city}
- KVK: ${cfg.kvk}
- Telefoon / WhatsApp: ${cfg.phoneDisplay}
- E-mail: ${cfg.email}
- Werkgebied: ${cfg.areas.join(", ")} (${cfg.region}); verder in overleg
- Doelgroepen: particuliere huiseigenaren, verhuurders, vastgoedbeheerders, bedrijven

## Diensten
- [Klussen & onderhoud](${cfg.url}/klussen-onderhoud.html)
- [Renovatie & verbetering](${cfg.url}/renovatie.html)
- [Gevelrenovatie: reparatie, voegen, lijmwerk, impregneren](${cfg.url}/gevelrenovatie.html)
- [Isolatie & verduurzaming](${cfg.url}/isolatie-verduurzaming.html)
- [Advies & projectbegeleiding](${cfg.url}/advies-projectbegeleiding.html)
- [Levensloopbestendig wonen: langer thuis wonen](${cfg.url}/levensloopbestendig-wonen.html)

## Werkwijze
- Geen prijslijst: eerst persoonlijk kijken, daarna een helder prijsvoorstel.
- Eén aanspreekpunt, ook als een vakpartner het werk uitvoert.
- Afspraak is afspraak. Eerlijk advies over wat wel en niet zinvol is.

## Gevelrenovatie per plaats
${cfg.localPages.map((p) => `- [Gevelrenovatie ${p}](${cfg.url}/gevelrenovatie-${p.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html)`).join("\n")}

## Kennisbank
- [Veelgestelde vragen over gevel, isolatie en renovatie](${cfg.url}/kennisbank.html)
`);
console.log(`Gebouwd: ${pages.length} pagina's → ${OUT}/`);
