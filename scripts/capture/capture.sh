#!/bin/bash
# Launches the app on the booted simulator once per scene and saves a screenshot.
set -u
ID=com.ozkulfurkan.lingoyun
mkdir -p shots
while IFS='|' read -r name family route look wait tap; do
  case "$name" in ''|'#'*) continue;; esac
  xcrun simctl terminate booted $ID 2>/dev/null
  xcrun simctl ui booted appearance "$look"
  xcrun simctl launch booted $ID -AppleLanguages '(tr-TR)' -AppleLocale tr_TR \
    -captureFamily "$family" ${route:+-captureRoute "$route"} </dev/null
  sleep "$wait"
  if [ -n "$tap" ]; then
    if [ "$tap" = SWIPE ]; then
      printf 'appId: %s\n---\n- swipe:\n    start: 50%%, 65%%\n    end: 50%%, 40%%\n' "$ID" > /tmp/tap.yaml
    else
      printf 'appId: %s\n---\n- tapOn: "%s"\n' "$ID" "$tap" > /tmp/tap.yaml
    fi
    maestro test /tmp/tap.yaml </dev/null || echo "::warning::tap failed in $name"
    sleep 4
  fi
  xcrun simctl io booted screenshot "shots/$name.png" </dev/null
done < scripts/capture/scenes.txt
