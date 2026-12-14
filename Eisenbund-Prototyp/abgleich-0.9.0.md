# Eisenbund: Abgleich Prototyp 0.9.0 mit GDD und Board

Dec 13, 2026 · @Eyüp

## Kurzfassung

Der Prototyp 0.9.0 weicht in 44 Punkten von GDD und Board ab; 7 davon widersprechen einer ausdrücklichen Regel. Für jeden Punkt steht unten, an welcher Stelle im GDD und in welchem Ticket du von Hand ändern müsstest. An GDD und Board wurde nichts verändert.

| Art der Abweichung | Anzahl | Nummern |
| --- | --- | --- |
| Widerspruch zu einer ausdrücklichen Regel | 7 | B4, F1, F2, F3, F5, F6, F9 |
| Wert oder Umfang weicht ab | 14 | B1, B2, B3, B5 bis B9, F4, F14, F15, F17, F18, F19 |
| Im GDD offen (OPEN), im Prototyp entschieden | 11 | B11 bis B18, B20, F20, F23 |
| Fehlt in GDD und Board | 10 | B10, F7, F8, F10 bis F13, F16, F21, F22 |
| GDD und Board widersprechen sich untereinander | 1 | B19 |
| Nur Technik des Prototyps, nichts zu ändern | 1 | F24 |

### Grundlage

- **Prototyp:** Version 0.9.0 vom 13.12.2026, Werte aus dem Quelltext.
- **GDD:** Export vom 28.11.2026 (Projektdatei `Eisenbund-GDD-2026-11-28.zip`).
- **Board:** Export `All Epics Features PBI2.csv` aus dem Projekt, nicht der Live-Stand in Azure DevOps. Was nach dem Export geändert wurde, fehlt hier.

### Lesehilfe

- **B** steht für Balancing, **F** für Features. Dieselbe Nummer gilt in allen Abschnitten.
- **Vorgabe** heißt: von dir am 13.12. so verlangt. **Annahme** heißt: von Claude als erster Stand gesetzt und von dir noch nicht entschieden.
- Der Prototyp rechnet in Pixeln. 1 Unit aus dem GDD entspricht 4,6 px (Nahkampf 10 Units = 46 px).
- Sinnvolle Reihenfolge: erst die Annahmen entscheiden, dann das GDD ändern, dann das Board.

## Erst entscheiden: Annahmen im Prototyp

31 Punkte enthalten Werte, die Claude gesetzt hat und die du noch nicht entschieden hast. Trage sie erst in GDD und Board ein, wenn du den Wert übernimmst oder ersetzt.

| Nr. | Annahme im Prototyp | Zu entscheiden |
| --- | --- | --- |
| B5 | Gegner je Ansturm = (6 + 2w + 0,02w²) × 1,2, gerundet | Kurve übernehmen oder eigene Tabelle für 50 Anstürme |
| B6 | Spawn-Zeitfenster 24 + 2,2w Sekunden, mindestens 30, höchstens 120 | Übernehmen oder feste Dauern |
| B7 | Höchstens 4 + w Gegner gleichzeitig | Übernehmen oder Grenze je Ansturm |
| B8 | Spawnpunkte: 1 (Ansturm 1 bis 2), 2 (3 bis 5), 3 (6 bis 9), 4 (ab 10) | Staffelung bestätigen |
| B9 | Fernkämpfer ab Ansturm 3 (je Ansturm +3 %, höchstens 30 %), Schwere ab 4 (+2 %, höchstens 22 %) | Anteile bestätigen |
| B10 | Gegner je Ansturm +7 % HP und +2 % Schaden | Übernehmen; das GDD will Zahlen-Skalierung nur nachrangig (6.12) |
| B11 | Abriss erstattet 50 %, abgerundet | Prozentsatz und Rundung festlegen |
| B12 | Reparaturkosten werden aufgerundet | Rundung festlegen |
| B13 | Feuerstelle reparierbar: 20 Holz + 10 Stein je Schritt | Ob reparierbar und zu welchem Preis |
| B14 | Wiederbeleben: 1,5 s halten, Reichweite 56 px (etwa 12 Units) | Dauer und Reichweite |
| B15 | Dash: Axtkämpfer 124 px, 2,5 s Abklingzeit, 0,28 s unverwundbar; Framea 104 px, 2 s, 0,42 s; kein Dash in der Stabilisierung | Werte und die offene Frage zur Stabilisierung |
| B16 | Aufladen 0,6 s; Lauftempo 50 % beim Laden, 60 % beim Schlag | Werte bestätigen |
| B17 | Power: Radius 88 px (etwa 19 Units), 25 Schaden, 8 s Abklingzeit | Werte bestätigen |
| B18 | Baum gibt 2, 4 oder 6 Holz je Wachstumsstufe, 30 s je Stufe; Stein 60 Einheiten, füllt sich nach 180 s | Werte bestätigen |
| B19 | Flüchtlinge vor Ansturm 3 und 5, danach vor jedem fünften (10, 15 und so weiter), je 5 Personen | Rhythmus für 50 Anstürme |
| B20 | Angriffsrichtung wird 12 s vorher angesagt | Vorwarnzeit |
| F1 | Singleplayer ohne Wiederbelebung: Held am Boden ist Niederlage | Regel für einen Helden |
| F5 | Framea: Reichweite 270 px (etwa 59 Units), Wurf 0,42 s, aufgeladen 0,56 s; aufgeladener Wurf durchschlägt mehrere Gegner | Werte; Durchschlagen bricht die Regel „höchstens ein Ziel“ |
| F7 | Level: Bedarf 40 + 30 je Stufe, höchstens Stufe 40; +15 % Schaden, +20 HP, +10 % Angriffstempo oder +6 % Lauftempo | Alle Werte |
| F8 | Bauwerke und Türme werden je Team-Stufe 8 % stärker | Ob es das geben soll |
| F11 | Mauer 200 HP für 15 Holz + 5 Stein; Tor 260 HP für 25 Holz + 10 Stein | HP und Preise |
| F12 | Turm 120 HP, 50 Holz + 30 Stein, Reichweite 280 px (etwa 61 Units), 16 Schaden alle 0,9 s; die Wache bleibt im Ansturm auf dem Turm | Werte; Wache im Ansturm bestätigen |
| F13 | Holzfällerhütte 1 Holz alle 5 s, Steinsammlerhütte 1 Stein alle 8 s je Bewohner; Holzfällerhütte hat nur einen Platz | Tempo; Plätze der Holzfällerhütte |
| F14 | 12 Bauplätze | Anzahl bestätigen (verlangt war nur „mehr“) |
| F15 | Wolf 120 HP, Waldschrat 260 HP, 12 Lager; Stärke wächst je Ansturm um 5 % HP und 2 % Schaden | Werte; das GDD will Skalierung nach Helden-Fortschritt (11.11.4) |
| F16 | Bosse: Hati 2.200 HP, Hrimthurs 5.000 HP, Lindwurm 3.600 HP, mit Beute | Namen, Werte, Beute |
| F17 | Sieg schon nach dem 50. Ansturm, ohne General und ohne Tor-Eroberung | Ob die vereinfachte Form gelten soll |
| F18 | Namen „Asgard-Vorposten“, „Tor zur Erde“, „Bifröst“ statt Himil, Mittelgart, Torgrund | Welche Namen gelten |
| F19 | Jede Vorbereitung ist ein Tag, jeder Ansturm eine Nacht | Zuordnung bestätigen |
| F20 | Heuschrecken vor Ansturm 4, 12, 20 und so weiter: 3 Schwärme, 1 Nahrung alle 4 s | Ob das Ereignis bleibt |
| F23 | Auswahl wechseln: R, Mausrad, Num +, LT + Steuerkreuz. Abbrechen und früher starten: Q, Num −, LT + Y | Belegung bestätigen |

## Änderungen im GDD, nach Kapitel

Es sind 50 Stellen in den Kapiteln 1, 3 bis 8, 10, 11 und 13.1. Die Spalte „Ändern in“ sagt, was dort stehen müsste, wenn der Prototyp gelten soll.

### Kapitel 1 und 3

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 1, Absatz zur Eingabe („single keyboard user“) | Kein freigegebener Einzelspieler-Modus | Singleplayer und Singleplayer mit KI-Partner als Modi nennen | F1, F2 |
| 1, Absatz zu Klassen („no rigid cooperative classes“) | Keine festen Klassen | Zwei wählbare Klassen: Axtkämpfer und Framea-Werfer | F5 |
| 3.8 Construction During Threats | Kein Bauen während einer Bedrohung; Pausenlängen OPEN | Bauen jederzeit erlaubt, auch im Ansturm; Vorbereitung 120 s | F9, B3 |
| 3.9 Manual Hero Repair | Nur in der Vorbereitung und ohne Gegner in der Siedlung; Rundung OPEN; Feuerstelle OPEN | Reparatur jederzeit; Kosten aufgerundet; Feuerstelle 20 Holz + 10 Stein je Schritt | F9, B12, B13 |
| 3.9, neuer Unterabschnitt | Nur Schritt-Reparatur und (nicht im Slice) automatische Reparatur | Abfrage nach jedem Ansturm: alles auf volle HP für die Summe der Schritte; zerstörte Mauern und Tore zum Baupreis | F10 |
| 3.10 Production During Settlement Attacks | Zivile Produktion ruht im Angriff; früher Start nur mit beiden Spielern | Ergänzen: Hütten ruhen auch in der Vorbereitung, solange ein Gegner in der Basis steht; im Singleplayer startet der eine Spieler allein früher | F13, F1 |

### Kapitel 4

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 4.2 Hero Identity | Keine feste Klassentrennung; Fortschritt über Ausrüstung, Meta Cards, Artefakte | Zwei Klassen mit Wahl vor dem Start; Team-Erfahrung mit Stufenwahl | F5, F7 |
| 4.3 Movement | Ein Tastaturspieler ist kein Einzelspieler-Modus | Singleplayer mit einem Helden ergänzen | F1 |
| 4.4 Core Combat Input | Nahkampf, höchstens ein Ziel; Fernkampf erst später; Werte konfigurierbar | Framea als Fernkampf-Klasse; aufgeladener Wurf trifft mehrere; nächster Schlag direkt nach der Animation; Aufladen 0,6 s | F5, B1, B16 |
| 4.6 Power Ability | Flächenangriff ohne Werte | Rundschlag: Radius etwa 19 Units, 25 Schaden, 8 s; Framea: Speerfächer mit 5 Speeren | B17, F5 |
| 4.9 Dash | Für alle gleich, unabhängig von der Klasse; Werte und Dash in der Stabilisierung OPEN | Axtkämpfer stößt Gegner 1 s um (Schwere und Bosse nicht), Framea weicht aus; Werte aus B15; kein Dash in der Stabilisierung | F6, B15 |
| 4.14 Revival | Dauer kurz, konfigurierbar, OPEN | 1,5 s | B14 |
| 4.17 Failure Through Hero Defeat | Beide Helden am Boden ist Niederlage | Ergänzen: mit einem Helden ist dessen Niederschlag die Niederlage | F1 |
| 4.20 Online Co-op Camera | Eigene Kamera je Spieler nur für zurückgestelltes natives Online | Gilt jetzt für Lokal Koop (2 PCs) | F3 |
| 4.27 Input Compatibility | Sekundärtaste: Tippen verarbeitet, Halten fragt Abriss an; LT + Y undefiniert | Tippen weist an Hütte und Turm Bewohner zu; Belegung aus F23 eintragen | F13, F12, F23 |

### Kapitel 5

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 5.2 Settlement Structure | Sechs Bauplätze plus Feuerstelle | 12 Bauplätze, 16 Turmplätze, Wall-Linie mit 16 Mauern und 4 Toren | F14, F12, F11 |
| 5.3, „Current Vertical Slice construction“ | Bauen nur in der Vorbereitung und ohne Gegner in der Basis | Bauen jederzeit | F9 |
| 5.4, „Current Vertical Slice demolition contract“ | Erstattung OPEN, „50 % nicht freigegeben“ | 50 %, abgerundet; Türme abreißbar, Mauern und Tore nicht | B11, F11, F12 |
| 5.9, Tabelle der Schläge | 5 / 3 / 2 | 10 / 6 / 4 | B2 |
| 5.10 Production Buildings | Arbeiter-Produktion nur im späteren Produkt | Jetzt enthalten: Holzfällerhütte 1 Platz, 1 Holz alle 5 s; Steinsammlerhütte 3 Plätze, je 1 Stein alle 8 s | F13 |
| 5.10, Tabelle „building functionality“ | Vier Zeilen, Schläge 5 / 3 / 2 | Schläge 10 / 6 / 4; neue Zeile Hütten-Produktion (ruht bei 50 % oder weniger); neue Zeile Pfeilturm (arbeitet bis 0 HP) | B2, F13, F12 |
| 5.11 Villager Assignment | Plätze je Gebäude, ohne Zahlen | Holzfällerhütte 1, Steinsammlerhütte 3, Pfeilturm 1 | F13, F12 |
| 5.16 Housing | Flüchtlinge können auch bei vollem Wohnraum kommen | Entscheiden: Der Prototyp folgt PBI 665 und erlaubt Aufnahme nur bei freiem Wohnraum | B19 |
| 5.25 Building Repair and Economy Recovery | Wie 3.9 | Wie 3.9 | F9, F10 |

### Kapitel 6

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 6.2, „Vertical Slice combat and recovery contract“ | Beide Helden gleich; höchstens ein Ziel; beide am Boden ist Niederlage | Zwei Klassen; Framea-Ausnahme beim aufgeladenen Wurf; Dash-Wirkung; Regel für einen Helden | F5, F6, F1 |
| 6.8 Defensive Structures | Türme nur als Beispiel | Pfeilturm mit Werten aus F12; Mauer und Tor mit Werten aus F11 | F12, F11 |
| 6.9 Threat Telegraphing | Ohne Zahl | Richtung 12 s vor dem Ansturm | B20 |
| 6.11 Attack Routes | Ohne Wall-Regel | Gegner greifen Tor oder Mauer nur an, wenn kein Eingang offen ist; Helden gehen durch Tore | F11 |
| 6.12 Difficulty Escalation | Zahlen-Skalierung nachrangig; Angriffe anfangs auch bei Tag | +7 % HP und +2 % Schaden je Ansturm; im Prototyp jeder Ansturm bei Nacht | B10, F19 |
| 6.13 Wave Completion Models | Zwei Modelle | Prototyp: Spawn-Zeitfenster, danach endet der Ansturm, wenn alle besiegt sind | B6 |
| 6.14 Preparation Time | Dauer in Kapitel 11; Slice über PBI 672 | 120 s, jede Vorbereitung gleich lang | B3 |
| 6.15 Major Enemies | Eten-Kommandanten, keine freien Bosse | Drei optionale Bosse in der Welt | F16 |
| 6.26 50 Assaults | Sieg mit besiegtem General; Tor-Eroberung als Niederlage; drei Stellungen; Bauen nur zwischen Anstürmen; Waldgegner nach Helden-Fortschritt | Stand des Prototyps eintragen oder als Abweichung kennzeichnen: Sieg nach Ansturm 50, eine Basis, Bauen jederzeit, Waldgegner wachsen je Ansturm, Level-System | F17, F9, F15, F7 |

### Kapitel 7, 8 und 10

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 7.13, 7.14 Ressourcen und Baumwachstum | Prinzip ohne Werte | Werte aus B18 | B18 |
| 7.18 Ancient Rune Artifact | Aktivierung braucht zwei Personen | Ergänzen: im Singleplayer aktiviert ein Held allein | F1 |
| 7.22, 7.23 Day and Night | Zyklus; Nacht gefährlicher | Vorbereitung ist Tag, Ansturm ist Nacht; Licht und Schlagschatten folgen Sonne und Mond | F19 |
| 8 Setting | Himil (Asgard), Mittelgart (Midgard), Torgrund | Namen des Prototyps abgleichen: Asgard-Vorposten, Tor zur Erde, Bifröst | F18 |
| 10.3, 10.10 HUD und Siedlungsanzeigen | Geteilte Ressourcen einmal | Vier Gruppen; Ertrag pro Minute; Volk mit frei, Hütten, Türme | F21 |
| 10.15.1 Dynamic music | Prinzip bestätigt, Details OPEN | Regel: Kampfmusik bei Ansturm oder wenn ein Gegner einen Helden im Visier hat; ruhig nach 3,5 s | F22 |
| 10.17.1 Main Menu | Kampagne und 50 Anstürme; kein Online-Menü | Vier Modi: Lokal Koop (1 PC), Lokal Koop (2 PCs), Singleplayer, Singleplayer mit KI-Partner | F4, F3 |

### Kapitel 11 und 13.1

| Abschnitt | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 11.3.1 Two-player session contract | Genau zwei Helden, keine festen Klassen | Auch ein Held; zwei Klassen | F1, F5 |
| 11.3.2 Input ownership | Ein Tastaturspieler ist kein Solo-Modus; rechter Stick ohne Funktion | Singleplayer ergänzen; rechter Stick überschreibt die Blickrichtung (so steht es in PBI 1154) | F1, F23 |
| 11.3.3, 11.3.4 Remote Play und natives Online | Nur Remote Play Together; natives Online zurückgestellt | Direkte Verbindung zweier Rechner im selben Netz, der Host rechnet, Lobby mit Bereit-Schaltung | F3 |
| 11.6 Combat Systems | Winkel, Dash-Dauer, Rundung OPEN | Werte aus B1, B14 bis B17 | B1, B14 bis B17 |
| 11.7 Economy, „Confirmed Vertical Slice“ | Sechs Plätze; 5 / 3 / 2; Bauen nur in der Vorbereitung; keine Produktionsrate freigegeben; Erstattung OPEN | 12 Plätze; 10 / 6 / 4; Bauen jederzeit; Raten aus F13; 50 % | F14, B2, F9, F13, B11 |
| 11.8 Wave Director | Nicht nur HP-Anstieg; Vorwarnzeit, Mischung, Vorbereitung OPEN | Kurven aus B5 bis B10; 12 s; 120 s | B5 bis B10, B20, B3 |
| 11.11 Fifty-Assault Challenge | General, Tor, Team-Score, Waldgegner nach Helden-Fortschritt | Wie 6.26 | F17, F15 |
| 13.1, „Buildings“ | Sechs Plätze, fünf Gebäudetypen, Schläge 5 / 3 / 2 bei #656 und #658 | 12 Plätze; zusätzlich Mauer, Tor, Pfeilturm; 10 / 6 / 4; Produktion mit Bewohnern | F14, F11, F12, B2, F13 |
| 13.1, „Current Slice design baseline“ | Zeilen zu Sammeln, Abriss, Reparatur, Steuerung; natives Online ausgeschlossen | Jede Zeile an B2, B11, F9, F23 anpassen; Zeile „Excluded“ wegen F3 und der 50 Anstürme ändern | B2, B11, F9, F23, F3, B4 |
| 13.1, „Open decisions“ Nr. 1 bis 5 | Offene Punkte | Entschiedene Punkte streichen: Erstattung, Rundung, Feuerstelle, Wiederbelebungsdauer, Dash, Heuschrecken | B11 bis B15, F20 |

## Änderungen im Board, nach Ticket

26 bestehende Tickets sind betroffen. Tickets mit Status Done sind markiert, weil dort eine Änderung die Abnahme nachträglich umschreibt; dafür ist ein Folgeticket meist sauberer.

### Epic und Features

| Ticket | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 644 Vertical Slice (Epic) | Fünf Anstürme; sechs Bauplätze; fünf Gebäudetypen; 50 Anstürme und natives Online ausdrücklich außerhalb; Heuschrecken-Ereignis noch zu definieren | Erst entscheiden, ob der Prototyp den Slice ändert oder daneben steht. Wenn er ändert: Umfang an B4, F14, F11, F12 und F3 anpassen und F20 als Definition des Ereignisses eintragen | B4, F14, F11, F12, F3, F20 |
| 845 Introduce 50-Waves Mode (Feature, Alpha) | Eigener Modus mit 50 Anstürmen, ohne Werte | Stand des Prototyps eintragen: Sieg nach Ansturm 50, Kurven aus B5 bis B10. Die neuen Tickets aus dem nächsten Abschnitt hier einhängen | B4 bis B10, F17 |
| 664 Population & Survival (Feature, Alpha) | Enthält PBI 665 | Bewohner-Arbeit in Hütten und auf Türmen ergänzen oder als eigenes Ticket einhängen | F13, F12 |

### Bauen und Wirtschaft

| Ticket | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 654 Hero Construction on Predefined Building Plots | Sechs Bauplätze aus #674; Bauen nur in der Vorbereitung und ohne Gegner in der Basis | 12 Bauplätze; Bauen jederzeit; zusätzliche Platzarten Mauer, Tor, Turm | F14, F9, F11, F12 |
| 656 Programming: Woodcutter Hut … | Hütte senkt die Schläge von 5 auf 3 | Von 10 auf 6; dazu Produktion mit Bewohnern (Holz 1 je 5 s, Stein 1 je 8 s je Bewohner) | B2, F13 |
| 811 Buildings can produce Resources periodically (Task, QA) | Nur der Titel | Prüffälle ergänzen: nur mit Bewohner, nicht im Ansturm, nicht mit Gegnern in der Basis, nicht bei 50 % HP oder weniger | F13 |
| 657 Basic Resource Gathering | 5 Schläge, mit Hütten 3 und 2 | 10, 6 und 4 | B2 |
| 1155 Stacking Gathering Bonus | Tabelle 5 / 3 / 2 | 10 / 6 / 4 | B2 |
| 1156 Building Functional Outage at or Below 50 Percent HP | Gilt für alle Gebäude mit Funktion | Ausnahme Pfeilturm (arbeitet bis 0 HP); Hütten-Produktion ruht bei 50 % oder weniger | F12, F13 |
| 1160 Building Demolition, Resource Refund and Plot Reuse | Erstattung offen, kein ungenehmigter Standardwert; Wiederaufbau nur in der Vorbereitung | 50 %, abgerundet; Wiederaufbau jederzeit; Mauern und Tore nicht abreißbar | B11, F9, F11 |
| 667 Repair Between Waves | Nur in der Vorbereitung; Feuerstelle offen | Jederzeit; Kosten aufgerundet; Feuerstelle 20 Holz + 10 Stein; Sammel-Reparatur nach dem Ansturm | F9, B12, B13, F10 |
| 665 Refugee Events | Ansturm 3 und 5; Aufnahme nur bei freiem Wohnraum; 50 % Strafe | Danach vor jedem fünften Ansturm; Gruppe 5 Personen. Den Widerspruch zu GDD 5.16 klären | B19 |
| 674 Level Design - Germanic Base (Done) | Mauer steht, ist nicht angreifbar, 4 Eingänge, 6 Bauplätze | Nicht ändern. Folgeticket: Wall wird gebaut und ist angreifbar, 12 Bauplätze, 16 Turmplätze | F11, F14, F12 |

### Kampf und Anstürme

| Ticket | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 672 Updating the Wave and Prep Phases | Tabelle für 5 Anstürme: 8 bis 120 Gegner, 60 bis 300 s, Vorbereitung 60 s, höchstens 2 / 4 / 7 / 11 / unbegrenzt aktiv, Fernkämpfer und Schwere ab Ansturm 3 | Formeln aus B5 bis B9 für 50 Anstürme; Vorbereitung 120 s; Schwere erst ab Ansturm 4 | B3 bis B9 |
| 708 Hero Stats System for Melee Fighter | Attack Interval 1,5 s | Kein Intervall: nächster Schlag direkt nach der Animation (0,2 s, aufgeladen 0,3 s) | B1 |
| 709 Enemy Stat System | Referenz-Held mit Intervall 1,5 s; feste Gegnerwerte | Referenz anpassen; Zuwachs je Ansturm (+7 % HP, +2 % Schaden) ergänzen. Die Grundwerte stimmen | B1, B10 |
| 1212 Introduce Hero Type 1: Melee fighter | Beide starten mit demselben Helden-Typ | Klasse je Spieler wählbar | F5 |
| 848 Hero Build Customization (No Fixed Classes) | Keine festen Klassen | Entscheiden: Ticket ändern oder den Prototyp als Abweichung führen | F5 |
| 1162 Combat Readability and Enemy Interrupt Feedback | Normaler und aufgeladener Angriff treffen höchstens ein Ziel | Ausnahme: aufgeladener Framea-Wurf; Dash stößt um | F5, F6 |
| 653 Co-op Revive System | Dauer kurz und konfigurierbar | 1,5 s; Regel für einen Helden | B14, F1 |
| 1161 Revive Stabilization | Dash in der Stabilisierung: „To be decided“ | Entschieden: kein Dash | B15 |

### Steuerung, HUD und Abnahme

| Ticket | Steht dort heute | Ändern in | Nr. |
| --- | --- | --- | --- |
| 1154 Unified Keyboard and Xbox Controls | LT + Y und RB reserviert; Singleplayer ist nur Eingabe-Kompatibilität, kein eigener Umfang | LT + Y: abbrechen und früher starten; LT + Steuerkreuz: Auswahl; Sekundärtaste tippen: Bewohner zuweisen; Singleplayer als Modus | F23, F13, F1 |
| 1209 Keyboard Controls 2 Players 1 Keyboard | Kein Tastenpaar für die Bauauswahl gefunden | R / Q für Spieler 1, Num + / Num − für Spieler 2 | F23 |
| 1013 Dynamic HUD for Vertical Slice | Geteilte Ressourcen einmal anzeigen | Vier Gruppen, Ertrag pro Minute, Volk mit frei, Hütten, Türme | F21 |
| 1163 Audio Prototypes | Liste der Pflicht-Klänge; Warnungen vor Musik | Eigene Klänge für Holz, Stein und Treffer am Gegner; Regel der dynamischen Musik | F22 |
| 1165 Five-Wave Internal Playtest, Release Gate and Evidence | Fünf Anstürme, sechs Bauplätze | Nur ändern, wenn 644 geändert wird | B4, F14 |

## Neue Tickets

Für 17 Inhalte des Prototyps gibt es im Export kein Ticket. Die Spalte „Einhängen unter“ ist ein Vorschlag von Claude; die Feature-Nummern stammen aus dem Export.

| Titel-Vorschlag | Einhängen unter | Kern des Inhalts | Nr. |
| --- | --- | --- | --- |
| Ansturm-Kurve für 50 Anstürme | 845 Introduce 50-Waves Mode | Formeln für Anzahl, Zeitfenster, gleichzeitig aktive Gegner, Spawnpunkte, Mischung und Zuwachs; Vorbereitung 120 s | B3 bis B10 |
| Wall und Tore bauen | 845 oder 650 Buildings & Construction | 16 Mauerstücke und 4 Tore nur entlang der Linie; Mauer 200 HP, Tor 260 HP; Helden gehen durch Tore; Gegner greifen den Wall nur an, wenn kein Eingang offen ist; nicht abreißbar | F11 |
| Pfeiltürme mit Besatzung | 845 oder 650 | 16 Plätze am Wall, keine Obergrenze; 1 Bewohner nötig; schießt selbstständig; arbeitet bis 0 HP; abreißbar | F12 |
| Bewohner arbeiten in Hütten | 664 Population & Survival | Zuweisen per Sekundärtaste; Holzfällerhütte 1 Platz, Steinsammlerhütte 3; Ertrag je Bewohner; ruht im Ansturm, mit Gegnern in der Basis und bei 50 % HP oder weniger | F13 |
| Mehr Bauplätze in der Basis | 650 | 12 statt 6 Bauplätze, Lage im Level | F14 |
| Bauen und Reparieren im Ansturm | 650 | Aufhebung der Sperre aus 654 und 667 | F9 |
| Sammel-Reparatur nach dem Ansturm | 650 | Abfrage mit Gesamtpreis; zerstörte Mauern und Tore zum Baupreis | F10 |
| Team-Erfahrung und Helden-Stufen | 721 Player, Hero and NPC Systems | Gemeinsame Erfahrung; je Stufe wählt jeder Held einen von vier Boni; höchstens Stufe 40 | F7 |
| Befestigung je Team-Stufe | 721 | Bauwerke und Türme +8 % je Stufe | F8 |
| Klassen: Axtkämpfer und Framea-Werfer | 721, neben 849 Introduce Two Playable Hero Characters | Wahl vor dem Start; Framea mit Fernkampf, Speerfächer und Ausweich-Dash; Axtkämpfer stößt mit Dash um | F5, F6 |
| Waldgegner und Lager | 845 | Wolf und Waldschrat an 12 Lagern; greifen nur in der Nähe an; Zuwachs je Ansturm | F15 |
| Drei Bosse in der Welt | 845 | Hati, Hrimthurs, Lindwurm mit eigenen Werten und Beute | F16 |
| Tageszeit, Licht und Schatten | 845 oder 673 Visual Change (Done, daher Folgeticket) | Vorbereitung ist Tag, Ansturm ist Nacht; Schlagschatten nach Sonne und Mond; Feuer und Runen leuchten; abschaltbar | F19 |
| Dynamische Musik | 652 oder als Erweiterung von 1163 | Waldmusik in Ruhe; Kampfmusik bei Ansturm oder Aggro; zurück nach 3,5 s | F22 |
| Modi Singleplayer und Singleplayer mit KI-Partner | 721 | Ein Held bei gleicher Stärke der Anstürme; KI-Partner nimmt die andere Klasse | F1, F2 |
| Lokal Koop (2 PCs) mit Lobby | 721 | Direkte Verbindung im selben Netz über Einladungs-Code oder Link; Lobby mit Heldenwahl; Gast schaltet bereit, erst dann kann der Host starten; Host stellt das Spiel ein; Pause bei Verbindungsabbruch | F3 |
| Hauptmenü mit vier Modi | 668 Minimal Prototype HUD & UI (Done, daher Folgeticket) | Lokal Koop (1 PC), Lokal Koop (2 PCs), Singleplayer, Singleplayer mit KI-Partner | F4 |

Für das Heuschrecken-Ereignis (F20) gibt es ebenfalls kein eigenes Ticket; das Epic 644 verlangt nur, dass es definiert wird.

## Vergleichsliste Balancing

Vier der 20 Werte stammen aus deinen Vorgaben (B1 bis B4), die übrigen 16 sind Annahmen oder folgen einem Ticket. „w“ steht für die Nummer des Ansturms.

| Nr. | Thema | Prototyp 0.9.0 | GDD | Board | Herkunft |
| --- | --- | --- | --- | --- | --- |
| B1 | Angriffstempo | Kein Intervall; nächster Schlag nach 0,2 s, aufgeladen 0,3 s | 4.4: konfigurierbar | 708, 709: 1,5 s | Vorgabe; Dauer der Animation ist Annahme |
| B2 | Schläge je Holz oder Stein | 10, mit einer Hütte 6, ab zwei Hütten 4 | 5.9, 11.7.2, 13.1: 5 / 3 / 2 | 657, 1155: 5 / 3 / 2; 656: 5 auf 3 | Vorgabe (halbes Tempo) |
| B3 | Vorbereitung | 120 s, immer gleich | 6.14, 11.8: offen | 672: 60 s | Vorgabe (einheitlich, dann verdoppelt) |
| B4 | Anzahl Anstürme | 50 | Slice 5; 50 als eigener Modus (6.26) | 644, 672, 1165: 5; 845: 50 im Alpha | Vorgabe |
| B5 | Gegner je Ansturm | 10, 12, 15, 17, 20 (w1 bis 5); 34 (w10); 82 (w25); 187 (w50) | Keine Zahlen | 672: 8, 20, 44, 76, 120 | Kurve Annahme; +20 % Vorgabe |
| B6 | Dauer | Spawn-Zeitfenster 30 s (w1), 46 s (w10), 120 s (ab w44); Ende, wenn alle besiegt sind | 6.13: zwei Modelle | 672: 60 bis 300 s | Annahme |
| B7 | Gleichzeitig aktive Gegner | 4 + w, also 5 bis 54 | Keine Zahlen | 672: 2, 4, 7, 11, unbegrenzt | Annahme |
| B8 | Spawnpunkte | 1 (w1 bis 2), 2 (w3 bis 5), 3 (w6 bis 9), 4 (ab w10) | 11.8: je Szenario | 672: 1, 2, 3, 4, 4 | Annahme |
| B9 | Mischung | Fernkämpfer ab w3 bis 30 %; Schwere ab w4 bis 22 % | 11.8: offen | 672: beide ab w3 | Annahme |
| B10 | Zuwachs je Ansturm | +7 % HP, +2 % Schaden | 6.12, 11.8: Schwierigkeit nicht vor allem über HP | 709: feste Werte | Annahme |
| B11 | Erstattung beim Abriss | 50 %, abgerundet | 5.4, 11.7.3, 13.1: offen | 1160: offen | Annahme |
| B12 | Rundung der Reparaturkosten | Aufgerundet | 3.9, 11.7.3: offen | 667: nicht geregelt | Annahme |
| B13 | Feuerstelle reparieren | 20 Holz + 10 Stein je 25 % | 3.9, 11.7.3: offen | 667: offen | Annahme |
| B14 | Wiederbeleben | 1,5 s, Reichweite etwa 12 Units | 4.14: offen | 653: kurz, konfigurierbar | Annahme |
| B15 | Dash | Axtkämpfer 124 px, 2,5 s, 0,28 s unverwundbar; Framea 104 px, 2 s, 0,42 s; kein Dash in der Stabilisierung | 4.9, 11.6: offen | 1161: „To be decided“ | Annahme |
| B16 | Aufladen | 0,6 s; Lauftempo 50 %, beim Schlag 60 % | 4.4: konfigurierbar | 1162: langsamer beim Laden, ohne Wert | Annahme |
| B17 | Power | Radius etwa 19 Units, 25 Schaden, 8 s | 4.6: ohne Werte | 1154: Power von Beginn an | Annahme |
| B18 | Vorräte | Baum 2 / 4 / 6 Holz, 30 s je Stufe; Stein 60, neu nach 180 s | 7.13, 7.14: Prinzip | Keine Werte | Annahme |
| B19 | Flüchtlinge | Vor w3 und w5, dann vor jedem fünften; 5 Personen; nur bei freiem Wohnraum; 50 % Strafe | 5.16: auch bei vollem Wohnraum | 665: w3 und w5, nur bei freiem Wohnraum, 50 % | Folgt 665; Rhythmus Annahme |
| B20 | Vorwarnung | Richtung 12 s vorher | 6.9, 11.8.2: offen | Kein Ticket | Annahme |

## Vergleichsliste Features

Von den 24 Punkten gehen 20 auf deine Vorgaben zurück; 4 hat Claude ergänzt (F8, F18, F20, F23). Bei 10 der Vorgaben sind einzelne Werte oder Regeln Annahmen.

| Nr. | Feature | Prototyp 0.9.0 | GDD | Board | Herkunft |
| --- | --- | --- | --- | --- | --- |
| F1 | Singleplayer | Ein Held, gleiche Anstürme, keine Wiederbelebung, Rune und früher Start allein | 1, 4.3, 11.3.2: kein freigegebener Modus | 1154: nur Eingabe-Kompatibilität | Vorgabe; Solo-Regeln Annahme |
| F2 | Singleplayer mit KI-Partner | Zweiter Held wird vom Spiel gesteuert | Nicht vorgesehen | Kein Ticket | Vorgabe |
| F3 | Lokal Koop (2 PCs) | Direkte Verbindung im selben Netz, Lobby, Bereit-Schaltung, eigene Kamera je Spieler | 11.3.4, 4.20, 13.1: natives Online zurückgestellt | 644: außerhalb des Slice | Vorgabe |
| F4 | Hauptmenü | Vier Modi | 10.17.1: Kampagne und 50 Anstürme | Kein Ticket | Vorgabe |
| F5 | Klassen | Axtkämpfer und Framea-Werfer wählbar; aufgeladener Wurf durchschlägt | 1, 4.2, 11.3.1: keine festen Klassen; 4.4, 6.2: höchstens ein Ziel | 848, 1212, 1162 | Vorgabe (Framea); Werte Annahme |
| F6 | Dash-Wirkung | Axtkämpfer stößt 1 s um, außer Schwere und Bosse; Framea weicht aus | 4.9: für alle gleich | 1162: regelt nur, dass Schwere das Aufladen unterbrechen | Vorgabe |
| F7 | Helden-Stufen | Team-Erfahrung, bis Stufe 40, Wahl aus vier Boni | Nicht vorgesehen; Fortschritt über Ausrüstung und Meta Cards | 846 Meta Progression ist etwas anderes | Vorgabe; Werte Annahme |
| F8 | Befestigung je Stufe | Bauwerke und Türme +8 % je Team-Stufe | Nicht vorgesehen | Kein Ticket | Annahme |
| F9 | Bauen und Reparieren im Ansturm | Jederzeit | 3.8, 3.9, 5.3, 11.7.3: nur in der Vorbereitung, ohne Gegner in der Basis | 654, 667, 1160 | Vorgabe |
| F10 | Sammel-Reparatur | Abfrage nach jedem Ansturm | 3.9: automatische Reparatur nicht im Slice | Kein Ticket | Vorgabe |
| F11 | Wall und Tore | Müssen gebaut werden; angreifbar; 16 Mauern, 4 Tore | 6.8: nur als Beispiel | 674 (Done): Mauer steht und ist nicht angreifbar | Vorgabe; Werte Annahme |
| F12 | Pfeiltürme | 16 Plätze, keine Obergrenze, 1 Bewohner, arbeiten bis 0 HP | 6.8: Türme mit zugewiesenen Bewohnern möglich; 5.10: 50-%-Regel | 1156: 50-%-Regel ohne Ausnahme | Vorgabe; Werte Annahme |
| F13 | Bewohner-Produktion | Holzfällerhütte 1, Steinsammlerhütte 3 Bewohner; ruht im Ansturm und mit Gegnern in der Basis | 5.10, 11.7.2: erst im späteren Produkt, keine Rate freigegeben | 811 (Task): nur Titel | Vorgabe; Tempo Annahme |
| F14 | Bauplätze | 12 | 5.2, 11.7.2, 13.1: sechs | 644, 654, 674, 1165: sechs | Vorgabe (mehr); Anzahl Annahme |
| F15 | Waldgegner | Wolf und Waldschrat an 12 Lagern; Zuwachs je Ansturm | 6.26, 11.11.4: Stärke nach Helden-Fortschritt | Kein Ticket | Vorgabe; Skalierung Annahme |
| F16 | Bosse | Hati, Hrimthurs, Lindwurm, frei in der Welt | 6.15: Eten-Kommandanten und General | Kein Ticket | Vorgabe; Namen und Werte Annahme |
| F17 | Sieg und Niederlage | Sieg nach Ansturm 50; Niederlage bei Feuerstelle 0 HP oder allen Helden am Boden | 6.26: General besiegen; Tor-Eroberung als Niederlage | 845: ohne Regel | Vorgabe (50 überleben) |
| F18 | Namen | Asgard-Vorposten, Tor zur Erde, Bifröst | 8, 6.26: Himil (Asgard), Mittelgart (Midgard), Torgrund | Kein Ticket | Annahme |
| F19 | Tag und Nacht | Vorbereitung Tag, Ansturm Nacht; Licht und Schatten | 7.22, 7.23: Zyklus; 6.12: früh nicht bei Nacht | 678: Anzeige optional | Vorgabe (Licht); Zuordnung Annahme |
| F20 | Heuschrecken | Vor Ansturm 4, 12, 20 und so weiter; 3 Schwärme fressen Nahrung | 13.1: offene Entscheidung Nr. 5 | 644: Ereignis noch zu definieren | Annahme |
| F21 | Ressourcenleiste | Vier Gruppen, Ertrag pro Minute, Volk aufgeschlüsselt | 10.3, 10.10 | 1013, 678 | Vorgabe |
| F22 | Klang und Musik | Eigene Klänge für Holz, Stein, Treffer; Musik folgt Aggro und Ansturm | 10.15.1: bestätigt, Details offen | 1163 | Vorgabe |
| F23 | Steuerung | Zusätzliche Tasten für Auswahl, Abbrechen, früher starten; rechter Stick überschreibt den Blick | 11.3.2: rechter Stick ohne Funktion; 4.27: LT + Y undefiniert | 1154: rechter Stick überschreibt; LT + Y reserviert | Annahme |
| F24 | Nur Technik des Prototyps | Touch-Steuerung, installierbare App, Ausschluss von Suchmaschinen | Nicht betroffen | Nicht betroffen | Vorgabe; nichts zu ändern |

## Deckungsgleich, nichts zu ändern

In 18 Punkten stimmt der Prototyp mit GDD und Board überein.

| Thema | Wert im Prototyp | Quelle |
| --- | --- | --- |
| Helden-Grundwerte | 100 HP, 25 Schaden, aufgeladen ×2, 3 HP/s Regeneration nur ohne Aggro, 5 % Schadensreduktion, Nahkampf 10 Units, keine kritischen Treffer | PBI 708, 1212 |
| Gegner-Grundwerte | Nahkämpfer 65 HP, 10 Schaden, 2,0 s; Fernkämpfer 45 HP, 8 Schaden, 2,5 s, 35 Units; Schwerer 125 HP, 15 Schaden, 2,5 s | PBI 709 |
| Gegner-Tempo | 0,8 / 0,7 / 0,6 | PBI 709 |
| Gebäudewerte | Holzfällerhütte 20 HP, Steinsammlerhütte 30 HP, Küche 150 HP, Raffinerie 70 HP, Hūs 100 HP, Feuerstelle 100 HP | GDD 13.1 |
| Baukosten | Holzfällerhütte 40 Holz; Steinsammlerhütte 20 Holz + 20 Stein; Küche 100 + 100; Raffinerie 80 + 30; Hūs 100 Holz, 50 Stein, 30 Leder, 30 Nahrung | GDD 13.1 |
| Bevölkerung | 10 Bewohner am Start, +10 Wohnraum je Hūs, auch bei 50 % HP oder weniger | GDD 5.16, 13.1 |
| Startvorrat | 20 Nahrung | PBI 659 |
| Jagd | 3 Treffer, 4 Rohfleisch und 2 Rohhaut, Tiere kehren zur Vorbereitung zurück | PBI 660 |
| Reparatur-Schritt | +25 % HP für 20 % der Baukosten | GDD 3.9, PBI 667 |
| Abriss | 1 s halten, dann bestätigen; Feuerstelle nie | GDD 5.4, PBI 1160 |
| 50-%-Regel | Gebäude mit 50 % HP oder weniger verlieren ihre Funktion (Ausnahme Türme, siehe F12) | GDD 5.10, PBI 1156 |
| Stabilisierung | 1 s, Heilung auf 10 %, Start mit 1 HP | GDD 4.14, PBI 1161 |
| Produktion im Angriff | Zivile Produktion ruht | GDD 3.10, 5.24 |
| Bauplatz-Fokus | Wechsel ab 0,5 Units Unterschied; Sperrhinweis 1,5 s | GDD 5.3 |
| Früher Start und Pause | Nur wenn beide Spieler zustimmen | GDD 10.7, 11.11.2 |
| Strafe für abgewiesene Flüchtlinge | Nächster Ansturm 50 % stärker | PBI 665 |
| Lautstärke | Getrennte Regler, Musik wird bei Warnungen leiser | GDD 10.15.4 |
| Verarbeitung | Küche und Raffinerie per Tastendruck des Helden | GDD 5.10, PBI 1154 |

Eine kleine Abweichung steckt in den Gegnerwerten: Der Schwere reicht im Prototyp 8 Units plus 8 px weit, weil sein Körper größer ist. PBI 709 nennt 8 Units.

## Im GDD oder Board, aber nicht im Prototyp

Zwölf Inhalte aus GDD und Board fehlen im Prototyp. Hier ist nichts zu ändern, solange der Prototyp nur als Testfeld dient; die Liste zeigt, was er über den Modus 50 Anstürme nicht aussagen kann.

| Inhalt | Quelle | Stand im Prototyp |
| --- | --- | --- |
| General und Endkampf als Siegbedingung | GDD 6.26, 6.15 | Fehlt; Sieg nach Ansturm 50 (F17) |
| Tor gemeinsam öffnen, Schild, Eroberung des Tors als Niederlage | GDD 6.26, 6.15.2 | Fehlt; das Tor ist nur Kulisse |
| Drei verbundene Stellungen mit zwei Außenposten | GDD 6.26, 6.15.1 | Eine Basis |
| Göttliche Sets von Donar und Wodan, Wahl vor Ansturm 1 | GDD 6.26, 11.6.3 | Fehlen |
| Team-Highscore und Rangliste | GDD 6.26, 11.11.5; PBI 724 | Fehlen |
| Abfolge der Gegner von lokalen Wesen bis zu Eten | GDD 6.26 | Drei Gegnertypen in allen 50 Anstürmen |
| Waldgegner-Stärke nach Fortschritt der Helden | GDD 6.26, 11.11.4 | Wächst je Ansturm (F15) |
| Kampagne mit fünf Missionen | GDD 10.17.1 | Fehlt |
| Meta Cards, Artefakt-Slot, Meta Progression | GDD 4.2; PBI 846, 848 | Fehlen; dafür Stufen (F7) |
| Aktive Fähigkeiten 2 bis 4 und Ultimate | GDD 11.6.1; PBI 1154 | Nur die Power ist belegt |
| Nahrungsverbrauch, Moral, Krankheit | GDD 11.7.4 | Fehlen; Nahrung wird nur für das Hūs gebraucht und von Heuschrecken gefressen |
| Eisen als Ressource | GDD 11.7.1 | Fehlt |
