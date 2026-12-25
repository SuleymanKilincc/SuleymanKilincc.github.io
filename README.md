# Süleyman Kılınç - Portfolio

Personal portfolio site with a small blog. English by default, with a Turkish option in the top-right corner (the choice is remembered in the visitor's browser).

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 3
- Framer Motion
- Geist and Geist Mono via `next/font`

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

## pinpoint-ui

The /tools page uses [pinpoint-ui](https://github.com/SuleymanKilincc/pinpoint-ui) for its click-to-prompt core. Until the package is on npm, it is installed from `vendor/pinpoint-ui-<version>.tgz`, the exact file `npm pack` makes, so Netlify needs no access to another repository. To update it from a local clone:

```bash
scripts/update-pinpoint.sh ../pinpoint-ui
```

Once it is on npm, replace the `file:vendor/...` dependency with a version range and delete `vendor/` and the script.

Below the demo, /tools has an install section and a button that loads the real overlay on the page. That button loads `public/tools/pinpoint.global.js`, which `npm run pinpoint:copy` copies from the installed package before every dev run and build (it is not committed).

## Screenshot leak check

`/tools/leak-check` covers sensitive information in a screenshot without uploading it. `lib/leakCheck/` is a copy of the matchers and the reading code from the `tools` repository, where they are measured; change them there. `npm run ocr:copy` puts the OCR engine and its data in `public/ocr/` before every dev run and build (not committed).

## Structure

```
├── app/
│   ├── layout.tsx            fonts, metadata
│   ├── page.tsx              section order; fetches PerfHub figures at build time
│   ├── blog/                 blog index, post pages and rss.xml
│   ├── courses/              courses page (databases, hardware)
│   ├── tools/                developer tools page (Pin-to-Prompt) and tools/leak-check
│   ├── showcase/             showcase index and the Santiago Bernabéu seat view
│   └── globals.css
├── components/
│   ├── Navbar.tsx            navigation and EN/TR switch
│   ├── Hero.tsx
│   ├── FeaturedProjects.tsx  case studies: problem, what I built, what I measured
│   ├── About.tsx             education, Erasmus+, what I'm looking for
│   ├── Skills.tsx
│   ├── HowIUseAI.tsx
│   ├── Contact.tsx
│   ├── Blog.tsx              blog index and post renderer
│   ├── Footer.tsx
│   ├── tools/                tools index, Pin-to-Prompt, its preview and prompt panel, install section
│   ├── showcase/             showcase index, the stadium's seat picker and its maps
│   └── ui.tsx                shared links, buttons, icons
├── content/posts.ts          blog posts (EN and TR)
├── contexts/LanguageContext.tsx
├── lib/
│   ├── stadium/              the stadium viewer: model loader, renderer, ray tracer, light, weather, LED screens
│   ├── perfhubFigures.ts     reads PerfHub's README figures (with a fallback)
│   ├── cv.ts                 shows the CV buttons only when the PDF exists
│   └── pinToPrompt/          Pin-to-Prompt core: selectors, styles, prompt, tokens, templates
└── locales/                  en.json, tr.json
```

## Developer tools

`/tools` lists small tools that run entirely in the browser; the first is Visual Pin-to-Prompt. Its core (`lib/pinToPrompt/`) is plain DOM code with no React, so it can move into the pinpoint-ui package unchanged.

The preview renders markup inside a shadow root with its own Tailwind stylesheet, built from `tailwind.sandbox.config.js` into `public/tools/sandbox.css` by `npm run sandbox:css` (it runs before `dev` and `build`). Pasted code is only known in the browser, so that config lists common utilities ahead of time; arbitrary values like `w-[37px]` are not included. To add a template, add its markup to `lib/pinToPrompt/templates.ts` and its name under `tools.pin.templates` in both locale files.

## Adding the CV

Put the PDF at `public/cv/Suleyman-Kilinc-CV.pdf` and rebuild: "Download CV" buttons appear in the hero and contact sections. An optional Turkish version at `public/cv/Suleyman-Kilinc-CV-TR.pdf` is offered to visitors who switch to Turkish. Without any file, the buttons stay hidden.

## Writing a blog post

Posts live in `content/posts.ts`, each with an English and a Turkish version made of simple blocks (`p`, `h2`, `ul`, `quote`). Add an entry to the `posts` array and rebuild; the post gets its own page at `/blog/<slug>` and appears on `/blog`. Newest first means adding it at the top of the array.

## Visitor statistics

Cloudflare Web Analytics counts page views per URL without cookies, so no consent banner is needed. The site token is in `app/layout.tsx` (it is public; every page ships it) and can be overridden with `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`. The script is only added to production builds (Netlify `CONTEXT=production`, or the `main` branch on Cloudflare), so local runs and previews don't count. The numbers are in the Cloudflare dashboard under Analytics & Logs → Web Analytics.

## Adding the third project

`components/FeaturedProjects.tsx` renders one `<CaseStudy>` per project. Copy the Halcyon block, give it a new `id`, and add its texts under `featured` in both locale files.

## Editing content

- All text lives in `locales/en.json` and `locales/tr.json`; both files must keep the same keys.
- Links (email, LinkedIn, GitHub, project URLs) are in `components/ui.tsx`.
- The PerfHub screenshot is loaded from the perfhub-ai repository (`screenshots/results.png`).
- PerfHub's game count, benchmark count and error figures come from the `<!--v:...-->` markers in the perfhub-ai README, refreshed daily. If the fetch fails, the fallback values in `lib/perfhubFigures.ts` are used.

## Hosting

The site is built to plain files (`output: 'export'`, folder `out/`) and served as a static site, with no server code. `wrangler.jsonc` tells Cloudflare where the files are, `public/_headers` holds the security headers and the content policy, and `scripts/flatten-segments.mjs` runs after the build to add the dotted copies of the page-piece files that Next asks for. Note that the home page no longer refreshes its project figures by itself every day: they are read from the GitHub READMEs at build time, so a new build picks up changes. A GitHub Action (`.github/workflows/daily-rebuild.yml`) starts a new build once a day through a Cloudflare deploy hook, and can also be run by hand from the Actions tab.
