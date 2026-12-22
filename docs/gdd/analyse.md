# Analyse des Ist-Zustands

> **Zweck:** Ehrliche Einschätzung aus Game-Design-Sicht: Stärken, Schwächen, Brüche zwischen den Teilen, Prototyp-Stellen, fehlende Ziele und Rückmeldungen.
> **Status:** Erstanalyse aus Code, README und Entwicklungsgeschichte – **nicht aus Spieltests** · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `01-core-loop.md`, `ideen/README.md`, `offene-fragen.md`

## Kurzfassung

Crashland hat einen **hervorragenden Flugkern** und einen **überraschend tiefen Builder**. Darum herum sind in kurzer Folge vier Schichten gewachsen (Orbit, Basis, Karriere/Forschung, Rettung), jede für sich durchdacht und getestet, aber **nebeneinander statt ineinander**. Das Spiel ist heute eine Sammlung von vier Modi mit einem Menü davor. Der größte Hebel ist nicht neuer Inhalt, sondern Verknüpfung: Jeder Flug sollte etwas Dauerhaftes verändern, und jedes System sollte einem anderen etwas geben.

## Stärken

1. **Die Kernentscheidung trägt.** Suicide Burn gegen g-Last gegen Treibstoff ist in Sekunden verständlich und nach Stunden noch interessant. Die Wertung belohnt genau das (Treibstoff bis 1000 Punkte).
2. **Konsequente Physik mit lesbaren Folgen.** Bauteile fallen einzeln aus und jeder Ausfall verändert den Flug anders. Crashs sind gestuft; der Ergebnisbildschirm nennt die Ursache mit Zahl und Grenze.
3. **Instrumente statt Magie.** Aufsetzkreuz, Navball, Bodenspur, Treffplan-Chips machen Orbitmechanik spielbar, ohne sie zu fälschen. Die dreistufige Hilfe (Anweisung / Instrument / Dosierung) ist ein tragfähiges Schwierigkeitsmodell.
4. **Der Builder stellt echte Fragen.** Acht Slots, klare Zielkonflikte, Warnungen als getestetes Versprechen. „Vom Frachtstück aus leer bauen“ ist die beste Designidee der jüngeren Entwicklung.
5. **Fracht als Charaktere.** Forschungsstation (3 g, 3 m/s) und Rückkehrrakete (5,5 m hoch) erzwingen ohne neue Regeln völlig andere Flüge.
6. **Determinismus und Testpilot.** Jede angebotene Kombination wird automatisch geflogen. Für Balancing durch kleine AIs ist das ein enormer Vorteil: Zahlen lassen sich ändern und sofort prüfen.
7. **Crew mit Charme.** Vier Gesichter mit Zuständen und Sprüchen geben dem technischen Spiel Wärme.
8. **Mobil ernst genommen.** Zwei-Daumen-Steuerung, mehrere Layouts, mehrere Entrümpelungsrunden.

## Schwächen

### 1. Kein roter Faden, kein Ziel
- Vier gleichrangige Modi im Menü, keiner als Einstieg markiert. Alles Freie ist sofort offen.
- Die Karriere endet nicht; nach vier Basen bleibt eine Endlosschleife aus vier Vertragstypen.
- Sterne schalten nichts frei und werden nirgends summiert.

### 2. Einstieg ohne Führung
- Kein Tutorial. Der erste Flug beginnt mit einem Builder-Briefing und fünf Parameterzeilen.
- Neue Spieler starten laut Code mit dem Lageregler **„Realistisch“** (Prograd/Retrograd-Auswahl, keine Anweisungen im HUD), obwohl „Einfach“ als Standard beschrieben ist. Für ein Spiel dieser Tiefe ist das vermutlich der härteste mögliche Einstieg. Ob Absicht: `offene-fragen.md`.
- Das HUD kennt über ein Dutzend Schalter und sechs bis elf Lagemodi.

### 3. Die Ökonomie hat keinen Zug
- Geld kauft nur Verbrauch (Lander je Mission). Nichts Dauerhaftes kostet Geld; Forschung läuft über eine zweite Währung.
- 60 % des Landers sind nach jeder Mission weg, unabhängig vom Können.
- Rettungen sind Gratisgeld (siehe Brüche). Der Notkredit ist unbegrenzt und zinslos: Scheitern ist nicht möglich, also ist auch Haushalten nicht nötig.
- Der erwartete Gewinn wird vor dem Start nicht mehr gezeigt.

### 4. Die Basis ist ein Fortschrittsbalken mit Hindernissen
- Module wirken als Prozent-Boni. Keines verändert, wie man fliegt, keines „tut“ sichtbar etwas.
- Viermal derselbe Baum mit denselben acht Modulen.
- Beschädigte Module bleiben für immer beschädigt; `far`-Landungen lassen die Fracht verschwinden.

### 5. Wiederholung ab dem zweiten Planeten
- 32 Pflichtlieferungen gleicher Struktur. Mars, Terra, Brontes unterscheiden sich im Flug stark, im Auftrag gar nicht.
- Nur ein Ziel pro Planet; die aufwendig gestaltete Oberfläche (Canyons, Vulkan, Rift) ist Kulisse.

### 6. Highscore zersplittert
- Bestwerte je Einstellungskombination **und** je Build: praktisch jede Variante hat ihre eigene, leere Bestenliste. Die Multiplikatoren, die Vergleichbarkeit schaffen sollen, laufen ins Leere.

### 7. Kein Ton `[unklar ob bewusst]`
- Im Code-Stand ist kein Audio erkennbar. Für ein Spiel, dessen Herz ein Triebwerk ist, fehlt die wichtigste Rückmeldung neben dem Bild.

## Brüche zwischen den Teilen

| Zwischen | Bruch |
|---|---|
| Freie Modi ↔ Karriere | Keinerlei Austausch. Zehn Stunden Anflug geben der Karriere nichts und umgekehrt. Forschungssperren gelten im freien Builder nicht. |
| Rettung ↔ Ökonomie | Kein Einsatz, kein Risiko, hohe Prämie (15k–72k gegen ca. +1,5k bis +9k netto bei den ersten Luna-Lieferungen, siehe `22-oekonomie.md`), 🎲 gratis. |
| Rettung ↔ Karriere-Gating | Alle Planeten sofort; man kann Brontes-Rettungen fliegen (und kassieren), bevor die Luna-Bake steht. |
| Rettung ↔ Basis | Die Basis ist nur Zielkoordinate und Hindernis; gerettete Crew, Fremdlander und Module verschwinden. |
| Basis-Boni ↔ Wertung | Forschungsstation/Rover zeigen „+20 % / +10 % Punkte“, die Karriere zählt aber Geld. Zwei parallele Bonus-Systeme (`baseBonus` und `baseEconomy`). |
| Schwierigkeit ↔ Karriere | Wind, Hinweise, Lageregler-Stufe ändern in der Karriere nur unsichtbare Punkte. „Treibstoff knapp“ ist dort schlicht billiger. |
| Crew ↔ alles Dauerhafte | Die Crew existiert nur im Flug. Karriere-Missionen sind zu 7/8 unbemannt – der sympathischste Teil des Spiels fehlt im längsten Modus. |
| Orbit-Manöver ↔ Missionen | Aerobraking, Station, Rendezvous, Andocken gibt es nur als Zufallstreffer im Rettungsmodus (Andocken: nur Luna, ein Szenario). Lieferungen brauchen sie nie. |
| Builder ↔ Rettung | Fremdlander sind die interessantesten Builds des Spiels, aber man kann sie weder behalten noch nachbauen. |
| Anflug-Pads ↔ Rest | Risiko-Pads (Felsfeld ×1,3, Felsnadel ×1,6) sind eine starke Idee, die es nur im Anflug gibt. Basis-Missionen kennen nur Nah/Weit. |

## Was sich wie ein Prototyp anfühlt

- **Ökonomie:** Preise wirken gesetzt, nicht gespielt (Effizient teurer als Standard; nur das Triebwerk hat Preisspreizung). Kein Geldabfluss, kein Scheitern.
- **Forschung:** Zwölf Knoten, die nur Sperren lösen. Keine Entscheidung zwischen Wegen, nur Reihenfolge.
- **Versorgungsverträge:** vier Frachten, zufälliger Abwurfpunkt, sonst nichts.
- **Rettung in der Karriere:** eine Prämienformel an einen eigenständigen Modus geschraubt.
- **Rendezvous/Andocken:** technisch beeindruckend, spielerisch ein Einzelfall mit vielen Ausschlüssen (nur Luna, Sperrliste).
- **Crew-Rollen:** Ingenieur, Wissenschaftlerin, Ärztin ohne Funktion.
- **Notrufe:** immer genau einer pro Planet, ewig wartend.

## Wo Ziel oder Feedback fehlt

| Moment | Was fehlt |
|---|---|
| Erster Start | „Fang hier an“, eine geführte Landung |
| Nach einer Landung im Anflug | ein Grund über den Bestwert hinaus (Lizenz, Serie, Aufgabe) |
| Vor dem Missionsstart | erwarteter Gewinn/Verlust, Risiko-Einschätzung |
| Nach `far` | was mit der Fracht passiert; eine zweite Chance |
| Modul gebaut | sichtbare Veränderung jenseits eines Chips |
| Basis 8/8 | ein Abschlussmoment, eine neue Fähigkeit |
| Alle Basen fertig | Ende, Wertung, Neustart-Anreiz |
| Crew ohnmächtig / Crew verloren | Folge über den Flug hinaus |
| Rettung geschafft | wen man gerettet hat, wo er/sie jetzt ist |
| Jederzeit | Ton; Flugstatistik („42 Landungen, 7 Crashs“) |

## Altlasten und Widersprüche (für die technische Doku)

Gesammelt in der Rückmeldung an den technischen Direktor; die designrelevanten:

- Standard-Lageregler: Dokumentiert „Einfach“, neue Spieler bekommen „Realistisch“.
- Bergung: Beschreibung sagt „harte Landung 25 %“, der Code gibt 25 % erst bei Güte „Fahrwerk beschädigt“; „Hart“ erhält 40 %.
- Energie: Die Projektbeschreibung nennt an mehreren Stellen ältere Grundlasten (33 bzw. 15 %/min, später 0,3 / 0,15 %/s); gültig sind 0,2 / 0,12 %/s.
- Modul-Boni „+Punkte“ ohne Wirkung in der Karriere.
- Modus „Senkrecht“ und Kameras „Schräg“/„Oben“ noch vorhanden, nicht mehr erreichbar.
- Der freie Modus „Orbit“ ist seit der Basis funktional eine Teilmenge von „Basis (Sandbox)“.

## Einschätzung der Entwicklungsrichtung

Die Geschichte zeigt eine klare Bewegung: **vom Arcade-Lander zur Raumfahrt-Karriere** (Anflug -> Orbit -> Builder -> Fracht/Basis -> Geld -> Planetenfolge -> Rettung -> Bahnmechanik -> Missions-Builder -> Forschung). Die letzten Schritte waren überwiegend UI-Verdichtung des Builders. Der nächste sinnvolle Schritt ist kein weiteres System, sondern ein **Zusammenführen** – siehe `ideen/README.md`.
