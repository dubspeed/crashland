# Crew & g-Last

> **Zweck:** Wie die Crew den Flug begrenzt und kommentiert; g-Grenzen von Crew und Fracht.
> **Status:** `[implementiert]` im Flug; **keine** dauerhafte Crew `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `10-flugmodell-landung.md`, `21-missionen-fracht.md`, `ideen/01-crew-kader.md`

## Die Crew `[implementiert]`

| Name | Rolle | g-Grenze | Sitz |
|---|---|---|---|
| Kira | Pilotin | 3,2 g | immer (Zweisitzer, Standard, Gepanzert, Habitat) |
| Bo | Ingenieur | 2,9 g | immer |
| Ines | Wissenschaftlerin | 2,6 g | ab 3 Sitzen |
| Juno | Ärztin | 3,0 g | nur Habitat (4 Sitze) |

Die Kapsel bestimmt die Anzahl. Die Rollen haben **keine spielmechanische Wirkung** außer: Kira steuert.

## g-Last und Ohnmacht `[implementiert]`

- Gezählt wird die gefühlte Beschleunigung aus Schub **und** Luftwiderstand/Schirm.
- Über der persönlichen Grenze baut sich Belastung auf (`stress` += (g − Grenze) × 0,35 pro Sekunde). Bei 1,0 wird das Crewmitglied ohnmächtig.
- Erholung: unter der Grenze sinkt die Belastung (schneller unter 1,2 g); unter `WAKE` 0,55 wacht es wieder auf.
- **Kira ohnmächtig = niemand steuert:** kein Schub, keine Lageregelung, bis sie aufwacht.
- Ohnmacht kostet höchstens einen Stern: Der Abzug ist einmalig und gilt gemeinsam für Ohnmacht, weniger als 10 % Treibstoff und Teileverlust (mindestens 1 Stern bleibt); ohnmächtige Crew zählt nicht für die Crew-Punkte (siehe `30-schwierigkeit-wertung.md`).
- Der Flugcomputer plant Burns mit der Grenze des empfindlichsten Crewmitglieds (`gLimitOf`); Orbit-Level starten mit Schubbegrenzer 50 % (Brontes 75 %).

Designabsicht: Die g-Last ist der Gegenspieler des Treibstoffsparens. Mehr Crew (Ines!) = niedrigere Grenze = früherer, teurerer Burn.

## Darstellung `[implementiert]`

- Low-Poly-Helmporträts im HUD mit Zuständen: schwerelos, konzentriert, angestrengt (blass, Schweiß), ohnmächtig, Panik bei zu schnellem Boden, Jubel oder benommen nach der Landung.
- Sprechblasen bei Ereignissen (über g, kurz vor Ohnmacht, Ohnmacht, Aufwachen …), je Crewmitglied eigene Zeilen.
- Grau-Vignette zeigt Kiras Belastung.
- Das HUD nennt bei der g-Warnung die Ursache (Schub, Luft, Schirm).

## Fracht statt Crew `[implementiert]`

Auf Frachtflügen fliegt ein unbemannter Kern; es gibt keine Crew und damit keine Ohnmacht. Stattdessen:

- Jede Fracht hat eine g-Grenze (länger als 0,3 s darüber: **beschädigt**) und eine Aufsetzgrenze (Sinkrate).
- Der Computer plant mit 87 % der Grenze (`CARGO_MARGIN`); leichte Fracht startet mit niedrigerem Schubbegrenzer.
- HUD: Frachtkarte statt Gesichter, Warnungen „G-LAST: FRACHT IN GEFAHR“, „FRACHT BESCHÄDIGT“.
- Die Crew-Missionen (Crew-Habitat, Crew-Wechsel) fliegen die Habitat-Kapsel mit vier Personen.

## Überleben `[implementiert]`

Ob die Crew einen Crash überlebt, entscheidet die Crash-Stufe (`10-flugmodell-landung.md`). Folge heute: nur Punkte (überlebt + Bruchlandung = Restpunkte im freien Spiel). In der Karriere hat ein Crew-Verlust **keine** Folge außer dem verlorenen Geld der Mission.

## Lücken (Ist-Zustand)

- Die Crew ist bei jedem Flug dieselbe, unverändert, unverwundbar zwischen den Flügen. `[idee]` für einen Kader: `ideen/01-crew-kader.md`.
- Rollen (Ingenieur, Wissenschaftlerin, Ärztin) sind reine Beschriftung.
- In Basis-Missionen sieht der Spieler die Crew fast nie (7 von 8 Modulen sind Fracht) – der charmanteste Teil des Spiels fehlt im Karrieremodus weitgehend.
- Bei Rettungsmissionen wird „eine Crew“ gerettet, aber es sind dieselben Gesichter Kira/Bo/Ines/Juno. `[unklar]` ob beabsichtigt.
