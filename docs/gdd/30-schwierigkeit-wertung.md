# Schwierigkeit & Wertung

> **Zweck:** Wie Punkte, Sterne und Multiplikatoren entstehen und welche Schwierigkeits-Stellschrauben es gibt.
> **Status:** `[implementiert]` für Anflug/Orbit/Rettung; in der Basis-Karriere zählen Punkte nicht · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `10-flugmodell-landung.md`, `22-oekonomie.md`, `balancing.md`

## Sterne `[implementiert]`

- Basis: 3 − Landegüte (Sanft 3, Hart 2, Fahrwerk 1).
- −1 Stern (einmalig), wenn jemand ohnmächtig wurde **oder** weniger als 10 % Treibstoff übrig **oder** ein Teil verloren ging.
- Minimum 1 Stern bei Landung; 0 bei Crash.

## Punkte `[implementiert]`

Summe der Teile × Multiplikator, nie unter 0.

| Teil | Formel |
|---|---|
| Treibstoff | Restanteil × 1000 |
| Landung | (Fahrwerksgrenze − Sinkrate) × 60 + (Hart-Grenze Neigung − Neigung) × 10 − Güte × 150 |
| Ziel | Volltreffer (≤ ¼ Padradius, Hauptpad ≤ 3 m) 300 · auf dem Pad 150 · sonst 120 × e^(−Abstand/160 m) |
| Crew | 70 je nicht ohnmächtig gewordenem Crewmitglied |
| Planet | g × 20 |
| Schäden | −120 je verlorenem Teil |
| Fracht | intakt 500 · beschädigt 150 (nur Sandbox sichtbar) |
| Rettung | 300 + 200 × Schwierigkeit |

Crash: 0 Punkte – außer Bruchlandung ohne Feuer mit überlebender Crew im freien Spiel: Crew + Ziel + Planet. Frachtflüge: Crash = 0.

Designabsicht: **Treibstoff ist der größte Posten** (bis 1000) – die Wertung belohnt den späten Burn. Präzision ist der zweitgrößte Hebel.

## Multiplikatoren `[implementiert]`

| Einstellung | Stufen (Faktor) | Gilt in |
|---|---|---|
| Wind | Aus ×1 · Leicht ×1,1 · Mittel ×1,25 · Stark ×1,5 · Sturm ×1,8 | Planeten mit Luft |
| Treibstoff | Knapp 75 % ×1,25 · Normal · Reichlich 125 % ×0,85 | alle |
| Hinweise | an ×1 · aus ×1,15 | alle |
| Feinregelung | von Hand ×1 · automatisch ×0,9 | Orbit (nur Lageregler „Einfach“) |
| Lageregler | Einfach ×1 · Realistisch ×1,1 | alle |
| Starthöhe | Niedrig ×0,9 · Normal · Hoch ×1,15 | Anflug |
| Anflug | Seitlich ×1 · Gerade ×0,9 | Anflug |
| Pad | Hauptpad ×1 · Felsfeld ×1,3 · Felsnadel ×1,6 | Anflug, nur wenn darauf gelandet |
| Basis-Module | Forschungsstation ×1,2 · Rover ×1,1 | Basis (Sandbox) |

Alle Faktoren werden multipliziert. Maximum im Anflug theoretisch ×1,8 × 1,25 × 1,15 × 1,1 × 1,15 × 1,6 ≈ ×5,2.

„Hinweise aus“ entfernt Ratschläge (Brems-Countdown, „Fallschirm möglich“, BURN!, Schubempfehlung, Kursmeldungen). **Warnungen bleiben immer.**

## Bestwerte `[implementiert]`

- Je Planet ein Bestwert **pro Kombination** aus Wind, Treibstoff, Starthöhe, Anflugart, Hinweisen, Feinregelung, Lageregler-Stufe und **Build**.
- Basis- und Rettungsflüge schreiben keine Bestwerte.
- Folge: Es gibt hunderte getrennte Bestenlisten und keinen Gesamtwert. Der Multiplikator, der Vergleichbarkeit herstellen soll, wird durch die Aufsplitterung entwertet. Siehe `analyse.md`.

## Ergebnisbildschirm `[implementiert]`

- Titel/Ursache, Sterne, hochzählende Punkte, Bestwert-Hinweis; drei Kacheln: Landung (schlechtester Wert), Ziel, Treibstoff.
- „Details“: Aufschlüsselung der Punkte, Multiplikator, alle Aufsetzwerte mit Güte, max. g, Flugzeit, „Flug exportieren“ (Replay als JSON).
- Basis-Karriere: statt Punkten der Kontostand mit Aufschlüsselung der Auszahlung und 🔬; Sandbox: nur Sterne.

## Schwierigkeitskurve (Ist) `[implementiert]`

1. Luna Anflug (kein Wind, wenig g) -> 2. Mars -> 3. Terra (Hitze, Schirm, Wind) -> 4. Brontes.
2. Orbit-Level in gleicher Reihenfolge; Terra/Brontes verlangen Feinregelung.
3. Basis: zusätzlich Seitenburn, Fracht-Grenzen, Hindernisse, Geld.
4. Rettung: fremde Lander, Sonderbahnen.

Diese Kurve ist **nirgends vorgegeben**: Alle freien Level und alle Rettungen sind von Anfang an offen; nur die Basis-Karriere hat eine Reihenfolge.

## Lücken

- Kein Tutorial, keine geführte erste Landung. Hilfe ist ein Fenster mit vier Tabs. `[idee]` `ideen/09-pilotenschule.md`.
- In der Karriere sind Schwierigkeitseinstellungen ohne Gegenwert (Punkte zählen nicht). `[unklar]` ob sie dort Geld/🔬 beeinflussen sollen – `offene-fragen.md`.
- Sterne haben keine Funktion (schalten nichts frei, werden nicht summiert).
