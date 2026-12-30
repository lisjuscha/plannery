# TODO

Working notes for Plannery. Conventions: **code, comments and commit messages in English**;
user-facing strings in German (see the i18n item below).

## Design — open discussion (with Lisa)
- [ ] Sit down properly on **colour palettes & aesthetic combos**: which combos make the final
      set, exact colours per palette (light + dark), how faithful to the reference pins.
      Candidates parked in `public/preview.html` (Blue Plum, Cherry Mauve, Azalea, Plum Noir,
      Soft Berry). App currently ships 7 palettes; nothing new goes live until approved.
- [ ] Same for **fonts** / decorative type: which script(s), where exactly they're used.

## Usage-feedback overhaul (Dec 2026) — shipped
Plan: `~/.claude/plans/keen-booping-sketch.md`. All packages live:
- [x] A — status bar / dynamic-island strip always the palette colour (solid header).
- [x] B — appearance (mode/palette/font/lang/prefs) synced to Firestore, hydrated on login.
- [x] C — liquid-glass nav rounder & glassier.
- [x] D — closet: on-device background removal (`removeBg.ts`) + tap item photo → Lightbox.
- [x] E — outfits rendered in a fixed figure layout (tops/dress/shoes/accessories).
- [x] F — goals moved to their own `/ziele` module (horizons, subtasks, progress, filters).
- [x] G — money: recurring entries (`recurringTx`) + carried-over/running balance.
- [x] H — tracker: year / month / week view switch.
- [x] I — meals: favourites + one-tap re-log of favourites/recent.
- [x] J — sport its own `/sport` module (moved out of Wellness) + starter workouts.
- [x] K — diary redesigned as a Cove-style masonry feed with photos, search, filter chips.
- [ ] Follow-ups to confirm on device: materialise-recurring dedup across months; reset-routine
      presets (only workout presets seeded so far); verify photo-heavy diary stays under the
      1-MiB doc limit.

## Repo / documentation
- [ ] Add **screenshots or a short walkthrough video** of the app to the README — deferred by
      Lisa until the app is truly final and we're happy with it.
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

## Firebase hardening
- [x] Restrict the Web **API key** to the `lisjuscha.github.io` (+ `localhost`) HTTP referrer.
- [x] **Authorized domains** confirmed (lisjuscha.github.io + localhost + defaults present).
- [x] Keep `firestore.rules` as the source of truth (publish to console on change).
- [~] **App Check** — skipped on purpose: reCAPTCHA Classic/v3 is discontinued by Google, and
      Fraud Defense (reCAPTCHA Enterprise) is overkill for a private app. Protection already
      rests on per-user rules + E2E encryption + the referrer-restricted key.
- [~] **Budget alert** — N/A on the Spark plan (no billing; usage just stops at the free quota).
      Only relevant if ever upgraded to Blaze.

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
