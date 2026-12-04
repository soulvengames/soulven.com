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

Ein neuer Listeneintrag (z. B. eine weitere Leistung oder FAQ-Frage) braucht nur einen weiteren Eintrag in der
jeweiligen Liste in `site.json`. Ein ganz neuer Abschnitt braucht zusätzlich eine Stelle im passenden Template.
