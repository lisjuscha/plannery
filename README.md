# Plannery

A **private, end-to-end encrypted** all-in-one life planner — a personal Progressive Web App, hosted for free on GitHub Pages, with data synced via Firebase.

> This is a personal project for private use (me and a few friends), **not** a public product or service. Every user signs in with their own email and has their own separate, encrypted data.

## Modules
- **Today** — daily tasks, goals, rotating affirmation, module tiles
- **Wellness** — nutrition tracker (calories/macros/water), weekly meal plan, ingredient database, recipes + rule-based recipe generator, workouts, shopping list
- **Reset** — guided breathing (breath circle), qigong, stretching, your own custom routines, streak/history
- **Diary** — entries with mood and rotating journal prompts
- **Money** — monthly overview with spending donut, category budgets, savings goals, investments with live prices, contracts with cancellation deadlines, upcoming dates + `.ics` export
- **Closet** — clothing items with photos, outfits, outfit calendar

## Privacy & encryption
Content is **end-to-end encrypted in the browser** (AES-GCM; the key is derived from your passphrase and wrapped with a recovery key via PBKDF2). Firebase/Google only ever stores ciphertext. A few structural fields (dates, categories, types) stay readable so the app can sort, group and chart without decrypting server-side.

The passphrase and keys never leave your device. If you forget your passphrase, you recover with your one-time **recovery key**. Lose both and the encrypted content is unrecoverable — by design (that is what makes it unreadable to anyone else, including Google).

## Tech
Vite · React · TypeScript · Tailwind CSS · React Router (HashRouter) · Firebase (email-link Auth + Firestore, offline-first) · vite-plugin-pwa. Deployed via GitHub Actions to GitHub Pages.

## Local development
```bash
npm install
cp .env.example .env   # fill in your Firebase web config
npm run dev
```
Without a `.env`, the app still starts and shows a setup screen.

## Deployment
Pushing to `main` builds and deploys automatically via GitHub Actions. The Firebase web config is provided through repository secrets (`VITE_FB_*`). The GitHub Pages domain must be added under Firebase → Authentication → Authorized domains for email-link sign-in to work.

## Install on your phone
Open the site in Safari (iOS) or Chrome (Android) → Share → **Add to Home Screen**. It then runs like a native app and works offline.
