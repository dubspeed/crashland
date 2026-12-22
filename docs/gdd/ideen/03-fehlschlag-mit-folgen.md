# Idee 03: Fehlschlag mit Folgen statt Totalverlust

> **Zweck:** Daneben gelandete Fracht, beschädigte Module und Bruchlandungen erzeugen Folgeaufgaben statt stillen Verlusts.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../21-missionen-fracht.md`, `../23-basis-forschung-karriere.md`, `../22-oekonomie.md`, `02-rettung-in-karriere.md`, `04-module-mit-flugnutzen.md`

## Problem

- **`far`:** Wer sauber landet, aber mehr als 60 m neben dem Ziel, verliert Fracht und Prämie kommentarlos. Die geglückte Landung zählt nichts.
- **Beschädigte Module** bleiben für immer beschädigt und bonuslos. Es gibt keinen Weg, das zu beheben.
- **Der Rover** ist ein Fahrzeug, das nie fährt; **Ersatzteile** sind ein Vertrag ohne Zweck.
- Fehlschläge sind damit reine Strafe; sie erzeugen kein Spiel.

## Vorschlag

1. **Fracht bleibt liegen.** Bei `far` wird die Fracht mit Position gespeichert („liegt 240 m nordöstlich“), sichtbar als Objekt in der Landschaft und als Eintrag auf der Basis-Karte.
2. **Bergung durch den Rover:** Hat die Basis einen intakten Rover, holt er liegende Fracht im Umkreis von **400 m** nach der nächsten abgeschlossenen Mission automatisch ein; das Modul wird gebaut, die Prämie zu 60 % gezahlt. Ohne Rover: Reichweite 0.
3. **Neuanlieferung ohne Rover:** Ohne Rover kann dieselbe Fracht zum halben Frachtpreis (nur Lander und Treibstoff neu, keine neue Mechanik) erneut geliefert werden; die liegende Fracht verfällt dann.
4. **Reparatur über Ersatzteile:** Eine Lieferung „Ersatzteile“ neben ein beschädigtes Modul (≤ 25 m, wie Verträge) repariert es; der Bonus gilt ab dann. Ersatzteile sind damit schon **vor** Basis 8/8 als Auftrag verfügbar, sobald etwas beschädigt ist.
5. **Wrack bleibt als Hindernis:** Nach einem Crash im Basisbereich (≤ 60 m) bleibt ein Wrack (Radius 3 m) liegen, bis der Rover es räumt (eine Mission) oder ein Ersatzteile-Flug es „verwertet“ (+2k).
6. **Teilerfolg sichtbar machen:** Ergebnisbildschirm bei `far`: „Gelandet – Fracht liegt 240 m entfernt. Rover holt sie nach der nächsten Mission.“ bzw. „Kein Rover: Bergungsauftrag verfügbar.“

## Betroffene Systeme

Missionen (Ergebnisarten), Basis (liegende Fracht, Wracks, Reparaturzustand), Ökonomie (Teilprämie), Verträge (Ersatzteile mit Ziel), Darstellung der Basis, Spielstand.

## Spieler-Nutzen

Weniger Frust beim häufigsten Anfängerfehler (zu weit weg). Rover und Ersatzteile bekommen eine verständliche Funktion. Die Basis erzählt ihre Geschichte (hier lag mal die Raffinerie, dort das Wrack).

## Aufwand

**S–M.** Punkte 1, 4, 6 sind klein (Spielstandsfeld + Regel + Text). Punkt 2 mittel (Regel + Darstellung). Punkt 5 klein, aber berührt Hindernislogik.

## Risiken

- Zu milde: Wenn `far` kaum noch kostet, verliert Präzision an Wert -> Teilprämie 60 % und Verzögerung um eine Mission beibehalten.
- Hindernisse durch Wracks können eine Basis blockieren -> Wracks nie auf freien Bauplätzen ablegen bzw. Rover räumt Bauplätze zuerst.
- Liegende Fracht außerhalb der flachen Zone kann optisch im Hang stecken.

## Offene Fragen

- Rover-Reichweite 400 m oder gestaffelt nach Planet?
- Soll liegende Fracht verfallen (Staub, Hitze auf Brontes)?
- Dürfen Fremdlander aus Rettungen als Wracks/Module an der Basis bleiben?

## Umsetzungsschritte

1. **Spielstand:** Basis bekommt eine Liste „liegende Fracht“ (Typ, Position, beschädigt); bei `far` eintragen statt verwerfen. Migration: leere Liste. Abnahme: reine Funktion + Test.
2. **Anzeige:** Basis-Karte im Menü nennt liegende Fracht; Ergebnistext für `far`.
3. **Rover-Bergung:** Regel als reine Funktion (Basis vor/nach Mission); Prämie 60 %; 🔬 halb. Test: mit/ohne Rover, innerhalb/außerhalb 400 m.
4. **Reparatur:** Ersatzteile-Auftrag erscheint bei beschädigtem Modul; Erfolg setzt `damaged` zurück.
5. **Darstellung im Flug:** liegende Fracht als Modell + Radar-Punkt (kein Hindernis außerhalb 60 m nötig).
6. **Wracks:** Hindernis mit Radius, Räumung durch Rover.
