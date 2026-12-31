#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ -z "${JAVA_HOME:-}" ] && [ -x "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/java" ]; then
  JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
  export JAVA_HOME
fi

if [ -z "${ANDROID_HOME:-}" ] && [ -d "$HOME/Android/Sdk" ]; then
  ANDROID_HOME="$HOME/Android/Sdk"
fi
ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export ANDROID_HOME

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
  debug) TASK=assembleDebug ;;
  release) TASK=assembleRelease ;;
  *)
    echo "unknown build variant: $VARIANT (expected debug or release)" >&2
    exit 2
    ;;
esac

cd "$APP_DIR"
npm run build

PINYIN_APP_ID="${PINYIN_APP_ID:-com.xserver.pinyin}"

cd "$APP_DIR/android"
exec ./gradlew "-PpinyinAppId=$PINYIN_APP_ID" clean "$TASK" "$@"
