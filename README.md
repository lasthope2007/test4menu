# TERRACE 11 — Digital Menu

**Above the City. Beyond Ordinary.**

A premium, static digital menu for a modern rooftop café. Built with HTML5, CSS3, vanilla JavaScript and Vite. All menu content lives in JSON files and can be edited by the café owner through [Pages CMS](https://pagescms.org) — every CMS change is a GitHub commit that rebuilds and redeploys the site.

- **Live site (GitHub Pages):** https://lasthope2007.github.io/test4menu/
- **Repository:** https://github.com/lasthope2007/test4menu

---

## 1. What is inside

| Part | Where |
| --- | --- |
| Page structure | `index.html` |
| Styles (mobile-first, LTR + RTL) | `src/styles.css` |
| App logic (rendering, filtering, navigation) | `src/main.js` |
| Restaurant settings | `src/content/site.json` |
| Categories | `src/content/categories.json` |
| Products (53 items, 9 categories) | `src/content/products.json` |
| Images (WebP, stored locally) | `public/images/products/`, `public/images/sections/` |
| Pages CMS configuration | `.pages.yml` |
| GitHub Pages deployment | `.github/workflows/deploy.yml` |
| Image sources & licensing | `docs/IMAGE-CREDITS.md` |

Sections on the page: hero, highlights strip, café introduction (story), menu with sticky category tabs, signature selection, rooftop experience, visit us, footer.

---

## 2. Local development

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev      # local preview at http://127.0.0.1:5173/test4menu/
npm run build    # production build into dist/
npm run preview  # preview the production build at http://127.0.0.1:4173/test4menu/
```

All commands use the base path `/test4menu/` (the GitHub Pages project path), so local behaviour matches production.

---

## 3. Editing content with Pages CMS

Pages CMS is a free, open-source content editor that works directly on GitHub files.

### One-time setup (repository owner)

1. Go to <https://app.pagescms.org> and sign in with **GitHub** (`lasthope2007`).
2. Choose **Add repository / Install Pages CMS**, allow access to `lasthope2007/test4menu`.
3. Select the repository and the branch `main`. Pages CMS reads `.pages.yml` automatically and shows three sections:
   - **Restaurant Settings** → `src/content/site.json`
   - **Menu Categories** → `src/content/categories.json`
   - **Products** → `src/content/products.json`
4. Click **Save** in any entry. Pages CMS commits the change to `main`. The `Deploy to GitHub Pages` workflow runs and the website updates in about a minute.

No other authorization is needed. If you also want Pages CMS to trigger a fresh deploy for edits made by its GitHub App, the default `push` trigger on `main` already covers it.

### What the owner can manage

**Restaurant Settings** (`site.json`)
- Name, tagline, logo (image upload), short description, currency symbol
- Language code and text direction (`ltr` / `rtl` — choose `rtl` for Persian or Arabic content)
- Address, phone (display + link), Instagram URL and handle, Google Maps URL
- Opening hours (list of day / time rows)
- Hero: label, two-line headline, text, image, hours line, button labels and links
- Highlights strip, introduction (text, images, stats), all section headings and notes
- Rooftop experience: text, feature list, four images, Instagram button
- Visit labels and footer texts

**Menu Categories** (`categories.json`, list)
- Add, edit, delete and reorder categories (drag and drop in Pages CMS; `order` is also editable)
- Rename categories and taglines
- Hide a category with the **Visible** switch (its products are removed from the menu)

**Products** (`products.json`, list)
- Add, edit and delete products
- Upload a product image (stored in `public/images/products/`)
- Change price, description, badge and display order
- Assign a category by typing the category **ID** (for example `specialty-coffee`)
- Mark a product **Available today** off → it stays visible with an "Unavailable today" state
- Turn on **Featured** → the product appears in the Signature Selection section (the first four to five items look best)
- Products are sorted by `order` inside each category; edit `order` to change the sequence

### Image paths in JSON

Images are stored under `public/images/`. In JSON files, write either form:
- `products/pour-over.webp` (recommended, this is what Pages CMS stores when media input is `public/images`)
- `/images/products/pour-over.webp`

Both work. `src/main.js` normalises the path and adds the GitHub Pages base path automatically.

### Currency, language and RTL

- `currency` in `site.json` is placed before each price (`AED 6.50`). Change it to any symbol or code.
- Set `language` to `fa` and `direction` to `rtl` for Persian content. The page then switches `lang`, `dir`, fonts (Vazirmatn is bundled), spacing and mirrored layout rules. Headings and body use the Vazirmatn font automatically.
- The brand name, headings and all labels are CMS strings, so the whole menu can be translated without code changes.

---

## 4. GitHub Pages deployment

`.github/workflows/deploy.yml` deploys automatically on every push to `main` (and on manual runs):

1. `npm ci` and `npm run build` (Vite, base `/test4menu/`, output `dist/`).
2. `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`.

Workflow permissions needed: `contents: read`, `pages: write`, `id-token: write` (already set in the workflow).

### Manual activation (only once)

If GitHub Pages is not enabled yet:

1. Open **Settings → Pages** for `lasthope2007/test4menu`.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` or run **Actions → Deploy to GitHub Pages → Run workflow**.
4. The URL will be `https://lasthope2007.github.io/test4menu/`.

---

## 5. Customising the brand quickly

All brand-visible text is in `src/content/site.json`. Images can be replaced by uploading new files in `public/images/sections/` (or through Pages CMS) and pointing the matching image fields to the new files. The design tokens (ivory, charcoal, olive, stone, bronze, fonts) are CSS variables at the top of `src/styles.css`.

---

## 6. Testing checklist (manual)

- `npm run build` succeeds.
- JSON files parse (the build imports them).
- Category tabs filter the menu and update the URL hash (`#menu/<category-id>`, deep-linkable).
- Unavailable products show a muted image and "Unavailable today".
- Mobile menu opens/closes (button, Escape, link click) and locks body scroll.
- `direction: rtl` mirrors the layout and uses Persian-ready fonts.
- No horizontal overflow at 360, 390, 430, 768, 1024, 1440 px.
- Images are lazy-loaded below the fold; hero image is preloaded.

---

## 7. Credits

Photography: [Unsplash](https://unsplash.com) (free Unsplash License). Full list with source URLs: `docs/IMAGE-CREDITS.md`.

Fonts (self-hosted via npm, SIL Open Font License): Cormorant Garamond, Manrope, Vazirmatn.
