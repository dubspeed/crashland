# Idee 08: Orbit-Infrastruktur

> **Zweck:** Rendezvous und Andocken bekommen eine feste Rolle: ein Orbit-Depot je Planet, das man beliefert und nutzt.
> **Status:** `[idee]`, niedrige Priorität · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../14-lageregler-manoever.md`, `../13-planeten-orbit.md`, `../24-rettung.md`, `05-hangar-wiederverwendung.md`, `../offene-fragen.md` (E5)

## Problem

Treffpläne, Ziel-Modus, RCS-Translation und Andockringe sind das technisch aufwendigste Teilsystem – und kommen in genau einem Rettungsszenario auf einem Planeten vor. Die Station ist reine Kulisse (nicht andockbar). Der Spieler lernt Rendezvous nie gezielt und braucht es nie.

## Vorschlag

- **Orbit-Depot:** Ab fertiger Luna-Basis kann je Planet ein Depot in der Parkbahn stehen (einmaliger Kauf, z. B. 40k – eine echte Geldsenke).
- **Nutzen 1 – Auftanken:** Vor dem Abstieg am Depot andocken und Treibstoff übernehmen (bis +50 %). Ermöglicht schwerste Frachten mit kleineren Landern und macht „Tanks: Klein + Depot“ zu einer Bauentscheidung.
- **Nutzen 2 – Fracht abholen:** Manche Aufträge (`07`) stellen die Fracht am Depot bereit: mit leerem Lander starten, andocken, Fracht übernehmen (Schwerpunkt ändert sich im Flug), landen. Verallgemeinert das heutige „Modul im Orbit“.
- **Nutzen 3 – Zuflucht:** Bei Notrufen „Station evakuieren“ ist das eigene Depot der Startpunkt; Albatros (Tankleck) kann dort nachtanken.
- **Belieferung:** Das Depot füllt sich durch Raffinerie-Module (je Mission +200 kg) oder durch gekauften Treibstoff.
- **Lernweg:** Eine Lektion der Pilotenschule (`09`) übt Andocken an einem ruhenden Ziel 200 m voraus.

Einschränkung wie heute: zunächst nur Luna (keine Luft). Für Mars/Terra/Brontes muss das Depot über der Atmosphäre liegen und der Lander darf beim Warten nicht absinken – heute ungelöst.

## Betroffene Systeme

Orbit-Objekte (Depot als neuer Typ mit Zustand), Lageregler/Andocken (unverändert nutzbar), Ökonomie (Kauf, Treibstoff), Basis (Raffinerie speist Depot), Missions-Briefing (Option „über Depot“), Flugmodell (Treibstoffübernahme, Frachtübernahme = Massenänderung im Flug), Spielstand.

## Spieler-Nutzen

Eine neue Ebene von Planung (Lander klein bauen, im Orbit tanken). Die schönste Mechanik des Spiels wird Routine statt Rarität. Bahnmechanik zahlt sich in Geld aus.

## Aufwand

**L.** Andock-Mechanik existiert, aber: Missionen müssen zwei Phasen kennen, Treibstoff-/Frachtübernahme ist neue Physik-Zustandsänderung (Replays!), das Rendezvous in Atmosphäre ist ein bekanntes offenes Problem, und die Flugdauer steigt deutlich (Warte-Runden).

## Risiken

- **Flugdauer:** Rendezvous dauert Minuten mit Zeitraffer; passt schlecht zu kurzen Sitzungen. Muss immer optional bleiben.
- **Zielgruppe:** Macht das Spiel KSP-ähnlicher – prüfen gegen `../00-vision.md` („kein KSP-Klon“).
- **Testbarkeit:** Jede Depot-Variante muss der Testpilot fliegen; Matrix wächst.
- Investition in ein System, das evtl. wenige Spieler nutzen. Vor dem Bau messen/erfragen, wie das heutige Modul-Szenario ankommt.

## Offene Fragen

- Grundsatz (E5): Rendezvous ausbauen oder als Spezialität belassen?
- Depot nur Luna, bis das Atmosphären-Problem gelöst ist?
- Ist die Station andockbar zu machen (heute `dock: false`)?

## Umsetzungsschritte

1. **Spieltest/Entscheid** zum heutigen Szenario „Modul im Orbit“ (kein Code).
2. **Lektion Andocken** in der Pilotenschule: ruhendes Ziel nah voraus (nutzt nur Bestehendes).
3. **Depot als Orbit-Objekt** auf Luna, andockbar, ohne Funktion; in Basis-Missionen als Option „über Depot“ mit passender Startbahn.
4. **Auftanken:** angedockt Treibstoff übernehmen (neue, aufgezeichnete Aktion); Referenz- und Replay-Tests.
5. **Ökonomie:** Kauf, Füllstand, Raffinerie-Zufluss.
6. **Fracht am Depot** als Auftragsbaustein (`07`).
7. **Atmosphären-Planeten** als eigenes Forschungsthema.
