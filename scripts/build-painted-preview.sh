#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northern-atlas-v2 ]; then
  project=portfolio-explorations/northern-atlas-v2
  npm --prefix "$project" ci
  npm --prefix "$project" run build
  mkdir -p dist/northern-atlas-v2/review
  cp -R "$project/dist/." dist/northern-atlas-v2/
  cp -R "$project/evidence/." dist/northern-atlas-v2/review/
  printf '%s\n' '<!doctype html><meta charset="utf-8"><title>The Northern Atlas</title><meta http-equiv="refresh" content="0;url=/northern-atlas-v2/"><a href="/northern-atlas-v2/">Enter the atlas</a>' > dist/index.html
else
  npm run build
fi
