# 🏃 Dennis-App

Persönlicher Lebensplaner als kleines 3D-Köln, das dem echten Wetter folgt und bei jedem geschafften Habit heller wird: Habits, Journal, Routinen, Ziele, Listen, dazu Halbmarathon-Plan (21KÖLN, 9.5.2027), Gewicht, Kalorien, Garmin und Termine. Läuft als Web-App auf dem Homescreen.

## Aufbau
- `index.html` – Rahmen der App
- `app/app.js` – Logik und alle Ansichten, `app/stil.css` – Aussehen in Hell und Dunkel
- `app/welt.js` – 3D-Köln mit Sonnenstand und Wetter, `app/wetter.js` – Wetter für Köln von [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- `app/kochen.js` – Kochen: Jahresplan, Gerichte, Einkauf, Gewürze, Utensilien, Kochlog
- `app/kochideen.js` – vegane Gerichtideen je Küche
- `app/erinnern.js` und `sw.js` – Erinnerungen aufs Handy, verschickt alle 5 Minuten aus der Datenbank (`update_4.sql`)
- `app/speicher.js` – Gerät und Datenbank, `app/start.js` – Login
- `klassik.html` – die ältere Ansicht (Essen mit Barcode, ganzer Trainingsplan, Garmin-Verläufe), aus der App verlinkt
- `schema.sql`, `update_2.sql`, `update_3.sql`, `update_4.sql` – Datenbank, in dieser Reihenfolge
- Es gibt keinen Build. Bei Änderungen in `app/` die Versionsnummer `?v=` in `index.html` erhöhen.

## Einrichtung

### 1. Datenbank (Supabase)
1. Supabase → Projekt `dennis-app` → links **SQL Editor** → Inhalt von `schema.sql` reinkopieren → **Run**. Danach genauso `update_2.sql`, `update_3.sql` und `update_4.sql`.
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
