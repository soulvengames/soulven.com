# Eisenbund: Abgleich Prototyp 0.12.0 mit GDD und Board

Dec 15, 2026 · @Eyüp

## Kurzfassung

Der Prototyp 0.12.0 weicht in 89 Punkten von GDD und Board ab: 61 aus dem Abgleich vom 14.12. und 28 neue. Von den 61 alten haben sich 16 mit dieser Version verändert. An GDD und Board wurde nichts geändert.

| Gruppe | Anzahl | Nummern |
| --- | --- | --- |
| Neu in 0.12.0 | 28 | B25 bis B35, F38 bis F54 |
| Aus dem Abgleich 0.11.0, in 0.12.0 verändert | 16 | B4, B5, B19, B22, F7, F13 bis F17, F19 bis F22, F29, F32 |
| Aus dem Abgleich 0.11.0, unverändert | 45 | alle übrigen aus B1 bis B24 und F1 bis F37 |

Drei neue Punkte widersprechen einer ausdrücklichen Festlegung im GDD und brauchen deshalb zuerst deine Entscheidung:

- **F38 Nebel des Krieges.** Das GDD schließt ihn für den Vertical Slice aus (Kapitel 7, Revision vom 18.11.; Kapitel 12) und beschreibt für später ausdrücklich keinen völlig schwarzen Nebel. Der Prototyp zeigt Unerkundetes schwarz.
- **F39 Minimap je Held.** Das GDD legt eine gemeinsame Minimap im gemeinsamen Bereich fest (10.3, Q49 = A; Kapitel 11).
- **F40 Würfel bei Uneinigkeit.** Das GDD verlangt Einstimmigkeit und schließt einen automatischen Entscheid aus (Kapitel 5 und 10).

Dazu kommt **B4**: Der Modus heißt im GDD „50 Anstürme: Die Belagerung von Torgrund“. Der Prototyp spielt jetzt 20.

### Grundlage

- Prototyp 0.12.0 vom 15.12.2026, Stand nach den Vorgaben vom 15.12.
- GDD „Eisenbund – Magna Germania“, Export vom 28.11.2026.
- Board: Export „All Epics Features PBI2“ aus Azure DevOps.
- Abgleich 0.11.0 vom 14.12.2026 als Ausgangsliste.

### Lesehilfe

- B = Balancing (Zahlen), F = Feature (Regeln und Umfang). Die Nummern laufen aus den Abgleichen 0.9.0 und 0.11.0 weiter.
- „Nicht gefunden“ heißt: Ich habe im Export danach gesucht und keine Stelle gefunden. Das ist kein Beleg, dass es nirgends steht.
- „Ohne Beschreibung“ heißt: Das Ticket existiert, sein Text ist im Export leer.

## Neu in 0.12.0

Alle Punkte dieses Abschnitts stammen aus deinen Vorgaben vom 15.12. Wo die Vorgabe keine Zahl nannte, steht die Zahl im Abschnitt „Erst entscheiden“.

### Features

| Nr. | Thema | Prototyp 0.12.0 | GDD | Board |
| --- | --- | --- | --- | --- |
| F38 | Nebel des Krieges | Unerkundetes schwarz, Erkundetes abgedunkelt und ohne Gegner | 7 (Revision 18.11.), 12: im Slice ausgeschlossen; das Konzept soll kein völlig schwarzer Nebel sein | Kein Ticket |
| F39 | Minimap je Held | Auf den Helden zentriert; zu zweit an einem Gerät hat jeder eine eigene | 10.3, Q49 = A, 11: eine gemeinsame Minimap im gemeinsamen Bereich | 1013 |
| F40 | Abstimmung mit Würfel | Bei Uneinigkeit würfelt das Spiel zwischen beiden Stimmen | 5, 10: nur einstimmige Entscheidungen; kein automatischer Entscheid | 665 |
| F41 | Flüchtlinge: drei Optionen | Aufnehmen, wegschicken (50 % Rückkehr als Sklaven), töten; als Pop-up | 5, 9: Flüchtlinge als Krise, ohne diese Optionen | 665: aufnehmen oder abweisen; Abweisen +50 % Gegner |
| F42 | Sklaven mit Sprengsatz | Ein Treffer lässt sie explodieren | Nicht gefunden | Kein Ticket |
| F43 | Nahrung als Pflicht | Tägliches Essen, Hunger, Essen der Helden an der Feuerstelle | 5: Verbrauch laufend; 11.7.4 | 659 |
| F44 | Gaststätte | Umbenannte Küche; braucht einen Bewohner, kocht von selbst | 5: Kitchen mit Verarbeitung von Hand | 1156 |
| F45 | Gegner-Varianten | Normal, gepanzert, beschildet | 9: schwere und Elite-Gruppen erwähnt, keine Varianten-Regel | 847, 850: ohne Beschreibung |
| F46 | Eisriese als Mini-Boss | In Ansturm 5, 10, 15 und 20; Flächenschlag, aufgeladener Schlag mit Rückstoß | 6.15: Eten-Kommandanten; kein Mini-Boss im Ansturm gefunden | Kein Ticket |
| F47 | Nachtkrieger: Hit and Run | Reichweite über den Türmen, hält Abstand, stellt sich bei schnellem Annähern | Kapitel 6: keine solche Regel gefunden | 709: Reichweite 35 Units |
| F48 | Beute am Boden | Aufnehmen durch Darüberlaufen | 2: kein Loot-lastiges Action-RPG | Kein Ticket |
| F49 | 20 Karten | Vorkommen, Lager und Bosse je Karte anders, nach festen Regeln errechnet | Kein zufälliges Kartenlayout gefunden | 674 (Done): eine gebaute Basis |
| F50 | Held gestalten | Geschlecht, Hautton, je 20 Varianten für vier Körperteile | 1: Anpassung über Karten; kein Aussehen-Editor gefunden | 676 (Done), 848 |
| F51 | Meta-Karten | Fünf Karten, eine je Held, Wahl vor der Runde | 1: Power Slot mit einer Meta-Karte oder einem Kampf-Artefakt; 7.11: Freischaltung über Erkundung | 846: ohne Beschreibung |
| F52 | Einleitung | Sechs Seiten Text mit Weiter und Überspringen | 9: Geschichte über das Spiel erzählen, wenig Lesen | Kein Ticket |
| F53 | Düstere Darstellung | Dunkles Gelände, Nebel, dunkler Bildrand | 10.13: nicht im Einzelnen abgeglichen | Kein Ticket |
| F54 | Waldgegner nachts stärker | Doppelt so stark, greifen früher an | 7.22: Nacht ist gefährlicher | Kein Ticket |

### Balancing

| Nr. | Thema | Prototyp 0.12.0 | GDD | Board |
| --- | --- | --- | --- | --- |
| B25 | Gegner-HP | Alle Gegner doppelt: Ahnengeist 130, Nachtkrieger 90, Waldgeist 250, Hati 4.400, Hrimthurs 10.000, Lindwurm 7.200 | 6.12: Schwierigkeit nicht vor allem über Zahlen | 709: 65 / 45 / 125 |
| B26 | HP-Regeneration | 1,5 HP pro Sekunde | Kein Wert gefunden | 708, 1212: 3 HP/s |
| B27 | Werte der Varianten | Gepanzert nimmt 60 % Schaden; Schild in Höhe der HP, lädt nach 5 s nach; Anteile bis 30 % und 20 % | Keine Werte | 847, 850: ohne Beschreibung |
| B28 | Werte des Eisriesen | 1.040 HP, 20 Schaden, Umkreis 88 px; aufgeladen 1,5 s, doppelter Schaden, 3 Kacheln Rückstoß, 0,8 s Betäubung; Ansturm 5, 10, 15, 20 | Keine Werte | Kein Ticket |
| B29 | Nahrung | 1 Nahrung je Bewohner und Tag, ersatzweise 10 Rohfleisch; Hunger: Hütten und Gaststätte halb so schnell; Essen: 1 Nahrung für 8 HP | 5 (Food): Verbrauch laufend, auf Ebene der Gemeinschaft; 11.7.4 | 659: nur Startvorrat 20 |
| B30 | Gaststätte | 1 Bewohner; 3 Rohfleisch zu 1 Nahrung alle 4 s; Kosten unverändert 100 Holz, 100 Stein | 5: Verarbeitung von Hand | 1156 |
| B31 | Heuschrecken-Werte | Ab Ansturm 3, 20 % je Tages- und Nachtbeginn, Dauer eine Nacht und ein Tag, Effizienz 50 % | Keine Werte | Kein Ticket |
| B32 | Sichtweiten im Nebel | Held 340 px, nachts 270; Turm 330; Siedlung mit 250 px Rand | Keine Werte | Kein Ticket |
| B33 | Werte der Meta-Karten | 10 % Verfehlen; 2 % kritisch mit doppeltem Schaden; 1 Schlag weniger und Regeneration +50 %; Schild lädt in 5 s | Keine Werte | 846: ohne Beschreibung |
| B34 | Beute | Waldschrat 0–10 Holz, Riesenwolf 0–5 Rohfleisch, Hati 20–30 Rohfleisch, Hrimthurs 30–40 Holz und 20–30 Stein, Lindwurm 20–30 Rohfleisch | Keine Werte | Kein Ticket |
| B35 | Waldgegner nachts | Doppelter Schaden, halber erlittener Schaden, Aggro 273 statt 210 px | 7.22: Nacht ist gefährlicher, ohne Werte | Kein Ticket |

## Geändert seit dem Abgleich 0.11.0

| Nr. | Thema | Jetzt im Prototyp |
| --- | --- | --- |
| B4 | Anzahl Anstürme | 20 (bisher 50) |
| B5 | Gegner je Ansturm | 4, 4, 12, 13, 16, 16; dann Formel bis 44 (bisher 6, 7, 20, 22, 26, 26 bis 217); dazu Eisriesen und Sklaven |
| B19 | Flüchtlinge | Vor Ansturm 5, 10 und 15; 5, 7 und 10 Personen; Aufnahme nur bei freiem Wohnraum |
| B22 | Sonderwerte der Gegner | Wie 0.11.0; Nachtkrieger jetzt Reichweite 300 px (bisher 161), Abstand 215 px, stellt sich 2,6 s |
| F7 | Helden-Stufen | Team-Erfahrung, bis Stufe 40, vier Boni; Wahl per Abstimmung, bei Uneinigkeit Würfel, Ergebnis gilt für beide Helden |
| F13 | Bewohner-Produktion | Holzfällerhütte 2, Steinsammlerhütte 2, Gaststätte 1 Bewohner; ruht im Ansturm |
| F14 | Bauplätze | 16, mit Sicherheitsabstand (mindestens 31 px) |
| F15 | Waldgegner | Riesenwolf und Waldschrat an 12 Lagern; nachts doppelt so stark; lassen Beute fallen |
| F16 | Bosse | Hati, Hrimthurs, Lindwurm; Aggro-Regeln; doppelte HP; Beute liegt am Boden |
| F17 | Sieg und Niederlage | Sieg nach Ansturm 20 |
| F19 | Tag und Nacht | Vorbereitung Tag, Ansturm Nacht; Tag fahl und bedeckt, Nacht tiefer |
| F20 | Heuschrecken | Ab Ansturm 3 zufällig zu Tages- und Nachtbeginn, nicht bekämpfbar, Bewohner halb so effizient |
| F21 | Ressourcenleiste | Vier Gruppen, Ertrag pro Minute; mittig und nur so breit wie nötig; Anzeige bei Plage und Hunger; kein „Lädt auf“ mehr |
| F22 | Klang und Musik | Eigene Klänge; düstere Überlebensmusik, eigene Musik im Hauptmenü |
| F29 | Fähigkeiten 2 bis 4 | Sechs Fähigkeiten, ab Level 5, 10, 20; beim Hammerwurf bleibt der Held beweglich |
| F32 | Betäubungsschuss | Nachtkrieger, 2 s Aufladen; nur wenn andere Gegner in der Nähe sind, dann zuerst |

## Erst entscheiden: neue Annahmen

Diese Werte und Lesarten habe ich gesetzt, weil die Vorgabe sie offen ließ. Sie stehen im Spiel, sind aber nicht von dir bestätigt.

| Nr. | Annahme im Prototyp | Zu entscheiden |
| --- | --- | --- |
| B29 | „10 Rohfleisch“ gilt je unversorgtem Bewohner | Je Bewohner oder für alle zusammen. Für alle zusammen wäre Rohfleisch sättigender als Nahrung aus der Gaststätte |
| B29 | Hunger halbiert das Tempo von Hütten und Gaststätte; Turmwachen sind nicht betroffen; der erste Tag ist frei | Folge von Hunger und ob der erste Tag zählt |
| B29 | Essen an der Feuerstelle: 1 Nahrung heilt 8 HP | Heilwert |
| B30 | Gaststätte kocht alle 4 s; Kosten weiter 100 Holz und 100 Stein | Tempo; ob die Kosten sinken sollen. In Testläufen steht sie frühestens zu Ansturm 4 bis 5, ab Tag 3 herrscht Hunger |
| B5 | Anzahlen auf rund 60 % gesenkt, weil alle Gegner doppelte HP haben | Ob die Senkung bleiben soll |
| B25 | Doppelte HP gelten auch für Bosse, Eisriesen und Waldgegner | Ob Bosse ausgenommen sein sollen |
| B27 | Alle Werte und Anteile der Varianten | Schadensminderung, Schildgröße, Anteile je Ansturm |
| B28 | Alle Werte des Eisriesen und die Anstürme, in denen er kommt | Werte und Zeitpunkte |
| B31 | Heuschrecken: 20 % je Tages- und Nachtbeginn ab Ansturm 3 | Häufigkeit |
| B32 | Sichtweiten im Nebel | Alle vier Werte |
| B33 | Wodans Geist wirkt einmal je Runde; Heimdalls Schild lädt in 5 s | Begrenzung und Ladezeit |
| B35 | Bosse sind von der Nacht-Stärkung ausgenommen | Ob sie mitzählen |
| F41 | 5, 7 und 10 Flüchtlinge; „Alle töten“ hat keine Folge | Gruppengrößen; ob Töten etwas kostet, sonst ist es immer besser als Wegschicken |
| F42 | Sklaven greifen an wie schwache Nahkämpfer, solange sie niemand trifft | Verhalten ohne Treffer |
| F49 | Karte 1 ist die gebaute Karte aus 0.11.0, 19 weitere werden errechnet | Ob errechnete Karten genügen oder 20 gebaute gemeint sind |
| F50 | 20 Varianten = 5 Formen × 4 Farben; drei Geschlechter | Umfang der Gestaltung |
| F51 | Der KI-Partner spielt ohne Meta-Karte | Ob er eine bekommt |
| F52 | Text der Einleitung | Wortlaut |

## Wo ändern: neue und veränderte Punkte

Nur falls du den Stand des Prototyps übernehmen willst. Ich ändere nichts selbst.

### Im GDD

| Stelle | Punkt | Was dort zu ändern wäre |
| --- | --- | --- |
| Kapitel 7, Fog of War / Information Fog; Kapitel 12, Slice-Umfang | F38, B32 | Ausschluss aus dem Slice aufheben oder bestätigen; Art des Nebels und Sichtweiten festlegen |
| 10.3 und Q49; Kapitel 11, HUD im geteilten Bild | F39 | Gemeinsame Minimap gegen eine Minimap je Held abwägen |
| Kapitel 5, gemeinsame Entscheidungen; Kapitel 10, Entscheidungs-UI | F40, F41 | Einstimmigkeit gegen Würfel; drei Optionen bei Flüchtlingen |
| Kapitel 5, Food; 11.7.4 | F43, B29 | Täglicher Verbrauch, Ersatz durch Rohfleisch, Hunger, Essen der Helden |
| Kapitel 5, Kitchen | F44, B30, F13 | Name Gaststätte, Bewohner als Voraussetzung, automatisches Kochen; Bewohner je Hütte |
| Kapitel 4 und 12, Modus 50 Anstürme | B4, F17 | 20 statt 50 oder der Prototyp als verkürzte Fassung |
| Kapitel 6, Gegner; 11.8 | B25, F45 bis F47, B27, B28 | Doppelte HP, Varianten, Eisriese, Verhalten der Nachtkrieger |
| 7.22, 9.3.1 | F54, B35, F48, B34 | Stärkung bei Nacht mit Werten; Beute |
| Kapitel 1, Power Slot; 7.11 | F51, B33 | Die fünf Karten, ihre Werte und die Wahl vor der Runde |
| Kapitel 1 oder 4, Helden | F50 | Gestaltung des Aussehens |
| Kapitel 9, 10 | F52, F53, F22 | Einleitung, düstere Darstellung, Musik |
| Kapitel 12, Ereignisse (O12-15) | F20, B31 | Heuschrecken als festes Ereignis des Slice mit neuen Regeln |

### Im Board: bestehende Tickets

| Ticket | Punkt | Was dort zu ändern wäre |
| --- | --- | --- |
| 665 Refugee Events | F40, F41, B19 | Zeitpunkte 5, 10, 15; drei Optionen; Würfel; Strafe „+50 % Gegner“ entfällt |
| 708, 1212 Hero Stats / Melee Fighter | B26 | Regeneration 1,5 statt 3 HP/s |
| 709 Enemy Stat System | B25, F47 | Doppelte HP; Reichweite und Verhalten der Nachtkrieger |
| 672 Wave and Prep Phases | B4, B5 | 20 Anstürme, neue Anzahlen |
| 1013 Dynamic HUD | F39, F21 | Minimap je Held; Leiste mittig; „Lädt auf“ entfernt |
| 1156 Building Functional Outage | F44 | Gaststätte arbeitet nur mit Bewohner |
| 674 Level Design – Germanic Base (Done) | F14, F49 | 16 Bauplätze; 20 Karten |
| 846, 847, 848, 850 | F51, F45, F50 | Beschreibungen nachtragen, falls die Tickets das abdecken sollen |
| 1017 Minimum Debug Support | F24 | Neue Schalter: Karte, Nebel, Meta-Karte, Varianten, Ereignisse |

### Im Board: neue Tickets

| Vorschlag | Punkt |
| --- | --- |
| Nebel des Krieges mit Sichtquellen | F38, B32 |
| Nahrung: täglicher Verbrauch, Hunger, Essen an der Feuerstelle | F43, B29 |
| Heuschrecken als wiederkehrendes Ereignis | F20, B31 |
| Gegner-Varianten gepanzert und beschildet | F45, B27 |
| Eisriese als Mini-Boss | F46, B28 |
| Sklaven mit Sprengsatz | F42 |
| Beute am Boden | F48, B34 |
| Waldgegner bei Nacht | F54, B35 |
| 20 Karten nach Regeln | F49 |
| Held gestalten | F50 |
| Einleitung und Musik für das Hauptmenü | F52, F22 |

## Vollständige Liste, Stand 0.12.0

Stand: „neu“ = erstmals in 0.12.0, „verändert“ = gegenüber 0.11.0 anders, „gleich“ = wie im Abgleich 0.11.0. Die Spalten GDD und Board der alten Punkte sind von dort übernommen.

### Balancing

| Nr. | Thema | Prototyp 0.12.0 | GDD | Board | Stand |
| --- | --- | --- | --- | --- | --- |
| B1 | Angriffstempo | Kein Intervall; nächster Schlag nach 0,2 s, aufgeladen 0,3 s | 4.4 | 708, 709: 1,5 s | gleich |
| B2 | Schläge je Holz oder Stein | 10 / 6 / 4 | 5.9, 11.7.2, 13.1: 5 / 3 / 2 | 657, 1155, 656 | gleich |
| B3 | Vorbereitung | 120 s | 6.14, 11.8: offen | 672: 60 s | gleich |
| B4 | Anzahl Anstürme | 20 (bisher 50) | Slice 5; 6.26 | 644, 672, 1165: 5; 845 | verändert |
| B5 | Gegner je Ansturm | 4, 4, 12, 13, 16, 16; dann Formel bis 44 (bisher 6, 7, 20, 22, 26, 26 bis 217); dazu Eisriesen und Sklaven | Keine Zahlen | 672: 8, 20, 44, 76, 120 | verändert |
| B6 | Spawn-Zeitfenster | 28, 32, 21, 23, 26, 26 s; dann 22 + 2,2w | 6.13 | 672: 60 bis 300 s | gleich |
| B7 | Gleichzeitig aktiv | 10 + w | Keine Zahlen | 672: 2, 4, 7, 11, unbegrenzt | gleich |
| B8 | Lanes je Ansturm | 1, dann 2, ab Ansturm 7 drei | 11.8 | 672: 1, 2, 3, 4, 4 | gleich |
| B9 | Mischung | Schützen ab 3 (25 bis 30 %), Schwere ab 4 (5 bis 22 %) | 11.8: offen | 672: beide ab 3 | gleich |
| B10 | Zuwachs je Ansturm | +6 % HP, +2 % Schaden, ab 7 zusätzlich quadratisch | 6.12, 11.8 | 709: feste Werte | gleich |
| B11 | Erstattung beim Abriss | 50 %, abgerundet | 5.4, 11.7.3, 13.1: offen | 1160: offen | gleich |
| B12 | Rundung Reparaturkosten | Aufgerundet | 3.9, 11.7.3: offen | 667 | gleich |
| B13 | Feuerstelle reparieren | 20 Holz + 10 Stein je 25 % | 3.9, 11.7.3: offen | 667: offen | gleich |
| B14 | Wiederbeleben | 1,5 s, etwa 12 Units | 4.14: offen | 653 | gleich |
| B15 | Dash | Hammer 124 px, 2,5 s; Framea 104 px, 2 s; kein Dash in der Stabilisierung | 4.9, 11.6: offen | 1161 | gleich |
| B16 | Aufladen | 0,6 s; Lauftempo 50 %, beim Schlag 60 % | 4.4 | 1162 | gleich |
| B17 | Fähigkeit 1 (Power) | Radius etwa 19 Units, 25 Schaden, 8 s | 4.6 | 1154 | gleich |
| B18 | Vorräte | Baum 2 / 4 / 6 Holz, 30 s je Stufe; Stein 60, neu nach 180 s | 7.13, 7.14 | Keine Werte | gleich |
| B19 | Flüchtlinge | Vor Ansturm 5, 10 und 15; 5, 7 und 10 Personen; Aufnahme nur bei freiem Wohnraum | 5.16 | 665 | verändert |
| B20 | Vorwarnung | Lanes 12 s vorher | 6.9, 11.8.2: offen | Kein Ticket | gleich |
| B21 | Werte der Fähigkeiten 2 bis 4 | Siehe Abschnitt zu den Fähigkeiten | 11.6: offen | Keine Werte | gleich |
| B22 | Sonderwerte der Gegner | Wie 0.11.0; Nachtkrieger jetzt Reichweite 300 px (bisher 161), Abstand 215 px, stellt sich 2,6 s | Keine Werte | 709 | verändert |
| B23 | Boss-Reichweiten | 270 / 420 / 620 px; Heilung 50 % pro Sekunde | Keine Werte | Kein Ticket | gleich |
| B24 | Wall und Türme | 12 Mauern + 3 Tore: 255 Holz, 90 Stein; 12 Turmplätze | 6.8 | 674 | gleich |
| B25 | Gegner-HP | Alle Gegner doppelt: Ahnengeist 130, Nachtkrieger 90, Waldgeist 250, Hati 4.400, Hrimthurs 10.000, Lindwurm 7.200 | 6.12: Schwierigkeit nicht vor allem über Zahlen | 709: 65 / 45 / 125 | neu |
| B26 | HP-Regeneration | 1,5 HP pro Sekunde | Kein Wert gefunden | 708, 1212: 3 HP/s | neu |
| B27 | Werte der Varianten | Gepanzert nimmt 60 % Schaden; Schild in Höhe der HP, lädt nach 5 s nach; Anteile bis 30 % und 20 % | Keine Werte | 847, 850: ohne Beschreibung | neu |
| B28 | Werte des Eisriesen | 1.040 HP, 20 Schaden, Umkreis 88 px; aufgeladen 1,5 s, doppelter Schaden, 3 Kacheln Rückstoß, 0,8 s Betäubung; Ansturm 5, 10, 15, 20 | Keine Werte | Kein Ticket | neu |
| B29 | Nahrung | 1 Nahrung je Bewohner und Tag, ersatzweise 10 Rohfleisch; Hunger: Hütten und Gaststätte halb so schnell; Essen: 1 Nahrung für 8 HP | 5 (Food): Verbrauch laufend, auf Ebene der Gemeinschaft; 11.7.4 | 659: nur Startvorrat 20 | neu |
| B30 | Gaststätte | 1 Bewohner; 3 Rohfleisch zu 1 Nahrung alle 4 s; Kosten unverändert 100 Holz, 100 Stein | 5: Verarbeitung von Hand | 1156 | neu |
| B31 | Heuschrecken-Werte | Ab Ansturm 3, 20 % je Tages- und Nachtbeginn, Dauer eine Nacht und ein Tag, Effizienz 50 % | Keine Werte | Kein Ticket | neu |
| B32 | Sichtweiten im Nebel | Held 340 px, nachts 270; Turm 330; Siedlung mit 250 px Rand | Keine Werte | Kein Ticket | neu |
| B33 | Werte der Meta-Karten | 10 % Verfehlen; 2 % kritisch mit doppeltem Schaden; 1 Schlag weniger und Regeneration +50 %; Schild lädt in 5 s | Keine Werte | 846: ohne Beschreibung | neu |
| B34 | Beute | Waldschrat 0–10 Holz, Riesenwolf 0–5 Rohfleisch, Hati 20–30 Rohfleisch, Hrimthurs 30–40 Holz und 20–30 Stein, Lindwurm 20–30 Rohfleisch | Keine Werte | Kein Ticket | neu |
| B35 | Waldgegner nachts | Doppelter Schaden, halber erlittener Schaden, Aggro 273 statt 210 px | 7.22: Nacht ist gefährlicher, ohne Werte | Kein Ticket | neu |

### Features

| Nr. | Thema | Prototyp 0.12.0 | GDD | Board | Stand |
| --- | --- | --- | --- | --- | --- |
| F1 | Singleplayer | Ein Held, gleiche Anstürme, keine Wiederbelebung | 1, 4.3, 11.3.2 | 1154 | gleich |
| F2 | Singleplayer mit KI-Partner | KI steuert den zweiten Helden, nutzt alle Fähigkeiten | Nicht vorgesehen | Kein Ticket | gleich |
| F3 | Lokal Koop (2 PCs) | Direkte Verbindung, Lobby, Bereit-Schaltung | 11.3.4, 4.20, 13.1 | 644 | gleich |
| F4 | Hauptmenü | Vier Modi | 10.17.1 | Kein Ticket | gleich |
| F5 | Klassen | Hammerkämpfer und Framea-Werfer | 1, 4.2, 11.3.1, 4.4, 6.2 | 848, 1212, 1162 | gleich |
| F6 | Dash-Wirkung | Hammerkämpfer stößt 1 s um; Framea weicht aus | 4.9 | 1162 | gleich |
| F7 | Helden-Stufen | Team-Erfahrung, bis Stufe 40, vier Boni; Wahl per Abstimmung, bei Uneinigkeit Würfel, Ergebnis gilt für beide Helden | Nicht vorgesehen | 846 ist etwas anderes | verändert |
| F8 | Befestigung je Stufe | Bauwerke und Türme +8 % je Team-Stufe | Nicht vorgesehen | Kein Ticket | gleich |
| F9 | Bauen und Reparieren im Ansturm | Jederzeit | 3.8, 3.9, 5.3, 11.7.3 | 654, 667, 1160 | gleich |
| F10 | Sammel-Reparatur | Abfrage nach jedem Ansturm | 3.9 | Kein Ticket | gleich |
| F11 | Wall und Tore | Müssen gebaut werden; 12 Mauern, 3 Tore | 6.8 | 674 (Done) | gleich |
| F12 | Pfeiltürme | 12 Plätze; arbeiten bis 0 HP; Besetzung automatisch | 6.8, 5.10 | 1156 | gleich |
| F13 | Bewohner-Produktion | Holzfällerhütte 2, Steinsammlerhütte 2, Gaststätte 1 Bewohner; ruht im Ansturm | 5.10, 11.7.2 | 811 | verändert |
| F14 | Bauplätze | 16, mit Sicherheitsabstand (mindestens 31 px) | 5.2, 11.7.2, 13.1: sechs | 644, 654, 674, 1165 | verändert |
| F15 | Waldgegner | Riesenwolf und Waldschrat an 12 Lagern; nachts doppelt so stark; lassen Beute fallen | 6.26, 11.11.4 | Kein Ticket | verändert |
| F16 | Bosse | Hati, Hrimthurs, Lindwurm; Aggro-Regeln; doppelte HP; Beute liegt am Boden | 6.15 | Kein Ticket | verändert |
| F17 | Sieg und Niederlage | Sieg nach Ansturm 20 | 6.26 | 845 | verändert |
| F18 | Namen | Asgard-Vorposten, Tor zur Erde, Bifröst | 8, 6.26 | Kein Ticket | gleich |
| F19 | Tag und Nacht | Vorbereitung Tag, Ansturm Nacht; Tag fahl und bedeckt, Nacht tiefer | 7.22, 7.23, 6.12 | 678 | verändert |
| F20 | Heuschrecken | Ab Ansturm 3 zufällig zu Tages- und Nachtbeginn, nicht bekämpfbar, Bewohner halb so effizient | 13.1: offene Entscheidung Nr. 5 | 644 | verändert |
| F21 | Ressourcenleiste | Vier Gruppen, Ertrag pro Minute; mittig und nur so breit wie nötig; Anzeige bei Plage und Hunger; kein „Lädt auf“ mehr | 10.3, 10.10 | 1013, 678 | verändert |
| F22 | Klang und Musik | Eigene Klänge; düstere Überlebensmusik, eigene Musik im Hauptmenü | 10.15.1 | 1163 | verändert |
| F23 | Steuerung | Zusätzliche Tasten für Auswahl, Abbrechen, früher starten | 11.3.2, 4.27 | 1154, 1209 | gleich |
| F24 | Nur Technik des Prototyps | Touch, installierbare App, Ausschluss von Suchmaschinen, Debug-Menü | Nicht betroffen | 1017 für das Debug-Menü | gleich |
| F25 | Basis am Rand, drei Lanes | Siehe „Neu in 0.11.0“ | 6.11, 10.13.3 | 674, 672 | gleich |
| F26 | Sicherheitsabstand | Mindestens 39 px | 5.2, 5.3 | 674, 654 | gleich |
| F27 | Turm-Automatik | Besetzung im Ansturm von selbst | 6.8, 5.11, 3.10, 5.24 | Kein Ticket | gleich |
| F28 | Hammer statt Axt | Hammerkämpfer | Keine Waffenart genannt | 1212, 1163 | gleich |
| F29 | Fähigkeiten 2 bis 4 | Sechs Fähigkeiten, ab Level 5, 10, 20; beim Hammerwurf bleibt der Held beweglich | 1.12, 11.6.1 | 1154, 848 | verändert |
| F30 | Betäubung | Gegner und Helden | 4.6, 11.6.1 | 1162 | gleich |
| F31 | Ahnengeist weicht zurück | Wartet auf Kameraden | Kapitel 6 | 709 | gleich |
| F32 | Betäubungsschuss | Nachtkrieger, 2 s Aufladen; nur wenn andere Gegner in der Nähe sind, dann zuerst | Kapitel 6 | 709 | verändert |
| F33 | Waldgeist explodiert | 0,6 s nach dem Tod | Kapitel 6 | 709 | gleich |
| F34 | Riesenwolf | Streifen, Ausweichen, Flucht | 9.3.1 | Kein Ticket | gleich |
| F35 | Waldschrat | Fernkampf, hetzt Wölfe | 9.3.1 | Kein Ticket | gleich |
| F36 | Boss-Aggro und Heilung | Reihenfolge; 50 % HP pro Sekunde ohne Aggro | 6.15 | Kein Ticket | gleich |
| F37 | Ansturm-Muster | Sieben Muster, Lane-Wechsel | 6.12, 11.8 | 672 | gleich |
| F38 | Nebel des Krieges | Unerkundetes schwarz, Erkundetes abgedunkelt und ohne Gegner | 7 (Revision 18.11.), 12: im Slice ausgeschlossen; das Konzept soll kein völlig schwarzer Nebel sein | Kein Ticket | neu |
| F39 | Minimap je Held | Auf den Helden zentriert; zu zweit an einem Gerät hat jeder eine eigene | 10.3, Q49 = A, 11: eine gemeinsame Minimap im gemeinsamen Bereich | 1013 | neu |
| F40 | Abstimmung mit Würfel | Bei Uneinigkeit würfelt das Spiel zwischen beiden Stimmen | 5, 10: nur einstimmige Entscheidungen; kein automatischer Entscheid | 665 | neu |
| F41 | Flüchtlinge: drei Optionen | Aufnehmen, wegschicken (50 % Rückkehr als Sklaven), töten; als Pop-up | 5, 9: Flüchtlinge als Krise, ohne diese Optionen | 665: aufnehmen oder abweisen; Abweisen +50 % Gegner | neu |
| F42 | Sklaven mit Sprengsatz | Ein Treffer lässt sie explodieren | Nicht gefunden | Kein Ticket | neu |
| F43 | Nahrung als Pflicht | Tägliches Essen, Hunger, Essen der Helden an der Feuerstelle | 5: Verbrauch laufend; 11.7.4 | 659 | neu |
| F44 | Gaststätte | Umbenannte Küche; braucht einen Bewohner, kocht von selbst | 5: Kitchen mit Verarbeitung von Hand | 1156 | neu |
| F45 | Gegner-Varianten | Normal, gepanzert, beschildet | 9: schwere und Elite-Gruppen erwähnt, keine Varianten-Regel | 847, 850: ohne Beschreibung | neu |
| F46 | Eisriese als Mini-Boss | In Ansturm 5, 10, 15 und 20; Flächenschlag, aufgeladener Schlag mit Rückstoß | 6.15: Eten-Kommandanten; kein Mini-Boss im Ansturm gefunden | Kein Ticket | neu |
| F47 | Nachtkrieger: Hit and Run | Reichweite über den Türmen, hält Abstand, stellt sich bei schnellem Annähern | Kapitel 6: keine solche Regel gefunden | 709: Reichweite 35 Units | neu |
| F48 | Beute am Boden | Aufnehmen durch Darüberlaufen | 2: kein Loot-lastiges Action-RPG | Kein Ticket | neu |
| F49 | 20 Karten | Vorkommen, Lager und Bosse je Karte anders, nach festen Regeln errechnet | Kein zufälliges Kartenlayout gefunden | 674 (Done): eine gebaute Basis | neu |
| F50 | Held gestalten | Geschlecht, Hautton, je 20 Varianten für vier Körperteile | 1: Anpassung über Karten; kein Aussehen-Editor gefunden | 676 (Done), 848 | neu |
| F51 | Meta-Karten | Fünf Karten, eine je Held, Wahl vor der Runde | 1: Power Slot mit einer Meta-Karte oder einem Kampf-Artefakt; 7.11: Freischaltung über Erkundung | 846: ohne Beschreibung | neu |
| F52 | Einleitung | Sechs Seiten Text mit Weiter und Überspringen | 9: Geschichte über das Spiel erzählen, wenig Lesen | Kein Ticket | neu |
| F53 | Düstere Darstellung | Dunkles Gelände, Nebel, dunkler Bildrand | 10.13: nicht im Einzelnen abgeglichen | Kein Ticket | neu |
| F54 | Waldgegner nachts stärker | Doppelt so stark, greifen früher an | 7.22: Nacht ist gefährlicher | Kein Ticket | neu |

## Deckungsgleiches und Belastbarkeit

### Nicht mehr deckungsgleich

Vier Punkte stimmten im Abgleich 0.11.0 noch mit GDD und Board überein und tun es jetzt nicht mehr:

- Grundwerte der Helden (PBI 708, 1212): Regeneration 1,5 statt 3 HP/s (B26).
- Grundwerte der drei Angreifer (PBI 709): doppelte HP und größere Reichweite der Nachtkrieger (B25, F47).
- Strafe für abgewiesene Flüchtlinge (PBI 665): entfällt, an ihre Stelle treten die drei Optionen (F41).
- Verarbeitung per Tastendruck (GDD 5.10): gilt nur noch für die Raffinerie, die Gaststätte kocht von selbst (F44).

Die übrigen 14 Punkte der damaligen Liste habe ich in dieser Version nicht angefasst.

### Passt zum GDD

- Nacht ist gefährlicher als der Tag (7.22): F54 geht in dieselbe Richtung, die Werte sind neu.
- Flüchtlinge nur bei freiem Wohnraum aufnehmen (PBI 665): gilt weiter.

### Im GDD oder Board, aber nicht im Prototyp

Zwei Punkte aus der Liste des Abgleichs 0.11.0 sind jetzt teilweise umgesetzt: Meta Cards (fünf Karten mit Wahl vor der Runde; ohne Artefakt-Slot und ohne Freischaltung über Erkundung, F51) und Nahrungsverbrauch (täglich statt laufend, F43).

Unverändert fehlen: General und Endkampf als Siegbedingung, das gemeinsame Öffnen und die Eroberung des Tors, drei verbundene Stellungen, die göttlichen Sets von Donar und Wodan, Team-Highscore und Rangliste, die Abfolge der Gegner bis zu den Eten, Waldgegner-Stärke nach Helden-Fortschritt, die Kampagne mit fünf Missionen, der Artefakt-Slot, Moral und Krankheit, Eisen als Ressource, das Ultimate (GDD 1.12, 6.26, 10.17.1, 11.6, 11.7; PBI 724, 846, 848).

### Wie belastbar der Stand ist

- **Geprüft:** 38 neue automatische Prüfungen zu den Regeln dieser Version bestanden, dazu die angepassten Prüfungen der Vorversionen (zusammen 403, keine Skriptfehler), alle 20 Karten gegen die Abstandsregeln und ein Durchlauf über 20 Anstürme mit unverwundbaren Helden.
- **Abstimmung:** Testläufe mit zwei KI-Helden: sorgfältig mit Verteidigung zuerst bis Ansturm 8 bis 10, unachtsam ohne Bauen bis Ansturm 4 bis 5. Die KI trifft perfekt, plant und baut aber schlechter als Menschen. Die Tabelle steht im Changelog.
- **Nicht geprüft:** Spiel von Menschen, Singleplayer-Balance, echter Controller, echtes Telefon, Ton nach Gehör, zwei echte Rechner, die Anstürme 11 bis 20 im regulären Spiel.
- **Quellenlage:** Die Spalten GDD und Board der 28 neuen Punkte beruhen auf einer Stichwortsuche im Export, nicht auf einer vollständigen Lektüre aller Kapitel.
