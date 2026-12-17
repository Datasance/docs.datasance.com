#!/usr/bin/env bash
# Rebuilds the frozen docs archive (Phase 8, D8.1b; ruling R1 in decision
# 2026-12-13-docs-phase8 of Datasance/company-knowledge).
#
# Builds v3.8.0 and older from tag pre-phase8 with the toolchain locked at that
# tag (Node from .nvmrc, npm ci), Datasance flavour only, then keeps only the
# archived routes, the assets they load and the images they reference.
#
# Usage: scripts/archive/build-archive.sh <output-dir>
# The output is what the orphan `archive` branch holds. Deploys copy it into
# build/ without overwriting files from the live build.
set -euo pipefail

OUT="$(realpath -m "${1:?usage: build-archive.sh <output-dir>}")"
REPO="$(git rev-parse --show-toplevel)"
HERE="$REPO/scripts/archive"
SRC="$(mktemp -d)"
trap 'git -C "$REPO" worktree remove --force "$SRC" >/dev/null 2>&1 || true' EXIT

git -C "$REPO" worktree add --detach "$SRC" pre-phase8
cp "$HERE/docusaurus.archive.config.ts" "$HERE/leave-archive.js" "$SRC/"
cd "$SRC"
npm ci --no-audit --no-fund
rm -rf "$OUT"
DOCUSAURUS_DISTRIBUTION=datasance npx docusaurus build \
  --config docusaurus.archive.config.ts --out-dir "$OUT"

cd "$OUT"
# Keep the archived versions, their two API pages and what they load.
find . -mindepth 1 -maxdepth 1 \
  ! -name 'v3.*' ! -name api ! -name assets ! -name redocusaurus \
  ! -name images ! -name img ! -name edgelet ! -name examples ! -name learn \
  -exec rm -rf {} +
find api -mindepth 1 -maxdepth 1 ! -name v3.8.0 ! -name v1.0.0 -exec rm -rf {} +

# Keep only the static images that archived pages or bundles reference.
node "$HERE/prune-images.js" "$OUT"

# Archived pages are not for search engines; the live versions are.
find . -name '*.html' -exec sed -i 's#<head>#<head><meta name="robots" content="noindex">#' {} +

cat > README.md <<'MD'
# Frozen docs archive

Static build of docs versions v3.8.0 and older, made from tag `pre-phase8` by
`scripts/archive/build-archive.sh` on `develop`. Do not edit by hand: rebuild.
Deploys copy these files into the live build without overwriting live files.
MD
echo "Archive written to $OUT ($(du -sh "$OUT" | cut -f1))"
