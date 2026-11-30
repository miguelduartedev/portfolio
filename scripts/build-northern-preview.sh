#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northern-atlas ]; then
  project=portfolio-explorations/northern-atlas
  npm --prefix "$project" ci
  npm --prefix "$project" run build
  mkdir -p dist/northern-atlas/review
  cp -R "$project/dist/." dist/northern-atlas/
  cp -R "$project/evidence/." dist/northern-atlas/review/
  printf '%s\n' '<!doctype html><meta charset="utf-8"><title>The Northern Atlas</title><meta http-equiv="refresh" content="0;url=/northern-atlas/"><a href="/northern-atlas/">Enter the atlas</a>' > dist/index.html
else
  npm run build
fi
