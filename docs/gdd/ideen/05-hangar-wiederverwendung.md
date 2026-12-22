# Idee 05: Hangar und Wiederverwendung

> **Zweck:** Lander werden Besitz: einmal gekauft, nach der Landung geborgen, gewartet und wieder geflogen.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../20-builder-bauteile.md`, `../22-oekonomie.md`, `../12-energie-hitze-fallschirm.md`, `../offene-fragen.md` (C4)

## Problem

In der Karriere wird der Lander bei jeder Mission neu gekauft und danach zu 40 % „geborgen“. Das ist eine pauschale Steuer von 60 %, unabhängig vom Können. Es gibt keine Bindung an ein Fahrzeug, und Geld hat keine dauerhafte Senke. Schäden im Flug (verglühte Paneele, geknickte Beine) haben keine Nachwirkung.

## Vorschlag

- **Hangar:** Der Karriere-Spielstand führt bis zu 3 (später 5) Lander mit Namen. Kaufen = Teilepreis einmalig. Der Missions-Builder baut einen Lander aus dem Hangar um; neue Teile kosten, ausgebaute Teile gehen ins **Lager** (wiederverwendbar).
- **Nach dem Flug:**
  - Sanft/Hart gelandet: Lander kehrt in den Hangar zurück (Rückholgebühr 10 % des Teilewerts; mit Rückkehrrakete 5 %).
  - Fahrwerk beschädigt: Beine müssen ersetzt werden (Neupreis der Beine).
  - Verlorene Teile (verglüht): fehlen und müssen nachgekauft werden.
  - Bruchlandung: 50 % der Teile zufällig (aus dem Seed) zerstört; Explosion: Lander weg.
- **Verschleiß (einfach):** Jedes Teil zählt Flüge. Triebwerk nach 6, Schirm nach 3, Hitzeschild nach 2 Flügen „verschlissen“ (Schild: Schutz halbiert; Schirm: Reißgrenze −15 %; Triebwerk: Schub −5 %). Wartung = 30 % Neupreis.
- **Abgeworfener Hitzeschild** ist verbraucht (Entscheidung „abwerfen spart Treibstoff, kostet 4k“).
- **Treibstoff** wird weiterhin je Mission gekauft und Rest erstattet.
- **Geschichte:** Jeder Lander führt ein kleines Logbuch (Flüge, Landegüte, Planeten) – sichtbar im Hangar.

Wirtschaftliche Folge: Gutes Fliegen spart real Geld (kein Pauschalverlust), schlechtes kostet gezielt das, was kaputtging. Geld bekommt Senken (Flotte, Wartung, Lager).

## Betroffene Systeme

Ökonomie (Kostenmodell komplett), Builder (Hangar-Kontext, Lager), Missionen (Rückkehr), Flugmodell nur als Lieferant von Schadensdaten (`s.lost`, `s.dropped`, Landegüte), Spielstand, Ergebnisbildschirm.

## Spieler-Nutzen

„Mein Lander“ statt Wegwerfgerät. Schäden aus dem Flug haben ein Nachspiel. Der Builder wird zur Werkstatt: umbauen statt neu bauen. Sparen auf einen zweiten Lander ist ein Ziel.

## Aufwand

**M–L.** Flugmodell unberührt. Großer Umbau der Ökonomie-Regeln, neue Hangar-UI, Migration der Spielstände, neues Balancing aller Prämien (da 60 % Pauschalverlust entfallen, müssen Prämien sinken oder Kosten steigen).

## Risiken

- **Balancing-Bruch:** Ohne Pauschalverlust explodiert das Einkommen. Prämien müssen etwa halbiert werden; gesamte Bilanz neu testen.
- **Verwaltung:** Hangar + Lager auf dem Handy kann erschlagen. Version 1 ohne Lager (ausgebaute Teile werden zu 50 % verkauft).
- **Verschleiß** kann als Gängelung wirken; nur drei Teiletypen, klar angezeigt, optional abschaltbar.
- Der schöne Ablauf „von der Fracht aus leer bauen“ muss erhalten bleiben (Vorschlag: „Neuer Lander“ bleibt eine Option im Briefing).

## Offene Fragen

- Lander je Planet stationiert oder global verfügbar? (Global ist einfacher; stationiert wäre stimmiger und gäbe Transfers einen Sinn.)
- Verschleiß in Version 1 oder später?
- Wie verhält sich der Hangar zu Fremdlandern aus Rettungen (`02`)? Naheliegend: Geborgene Lander kommen in den Hangar.

## Umsetzungsschritte

1. **Kostenmodell als reine Funktionen** neben dem alten (Schalter im Spielstand): Kauf, Rückholung, Reparatur nach Flugergebnis. Abnahme: Bilanztest über acht Luna-Missionen mit Testpilot.
2. **Ein Lander im Spielstand:** der „aktuelle Lander“ (Build + Zustand); Missions-Briefing startet von ihm; Differenzkosten statt Gesamtkosten.
3. **Ergebnisbildschirm:** Schadensliste und Reparaturkosten statt „Bergung Lander“.
4. **Prämien neu balancieren;** `../balancing.md` aktualisieren.
5. **Hangar mit mehreren Landern**, Namen, Logbuch.
6. **Lager** für ausgebaute Teile.
7. **Verschleiß** und Wartung.
