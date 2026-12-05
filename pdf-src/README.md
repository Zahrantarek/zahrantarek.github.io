# Unified portfolio PDF source

Editable source for `public/Zahran_Tarek_Portfolio.pdf`.

- `sample.html` — approved Stage 3 design templates (cover, profile, contents, Rovan Pharma opener)
- `build.py` — generates `full.html` from `sample.html`, `src/content.json`, and `assets/`
- `full.html` — generated 26-page A4 landscape document
- `assets/` — PDF images derived from the website and original portfolio evidence
- `fonts/` — Space Grotesk and IBM Plex Mono (licenses included)

Rebuild:

```sh
python3 pdf-src/build.py
python3 -m weasyprint pdf-src/full.html public/Zahran_Tarek_Portfolio.pdf
npm run build
rm -rf docs && cp -r dist docs
```
