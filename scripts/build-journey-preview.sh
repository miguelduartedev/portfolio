#!/bin/sh
set -eu

if [ "${VERCEL_ENV:-}" = preview ] && { [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey ] || [ "${VERCEL_GIT_COMMIT_REF:-}" = codex/northbound-journey-v2 ]; }; then
  journey_dir=portfolio-explorations/northbound-journey
  npm --prefix "$journey_dir" ci
  npm --prefix "$journey_dir" run build
  mkdir -p dist
  cp -R "$journey_dir/dist/." dist/
  if [ "$VERCEL_GIT_COMMIT_REF" = codex/northbound-journey-v2 ]; then
    v2_dir=portfolio-explorations/northbound-journey-v2
    npm --prefix "$v2_dir" ci
    npm --prefix "$v2_dir" run build
    mkdir -p dist/journey-v2
    cp -R "$v2_dir/dist/." dist/journey-v2/
    mkdir -p dist/journey-v2/review
    for proof in comparison-desktop.jpg comparison-mobile.jpg sequence.jpg layers.jpg forward.webm backward.webm; do
      cp "$v2_dir/captures/$proof" dist/journey-v2/review/
    done
    cp "$v2_dir/docs/water-comparison.jpg" dist/journey-v2/review/
  fi
else
  npm run build
fi
