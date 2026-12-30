# 🏃 Dennis-App

Persönlicher Lebensplaner als kleines 3D-Köln, das dem echten Wetter folgt und bei jedem geschafften Habit heller wird: Habits, Journal und ein Board für alles andere, also Sport, ToDos, Finanzen, Kochen, Lesen, Musik, Hobbys, Listen, Köln, Rezepte, Ideen, Essen und ein Vision Board. Läuft als Web-App auf dem Homescreen.

## Aufbau
- `index.html` – Rahmen der App
- `app/app.js` – Logik, Heute, Habits, Journal, Woche, Routinen, `app/stil.css` – Aussehen in Hell und Dunkel
- `app/welt.js` – 3D-Köln mit Sonnenstand und Wetter, `app/wetter.js` – Wetter für Köln von [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- `app/leben.js` – das Board, ToDos und Ideen
- `app/sport.js` – Wettbewerbe, Trainingsplan zum Anpassen, Garmin-Werte, Finanzen
- `app/garmin.js` – Garmin-Werte einzeln: Einschätzung, Gründe, Verlauf. Die Daten dafür baut `build.py` im Repo `garmin-dashboard`
- `app/medien.js` – Bücher, Rätsel, Konzerte und Alben. Daten von [Open Library](https://openlibrary.org/), [MusicBrainz](https://musicbrainz.org/) und dem [Cover Art Archive](https://coverartarchive.org/), höchstens eine MusicBrainz-Anfrage pro Sekunde
- `app/konzerte.js` – Konzerte in Köln aus dem Repo [koeln-konzert-tracker](https://github.com/hauerbebe-cmyk/koeln-konzert-tracker), liest dessen `known_events.json` und `status.json`. Neue meldet die Datenbank alle 10 Minuten aus `neu.json` (`update_6.sql`)
- `app/essen.js` – Essen eintippen, scannen oder schätzen. Ohne Netz warten Einträge auf dem Gerät. `app/lebensmittel.js` – Richtwerte und Suche bei [Open Food Facts](https://world.openfoodfacts.org/), nutzt auch `klassik.html`
- `app/hobbys.js` – Hobbys nach Zeit und Kategorie, Bildschirmzeit, freie Listen
- `app/merken.js` – Rezepte, Vision Board und Geteiltes aus anderen Apps (iPhone-Kurzbefehl ruft `merken` in der Datenbank auf, siehe `update_4.sql`)
- `app/koeln.js` – Orte in Köln mit Import aus Google Takeout
- `app/bahn.js` – S12 und S19 ab Lövenich bildlich, mit Zugposition. Abfahrten und Zuglauf von [Transitous](https://transitous.org/sources/), nur bei sichtbarer Seite und höchstens einmal pro Minute
- `app/anlass.js` – besondere Tage in der 3D-Szene: Silvester, Karneval, Advent, Geburtstag, Spieltage
- `app/stadt.js` – Stadion und alles, was mit guten Wochen dazukommt
- `app/betze.js` – Spiele aus dem Kalender
- `app/fokus.js` – Fokuszeit und Stadtwald
- `app/sammeln.js` – die Sammlung zur Fokuszeit, alle Stücke und wie sie gezeichnet werden (nur hinten anhängen)
- `app/fuellen.js` – was noch leer ist, und viele Einträge auf einmal einfügen
- `app/lohn.js` – Lichter, Wünsche, Lostopf
- `app/rueck.js` – Wochenrückblick, Zusammenhänge, Sicherung
- `app/finden.js` – ein Feld für alles und die Suche
- `app/moment.js` – Blick aufs Haus, Seitenübergänge
- `app/rad.js` – Lebensrad, einmal die Woche acht Bereiche einschätzen
- `app/runden.js` – Routinen, Schritt für Schritt, mit Habits und Journal verbunden
- `app/journal.js` – Journal in kleinen Schritten, morgens mit Highlight und Dank, abends mit ToDos für morgen, speichert von selbst
- `app/statistik.js` – kurze Übungen mit Uhr, Habits, die sich selbst abhaken oder einen Wert brauchen, und die Statistik
- `app/kochen.js` – Kochen: Jahresplan, Gerichte, Einkauf, Gewürze, Utensilien, Kochlog
- `app/kochideen.js` – vegane Gerichtideen je Küche
- `app/erinnern.js` und `sw.js` – Erinnerungen aufs Handy, verschickt alle 5 Minuten aus der Datenbank (`update_4.sql`). `sw.js` hält die App außerdem auf dem Gerät bereit, damit sie ohne Netz startet
- `app/speicher.js` – Gerät und Datenbank, `app/start.js` – Login
- `klassik.html` – die ältere Ansicht, nicht mehr verlinkt
- `schema.sql`, `update_2.sql`, `update_3.sql`, `update_4.sql`, `update_5.sql`, `update_6.sql` – Datenbank, in dieser Reihenfolge
- Es gibt keinen Build. Bei Änderungen in `app/` die Versionsnummer `?v=` in `index.html` erhöhen.

## Einrichtung

### 1. Datenbank (Supabase)
1. Supabase → Projekt `dennis-app` → links **SQL Editor** → Inhalt von `schema.sql` reinkopieren → **Run**. Danach genauso `update_2.sql`, `update_3.sql`, `update_4.sql`, `update_5.sql` und `update_6.sql`.
2. **Authentication → Users → Add user → Create new user**: E-Mail + Passwort, Haken bei *Auto Confirm User*.
3. **Authentication → Sign In / Providers**: *Allow new users to sign up* **ausschalten**.

### 2. App veröffentlichen (GitHub Pages)
Repo **Settings → Pages** → Branch `main`, Ordner `/ (root)` → Save. Nach 1–2 Min. läuft die App unter `https://hauerbebe-cmyk.github.io/dennis-app/`.

### 3. Aufs iPhone
Link in **Safari** öffnen → Teilen → **Zum Home-Bildschirm** → einloggen.

## Woher die Daten kommen
- Garmin, Termine und Trainingsplan schreibt die GitHub Action im privaten Repo `garmin-dashboard` mehrmals täglich in die Datenbank.
- Trainingstage, die du in der App änderst, stehen in `plan_edits`. Die Action überschreibt sie nicht.
- Claude schreibt jeden Vormittag die Coach-Notiz und passt Trainingstage an Termine an.
- Essen, Gewicht und „erledigt“-Haken trägst du in der App ein.

## Gut zu wissen
- Habits, Journal und Fotos liegen sofort auf dem Gerät und kurz danach in Supabase. Jeder Login sieht nur seine eigenen Einträge, der Foto-Speicher ist privat.
- Dieses Repo ist öffentlich: keine Fotos, Einträge oder Passwörter hier ablegen.
- Der Key in `config.js` darf öffentlich sein: Ohne Login sieht man nichts.
- Produktdaten für Barcode und Suche kommen von Open Food Facts.
- Kostenloses Supabase-Projekt pausiert nach ~1 Woche ohne Nutzung – bei täglicher Nutzung kein Thema.
