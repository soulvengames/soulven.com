# Inhalte der Soulven-Website pflegen

Alle Texte, Bilder und Links der Website stehen in **`content/site.json`**, jeweils auf Englisch und Deutsch.
Die HTML-Seiten werden daraus erzeugt.

## Etwas ändern

1. `content/site.json` bearbeiten.
2. Im Hauptordner ausführen: `node build.mjs` (Node.js 18 oder neuer, keine weiteren Pakete nötig).
3. Die neu erzeugten Seiten ansehen und zusammen mit der JSON-Datei committen.

`node build.mjs --check` prüft nur, ohne Dateien zu schreiben. Bei Fehlern (fehlende Übersetzung,
unbekannter Link, unbekanntes Bild) nennt das Skript die Stelle und schreibt keine Seiten.

Die erzeugten Seiten (`index.html`, `industrial/`, `de/` usw.) bitte nicht von Hand ändern:
Beim nächsten Build werden sie überschrieben.

## Aufbau von `site.json`

| Abschnitt | Inhalt |
|-----------|--------|
| `site`    | Name, Webadresse, E-Mail-Adresse, Sprachen |
| `links`   | alle externen Links (Steam, YouTube, Discord, Formulare, Pressekit) |
| `images`  | alle Bilder: Datei, Größe und Bildbeschreibung in beiden Sprachen |
| `mail`    | vorbereitete E-Mail-Vorlagen der Kontakt-Buttons |
| `shared`  | Texte, die auf mehreren Seiten vorkommen: Navigation, Footer, Cookie-Banner, Kontaktbereiche |
| `pages`   | der Inhalt jeder Seite, in der Reihenfolge, in der er auf der Seite erscheint |

## Navigation: zwei Ebenen

`shared.navigation` trennt, was die Seite verlässt, von dem, was auf der Seite bleibt:

- `site.items` – Links auf **andere Seiten** (Unternehmen, Karriere). Sie stehen in der dunklen oberen Leiste,
  neben dem Umschalter Industrial/Games und der Sprachwahl.
- `onThisPage.industrial` und `onThisPage.games` – **Sprungziele innerhalb der Seite** (`"to": "#services"`).
  Sie stehen in der hellen Leiste „Auf dieser Seite“ direkt darunter und verlassen die Seite nie.
  `otherPages` (z. B. Creator-Programm) und `button` stehen rechts in dieser Leiste.
- `home` – die Links oben rechts auf der Startseite.

## Funktionen ein- und ausschalten

`site.features.quest` schaltet die „Soulven Quest“ (das kleine Erkundungsspiel mit Missionen) für die ganze
Website ein (`true`) oder aus (`false`). Danach `node build.mjs` ausführen. Die Texte der Quest stehen in
`shared.quest`. Der Fortschritt wird erst nach Klick auf „Quest starten“ gespeichert, nur im Browser-Tab
(`sessionStorage`, Schlüssel `soulven_quest`), und nicht an einen Server gesendet.

`site.features.rememberBranch` merkt sich, ob ein Besucher Industrial oder Games gewählt hat, und leitet ihn
beim nächsten Aufruf von soulven.com direkt dorthin, statt die Startseite mit der Auswahl noch einmal zu zeigen.
Gespeichert wird nur beim Klick auf eine der beiden Hälften der Startseite oder auf den Umschalter
Industrial/Games, und zwar im Browser des Besuchers (`localStorage`, Schlüssel `soulven_branch`, Wert
`industrial` oder `games`). Mit `soulven.com/?choose` erscheint die Auswahl trotzdem. Mit `false` ist die
Funktion aus.

## Texte und Sprachen

Ein Text ist entweder ein Paar

```json
"title": { "en": "Services", "de": "Leistungen" }
```

oder, wenn er in beiden Sprachen gleich ist (Namen, Zahlen), ein einfacher Text: `"name": "My Dear Emma"`.

## Formatierung in Texten

| Schreibweise | Ergebnis |
|--------------|----------|
| `**fett**` | fett |
| `==hervorgehoben==` | rot hervorgehoben |
| `[Linktext](page:privacy)` | Link auf eine eigene Seite, optional mit Sprungziel: `page:industrial#contact` |
| `[Linktext](link:steam.absinth)` | Link auf einen Eintrag aus `links` |
| `[Linktext](mail:pressInquiry)` | E-Mail-Link mit einer Vorlage aus `mail` |
| `{email}` | unsere E-Mail-Adresse |
| `{email:reveal}` | Schaltfläche „E-Mail anzeigen“ |
| `{call:deadline}` | Datum der aktuellen Bewerbungsrunde (wird automatisch berechnet) |
| `["Zeile 1", "Zeile 2"]` | Text mit Zeilenumbrüchen |

## Struktur und Gestaltung

- `templates/*.html` enthält das HTML-Gerüst jeder Seite. Platzhalter wie `{{t pages.games.hero.title}}`
  verweisen auf Einträge in `site.json`.
- Kopfbereich, Navigation, Footer und technische Seiteneinstellungen stehen in `build.mjs`.
- Farben und Layout stehen in `assets/css/soulven.css`.
- Bewegung und 3D (ohne fremde Bibliotheken, alles wird im Browser gezeichnet):
  - `assets/js/wireframe.js` – die drehbaren Linienmodelle. Im Template genügt
    `<canvas data-wireframe="gears">`; es gibt `gears`, `layers`, `network`, `vault` und `path`.
  - `assets/js/ambient.js` – die bewegte Trennlinie der Startseite, die Lichtpunkte auf den Games-Seiten
    und die leichte Neigung der Bilder.
  - `assets/js/quest.js` – die Soulven Quest.
  Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, sieht Standbilder statt Animationen.

Ein neuer Listeneintrag (z. B. eine weitere Leistung oder FAQ-Frage) braucht nur einen weiteren Eintrag in der
jeweiligen Liste in `site.json`. Ein ganz neuer Abschnitt braucht zusätzlich eine Stelle im passenden Template.
