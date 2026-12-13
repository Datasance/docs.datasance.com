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

The operator reference (`/reference/operator/`) is imported from the `components/iofog-operator` submodule at every build, like the other components.

When **potctl** updates `docs/operators/controlplane`, re-sync the Learn deploy guides and examples from the `components/potctl` submodule:

```bash
npm run sync:controlplane-docs
```

Review the diff before you commit: the Learn pages have hand edits that the sync would overwrite.

## Deployment

`develop` deploys a preview to Cloudflare Pages. `main` deploys production to GitHub Pages (`.github/workflows/deploy.yaml`).
