# Unified portfolio PDF source

Editable source for `public/Zahran_Tarek_Portfolio.pdf`, matching the
redesigned website (deep navy/off-white/BIM blue, Sora headings, Inter body,
IBM Plex Mono labels; all pages off-white).

- `build_unified.py` — generates `unified.html` from `src/content.json` and
  `assets/`; wording (Scope of Work, Responsibilities, Software Used) comes
  verbatim from the website content.
- `unified.html` — generated 24-page A4 landscape document. The two
  Multi-Unit Residential projects are confidential: text only with the NDA
  note, no drawings embedded. Title throughout: Mechanical BIM/VDC Engineer.
- `assets/` — PDF images derived from the website and original portfolio
  evidence (binary; kept locally, not in the text snapshot).
- `fonts/` — Sora, Inter and IBM Plex Mono woff2 (binary; kept locally).
- `build.py`, `sample.html`, `full.html` — superseded earlier PDF build.

Rebuild:

```sh
python3 pdf-src/build_unified.py
~/workspace/tools/pdf-venv/bin/weasyprint pdf-src/unified.html public/Zahran_Tarek_Portfolio.pdf
npm run build && rm -rf docs && cp -r dist docs
```

Publish only after Zahran approves the preview, including both
`docs/assets/index-*.js` and `index-*.css` in the publish set.
