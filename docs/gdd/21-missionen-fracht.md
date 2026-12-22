# Spielmodi, Missionen & Fracht

> **Zweck:** Die vier Startmodi, Basis-Missionen, Frachtregeln und Versorgungsverträge.
> **Status:** Anflug/Orbit `[implementiert]`; Basis-Missionen und Verträge `[prototyp]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `23-basis-forschung-karriere.md`, `22-oekonomie.md`, `24-rettung.md`, `11-crew-g-last.md`

## Vier Startmodi (Startmenü)

| Modus | Level | Lander | Ziel | Ergebnis |
|---|---|---|---|---|
| **Anflug** | 4 flache Level | eigener Build (Briefing) | eines von drei Pads | Sterne, Punkte, Bestwert |
| **Orbit** | 4 Orbit-Level | eigener Build | Pad | Sterne, Punkte, Bestwert |
| **Basis** | 4 Orbit-Level | je Mission gebaut, trägt Fracht | Bauplatz in der Basis | Karriere: Geld + 🔬; Sandbox: Sterne |
| **Rettung** | 4 Orbit-Level | vorgegeben | neben der Basis | Punkte; Karriere: Prämie + 🔬 |

Basis und Rettung haben den Schalter **Karriere / Sandbox** (Sandbox: alles kostenlos, alles freigeschaltet, alle Planeten offen).

## Ablauf einer Basis-Mission `[prototyp]`

1. Basis-Karte des Planeten zeigt Fortschritt (n/8), offene Missionen als Knöpfe, gesperrte mit Voraussetzung.
2. Antippen öffnet das **Missions-Briefing** (Builder): Fracht steht auf dem Kern, Lander wird darum gebaut; Ringwahl Nah/Weit.
3. Start: In der Karriere werden Teile + Treibstoff **jetzt bezahlt**.
4. Überflug: Die Kamera kreist abwechselnd je 7 s (`FLY_T`) um die Basis und um den Lander, bis der Spieler „Start“ drückt (Flug pausiert).
5. Flug aus dem Orbit: Bahn läuft ~neben der Basis -> Seitenburn -> Bremsen/Eintritt -> Landung am Bauplatz. Vorhandene Module sind Hindernisse.
6. Ergebnis (`mission.result`):

| Ergebnis | Bedingung | Folge |
|---|---|---|
| `intact` | gelandet, ≤ 60 m vom Ziel (`BASE_REACH`), Fracht heil | Modul steht dort, wo gelandet wurde; volle Prämie |
| `damaged` | wie oben, Fracht beschädigt | Modul steht, gibt **keinen Bonus**; 40 % Prämie, halbe 🔬 |
| `far` | gelandet, aber > 60 m entfernt | nichts gebaut, keine Prämie; Treibstoff-/Lander-Bergung gibt es trotzdem |
| `lost` | Crash | nichts; Einsatz verloren |

7. Nach einer Lieferung (`intact`, `damaged`) führt „Zur Basis“ (R) zurück ins Menü zur Basis-Karte; dort wählt man die nächste Mission. „Nochmal“ (R) gibt es nur nach `far` oder `lost`: Es fliegt denselben Lander erneut (kostet erneut). Nach einer geglückten Rettung heißt der Knopf „Nächster Notruf“.

## Fracht `[implementiert]`

Die Fracht ersetzt die Kapsel, sitzt auf dem Rahmen und hebt mit ihrer Höhe den Schwerpunkt; das Schirmpaket sitzt obenauf. Sie steckt in einer Verkleidung (Hitze wie die Kapsel).

| Fracht | Masse (kg) | Höhe (m) | g-Grenze | Aufsetzgrenze (m/s) | Charakter |
|---|---|---|---|---|---|
| Funkbake | 150 | 2,2 | 12 | 12 | leicht, robust – Einstieg |
| Solarfarm | 600 | 1,0 | 6 | 8 | flach, mittel |
| Treibstoffdepot | 1400 | 1,9 | 8 | 9 | schwer, robust |
| Forschungsstation | 900 | 1,6 | 3 | 3 | **empfindlich**: sanfter als die Crew |
| Rover | 700 | 1,5 | 5 | 5 | mittel |
| Raffinerie | 1800 | 2,6 | 6 | 6 | schwerste Fracht |
| Rückkehrrakete | 1600 | 5,5 | 5 | 5 | sehr hoch: Schwerpunkt, Kippgefahr |
| Crew-Habitat | Habitat-Kapsel, 4 Crew | – | Crew-Grenzen | Landefenster | bemannt |

Designabsicht: Jede Fracht stellt eine andere Aufgabe (leicht/schwer, robust/empfindlich, flach/hoch). Die Forschungsstation erzwingt den sanftesten Flug des Spiels, die Rückkehrrakete den stabilsten.

## Bauplätze `[prototyp]`

- Funkbake ins Zentrum. Danach **Nah-Ring** (6 Plätze, 16 m, +20 % Prämie) oder **Weit-Ring** (6 Plätze, 30 m, „sicherer“).
- Das Modul bleibt, wo der Lander aufsetzt (nicht am Idealpunkt). Aufsetzen näher als Modulradius + 85 % der Fußspannweite an einem Modul = Crash („auf Funkbake gelandet“).
- Präzisionsbonus in Geld: ≤ 3 m +5k, ≤ 12 m +2k.

Designabsicht: Die Basis wird mit jedem Modul enger – der eigene Erfolg erhöht die Schwierigkeit.

## Versorgungsverträge `[prototyp]`

Für fertige Basen (8/8): drei Angebote unterschiedlicher Fracht, jeweils mit Abwurfpunkt ~9 m neben einem Modul.

| Vertrag | Masse | g / Aufsetzen | Prämie (vor Planetenfaktor) | 🔬 |
|---|---|---|---|---|
| Treibstoff-Nachschub | 2000 kg | 9 / 9 m/s | 16k | 0 |
| Ersatzteile | 800 kg | 6 / 6 | 14k | 1 |
| Messgeräte | 600 kg | 3 / 2,5 | 20k | 3 |
| Crew-Wechsel | Habitat-Kapsel | Crew | 26k | 2 |

- Muss innerhalb 25 m (`CONTRACT_REACH`) landen. Nichts bleibt stehen; die Basis zählt Lieferungen (📦), neue Angebote folgen.
- Verträge sind die einzige Endlos-Inhaltsschleife der Karriere.

## Anflug und Orbit (freie Modi) `[implementiert]`

- **Anflug:** Briefing mit Starthöhe, Anflugart, Gelände, Wind, Treibstoff; drei Pads mit Multiplikator. Kurz, wiederholbar, highscore-getrieben.
- **Orbit:** dieselben Orbit-Level wie Basis, ohne Fracht und ohne Bahnversatz, Ziel ist das Pad.

## Lücken

- `far` ist ein harter Totalverlust der Mission trotz geglückter Landung; die Fracht verschwindet einfach. `[idee]` `ideen/03-fehlschlag-mit-folgen.md`.
- Beschädigte Module bleiben für immer beschädigt (keine Reparatur), zählen aber für den Tech-Baum. `[idee]` dito.
- Verträge wiederholen vier Frachten ohne Variation der Bedingungen. `[idee]` `ideen/07-auftragsbrett.md`.
- Die Liefermissionen nutzen weder Aerobraking noch Andocken noch Wind-/Geländewahl als Auftragsmerkmal.
- Was die Module „tun“, sieht man nur als Chip; in der Basis passiert nichts (kein Rover fährt, keine Rakete startet). `[idee]` `ideen/04-module-mit-flugnutzen.md`.
