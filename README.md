# 🏃 Dennis-App

Persönlicher Lebensplaner als eigene kleine 3D-Welt („Mein Veedel“): Habits, Journal, Routinen, Ziele, Listen, dazu Halbmarathon-Plan (21KÖLN, 9.5.2027), Gewicht, Kalorien, Garmin und Termine. Läuft als Web-App auf dem Homescreen.

## Aufbau
- `index.html` – Mein Veedel: Stile und Vorlage der Ansicht
- `veedel/app.js` – Logik, `speicher.js` – Gerät + Datenbank, `welt3d.js` – 3D-Welt, `laufzeit.js` – übersetzt die Vorlage in React, `start.js` – Login, `img/` – Symbole
- `klassik.html` – die bisherige App (Essen mit Barcode, ganzer Trainingsplan, Garmin-Verläufe), aus dem Veedel verlinkt
- `schema.sql`, `update_2.sql`, `update_3.sql` – Datenbank, in dieser Reihenfolge
- Es gibt keinen Build. Bei Änderungen in `veedel/` die Versionsnummer `?v=` in `index.html` erhöhen.

## Einrichtung

### 1. Datenbank (Supabase)
1. Supabase → Projekt `dennis-app` → links **SQL Editor** → Inhalt von `schema.sql` reinkopieren → **Run**. Danach genauso `update_2.sql` und `update_3.sql`.
2. **Authentication → Users → Add user → Create new user**: E-Mail + Passwort, Haken bei *Auto Confirm User*.
3. **Authentication → Sign In / Providers**: *Allow new users to sign up* **ausschalten**.

### 2. App veröffentlichen (GitHub Pages)
Repo **Settings → Pages** → Branch `main`, Ordner `/ (root)` → Save. Nach 1–2 Min. läuft die App unter `https://hauerbebe-cmyk.github.io/dennis-app/`.

### 3. Aufs iPhone
Link in **Safari** öffnen → Teilen → **Zum Home-Bildschirm** → einloggen.

## Woher die Daten kommen
- Garmin, Termine und Trainingsplan schreibt die GitHub Action im privaten Repo `garmin-dashboard` mehrmals täglich in die Datenbank.
- Claude schreibt jeden Vormittag die Coach-Notiz und passt Trainingstage an Termine an.
- Essen, Gewicht und „erledigt“-Haken trägst du in der App ein.

## Gut zu wissen
- Habits, Journal und Fotos liegen sofort auf dem Gerät und kurz danach in Supabase. Jeder Login sieht nur seine eigenen Einträge, der Foto-Speicher ist privat.
- Dieses Repo ist öffentlich: keine Fotos, Einträge oder Passwörter hier ablegen.
- Der Key in `config.js` darf öffentlich sein: Ohne Login sieht man nichts.
- Produktdaten für Barcode und Suche kommen von Open Food Facts.
- Kostenloses Supabase-Projekt pausiert nach ~1 Woche ohne Nutzung – bei täglicher Nutzung kein Thema.
