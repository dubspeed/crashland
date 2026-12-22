# Planeten & Orbit-Level

> **Zweck:** Die vier Welten, ihre Rollen, und was Orbit-Level vom Anflug unterscheidet (Bahn, Aerobraking, Tag/Nacht).
> **Status:** Anflug `[implementiert]`; Orbit-Level im Projekt als „experimentell“ geführt, faktisch tragend für Basis und Rettung `[implementiert]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `10-flugmodell-landung.md`, `14-lageregler-manoever.md`, `balancing.md`

## Die vier Welten `[implementiert]`

| Planet | g (m/s²) | Luft | Sonne | Rolle / Lektion |
|---|---|---|---|---|
| Luna | 1,62 | keine | 1,0 | Üben: reiner Suicide Burn, kein Wind, Schirm nutzlos |
| Mars | 3,71 | sehr dünn | 0,45 | wenig Solar, Schirm hilft etwas, leichte Hitze |
| Terra | 9,81 | normal | 0,75 | Wiedereintritt: Hitze, dann Schirm; Wind zählt |
| Brontes | 15,2 | dicht | 0,3 | Supererde: erst bremsen, dann Schirm; wenig Schubreserve |

Jede Welt gibt es zweimal: als **Anflug-Level** (`PLANETS`: flach gerechnet, Start im Fall) und als **Orbit-Level** (`ORBIT_PLANETS`, IDs mit `-orbit`: Kugel, Start auf Kreisbahn). Beide sehen gleich aus (gleiche Oberfläche, Planet als Kugel gezeichnet).

Startwerte Anflug: Luna 900 m / −60 m/s / 175 kg · Mars 1500 m / −110 m/s / 305 kg · Terra 1800 m / −165 m/s / 200 kg · Brontes 1800 m / −90 m/s / 230 kg (Höhe / Fallgeschwindigkeit / Treibstoff).

## Orbit-Level: Maßstab `[implementiert]`

Alle Orbit-Planeten haben **Radius 10 km**. Die Atmosphäre ist in eine Skalenhöhe von ~1 km gestaucht, damit die Bahn darüber liegt. Ein Umlauf dauert Minuten, ein Abstieg unter einer Minute bis wenige Minuten.

| Level | Bahnhöhe | Bahngeschw. | Start vor dem Pad | Treibstoff | Ablauf |
|---|---|---|---|---|---|
| Luna Orbit | 1,5 km | ~119 m/s | 6 km | 430 kg | ein langer Bremsburn, fallen, landen |
| Mars Orbit | 2,5 km | ~172 m/s | 9 km | 650 kg | Bremsburn, dünne Luft bremst und wärmt mit |
| Terra Orbit | 8 km | ~233 m/s | 20 km (Deorbit bei 13 km) | 330 kg | kurzer Deorbit-Burn, Hitze, Schirm, Endburn |
| Brontes Orbit | 9 km | ~283 m/s | 26 km (Deorbit bei 18,5 km) | 420 kg | wie Terra, aber vor dem Schirm mit Triebwerk bremsen |

- Das HUD zählt zum Burn herunter („BREMSEN IN … s“, „JETZT BREMSEN“); zu frühes Bremsen ist verzeihlich, zu spätes schießt übers Ziel.
- Terra/Brontes: Beim Deorbit verschiebt 1 m/s den Landepunkt um hunderte Meter. Daher **Feinregelung**: HUD empfiehlt Schubprozente („FEIN: SCHUB AUF … %“) oder der Computer drosselt automatisch (Einstellung, Wertung ×0,9).
- Das Aufsetzkreuz rechnet auf diesen Leveln den geplanten Schirm (und bei Brontes den Bremsburn davor) schon ein: „Brennen, bis das Kreuz auf dem Pad liegt“.

## Bahnmechanik `[implementiert]`

- **Runden:** Der Lander kann den Planeten ganz umrunden (`s.laps`).
- **Bahnen neben der Basis:** Basis- und viele Rettungsflüge starten auf einer Bahn, die seitlich an der Basis vorbeiläuft (Basis-Missionen: 14 m/s Korrekturbedarf, Rettung 12 m/s). Der Spieler muss zuerst einen **Seitenburn** fliegen (siehe `14-lageregler-manoever.md`).
- **Aerobraking** (Mars, Terra, Brontes; `planet.aero`): Aus einer hohen Ellipse den Tiefpunkt in die Luft legen und über mehrere Runden abbremsen. HUD führt („HOHER ORBIT · TIEFPUNKT AUF … KM SENKEN“, „LUFTBREMSE · …“). Kommt nur in Rettungsmissionen („Einfangbahn“) vor.
- **Objekte im Orbit:** Station (von der man abdockt) und Versorgungsmodul (400 kg, andockbar) – nur in Rettungsmissionen.

## Tag und Nacht `[implementiert]`

- Die Sonne steht fest im Raum (`SUN`): Pad im Morgenlicht (~53°), Anflug beleuchtet, ein Drittel bis die Hälfte jeder Bahn liegt im Schatten.
- Folgen: kein Solarstrom in der Nacht; HUD warnt, wenn die Batterie nicht durch die Nacht reicht. Die Landung selbst findet immer im Hellen statt.

## Orbitkarte `[implementiert]`

Knopf „Karte“ / K (nur Orbit-Level): Seitenansicht (Planet, Bahn, Vorhersage mit Luft und Schirm, Apoapsis/Periapsis, Nachtseite) oder Draufsicht (Bodenspur um die Basis, Abstand Bahn–Basis). Zeigt bei Modul-Missionen Begegnungspunkte.

## Oberfläche `[implementiert]`

Außerhalb der Landezone hat jeder Planet Hügel, Krater in drei Größen, Gebirgszüge, Risse und handplatzierte Merkmale (Canyons, Schildvulkan auf Mars, Strahlenkrater auf Luna, Riftgraben und Vulkan auf Brontes, Wälder/Flüsse/Schnee auf Terra). Man kann überall landen; das Relief ist für Flugmodell und Darstellung identisch.

## Lücken

- **Nur ein Landeziel pro Planet** (Pad bzw. Basis). Die große, schöne Planetenoberfläche wird spielerisch nicht genutzt. `[idee]` siehe `ideen/07-auftragsbrett.md` (Außenposten, Bergungsziele).
- Aerobraking, Andocken und Treffpläne sind aufwendig gebaute Systeme, die nur über zufällige Rettungsnotrufe erreichbar sind. Siehe `analyse.md`.
- Der Modus „Orbit“ (frei, ohne Basis) und der Modus „Basis“ nutzen dieselben Level; der freie Orbit-Modus hat seit Einführung der Basis keine eigene Rolle mehr außer Highscore. `[unklar]` ob er bleiben soll – siehe `offene-fragen.md`.
