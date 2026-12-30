# Plannery

A private, end-to-end encrypted all-in-one life planner. It is a personal Progressive Web App (PWA): it installs to your home screen, works offline, and syncs your data through your own Firebase project.

> **This repository is the source code, not a service.** The app you may have seen running is my personal instance with my own data. Please do not create an account there. If you want to use Plannery, host your own copy by following the guide below. Every instance is separate, and content is encrypted so only the person with the passphrase can read it.

## What it can do

- **Today**: daily tasks, a daily rituals card (habits with a weekly streak), and a rotating affirmation (own affirmations or public-domain Bible verses).
- **Vision**: goals with a time horizon (year, month, week), subtasks, and a progress bar.
- **Tracker**: a year-in-pixels tracker with switchable year, month, and week views; build your own trackers with custom categories, colors, and icons, or start from templates.
- **Nourish**: nutrition log (calories, macros, water) with favorites and one-tap re-logging, weekly meal plan, ingredient database, recipes with a rule-based generator, and a shopping list.
- **Sport**: workouts with ready-made starter templates.
- **Reset**: guided breathing, qigong, stretching, your own routines, and a streak history.
- **Journal**: a two-column memory feed of photo and text entries with mood, search, and filters.
- **Money**: monthly overview with a spending donut, category budgets, savings goals, investments with live prices, contracts with cancellation deadlines, recurring entries, and a carried-over balance.
- **Closet**: clothing items with photos and on-device background removal, outfits in a figure layout, and an outfit calendar.

Settings cover a display name, light and dark mode, color palettes, a heading font, language (German and English), per-module on/off, locking the encryption, and a JSON backup.

## Privacy and encryption

Content is encrypted in the browser with AES-GCM. The key is derived from your passphrase and wrapped with a one-time recovery key via PBKDF2. Firebase only ever stores ciphertext. A few structural fields (dates, categories, types) stay readable so the app can sort, group, and chart without decrypting on the server.

The passphrase and keys never leave your device. If you forget the passphrase, you recover with the recovery key. Lose both and the content is unrecoverable by design, which is what keeps it unreadable to anyone else, including the hosting provider.

It protects against the provider or database reading your content, against other signed-in users, and against anyone who gains read access to the stored data. It does not protect against a compromised device, malicious code in the page, a weak passphrase, or someone watching your screen. Metadata (that entries exist, timestamps, your email) stays visible so the app can work.

## Host your own copy

You need a free GitHub account and a free Firebase project.

1. **Fork or clone** this repository into your own GitHub account.
2. **Create a Firebase project** at the Firebase console. Add a Web app to it and copy its web config.
3. In Firebase, open **Authentication** and enable the **Email/Password** sign-in method.
4. Decide where you will host (see Deployment below) and add that domain under **Authentication > Authorized domains**.
5. **Firestore**: create a Firestore database and publish the rules from `firestore.rules` (per-user access).
6. Run it locally first to check your config (see Local development), then deploy.

### Local development

```bash
npm install
cp .env.example .env   # fill in your own Firebase web config (VITE_FB_*)
npm run dev
```

Without a `.env`, the app still starts and shows a setup screen.

### Deployment (GitHub Pages)

This repo ships a GitHub Actions workflow that builds and deploys to GitHub Pages on every push to `main`.

1. In your repository settings, enable **Pages** with **GitHub Actions** as the source.
2. Add your Firebase web config as repository **secrets** named `VITE_FB_*` (see `.env.example` for the exact names). They are injected at build time; no secret is committed.
3. The site is served under a sub-path (`/<repo-name>/`). If your repository is not named `plannery`, adjust the `base` in `vite.config.ts` to match.
4. Push to `main`. The workflow builds and publishes the site.

Any other static host works too (Netlify, Vercel, your own server); you only need to serve the built `dist/` folder and set the matching `base`.

### Auth model

One master password per user. The client derives two independent values from it: a Firebase sign-in secret (salted with the email) and the local encryption key (a separate salt). The provider only ever sees the sign-in secret, never the encryption key (Bitwarden-style). No email-link sign-in or Dynamic Links are used.

## Tech

Vite, React, TypeScript, Tailwind CSS, React Router (HashRouter), Firebase (Email/Password Auth and Firestore, offline-first), vite-plugin-pwa. Background removal runs on-device via a lazily loaded WASM model.

## Install on your phone

Open your deployed site in Safari (iOS) or Chrome (Android), then Share, then **Add to Home Screen**. It runs like a native app and works offline.

## License

Personal project, shared as-is for self-hosting. No warranty.
