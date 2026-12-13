# docs.datasance.com

The documentation site for Datasance PoT, built with Docusaurus. Phase 8 (decision D1) dropped the ioFog flavour: there is one Datasance site. `/iofog/` URLs redirect to the same Datasance page, and `/get-started/eclipse-iofog-users` maps the names.

## Layout

```
docs/                     current docs: get-started, learn, tutorials, reference, release-notes, security, contributing
openapi/                  API specs rendered with Redocly
src/                      components, theme, plugins, remark, config (site settings and version variables)
scripts/                  CLI-sync, redirect, archive and SEO scripts
static/                   images and static files
```

## Build and test

- Node: `.nvmrc` (24). `npm ci`.
- Preview: `npm run start`; `npm run build && npm run serve` for the production layout. Archived versions are not in the local build (see README).
- CI (`.github/workflows/ci.yml`) runs on every pull request to `develop` or `main` and on pushes to `develop`: type check, URL redirects, build (broken internal links fail it), the website URL map check and the audit gate (`npm run audit:gate`). The gate fails on any npm advisory that is not in `scripts/audit/audit-allowlist.json`. Allowlist only build-time tools whose code never ships to readers, with a reason and an expiry at most 90 days ahead. Never allowlist a package that ends up in the browser bundle.
- Preview (`.github/workflows/preview.yml`): `develop` and each pull request deploy to Cloudflare Pages (project `datasance-docs`, noindex). `main` deploys production to GitHub Pages (`deploy.yaml`).

## Rules

- Phase 8 rebuild (decision `2026-12-13-docs-phase8` in Datasance/company-knowledge): branch from `develop`; pull requests target `develop`. Test on the `develop` preview. `develop` merges to `main` only at release, and a merge to `main` deploys production.
- Write `potctl`, `ghcr.io/datasance` and `datasance.com/v3` directly in new pages. Existing `{CLI_NAME}`, `{REGISTRY}` and `{{PLATFORM_TRAIN}}`-style variables still render; keep the version variables, the others go as pages are rewritten.
- CLI reference pages are generated: `npm run prepare:cli` (needs sibling clones of potctl). Control-plane pages: `npm run sync:controlplane-docs` (needs potctl and iofog-operator clones). Don't edit generated pages by hand.
- Moving or renaming a page needs an entry in `scripts/url-migration-map.yaml` so old links redirect.
- `scripts/website-url-map.yaml` lists every docs URL that datasance.com links to. Don't move or remove one of those pages without updating the map; CI checks it after the build.
- Don't create a new documentation version without the maintainer's decision.
- v3.8.0 and older are a frozen static archive on the orphan `archive` branch, rebuilt only with `scripts/archive/build-archive.sh` (see its header). Deploys copy it into `build/` without overwriting live files. Don't edit the archive by hand.
- Product names: PoT, Edgelet, potctl, EdgeOps Console. Don't use "ECN Viewer" or "Agent" for current releases.
- Describe only released behaviour. Planned features don't go in the docs.
- Docs skill pack (decision D12): `.claude/skills/datasance-docs*`. Use the `datasance-docs` skill for any page change and run `npm run lint:docs -- <files>` on the pages you touch. The pack is edited here only; `npm run sync:skills -- <component-repo>` copies it into a component repo (`--check` reports a stale copy). `references/contract.md` is the component docs contract.
