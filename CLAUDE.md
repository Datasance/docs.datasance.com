# docs.datasance.com

The documentation site for Datasance PoT and Eclipse ioFog, built with Docusaurus. One source builds two flavours: Datasance at `/` and ioFog under `/iofog/`. Production serves both from one origin after a merged build.

## Layout

```
docs/                     current docs: get-started, learn, tutorials, reference, release-notes, security, contributing
versioned_docs/, versioned_sidebars/, versions.json   archived versions
openapi/                  API specs rendered with Redocly
src/                      components, theme, plugins, remark, config (flavour settings)
scripts/                  flavour, CLI-sync, redirect and SEO scripts
static/                   images and static files
```

## Build and test

- Node: `.nvmrc` (24). `npm ci`.
- Preview: `npm run start` (Datasance) or `npm run start:iofog`; `npm run serve:merged` for the production layout.
- CI (`.github/workflows/ci.yml`) runs on every pull request to `develop` or `main` and on pushes to `develop`: type check, CLI name fences, URL redirects, build (broken internal links fail it) and a report-only `npm audit`.
- Preview (`.github/workflows/preview.yml`): `develop` and each pull request deploy to Cloudflare Pages (project `datasance-docs`, noindex). `main` deploys production to GitHub Pages (`deploy.yaml`).

## Rules

- Phase 8 rebuild (decision `2026-12-13-docs-phase8` in Datasance/company-knowledge): branch from `develop`; pull requests target `develop`. Test on the `develop` preview. `develop` merges to `main` only at release, and a merge to `main` deploys production.
- Write flavour-neutral docs. Use `{CLI_NAME}` and `{REGISTRY}` variables, never a hard-coded `potctl`/`iofogctl` or registry. Inside code use JSX `<code>{CLI_NAME}</code>`, not markdown backticks; `npm run fix:flavor-inline-code` converts them and `check:cli-fences` fails otherwise.
- CLI reference pages are generated: `npm run prepare:cli` (needs sibling clones of potctl). Control-plane pages: `npm run sync:controlplane-docs` (needs potctl and iofog-operator clones). Don't edit generated pages by hand.
- Moving or renaming a page needs an entry in `scripts/url-migration-map.yaml` so old links redirect.
- `scripts/website-url-map.yaml` lists every docs URL that datasance.com links to. Don't move or remove one of those pages without updating the map; CI checks it after the build.
- Don't create a new documentation version without the maintainer's decision.
- v3.8.0 and older are a frozen static archive on the orphan `archive` branch, rebuilt only with `scripts/archive/build-archive.sh` (see its header). Deploys copy it into `build/` without overwriting live files. Don't edit the archive by hand.
- Product names: PoT, Edgelet, potctl, EdgeOps Console. Don't use "ECN Viewer" or "Agent" for current releases.
- Describe only released behaviour. Planned features don't go in the docs.
