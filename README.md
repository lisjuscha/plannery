# Plannery Atelier

Ein ästhetischer digitaler All-in-one-Planner als installierbare **PWA** — gehostet auf GitHub Pages, kostenlos, mit Cloud-Backup über Firebase (Free-Tier).

Module: **Heute**-Dashboard · Closet · Content · Wellness · Money · Mini-Reset · Diary.
Jede Nutzerin meldet sich mit ihrer E-Mail an und hat ihre eigenen, privaten Daten.

## Tech
Vite · React · TypeScript · Tailwind CSS · React Router (HashRouter) · Firebase (Auth + Firestore, offline-first) · vite-plugin-pwa.

## Lokal starten
```bash
npm install
cp .env.example .env   # Firebase-Werte eintragen (siehe unten)
npm run dev
```
Ohne `.env`-Werte startet die App trotzdem und zeigt einen Setup-Screen.

## Firebase einrichten (einmalig, gratis, ohne Kreditkarte)
1. Projekt anlegen auf https://console.firebase.google.com
2. **Authentication → Sign-in method → E-Mail/Passwort → „E-Mail-Link (passwortlos)" aktivieren.**
3. **Firestore Database** anlegen (Production-Modus).
4. Regeln aus `firestore.rules` übernehmen und veröffentlichen.
5. **Projekteinstellungen → Deine Apps → Web-App** registrieren, Config-Werte nach `.env` kopieren.
6. **Authentication → Settings → Authorized domains:** `localhost` und `<user>.github.io` hinzufügen.

## Deploy auf GitHub Pages
1. Repo auf GitHub anlegen (public) und pushen.
2. **Settings → Pages → Source: GitHub Actions.**
3. Die sechs `VITE_FB_*`-Werte als **Repository Secrets** hinterlegen (Settings → Secrets → Actions).
4. Push auf `main` → Workflow baut & deployt automatisch nach `https://<user>.github.io/plannery-atelier/`.

## Backup
Daten liegen automatisch in Firestore und kommen nach Login auf jedem Gerät zurück — auch nach „Browserdaten löschen". Zusätzlich: **Einstellungen → Backup** erlaubt Export/Import als JSON-Datei.

## Bewusst weggelassen
AI-Assistentin, E-Books, Billing/Paywall, rechtliche Seiten.
