# Crashland – Game Design Dokument (GDD)

> **Zweck:** Index und Router für das GDD. Hier nachsehen, welche Datei man für eine Aufgabe lesen muss.
> **Status:** lebendes Dokument · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `ideen/README.md` (Weiterentwicklung), `offene-fragen.md` (Entscheidungen des Projektinhabers)

Das GDD beschreibt, **was das Spiel sein soll und was es heute ist** – nicht, wie der Code aufgebaut ist.
Systeme werden über ihre Namen angesprochen (Flugmodell, Builder, Basis …), nicht über Dateipfade.
Konstanten-Namen aus dem Code (z. B. `CHUTE_QMAX`) sind erlaubt und erwünscht.

## Welche Datei wofür?

| Datei | Lies sie, wenn du … |
|---|---|
| `00-vision.md` | … wissen willst, was Crashland ist, für wen, und was es nicht sein soll. |
| `01-core-loop.md` | … verstehen willst, wie Flug, Mission und Karriere ineinandergreifen. |
| `10-flugmodell-landung.md` | … an Schub, Treibstoff, Aufsetzen, Landeplätzen oder Pads arbeitest. |
| `11-crew-g-last.md` | … an Crew, Ohnmacht, g-Grenzen oder Fracht-g-Grenzen arbeitest. |
| `12-energie-hitze-fallschirm.md` | … an Batterie, Solar, Wiedereintritt, Hitzeschild oder Schirm arbeitest. |
| `13-planeten-orbit.md` | … Planetenwerte, Orbit-Level, Aerobraking, Tag/Nacht brauchst. |
| `14-lageregler-manoever.md` | … an Lageregler-Modi, Seite/Ziel, Andocken, Treffplänen arbeitest. |
| `20-builder-bauteile.md` | … an Slots, Bauteilen, Warnungen, Entwürfen arbeitest. |
| `21-missionen-fracht.md` | … an Spielmodi, Basis-Missionen, Fracht, Versorgungsverträgen arbeitest. |
| `22-oekonomie.md` | … an Geld, Preisen, Auszahlung, Kredit arbeitest. |
| `23-basis-forschung-karriere.md` | … an Basis-Modulen, Tech-Baum, Forschung, Planeten-Reihenfolge arbeitest. |
| `24-rettung.md` | … an Rettungsmissionen (Notrufe, Fremdlander, Orbits) arbeitest. |
| `30-schwierigkeit-wertung.md` | … an Punkten, Sternen, Multiplikatoren, Bestwerten arbeitest. |
| `31-steuerung-hud.md` | … an Bedienung, Anzeigen, Hinweisen, Kamera arbeitest (Design-Sicht). |
| `32-progression.md` | … wissen willst, was der Spieler wann freischaltet und was dauerhaft gespeichert wird. |
| `balancing.md` | … eine Zahl suchst: Planeten, Flug, Crew, Luft, Energie, Ökonomie. |
| `balancing-bauteile.md` | … Werte und Preise der Builder-Bauteile brauchst. |
| `glossar.md` | … einen UI-Begriff oder Code-Bezeichner zuordnen musst. |
| `analyse.md` | … die Stärken, Schwächen und Brüche des Ist-Zustands kennen willst. |
| `offene-fragen.md` | … eine Designentscheidung brauchst, die noch niemand getroffen hat. |
| `ideen/README.md` | … planst, was als Nächstes gebaut wird (priorisierte Ideenliste). |

Faustregel für kleine Kontextfenster: `00-vision.md` + **eine** Systemdatei + bei Zahlenarbeit `balancing.md`.

## Statusmarker

Jede Aussage über ein Feature trägt einen Marker:

- `[implementiert]` – im Spiel vorhanden, durch Tests oder Code belegt.
- `[prototyp]` – vorhanden, aber vom Projekt selbst als Prototyp/experimentell bezeichnet oder erkennbar unfertig.
- `[idee]` – nicht vorhanden; Vorschlag. Ausführliche Ideen stehen in `ideen/`.
- `[unklar]` – aus dem Code nicht sicher belegt; vor Verwendung prüfen.

## Iterationsregeln (wie man das GDD ändert)

1. **Eine Änderung = eine Datei, wenn möglich.** Dateien bleiben unter ca. 150 Zeilen; wird eine größer, teilen und hier im Index eintragen.
2. **Kopf pflegen:** Bei jeder inhaltlichen Änderung `Zuletzt geändert` aktualisieren.
3. **Zahlen nur an einer Stelle:** Maßgeblich ist der Code. `balancing.md` spiegelt ihn; Systemdateien nennen Zahlen nur, wo sie zum Verständnis nötig sind. Ändert ein Task eine Konstante, muss er `balancing.md` mitziehen.
4. **Marker ehrlich halten:** Wird eine Idee umgesetzt, wandert sie aus `ideen/` in die Systemdatei und bekommt `[prototyp]` oder `[implementiert]`. Die Ideendatei bekommt den Status „umgesetzt“ und einen Verweis.
5. **Planung vor Umsetzung:** Neue Features beginnen als Datei in `ideen/` (Vorlage: `ideen/README.md`), werden vom Projektinhaber entschieden (`offene-fragen.md`) und erst dann in Aufgaben geschnitten.
6. **Keine Dateipfade des Quellcodes** im GDD. Die technische Doku verknüpft Systemnamen mit Modulen.
7. **Sprache:** Deutsch. Bezeichner, Konstanten und UI-Strings exakt wie im Spiel.
8. **Widerspruch gefunden?** Code gewinnt gegen GDD bei `[implementiert]`; GDD gewinnt bei bewusst entschiedenen Zielen. Widerspruch in `analyse.md` (Abschnitt Altlasten) oder `offene-fragen.md` notieren, nicht stillschweigend glätten.

## Stand dieses GDD

Erste Fassung, erstellt aus einem eingefrorenen Code-Stand (letzter Commit: „Career research: science points buy parts once for every base“).
Das Spiel wurde dafür gelesen, nicht gespielt: Aussagen zum Spielgefühl in `analyse.md` sind aus Regeln, Zahlen und Entwicklungsgeschichte abgeleitet und sollten durch Spieltests bestätigt werden.
