# Eisenbund: Abgleich Prototyp 0.11.0 mit GDD und Board

Dec 14, 2026 · @Eyüp

## Kurzfassung

Der Prototyp 0.11.0 weicht in 61 Punkten von GDD und Board ab: 44 aus dem Abgleich vom 13.12. und 17 neue. Von den 44 alten haben sich 14 mit dieser Version verändert. An GDD und Board wurde nichts geändert.

| Gruppe | Anzahl | Nummern |
| --- | --- | --- |
| Neu in 0.11.0 | 17 | B21 bis B24, F25 bis F37 |
| Aus dem Abgleich 0.9.0, in 0.11.0 verändert | 14 | B5 bis B10, F2, F5, F11, F12, F14, F15, F16, F22 |
| Aus dem Abgleich 0.9.0, unverändert | 30 | B1 bis B4, B11 bis B20, F1, F3, F4, F6 bis F10, F13, F17 bis F21, F23, F24 |

Drei der neuen Punkte widersprechen einer ausdrücklichen Aussage in GDD oder Board:

- **F25 Drei Lanes:** PBI 674 und PBI 672 gehen von vier Eingängen und vier Spawnpunkten aus.
- **F30 Betäubung:** GDD 4.6 und 11.6.1 halten fest, dass der Flächenangriff keinen zusätzlichen Stun oder Knockback einführt.
- **F37 Ansturm-Muster:** PBI 672 legt die Anstürme als feste Tabelle fest.

Die übrigen 14 neuen Punkte stehen weder im GDD noch im Board.

### Grundlage

- **Prototyp:** Version 0.11.0 vom 14.12.2026, Werte aus dem Quelltext.
- **GDD:** Export vom 28.11.2026.
- **Board:** Export `All Epics Features PBI2.csv`, nicht der Live-Stand in Azure DevOps.
- **Vorgänger:** Abgleich Prototyp 0.9.0. Dort stehen für die 30 unveränderten Punkte die genauen Stellen in GDD und Board; hier sind sie in der vollständigen Liste mit Abschnitt und Ticket genannt.

### Lesehilfe

- **B** steht für Balancing, **F** für Features. Die Nummern aus dem Abgleich 0.9.0 gelten weiter.
- **Vorgabe** heißt: von dir so verlangt (13.12. oder 14.12.). **Annahme** heißt: von Claude gesetzt und von dir noch nicht entschieden.
- 1 Kachel oder 1 Feld = 48 px. 1 Unit aus dem GDD = 4,6 px.

## Neu in 0.11.0

Alle 17 Punkte gehen auf deine Vorgaben vom 14.12. zurück; die Zahlen darin sind meist Annahmen (siehe „Erst entscheiden“).

### Features

| Nr. | Feature | Prototyp 0.11.0 | GDD heute | Board heute |
| --- | --- | --- | --- | --- |
| F25 | Basis am Kartenrand, drei Lanes | Basis unten in der Mitte, Südseite ist Klippe; Lanes Norden, Osten, Westen; 3 Tore, 12 Mauern | 6.11 Attack Routes ohne Zahl; 10.13.3 nennt für Torgrund drei Stellungen um ein zentrales Tor | 674 (Done): vier Eingänge; 672: bis zu vier Spawnpunkte |
| F26 | Sicherheitsabstand der Bauwerke | Mindestens 39 px frei zwischen zwei Bauwerken, Held ist 22 px breit | 5.2, 5.3: keine Abstandsregel gefunden | 674, 654: keine Abstandsregel |
| F27 | Türme besetzen sich selbst | Im Ansturm beziehen Bewohner alle Türme, danach zurück; von Hand abziehbar; kein manuelles Besetzen mehr | 6.8: Türme mit zugewiesenen Bewohnern möglich; 5.11 Zuweisung von Hand; 3.10, 5.24: zugewiesene Verteidiger dürfen im Angriff arbeiten | Kein Ticket |
| F28 | Hammer statt Axt | Klasse heißt Hammerkämpfer; eigene Klänge und Bewegungen | Nennt keine Waffenart (Suche nach „axe“ und „hammer“ ohne Treffer) | 1212 Melee fighter; 1163 Audio |
| F29 | Fähigkeiten 2 bis 4 je Klasse | Sechs neue Fähigkeiten, frei ab Team-Level 5, 10 und 20 | 1.12: aktive Fähigkeiten und Ultimate, Ultimate nicht zugesagt; 11.6.1: bis zu vier ausgerüstete aktive Fähigkeiten | 1154: Tasten 1 bis 4 und A, B, X, Y; 848 |
| F30 | Betäubung | Fähigkeiten betäuben Gegner; Nachtkrieger betäuben Helden für 1,2 s | 4.6, 11.6.1: Flächenangriff führt keinen zusätzlichen Stun oder Knockback ein | 1162: nur Unterbrechung des Aufladens |
| F31 | Ahnengeist weicht zurück | Wartet auf einen Kameraden, vor allem kurz vor dem Tod | Kapitel 6: keine solche Regel gefunden | 709: nur Werte |
| F32 | Nachtkrieger: Betäubungsschuss | 2 s aufladen, Richtung als Linie, ausweichbar | Kapitel 6: keine solche Regel gefunden | 709: nur Werte |
| F33 | Waldgeist explodiert | 0,6 s nach dem Tod, kleiner Umkreis | Kapitel 6: keine solche Regel gefunden | 709: nur Werte |
| F34 | Riesenwolf | Größer; streift umher, weicht aus, flieht unter 50 % HP | 9.3.1: Wölfe und Wildschweine als Tierwelt | Kein Ticket |
| F35 | Waldschrat als Fernkämpfer | Wirft Baumstämme; hetzt Wölfe im Umkreis auf den Helden | 9.3.1: wenige mythologische Waldwesen, ohne Verhalten | Kein Ticket |
| F36 | Boss-Aggro und Heilung | Erst der Erste in der Nähe, dann der mit dem meisten Schaden; ohne Held in Reichweite 50 % HP pro Sekunde zurück | 6.15: Eten-Kommandanten; keine Aggro-Regel gefunden | Kein Ticket |
| F37 | Ansturm-Muster | Strom, Gruppen, Zange, Finte, Geleit, Sturm, Belagerung; Gegner wechseln die Lane | 6.12: Schwierigkeit nicht vor allem über Zahlen; 11.8 Wave Director offen | 672: feste Tabelle für 5 Anstürme |

### Balancing

| Nr. | Thema | Prototyp 0.11.0 | GDD heute | Board heute |
| --- | --- | --- | --- | --- |
| B21 | Werte der Fähigkeiten | Siehe nächster Abschnitt | 11.6: Werte offen | Keine Werte |
| B22 | Sonderwerte der Gegner | Betäubungsschuss 1,5-facher Schaden, alle 9 bis 14 s; Explosion 74 px, 1,5-facher Schaden; Riesenwolf weicht alle 3 bis 4,5 s aus; Waldschrat Reichweite 230 px, 14 Schaden alle 2,4 s | Keine Werte | 709: nur Grundwerte der drei Angreifer |
| B23 | Boss-Reichweiten | Entdecken 270 px, Halten 420 px, Revier 620 px, Heilung 50 % pro Sekunde | Keine Werte | Kein Ticket |
| B24 | Wall und Türme | 12 Mauern + 3 Tore für zusammen 255 Holz und 90 Stein; 12 Turmplätze | 6.8 ohne Werte | 674 (Done): Mauer steht |

## Die sechs neuen Fähigkeiten (F29, B21)

Wirkung und Dauer stammen aus deiner Vorgabe; Abklingzeiten, Breiten und Betäubungsdauern sind Annahmen.

| Klasse | Taste | Name | Ab Level | Wirkung im Prototyp | Abklingzeit |
| --- | --- | --- | --- | --- | --- |
| Hammerkämpfer | 2 | Erdbruch | 5 | Riss in Blickrichtung, 5 Kacheln lang und 68 px breit; Gegner darin 3 s betäubt (Bosse 1 s); kein Schaden; Held nach 0,42 s frei | 14 s |
| Hammerkämpfer | 3 | Hammerwurf | 10 | Hammer springt im Umkreis von 5 Kacheln: 6 Treffer in 3 s mit dreifachem Schaden; bei weniger Gegnern wieder ab dem ersten; Held steht und ist verwundbar; endet, wenn er zu Boden geht | 22 s |
| Hammerkämpfer | 4 | Donnerzorn | 20 | 5 s halten, dann loslassen: 60 s vierfacher Schaden bei normalen Schlägen und dreifaches Lauftempo; Held verliert in der Zeit die Hälfte der HP vom Auslösen und regeneriert nicht | 150 s |
| Framea-Werfer | 2 | Speerwirbel | 5 | Gegner im Umkreis von 2 Feldern werden 2,2 s herumgewirbelt, dann 5 Felder in Blickrichtung geschleudert, danach 1,5 s betäubt; Dauer 3 s, Held nicht steuerbar, aber angreifbar; kein Schaden; Bosse nicht | 16 s |
| Framea-Werfer | 3 | Wuchtwurf | 10 | Doppelte Reichweite (540 px), fünffacher Schaden, durchschlägt; wer bis 64 px neben der Bahn steht, ist 1,4 s betäubt | 18 s |
| Framea-Werfer | 4 | Nebelzwilling | 20 | 3 s halten, dann loslassen: Doppelgänger mit den Werten des Helden verteidigt 60 s die nächste Lane; steht vor deren Tor, wirft Speere und Speerfächer, kann besiegt werden | 150 s |

Für alle gilt: Fähigkeit 4 bricht ab, wenn die Taste zu früh losgelassen wird oder ein schwerer Treffer oder eine Betäubung dazwischenkommt.

## Geändert seit dem Abgleich 0.9.0

14 Punkte aus der Liste vom 13.12. haben in 0.11.0 einen anderen Stand. Wer sie schon in GDD oder Board eingetragen hat, muss dort nachziehen.

| Nr. | Thema | Stand 0.9.0 | Stand 0.11.0 |
| --- | --- | --- | --- |
| B5 | Gegner je Ansturm | (6 + 2w + 0,02w²) × 1,2: 10, 12, 15, 17, 20, 22 | 6, 7, 20, 22, 26, 26; ab 7: 26 + 2,8 (w − 6) + 0,035 (w − 6)². Ansturm 10: 38, 25: 92, 50: 217 |
| B6 | Spawn-Zeitfenster | 24 + 2,2w s, 30 bis 120 | 28, 32, 21, 23, 26, 26 s; ab 7: 22 + 2,2w, höchstens 120 |
| B7 | Gleichzeitig aktive Gegner | 4 + w | 10 + w |
| B8 | Spawnpunkte | 1, 2, 3, 4 gestaffelt | Lanes: 1 (Ansturm 1 und 2), 2 (3 bis 6), 3 (ab 7) |
| B9 | Mischung | Schützen ab 3 bis 30 %, Schwere ab 4 bis 22 % | Schützen ab 3 mit 25 %, bis 30 %; Schwere ab 4 mit 5 %, bis 22 % |
| B10 | Zuwachs je Ansturm | +7 % HP, +2 % Schaden | +6 % HP, +2 % Schaden; ab 7 zusätzlich quadratisch (HP in Ansturm 20: 2,9-fach, in 50: 11,7-fach) |
| F2 | KI-Partner | Kämpft, belebt wieder, sammelt Holz | Nutzt zusätzlich alle Fähigkeiten, sammelt Stein, weicht aus |
| F5 | Klassen | Axtkämpfer und Framea-Werfer | Hammerkämpfer und Framea-Werfer, je drei weitere Fähigkeiten (F28, F29) |
| F11 | Wall und Tore | 16 Mauern, 4 Tore | 12 Mauern, 3 Tore; Südseite ist Klippe (F25, B24) |
| F12 | Pfeiltürme | 16 Plätze; Bewohner von Hand zuweisen; Wache bleibt | 12 Plätze; Bewohner besetzen im Ansturm von selbst und gehen danach zurück (F27) |
| F14 | Bauplätze | 12, dicht gesetzt | 12, neu gesetzt mit Sicherheitsabstand (F26) |
| F15 | Waldgegner | Wolf und Waldschrat, beide Nahkampf | Riesenwolf mit Ausweichen und Flucht; Waldschrat als Fernkämpfer, der Wölfe hetzt (F34, F35) |
| F16 | Bosse | Jagen jeden Helden im Revier | Aggro-Regeln und schnelle Heilung ohne Aggro (F36); Reviere neu verteilt |
| F22 | Klang | Eigene Klänge für Holz, Stein, Treffer; dynamische Musik | Dazu Hammer-Klänge und Klänge für alle neuen Fähigkeiten und Gegner-Aktionen |

Aus der Liste „Im GDD, aber nicht im Prototyp“ entfällt ein Punkt: „Aktive Fähigkeiten 2 bis 4“ sind jetzt belegt (F29). Ein Ultimate im Sinn von GDD 1.12 gibt es weiter nicht.

## Erst entscheiden: neue Annahmen

18 Werte oder Lesarten in 0.11.0 hat Claude gesetzt. Die 31 Annahmen aus dem Abgleich 0.9.0 gelten weiter, soweit sie nicht in der Tabelle oben ersetzt wurden.

| Nr. | Annahme im Prototyp | Zu entscheiden |
| --- | --- | --- |
| F29 | 1 Kachel oder Feld = 48 px | Maß bestätigen |
| B21 | Abklingzeiten 14, 22, 150 s (Hammer) und 16, 18, 150 s (Framea) | Alle sechs Werte |
| F29 | „200 % mehr Schaden“ als dreifach gelesen, „300 % mehr“ als vierfach, „400 % mehr“ als fünffach | Lesart bestätigen |
| F29 | Erdbruch und Speerwirbel machen keinen Schaden | Ob sie Schaden machen sollen |
| F29 | Erdbruch betäubt 3 s („mehrere Sekunden“), Bosse 1 s | Dauer; ob Bosse betäubt werden |
| F29 | Donnerzorn: Verlust von 50 % der HP vom Auslösen, verteilt über 60 s; allein daran stirbt der Held nicht | Lesart von „50 % der aktuellen HP“ |
| F29 | Donnerzorn: dreifaches Tempo gilt fürs Laufen, nicht fürs Zuschlagen | Ob auch das Angriffstempo steigt |
| F29 | Donnerzorn: Druckwelle stößt Gegner 34 px weg und betäubt 0,5 s | Ob sie nur sichtbar sein soll |
| F29 | Wuchtwurf durchschlägt alle Gegner auf der Bahn | Ob nur das erste Ziel getroffen wird |
| F29 | Nebelzwilling: 3 s Aufladen, 60 s Dauer, HP wie der Held, bleibt bis 170 px am Posten | Alle vier Werte |
| F27 | Abgezogene Turmwache: Turm bleibt auch in späteren Anstürmen leer, bis man ihn wieder freigibt | Ob das nur für den laufenden Ansturm gelten soll |
| F27 | Türme lassen sich nicht mehr von Hand besetzen und sind in der Vorbereitung leer | Ob eine feste Wache möglich bleiben soll |
| F30 | Helden-Betäubung 1,2 s | Dauer |
| F33 | Waldgeist: 0,6 s Zündzeit zum Ausweichen; trifft nur Helden, keine Bauwerke | Zündzeit; ob Bauwerke Schaden nehmen |
| F34 | Riesenwolf: 6 von 10 fliehen, 4 kämpfen bis zum Ende; fliehen nur, wenn der Held sie nicht einholen kann | Anteil und Bedingung |
| F36 | Boss: 270 px zum Entdecken, 420 px zum Halten der Aggro; Heilung 50 % pro Sekunde | Reichweiten und Tempo |
| F37 | Reihenfolge der Muster und alle Zahlen der Anstürme (B5 bis B10) | Nach eigenen Testspielen bestätigen oder ändern |
| F37 | Die Ansage nennt nur die Lanes, auf denen Gegner erscheinen, nicht das Ziel einer Finte | Ob die Finte so verdeckt bleiben soll |

## Wo ändern: neue und veränderte Punkte

Die Tabellen nennen nur Stellen, die durch 0.11.0 neu oder anders betroffen sind. Für die 30 unveränderten Punkte gilt der Abgleich 0.9.0.

### Im GDD

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 1.12 Hero Progression Overview | Aktive Fähigkeiten allgemein; Ultimate später und nicht zugesagt | Je Klasse drei weitere Fähigkeiten, frei über das Team-Level 5, 10, 20 | F29 |
| 4.2 Hero Identity, 4.4 Core Combat Input | Keine Waffenart genannt; keine Klassen | Hammerkämpfer mit Hammer; Framea-Werfer | F28, F5 |
| 4.6 Power Ability | Kein zusätzlicher Stun oder Knockback | Ausnahme streichen oder Fähigkeiten 2 bis 4 mit Betäubung ergänzen | F30, F29 |
| 4.9 Dash, 4.14 Revival | Ohne Betäubung des Helden | Betäubter Held: 1,2 s keine Bewegung, kein Dash, kein Wiederbeleben | F30 |
| 4.27 Input Compatibility | Tasten 1 bis 4 als Arbeitsbelegung | Fähigkeit 4 wird gehalten und losgelassen; Verarbeiten-Taste am Turm schaltet die Automatik | F29, F27 |
| 5.2 Settlement Structure | Sechs Bauplätze plus Feuerstelle | 12 Bauplätze mit Mindestabstand, 12 Turmplätze, 12 Mauern, 3 Tore, Klippe im Süden | F25, F26, B24 |
| 5.11 Villager Assignment | Zuweisung von Hand | Türme: automatische Besetzung im Ansturm, Rückkehr danach, Abziehen von Hand | F27 |
| 6.8 Defensive Structures | Türme nur als Beispiel | Wie 5.11; 12 Plätze | F27, B24 |
| 6.9 Threat Telegraphing | Ohne Regel zu Täuschung | Ansage nennt die Lanes des Erscheinens; Finten bleiben verdeckt; Betäubungsschuss und Explosion werden am Boden angezeigt | F37, F32, F33 |
| 6.11 Attack Routes | Ohne Zahl der Lanes | Drei Lanes; Gegner dürfen die Lane wechseln | F25, F37 |
| 6.12 Difficulty Escalation, 6.13 Wave Completion Models | Schwierigkeit nicht vor allem über Zahlen | Sieben Muster mit Reihenfolge; Zahlen aus B5 bis B10 | F37 |
| 6.15 Major Enemies | Ohne Aggro-Regel | Aggro-Reihenfolge und Heilung ohne Aggro | F36, B23 |
| Kapitel 6, Gegner-Verhalten | Keine Regel zu Rückzug, Betäubungsschuss, Explosion gefunden | Je ein Absatz für Ahnengeist, Nachtkrieger, Waldgeist | F31, F32, F33 |
| 9.3.1 Region and tone | Wölfe und Wildschweine; wenige Waldwesen | Riesenwolf und Waldschrat mit Verhalten | F34, F35 |
| 10.3 HUD | Fähigkeits-Positionen nach Kapitel 4 | Vier Fähigkeiten je Held mit Name, Abklingzeit und Level-Sperre | F29 |
| 10.15 Audio | Waffenart nicht genannt | Hammer-Klänge; Klänge der Fähigkeiten | F28, F22 |
| 11.6 Combat Systems | Werte offen | Werte aus B21, B22 | B21, B22 |
| 11.8 Wave Director | Mischung, Vorwarnzeit offen | Muster und Zahlen | F37, B5 bis B10 |
| 13.1 Baseline und Open decisions | Sechs Plätze, fünf Anstürme | Zeilen zu Karte, Türmen, Gegnern, Fähigkeiten anpassen | F25 bis F37 |

### Im Board: bestehende Tickets

| Ticket | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 672 Updating the Wave and Prep Phases | Tabelle für 5 Anstürme, bis zu vier Spawnpunkte | Muster, Zahlen aus B5 bis B10, höchstens drei Lanes | F37, F25 |
| 674 Level Design - Germanic Base (Done) | Vier Eingänge, sechs Bauplätze, Mauer steht | Nicht ändern. Folgeticket: Basis am Rand, drei Eingänge, 12 Bauplätze mit Abstand, 12 Turmplätze | F25, F26 |
| 709 Enemy Stat System | Feste Werte der drei Angreifer | Sonderwerte und Verhalten ergänzen | B22, F31 bis F33 |
| 1154 Unified Keyboard and Xbox Controls | Fähigkeiten 1 bis 4 direkt | Fähigkeit 4: halten und loslassen; Touch-Tasten | F29 |
| 1162 Combat Readability and Enemy Interrupt Feedback | Nur Unterbrechung des Aufladens | Betäubung von Helden und Gegnern; Ansagen am Boden | F30, F32, F33 |
| 1163 Audio Prototypes | Pflicht-Klänge | Hammer und Fähigkeiten | F28, F22 |
| 1212 Introduce Hero Type 1: Melee fighter | Nahkämpfer | Hammer als Waffe; Fähigkeiten 2 bis 4 | F28, F29 |
| 848 Hero Build Customization (No Fixed Classes) | Keine festen Klassen | Wie im Abgleich 0.9.0, jetzt mit sechs klassengebundenen Fähigkeiten | F5, F29 |

### Im Board: neue Tickets

| Titel-Vorschlag | Kern des Inhalts | Nr. |
| --- | --- | --- |
| Basis am Kartenrand mit drei Lanes | Lage, Klippe im Süden, Wall mit 12 Mauern und 3 Toren, Abstände der Bauplätze | F25, F26, B24 |
| Turm-Automatik | Ersetzt den Vorschlag „Pfeiltürme mit Besatzung“ aus dem Abgleich 0.9.0 in dem Teil zur Besetzung | F27 |
| Fähigkeiten 2 bis 4: Hammerkämpfer | Erdbruch, Hammerwurf, Donnerzorn mit Werten | F29, B21 |
| Fähigkeiten 2 bis 4: Framea-Werfer | Speerwirbel, Wuchtwurf, Nebelzwilling mit Werten | F29, B21 |
| Betäubung von Helden | Zustand, Dauer, Anzeige | F30 |
| Gegner-Verhalten Angreifer | Rückzug, Betäubungsschuss, Explosion | F31, F32, F33 |
| Gegner-Verhalten Wald | Riesenwolf, Waldschrat; ergänzt „Waldgegner und Lager“ aus dem Abgleich 0.9.0 | F34, F35 |
| Boss-Aggro und Heilung | Ergänzt „Drei Bosse in der Welt“ aus dem Abgleich 0.9.0 | F36, B23 |
| Ansturm-Muster und Lane-Wechsel | Ersetzt „Ansturm-Kurve für 50 Anstürme“ aus dem Abgleich 0.9.0 | F37, B5 bis B10 |

## Vollständige Liste, Stand 0.11.0

Alle 61 Abweichungen in einer Liste. „Stand“ sagt, ob der Punkt neu ist, sich seit dem Abgleich 0.9.0 geändert hat oder gleich geblieben ist.

### Balancing

| Nr. | Thema | Prototyp 0.11.0 | GDD | Board | Stand |
| --- | --- | --- | --- | --- | --- |
| B1 | Angriffstempo | Kein Intervall; nächster Schlag nach 0,2 s, aufgeladen 0,3 s | 4.4 | 708, 709: 1,5 s | gleich |
| B2 | Schläge je Holz oder Stein | 10 / 6 / 4 | 5.9, 11.7.2, 13.1: 5 / 3 / 2 | 657, 1155, 656 | gleich |
| B3 | Vorbereitung | 120 s | 6.14, 11.8: offen | 672: 60 s | gleich |
| B4 | Anzahl Anstürme | 50 | Slice 5; 6.26 | 644, 672, 1165: 5; 845 | gleich |
| B5 | Gegner je Ansturm | 6, 7, 20, 22, 26, 26; dann Formel bis 217 | Keine Zahlen | 672: 8, 20, 44, 76, 120 | geändert |
| B6 | Spawn-Zeitfenster | 28, 32, 21, 23, 26, 26 s; dann 22 + 2,2w | 6.13 | 672: 60 bis 300 s | geändert |
| B7 | Gleichzeitig aktiv | 10 + w | Keine Zahlen | 672: 2, 4, 7, 11, unbegrenzt | geändert |
| B8 | Lanes je Ansturm | 1, dann 2, ab Ansturm 7 drei | 11.8 | 672: 1, 2, 3, 4, 4 | geändert |
| B9 | Mischung | Schützen ab 3 (25 bis 30 %), Schwere ab 4 (5 bis 22 %) | 11.8: offen | 672: beide ab 3 | geändert |
| B10 | Zuwachs je Ansturm | +6 % HP, +2 % Schaden, ab 7 zusätzlich quadratisch | 6.12, 11.8 | 709: feste Werte | geändert |
| B11 | Erstattung beim Abriss | 50 %, abgerundet | 5.4, 11.7.3, 13.1: offen | 1160: offen | gleich |
| B12 | Rundung Reparaturkosten | Aufgerundet | 3.9, 11.7.3: offen | 667 | gleich |
| B13 | Feuerstelle reparieren | 20 Holz + 10 Stein je 25 % | 3.9, 11.7.3: offen | 667: offen | gleich |
| B14 | Wiederbeleben | 1,5 s, etwa 12 Units | 4.14: offen | 653 | gleich |
| B15 | Dash | Hammer 124 px, 2,5 s; Framea 104 px, 2 s; kein Dash in der Stabilisierung | 4.9, 11.6: offen | 1161 | gleich |
| B16 | Aufladen | 0,6 s; Lauftempo 50 %, beim Schlag 60 % | 4.4 | 1162 | gleich |
| B17 | Fähigkeit 1 (Power) | Radius etwa 19 Units, 25 Schaden, 8 s | 4.6 | 1154 | gleich |
| B18 | Vorräte | Baum 2 / 4 / 6 Holz, 30 s je Stufe; Stein 60, neu nach 180 s | 7.13, 7.14 | Keine Werte | gleich |
| B19 | Flüchtlinge | Vor Ansturm 3 und 5, dann vor jedem fünften; 5 Personen; nur bei freiem Wohnraum | 5.16 | 665 | gleich |
| B20 | Vorwarnung | Lanes 12 s vorher | 6.9, 11.8.2: offen | Kein Ticket | gleich |
| B21 | Werte der Fähigkeiten 2 bis 4 | Siehe Abschnitt zu den Fähigkeiten | 11.6: offen | Keine Werte | neu |
| B22 | Sonderwerte der Gegner | Betäubungsschuss, Explosion, Ausweichen, Baumstamm | Keine Werte | 709 | neu |
| B23 | Boss-Reichweiten | 270 / 420 / 620 px; Heilung 50 % pro Sekunde | Keine Werte | Kein Ticket | neu |
| B24 | Wall und Türme | 12 Mauern + 3 Tore: 255 Holz, 90 Stein; 12 Turmplätze | 6.8 | 674 | neu |

### Features

| Nr. | Feature | Prototyp 0.11.0 | GDD | Board | Stand |
| --- | --- | --- | --- | --- | --- |
| F1 | Singleplayer | Ein Held, gleiche Anstürme, keine Wiederbelebung | 1, 4.3, 11.3.2 | 1154 | gleich |
| F2 | Singleplayer mit KI-Partner | KI steuert den zweiten Helden, nutzt alle Fähigkeiten | Nicht vorgesehen | Kein Ticket | geändert |
| F3 | Lokal Koop (2 PCs) | Direkte Verbindung, Lobby, Bereit-Schaltung | 11.3.4, 4.20, 13.1 | 644 | gleich |
| F4 | Hauptmenü | Vier Modi | 10.17.1 | Kein Ticket | gleich |
| F5 | Klassen | Hammerkämpfer und Framea-Werfer | 1, 4.2, 11.3.1, 4.4, 6.2 | 848, 1212, 1162 | geändert |
| F6 | Dash-Wirkung | Hammerkämpfer stößt 1 s um; Framea weicht aus | 4.9 | 1162 | gleich |
| F7 | Helden-Stufen | Team-Erfahrung, bis Stufe 40, vier Boni | Nicht vorgesehen | 846 ist etwas anderes | gleich |
| F8 | Befestigung je Stufe | Bauwerke und Türme +8 % je Team-Stufe | Nicht vorgesehen | Kein Ticket | gleich |
| F9 | Bauen und Reparieren im Ansturm | Jederzeit | 3.8, 3.9, 5.3, 11.7.3 | 654, 667, 1160 | gleich |
| F10 | Sammel-Reparatur | Abfrage nach jedem Ansturm | 3.9 | Kein Ticket | gleich |
| F11 | Wall und Tore | Müssen gebaut werden; 12 Mauern, 3 Tore | 6.8 | 674 (Done) | geändert |
| F12 | Pfeiltürme | 12 Plätze; arbeiten bis 0 HP; Besetzung automatisch | 6.8, 5.10 | 1156 | geändert |
| F13 | Bewohner-Produktion | Holzfällerhütte 1, Steinsammlerhütte 3 Bewohner; ruht im Ansturm | 5.10, 11.7.2 | 811 | gleich |
| F14 | Bauplätze | 12, mit Sicherheitsabstand | 5.2, 11.7.2, 13.1: sechs | 644, 654, 674, 1165 | geändert |
| F15 | Waldgegner | Riesenwolf und Waldschrat an 12 Lagern | 6.26, 11.11.4 | Kein Ticket | geändert |
| F16 | Bosse | Hati, Hrimthurs, Lindwurm; Aggro-Regeln | 6.15 | Kein Ticket | geändert |
| F17 | Sieg und Niederlage | Sieg nach Ansturm 50 | 6.26 | 845 | gleich |
| F18 | Namen | Asgard-Vorposten, Tor zur Erde, Bifröst | 8, 6.26 | Kein Ticket | gleich |
| F19 | Tag und Nacht | Vorbereitung Tag, Ansturm Nacht; Licht und Schatten | 7.22, 7.23, 6.12 | 678 | gleich |
| F20 | Heuschrecken | Vor Ansturm 4, 12, 20 und so weiter | 13.1: offene Entscheidung Nr. 5 | 644 | gleich |
| F21 | Ressourcenleiste | Vier Gruppen, Ertrag pro Minute | 10.3, 10.10 | 1013, 678 | gleich |
| F22 | Klang und Musik | Eigene Klänge, Hammer, Fähigkeiten; Musik folgt Aggro und Ansturm | 10.15.1 | 1163 | geändert |
| F23 | Steuerung | Zusätzliche Tasten für Auswahl, Abbrechen, früher starten | 11.3.2, 4.27 | 1154, 1209 | gleich |
| F24 | Nur Technik des Prototyps | Touch, installierbare App, Ausschluss von Suchmaschinen, Debug-Menü | Nicht betroffen | 1017 für das Debug-Menü | gleich |
| F25 | Basis am Rand, drei Lanes | Siehe „Neu in 0.11.0“ | 6.11, 10.13.3 | 674, 672 | neu |
| F26 | Sicherheitsabstand | Mindestens 39 px | 5.2, 5.3 | 674, 654 | neu |
| F27 | Turm-Automatik | Besetzung im Ansturm von selbst | 6.8, 5.11, 3.10, 5.24 | Kein Ticket | neu |
| F28 | Hammer statt Axt | Hammerkämpfer | Keine Waffenart genannt | 1212, 1163 | neu |
| F29 | Fähigkeiten 2 bis 4 | Sechs Fähigkeiten, ab Level 5, 10, 20 | 1.12, 11.6.1 | 1154, 848 | neu |
| F30 | Betäubung | Gegner und Helden | 4.6, 11.6.1 | 1162 | neu |
| F31 | Ahnengeist weicht zurück | Wartet auf Kameraden | Kapitel 6 | 709 | neu |
| F32 | Betäubungsschuss | Nachtkrieger, 2 s Aufladen | Kapitel 6 | 709 | neu |
| F33 | Waldgeist explodiert | 0,6 s nach dem Tod | Kapitel 6 | 709 | neu |
| F34 | Riesenwolf | Streifen, Ausweichen, Flucht | 9.3.1 | Kein Ticket | neu |
| F35 | Waldschrat | Fernkampf, hetzt Wölfe | 9.3.1 | Kein Ticket | neu |
| F36 | Boss-Aggro und Heilung | Reihenfolge; 50 % HP pro Sekunde ohne Aggro | 6.15 | Kein Ticket | neu |
| F37 | Ansturm-Muster | Sieben Muster, Lane-Wechsel | 6.12, 11.8 | 672 | neu |

## Nachtrag, Deckungsgleiches und Fehlendes

### Nachtrag aus Version 0.10.0

Das Debug-Menü aus 0.10.0 steht in der Liste bei F24. Es ist die einzige Abweichung aus dieser Version: PBI 1017 sieht nur die kleinste nötige Testhilfe vor und ausdrücklich kein allgemeines Debug-System. Im Spielablauf ändert es nichts, solange kein Schalter aktiv ist.

### Deckungsgleich

Die 18 Punkte aus dem Abgleich 0.9.0 stimmen weiter mit GDD und Board überein: Grundwerte der Helden (PBI 708, 1212), Grundwerte und Tempo der drei Angreifer (PBI 709), Gebäudewerte und Baukosten (GDD 13.1), Bevölkerung und Wohnraum (GDD 5.16), Startvorrat (PBI 659), Jagd (PBI 660), Reparatur-Schritt (GDD 3.9), Abriss-Ablauf (GDD 5.4), 50-%-Regel mit Ausnahme der Türme (GDD 5.10), Stabilisierung (GDD 4.14), Ruhe der Produktion im Angriff (GDD 3.10), Bauplatz-Fokus (GDD 5.3), früher Start und Pause (GDD 10.7), Strafe für abgewiesene Flüchtlinge (PBI 665), Lautstärke-Regler (GDD 10.15.4), Verarbeitung per Tastendruck (GDD 5.10).

Ein Punkt ist dazugekommen: GDD 6.8 sieht vor, dass Türme mit zugewiesenen Bewohnern selbstständig handeln. Das trifft auf die Turm-Automatik zu; neu ist nur, dass die Zuweisung im Ansturm von selbst geschieht (F27).

### Im GDD oder Board, aber nicht im Prototyp

Unverändert fehlen: General und Endkampf als Siegbedingung, das gemeinsame Öffnen und die Eroberung des Tors, drei verbundene Stellungen, die göttlichen Sets von Donar und Wodan, Team-Highscore und Rangliste, die Abfolge der Gegner bis zu den Eten, Waldgegner-Stärke nach Helden-Fortschritt, die Kampagne mit fünf Missionen, Meta Cards und Artefakt-Slot, Nahrungsverbrauch, Moral und Krankheit, Eisen als Ressource (GDD 6.26, 10.17.1, 11.6, 11.7; PBI 724, 846, 848).

Von „Aktive Fähigkeiten 2 bis 4 und Ultimate“ fehlt nur noch das Ultimate (GDD 1.12).

### Wie belastbar der Stand ist

- **Geprüft:** 79 neue automatische Prüfungen zu Karte, Turm-Automatik, allen sechs Fähigkeiten, Gegner-Verhalten und Anstürmen bestanden; dazu die bisherigen Tests und ein Durchlauf über 50 Anstürme.
- **Abstimmung:** Die Anstürme sind mit zwei KI-Helden eingespielt, die perfekt treffen. Für Menschen ist derselbe Ansturm schwerer. Die Tabelle dazu steht im Changelog.
- **Nicht geprüft:** Spiel von Menschen, Singleplayer-Balance, echter Controller, echtes Telefon.
