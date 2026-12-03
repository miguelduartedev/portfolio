#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && {
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey-consolidated ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-personal-geography ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-personal-background ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-along-the-coast ] ||
  [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/portfolio-chapter-11-sohlberg ]
}; then
  journey_dir=portfolio-explorations/northbound-journey-consolidated
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  rm -rf dist/journey-consolidated
  mkdir -p dist/journey-consolidated/review
  cp -R "$journey_dir/dist/." dist/journey-consolidated/
  cp -R "$journey_dir/captures/." dist/journey-consolidated/review/
  # Serve the same page at the preview root. Vite's absolute base keeps assets
  # under /journey-consolidated/ from either entry point.
  cp dist/journey-consolidated/index.html dist/index.html
  cp dist/journey-consolidated/robots.txt dist/journey-consolidated/favicon.ico dist/
elif [ "${VERCEL_ENV:-}" = preview ] && [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey ]; then
  journey_dir=portfolio-explorations/northbound-journey
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  mkdir -p dist
  cp -R "$journey_dir/dist/." dist/
else
  npm run build
fi
