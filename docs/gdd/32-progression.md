# Progression

> **Zweck:** Was der Spieler über die Zeit gewinnt: Freischaltungen, dauerhafter Zustand, Lernkurve. Querschnitt über alle Systeme.
> **Status:** Ist-Zustand `[prototyp]`; Zielbild `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `01-core-loop.md`, `23-basis-forschung-karriere.md`, `30-schwierigkeit-wertung.md`, `ideen/README.md`

## Drei Arten von Fortschritt

| Art | Im Spiel heute |
|---|---|
| **Können** (Spieler wird besser) | stark: tiefe Flugmechanik, viele Hilfen zum Abschalten `[implementiert]` |
| **Besitz** (Spielstand wächst) | Basen, Geld, 🔬, erforschte Teile – nur in der Basis-Karriere `[prototyp]` |
| **Zugang** (Neues wird spielbar) | Planeten der Karriere, Missionen des Tech-Baums, Verträge `[prototyp]` |

## Was dauerhaft gespeichert wird `[implementiert]`

| Zustand | Umfang | Wird verändert durch |
|---|---|---|
| Basis je Planet | Module (Typ, Platz, Position, beschädigt), Lieferzähler, Vertrags-Seed | Basis-Missionen, Verträge |
| Karriere-Konto | Geld, Kredit, 🔬, erforschte Knoten | Basis-Missionen, Rettung, Forschung |
| Rettungszähler je Planet | Nummer des aktuellen Notrufs | Rettung, 🎲 |
| Bestwerte | je Planet × Einstellungen × Build | Anflug, Orbit |
| Lander | freier Build, Missions-Lander je Fracht, bis zu 30 Entwürfe | Builder |
| Einstellungen | Wind, Schwierigkeit, Kamera, Modus, Kartenansicht | Menü |

Nicht gespeichert: Crew (Zustand, Erfahrung), einzelne Lander (Verschleiß, Geschichte), Flugstatistik (Anzahl Landungen, Crashs), abgeschlossene Rettungen als Liste.

## Freischaltungen heute

| Was | Wodurch | Status |
|---|---|---|
| Anflug- und Orbit-Level, alle Einstellungen | von Anfang an offen | `[implementiert]` |
| Alle Rettungen auf allen Planeten | von Anfang an offen, auch in der Karriere | `[implementiert]` |
| Basis-Missionen | Tech-Baum der Module | `[prototyp]` |
| Mars / Terra+Brontes (Karriere) | vorherige Basis 8/8 | `[prototyp]` |
| Versorgungsverträge | Basis 8/8 | `[prototyp]` |
| 12 Bauteile | Forschung mit 🔬 (nur Missions-Builder) | `[prototyp]` |

## Der Weg eines Spielers heute (abgeleitet)

1. Öffnet das Spiel -> Startmenü mit vier Modi, vier Planeten, Schwierigkeit. Kein Hinweis, wo man anfängt. Der zuletzt gewählte Modus wird gemerkt; beim ersten Start ist es Anflug.
2. Anflug Luna: Briefing mit Builder und fünf Parameterzeilen vor dem ersten Flug.
3. Erste Landungen, Bestwerte. Ab hier fehlt eine Führung zu „Orbit“ oder „Basis“.
4. Basis Luna: 8 Lieferungen (ca. 1–2 Stunden `[unklar]`, nicht gemessen), dabei ~Hälfte der Forschung.
5. Mars: dieselben 8 Lieferungen, schwerer. Terra/Brontes dito.
6. Danach: Verträge und Rettungen ohne Ende und ohne Ziel.

## Bewertung

- **Können-Kurve:** reich, aber ungeführt. Die Reihenfolge Luna -> Brontes und Anflug -> Orbit -> Basis ist nur implizit.
- **Besitz-Kurve:** existiert nur in einem von vier Modi. Wer Anflug spielt, „besitzt“ nach zehn Stunden nichts außer Bestwerten.
- **Zugang-Kurve:** linear und gleichförmig (viermal dieselbe Basis). Die spannendsten Mechaniken (Aerobraking, Rendezvous) sind nicht Teil der Kurve, sondern Zufallsfunde im Rettungsmodus.
- **Kein Abschluss:** Es gibt keinen Moment „geschafft“.

## Zielbild `[idee]`

Eine Progression, in der jede Phase eine neue Fähigkeit verlangt und ein neues System öffnet:

| Phase | Neue Fähigkeit | Öffnet |
|---|---|---|
| 0 Pilotenschule | Suicide Burn, Zielen | Lizenz -> Karriere, Startgeld (`ideen/09`) |
| 1 Luna-Basis | Orbit, Seitenburn, Fracht | Forschung, erste Notrufe (`ideen/02`) |
| 2 Luna-Betrieb | Rendezvous, Wiederverwendung | Orbit-Depot, Hangar (`ideen/05`, `ideen/08`) |
| 3 Mars | dünne Luft, Nacht, Aerobraking | planetenspezifische Module, Crew-Kader (`ideen/01`) |
| 4 Terra / Brontes | Wiedereintritt, schwere Lander | Finale (`ideen/06`) |
| 5 Endspiel | alles unter Erschwernis | Auftragsbrett mit Bedingungen (`ideen/07`) |

Die freien Modi bleiben als „Simulator“ erhalten, werden aber aus der Karriere heraus erreichbar und geben ihr etwas zurück (Lizenzen, Trainingsbonus).
