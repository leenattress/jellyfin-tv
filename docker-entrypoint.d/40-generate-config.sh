#!/bin/sh
# Runs via the nginx image entrypoint (/docker-entrypoint.d/) before nginx.
#
# Config precedence:
#   1. $CONFIG_DIR/config.json (default /config/config.json) if present —
#      copied over the baked-in config so a mounted file always wins.
#   2. Otherwise a minimal config generated from SEED / SERVER_URL /
#      WATERSHED_HOUR / TUNING_NOISE_ENABLED / TUNING_NOISE_VOLUME env
#      vars (everything else falls back to in-code defaults, including
#      the built-in channel lineup). The generated
#      file is also saved to $CONFIG_DIR/config.json when writable, so
#      it can be edited on the host and picked up on the next start.
#
# Legacy single-file mounts directly over
# /usr/share/nginx/html/config.json keep working: if that path is a
# read-only bind mount the copy below simply fails and is ignored.
# This script must never fail container startup.

CONFIG_DIR="${CONFIG_DIR:-/config}"
HTML_CONFIG="/usr/share/nginx/html/config.json"

json_escape() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g'
}

if [ -f "$CONFIG_DIR/config.json" ]; then
  cp "$CONFIG_DIR/config.json" "$HTML_CONFIG" 2>/dev/null || true
  exit 0
fi

SEED_ESCAPED=$(json_escape "${SEED:-}")
SERVER_URL_ESCAPED=$(json_escape "${SERVER_URL:-}")

WATERSHED="${WATERSHED_HOUR:-21}"
case "$WATERSHED" in
  ''|*[!0-9]*) WATERSHED=21 ;;
esac
# Strip leading zeros so the generated JSON number stays valid ("09" is not)
WATERSHED=$(printf '%s' "$WATERSHED" | sed 's/^0*//')
[ -z "$WATERSHED" ] && WATERSHED=0
if [ "$WATERSHED" -gt 23 ] 2>/dev/null; then WATERSHED=21; fi

NOISE_ENABLED=false
case "${TUNING_NOISE_ENABLED:-false}" in
  true) NOISE_ENABLED=true ;;
esac

NOISE_VOLUME="${TUNING_NOISE_VOLUME:-0.035}"
case "$NOISE_VOLUME" in
  ''|*[!0-9.]*|*.*.*|.|.*) NOISE_VOLUME=0.035 ;;
esac

TMP_CONFIG=$(mktemp 2>/dev/null || echo /tmp/jellyfin-config.json)
{
  printf '{\n'
  printf '  "seed": "%s",\n' "$SEED_ESCAPED"
  printf '  "serverUrl": "%s",\n' "$SERVER_URL_ESCAPED"
  printf '  "watershedHour": %s,\n' "$WATERSHED"
  printf '  "tuningNoise": { "enabled": %s, "volume": %s }\n' "$NOISE_ENABLED" "$NOISE_VOLUME"
  printf '}\n'
} > "$TMP_CONFIG" 2>/dev/null || exit 0
# mktemp files are 0600; nginx workers (nginx user) must be able to read it
chmod 644 "$TMP_CONFIG" 2>/dev/null || true

cp "$TMP_CONFIG" "$HTML_CONFIG" 2>/dev/null || true

mkdir -p "$CONFIG_DIR" 2>/dev/null || true
cp "$TMP_CONFIG" "$CONFIG_DIR/config.json" 2>/dev/null || true

rm -f "$TMP_CONFIG" 2>/dev/null || true
exit 0
