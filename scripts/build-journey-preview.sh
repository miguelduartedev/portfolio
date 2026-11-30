#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey ]; then
  journey_dir=portfolio-explorations/northbound-journey
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  mkdir -p dist
  cp -R "$journey_dir/dist/." dist/
else
  npm run build
fi
