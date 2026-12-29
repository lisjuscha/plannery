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

### What it protects — and what it does not
Protects against: the hosting provider / database reading your content, other signed-in users, and anyone who gains read access to the stored data. It does **not** protect against: a compromised device, malicious code running in the page (XSS), a weak or guessed passphrase, or someone watching your screen. Structural fields (dates, categories, types) and metadata (that entries exist, timestamps, your email) stay visible so the app can function.

### Backup & format compatibility
- Encrypted-field format is versioned (marker `E1`); the key-wrapping format is versioned (`v2`, with a reader for the earlier parameter-less form).
- The JSON backup file carries `app`, `version` and `exportedAt`. **From the first deployment on, all previously produced backup versions remain importable** — new readers are added, old ones are kept. Newer/unknown versions are rejected with a clear message.
- Backup files contain the already-encrypted content, so they are only readable with your key.

## Tech
Vite · React · TypeScript · Tailwind CSS · React Router (HashRouter) · Firebase (email + password Auth + Firestore, offline-first) · vite-plugin-pwa. Deployed via GitHub Actions to GitHub Pages.

## Local development
```bash
npm install
cp .env.example .env   # fill in your Firebase web config
npm run dev
```
Without a `.env`, the app still starts and shows a setup screen.

## Deployment
Pushing to `main` builds and deploys automatically via GitHub Actions. The Firebase web config is provided through repository secrets (`VITE_FB_*`). Enable **Email/Password** under Firebase → Authentication → Sign-in method, and add the GitHub Pages domain under Firebase → Authentication → Authorized domains.

Auth model: one **master password** per user. The client derives two independent values from it — a Firebase sign-in secret (salt = email) and the local encryption key (separate salt) — so the provider only ever sees the sign-in secret, never the encryption key (Bitwarden-style). No Firebase Dynamic Links / email-link / Cordova are used.

## Install on your phone
Open the site in Safari (iOS) or Chrome (Android) → Share → **Add to Home Screen**. It then runs like a native app and works offline.
