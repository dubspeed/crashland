# Idee 09: Pilotenschule und Lizenzen

> **Zweck:** Ein geführter Einstieg, der die freien Modi zur Vorstufe der Karriere macht.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../32-progression.md`, `../31-steuerung-hud.md`, `../30-schwierigkeit-wertung.md`, `../offene-fragen.md` (A1, B1, B2, E1)

## Problem

Es gibt kein Tutorial. Der erste Kontakt ist ein Menü mit vier Modi und ein Builder-Briefing. Neue Spieler starten zudem mit dem realistischen Lageregler ohne HUD-Anweisungen. Anflug und Orbit haben keine Verbindung zur Karriere; ihre Bestwerte sind über zahllose Einstellungskombinationen verstreut.

## Vorschlag

### Lektionen (je 1–3 Minuten, fester Seed, fester Lander, überspringbar)

| Nr. | Lektion | Lehrt | Level / Einstellungen |
|---|---|---|---|
| 1 | Bremsen | Schubhebel, BURN!-Anzeige, Landefenster | Luna Anflug, gerade, niedrig, Lageregler hält selbst |
| 2 | Zielen | Kipp-Pad, Aufsetzkreuz, Modus Landen | Luna Anflug, seitlich |
| 3 | Luft | Schirm, Paneele einklappen, Wind | Terra Anflug, Wind leicht |
| 4 | Aus dem Orbit | Bremsen-Modus, Countdown, Karte | Luna Orbit |
| 5 | Seitenburn | Seite, Bodenspur | Luna Orbit mit Bahnversatz |
| 6 | Bauen | Builder: ein Teil tauschen, Warnung lesen | Missions-Briefing mit Funkbake |
| (7) | Andocken | Ziel, RCS | nur mit `08` |

Jede Lektion: ein Satz Ziel, höchstens drei eingeblendete Hinweise zur richtigen Zeit (die vorhandenen HUD-Meldungen, ergänzt um Markierungen der Bedienelemente), nur die nötigen Schalter sichtbar. Fehlschlag = sofort nochmal.

### Lizenzen

- **Lizenz A** (Lektionen 1–2): öffnet die Karriere mit Startgeld 40k.
- **Lizenz B** (3–5): +10k Startgeld, schaltet Terra/Brontes im Simulator frei.
- **Lizenz C** (je Planet 3 Sterne im Simulator bei Standardeinstellungen): kosmetisch (Lackierung) oder +1 🔬 je Planet.
- Lizenzen sind überspringbar („Ich kann das schon“): Karriere sofort offen, ohne Bonus.

### Simulator
Anflug und freier Orbit werden unter „Simulator“ zusammengefasst: freies Fliegen mit allen Einstellungen, Bestwerte **eine Liste je Planet** (Punkte inkl. Multiplikator; Build und Einstellungen als Anmerkung). Aus dem Missions-Briefing der Karriere heraus erreichbar als **„Probeflug“**: dieselbe Mission ohne Kosten und ohne Lohn – verbindet Builder, Karriere und freies Spiel.

### Standard für Neue
Lageregler „Einfach“, Hinweise an. Nach Lizenz B bietet das Spiel einmalig „Realistisch“ an (×1,1).

## Betroffene Systeme

Menü (Einstieg, Simulator), HUD (Hinweis-Markierungen, Schalter ausblenden), Rundeneinstellungen (Lektionen als feste Runden – das Replay-Format kann sie beschreiben), Karriere (Startbedingungen), Bestwerte, Spielstand (Lizenzen).

## Spieler-Nutzen

Erste gelungene Landung in Minuten. Klarer Weg Anflug -> Orbit -> Karriere. Der Probeflug nimmt die Angst vor teuren Missionen und macht den Builder zum Experimentierfeld.

## Aufwand

**M.** Lektionen sind Daten (Planet, Seed, Build, Einstellungen, Hinweistexte, Erfolgsbedingung) plus ein kleines Skriptsystem für „Hinweis bei Bedingung“. Der Testpilot kann jede Lektion als Regressionstest fliegen.

## Risiken

- Tutorials veralten, wenn sich das HUD ändert -> Lektionen nur über vorhandene Meldungen und stabile Bedienelement-Namen definieren; jede Lektion als automatischer Test.
- Erfahrene Spieler wollen nicht geführt werden -> jederzeit überspringbar.
- Probeflug kann die Karriere entwerten (alles vorher üben). Gegenmittel: Probeflug mit anderem Seed (anderer Wind, anderer Bahnversatz).
- Zusammenlegen der Bestwerte verwirft alte Bestenlisten -> Migration: bester Wert je Planet übernehmen.

## Offene Fragen

- Lektionen als eigener Menüpunkt oder als erste „Aufträge“ der Karriere?
- Soll Lizenz C etwas Spielrelevantes geben oder nur Kosmetik?
- Probeflug unbegrenzt oder einmal je Auftrag?

## Umsetzungsschritte

1. **Standard für neue Spieler** auf „Einfach“ (nach Entscheidung B1). Kleinste mögliche Änderung mit großer Wirkung.
2. **Lektion als Datenformat** (feste Runde + Erfolgsbedingung als reine Funktion über den Endzustand); Lektion 1 ohne Hinweis-Skript. Abnahme: Testpilot besteht sie.
3. **Hinweis-Skript:** Liste (Bedingung -> Text + markiertes Bedienelement).
4. **Lektionen 2–5** einzeln.
5. **Lizenzen im Spielstand;** Karriere-Start liest sie.
6. **Lektion 6** (Builder).
7. **Simulator-Menü** und zusammengelegte Bestwerte mit Migration.
8. **Probeflug** aus dem Missions-Briefing.
