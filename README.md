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

## Upstream control plane docs

When **potctl** or **iofog-operator** update `docs/operators/controlplane` or `docs/controlplane`, re-sync Learn pages and examples:

```bash
npm run sync:controlplane-docs
```

This needs sibling clones at `../potctl` and `../iofog-operator`, the same layout as `sync:cli`.

## Deployment

`develop` deploys a preview to Cloudflare Pages. `main` deploys production to GitHub Pages (`.github/workflows/deploy.yaml`).
