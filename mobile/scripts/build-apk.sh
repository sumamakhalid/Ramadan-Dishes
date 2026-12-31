#!/usr/bin/env bash
# Build a test APK that opens without USB or Metro, and put it on the Desktop.
# Signed with the debug key: for testing only, not for the Play Store.
#
# Usage: npm run apk                                   phone and Mac on the same Wi-Fi
#        npm run apk -- https://ramadan-dishes-bf6c.onrender.com   use a server that is online
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -n "${1:-}" ]; then
  SERVER="${1%/}"
else
  IP="$(ipconfig getifaddr en0 || ipconfig getifaddr en1 || true)"
  if [ -z "$IP" ]; then
    echo "✘ Connect this Mac to Wi-Fi first."
    exit 1
  fi
  SERVER="http://$IP:8000"
fi

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
OUT="$HOME/Desktop/Ramadan Dishes.apk"

# Same settings as .env.example, with the chosen server. Ignored by git.
sed -E "s#^(API_BASE_URL(_ANDROID)?)=.*#\1=$SERVER/api/v1#" .env.example > .env.apk

echo "▶ Building an APK that talks to $SERVER (several minutes)…"
(cd android && ENVFILE=.env.apk ./gradlew app:assembleDebug -PstandaloneApk \
  -PreactNativeArchitectures=arm64-v8a,armeabi-v7a --console=plain -q)

cp android/app/build/outputs/apk/debug/app-debug.apk "$OUT"
echo "✔ Done: $OUT"
if [ -z "${1:-}" ]; then
  echo "  Keep the server running: cd backend && php artisan serve --host=0.0.0.0"
fi
