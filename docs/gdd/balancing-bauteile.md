# Balancing – Bauteile

> **Zweck:** Werte und Preise aller Builder-Optionen (`PART_VARIANTS`, `PRICES`) an einer Stelle.
> **Status:** aus dem Code-Stand vom 2026-12-22 übernommen · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `20-builder-bauteile.md`, `22-oekonomie.md`, `23-basis-forschung-karriere.md`, `balancing.md`

🔬 = Forschungskosten in der Karriere (leer = von Anfang an verfügbar). Fett = Standard-Lander (`DEFAULT_BUILD`).

## Kapsel

| Option | ID | Masse (kg) | Crew | Besonderheit | Preis (Cr) |
|---|---|---|---|---|---|
| Zweisitzer | `duo` | 1000 | 2 | – | 4000 |
| **Standard** | `std` | 1500 | 3 | Hitzegrenze 2000 °C | 6000 |
| Gepanzert | `armored` | 1850 | 3 | Hitzegrenze 3200 °C, nimmt weniger Hitze auf (0,06 statt 0,1) | 9000 |
| Habitat | `hab` | 2200 | 4 | – | 10000 |

Frachtflug: statt Kapsel der Frachtkern (`CARGO_CORE`, 2000 Cr).

## Triebwerk

| Option | ID | Schub (kN) | Isp (s) | Masse (kg) | Generator (%/s) | Preis | 🔬 |
|---|---|---|---|---|---|---|---|
| Mini | `mini` | 90 | 300 | 700 | – | 2000 | |
| Effizient | `eco` | 140 | 320 | 880 | – | 7000 | 3 |
| **Standard** | `std` | 185 | 290 | 950 | – | 6000 | |
| Stark | `strong` | 240 | 280 | 1100 | 1,8 | 10000 | 5 |
| Bündel | `cluster` | 330 | 275 | 1370 | 2,6 | 18000 | 8 |

Der Code rechnet in N, nicht in kN: Das Standard-Triebwerk ist `F_MAX` = 185000.

## Tanks (zwei Stück; Masse je Tank)

| Option | ID | Treibstoff | Masse (kg) | Preis | 🔬 |
|---|---|---|---|---|---|
| Mini | `mini` | 45 % | 110 | 800 | |
| Klein | `small` | 70 % | 150 | 1200 | |
| **Standard** | `std` | 100 % | 200 | 2000 | |
| Groß | `large` | 135 % | 260 | 3000 | 3 |
| Riesig | `huge` | 180 % | 330 | 4500 | 6 |

Die Prozent beziehen sich auf die Treibstoffmenge des Planeten/Levels.

## Solarpaneele (zwei Flügel; Masse je Flügel)

| Option | ID | Leistung | Masse (kg) | Hitzeempfindlichkeit | Preis | 🔬 |
|---|---|---|---|---|---|---|
| Keine | `none` | 0 | – | – | 0 | |
| Klein | `small` | 55 % | 60 | 1,3 | 1000 | |
| **Standard** | `std` | 100 % | 110 | 2,2 | 2000 | |
| Groß | `large` | 170 % | 170 | 3,0 | 4000 | 2 |

## Batterie

| Option | ID | Kapazität | Masse (kg) | Preis | 🔬 |
|---|---|---|---|---|---|
| Klein | `small` | 50 % | 220 | 800 | |
| **Standard** | `std` | 100 % | 420 | 1500 | |
| Groß | `large` | 220 % | 670 | 3500 | 2 (nach Solar groß) |

## Fallschirm

| Option | ID | Fläche (m²) | Leinenlast (kN) | Masse (kg) | Preis | 🔬 |
|---|---|---|---|---|---|---|
| Keiner | `none` | – | – | 0 | 0 | |
| Klein | `small` | 70 | 50 | 70 | 800 | |
| **Standard** | `std` | 110 | 70 | 120 | 1500 | |
| Groß | `large` | 170 | 95 | 200 | 2500 | 2 |

## Hitzeschild

| Option | ID | Schutz | Grenze (°C) | Masse (kg) | Preis | 🔬 |
|---|---|---|---|---|---|---|
| **Keiner** | `none` | – | – | 0 | 0 | |
| Leicht | `light` | 50 % | 1800 | 120 | 2000 | 3 |
| Standard | `shield` | 100 % | 3000 | 240 | 4000 | 6 |

## Landebeine

Faktoren auf das Landefenster (`LAND`); „uneben“ = tolerierter Höhenunterschied unter den Füßen in m.

| Option | ID | Masse (kg) | Sinkrate | Drift | Neigung | uneben (m) | Fußspannweite (m) | Preis | 🔬 |
|---|---|---|---|---|---|---|---|---|---|
| Leicht | `light` | 260 | ×0,8 | ×1 | ×1 | 0,65 | 1,8 | 1000 | |
| **Standard** | `std` | 380 | ×1 | ×1 | ×1 | 0,8 | 2,0 | 1500 | |
| Breit | `wide` | 500 | ×1 | ×1,4 | ×1,3 | 1,1 | 2,5 | 2500 | 2 |
| Gefedert | `heavy` | 600 | ×1,3 | ×1,1 | ×1,1 | 0,9 | 2,1 | 3500 | 5 |

## Feste Teile (nicht wählbar)

Rahmen 350 kg · Bordcomputer 150 kg (`COMPONENTS`). Eine feste Tankkapazität gibt es nicht: Die Menge ist Treibstoff des Levels × Tankfaktor × Treibstoff-Einstellung (z. B. Mars Orbit, Riesig, Reichlich: 731 kg je Tank).

## Referenzrechnung Standard-Lander mit Fracht (Karriere)

Teile: Kern 2000 + Triebwerk 6000 + Tanks 2000 + Solar 2000 + Batterie 1500 + Schirm 1500 + Beine 1500 = **16 500 Cr**.
Treibstoff Luna Orbit: 430 kg × 10 = 4300 Cr. Summe **20 800 Cr**. Bergung bei sanfter Landung: 6600 Cr.

## Beobachtungen fürs Balancing

- Das Triebwerk „Effizient“ ist teurer als „Standard“ (7000 vs. 6000), aber leichter und sparsamer; „Bündel“ kostet das Dreifache des Standards. Triebwerk ist der einzige Slot mit echter Preisspreizung.
- Auf Luna sind Schirm und Schild totes Gewicht – wer sie weglässt, spart 1500–5500 Cr. Das Missions-Briefing (leer starten) fördert diese Erkenntnis.
- Die Trockenmasse des Standard-Landers ohne Kapsel liegt bei rund 3,0 t (Summe der Tabellenwerte inkl. Rahmen und Computer; nicht gegen `massProps` gegengeprüft).
