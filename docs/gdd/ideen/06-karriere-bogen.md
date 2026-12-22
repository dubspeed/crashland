# Idee 06: Karriere-Bogen und Finale

> **Zweck:** Die Karriere bekommt Anfang, Meilensteine, ein Ende und eine Abschlusswertung.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../32-progression.md`, `../23-basis-forschung-karriere.md`, `../30-schwierigkeit-wertung.md`, `../offene-fragen.md` (A2–A4)

## Problem

Die Karriere hat kein Ziel außer „alle Punkte füllen“ und kein Ende. Abgeschlossene Basen werden nicht gefeiert. Sterne zählen nichts. Rückkehrrakete und Crew-Habitat deuten eine Geschichte an, die nie stattfindet. Viermal derselbe Baum macht die zweite Hälfte zur Pflicht.

## Vorschlag

### Rahmen in einem Satz
„Du leitest eine kleine Landeagentur. Vier Welten, vier Basen – und am Ende fliegt die erste Crew von Brontes nach Hause.“

### Meilensteine (sichtbar als Leiste im Menü)

| Meilenstein | Auslöser | Belohnung / Moment |
|---|---|---|
| Erste Landung | Pilotenschule (`09`) | Lizenz, Startgeld |
| Funkbake Luna | erste Lieferung | Notrufe erreichbar (`02`) |
| Luna bemannt | Basis 8/8 | kurzer Überflug der fertigen Basis mit Namen; Mars offen; Auftragsbrett Luna (`07`) |
| Mars bemannt | Basis 8/8 | Terra/Brontes offen |
| Dritte Basis | Terra oder Brontes | letzte Forschungsstufe verfügbar |
| **Finale** | vierte Basis | Abschlussmission (siehe unten) |

### Planeten unterscheiden statt wiederholen
Jede Basis hat 6 Kernmodule (Bake, Solarfarm, Depot, Forschungsstation, Rückkehrrakete, Habitat) und **2 planetenspezifische**:

- Luna: Rover, Raffinerie (wie heute).
- Mars: Staubschutzhalle (Solar ohne Abzug), Eisbohrer (Treibstoff fast gratis).
- Terra: Wetterstation (Wind wird im Briefing vorhergesagt und wählbar), Landebahn-Leuchtfeuer.
- Brontes: Hitzeschildwerk (Schilde halber Preis), Druckhabitat (schwerste Fracht des Spiels).

Es bleibt bei 32 Pflichtlieferungen, aber keine Basis wiederholt sich. Wer kürzen will, macht die planetenspezifischen Module freiwillig (`../offene-fragen.md` A3).

### Finale
Eine mehrteilige Abschlussmission auf dem letzten Planeten: (1) Treibstoff liefern, (2) Crew per Crew-Wechsel bringen, (3) **Start der Rückkehrrakete als Zwischensequenz** (kein Flugmodus; die Kamera zeigt den Start, Kader-Namen im Abspann).

### Abschlusswertung
Eine Karriere-Karte zum Teilen: Missionen, Crashs, Gesamtsterne, verbrauchter Treibstoff, Geld, gerettete Crews, „bester Flug“. Daraus ein Rang (z. B. Bronze/Silber/Gold nach Sternen je Mission). Danach: **Endlosmodus** (Auftragsbrett) oder **Neue Karriere+** mit Erschwernis (Startgeld halb, Wind mindestens Mittel).

### Sterne bekommen Gewicht
Jede Karriere-Mission speichert ihre Sterne. Summe = Agentur-Ruf; Schwellen geben kleine Vorteile (zweiter Entwurfsplatz im Briefing, +5 % Prämie, ein Gratis-Neuwurf des Auftragsbretts).

## Betroffene Systeme

Karriere/Planetenfolge, Basis (Modulliste je Planet), Forschung, Wertung (Sterne in der Karriere), Menü, Spielstand (Statistik), Fracht (neue Module = neue Frachtwerte und Modelle).

## Spieler-Nutzen

Ein Ziel, auf das man hinarbeitet; Momente zum Feiern; ein Grund, sauber zu fliegen; ein Ende, das man erreichen und wiederholen kann.

## Aufwand

**S–M** ohne neue Module (Meilensteine, Statistik, Sterne, Abschlusskarte, Finale als Sequenz). **+M** für planetenspezifische Module (Daten, Modelle, Balancing).

## Risiken

- Neue Module brauchen Assets (Blender) – eigener Arbeitsstrang.
- Ein „Ende“ darf den Spielstand nicht entwerten: Endlosmodus muss direkt anschließen.
- Erzählerischer Ton darf nicht kippen: Einzeiler, kein Pathos.

## Offene Fragen

- Reihenfolge Terra/Brontes frei lassen (heute) oder Brontes als festes Finale?
- Statistik rückwirkend für bestehende Spielstände? (Nein möglich: ab jetzt zählen.)
- Rang nach Sternen oder nach Geld?

## Umsetzungsschritte

1. **Statistik im Spielstand:** Missionen, Crashs, Sterne je Mission, Treibstoff; ab Einführung zählen. Abnahme: reine Funktionen + Test.
2. **Sterne in der Karriere anzeigen** (Ergebnis) und summieren (Menü).
3. **Meilenstein-Leiste** im Menü aus bestehendem Zustand ableiten.
4. **Basis-fertig-Moment:** Überflug + Text bei 8/8.
5. **Abschlusskarte** nach der vierten Basis; Endlosmodus-Hinweis.
6. **Finale** als Auftragskette + Startsequenz.
7. **Planetenspezifische Module** je Planet einzeln (Daten -> Balancing-Test -> Modell -> Etikett).
8. **Karriere+**.
