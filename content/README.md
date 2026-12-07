# Inhalte der Soulven-Website pflegen

Alle Texte, Bilder und Links der Website stehen in **`content/site.json`**, jeweils auf Englisch und Deutsch.
Die HTML-Seiten werden daraus erzeugt.

## Etwas ändern

1. `content/site.json` bearbeiten.
2. Im Hauptordner ausführen: `node build.mjs` (Node.js 18 oder neuer, keine weiteren Pakete nötig).
3. Die neu erzeugten Seiten ansehen und zusammen mit der JSON-Datei committen.

`node build.mjs --check` prüft nur, ohne Dateien zu schreiben. Bei Fehlern (fehlende Übersetzung,
unbekannter Link, unbekanntes Bild) nennt das Skript die Stelle und schreibt keine Seiten.

Die erzeugten Seiten (`index.html`, `business/`, `consumer/`, `blog/`, `careers/`, `press/`, `de/` usw.) bitte nicht von Hand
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
| Geschäftskunden | `/business/` | `pages.business` |
| Privatkunden | `/consumer/` | `pages.consumer` |
| Spielseite My Dear Emma | `/consumer/my-dear-emma/` | `pages.gameMyDearEmma` |
| Karriere (Übersicht und eine Seite je Stelle) | `/careers/`, `/careers/<slug>/` | `pages.careers` |
| Presse | `/press/` | `pages.press` |
| Blog (Übersicht und Artikel) | `/blog/`, `/blog/<slug>/` | `pages.blog` |
| Creator-Programm, Join, Discord-Regeln, Rechtliches | wie bisher | `pages.creators` usw. |

Die deutschen Seiten haben dieselben Adressen unter `/de/`, zum Beispiel `/de/business/`. Karriere, Presse und
Blog gehören zu keinem der beiden Bereiche; sie stehen als eigene Links im Kopfbereich und im Footer.

Die alten Adressen `/consulting/`, `/worlds/`, `/industrial/`, `/games/` und `/company/` leiten auf die neuen
Seiten weiter. Die Weiterleitungen stehen in `build.mjs` unter `REDIRECTS`.

**Neuer Artikel:** in `pages.blog.articles` einen Eintrag ergänzen (der neueste steht oben). `slug` wird zur
Adresse, `isoDate` ist das Datum in der Form `2026-02-05`. Die Seite `/blog/<slug>/` entsteht beim Build.

**Foto zu einem Artikel:** Datei als echtes JPG nach `images/blog/<slug>.jpg` legen (Querformat, am besten
1600 px breit), in `images` einen Eintrag mit Datei, Breite, Höhe und Bildbeschreibung (`alt`, beide Sprachen)
anlegen und im Artikel `"image": "<Name des Eintrags>"` ergänzen. Die Karten schneiden das Foto auf 16:9 zu;
`"imageFocus": "right"` (oder `left`, `top`, `bottom`) legt fest, welcher Teil dabei sichtbar bleibt. Auf der
Artikelseite steht das Foto unbeschnitten über dem Text. Ohne `image` zeigt die Karte das gezeichnete Cover.

**Neue Stelle:** in `pages.careers.openRoles` einen Eintrag mit eigenem `slug` und `mail` ergänzen und in
`mail.templates` die passende Bewerbungs-E-Mail anlegen. Die Karte auf der Karriere-Seite und die Seite
`/careers/<slug>/` entstehen beim Build.

## Kopfbereich und Navigation

- Die beiden Bereiche heißen **Geschäftskunden** (`business`, englisch „Business“) und **Privatkunden**
  (`consumer`, englisch „Consumer“).
- `shared.header` – die obere Leiste: Logo, Umschalter Geschäftskunden/Privatkunden (`branches`), die Links
  Karriere, Blog und Presse (`links`) und die Sprachwahl. Auf der Startseite fehlt der Umschalter, weil dort die
  beiden Hälften der Seite diese Aufgabe haben. Der Button „Termin buchen“ in der oberen Leiste ist entfernt.
  Er kommt im Geschäftskundenbereich zurück, wenn `shared.header.bookMeeting` wieder gesetzt wird:
  `{ "label": { "en": "Book meeting", "de": "Termin buchen" }, "to": "mail:bookMeeting" }`.
- `shared.navigation.onThisPage.business` und `.consumer` – **Sprungziele innerhalb der Seite**
  (`"to": "#services"`). Sie stehen in der Leiste direkt unter dem Kopfbereich und verlassen die Seite nie.
  `otherPages` (z. B. Creator-Programm) und `button` stehen rechts in dieser Leiste. `label` („Auf dieser Seite“)
  wird nicht angezeigt; Screenreader nutzen es als Namen der Leiste.
- `shared.footer` – die Spalten des Footers. Die Social-Media-Links kommen aus `links.social`, ihre Namen aus
  `shared.social.networks`.
- `shared.footer.membership` – die Zeile „Mitglied im game“ mit Logo unter den Social-Media-Links. `showOn` nennt,
  wo sie erscheint: Seitennamen (`home`) und Bereiche (`business`, `consumer`). Ohne den Eintrag entfällt die Zeile.
- `shared.network` – der Abschnitt „Wofür wir stehen“ (Werte, game-Verband, Games Hub Frankfurt). Er steht auf der
  Startseite nach dem Blog und am Ende der Privatkunden-Seite; eingebunden wird er in der Vorlage mit
  `{{include network}}`. Die Blog-Vorschau („Bleib auf dem Laufenden“, `{{include insights}}`) steht nur noch auf der Startseite.
  Die Logos stehen unter `images` (`partnerGame`, `partnerWifoe`, `partnerKompass`), die Dateien in `images/partners/`.

## Funktionen ein- und ausschalten

`site.features.quest` schaltet die „Soulven Quest“ (das kleine Erkundungsspiel mit Missionen) für die ganze
Website ein (`true`) oder aus (`false`). Danach `node build.mjs` ausführen. Die Texte der Quest stehen in
`shared.quest`. Der Fortschritt wird erst nach Klick auf „Quest starten“ gespeichert, nur im Browser-Tab
(`sessionStorage`, Schlüssel `soulven_quest`), und nicht an einen Server gesendet.

Das Fenster der Quest lässt sich immer wegklappen, ohne die Quest zu beenden: mit dem ×-Knopf oben rechts
(„Minimieren“, `shared.quest.panel.minimize`), mit einem Klick daneben oder mit Escape. Auf dem Handy nimmt es
höchstens gut die Hälfte des Bildschirms ein und klappt beim Scrollen der Seite von selbst weg.

**Begrüßung der Quest:** Wer den Quest-Button nicht anklickt, sieht nach 30 Sekunden eine Sprechblase
(„Hi, ich bin Yobi!“) und 30 Sekunden später eine zweite („Bereit für ein paar Quests?“), danach keine mehr. Die
Texte stehen in `shared.quest.greeting`. Dass die Sprechblasen gezeigt wurden, merkt sich der Browser-Tab
(`sessionStorage`, Schlüssel `soulven_quest_hello`, Wert `1` oder `2`) und nur nach Zustimmung im Cookie-Hinweis
zusätzlich dauerhaft (`localStorage`, gleicher Schlüssel); gesendet wird nichts. Ohne Zustimmung erscheint die
Begrüßung deshalb bei einem späteren Besuch erneut. Solange die Cookie-Frage offen ist, startet die Begrüßung nicht
und es wird nichts gespeichert.

**Yobi (Belohnung nach der letzten Mission):** Sind alle Missionen erfüllt, wird aus dem Quest-Knopf der frei
schwebende Geist Yobi. Er erzählt im Geschäftskunden- und im Privatkundenbereich je zehn Fakten in Sprechblasen
und verschwindet dort nach dem zehnten. Antippen schaltet ihn stumm, gedrückt halten (oder Escape, oder
„Ausblenden“ in der Blase) blendet ihn bis zur nächsten Seite aus. Alle Texte stehen in `shared.quest.yobi`:

- `facts.business` und `facts.consumer`: je Fakt `id`, `text`, optional `source` (Link „Quelle“) und optional
  `at` (id eines Seitenabschnitts, zu dem der Fakt passt; er kommt dann zuerst, wenn dieser Abschnitt im Bild ist).
  Die `id` eines Fakts nach der Veröffentlichung nicht mehr ändern: An ihr erkennt der Browser, was schon gesagt
  wurde. Ein neuer Fakt bekommt eine neue `id`.
- Die Zahlen stammen überwiegend aus 2026. Bitte einmal im Jahr durchsehen und veraltete Fakten ersetzen.
- Fakten nennen keine anderen Unternehmen und Produkte.

Was Yobi gesagt hat und ob er stumm ist, steht im Browser-Tab (`sessionStorage`, Schlüssel `soulven_yobi`) und
nur nach Zustimmung im Cookie-Hinweis zusätzlich dauerhaft (`localStorage`, gleicher Schlüssel). Gespeichert werden
die Kennungen der Fakten, nichts über die Person; gesendet wird nichts. Wird die Zustimmung widerrufen („Ablehnen“
in den Cookie-Einstellungen), löscht die Website die dauerhaften Einträge zu Yobi und zur Begrüßung sofort. Der
Cookie-Hinweis (`shared.consentBanner.text`) nennt dieses Merken ausdrücklich; der Satz muss dort stehen bleiben. Yobis Farbe richtet sich nach dem Hintergrund, über dem
er schwebt.

**Datenschutzerklärung:** Alle Einträge, die die Website selbst im Browser ablegt (`cookie_consent`, `soulven_lang`,
`soulven_quest`, `soulven_quest_hello`, `soulven_yobi`), stehen in der Tabelle in Abschnitt 4.1 und sind in
Abschnitt 4.2 erklärt (`pages.privacy.sections`). Kommt ein Eintrag hinzu, fällt einer weg oder ändert sich, was
gespeichert wird, müssen Tabelle und Abschnitt 4.2 mit angepasst werden.

`site.features.rememberBranch` ist **aus** (`false`): Die Startseite erscheint bei jedem Besuch, und es wird
nichts über die Wahl des Bereichs gespeichert. Ein Eintrag `soulven_branch` aus früheren Besuchen wird beim
nächsten Seitenaufruf gelöscht. Mit `true` würde sich die Website wieder merken, ob ein Besucher Geschäftskunden
oder Privatkunden gewählt hat (im `localStorage` des Browsers), und ihn beim nächsten Besuch direkt dorthin
leiten; das gehörte dann in die Datenschutzerklärung.

Das Logo oben links führt von jeder Seite zur Startseite.

## Bilderwechsel (Privatkunden-Seite)

Das Modul „Im Fokus“ und die Karten unter „Showcases & Spiele“ zeigen mehrere Bilder im Wechsel, mit Punkten
und einer Pause-Taste auf dem Bild.
- `slides` nennt Bilder aus `images` (in dieser Reihenfolge). `slidesFolder` nennt zusätzlich einen Ordner:
  Jede JPG- oder PNG-Datei darin kommt automatisch dazu, sortiert nach Dateiname. Breite und Höhe liest das
  Build-Skript selbst aus. Neue Bilder also nur in den Ordner legen (`images/games/my-dear-emma/`,
  `images/games/persevera/`, `images/games/absinth/`) und `node build.mjs` ausführen.
- Dateien, die nur auf `.jpg` umbenannt wurden (AVIF, WebP), meldet das Skript als Problem.
- Im Fokus wechselt alle 5 Sekunden. Die Showcase-Karten wechseln nacheinander, alle 4 Sekunden eine
  (`data-slideshow-interval` in `templates/consumer.html`). Karten mit nur einem Bild bleiben stehen.
- Der Wechsel pausiert, solange die Maus auf dem Bild liegt, und startet bei „Bewegung reduzieren“ gar nicht.
- Die Beschriftungen der Punkte stehen in `shared.slideshow`.
- Hat ein Spiel noch kein Bild (`slides` leer, Ordner leer), zeigt die Karte den Namen auf einer gezeichneten
  Fläche. Für Trash Phonk ist das der Ordner `images/games/trash-phonk/`.

**Plattformen:** `platforms` bei einem Spiel nennt, wofür es erhältlich ist (`windows`, `android`). Name und Symbol
jeder Plattform stehen in `shared.platforms.items`; das Symbol ist ein Dateiname aus `assets/icons/`.

**Förderhinweis:** Die Hinweise stehen in `shared.funding` (zum Beispiel `bmftr`, `wibankPrototype`): `image` ist
ein Bild aus `images`, `text` eine optionale Zeile über dem Logo, `padded` gibt Logos ohne eigenen Rand einen weißen
Rand. Ein Spiel nennt seinen Hinweis im Feld `funding`; er erscheint dann unter der Beschreibung der Spielkarte.
Bei My Dear Emma steht er zusätzlich im Infokasten der Spielseite (`pages.gameMyDearEmma.info.funding`). Die Logos
liegen in `images/partners/` und dürfen nicht beschnitten oder umgefärbt werden.

## Browser-Symbol (Favicon)

Die Dateien liegen in `images/favicon/`: `favicon.ico` und `favicon-*.png` (weißer Geist auf schwarzer, abgerundeter
Kachel, ohne Rand) für Browser-Tabs, `apple-touch-icon.png` und `web-app-manifest-*.png` (offizielles Icon auf
schwarzem Quadrat) für Startbildschirme. Welche Datei wofür dient, steht in `images` (`favicon`, `faviconPng`,
`faviconLarge`, `appleTouchIcon`, `webManifest`). Browser merken sich das alte Symbol oft tagelang.

Das Modul „Ausgewählte Arbeiten“ der Geschäftskunden-Seite ist derzeit ausgebaut. Seine Texte stehen weiter in
`pages.business.references`; angezeigt werden sie erst wieder, wenn der Abschnitt in `templates/business.html`
zurückkommt.

## Geschäftskunden-Seite: Angebotswechsel und Symbole

Im ersten Modul wechseln drei Einträge: „Systeme verbinden“, „Fachanwendungen bauen“ und „Abläufe automatisieren“
(`pages.business.hero.offers`, je `name` für den Reiter, `title` für die große Überschrift und `text` für den
Fließtext). Überschrift und Text wechseln gemeinsam; die Zahl der Einträge ist frei. Jeder Eintrag bleibt 8 Sekunden (`data-offer-interval` in `templates/business.html`), der Balken unter dem
Reiter zeigt die Zeit. Der Wechsel wartet, solange Maus oder Tastaturfokus auf dem Block liegen; per Klick oder
Pfeiltasten wechselt man von Hand. Bei „Bewegung reduzieren“ wechselt nur der Klick.

Darunter folgen „Situationen aus Ihrem Alltag“ (`pages.business.situations`: `title` und `items` mit je `title` und
`text`), die fünf Anwendungsfälle (`pages.business.services.items`) und die Fachgebiete unter „Womit wir umsetzen“
(`pages.business.services.additional`).

Die Symbole der Anwendungsfälle bewegen sich in einer ruhigen Schleife, solange ihre Karte im Bild ist
(Gehirn: Signale, Server: Statuslichter, Smartphone: Antippen usw.). Die Regeln stehen in
`assets/css/soulven.css` unter „Animated icons“. Bei „Bewegung reduzieren“ stehen sie still.

## Links, die die Website verlassen

Das Build-Skript kennzeichnet jeden Link, der nicht auf soulven.com führt: Er öffnet in einem neuen Tab, bekommt
ein kleines Symbol hinter dem Text und für Screenreader den Hinweis aus `shared.externalLink.hint`. Dafür ist in
den Texten nichts zu tun. Ausgenommen sind Microsoft-Formulare (Creator-Bewerbung), sie bleiben, wie sie im
Text oder in der Vorlage stehen. Die Liste der Ausnahmen steht in `build.mjs` (`FORM_HOSTS`).

## Cookie-Banner

Die Texte stehen in `shared.consentBanner`. „Alle akzeptieren“ ist türkis gefüllt, „Ablehnen“ umrandet; beide
Buttons sind gleich groß und stehen nebeneinander. Das Cookie-Symbol wird beim Erscheinen einmal gezeichnet
(Umriss, Schokostücke, Krümel) und bewegt sich danach nicht mehr.

## Formular „Angebot anfragen“ und „Termin buchen“

Beides sendet nichts an einen Server und speichert nichts. Dasselbe gilt für das Formular „Presseanfrage“ auf der
Presseseite (`pages.press.form`): Es fragt nur Name, Medium, Art der Anfrage, Thema, Redaktionsschluss und Nachricht ab. Das Formular auf der Geschäftskunden-Seite schreibt die
Eingaben in eine vorbereitete E-Mail und öffnet das E-Mail-Programm des Besuchers; abgeschickt wird erst dort.
Die Auswahllisten (Projektart, Zusammenarbeit, Budgetrahmen) stehen in `pages.business.contact.form`.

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
| `[Linktext](page:privacy)` | Link auf eine eigene Seite, optional mit Sprungziel: `page:business#contact` |
| `[Linktext](link:steam.absinth)` | Link auf einen Eintrag aus `links` |
| `[Linktext](mail:pressInquiry)` | E-Mail-Link mit einer Vorlage aus `mail` |
| `{email}` | unsere E-Mail-Adresse |
| `{email:reveal}` | Schaltfläche „E-Mail anzeigen“ |
| `{call:deadline}` | Datum der aktuellen Bewerbungsrunde (wird automatisch berechnet) |
| `["Zeile 1", "Zeile 2"]` | Text mit Zeilenumbrüchen |

### Schutz der E-Mail-Adresse

Die Adresse steht in `site.json` als `hello [at] soulven.com` (`site.email` und `mail.address`); der Build setzt sie
zusammen. In den fertigen Seiten steht die vollständige Adresse nirgends: Links und Schaltflächen tragen nur die
Teile (`data-u`, `data-d`) und führen ohne JavaScript ins Impressum; `assets/js/soulven.js` baut daraus im Browser
den E-Mail-Link. Eine andere Adresse als die eigene meldet der Build als Fehler. Die Adresse bitte nie direkt in
einen Text schreiben, sondern `{email}` oder `[Linktext](mail:…)` verwenden.

## Struktur und Gestaltung

- `templates/*.html` enthält das HTML-Gerüst jeder Seite. Platzhalter wie `{{t pages.consumer.hero.title}}`
  verweisen auf Einträge in `site.json`. `job.html` und `article.html` sind die Vorlagen für alle Stellen- und
  Artikelseiten. `templates/partials/` enthält Abschnitte, die auf mehreren Seiten stehen (die Artikelkarten);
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
- Im Geschäftskundenbereich laufen die Icons der Leistungskarten in einer ruhigen Schleife, solange ihre Karte im
  Bild ist; die beiden Skizzen unter „Zwei Wege der Zusammenarbeit“ spielen einmal beim Erscheinen und beim
  Überfahren mit der Maus. Bei „Bewegung reduzieren“ steht alles still.
- Bewegung und 3D (ohne fremde Bibliotheken, alles wird im Browser gezeichnet):
  - `assets/js/wireframe.js` – die drehbaren Linienmodelle. Im Template genügt
    `<canvas data-wireframe="gears">`; es gibt `gears`, `layers`, `network`, `vault` und `path`.
  - `assets/js/ambient.js` – die bewegte Trennlinie der Startseite, die Lichtpunkte auf den Privatkunden-Seiten
    und die leichte Neigung der Bilder.
  - `assets/js/quest.js` – die Soulven Quest.
  Wer im Betriebssystem „Bewegung reduzieren“ eingestellt hat, sieht Standbilder statt Animationen.

Ein neuer Listeneintrag (z. B. eine weitere Leistung oder FAQ-Frage) braucht nur einen weiteren Eintrag in der
jeweiligen Liste in `site.json`. Ein ganz neuer Abschnitt braucht zusätzlich eine Stelle im passenden Template.
