# Transcendence Human

**Understand Your Mind. Reclaim Your Life.** — ذهن خود را بشناس. زندگی‌ات را پس بگیر.

A bilingual (Persian RTL / English LTR) static educational website about the human mind, substance dependency and recovery.

> ⚠️ Educational draft. The content was drafted with AI assistance and has **not** been reviewed by a medical expert. It is not medical advice.
> ⚠️ پیش‌نویس آموزشی. محتوا با کمک هوش مصنوعی تهیه شده و متخصص پزشکی آن را بازبینی **نکرده** است.

## Features | امکانات
- Fully pre-rendered Persian and English pages with separate metadata, hreflang and sitemap
- Encyclopedia of 27 entries: live bilingual/alias search, broad and scientific filters, A–Z, detail pages
- Dependency-free 3D brain explorer (Canvas 2D perspective projection; educational, **not anatomically accurate**)
- Global search, glossary filter, interactive synapse and reward diagrams
- Private recovery self-reflection: no storage, no transmission, no score, urgent-safety paths
- Responsive layout, reduced-motion support, keyboard controls, custom 404

## اجرا و انتشار (فارسی)
1. فایل فشرده را باز کنید. پوشه‌ی پنهان `.github` را حذف نکنید.
2. در GitHub Desktop: **File ← Add local repository** و پوشه‌ی `transcendence-human` را انتخاب کنید. سپس **create a repository** را بزنید. در این پنجره گزینه‌ی README را فعال نکنید.
3. نام شاخه باید `main` باشد. تغییرات را **Commit** کنید (اگر چیزی ثبت‌نشده بود).
4. **Publish repository** را بزنید، نام را `transcendence-human` بگذارید و تیک **Keep this code private** را بردارید.
5. در وب‌سایت GitHub: **Settings ← Pages ← Build and deployment ← Source: GitHub Actions**.
6. در برگه‌ی **Actions** گردش‌کار «Deploy to GitHub Pages» را باز کنید و **Run workflow** را بزنید (اگر اجرای اول پیش از مرحله‌ی ۵ شکست خورده، طبیعی است).
7. پس از تیک سبز، سایت در `https://USERNAME.github.io/transcendence-human/` است. آن را باز و بررسی کنید.

## Deploy (English)
Publish the folder with GitHub Desktop on branch `main`, set **Settings → Pages → Source: GitHub Actions**, then run the workflow from the **Actions** tab. The workflow sets `SITE_URL` (canonical, sitemap, 404 base) automatically.

## Local preview
Requires Node.js 18+ (no packages to install). Opening the files directly (`file://`) will not work.

    node build.mjs
    python -m http.server 8000 --directory dist   # then open http://localhost:8000

## Structure
    build.mjs          generator + content validation + page templates
    data/              substances/*.json, pages, articles, glossary, references, terminology, brain, assessment
    i18n/              fa.json, en.json interface dictionaries
    assets/css/main.css
    assets/js/         app, search, encyclopedia, brain3d, animations, assessment, glossary, text
    .github/workflows/deploy.yml
    dist/              generated output (not committed)

Edit text in `data/` using `[Persian, English]` pairs. The build fails on missing translations in substance sections, unknown references, broken related IDs, duplicate IDs or mismatched dictionary keys. Update `REVIEWED` in `build.mjs` only after a real review.

## Differences from the original specification
- No Three.js, GSAP or Lucide: the 3D engine, animations and icons are small custom code.
- No `router.js`: every page is a real HTML file, so deep links work on GitHub Pages.
- Pages are generated into `dist/` instead of hand-written `pages/` folders; CSS is a single file.
- Fonts (Inter, Vazirmatn) load from Google Fonts, with system fallback. This sends a request to Google.
- No photographs; philosophy and hero visuals are original code-drawn art.

## Limitations — before presenting this as a health resource
- [ ] Expert medical review of every entry, in both languages
- [ ] Claim-level citations (references are currently page-level further reading). Several entries rely only on a general index page (for example NPS, designer drugs, gabapentinoids) and need specific sources
- [ ] Open every external link; URLs were collected through web search, not individually verified page by page
- [ ] Confirm all helpline numbers, especially Iran 09628 (seen only in third-party directories)
- [ ] Verify ambiguous terms (OD Base, Benzai, Chemical, industrial smoke mixtures, Iranian "crack")
- [ ] Entries are concise and the encyclopedia is not exhaustive
- [ ] Add publisher name and contact (placeholders on the About page)
- [ ] Add a social sharing image (`og:image`)
- [ ] Test on real iPhone/Safari, Android and Firefox; run Lighthouse and screen-reader/contrast audits
- [ ] Choose a license (none is included)

## Tested
In headless Chrome, served under a `/transcendence-human/` subpath: 84 language pages at 320, 390, 768 and 1366 px (no horizontal overflow, no console errors); 3,821 internal links, assets and anchors; language switching, search, filters, mobile menu, back-to-top, brain controls and drag, diagrams, glossary, and self-reflection paths (including no data storage or transmission). External font requests were stubbed. The GitHub Actions deployment itself has **not** been run.
