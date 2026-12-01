#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && {
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey-consolidated ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-personal-geography ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-personal-background ]
}; then
  journey_dir=portfolio-explorations/northbound-journey-consolidated
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  mkdir -p dist/journey-consolidated/review
  cp -R "$journey_dir/dist/." dist/journey-consolidated/
  cp -R "$journey_dir/captures/." dist/journey-consolidated/review/
  printf '%s\n' '<!doctype html><meta charset="utf-8"><title>Northbound Journey Consolidation</title><meta http-equiv="refresh" content="0;url=/journey-consolidated/"><a href="/journey-consolidated/">Enter Northbound Journey</a>' > dist/index.html
elif [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey ]; then
  journey_dir=portfolio-explorations/northbound-journey
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  mkdir -p dist
  cp -R "$journey_dir/dist/." dist/
else
  npm run build
fi
