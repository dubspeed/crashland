# Offene Fragen an den Projektinhaber

> **Zweck:** Designentscheidungen, die ein Mensch treffen muss, bevor Planungs-AIs daraus Aufgaben schneiden.
> **Status:** offen · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `00-vision.md`, `analyse.md`, `ideen/README.md`

Format: Frage · warum sie wichtig ist · Optionen · Empfehlung des Game Designers. Entschiedenes wandert mit Datum nach unten in „Entschieden“.

## A. Richtung

**A1. Ist die Karriere das Hauptspiel?**
Warum: bestimmt, ob Anflug/Orbit eigenständig bleiben oder zu Schule/Simulator der Karriere werden.
Optionen: (a) Karriere ist das Spiel, freie Modi sind Training; (b) gleichrangige Modi wie heute; (c) Arcade-Highscore ist das Spiel, Karriere ein Zusatz.
Empfehlung: (a).

**A2. Soll die Karriere ein Ende haben?**
Optionen: (a) klarer Abschluss mit Wertung und Neustart-Anreiz; (b) endlos mit steigenden Aufträgen; (c) beides: Abschluss, danach Endlosmodus.
Empfehlung: (c). Siehe `ideen/06-karriere-bogen.md`.

**A3. Wie lang soll eine Karriere sein?**
Heute: 32 Pflichtlieferungen. Optionen: kürzen (z. B. 5–6 Module je Planet, planetenspezifisch), so lassen, oder optional machen (Kernmodule + freiwillige).
Empfehlung: Kernmodule + freiwillige, planetenspezifisch.

**A4. Aufstieg/Rückstart: ja oder nein?**
Die Rückkehrrakete steht in jeder Basis und startet nie. Ein Aufstiegsflug wäre ein großes neues Stück Spiel (L).
Empfehlung: vorerst nein; als erzählter Moment im Finale, nicht als Flugmodus.

## B. Einstieg und Schwierigkeit

**B1. Standard-Lageregler für neue Spieler: Einfach oder Realistisch?**
Der Code setzt „Realistisch“ für neue Spieler; Beschreibung und Hilfetexte gehen von „Einfach“ aus.
Empfehlung: „Einfach“ als Start; „Realistisch“ aktiv anbieten, sobald die erste Orbit-Landung gelungen ist.

**B2. Geführter Einstieg (Pilotenschule)?**
Empfehlung: ja, kurz (3–5 Lektionen), überspringbar. `ideen/09-pilotenschule.md`.

**B3. Sollen Schwierigkeitseinstellungen in der Karriere etwas bewirken?**
Optionen: (a) nichts (heute); (b) Prämien-/🔬-Faktor; (c) als Vertragsbedingungen statt als Einstellungen.
Empfehlung: (c), siehe `ideen/07-auftragsbrett.md`.

**B4. Darf man in der Karriere scheitern (Pleite)?**
Heute: unbegrenzter zinsloser Notkredit. Optionen: so lassen; Kreditlimit mit „Neustart der Agentur“; Zinsen.
Empfehlung: ein Kredit zur Zeit, danach Notaufträge (schlecht bezahlt, Lander gestellt) statt Game Over.

**B5. Zoom im Flug auf Touch-Geräten?**
Im Flug zoomt nur das Mausrad; zwei Finger zoomen nur im Builder. Auf Handy und Tablet kann der Spieler den Kameraabstand also nicht ändern.
Optionen: (a) Zwei-Finger-Zoom auch im Flug; (b) so lassen, die Kamera wählt den Abstand selbst.
Empfehlung: (a), sofern er Kipp-Pad und Schubhebel nicht stört.

## C. Ökonomie

**C1. Ein oder zwei Währungen?**
Empfehlung: zwei behalten (Geld = Betrieb, 🔬 = Wissen), aber Geld braucht dauerhafte Senken (Hangar, Reparatur, Basis-Ausbau).

**C2. Rettung in der Karriere: Einsatz und Gating?**
Empfehlung: an Planetenfortschritt binden, Notrufe mit Ablauf, kein kostenloses Neuwürfeln. `ideen/02-rettung-in-karriere.md`.

**C3. Gewinnschätzung vor dem Start wieder zeigen?**
Wurde im UI-Review entfernt. Empfehlung: als eine Zahl in den Details (z. B. „bei sanfter Lieferung ca. +6,5k“).

**C4. Lander als Verbrauchsmaterial oder als Besitz?**
Empfehlung: Besitz (Hangar), mittelfristig. `ideen/05-hangar-wiederverwendung.md`.

## D. Crew und Ton

**D1. Persistente Crew mit Namen, Erfahrung, Verletzung?**
Empfehlung: ja, leichtgewichtig; kein Permadeath als Standard. `ideen/01-crew-kader.md`.

**D2. Kann Crew sterben?**
Heute: „überlebt“ / „überlebt nicht“ nur als Wertung. Optionen: nie dauerhaft; verletzt/ausgefallen; optionaler Hardcore-Modus.
Empfehlung: verletzt/ausgefallen für n Missionen.

**D3. Audio: gewünscht?**
Im Code-Stand ist kein Ton erkennbar. Empfehlung: ja – Triebwerk, Warntöne, Aufsetzen als Erstes; Musik später.

**D4. Wie viel Text/Geschichte?**
Empfehlung: Einzeiler wie heute, aber mit Gedächtnis (Namen, wiederkehrende Agenturen, Logbuch).

## E. Umfang und Technik-nahe Designfragen

**E1. Bleibt der freie Modus „Orbit“?** Er ist funktional „Basis-Sandbox ohne Fracht“. Empfehlung: in die Pilotenschule/den Simulator überführen.

**E2. Bestwerte: je Build getrennt lassen?** Empfehlung: eine Liste je Planet mit Multiplikator; Build als Anmerkung.

**E3. Forschungssperren auch im freien Builder?** Empfehlung: nein im Simulator, ja in allem, was zur Karriere zählt.

**E4. Mehrere Landeziele pro Planet (Außenposten)?** Empfehlung: ja, als Auftragsziele ohne eigene Basis. Teil von `ideen/07`.

**E5. Rendezvous/Andocken ausbauen oder einfrieren?** Aufwand war hoch, Nutzung ist ein Szenario. Empfehlung: entweder eine feste Rolle geben (`ideen/08-orbit-infrastruktur.md`) oder bewusst als Spezialität der Rettung belassen und nicht weiter investieren.

**E6. Spielstand:** nur lokal im Browser – reicht das (Export/Import, Cloud)? Empfehlung: Export/Import als Datei genügt vorerst.

**E7. Sprache:** bleibt die UI nur Deutsch? Hat Folgen für Textmenge und Tests.

## Entschieden

(noch nichts)
