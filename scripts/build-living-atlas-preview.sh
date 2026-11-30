#!/bin/sh
set -eu
if [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/living-atlas ]; then
  atlas_dir=portfolio-explorations/living-atlas
  npm --prefix "$atlas_dir" ci
  npm --prefix "$atlas_dir" run build
  mkdir -p dist/living-atlas/review
  cp -R "$atlas_dir/dist/." dist/living-atlas/
  cp -R "$atlas_dir/evidence/." dist/living-atlas/review/
  printf '%s\n' '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/living-atlas/"><title>Living Atlas</title><a href="/living-atlas/">Open Living Atlas</a>' > dist/index.html
else
  npm run build
fi
