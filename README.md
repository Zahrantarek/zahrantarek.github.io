# Zahran Tarek, portfolio site

A static site (Vite, React, TanStack Router, Tailwind). No backend, no database. It is built for GitHub Pages at the root of `https://zahrantarek.github.io`.

All visible text lives in one file: **`src/content.json`**. The page files in `src/App.tsx` only hold layout.

## Edit the content

### Option 1: edit in the browser (easiest)

1. Open the site with `?edit=1` on the end, for example `https://zahrantarek.github.io/?edit=1` (or `http://localhost:5173/?edit=1` when running locally).
2. Click any text and type over it. Press Enter or click away to save. Changed text is highlighted.
3. Your edits are kept in that browser only. Visitors never see edit mode and never see your edits.
4. Click **Export content.json** in the bar at the bottom. It downloads the merged file.
5. Replace `src/content.json` in the repository with the downloaded file (see "Publish" below).

Edit mode covers every visible string. Image paths, alt text, project slugs and page meta descriptions are not clickable. Change those in `src/content.json` directly.

### Option 2: edit `src/content.json`

Open it on GitHub (pencil icon) or in any text editor. The sections are:

| Section | What it holds |
| --- | --- |
| `site`, `nav`, `footer` | Brand, menu labels, footer text |
| `pages` | Browser title and description for each page |
| `profile` | Name, title, intro, education, email, phone, LinkedIn, PDF file name |
| `home`, `about`, `projectsPage`, `projectPage`, `gallery`, `skillsPage`, `contactPage`, `notFound` | Headings, buttons and paragraphs for each page |
| `tags` | Discipline names used by the gallery filter |
| `projects` | One entry per project: `slug`, `title`, `summary`, `scope`, `systems`, `cover`, `verified` |
| `drawings` | One entry per drawing: `id`, `project`, `tag`, `file`, `title`, `description`, `alt` |

Counts (projects, technical samples, work categories, "View all N projects", "N drawings", filter counts) are calculated from `projects` and `drawings`. Do not type them.

`verified` on a project controls the label over its scope text. `true` shows **My Contribution**, which is only correct where the responsibility is confirmed. `false` shows **Scope**, a neutral label, so the site never claims work he did not do.

### Reorder, add or remove a drawing

`drawings` is one list. The gallery and project pages show drawings in list order.

- **Reorder:** move an entry up or down in the list.
- **Move to another project:** change its `project` to that project's `slug`.
- **Remove:** delete the entry. Delete its image from `public/images/` too.
- **Add:** copy an entry, give it a new `id`, set `file`, `title`, `description`, `alt`, `tag` (`hvac`, `plumbing`, `fire` or `takeoff`) and `project`.

A project with no drawings shows an empty page, so also remove the project from `projects` if you remove its last drawing.

## Replace a drawing

1. Redact the new drawing first (see "Before you add a drawing" below).
2. Save it as a `.webp`, `.png` or `.jpg` with a neutral file name such as `pharma-roof-duct-plan.webp`. Do not put client, project or company names in file names.
3. Put it in `public/images/`.
4. In `src/content.json`, set the drawing's `file` to `/images/your-file-name.webp` and update `title`, `description` and `alt`.
5. Delete the old image from `public/images/` if no entry uses it.

Keep each image under 25 MB. About 2000 to 2500 px on the long side keeps notes readable in the enlarged view.

### Before you add a drawing

Remove or paint over, with solid fill (never blur): client and owner names, project names and numbers, site addresses, company logos, consultant and contractor names, stamps and signatures, and the drawn/checked initials. Keep notes, legends, dimensions, sizes and schedules. Keep your original files out of this repository.

## Run locally

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build into dist/
npm run preview    # serve the built site
```

Needs Node 20 or newer.

## Publish

The live site is served by GitHub Pages from the **`docs/` folder on branch `main`**, so `docs/` is the published site and nothing else in the repository is served.

### Rebuild and publish a change

```
npm ci
npm run build        # type-check and build into dist/
rm -rf docs && cp -r dist docs
```

Then upload to GitHub:

1. Open the repository on GitHub.
2. Click **Add file**, **Upload files**.
3. Drag in the contents of the `docs` folder (the files inside it, not the folder), then **Commit changes**. Existing files are replaced.
4. Wait a minute. The site is at `https://zahrantarek.github.io`.

Text is compiled into the JavaScript bundle, so editing `src/content.json` on GitHub alone changes nothing on the live site: rebuild and upload `docs/` again. Edit mode (`?edit=1`) is for drafting text in the browser; export the file from there and put it back into `src/content.json` before you rebuild.

### First-time setup (already done)

1. Repository name must be exactly `zahrantarek.github.io`, set to **Public**.
2. **Settings**, **Pages**: Source **Deploy from a branch**, Branch **main**, folder **/docs**.

The repository name is what puts the site at the root of the address. A project repository with another name is served under `/<repo-name>/` instead, which needs `base` changed in `vite.config.ts`.

### Keep the repository tidy

Upload the folder contents once. If a folder gets dragged in as well, GitHub stores a second copy of every file with a number in the name (`index (1).html`, `content (2).json`). Those copies are never used, but delete them so it is clear which file is real: `src/content.json`, `src/App.tsx`, `src/components/DrawingGrid.tsx`, `public/images/*`.

## Notes

- The site is a single-page app. Direct links such as `/gallery` work because the build writes a real `index.html` for every route (with its own title and description) and `404.html` as a fallback for anything else.
- `sitemap.xml` and `robots.txt` are generated at build time from `src/content.json`. The site address comes from `site.url`.
- The PDF portfolio is `public/Zahran_Tarek_Portfolio.pdf` (the original file from the old site, unchanged). Replace it with a new PDF of the same name when it changes, then rebuild.
- Wide drawings take a two-column card in the gallery and the frame follows each image's own proportions, so wide plans are readable without cropping or stretching them.
