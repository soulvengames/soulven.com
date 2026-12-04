# Inhalte der Soulven-Website pflegen

Alle Texte, Bilder und Links der Website stehen in **`content/site.json`**, jeweils auf Englisch und Deutsch.
Die HTML-Seiten werden daraus erzeugt.

## Etwas ändern

1. `content/site.json` bearbeiten.
2. Im Hauptordner ausführen: `node build.mjs` (Node.js 18 oder neuer, keine weiteren Pakete nötig).
3. Die neu erzeugten Seiten ansehen und zusammen mit der JSON-Datei committen.

`node build.mjs --check` prüft nur, ohne Dateien zu schreiben. Bei Fehlern (fehlende Übersetzung,
unbekannter Link, unbekanntes Bild) nennt das Skript die Stelle und schreibt keine Seiten.

Die erzeugten Seiten (`index.html`, `worlds/`, `consulting/`, `blog/`, `careers/`, `de/` usw.) bitte nicht von Hand
ändern: Beim nächsten Build werden sie überschrieben.

## Aufbau von `site.json`

| Abschnitt | Inhalt |
|-----------|--------|
| `site`    | Name, Webadresse, E-Mail-Adresse, Sprachen |
| `links`   | alle externen Links (Steam, YouTube, Discord, Formulare, Pressekit) |
| `images`  | alle Bilder: Datei, Größe und Bildbeschreibung in beiden Sprachen |
| `mail`    | vorbereitete E-Mail-Vorlagen der Kontakt-Buttons |
| `shared`  | Texte, die auf mehreren Seiten vorkommen: Navigation, Footer, Cookie-Banner, Kontaktbereiche |
| `pages`   | der Inhalt jeder Seite, in der Reihenfolge, in der er auf der Seite erscheint |

## Seiten und Adressen

| Seite | Adresse | Inhalt in `site.json` |
|-------|---------|-----------------------|
| Startseite | `/` | `pages.home` |
| Privatkunden | `/worlds/` | `pages.worlds` |
| Spielseite My Dear Emma | `/worlds/my-dear-emma/` | `pages.gameMyDearEmma` |
| Geschäftskunden | `/consulting/` | `pages.consulting` |
| Stellen (eine Seite je Stelle) | `/careers/<slug>/` | `pages.careers.openRoles` |
| Insights (Übersicht und Artikel) | `/blog/`, `/blog/<slug>/` | `pages.blog` |
| Creator-Programm, Join, Discord-Regeln, Rechtliches | wie bisher | `pages.creators` usw. |

Die alten Adressen `/industrial/`, `/games/`, `/company/` und `/careers/` leiten auf die neuen Seiten weiter.
Die Weiterleitungen stehen in `build.mjs` unter `REDIRECTS`.

**Neuer Artikel:** in `pages.blog.articles` einen Eintrag ergänzen (der neueste steht oben). `slug` wird zur
Adresse, `isoDate` ist das Datum in der Form `2026-02-05`. Die Seite `/blog/<slug>/` entsteht beim Build.

**Foto zu einem Artikel:** Datei als echtes JPG nach `images/blog/<slug>.jpg` legen (Querformat, am besten
1600 px breit), in `images` einen Eintrag mit Datei, Breite, Höhe und Bildbeschreibung (`alt`, beide Sprachen)
anlegen und im Artikel `"image": "<Name des Eintrags>"` ergänzen. Die Karten schneiden das Foto auf 16:9 zu;
`"imageFocus": "right"` (oder `left`, `top`, `bottom`) legt fest, welcher Teil dabei sichtbar bleibt. Auf der
Artikelseite steht das Foto unbeschnitten über dem Text. Ohne `image` zeigt die Karte das gezeichnete Cover.

**Neue Stelle:** in `pages.careers.openRoles` einen Eintrag mit eigenem `slug` und `mail` ergänzen und in
`mail.templates` die passende Bewerbungs-E-Mail anlegen. Die Karte auf der Geschäftskunden-Seite und die Seite
`/careers/<slug>/` entstehen beim Build.

## Kopfbereich und Navigation

- Die beiden Bereiche heißen für Besucher **Geschäftskunden** und **Privatkunden**. Ihre Adressen und ihre Namen
  in `site.json` sind unverändert `/consulting/` (`consulting`) und `/worlds/` (`worlds`).
- `shared.header` – die obere Leiste: Logo, Umschalter Geschäftskunden/Privatkunden (`branches`) und Sprachwahl.
  Den Button „Termin buchen“ (öffnet die E-Mail-Vorlage `mail.templates.bookMeeting`) zeigt nur der
  Geschäftskundenbereich.
- `shared.navigation.onThisPage.worlds` und `.consulting` – **Sprungziele innerhalb der Seite**
  (`"to": "#services"`). Sie stehen in der Leiste direkt unter dem Kopfbereich und verlassen die Seite nie.
  `otherPages` (z. B. Creator-Programm) und `button` stehen rechts in dieser Leiste. `label` („Auf dieser Seite“)
  wird nicht angezeigt; Screenreader nutzen es als Namen der Leiste.
- `shared.footer` – die Spalten des Footers. Die Social-Media-Links kommen aus `links.social`, ihre Namen aus
  `shared.social.networks`.

## Funktionen ein- und ausschalten

`site.features.quest` schaltet die „Soulven Quest“ (das kleine Erkundungsspiel mit Missionen) für die ganze
Website ein (`true`) oder aus (`false`). Danach `node build.mjs` ausführen. Die Texte der Quest stehen in
`shared.quest`. Der Fortschritt wird erst nach Klick auf „Quest starten“ gespeichert, nur im Browser-Tab
(`sessionStorage`, Schlüssel `soulven_quest`), und nicht an einen Server gesendet.

`site.features.rememberBranch` ist **an** (`true`): Die Website merkt sich, ob ein Besucher Geschäftskunden
oder Privatkunden gewählt hat, und leitet ihn beim nächsten Besuch von soulven.com direkt in diesen Bereich.
- Gespeichert wird nur beim Klick auf eine der beiden Hälften der Startseite oder auf den Umschalter im
  Kopfbereich, und zwar im Browser des Besuchers (`localStorage`, Schlüssel `soulven_branch`, Wert `consulting`
  oder `worlds`). An einen Server wird nichts gesendet.
- Weitergeleitet wird nur, wer von außen auf die Startseite kommt (Adresse eingetippt, Lesezeichen, fremder
  Link). Links innerhalb der Website öffnen die Startseite weiterhin, ebenso `soulven.com/?choose`.
- Dieser Eintrag gehört in die Datenschutzerklärung. Mit `false` ist die Funktion aus.

## Formular „Angebot anfragen“ und „Termin buchen“

Beides sendet nichts an einen Server und speichert nichts. Das Formular auf der Geschäftskunden-Seite schreibt die
Eingaben in eine vorbereitete E-Mail und öffnet das E-Mail-Programm des Besuchers; abgeschickt wird erst dort.
Die Auswahllisten (Projektart, Zusammenarbeit, Budgetrahmen) stehen in `pages.consulting.contact.form`.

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
| `[Linktext](page:privacy)` | Link auf eine eigene Seite, optional mit Sprungziel: `page:consulting#contact` |
| `[Linktext](link:steam.absinth)` | Link auf einen Eintrag aus `links` |
| `[Linktext](mail:pressInquiry)` | E-Mail-Link mit einer Vorlage aus `mail` |
| `{email}` | unsere E-Mail-Adresse |
| `{email:reveal}` | Schaltfläche „E-Mail anzeigen“ |
| `{call:deadline}` | Datum der aktuellen Bewerbungsrunde (wird automatisch berechnet) |
| `["Zeile 1", "Zeile 2"]` | Text mit Zeilenumbrüchen |

## Struktur und Gestaltung

- `templates/*.html` enthält das HTML-Gerüst jeder Seite. Platzhalter wie `{{t pages.worlds.hero.title}}`
  verweisen auf Einträge in `site.json`. `job.html` und `article.html` sind die Vorlagen für alle Stellen- und
  Artikelseiten. `templates/partials/` enthält Abschnitte, die auf mehreren Seiten stehen (Insights, Presse);
  sie werden mit `{{include insights}}` eingebunden.
- Kopfbereich, Navigation, Footer und technische Seiteneinstellungen stehen in `build.mjs`. Dort steht bei
  jeder Seite auch ihr Farbschema: `dark`, `light` oder `auto` (folgt der Systemeinstellung des Besuchers).
  Privatkunden ist immer dunkel, Geschäftskunden immer hell, die Startseite `auto`.
- Farben, Schriften und Layout stehen in `assets/css/soulven.css`. Die Werte am Anfang der Datei (Markenfarbe
  `#15A1A1`, dunkles und helles Schema, Abstände, Radien) entsprechen dem Designsystem „Soulven Relaunch“.
  Ein einzelner Abschnitt kann mit `data-theme="dark"` oder `data-theme="light"` vom Schema der Seite abweichen.
- Schriften: Inter und JetBrains Mono, selbst gehostet in `assets/fonts/` (Lizenzen in `LICENSES.txt`).
- Icons: Lucide, als SVG-Dateien in `assets/icons/` (Lizenz in `LICENSE.txt`). Im Template: `{{icon mail}}`.
  Ein weiteres Icon braucht nur seine SVG-Datei in diesem Ordner.
- Bewegung und 3D (ohne fremde Bibliotheken, alles wird im Browser gezeichnet):
  - `assets/js/wireframe.js` – die drehbaren Linienmodelle. Im Template genügt
    `<canvas data-wireframe="gears">`; es gibt `gears`, `layers`, `network`, `vault` und `path`.
  - `assets/js/ambient.js` – die bewegte Trennlinie der Startseite, die Lichtpunkte auf den Privatkunden-Seiten
    und die leichte Neigung der Bilder.
  - `assets/js/quest.js` – die Soulven Quest.
  Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, sieht Standbilder statt Animationen.

Ein neuer Listeneintrag (z. B. eine weitere Leistung oder FAQ-Frage) braucht nur einen weiteren Eintrag in der
jeweiligen Liste in `site.json`. Ein ganz neuer Abschnitt braucht zusätzlich eine Stelle im passenden Template.
