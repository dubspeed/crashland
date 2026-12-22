# Energie, Hitze & Fallschirm

> **Zweck:** Die drei „Nebenschauplätze“ des Flugs, die Bauteile ausfallen lassen können: Strom, Wiedereintrittshitze, Schirm.
> **Status:** `[implementiert]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `10-flugmodell-landung.md`, `13-planeten-orbit.md`, `20-builder-bauteile.md`, `balancing.md`

## Energie `[implementiert]`

Die Batterie speist Bordcomputer, Lageregelung und Treibstoffpumpen. Einheit: % der Standard-Batterie pro Sekunde; größere Akkus bewegen sich langsamer.

| Verbraucher / Quelle | Wert (%/s) |
|---|---|
| Grundlast bemannt / Frachtkern | 0,2 / 0,12 |
| Lageregler an | +0,1 |
| Lagedüsen bei Vollausschlag | +1,4 |
| Seitendüsen (Translation: Landen, RCS) | +1,1 |
| Triebwerkspumpen bei Vollschub | +1,2 |
| Solar in voller Sonne, Standard-Paneele | bis 1,6 × Sonnenfaktor |
| Generator: Triebwerk Stark / Bündel bei Vollschub | +1,8 / +2,6 |

- Sonnenfaktor je Planet (`solar`): Luna 1,0 · Mars 0,45 · Terra 0,75 · Brontes 0,3. Auf Orbit-Leveln scheint über der Luft volle Sonne.
- Orbit-Level: im Planetenschatten kein Solarstrom; Paneele liefern 30 % + 70 % × Ausrichtung der Nase zur Sonne. HUD: „NACHT IN … s“, „BATTERIE LADEN: NASE ZUR SONNE“.
- Eingeklappte Paneele laden nicht (Umklappen ~1,2 s).
- **Batterie leer:** Computer aus (keine Lageregelung, keine Brennanzeige), Pumpen aus (max. 60 % Schub).
- Basis-Bonus Solarfarm: +50 % Solarleistung.

Designabsicht: Strom ist selten das Hauptproblem, aber ein Preis für Bequemlichkeit (Lageregler, Seitendüsen) und ein Grund, Nacht und Ausrichtung zu beachten.

## Hitze beim Wiedereintritt `[implementiert]`

- Jedes Bauteil hat eine eigene Temperatur. Wärmestrom ∝ √Luftdichte × v³ (`HEAT_K`), Abkühlung mit `HEAT_COOL`.
- Jedes Teil hat Empfindlichkeit, Grenztemperatur und teils Wärmekapazität (Paneele erwärmen sich über Sekunden).
- Heiße Teile glühen (dunkelrot -> orange -> gelb), sprühen Funken; über der Grenze **explodieren sie und brechen ab**:

| Verlust | Folge |
|---|---|
| Solarpaneel | weniger Ladung |
| Tank | sein Treibstoff ist weg, Schwerpunkt wandert |
| Fallschirmpaket | kein Schirm |
| Bordcomputer | keine Lageregelung, keine Brennanzeige |
| Batterie | kein Strom |
| Landebeine | keine Landung möglich |

- **Gegenmittel:** Paneele einklappen (E), Triebwerk voraus fliegen (Modus Bremsen hält das), Hitzeschild einbauen, gepanzerte Kapsel.
- Orbit-Level: Die Belastung folgt der echten Anströmrichtung; seitlich fliegen setzt alles aus. Normale Level: Neigung setzt eine Seite stärker aus.
- **Hitzeschild** (Leicht: halber Schutz, Grenze 1800 °C; Standard: 3000 °C): schützt alles darüber, solange das Triebwerksende vorausfliegt.
- **Abwurf (Decoupler):** Der Schild kann im Flug abgeworfen werden (J / „Schild ab“), spart seine Masse. Das HUD meldet, wann es sicher ist („HITZE VORBEI – HITZESCHILD ABWERFEN“).
- Jeder Teileverlust kostet 120 Punkte. Der Sternabzug ist einmalig und gilt gemeinsam für Ohnmacht, weniger als 10 % Treibstoff und Teileverlust (siehe `30-schwierigkeit-wertung.md`).

## Fallschirm `[implementiert]`

- Auslösen/Abtrennen mit P. Entfaltet in ~2,2 s (`CHUTE_INFLATE`), gerefft: Die Leinenlast ist gedeckelt (Standard 70 kN), also kein Ruck über ~2,5 g; er öffnet erst voll, wenn der Lander langsamer wird.
- Reißt über `CHUTE_QMAX` 5500 Pa Staudruck. Hinweis/Knopf „Fallschirm möglich“ erst unter 95 % davon und nur, wenn die nächsten 3 s sicher sind.
- Planetenrollen: Luna nutzlos (keine Luft) · Mars hilft wenig · Terra spart viel Treibstoff · Brontes: Endgeschwindigkeit ist zu hoch, erst mit dem Triebwerk bremsen.
- Unter dem Schirm treibt der Lander mit dem Wind; zu früh geöffnet = weit abgetrieben, tief abgetrennt = Restdrift muss weggebrannt werden.
- Größen: Klein 70 m²/50 kN · Standard 110 m²/70 kN · Groß 170 m²/95 kN.

## Zusammenspiel (Designabsicht)

Ein Terra-Eintritt verlangt in Folge: Paneele einklappen -> Triebwerk voraus -> Hitze abwarten -> (Schild abwerfen) -> Schirm im Fenster -> Paneele wieder aus -> Schirm kappen -> Endburn. Das ist die „Checkliste“, die das Spiel über das reine Bremsen hinaus trägt.

## Lücken

- Teileverluste wirken nur im laufenden Flug; ein Lander wird in der Karriere nie „beschädigt zurückgebracht“. `[idee]` siehe `ideen/05-hangar-wiederverwendung.md`.
- Batterie/Solar sind auf kurzen Anflug-Leveln kaum spürbar; relevant erst bei Orbit-Nacht und Treffplänen. `[unklar]` ob als Problem empfunden – Spieltest nötig.
