#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-field-edition ]; then
  field_dir=portfolio-explorations/northbound-field-edition
  npm --prefix "$field_dir" ci
  npm --prefix "$field_dir" run build
  mkdir -p dist
  cp -R "$field_dir/dist/." dist/
else
  npm run build
fi
