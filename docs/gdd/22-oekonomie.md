# Ökonomie

> **Zweck:** Geldkreislauf der Basis-Karriere: Preise, Kosten, Auszahlung, Kredit. Design-Sicht, Zahlen vollständig in `balancing.md`.
> **Status:** `[prototyp]` (im Projekt so benannt) · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `20-builder-bauteile.md`, `23-basis-forschung-karriere.md`, `24-rettung.md`, `balancing.md`

## Geltungsbereich `[prototyp]`

Geld (Credits, Cr) gibt es **nur in den Modi Basis und Rettung mit Schalter „Karriere“**. Anflug und Orbit kennen kein Geld. Ein Konto für alle Planeten.

## Zwei Währungen

| Währung | Quelle | Verwendung |
|---|---|---|
| Credits (💰) | Prämien, Bergung, Resttreibstoff, Basis-Einnahmen, Rettungsprämien | Lander-Teile und Treibstoff je Mission |
| Forschungspunkte (🔬) | gelieferte Fracht, Rettungen | Bauteile dauerhaft freischalten (siehe `23-…`) |

## Geldfluss einer Mission `[prototyp]`

```
Start:    Konto −= Teilepreise + Treibstoff (kg × Preis)          (flightCost)
Landung:  Konto += Prämie (× Ring × Planet; beschädigt 40 %)
                 + Präzision (≤ 3 m: 5k, ≤ 12 m: 2k)
                 + Resttreibstoff × Preis            (nur gelandet)
                 + Bergung Lander: 40 % Teilewert (Güte „Fahrwerk beschädigt“: 25 %; Crash: 0)
                 + Basis-Einnahmen (Forschungsstation 3k, Rover 2k je Mission)
          davon die Hälfte zur Tilgung, falls Kredit offen           (payout)
```

Eckwerte:

- Startgeld `START_MONEY` 40k. Standard-Lander mit Fracht und Treibstoff ≈ 20k.
- Treibstoff 10 Cr/kg; Depot −15 %, Raffinerie −30 % (multiplikativ).
- Prämien 14k (Funkbake) bis 30k (Crew-Habitat); Planetenfaktor Luna ×1, Mars ×1,3, Terra ×1,6, Brontes ×2; Nah-Ring ×1,2.
- Bilanz auf Luna, gerechnet, nicht erflogen (Standard-Lander 20,8k, sanfte Landung, ca. 150 kg Resttreibstoff, Nah-Ring, ohne Präzisionsbonus):
  - Funkbake ca. +1,5k (mit ≤ 3 m Präzision ca. +6,5k), Solarfarm ca. +6,5k, Depot ca. +9k.
  - Rover ca. +13k, Rückkehrrakete ca. +21k.
  - Ein Crash kostet ~20k.

## Notkredit `[prototyp]`

- Erscheint, wenn selbst der billigste flugfähige Lander für die Fracht zu teuer ist: +30k (`LOAN`). (Knopf derzeit ohne Funktion, siehe T-0015.)
- Tilgung: die Hälfte jeder späteren Auszahlung. Kein Zins, keine Obergrenze, **kein Game Over**. `[unklar]` ob mehrfach nacheinander gewollt – der Code erlaubt es.

## Designabsicht

- Geld macht den **Builder zur Entscheidung**: nicht „der beste Lander“, sondern „der billigste, der es sicher schafft“.
- Bergung belohnt sanfte Landungen doppelt (Fracht heil + mehr Rückgeld).
- Resttreibstoff-Erstattung belohnt den Suicide Burn auch in Geld.
- Ein Crash soll wehtun (ca. zwei Missionsgewinne), aber die Karriere nicht beenden.

## Bekannte Schwächen des Kreislaufs

1. **Kein Geldabfluss außer Flügen.** Es gibt nichts Dauerhaftes zu kaufen: Teile werden mit 🔬 freigeschaltet, nicht mit Geld. Sobald das Konto ein, zwei Crashs verkraftet, verliert Geld seine Spannung. `[idee]` `ideen/05-hangar-wiederverwendung.md`, `ideen/04-module-mit-flugnutzen.md`.
2. **Rettung ist risikoloses Geld.** Rettungsmissionen kosten nichts (Lander gestellt), zahlen aber 15k × Schwierigkeit × Planet – mehr als der Nettogewinn der frühen Basis-Missionen – und sind in der Karriere nicht an den Planetenfortschritt gebunden. 🎲 würfelt kostenlos neu. Siehe `24-rettung.md`, `analyse.md`.
3. **Zwei Bonus-Systeme für dieselben Module.** Forschungsstation und Rover zeigen „+20 % / +10 % Punkte“, aber im Basis-Modus zählen Punkte nicht; wirksam sind die Einnahmen 3k/2k. Die Punkte-Boni sind in der Karriere totes Design. `[Altlast]`
4. **Lander ist Verbrauchsmaterial.** 60 % des Teilewerts sind bei jeder Mission weg, egal wie gut geflogen wurde; das fühlt sich wie eine Steuer an, nicht wie eine Entscheidung.
5. **Der Gewinn wird vor dem Start nicht mehr gezeigt** (die Gewinnschätzung wurde nach dem UI-Review entfernt). Der Spieler sieht Kosten und Prämie getrennt und muss selbst rechnen. `[unklar]` ob das Absicht bleibt.
6. **Schwierigkeitseinstellungen und Geld:** Wind, Hinweise, Lageregler ändern in der Karriere nur die (nicht angezeigten) Punkte; „Treibstoff knapp“ macht den Flug sogar billiger. Einstellungen sind in der Karriere ohne Gegenwert. `[unklar]`

## Leitplanken für künftiges Balancing `[idee]`

- Eine sauber geflogene Mission mit passendem Lander soll 30–50 % ihres Einsatzes als Gewinn bringen.
- Zwei Crashs in Folge sollen ohne Kredit überstehbar sein, drei nicht.
- Jede neue Geldquelle braucht einen Einsatz oder ein Risiko (keine Gratis-Prämien).
- Jede neue Geldsenke muss sichtbar bleiben (in der Basis stehen, am Lander hängen).
