# Steuerung & HUD (Design-Sicht)

> **Zweck:** Bedienkonzept und Informationshierarchie im Flug. Keine Layout-Details – die gehören in den UI-Guide.
> **Status:** `[implementiert]`, mehrfach nach Design-Reviews überarbeitet · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `14-lageregler-manoever.md`, `10-flugmodell-landung.md`, UI-Guide der technischen Doku

## Bedienprinzip `[implementiert]`

- **Zwei Daumen:** links Kipp-Pad (mit Navball), rechts Schubhebel. Beide verfolgen eigene Berührungspunkte.
- **Schubhebel:** Berühren = brennen, Höhe = Schubgrenze (oben 100 %).
- **Kipp-Pad:** relativ zur Kamera („oben“ kippt vom Betrachter weg); weiter außen = schneller. Im Modus Landen: Geschwindigkeitsbefehl. Unter dem Schirm: Kappe steuern. Im RCS-Modus: quer schieben.
- **Schalter** als Icon-Knöpfe: Fallschirm, Paneele, Schild ab, Lageregler, Kamera, Karte, RCS, Zeitraffer. Zustand als kleines Abzeichen.

| Taste | Funktion |
|---|---|
| Leertaste (halten) | Haupttriebwerk |
| + / −, 1 … 0 | Schubbegrenzer (0 = 100 %) |
| W A S D / Pfeile | Kippen |
| P | Fallschirm auslösen / abtrennen |
| E | Paneele ein-/ausklappen |
| T | Lageregler (nächster Modus / Auswahlmenü) |
| J | Hitzeschild abwerfen |
| G | RCS-Translationsmodus (nur mit Modul) |
| K | Orbitkarte |
| V | Kamera: hinter dem Lander / Zielansicht |
| . / , | Zeitraffer schneller / langsamer |
| R / M (Esc) | Neustart / Menü |
| F3 | Debug-Anzeige (dort auch C: Schwerpunkt) |

Zurück ins Menü im Flug: blasses ⌂, zweites Tippen innerhalb 2,5 s bestätigt.

## Informationshierarchie `[implementiert]`

1. **Immer sichtbar, Mitte oben:** Höhe über Grund, Vertikal- und Horizontalgeschwindigkeit (unter 1000 m groß; Farben = Landefenster).
2. **Meldezeile:** genau eine Anweisung oder Warnung, nach Dringlichkeit sortiert (BURN! vor Bodenwarnung vor Hinweisen).
3. **In der Szene:** Aufsetzkreuz mit Ring und Lichtstrahl, Ring unter dem Lander, Lichtsäule am Pad, Bodenspur.
4. **Ränder:** Treibstoff- und Brennanzeige, Energie, Crew-Gesichter bzw. Frachtkarte, Radar-Kompass, Wind.
5. **Nur bei Bedarf:** Bauteil-Panel (wenn etwas heiß, verloren, ausgefallen ist), Energie-Raten (unter 50 % oder < 1 min Rest), Landefenster-Balken (unter 80 m).

Leitsatz aus den Reviews: **Der Flugbildschirm zeigt nur, was jetzt eine Entscheidung braucht.** Entwicklerzahlen (Masse, Schub/Gewicht, Staudruck) gehören in die Debug-Ansicht.

## Hinweise vs. Warnungen `[implementiert]`

- **Hinweise** sagen, was zu tun ist („JETZT BREMSEN“, „Fallschirm möglich“, „FEIN: SCHUB AUF 40 %“). Abschaltbar (Wertung ×1,15) und im Lageregler „Realistisch“ aus.
- **Warnungen** melden Gefahr („G-LAST“, „BODEN ZU UNEBEN“, „FRACHT BESCHÄDIGT“, Hitze ab 75 %, bei ausgeklappten Paneelen für diese ab 50 %). Immer an.

## Kamera `[implementiert]`

- **Hinten:** Verfolgerkamera. **Ziel:** rahmt Lander und Aufsetzpunkt gemeinsam.
- Ziehen dreht um den Lander, das Mausrad zoomt, Doppeltipp setzt die Kamerahöhe zurück. Zwei-Finger-Zoom gibt es nur im Builder, nicht im Flug (`offene-fragen.md` B5).
- Ansichten „Schräg“ und „Oben“ existieren intern noch, werden nicht mehr angeboten. `[Altlast]`
- Wird der Lander nur wenige Pixel groß, markiert ihn ein Pfeil.

## Menüs `[implementiert]`

- Startmenü: Modus-Umschalter (Anflug / Orbit / Basis / Rettung), Planetenkarten, „Schwierigkeit“ (aufklappbar, zeigt Gesamtfaktor), Hilfe in vier Tabs (Steuerung, Anzeigen, Landen, Basis), Einstellungen inkl. Spielstand zurücksetzen.
- Ergebnis erscheint nicht sofort: Erst ein Knopf „Ergebnis ansehen“, damit man die Szene betrachten kann.

## Geräte `[implementiert]`

Layouts für Desktop, Tablet (hoch/quer), Handy (hoch/quer). Auf dem Handy: Icon-Knöpfe mit Kurzwort, Flugbild über die Bedienelemente verschoben, Meldungen kleiner, keine Textauswahl/iOS-Menüs.

## Design-Regeln für neue Anzeigen `[idee: als Regel vorgeschlagen]`

1. Neue Information zuerst in die Szene (Marker), dann an den Rand, zuletzt als Text.
2. Jede neue Anweisung braucht eine Entsprechung als Instrument, damit „Hinweise aus“ spielbar bleibt.
3. Maximal ein neuer Schalter pro Feature; kontextabhängig einblenden (wie RCS, Schild, Karte).
4. Jede Meldung nennt Größe und Einheit („SEITE · NOCH 4,2 m/s“), nie nur „Achtung“.

## Lücken

- Kein interaktives Onboarding; die Fülle an Schaltern und Modi trifft neue Spieler ungefiltert. `[idee]` `ideen/09-pilotenschule.md`.
- Kein Ton. Im Code-Stand ist keinerlei Audio erkennbar (kein Triebwerk, keine Warntöne). `[unklar]` ob bewusst – `offene-fragen.md`.
- Die Crew-Sprüche sind das einzige erzählerische Feedback; in Frachtflügen fehlt ein Gegenstück (die Fracht „spricht“ nicht).
