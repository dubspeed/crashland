# Idee 01: Crew-Kader

> **Zweck:** Die Crew wird zu einer dauerhaften Ressource der Karriere – mit Namen, Erfahrung und Erholungszeiten.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../11-crew-g-last.md`, `../24-rettung.md`, `../23-basis-forschung-karriere.md`, `../offene-fragen.md` (D1, D2)

## Problem

Die Crew ist das Sympathischste am Spiel, existiert aber nur während eines Flugs. Ohnmacht, Crash und Rettung haben keine Folgen über das Ergebnis hinaus. In der Karriere sind 7 von 8 Missionen unbemannt. Die Rollen (Ingenieur, Wissenschaftlerin, Ärztin) sind Beschriftung. „Gerettete“ verschwinden.

## Vorschlag

Ein **Kader** von 4–8 Personen im Karriere-Spielstand.

- **Besetzung:** Vor bemannten Flügen wählt man im Briefing, wer mitfliegt (so viele wie die Kapsel Sitze hat; Platz 1 = Pilot).
- **Individuelle g-Grenze:** wie heute je Person (2,6–3,2 g), neue Mitglieder mit leichten Abweichungen.
- **Erfahrung:** Jede überstandene Landung gibt 1 Erfahrungspunkt; alle 3 Punkte +0,1 g Grenze (max. +0,4). Sanfte Landung ohne Ohnmacht: +1 zusätzlich.
- **Erholung statt Tod:** Ohnmacht -> 1 Mission Pause. Bruchlandung überlebt -> 2 Missionen Pause. „Crew überlebt nicht“ -> dauerhaft ausgefallen *oder* (Standard) 4 Missionen Pause; siehe D2.
- **Rollen wirken an der Basis**, nicht im Flug: Wer im Crew-Habitat einer Basis „stationiert“ ist, gibt dort einen Bonus:
  - Ingenieur: Bergung des Landers +10 Prozentpunkte.
  - Wissenschaftlerin: +1 🔬 je Lieferung.
  - Ärztin: Erholungszeiten −1 Mission.
  - Pilotin: Präzisionsprämie ×1,5.
- **Zuwachs durch Rettung:** Eine erfolgreiche Rettung eigener Crews („Crew abholen“, „Station evakuieren“) fügt dem Kader eine Person hinzu (bis zur Obergrenze); Fremdagenturen zahlen stattdessen mehr.
- **Mehr bemannte Flüge:** Crew-Wechsel-Verträge bewegen Personen zwischen Basen; optional „Aufbau-Crew“ als Bedingung später Module.

## Betroffene Systeme

Crew & g-Last (Grenzen je Person aus dem Kader statt aus Konstanten), Missions-Briefing (Besetzung), Rettung (Zuwachs), Basis (Stationierung, Boni), Ökonomie (Boni), Ergebnisbildschirm, Spielstand.

## Spieler-Nutzen

Bindung („Ines hat jetzt 3,0 g“), Geschichten („Bo fällt zwei Missionen aus, also Zweisitzer“), ein Grund für sanftes Fliegen jenseits der Sterne, Rettungen mit bleibendem Ergebnis.

## Aufwand

**M–L.** Flugmodell fast unberührt (Crew-Liste wird Eingabe statt Konstante). Aufwand liegt in Spielstand, Briefing-UI und Balancing der Boni.

## Risiken

- Replays/Determinismus: Crew-Grenzen müssen Teil der Rundeneinstellungen werden, sonst brechen Replays.
- Verwaltungsaufwand auf dem Handy; die Besetzung muss mit einem Tipp „wie zuletzt“ gehen.
- Erfahrung senkt die Schwierigkeit dauerhaft (höhere g-Grenze = leichtere Burns).
- Portraits: Neue Personen brauchen unterscheidbare Gesichter (Farbvarianten genügen `[unklar]`).

## Offene Fragen

- Kadergröße und Obergrenze? Dürfen Personen entlassen werden?
- Gilt der Kader auch im freien Spiel (Simulator)? Empfehlung: nein, dort Standard-Crew.
- Wie wird „Fernsteuerung“ eines Fremdlanders besetzt (heute: Standard-Crew der Kapsel)?

## Umsetzungsschritte

1. **Crew als Flug-Eingabe:** Rundeneinstellungen nehmen eine optionale Crew-Liste (ID, Name, Grenze) an; ohne Liste gilt der heutige Stand. Abnahme: Referenzflüge unverändert; Replay mit eigener Liste ist deterministisch.
2. **Kader im Spielstand:** Feld im Karriere-Konto mit den vier bekannten Personen; Migration alter Spielstände. Abnahme: Laden/Speichern, Zurücksetzen.
3. **Besetzung im Briefing:** nur bei bemannten Missionen; „wie zuletzt“ als Vorgabe.
4. **Erholung:** Pausen-Zähler je Person, verringert je abgeschlossener Mission; Ergebnisbildschirm nennt sie.
5. **Erfahrung:** Punkte und g-Bonus; Anzeige im Kader.
6. **Rettung fügt hinzu:** eigene Crews -> neues Kadermitglied (Namensliste, Portrait-Variante).
7. **Stationierung und Rollen-Boni:** je Basis mit Crew-Habitat ein bis vier Plätze; Boni in Ökonomie/Forschung einrechnen.
