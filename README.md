# Cursive Camp

Cursive Camp is a local-first cursive workbook with lessons, tests, vocabulary, history, and printable practice sheets. Profiles, progress, test answers, and ink are stored on the device. The app uses system fonts and uses an on-device English voice for pronunciation when available.

## Run and test

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npx playwright install webkit chromium
npm run test:e2e
```

`npm run preview` serves the production build locally. Use that build to test the service worker and offline behavior. To capture the six test screens in each iPad-sized WebKit viewport, run `IPAD_SCREENSHOTS=ipad-screenshots npm run test:e2e`. GitHub Actions attaches the screenshots to each run.

## Deploy

Cloudflare Pages builds from the repository root with `npm run build` and serves `dist/` at the site root over HTTPS. The production branch is `main`. A merge there is Aaron’s production deployment decision. Use the Cloudflare Pages URL on the pull request for preview testing. [Cloudflare Pages Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)

The build generates a service worker that caches HTML, JavaScript, CSS, and icons together under a release-specific name. An update takes effect on the next open or reload once the new worker has cached the release. An open test continues using its current page until then.

## Install and test on iPad

1. Open the approved HTTPS build in Safari while online. Use the PR preview with a sample profile for early testing.
2. Tap **Share**, then **Add to Home Screen**. It may be under **View More**. Turn on **Open as Web App** if offered and tap **Add**. [Apple iPad User Guide](https://support.apple.com/en-gb/guide/ipad/ipad8f1f7a29/27/ipados/27)
3. Launch the Home Screen icon once online. Open **Tests**, begin a test, and draw or type a sample answer.
4. Close the app, turn on Airplane Mode with Wi‑Fi off, and reopen the icon. Open **Tests → Resume Test** and check that the answer or ink is present.
5. For an update, open the existing icon while online, then close and reopen it. You can refresh once in Safari. Keep the existing install and site data to retain its progress.

The preview and production addresses use separate local storage. To make a backup on the iPad, open the profile menu, choose **Backup JSON**, and save it under **On My iPad**. Only import a backup when you want to replace the profiles on that install.
