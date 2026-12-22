# Ideen für die Weiterentwicklung

> **Zweck:** Priorisierte Übersicht aller Vorschläge, Empfehlung für die nächsten Schritte, Vorlage für neue Ideen.
> **Status:** Vorschlag des Game Designers, vom Projektinhaber zu entscheiden · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../analyse.md`, `../offene-fragen.md`, `../32-progression.md`

Alles in diesem Ordner ist `[idee]`. Nichts davon existiert im Spiel.

## Leitgedanke

**Verknüpfen vor Erweitern.** Das Spiel hat genug Systeme; ihnen fehlt der Austausch. Jede Idee hier beantwortet: *Welches bestehende System gibt welchem anderen etwas?*

```
            Pilotenschule (09)
                  │ Lizenz, Startgeld
                  ▼
 Builder ◄──► Ökonomie ◄──► Basis ◄──► Auftragsbrett (07)
    ▲  Hangar (05)  ▲  Module (04)  ▲  Fehlschlag-Folgen (03)
    │               │               │
    └──── Crew-Kader (01) ◄──► Rettung (02) ◄──► Orbit-Infrastruktur (08)
                        Karriere-Bogen (06) spannt den Rahmen
```

## Übersicht (nach Priorität)

| Prio | Nr. | Idee | Verknüpft | Aufwand | Nutzen |
|---|---|---|---|---|---|
| 1 | 03 | Fehlschlag mit Folgen statt Totalverlust | Mission ↔ Basis ↔ Ökonomie | S–M | nimmt Frust, gibt Rover/Ersatzteilen Sinn |
| 1 | 04 | Module mit Flugnutzen | Basis ↔ Flug ↔ Ökonomie | S–M | Basis wird spürbar; räumt tote Boni ab |
| 1 | 02 | Rettung in die Karriere einbetten | Rettung ↔ Ökonomie ↔ Basis | M | schließt die größte Balancing-Lücke |
| 2 | 09 | Pilotenschule und Lizenzen | Freie Modi ↔ Karriere | M | Einstieg, roter Faden |
| 2 | 07 | Auftragsbrett mit Bedingungen | Missionen ↔ Schwierigkeit ↔ Planeten | M | Abwechslung, Endspiel |
| 2 | 01 | Crew-Kader | Crew ↔ Rettung ↔ Basis ↔ Karriere | M–L | Bindung, Geschichten |
| 3 | 06 | Karriere-Bogen und Finale | alles | S–M | Ziel und Abschluss |
| 3 | 05 | Hangar und Wiederverwendung | Builder ↔ Ökonomie ↔ Basis | M–L | Geld-Senke, Bindung an Lander |
| 4 | 08 | Orbit-Infrastruktur | Andocken ↔ Basis ↔ Ökonomie | L | gibt Rendezvous eine Rolle |

Aufwand: S = wenige kleine Aufgaben in einem System · M = mehrere Systeme, neue Spielstandsfelder · L = neues Teilsystem mit eigener UI.

## Empfehlung: die nächsten drei Schritte

**Schritt 1 – „Aufräumen und schließen“ (03 + 04, je die S-Anteile, plus Sofortmaßnahmen aus 02).**
Kleine, risikoarme Änderungen an bestehenden Regeln: Reparatur beschädigter Module über Ersatzteile, Rover birgt `far`-Fracht, Funkbake verbessert die Vorhersage, tote „+Punkte“-Boni ersetzen, Rettung an Planetenfortschritt binden und 🎲 begrenzen. Ergebnis: Die Karriere ist in sich stimmig, ohne neues System.

**Schritt 2 – „Ein Brett für alles“ (07, zusammen mit dem Rest von 02).**
Module, Verträge und Notrufe erscheinen auf einem gemeinsamen Auftragsbrett je Planet, mit Bedingungen (Wind, Budget, Fremdlander, Zeitfenster; Nacht erst mit einem neuen Sonnenstand-System) und klarer Risiko-Ertrag-Anzeige. Das ersetzt die getrennten Modi Basis und Rettung in der Karriere und macht die Schwierigkeitseinstellungen dort zu Inhalten.

**Schritt 3 – „Ankommen und Bleiben“ (09, dann 01).**
Pilotenschule als geführter Einstieg, der Anflug/Orbit zur Vorstufe der Karriere macht; danach der Crew-Kader, der Rettung und bemannte Flüge dauerhaft bedeutsam macht.

06 (Karriere-Bogen) lässt sich in kleinen Teilen jederzeit dazwischenschieben. 05 und 08 erst, wenn 1–3 stehen.

## Reihenfolge-Abhängigkeiten

- 02 (voll) profitiert von 07; die Sofortmaßnahmen aus 02 sind unabhängig.
- 01 profitiert von 02 (Gerettete werden Kadermitglieder).
- 05 braucht eine Entscheidung zu `offene-fragen.md` C4; 08 baut auf 05 (Auftanken) und setzt E5 voraus.
- 09 braucht die Entscheidung B1 (Standard-Lageregler).

## Vorlage für neue Ideen

```
# Idee NN: Titel
> **Zweck:** ein Satz · **Status:** [idee] · **Zuletzt geändert:** JJJJ-MM-TT
> **Verwandt:** betroffene System-Dateien
## Problem            (was heute fehlt oder stört, mit Verweis auf analyse.md)
## Vorschlag          (Regeln aus Spielersicht, konkrete Zahlen als Startwerte)
## Betroffene Systeme
## Spieler-Nutzen
## Aufwand            (S / M / L mit Begründung)
## Risiken
## Offene Fragen
## Umsetzungsschritte (klein geschnitten: je Schritt ein System, testbar, mit Abnahmekriterium)
```

Regeln für die Umsetzungsschritte: Jeder Schritt muss für sich spielbar und testbar sein, höchstens ein System fachlich ändern, alte Spielstände weiter laden (Migration nennen) und die Referenzflüge nur dann verschieben, wenn er die Physik anfasst.
