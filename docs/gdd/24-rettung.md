# Rettungsmissionen

> **Zweck:** Regeln und Inhalte des Modus „Rettung“: Notrufe, Fremdlander, Orbits, Belohnung.
> **Status:** `[implementiert]` als eigener Modus; Einbindung in die Karriere `[prototyp]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `13-planeten-orbit.md`, `14-lageregler-manoever.md`, `22-oekonomie.md`, `ideen/02-rettung-in-karriere.md`

## Prinzip `[implementiert]`

Ein Lander, der nicht deiner ist, auf einer Bahn, die du nicht gewählt hast – bring ihn neben der Basis des Planeten herunter (≤ 60 m). Kein Builder: Der Reiz ist, mit fremdem Gerät zurechtzukommen. Die Basis-Module sind Hindernisse; Basis-Boni gelten nicht. Existiert noch keine Basis, ist das leere Pad das Ziel.

## Bausteine `[implementiert]`

Nichts ist zufällig erzeugt: Ein Szenario ist eine Kombination aus Lander und Orbit, per Seed gewählt. **Jede angebotene Kombination wird vom Testpiloten geflogen**; unlösbare stehen auf einer Sperrliste (`SKIP`).

| Lander | Betreiber | Eigenart | Schwierigkeit |
|---|---|---|---|
| Fähre Pelikan | eigene | Habitat (4 Plätze), große Tanks, breite Beine, leichter Schild | 0 |
| Kestrel | Agentur Nordlicht | Zweisitzer, Mini-Triebwerk, kleiner Schirm, leichte Beine, kein Schild | 1 |
| Bulldog | Orion Mining | gepanzert, starkes Triebwerk, kleine Paneele, großer Akku | 1 |
| Albatros | Union Spatiale | Tankleck: 80 % Treibstoff, kleine Batterie, kein Schild | 2 |

| Orbit | Bedeutung | Schwierigkeit |
|---|---|---|
| Parkbahn | Standardbahn, läuft neben der Basis (Seitenburn) | 0 |
| Station | höher und weiter weg, Abdocken von einer Station, Seitenburn | 1 |
| Hoher Orbit | 2,2× Höhe, Seitenburn | 1 |
| Spät abgedockt | nur 65 % der üblichen Strecke bis zur Basis | 2 |
| Absturzbahn | 97 % Bahngeschwindigkeit: die Bahn fällt bereits | 2 |
| Einfangbahn | hohe Ellipse, Aerobraking über 2–4 Runden (Mars, Terra, Brontes) | 1 |
| Modul im Orbit | Versorgungsmodul (400 kg) per Rendezvous andocken, dann landen (nur Luna) | 1 |

Stufe = Summe: ≤ 1 Leicht, 2 Mittel, ≥ 3 Schwer. Der erste Notruf je Planet ist immer leicht.

## Geschichte `[implementiert]`

Ein Satz aus der Kombination: Fremdagentur hat Kontakt verloren (Fernsteuerung) · Station muss evakuiert werden (Stationsnamen Kepler, Halley, Vega, Tycho) · Crew sitzt im Orbit fest · Lander kommt aus dem All und streift die Atmosphäre · Modul bergen. Titel: „Kestrel bergen“, „Station evakuieren“, „Crew abholen“, „Modul bergen“.

## Ablauf `[implementiert]`

- Menükarte je Planet: Titel, Lander, Startort, Stufe, ggf. Treibstoff 80 %, in der Karriere Prämie und 🔬. **🎲** tauscht den Notruf.
- Briefing mit Geschichte am unteren Bildrand, Kamera wechselt zwischen Basis und Lander; Flug wartet auf „Start“.
- Ergebnis (`rescue.result`): `saved` (gelandet, ≤ 60 m, ggf. Modul angedockt) · `far` · `nomodule` (Modul nicht dabei) · `lost`.
- Nach Erfolg folgt der nächste Notruf dieses Planeten.

## Belohnung

- Punkte und Sterne wie im freien Spiel, plus „Rettung“ 300 + 200 × Schwierigkeit. `[implementiert]`
- Karriere: Prämie `RESCUE_FEE` 15k × (1 + 0,35 × Schwierigkeit) × Planetenfaktor, auf 500 gerundet; +1 🔬. `[prototyp]`
  Beispiele: Luna leicht 15k · Mars mittel ≈ 33k · Brontes schwer bis ≈ 72k.

## Designabsicht

Rettung ist der **Gegenpol zum Builder**: kein Planen, nur Können. Sie ist außerdem das Schaufenster für Orbitmechanik (Aerobraking, Station, Rendezvous), die in Liefermissionen nicht vorkommt.

## Lücken und Brüche

1. **Keine Kosten, kein Risiko, kein Gating in der Karriere.** Rettungen sind auf allen vier Planeten sofort spielbar, kosten nichts und zahlen mehr als Liefermissionen. Ein Fehlschlag hat keinerlei Folge (der Notruf bleibt). Das untergräbt die Ökonomie (`22-oekonomie.md`).
2. **Niemand wird wirklich gerettet.** Gerettete Crew, geborgene Fremdlander und das geborgene Modul verschwinden nach dem Ergebnisbildschirm. Die Basis merkt nichts davon.
3. **Notrufe haben keinen Anlass.** Sie stehen immer bereit, einer pro Planet, ohne Zeitdruck und ohne Bezug zu dem, was der Spieler vorher getan hat.
4. **Die Basis ist nur Kulisse.** Eine Rettung „zur Basis“ funktioniert auch ohne Basis.
5. **Aufwendigste Mechaniken, seltenster Zugang:** Rendezvous/Andocken erscheint nur, wenn der Seed auf Luna „Modul im Orbit“ würfelt.
6. Die Crew-Gesichter im HUD sind auch im Fremdlander Kira/Bo/Ines/Juno; bei „Fernsteuerung“ eines Fremdlanders ist unklar, wessen g-Grenzen gelten. `[unklar]` (Code: die Standard-Crew der jeweiligen Kapsel).

Vorschläge: `ideen/02-rettung-in-karriere.md`, `ideen/01-crew-kader.md`, `ideen/08-orbit-infrastruktur.md`.
