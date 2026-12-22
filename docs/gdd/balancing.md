# Balancing – die wichtigen Zahlen

> **Zweck:** Nachschlagetabellen aller spielrelevanten Werte mit Konstanten-Namen und Wirkungsort. Maßgeblich ist der Code; diese Datei spiegelt ihn.
> **Status:** aus dem Code-Stand vom 2026-12-22 übernommen · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** alle Systemdateien; Teilewerte Fortsetzung in `balancing-bauteile.md`

Regel: Wer eine Konstante ändert, ändert diese Datei im selben Schritt. Physikänderungen verschieben die Referenzflüge (Golden-Replays) – das ist beabsichtigt sichtbar.

## Planeten – Anflug (`PLANETS`)

| Planet | g | Starthöhe (m) | Fall (m/s) | Treibstoff (kg) | Luftdichte ρ | Skalenhöhe H (m) | Solar | Windversatz `drift` |
|---|---|---|---|---|---|---|---|---|
| Luna | 1,62 | 900 | −60 | 175 | 0 | – | 1,0 | 0 |
| Mars | 3,71 | 1500 | −110 | 305 | 0,02 | 11000 | 0,45 | 4 |
| Terra | 9,81 | 1800 | −165 | 200 | 1,225 | 8500 | 0,75 | 17 |
| Brontes | 15,2 | 1800 | −90 | 230 | 2,8 | 7000 | 0,3 | 20 |

## Planeten – Orbit (`ORBIT_PLANETS`, Radius `ORBIT.R` 10 000 m)

| Level | Bahnhöhe (m) | Strecke bis Pad (m) | Deorbit bei (m) | Treibstoff (kg) | H (m) | Start-Schubgrenze | Aero: Tiefpunkt / Luft ab / Landen unter (m) |
|---|---|---|---|---|---|---|---|
| Luna Orbit | 1500 | 6000 | – | 430 | – | 50 % | – |
| Mars Orbit | 2500 | 9000 | – | 650 | 1100 | 50 % | 4300 / 4700 / 5000 |
| Terra Orbit | 8000 | 20000 | 13000 | 330 | 1000 | 50 % | 7000 / 7600 / 10400 |
| Brontes Orbit | 9000 | 26000 | 18500 | 420 | 1000 | 75 % | 8200 / 8800 / 11700 |

Terra/Brontes Orbit: Hitzefaktor `heatK` 0,6. Mars Orbit: Brems-Hinweis 2 s früher (`cueLead`).

## Flug und Landung

| Konstante | Wert | Wirkt auf |
|---|---|---|
| `STEP` | 1/120 s | Simulationsschritt |
| `F_MAX` / `ISP` | 185 kN / 290 s | Standard-Triebwerk |
| `RCS_TORQUE` | 14 000 N·m | Lagedüsen |
| `MAX_RATE` | 0,4 rad/s | Drehrate bei vollem Pad (Halten) |
| `RCS_TRANS` | 2400 N | Seitendüsen (Landen, RCS-Modus) |
| `VCMD` | 8 m/s | Geschwindigkeitsbefehl im Modus Landen |
| `RETRO2_MAX` | 0,35 rad (20°) | größte Neigung im Modus Landen |
| `SAS_DELAY` | 1,5 s | Umschalt-Pause Lageregler |
| `LAND.vy` | 2,5 / 5 / 8 m/s | Sinkrate Sanft / Hart / Fahrwerk |
| `LAND.vx` | 1 / 2,5 / 4 m/s | Drift |
| `LAND.tilt` | 5 / 10 / 18° | Neigung |
| `WRECK_V` / `CAPSULE_V` | 15 / 24 m/s | Explosion ab / Crew überlebt bis |
| `UNEVEN_TIP` | 2,5 | Umkippen ab × Reichweite der Beine |
| `PAD_R` | 70 m | flache Zone ums Pad (ohne Seitenpads) |
| `PAD_KINDS` | Hauptpad r 12 ×1 · Felsfeld r 7 ×1,3 · Felsnadel r 6 ×1,6 | Anflug |
| `SPIRE_H` | 32 m | Höhe der Felsnadel |
| `APPROACH_SIDE` | Luna 14 m/s +25 % · Mars 24 +20 % · Terra 32 +10 % · Brontes 32 +10 % | Seitenstart: Tempo, Extra-Treibstoff |

## Crew und Fracht

| Konstante | Wert | Wirkt auf |
|---|---|---|
| `CREW` Grenzen | Kira 3,2 · Bo 2,9 · Ines 2,6 · Juno 3,0 g | Ohnmacht |
| Belastungsaufbau | (g − Grenze) × 0,35 /s | bis 1,0 = Ohnmacht |
| Erholung | 0,15 /s unter 1,2 g, sonst 0,06 /s | |
| `WAKE` | 0,55 | Aufwachen |
| `CARGO_MARGIN` | 0,87 | Planungsreserve des Computers bei Fracht |
| Fracht über Grenze | > 0,3 s | beschädigt |
| `BASE_REACH` / `CONTRACT_REACH` | 60 m / 25 m | Lieferung zählt |

Frachtwerte (`CARGO`): siehe Tabelle in `21-missionen-fracht.md`.

## Luft, Schirm, Hitze, Wind

| Konstante | Wert | Wirkt auf |
|---|---|---|
| `BODY_CDA` | 11 m² | Widerstand des Landers |
| `CHUTE_CDA` / `CHUTE_FMAX` | 110 m² / 70 kN | Standard-Schirm |
| `CHUTE_INFLATE` | 2,2 s | Entfaltung |
| `CHUTE_QMAX` / `CHUTE_SAFE` | 5500 Pa / 0,95 | Reißgrenze / Hinweisschwelle |
| `CHUTE_GLIDE` | 5 m/s | Steuern der Kappe |
| `HEAT_K` / `HEAT_COOL` / `T_AMB` | 55 K/s / 0,12 /s / 20 °C | Hitze |
| `WIND_LEVELS` | 0 / 5 / 10 / 17 / 26 m/s, Böen 0 / 25 / 35 / 45 / 55 % | Wind |
| Windscherung | 35 % am Boden, 100 % ab 300 m | |

Bauteil-Hitze (Empfindlichkeit, Grenze °C): Kapsel 0,1 / 2000 · Rahmen 0,5 / 1300 · Antrieb 1,0 / 1800 · Tanks 0,6 / 640 · Solar 2,2 / 480 · Computer 0,12 / 330 · Batterie 0,12 / 300 · Schirmpaket 0,28 / 260 · Beine 0,9 / 950 · Schild 1,2 / 3000 (Leicht 1800).

## Energie (%/s der Standard-Batterie)

Grundlast 0,2 (Fracht 0,12) · Lageregler +0,1 · Lagedüsen bis +1,4 · Seitendüsen bis +1,1 · Pumpen bis +1,2 · Solar bis 1,6 × Sonne × Paneelgröße · Generator Stark +1,8, Bündel +2,6. Paneele umklappen 1,2 s.

## Andocken

`DOCK_DIST` 1,2 m · `DOCK_SPEED` 0,5 m/s · `DOCK_ANGLE` 20° · `NEAR` 120 m · `FAR` 1500 m · Modulmasse 400 kg · `SIDE_DONE` 0,1 m/s.

## Wertung

Siehe `30-schwierigkeit-wertung.md` (Punkteformel und alle Multiplikatoren: `WIND_LEVELS.bonus`, `FUEL_LEVELS`, `ALT_LEVELS`, `HINTS_OFF_BONUS` 1,15, `AUTO_FINE_BONUS` 0,9, `REALISTIC_BONUS` 1,1, `STRAIGHT_BONUS` 0,9).

## Ökonomie

| Konstante | Wert |
|---|---|
| `START_MONEY` / `LOAN` | 40 000 / 30 000 Cr |
| `FUEL_PRICE` | 10 Cr/kg (Depot ×0,85, Raffinerie ×0,7) |
| `CARGO_CORE` | 2000 Cr |
| `RECOVER` | gelandet (Sanft, Hart) 40 % · Fahrwerk beschädigt 25 % · Crash 0 |
| Präzision | ≤ 3 m 5000 · ≤ 12 m 2000 |
| Beschädigte Fracht | 40 % der Prämie |
| Basis-Einnahmen | Forschungsstation 3000 · Rover 2000 je Lieferung |
| `PLANET_PAY` | Luna 1 · Mars 1,3 · Terra 1,6 · Brontes 2 |
| Ring | Nah ×1,2 · Weit ×1 |
| `RESCUE_FEE` | 15 000 × (1 + 0,35 × Schwierigkeit) × `PLANET_PAY` |

Prämien `FEES` (Cr): Funkbake 14k · Solarfarm 16k · Depot 18k · Forschungsstation 22k · Rover 19k · Raffinerie 22k · Rückkehrrakete 24k · Crew-Habitat 30k · Treibstoff-Nachschub 16k · Ersatzteile 14k · Messgeräte 20k · Crew-Wechsel 26k.

## Forschung

Kosten und Erträge: Tabellen in `23-basis-forschung-karriere.md` (`RESEARCH`, `SCIENCE`, `PLANET_SCIENCE` Luna 1 / Mars 1,5 / Terra 2 / Brontes 2, `RESCUE_SCIENCE` 1).

## Δv-Bedarf Basis-Mission (`DV_NEED`)

Luna 205 m/s · Mars 300 · Terra 140 + 15 je t über 3 t Trockenmasse · Brontes 145 + 28 je t über 3 t.
