# docs.datasance.com

The Datasance PoT documentation site, built with [Docusaurus](https://docusaurus.io/).

## Local development

Node version: `.nvmrc`.

```bash
npm ci
npm run start     # http://localhost:3000/ with hot reload
npm run build     # static site in build/
npm run serve     # serve build/ locally
```

## Archived versions

v3.8.0 and older are a frozen static build on the orphan `archive` branch. Deploys copy it into `build/`. To see archived pages locally, copy them in after a build:

```bash
git fetch origin archive
git worktree add .archive origin/archive
rsync -a --ignore-existing --exclude /.git --exclude /README.md .archive/ build/
```

Rebuild the archive only with `scripts/archive/build-archive.sh`.

## Component docs and the learning path

Component reference, including the operator (`/reference/operator/`), is imported from the submodules in `components/` at every build.

The learning path (Get started, Learn, Guides, Tutorials) is written in this repo. The control-plane and node guides used to be synced from potctl's `docs/operators/`. Since D8.4 they are owned here, and potctl's guides are source material only.

## Deployment

`develop` deploys a preview to Cloudflare Pages. `main` deploys production to GitHub Pages (`.github/workflows/deploy.yaml`).

### Site variables

Search and analytics read public values from GitHub repository variables (Settings > Secrets and variables > Actions > Variables), not from the code:

| Variable | What it is |
| --- | --- |
| `ALGOLIA_APP_ID` | Algolia application id |
| `ALGOLIA_SEARCH_API_KEY` | Algolia search-only API key. Never an admin or write key. |
| `ALGOLIA_INDEX_NAME` | Algolia index name |
| `DOCS_GA_ID` | GA4 measurement id. Used only on docs.datasance.com, after the reader accepts analytics. |

They are variables, not secrets, because every reader's browser receives them. CI and previews pass the Algolia values; the production deploy stops if any of the four is missing. A local build without them has no search box and no analytics. To try search locally, export the three Algolia values before `npm run start`.
