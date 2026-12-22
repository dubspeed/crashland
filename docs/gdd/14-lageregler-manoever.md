# Lageregler & Orbit-Manöver

> **Zweck:** Die Lageregler-Modi (einfach/realistisch) und die Manöver, die sie ermöglichen: Seitenburn, Rendezvous, Andocken.
> **Status:** `[implementiert]`; Andocken/Treffpläne nur auf Luna angeboten `[prototyp]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `13-planeten-orbit.md`, `24-rettung.md`, `31-steuerung-hud.md`, `30-schwierigkeit-wertung.md`

## Grundidee

Der Lageregler (Taste T) entscheidet, **wohin die Nase zeigt**. Zwei Stufen, in den Einstellungen wählbar („Lageregler: Einfach / Realistisch“):

- **Einfach:** wenige Modi, benannt nach dem, was sie tun; der Computer dosiert bei Manövern den Schub und das HUD sagt, was zu tun ist.
- **Realistisch:** Modi richten nur aus (Prograd, Retrograd, Normal …); Schub ist allein Sache des Spielers, keine Anweisungen. Wertung ×1,1.

Ohne Bordcomputer oder Strom ist der Lageregler immer „Aus“.

## Modi „Einfach“ `[implementiert]`

Reihenfolge beim Durchschalten: Halten -> Bremsen -> (Ziel) -> (Seite) -> Landen -> Aus.

| Modus | Kürzel | interne ID | Wirkung |
|---|---|---|---|
| Halten | H | `hold` | Pad gibt eine Drehrate vor (bis ~23°/s); loslassen = Winkel halten (wie Apollo-LM) |
| Bremsen | B | `retro` | Triebwerk gegen die Flugrichtung; Anflug: aufrecht, beim Brennen bis 10° gegen die Drift |
| Ziel | Z | `target` | nur mit Modul im Orbit: Nase entlang der nötigen Geschwindigkeitsänderung zum Modul |
| Seite | S | `side` | nur Orbit-Level: Nase entlang des Seitenburns, der die Bahn über die Basis schwenkt |
| Landen | L | `retro2` | stoppt Drift (Neigung bis 20° + Seitendüsen), hält gegen Wind; Pad = Geschwindigkeitsbefehl (bis 8 m/s über Grund) |
| Aus | – | `false` (Aktion `sas:off`) | Pad feuert die Düsen direkt; Drehung läuft weiter |

- „Senkrecht“ (`up`) existiert intern noch, ist aber nicht mehr wählbar. `[Altlast]`
- **Umschalt-Pause:** Ein gewählter Modus übernimmt erst nach `SAS_DELAY` 1,5 s Ruhe (Anzeige mit Balken), damit man beim Durchschalten keinen Überschlag auslöst.
- Seite und Ziel **dosieren den Schub**: Das Triebwerk feuert erst, wenn die Nase stimmt, und nur so viel wie fehlt. Schub halten genügt.

## Modi „Realistisch“ `[implementiert]`

Auswahl über ein Menü (wirkt sofort): Stabil, Prograd, Retrograd, Normal, Antinormal, Radial außen/innen, Ziel, Anti-Ziel, Landen (ohne Seitendüsen-Hilfe), Aus (`REAL_MODES`).
Instrumente bleiben (Navball-Marker, Bodenspur, Bahn-Abstand, Begegnungsmarker); Anweisungen, Lösungsmarker ◇ und Plan-Chips entfallen.

**Achtung:** Neue Spieler starten laut Code mit „Realistisch“, obwohl „Einfach“ als Standard dokumentiert ist. Siehe `analyse.md` und `offene-fragen.md`.

## Navball `[implementiert]`

Im Kipp-Pad gezeichnet: Mitte = Nase, Himmel blau, Boden braun; Marker für Prograd, Retrograd, Basis, Sonne ☀, Seitenburn ◇, Normal ▲ / Antinormal ▼. Das Pad steuert im Bezugssystem des Balls: Zu einem Marker ziehen bewegt die Nase dorthin.

## Seitenburn `[implementiert]`

Problem: Die Bahn läuft neben der Basis vorbei. Lösung: quer zur Flugrichtung brennen, am günstigsten eine Viertelbahn vor dem Pad.
HUD: „BAHN 1,2 KM NEBEN DER BASIS · SEITE IN 37 s (14,0 m/s)“ -> „JETZT: LAGEREGLER AUF SEITE“ -> „SEITE · NOCH 4,2 m/s“; danach schaltet der Regler selbst auf Bremsen.
Instrumente: Bodenspur als hellblaues Band, Anzeige „↔ Basis … km neben der Bahn · ▲-Seite“, Draufsicht der Karte.

## Rendezvous und Andocken `[prototyp]`

Nur im Rettungsszenario „Modul im Orbit“, nur Luna:

1. **Treffplan wählen:** Das Modul wartet 4–8 km vor oder hinter dem Lander, 80–200 m höher oder tiefer. Plan-Chips „1 / 2 / 3 ⟳“ bieten je einen Burn (bremsen oder beschleunigen), nach dem man in k Runden beim Modul ist.
2. **Ziel-Modus nach Entfernung:** über `FAR` 1,5 km den Plan-Burn fliegen und warten (Zeitraffer); bis `NEAR` 120 m dosierte Annäherung mit dem Haupttriebwerk (≤ 6 m/s); darunter RCS-Endanflug automatisch.
3. **RCS-Modus (G):** Pad schiebt den Lander quer, Schubhebel vor/zurück; Haupttriebwerk bleibt aus.
4. **Andocken:** Ringabstand < 1,2 m, langsamer als 0,5 m/s, Nase innerhalb 20°. Zu schnell oder schief prallt ab. HUD: „ANDOCKEN 4,2 m · ↔ +0,3 ↕ −0,1 · 0,3 m/s“.
5. Angedockt sitzt das Modul (400 kg) auf der Kapsel und muss mit gelandet werden.

## Designabsicht

- „Einfach“ soll Orbitmechanik **erlebbar** machen, ohne dass man sie rechnen muss. „Realistisch“ ist die Kür für Kenner.
- Jedes Manöver hat drei Hilfestufen: Anweisung (HUD-Text), Instrument (Marker), Dosierung (Computer). Schwierigkeit entsteht durch Weglassen von oben nach unten.

## Lücken

- Sechs Modi im einfachen Regler sind für Einsteiger viel; welche wann sichtbar sind (Ziel, Seite) hängt vom Kontext ab. Spieltest nötig. `[unklar]`
- Rendezvous in Atmosphäre ist ausgeklammert (Warte-Runden bremsen den Lander, nicht das Modul).
- Andocken hat genau einen Anwendungsfall. `[idee]` siehe `ideen/08-orbit-infrastruktur.md`.
