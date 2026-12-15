# Research portfolio + Studio

An npm-workspaces monorepo with two independently deployable Next.js apps that store content and media in Convex. The content is personalized from Ransford Oppong’s supplied CV. The layout follows the provided screenshot references. The public portfolio reproduces the supplied screenshots using original assets from https://toufiqmusah.github.io/toufiqmusah/. Reference image assets are kept in `apps/portfolio/public/reference`; replace them with your own photography, figures, icons, and links when personalizing the site. Ransford’s CV does not contain a portrait or project figures, so the profile uses initials and the research/project entries use text without invented imagery.

## Architecture

- `apps/portfolio` — public Next.js site, port 3000. Reads the published snapshot from Convex on each request; light/dark theme, responsive navigation, publication image expansion, and the `/articles` journal.
- `apps/cms` — private Next.js Studio, port 3001. Profile, publications, talks, tutorials, projects, news, articles & stories, education, experience, interests, skills, startups, grants, and achievements. Add, edit, reorder, delete, save draft, publish. Its route handlers are the admin API.
- `packages/server` — server-only access to Convex (content snapshots and media), Zod validation, and image processing with Sharp. Used by both apps; never shipped to the browser.
- `convex/` — Convex schema and functions: draft/published snapshots, media records, file storage, admin-token checks.
- `packages/content` — shared TypeScript contract and starter content.
- `packages/ui` — owned shadcn-style Button (Radix Slot/CVA), Input, Textarea, Badge, Markdown renderer, and shared styling. Components follow the [manual shadcn setup](https://ui.shadcn.com/docs/installation/manual); styles are plain CSS rather than Tailwind utilities.

There is no separate API service. The browser talks only to its own Next.js app. CMS route handlers authenticate an HttpOnly session, then call Convex admin functions with the server-only `ADMIN_API_TOKEN`, which must equal the token set on the Convex deployment. The portfolio only reads public data (the published snapshot and media files), so it needs just `CONVEX_URL`. Drafts do not change the public site. If Convex is unreachable, the portfolio shows explicitly labelled starter content.

## Run locally

Requires Node.js 24 and npm 11, and a Convex development deployment (`npx convex dev --once` creates one and deploys the functions).

```bash
npm install
cp apps/cms/.env.example apps/cms/.env.local
cp apps/portfolio/.env.example apps/portfolio/.env.local
```

Set `CONVEX_URL` in both files (your deployment's `https://…convex.cloud` URL). In the CMS file, set `ADMIN_API_TOKEN` to the same value as on Convex (`npx convex env set ADMIN_API_TOKEN …`), a unique `CMS_PASSWORD` (12+ characters), and `CMS_SESSION_SECRET` (32+ characters). Generate each secret separately using `openssl rand -hex 32`. Never use the example values on a public deployment. Load existing content into an empty deployment with `npm run convex:migrate` (see DEPLOYMENT.md).

```bash
npm run dev
```

Open http://localhost:3000 for the portfolio and http://localhost:3001 for Studio. Sign in with your configured CMS password. Save drafts while editing; Publish changes updates the portfolio on its next request.

```bash
npm run typecheck
npm test
npm run build
```

## Deployment

Two Vercel projects (portfolio and CMS) plus Convex. See [DEPLOYMENT.md](DEPLOYMENT.md). With Docker, use build targets `portfolio` and `cms`; supply `CONVEX_URL`, `ADMIN_API_TOKEN`, `CMS_PASSWORD`, `CMS_SESSION_SECRET`, and optionally `PORTFOLIO_URL`, then run `docker compose up --build -d`. Put both websites behind HTTPS and configure login rate limiting at your proxy. The single-admin password flow does not provide MFA, multi-user accounts, password reset, or distributed login throttling.

The Media library supports image and document uploads up to 20 MB, reuse, renaming, and image crop/zoom/90-degree rotation. Uploads go from the browser straight to a short-lived Convex upload URL; the CMS then validates the file, normalizes images to WebP, strips EXIF/GPS metadata, stores the result, and discards the original upload. Animated GIF/WebP uploads retain animation; cropping is limited to still images. Crops save a new image and retain the original. `/media/<id>/<name>` links on both sites redirect to Convex storage and keep working after renames. Each content snapshot (all sections and articles together) is limited to 900 KB by Convex's document size. CMS sessions expire after eight hours; rotate the session secret to invalidate all sessions.

## This workspace

`npm run test:smoke` checks the running local stack, including login and draft/publish isolation, and restores the original content afterward. It writes to whichever Convex deployment `apps/cms/.env.local` points at, so use a development deployment.

## Entrepreneurship and CSR

The public navigation includes `/entrepreneurship` and an external CSR link to https://ngotgiants.buildscitech.com. Entrepreneurship is populated from the supplied CV and edited in Studio under Startups & ventures, Grants & funding, and Achievements. The FEF-AI4SD project funding is not listed as a personal grant.

For any image or file field, choose **Upload**, **Choose from library**, or an existing URL. Uploading saves the asset to the media library; **Save draft** / **Publish changes** controls when its placement appears on the public site. Files in the library have public URLs once uploaded; do not upload private documents. Cropping saves a separate version. Existing links continue to work after a file rename. Supported documents: PDF, DOCX, XLSX, PPTX, TXT, CSV, Markdown, and ZIP. SVG/HTML/executable uploads are not accepted.

## News articles and publication layout

Each homepage news headline opens `/news/<id>`, with a full article, date, optional uploaded image, attachment, and source link. Edit **News & updates** in Studio: the headline appears in the news panel, the article heading names the detail page, and **Full article content** accepts paragraphs separated by blank lines. **View published article** opens its public page. Saving a draft does not change the public article; publish when ready. Article IDs are stable when reordering entries.

Publication rows always preserve the screenshot layout: a 150 × 100 thumbnail column, then title, author/citation text, and bracketed resource links. Upload each publication figure through **Publications → Image**; an empty thumbnail slot is retained until an image is supplied. Full or abbreviated forms of the profile name are emphasized in the citation.

## Screenshot rows, skills, and social links

Talks/tutorials and projects retain the reference thumbnail-and-text rows even before images are uploaded. Talks and tutorials appear in two columns on desktop; projects use a single-column list with an image beside each entry. Each Skills & Tools category heading independently expands its details, with all skill groups editable in Studio.

The profile always shows the five reference icons: Email, GitHub, LinkedIn, Google Scholar, and CV. Set their destinations in **Profile & bio**, including the Google Scholar URL and uploaded CV file. Icons without a supplied destination remain visible without inventing a URL.

`npm run sync:cv` audits the saved CMS against the CV-derived starter content and fills missing entries. It keeps existing edits and media, takes a backup before changes, and preserves separate unpublished drafts.

## Journal: articles, blogs, stories, highlights

`/articles` is the public journal: a featured lead story, type filters (Articles, Blog, Stories, Highlights), search, a Highlights rail (once there are three or more), and a card grid. Each post lives at `/articles/<slug>` with a reading-progress bar, sticky table of contents built from `##`/`###` headings, share buttons, tags, and related posts. Light and dark themes follow the site toggle.

Write in Studio under **Articles & stories**. Pick a format, then write in Markdown with the toolbar (headings, bold/italic, links, quotes, `>>` pull quotes, lists, code, dividers, images from the media library, YouTube embeds), using Write, Split, or Preview. The sidebar sets the date, author, URL slug, tags, cover image and caption, and **Feature this post**. A post shows publicly only when its status is **Ready** and you **Publish changes**; posts left as **Draft** stay private even when you publish other edits. Posts without a cover get generated artwork in their format's colour. Markdown is rendered to React elements without raw HTML, so post text cannot inject script.
