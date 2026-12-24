#!/bin/sh
# Vercel build for the DropASize site (https://dropasize-app.vercel.app, follows the test branch): same files GitHub Pages publishes (see .github/workflows/test-site.yml).
#   /          -> a small 'get the app on Google Play' page (web/landing.html); it also hands coach Google logins to /admin/. The app itself is not on the web.
#   /admin/    -> the coach panel (web/admin.html)
#   /...       -> web/pages (delete-account page, privacy redirect, exercise images, training catalog)
#   /voice/    -> voice guide recordings
# No npm install is needed: the files are already built in the repo.
set -e
rm -rf public
mkdir -p public/admin
cp web/landing.html public/index.html
cp web/admin.html public/admin/index.html
cp -r web/pages/. public/
# /preview/ -> the full app, for checking a build before it goes to the phones (hidden link; pictures from this site)
mkdir -p public/preview
sed "s#SITE_URL='https://dropasize-web.vercel.app/'#SITE_URL=location.origin+'/'#" web/index.html > public/preview/index.html
if [ -d web/voice ]; then
  mkdir -p public/voice
  cp web/voice/manifest.json public/voice/ 2>/dev/null || true
  cp web/voice/*.mp3 public/voice/ 2>/dev/null || true
fi
echo "Built: $(find public -type f | wc -l) files"
