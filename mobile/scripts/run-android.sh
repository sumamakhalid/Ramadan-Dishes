#!/usr/bin/env bash
# Build, install and launch the Android app, using Metro on :8082.
#
# Prefers a USB-connected physical phone; falls back to an emulator (default AVD
# Small_Phone) when no phone is attached. Ports 8000 (Laravel API) and 8082 (Metro)
# are forwarded to the device with `adb reverse`, so the phone reaches this Mac over
# USB and the app can use http://127.0.0.1:8000.
#
# Usage: npm run android:device [-- <AVD name for the emulator fallback>]
set -euo pipefail
cd "$(dirname "$0")/.."

SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
ADB="$SDK/platform-tools/adb"
AVD="${1:-Small_Phone}"

# Physical devices have serials that don't start with "emulator-".
SERIAL="$("$ADB" devices | awk 'NR>1 && $2=="device" && $1 !~ /^emulator-/ {print $1; exit}')"

if [ -z "$SERIAL" ]; then
  SERIAL="$("$ADB" devices | awk 'NR>1 && $2=="device" {print $1; exit}')"
fi

if [ -z "$SERIAL" ]; then
  echo "▶ No device attached — starting emulator: $AVD"
  nohup "$SDK/emulator/emulator" -avd "$AVD" -no-boot-anim >/dev/null 2>&1 &
  "$ADB" wait-for-device
  SERIAL="$("$ADB" devices | awk 'NR>1 && $2=="device" {print $1; exit}')"
  until [ "$("$ADB" -s "$SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do sleep 2; done
fi

export ANDROID_SERIAL="$SERIAL"   # gradle installDebug and adb both target only this device
MODEL="$("$ADB" shell getprop ro.product.model | tr -d '\r')"
ABI="$("$ADB" shell getprop ro.product.cpu.abi | tr -d '\r')"

echo "▶ Forwarding API (8000) and Metro (8082) to $MODEL ($SERIAL)"
"$ADB" reverse tcp:8000 tcp:8000
"$ADB" reverse tcp:8082 tcp:8082

echo "▶ Building for $ABI (first build takes several minutes)…"
(cd android && ./gradlew app:installDebug -PreactNativeArchitectures="$ABI" --console=plain -q)

echo "▶ Launching on $MODEL"
"$ADB" shell am start -n com.ramadandishes/com.ramadandishes.MainActivity >/dev/null
echo "✔ Done. Backend (:8000) and Metro (:8082) must be running on this Mac."
