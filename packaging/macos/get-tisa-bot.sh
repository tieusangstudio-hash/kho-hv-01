#!/bin/bash
# ============================================================
# TISA Agent - one-line install for macOS, no "cannot be opened" block
#
#   curl -fsSL https://tisaagent.com/mac | bash
#
# tisaagent.com/mac forwards to this file on GitHub (raw.githubusercontent.com/tieusangstudio-hash/tisa-bot/main/...).
#
# Downloads the same TISA-BOT-macOS.dmg the website links to, copies TISA Agent.app into
# Applications, then runs its first-time install right here in this Terminal window.
# Why no Gatekeeper prompt: macOS only checks files a browser saved (they carry a quarantine
# flag), and the app is not signed with an Apple Developer ID yet. A file curl downloads
# carries no such flag.
# ============================================================
set -euo pipefail

URL="https://github.com/tieusangstudio-hash/tisa-bot/releases/download/desktop/TISA-BOT-macOS.dmg"
[ "$(uname -s)" = "Darwin" ] || { echo "This installer is for macOS. On Linux run ./install.sh from the repo."; exit 1; }

TMP="$(mktemp -d)"
MNT=""
cleanup() { [ -n "${MNT}" ] && hdiutil detach -quiet "${MNT}" 2>/dev/null; rm -rf "${TMP}"; }
trap cleanup EXIT

echo ""
echo "  TISA Agent: dang tai bo cai... (downloading)"
curl -fL --progress-bar -o "${TMP}/TISA-BOT-macOS.dmg" "${URL}"
MNT="$(hdiutil attach -nobrowse -readonly "${TMP}/TISA-BOT-macOS.dmg" | awk -F'\t' '/\/Volumes\//{print $NF}')"
# The disk image may be the one built before the rename (01/01/2027) or after it: take the app it holds.
NGUON="$(ls -d "${MNT}"/TISA*.app 2>/dev/null | head -1)"
[ -d "${NGUON}" ] || { echo "The disk image has no TISA Agent.app"; exit 1; }

# /Applications when it is writable (an admin account), else ~/Applications.
DEST="/Applications"
[ -w "${DEST}" ] || { DEST="${HOME}/Applications"; mkdir -p "${DEST}"; }
# Replace only the app bundle; the brain lives in ~/TISABot and is never touched here.
# The launcher of the former name goes away too, so one icon is left.
for cu in "TISA"" BOT" "TISA Agent"; do rm -rf "${DEST}/${cu}.app"; done
cp -R "${NGUON}" "${DEST}/TISA Agent.app"
xattr -dr com.apple.quarantine "${DEST}/TISA Agent.app" 2>/dev/null || true
echo "  Da chep TISA Agent vao ${DEST} (copied to ${DEST})"

APP="${DEST}/TISA Agent.app"
if [ -d "${HOME}/TISABot/.git" ] && [ -x "${HOME}/TISABot/.venv/bin/python" ]; then
  echo "  TISA Agent da cai san, dang mo... (already installed, opening)"
  open "${APP}"
  exit 0
fi
# First install in THIS window. stdin is the curl pipe, so give the installer the keyboard
# back: install.sh asks for the TISA Agent admin account and may ask for the Mac password.
if (exec < /dev/tty) 2>/dev/null; then
  bash "${APP}/Contents/Resources/bootstrap.sh" < /dev/tty
else
  bash "${APP}/Contents/Resources/bootstrap.sh" < /dev/null
fi
