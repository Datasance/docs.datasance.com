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
- CI on `main`: `npm run build` (both flavours) and `npm run check:url-redirects`. Run `npm run typecheck` and `npm run check:cli-fences` too.

## Rules

- Branch from `main`; pull requests target `main`. A merge to `main` deploys.
- Write flavour-neutral docs. Use `{CLI_NAME}` and `{REGISTRY}` variables, never a hard-coded `potctl`/`iofogctl` or registry. Inside code use JSX `<code>{CLI_NAME}</code>`, not markdown backticks; `npm run fix:flavor-inline-code` converts them and `check:cli-fences` fails otherwise.
- CLI reference pages are generated: `npm run prepare:cli` (needs sibling clones of potctl). Control-plane pages: `npm run sync:controlplane-docs` (needs potctl and iofog-operator clones). Don't edit generated pages by hand.
- Moving or renaming a page needs an entry in `scripts/url-migration-map.yaml` so old links redirect.
- Don't create a new documentation version without the maintainer's decision.
- Product names: PoT, Edgelet, potctl, EdgeOps Console. Don't use "ECN Viewer" or "Agent" for current releases.
- Describe only released behaviour. Planned features don't go in the docs.
