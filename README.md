# Harsha – Harsh Online Khamtara (PWA)

Orange/Blue theme, fast, installable web app for all digital services, government schemes, jobs, admit cards, results, posters/updates and study materials.

## How to Use
- Open `index.html` locally or host on GitHub Pages.
- Edit JSON files in `/data/*.json` to add/update links and items (no code change needed).
- Images/Posters go in `/assets` (update `posters.json`).

## Deploy to GitHub Pages
1. Create a public repository (e.g., `harsha-online-pwa`).
2. Upload **all files** in this ZIP to the repo root.
3. In **Settings → Pages**, select branch `main` and folder `/root`. Save.
4. After a minute, your site will be live at the GitHub Pages URL.
5. Open on Android Chrome → menu → **Add to Home screen** to install.

## Play Store (Android) – Quick Paths

### Option A: Trusted Web Activity (Recommended)
- Requires PWA over HTTPS (GitHub Pages works).
- Install Node.js & Java; then use **Bubblewrap** to generate Android project that opens your PWA full-screen.
- Steps:
  ```bash
  npm i -g @bubblewrap/cli
  bubblewrap init --manifest=https://YOUR_PAGES_URL/manifest.webmanifest
  bubblewrap build
  bubblewrap install # (optional, to test on device)
  ```
- Open the generated project in Android Studio, set **app id**, icons, signing, version code.
- Build an **AAB** and upload to Google Play Console.

### Option B: WebView Wrapper
- Create a minimal Android app with a single `WebView` loading your Pages URL.
- Enable file upload, notifications, and PWA features as needed.
- Build **AAB** and publish.

## Update Content
- Edit JSON files: `services.json`, `schemes.json`, `jobs.json`, `admit.json`, `results.json`, `study.json`, `posters.json`.
- Add real official links. Place PDFs in cloud storage or your repo and use their URLs.

## Branding
- Replace `/assets/logo.svg` and images with your own.
- Update phone number (currently 7722915520) in `index.html` if needed.

## Offline Support
- `sw.js` caches core files and content on first visit. Next loads work offline.

## Safety
- Always link to **official** government sites. Avoid third-party sites that may charge extra fees.
