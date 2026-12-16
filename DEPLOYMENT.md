# Vercel + Convex

The monorepo deploys as two Vercel projects. Convex hosts the database and file storage, and both apps talk to it directly. There is no separate API project.

| Service | Vercel Root Directory | Production URL |
| --- | --- | --- |
| Portfolio | `apps/portfolio` | https://roppong.vercel.app |
| CMS | `apps/cms` | https://ransford-cms.vercel.app |

Convex project: https://dashboard.convex.dev/t/ransford-oppong/portfolio
Production database URL: `https://scrupulous-lemur-294.convex.cloud`.

The old `ransford-content-api` Vercel project is no longer used and can be deleted once both apps are redeployed with `CONVEX_URL`.

## Database deployment

Run from the repository root:

```bash
cd ~/Documents/portfolio
npm install
npx convex dev --once
npx convex deploy --yes
```

`convex dev` selects the development deployment; `convex deploy` publishes functions/schema to production. Development and production have separate data. Local `.env.local` files point to the development deployment (`adjoining-seahorse-675`); Vercel points to production (`scrupulous-lemur-294`). Never configure public websites against a development deployment accidentally.

The `ADMIN_API_TOKEN` must match in Convex and the CMS. Set it on Convex without exposing it in your shell history:

```bash
node --env-file=apps/cms/.env.local -e 'process.stdout.write(process.env.ADMIN_API_TOKEN)' | npx convex env set ADMIN_API_TOKEN --prod
```

## Import existing local content and uploads

The importer is restartable: it skips existing UUIDs and refuses to replace existing content snapshots. It preserves separate drafts and published content, dates, image/document names, and `/media/<uuid>/<name>` links. Local originals remain untouched.

For another empty deployment:

```bash
CONVEX_URL=https://scrupulous-lemur-294.convex.cloud npm run convex:migrate
```

The process environment overrides values in `apps/cms/.env.local`. The importer reads `services/content-api/data/content.json` and `services/content-api/data/media` by default (the old local API's data folder). `DATA_FILE` and `MEDIA_DIR` override these paths.

## Production environment variables

| Project | Variables |
| --- | --- |
| CMS | `CONVEX_URL`, `ADMIN_API_TOKEN`, `CMS_PASSWORD`, `CMS_SESSION_SECRET`, `NEXT_PUBLIC_PORTFOLIO_URL` |
| Portfolio | `CONVEX_URL`, `ANTHROPIC_API_KEY` (for the Interview assistant; optional `INTERVIEW_MODEL`) |

`CONVEX_URL` is the production `.convex.cloud` URL (not `.convex.site`). `NEXT_PUBLIC_PORTFOLIO_URL` is `https://roppong.vercel.app`. `CONTENT_API_URL` is no longer used and can be removed. Credentials belong only in ignored environment files and hosting environment settings. The browser never receives the admin token.

To set or update a variable, link the project from the repository root, then use the interactive hidden input:

```bash
vercel link --yes --project ransford-cms
vercel env add CONVEX_URL production
vercel env update CMS_PASSWORD production
```

Redeploy the affected app after changing environment variables.

## Project settings

In each Vercel project, under **Settings → Build and Deployment**:

- **Root Directory:** `apps/portfolio` or `apps/cms`.
- **Include files outside the root directory:** on (the apps use the shared `packages/*` workspaces).
- **Framework preset:** Next.js, with the default build and install commands.

A Root Directory of `.` builds both apps from the repository root and then fails with `NEXT_OUTPUT_DIR_MISSING`.

## Deploy from the terminal

Run each deployment from the repository root so Vercel receives the shared workspace packages:

```bash
cd ~/Documents/portfolio
vercel login

vercel link --yes --project ransford-portfolio
vercel --prod --yes

vercel link --yes --project ransford-cms
vercel --prod --yes
```

If Vercel asks to link an existing project, choose the team that owns these projects and select the matching project above.

## Interview assistant

The outlined microphone beside "Say hi" is "Interview me", a voice agent: tap it, ask a question out loud (browser speech recognition), and hear the answer read aloud (browser speech synthesis) while a waveform animates under the icon. It listens again after each answer until tapped again. Browsers without speech recognition (e.g. Firefox) show a short note instead. Answers stream from Claude (`claude-opus-5-5` at low effort, with server-side refusal fallbacks) and are grounded in a system prompt built from your **published** content, so publish in Studio to update what it knows. The prompt is cached, so repeat questions are cheaper. Set `ANTHROPIC_API_KEY` in the portfolio project to turn it on; without it, tapping the mic shows that the assistant isn't set up yet. Each visitor IP is limited to 20 questions per 10 minutes per server instance, and long conversations are capped. Monitor spend in the Anthropic Console and set a spend limit there.

## Editing and uploads

Sign in to the CMS with the configured password. Save draft writes to Convex; Publish copies the current draft into the published snapshot transactionally. Portfolio requests read the published snapshot.

Uploads go directly from the browser to a short-lived Convex upload URL obtained through the authenticated CMS. The CMS then fetches the uploaded file, validates it, normalizes images with Sharp, stores the result in Convex, and deletes the original upload. Cropping saves a new asset and retains the original. Renaming keeps UUID links working. Media routes on both sites redirect to Convex storage, avoiding Vercel response-size limits. Uploads keep the 20 MB limit. Each content snapshot is limited to 900 KB to stay below Convex's document limit; long articles count toward it.

## Validation

```bash
npm test
npx tsc -p convex
npm run typecheck
npm run build
```

`npm test` runs the validation and media-processing tests and the Convex backend test, which checks authentication, initial-import protection, draft/publish isolation, and size limits with a local database harness. It does not replace a live deployment check.

References: [Convex file uploads](https://docs.convex.dev/file-storage/upload-files), [Convex hosting](https://docs.convex.dev/production/hosting).
