#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ "$#" -gt 0 ] && [ "${1#-}" = "$1" ]; then
  case "$1" in
    debug | release) VARIANT="$1"; shift ;;
    *)
      echo "unknown build variant: $1 (expected debug or release)" >&2
      exit 2
      ;;
  esac
else
  VARIANT="${BUILD_VARIANT:-debug}"
fi

case "$VARIANT" in
  debug) CONFIGURATION=Debug ;;
  release) CONFIGURATION=Release ;;
  *)
    echo "unknown build variant: $VARIANT (expected debug or release)" >&2
    exit 2
    ;;
esac

cd "$APP_DIR"
npm run build

if ! command -v xcodebuild >/dev/null 2>&1; then
  echo "xcodebuild not found; run on macOS with Xcode installed" >&2
  exit 1
fi

SOLAR_BUNDLE_ID="${SOLAR_APP_ID:-com.xserver.solar}"
BUILD_ARGS=(
  -project "$APP_DIR/ios/Solar.xcodeproj"
  -scheme Solar
  -configuration "$CONFIGURATION"
  -sdk iphoneos
  -derivedDataPath "$APP_DIR/ios/build"
  "PRODUCT_BUNDLE_IDENTIFIER=$SOLAR_BUNDLE_ID"
)

if [ -n "${SOLAR_DEVELOPMENT_TEAM:-}" ]; then
  BUILD_ARGS+=(
    "DEVELOPMENT_TEAM=$SOLAR_DEVELOPMENT_TEAM"
    "CODE_SIGN_STYLE=Automatic"
  )
else
  BUILD_ARGS+=("CODE_SIGNING_ALLOWED=NO")
fi

exec xcodebuild "${BUILD_ARGS[@]}" "$@"
