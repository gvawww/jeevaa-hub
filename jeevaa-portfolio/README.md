# Jeevaa Narayanan — Portfolio

A single-page portfolio site built with plain HTML, CSS and JavaScript — no build step, no dependencies. Ready for GitHub Pages.

## Files

```
index.html          → all content and structure
styles.css          → design system + animations
script.js           → nav, scroll reveals, counters, live tracker HUD
scene.js            → the 3D highway/truck/radar scene (Three.js)
vendor/three.min.js → Three.js library, bundled locally (no CDN dependency)
resume.pdf          → replace this with your real résumé PDF
```

**Important:** the `vendor` folder must be uploaded too, keeping its folder structure (`vendor/three.min.js`), or the 3D scene won't load.

## Before you publish

1. **Add your résumé.** Replace `resume.pdf` in this folder with your actual résumé, keeping the filename `resume.pdf` (or update the link in `index.html` under the Contact section if you rename it).
2. **Double-check contact details** in `index.html` (search for `jeevaanarayanan07@gmail.com`, the phone number, and the LinkedIn URL) — they're pulled from your resume, but confirm they're current.
3. **Confidentiality check:** the Experience section describes your TVS SCS work at the level of detail from your résumé (features, regions, metrics) — nothing proprietary like customer names, screenshots or internal systems is included. Skim it once more before making the repo public.

## Deploy on GitHub Pages (free hosting)

1. Create a new repository on GitHub, e.g. `jeevaa-portfolio`.
2. Upload all the files above to the repository root, **keeping `vendor/three.min.js` inside its `vendor` subfolder** — either via the GitHub web UI ("Add file → Upload files", which preserves folder structure when you drag a folder in) or with git:
   ```bash
   git init
   git add .
   git commit -m "Portfolio site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/jeevaa-portfolio.git
   git push -u origin main
   ```
3. In the repository, go to **Settings → Pages**.
4. Under "Build and deployment", set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`. Save.
5. GitHub will publish your site at:
   `https://<your-username>.github.io/jeevaa-portfolio/`
   (takes 1–2 minutes on first deploy)

## Editing later

Everything is in plain HTML/CSS — open `index.html` in any editor and edit the text directly. Section order top to bottom:

Hero → Impact metrics → Experience → Career journey → Toolkit → Credentials (education/certs/awards) → Philosophy quote → Contact

## Design notes

The visual language is a "shipment waybill" — route lines, waypoint nodes, tracking-number typography — since the content is genuinely about supply chain and TMS requirements work. Palette: paper white background, near-black ink, an indigo "route" blue, and an amber accent used sparingly for live/status markers. Headings in Space Grotesk, body in IBM Plex Sans, data/labels in IBM Plex Mono.
