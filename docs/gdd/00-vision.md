# Vision

> **Zweck:** Was Crashland ist, für wen, mit welchen Säulen – und was es nicht ist. Maßstab für jede Designentscheidung.
> **Status:** Entwurf, vom Projektinhaber zu bestätigen · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `01-core-loop.md`, `analyse.md`, `offene-fragen.md`

## Ein Satz

Crashland ist ein Low-Poly-Lander-Spiel im Browser: Du bringst einen selbst gebauten Lander aus dem Fall oder aus dem Orbit heil auf den Boden – und baust mit jeder Landung eine Basis auf fremden Welten auf.

## Fantasie des Spielers

„Ich bin Pilotin *und* Konstrukteur. Ich habe diesen Lander so gebaut, ich habe diesen Anflug so geflogen, und deshalb steht die Raffinerie jetzt 4 Meter neben der Bake.“

## Zielgruppe

- Spieler, die Lunar Lander, Kerbal Space Program oder Flugsimulatoren mögen, aber **Sitzungen von 2–10 Minuten** wollen. `[idee: zu bestätigen]`
- Läuft auf Handy (Hoch- und Querformat, zwei Daumen), Tablet und Desktop (Tastatur). `[implementiert]`
- Sprache der Oberfläche: Deutsch. `[implementiert]`

## Design-Säulen

1. **Echte Physik, spielbar gestaucht.** Schub, Masse, Schwerpunkt, Luftwiderstand, Hitze, Kepler-Bahnen sind gerechnet, nicht gefälscht. Maßstäbe sind verkleinert (Planetenradius 10 km, Atmosphäre in ~1 km), damit ein Flug Minuten dauert. `[implementiert]`
2. **Der Suicide Burn ist das Herz.** So spät und so kurz wie möglich bremsen. Jede Mechanik (g-Last, Treibstoff, Schirm, Wind) macht diese eine Entscheidung interessanter. `[implementiert]`
3. **Jedes Bauteil hat Folgen.** Kein Teil ist nur eine Zahl: Es hat Masse, Position, Temperatur und kann einzeln ausfallen – mit sichtbarer Konsequenz. Unsinnige Lander sind erlaubt; das Spiel warnt, verbietet aber nicht. `[implementiert]`
4. **Scheitern ist sehenswert und lehrreich.** Crashs sind gestuft (Bruchlandung bis Explosion), die Crew reagiert, das Ergebnis nennt die Ursache in Zahlen. Der Name ist Programm. `[implementiert]`
5. **Instrumente statt Autopilot.** Der Computer zeigt, wohin es geht (Aufsetzkreuz, Brenn-Countdown, Navball, Bodenspur); fliegen muss der Spieler. Wie viel der Computer hilft, ist eine Schwierigkeitswahl. `[implementiert]`
6. **Landungen hinterlassen Spuren.** Was du lieferst, steht danach da, wo du es abgesetzt hast, und verändert spätere Flüge. `[prototyp]` – die Säule mit dem größten Ausbaupotenzial, siehe `ideen/`.

## Ton und Stil

- Freundlich-technisch, trocken-humorvoll. Die Crew (Kira, Bo, Ines, Juno) hat Gesichter und Sprüche, aber keine Dramaturgie. `[implementiert]`
- Low-Poly, klare Farben je Planet, lesbare Silhouetten; HUD wie ein aufgeräumtes Cockpit. `[implementiert]`
- Niemand stirbt explizit: Die Crew „überlebt“ oder nicht; keine Gewaltdarstellung. `[implementiert]`

## Was Crashland NICHT ist

- **Kein KSP-Klon:** kein freies Stecksystem, keine Aufstiegsraketen, kein Sonnensystem. Acht feste Slots, ein Flugkörper. (Aufstieg/Rückstart ist eine offene Frage, siehe `offene-fragen.md`.)
- **Kein Aufbau-/Wirtschaftsspiel:** Die Basis ist Ziel und Gedächtnis der Flüge, kein eigenes Spiel mit Produktionsketten.
- **Kein Arcade-Spiel mit gefälschter Physik:** Hilfen dosieren und zeigen an, sie biegen die Physik nicht.
- **Kein Online-/Multiplayer-Spiel:** Spielstand liegt lokal im Browser. `[implementiert]`
- **Kein Erzählspiel:** Geschichten entstehen aus Flügen; Texte bleiben Einzeiler.

## Erfolgskriterien (Vorschlag) `[idee]`

- Ein neuer Spieler landet innerhalb von 5 Minuten zum ersten Mal auf Luna.
- Nach jeder Landung gibt es einen klaren Grund für „noch eine“ (besserer Wert, nächstes Modul, neues Teil).
- Nach 1–2 Stunden steht die Luna-Basis und der Spieler hat mindestens einmal einen Lander bewusst für eine Fracht umgebaut.
