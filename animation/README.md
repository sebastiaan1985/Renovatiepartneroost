# Gevelanimatie (Remotion)

Een animatie van ongeveer 10 seconden voor het gevelblok op de homepage. Een verweerde gevel wordt achtereenvolgens hersteld en gevoegd, geïmpregneerd en geïsoleerd, en de animatie eindigt met het logo en "Gevel weer jaren goed."

- `src/Gevel.tsx`: de animatie. Tijdlijn, kleuren en teksten staan bovenaan.
- `src/Root.tsx`: twee formaten, `Gevel` (1080×1350, voor mobiel) en `GevelVierkant` (1080×1080, voor desktop).

```bash
npm install
npx remotion studio src/index.ts        # live voorbeeld in de browser
npx remotion render src/index.ts GevelVierkant out/gevel-vierkant.mp4
npx remotion render src/index.ts Gevel out/gevel.mp4
```

Zet de renders daarna als webversies (webm en mp4 plus een posterafbeelding) in `../assets/video/`. Zie `gevel*.{mp4,webm,jpg}`.
Licentie: Remotion is gratis voor individuen en bedrijven tot 3 medewerkers.

## Lijmwerk in actie (timelapse)
`src/LijmFilm.tsx`, composities `LijmFilm` (16:9) en `LijmFilmStaand` (9:16). De bron is een opname van 3 minuten uit Google Drive. De versnelde versie (`public/lijmwerk/timelapse.mp4`, niet in git vanwege de grootte) maak je zo:

```bash
ffmpeg -i bron.mp4 -an -vf "setpts=PTS/5,fps=30,eq=brightness=0.035:contrast=1.06:saturation=1.08,unsharp=5:5:0.6,scale=1280:-2" -c:v libx264 -crf 18 public/lijmwerk/timelapse.mp4
```
