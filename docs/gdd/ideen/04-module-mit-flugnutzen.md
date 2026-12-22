# Idee 04: Module mit Flugnutzen

> **Zweck:** Jedes Basis-Modul verändert spürbar, wie spätere Flüge zu dieser Basis ablaufen – nicht nur Prozentwerte.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../23-basis-forschung-karriere.md`, `../10-flugmodell-landung.md`, `../12-energie-hitze-fallschirm.md`, `../22-oekonomie.md`

## Problem

Module sind Chips mit Prozenten. Zwei davon („+20 % / +10 % Punkte“) wirken in der Karriere gar nicht. Funkbake, Rückkehrrakete und Crew-Habitat haben keinen Effekt außer Freischaltung. Die Basis wächst, aber das Fliegen zu ihr fühlt sich beim achten Mal an wie beim ersten – nur enger.

## Vorschlag

Jedes Modul bekommt **eine** Wirkung, die man im Flug sieht oder im Briefing entscheidet. Bestehende Zahlen-Boni bleiben, wo sie funktionieren.

| Modul | Heute | Neu (Startwerte) |
|---|---|---|
| Funkbake | nichts | **Leitstrahl:** Aufsetzkreuz und Brenn-Countdown gelten ohne Bake nur als grob (Kreuz mit Streukreis ±40 m `[unklar: technisch als Anzeige-Unschärfe, nicht als Physik]`); mit Bake exakt wie heute. Zusätzlich Lichtsäule und Radar-Marke erst mit Bake. |
| Solarfarm | +50 % Solar im Flug | bleibt; zusätzlich **Flutlicht:** Bauplätze sind nachts beleuchtet -> ermöglicht später Nachtlandungen als Auftragsbedingung (`07`). Setzt ein neues System voraus: Sonnenstand pro Mission (Einstellung, Solarstrom, Beleuchtung); heute landet man immer im Hellen. |
| Treibstoffdepot | +15 % Treibstoff, −15 % Preis | **Wahl im Briefing:** „Volltanken“ (+15 %) oder „Knapp tanken“ (−15 % Masse und Kosten). Mehr Treibstoff ist nicht immer besser. |
| Forschungsstation | +3k, +1 🔬, (+20 % Punkte) | Punkte-Bonus streichen. **Messflug:** Jede Lieferung mit max. g unter 2,0 gibt +1 🔬 (belohnt sanftes Fliegen sichtbar). |
| Rover | +2k, +1 🔬, (+10 % Punkte) | Punkte-Bonus streichen. **Bergung** liegender Fracht und Wracks (`03`); räumt Felsen: flache Zone der Basis wächst von 70 m auf 100 m. |
| Raffinerie | +25 % Treibstoff, −30 % Preis | Preisbonus bleibt. **Resttreibstoff wird zu 150 % vergütet** (die Raffinerie bereitet ihn auf) – stärkt den Suicide Burn als Geldquelle. |
| Rückkehrrakete | Freischaltung | **Rückholung:** Bergungsanteil des Landers 40 % -> 60 % (Teile fliegen mit zurück). Vorstufe zu `05`. |
| Crew-Habitat | Basis fertig | **Bodencrew:** Hindernisradius der Module −25 % (die Crew winkt ein), Präzisionsprämie +50 %; Stationierung von Kadermitgliedern (`01`). |

Zusätzlich: **Anflug-Risiko als Bauplatzwahl.** Neben Nah/Weit ein dritter Bauplatztyp je Basis, passend zum Landeplatz: Kraterrand, Plateaukante, Schluchtboden – schwer, dafür Prämie ×1,5 (überträgt die Idee der Risiko-Pads aus dem Anflug in die Karriere).

## Betroffene Systeme

Basis (Boni-Definition, eine Quelle statt zwei), Flugmodell/HUD (Vorhersage-Unschärfe, flache Zone), Missions-Briefing (Tankwahl, Bauplatz), Ökonomie (Vergütung, Bergung), Forschung.

## Spieler-Nutzen

Die Basis wird im Cockpit spürbar: „Seit die Bake steht, stimmt das Kreuz.“ Jedes Modul ist eine kleine Belohnung mit Aha-Moment. Die Reihenfolge im Tech-Baum wird zur echten Entscheidung (erst Rover oder erst Raffinerie?).

## Aufwand

**S–M.** Meist Regeländerungen an bestehenden Boni. Aufwendiger: Vorhersage-Unschärfe (Anzeige) und dritter Bauplatztyp (Geländebezug). Nicht enthalten: der Sonnenstand pro Mission für das Flutlicht (zusätzlich **M**, siehe `07`).

## Risiken

- **Funkbake-Unschärfe** macht ausgerechnet die erste Mission schwerer. Gegenmittel: Die Bake ist robust (12 g, 12 m/s) und darf überall im Umkreis landen; alternativ Unschärfe nur für den Brenn-Countdown, nicht für das Kreuz. Vor Umsetzung spieltesten.
- Determinismus: Unschärfe darf nur die Anzeige betreffen, nicht den Flugcomputer der Tests – oder sie muss aus dem Seed kommen.
- Flache Zone ändern = Geländeänderung = Referenzflüge der Basis verschieben sich.
- Zu viele Sonderregeln: je Modul genau eine, im Modul-Etikett in einem Satz erklärbar.

## Offene Fragen

- Gelten Modul-Wirkungen auch für Rettungen auf dem Planeten? Empfehlung: ja für Bake und Bodencrew.
- Soll die Reihenfolge des Tech-Baums je Planet variieren (Mars: Solarfarm schwächer, Depot wichtiger)?
- Dritter Bauplatztyp jetzt oder mit dem Auftragsbrett?

## Umsetzungsschritte

1. **Eine Bonus-Quelle:** `baseBonus` und `baseEconomy` fachlich zusammenführen; „+Punkte“ aus Etiketten und Chips entfernen. Abnahme: bestehende Ökonomie-Tests grün, Etiketten stimmen.
2. **Raffinerie:** Resttreibstoff-Vergütung ×1,5; Bilanztest.
3. **Rückkehrrakete:** Bergungsanteil 60 %.
4. **Depot:** Tankwahl im Briefing (zwei Stufen), als Rundeneinstellung für Replays.
5. **Forschungsstation:** Messflug-Regel (+1 🔬 unter 2,0 g max.); Anzeige im Ergebnis.
6. **Crew-Habitat:** Hindernisradius und Präzisionsprämie.
7. **Funkbake-Leitstrahl:** zuerst nur Lichtsäule/Radar-Marke an die Bake binden; Unschärfe erst nach Spieltest.
8. **Rover-Zone:** flache Zone 100 m (Physikänderung; eigene Aufgabe mit Referenzflug-Update).
9. **Risiko-Bauplatz** je Landeplatz.
