# Flugmodell & Landung

> **Zweck:** Regeln des Fliegens und Aufsetzens aus Spielersicht: Schub, Treibstoff, Schwerpunkt, Wind, Landefenster, Landeplätze, Pads.
> **Status:** `[implementiert]`, durch Referenzflüge (Golden-Replays) abgesichert · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `11-crew-g-last.md`, `12-energie-hitze-fallschirm.md`, `13-planeten-orbit.md`, `balancing.md`

## Grundmodell `[implementiert]`

- Voll 3D: Position x/y/z, zwei Kippachsen; der Schub wirkt entlang der Lander-Achse.
- Fester Simulationsschritt `STEP` = 1/120 s; ein Flug ist durch Planet, Wind, Seed, Einstellungen, Build und aufgezeichnete Eingaben **vollständig bestimmt** (Replays, Tests). Designfolge: Zufall kommt nur aus dem Seed.
- Normale Level (Anflug) rechnen flach; Orbit-Level rechnen eine echte Bahn um eine Kugel (siehe `13-planeten-orbit.md`).

## Schub und Treibstoff `[implementiert]`

- Haupttriebwerk: an/aus (halten), Stärke über den **Schubbegrenzer** (`s.limit`, 0–100 %).
- Treibstoff wird je Mission geladen (Planetenwert × Tankgröße × Einstellungen × Basis-Bonus) und auf zwei Tanks verteilt, die gleichmäßig leeren.
- Die Masse sinkt beim Brennen: Das Schub-Gewichts-Verhältnis steigt, späte Burns werden härter (g-Last).
- Ohne Strom laufen die Pumpen nicht: höchstens 60 % Schub.
- Ist die Pilotin ohnmächtig, gibt es keinen Schub und keine Lageregelung.

## Schwerpunkt `[implementiert]`

Der Schwerpunkt wird live aus allen Bauteilen und dem Resttreibstoff berechnet. Liegt er neben der Schubachse (verlorener Tank, hohe Fracht), erzeugt das Triebwerk ein Drehmoment, das die Lageregelung ausgleichen muss. Die Anzeige (Marker + Schubachse) gibt es nur noch im Debug-Modus.

## Wind `[implementiert]`

- Fünf Stufen (`WIND_LEVELS`): Aus, Leicht 5, Mittel 10, Stark 17, Sturm 26 m/s; Böen und leichte Richtungsdrehung; am Boden schwächer (Scherung: 35 % am Boden, voll ab 300 m).
- Nur auf Planeten mit Luft. Der Lander startet windaufwärts, damit der Wind ihn Richtung Pad trägt.
- Wind kippt den Lander (Seitenkraft oberhalb des Schwerpunkts, mit ausgeklappten Paneelen stärker) und trägt ihn unter dem Schirm fast vollständig mit.

## Zielhilfen `[implementiert]`

- **Aufsetzkreuz:** echte Vorhersage des Aufsetzpunkts ohne Schub (Schwerkraft, Luft, Wind, Schirm). Wird grün, wenn es auf einem Pad liegt.
- **Ring** direkt unter dem Lander, **Lichtsäule** über dem Pad, **Radar-Kompass**, Kantenpfeil, wenn das Kreuz außerhalb des Bildes liegt.
- **Brennpunkt-Rechner:** Countdown bis zum Burn inkl. Luftwiderstand und Schirm, mit Reaktionsreserve (~15 % + ca. 1 s Sinkweg).
- Unter offenem Schirm steuert das Kipp-Pad die Kappe (bis `CHUTE_GLIDE` 5 m/s durch die Luft).

## Landefenster `[implementiert]`

Grenzen für Standard-Beine (`LAND`); die Beine des Builders skalieren sie.

| Güte | Sinkrate | Drift | Neigung | Folge |
|---|---|---|---|---|
| Sanft | ≤ 2,5 m/s | ≤ 1 m/s | ≤ 5° | gelandet, 3 Sterne möglich |
| Hart | ≤ 5 m/s | ≤ 2,5 m/s | ≤ 10° | gelandet |
| Fahrwerk beschädigt | ≤ 8 m/s | ≤ 4 m/s | ≤ 18° | gelandet, Beine knicken |
| Crash | darüber | | | siehe unten |

Die schlechteste der drei Größen bestimmt die Güte. Unter 1000 m zeigt das HUD das Fenster, unter 80 m einen Sinkraten-Balken mit genau diesen Grenzen.

## Crash-Stufen `[implementiert]`

- **Bruchlandung (wreck):** bis `WRECK_V` 15 m/s Sinkrate. Beine und Paneele brechen ab, kein Feuer, Crew überlebt.
- **Explosion:** darüber (oder knapp über der Fahrwerksgrenze mit > 6 m/s Drift) reißen die Tanks; es explodiert nur der **Resttreibstoff** (> 10 kg). Leerer Tank = keine Explosion.
- **Crew überlebt** bis `CAPSULE_V` 24 m/s, außer ein großes Treibstofffeuer (> 120 kg Rest bei > 19 m/s) erfasst die Kapsel.
- Weitere Crash-Gründe: umgekippt wegen unebenen Bodens, Beine verglüht, auf Hindernis (Felsblock, Basis-Modul) gelandet.

## Boden und Landeplätze `[implementiert]`

- Flache Zone um das Hauptpad; außerhalb zählt die Höhendifferenz unter den vier Füßen: bis zur Reichweite der Beine (`spec.uneven`, 0,65–1,1 m) in Ordnung, bis ×`UNEVEN_TIP` (2,5) Fahrwerksschaden, darüber kippt der Lander um. Das HUD warnt unter 150 m („BODEN UNEBEN – BESSER ZUM PAD“).
- **Landeplätze** (`SITES`): Ebene, Krater (Wände ~95 m), Plateau (65 m Klippe ab 150 m), Schlucht (55 m tief, 110 m hinter dem Pad). Freie Flüge: aus dem Seed oder gewählt; jede Basis hat ihren festen Platz.

## Anflug-Layout mit drei Pads `[implementiert]`

Gilt für neue Anflug-Flüge (`settings.layout: 2`):

- **Seitlicher Start:** halbe Fallgeschwindigkeit, dafür Seitengeschwindigkeit (Luna 14, Mars 24, Terra/Brontes 32 m/s); das Kreuz liegt anfangs 120–300 m hinter und 40–130 m neben dem Hauptpad. Mehr Treibstoff als Ausgleich (+25/+20/+10/+10 %).
- **Hauptpad** (r 12 m, ×1), **Felsfeld** (r 7 m, ×1,3, 22 Felsblöcke als Hindernisse), **Felsnadel** (r 6 m, ×1,6, auf 32 m hoher Säule), je 130–240 m entfernt.
- Dazwischen raues Gelände: mit Standard-Beinen kippen ~40 % der Stellen den Lander, ~50 % beschädigen das Fahrwerk.
- Alternative „Gerade“ (kein Seitwärtsstart): leichter, Wertung ×0,9.
- Designabsicht: Der Anflug ist eine **Risiko-Wahl** (welches Pad traue ich mir zu?), nicht nur ein Bremsmanöver.

## Zeitraffer `[implementiert]`

1× -> 2× -> 3× -> 10×; rechnet nur mehr gleiche Schritte pro Bild (Physik unverändert). Verweigert nie; nur Schub setzt auf 1× zurück.

## Bekannte Grenzen

- Normale Level haben keine Krümmung und kein Orbit-Hitzemodell; sie sehen aus wie die Orbit-Planeten, fliegen sich aber einfacher. `[implementiert, bewusst]`
- Hindernisse sind Kreise (Radius), keine Körper mit Höhe; man kann nicht „gegen“ ein Modul fliegen, nur darauf landen. `[implementiert]`
