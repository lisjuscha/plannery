# TODO

Working notes for Plannery. Conventions: **code, comments and commit messages in English**;
user-facing strings in German (see the i18n item below).

## Repo / documentation
- [ ] Add **screenshots or a short walkthrough video** of the app to the README (Lisa's request).
- [ ] README: document the **Firestore region** of the project and that **offline persistence**
      uses `persistentLocalCache` + single-tab manager (started; complete the region note).
- [ ] Migrate remaining **German code comments → English** (incremental, mechanical).

## Internationalisation (DE/EN switch)
- [x] i18n engine (`src/i18n`, inline `t(de, en)`, device default) + Settings language switch.
- [x] Translated: shell (nav, header), Today, Habits, Overview, Settings, AccountGate,
      Diary, Closet, Reset, Money, Wellness; date formatting + affirmations + journal prompts.
- Intentionally left as stored data (raw, like closet item names): recipe tags, ingredient
  names, saved-session program names. A couple of number read-outs still use a `de-DE` locale
  (e.g. water litres) — cosmetic, revisit if wanted.

## Firebase hardening (from the login/Firebase audit — console steps for Lisa)
- [ ] Enable **App Check** (reCAPTCHA) for Firestore to block use outside the PWA.
- [ ] Restrict the Web **API key** to the `lisjuscha.github.io` HTTP referrer.
- [ ] Confirm **authorized domains** in Auth (lisjuscha.github.io + localhost).
- [ ] Keep `firestore.rules` as the source of truth (publish to console on change).
- [ ] Set a **budget alert** on the Firebase/GCP project (safety net, Spark stays free).

## Nice to have
- [x] **Account deletion** flow (delete all `users/{uid}` data + the auth account). In Settings.
- [ ] Security-rules tests against the **Firebase Local Emulator** in CI.

## Notes on repo structure (evaluated 2026-12-29)
Plannery hosts on **GitHub Pages**, with **no** Firebase Hosting, Storage, Functions or FCM.
So the Firebase-Hosting-specific suggestions do **not** apply: `firebase.json` hosting headers,
`.firebaserc`, `storage.rules`, `functions/`, `public/firebase-messaging-sw.js`, and Firebase
preview channels. The service worker is handled by `vite-plugin-pwa` (Workbox) with an in-app
update prompt, so the `sw.js` cache-header advice is already covered. `firestore.indexes.json`
is only needed if we switch to Firebase CLI deploys (not now — simple single-field queries).
