# Idee 07: Auftragsbrett mit Bedingungen

> **Zweck:** Ein gemeinsames Brett je Planet für Module, Verträge und Notrufe – mit Bedingungen, die bestehende Mechaniken zu Inhalten machen.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../21-missionen-fracht.md`, `../24-rettung.md`, `../30-schwierigkeit-wertung.md`, `../13-planeten-orbit.md`, `02-rettung-in-karriere.md`

## Problem

- Basis-Missionen, Versorgungsverträge und Rettungen leben in getrennten Menüs/Modi mit getrennten Regeln.
- Verträge sind vier Frachten ohne Variation; nach 8/8 gibt es keinen neuen Anreiz.
- Wind, Starthöhe, Hinweise, Aerobraking, Risiko-Pads, Landeplätze: alles vorhanden, aber nur als Einstellung im freien Spiel oder als Zufall in der Rettung. In der Karriere kommen sie nicht vor.
- Jeder Planet hat genau ein Landeziel.

## Vorschlag

### Das Brett
Je Planet eine Liste von 3–5 **Aufträgen**. Ein Auftrag = Fracht/Lander + Ziel + Bedingungen + Lohn. Drei Quellen, ein Format:

| Art | Herkunft | Bleibt bis |
|---|---|---|
| Aufbau | Tech-Baum der Basis (wie heute) | erledigt |
| Versorgung | fertige oder teilfertige Basis | 3 Missionen |
| Notruf | Ereignis (`02`) | 2 Missionen |

### Bedingungen (Bausteine, je Auftrag 0–2)

| Bedingung | nutzt bestehendes System | Lohnfaktor (Startwert) |
|---|---|---|
| Wind: mindestens Mittel / Stark | `WIND_LEVELS` | ×1,25 / ×1,5 |
| Knapper Treibstoff (75 %) | `FUEL_LEVELS` | ×1,25 |
| Budgetdeckel („Lander ≤ 12k“) | Builder-Budget | ×1,2 |
| Fremdlander gestellt | Rettungs-Lander | ×1,1, keine Kosten |
| Ohne Hinweise / Funkstille | `settings.hints` | ×1,15 |
| Ankunft auf Einfangbahn | Aerobraking | ×1,3 |
| Sanfte Fracht (max. 2 g) | Fracht-g-Grenze | ×1,3 |
| Punktlandung (≤ 12 m) Pflicht | Präzision | ×1,2 |
| Außenposten als Ziel | Landeplätze, Planetenoberfläche | ×1,3 |
| Nachtlandung (braucht Solarfarm-Flutlicht, `04`) | **neues System:** Sonnenstand pro Mission (Einstellung, Solarstrom, Beleuchtung) | ×1,4 |

Die Faktoren entsprechen bewusst den vorhandenen Wertungs-Multiplikatoren: Die Schwierigkeitseinstellungen des freien Spiels werden in der Karriere zu **Auftragsmerkmalen** statt zu Schaltern.

### Außenposten
2–3 feste Zusatzziele je Planet an markanten Orten (Luna: Strahlenkrater; Mars: Vulkanflanke, Canyonboden; Brontes: Riftkante; Terra: Flusstal). Kein Basisbau, nur ein Pad mit Landeplatz-Typ. Aufträge dorthin: Messgeräte absetzen, Vorräte, Crew abholen. Nutzt die vorhandene Oberfläche als Inhalt.

### Risiko sichtbar
Jede Auftragskarte zeigt: Lohn, 🔬, Stufe (Leicht/Mittel/Schwer wie in der Rettung, aus Bedingungen berechnet), geschätzte Kosten mit dem zuletzt genutzten Lander -> **erwarteter Gewinn**.

### Erneuerung
Nach jeder abgeschlossenen Mission rücken Aufträge nach (Seed aus Missionszähler, wie heute `cseed`). Ein Neuwurf kostet Geld (2k) oder Ruf.

## Betroffene Systeme

Missionen/Verträge/Rettung (gemeinsames Auftragsformat), Menü (Brett statt Modus-Karten in der Karriere), Ökonomie (Lohnfaktoren), Planeten (Außenposten-Positionen), Rundeneinstellungen (Bedingungen setzen bestehende Felder), Tests (jede Baustein-Kombination, die angeboten wird, muss der Testpilot fliegen).

## Spieler-Nutzen

Abwechslung ohne neue Physik. Wahl zwischen sicherem und riskantem Geld. Ein Endspiel. Die Karriere benutzt endlich alles, was das Spiel kann.

## Aufwand

**M** ohne Nachtlandung. Kein neues Flugsystem; ein neues Datenformat, ein Generator, eine Menüansicht. Außenposten zusätzlich **M** (Zielversatz auf der Kugel, Gelände dort flach machen). Nachtlandung zusätzlich **M**: Heute steht die Sonne fest und jede Landung findet im Hellen statt (`../13-planeten-orbit.md`); der Sonnenstand pro Mission muss erst gebaut werden (Einstellung, Solarstrom, Beleuchtung).

## Risiken

- **Unlösbare Kombinationen.** Die heutige Stärke „alles Angebotene ist getestet“ muss bleiben: Generator zieht nur aus einer geprüften Liste; Sperrliste wie `SKIP`.
- Zu viele Karten auf dem Handy: maximal 5, eine Zeile Bedingungen als Chips.
- Aufbau-Aufträge dürfen nie durch Zufallsaufträge verdrängt werden.
- Außenposten ändern Gelände (Referenzflüge) und brauchen Seitenburn-Geometrie zu neuen Zielen.

## Offene Fragen

- Ersetzt das Brett die Menü-Modi „Basis“ und „Rettung“ in der Karriere vollständig? Empfehlung: ja; Sandbox behält die alten Modi.
- Bedingungen auch für Aufbau-Aufträge (freiwillig, für Bonus)?
- Außenposten in dieser Idee oder abspalten? Empfehlung: abspalten als 07b, sobald das Brett steht.

## Umsetzungsschritte

1. **Auftragsformat als Daten** (Typ, Fracht oder Lander, Ziel, Bedingungen, Lohn) und Abbildung der heutigen Aufbau-Missionen und Verträge darauf – ohne Verhaltensänderung. Abnahme: bestehende Tests grün.
2. **Bedingungen -> Rundeneinstellungen:** je Baustein eine reine Funktion; zuerst Wind, Treibstoff, Budgetdeckel.
3. **Lohn- und Stufenberechnung** aus Bedingungen; Bilanztest.
4. **Generator** für Versorgungsaufträge mit 0–2 Bedingungen aus geprüfter Liste; Testmatrix erweitern.
5. **Brett-Ansicht** im Menü (Karriere): Karten mit Lohn, Stufe, erwarteter Gewinn.
6. **Notrufe aufs Brett** (mit `02`, Schritt 4).
7. **Weitere Bausteine** einzeln: Fremdlander, Einfangbahn, sanfte Fracht, Punktlandung, ohne Hinweise.
8. **Außenposten** (eigene Idee 07b): ein Ziel auf Luna als Pilot.
9. **Sonnenstand pro Mission** als eigenes System; erst danach der Baustein Nachtlandung.
