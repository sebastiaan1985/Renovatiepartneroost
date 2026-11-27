# Renovatiepartner Oost: website (beta)

Een statische website met meerdere pagina's voor Renovatiepartner Oost (Stefan Piccoli). Er zijn geen dependencies nodig.

- **Briefing / masterprompt:** [`docs/briefing.md`](docs/briefing.md)
- **Contactgegevens, werkgebied, socials:** [`site.config.json`](site.config.json). Pas ze hier aan en ze worden overal bijgewerkt, ook in de gestructureerde data voor Google en AI.
- **Pagina's:** `src/pages/*.html`
- **Stijl:** `assets/styles.css` (kleuren staan als variabelen bovenaan)

## Bouwen

```bash
node build.mjs
```

De site komt in `public/`. Vercel bouwt hem automatisch bij elke push (zie `vercel.json`).

## Nog in te vullen
- Een echt zakelijk 06-nummer en e-mailadres in `site.config.json` (nu nog placeholders)
- `formEndpoint` (bijvoorbeeld Formspree). Zolang dat leeg is, openen de formulieren WhatsApp met het ingevulde bericht
- Foto's (vervang de `.photo.placeholder`-vlakken), projecten en reviews
- Links naar Facebook, Instagram en Google-reviews, en het KVK-nummer
