# Lander-Builder & Bauteile

> **Zweck:** Wie der Spieler seinen Lander baut: Slots, Optionen, Warnungen, Kontexte (frei, Anflug-Briefing, Missions-Briefing).
> **Status:** `[implementiert]`; Preise/Sperren nur in der Basis-Karriere `[prototyp]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `22-oekonomie.md` (Preise), `23-basis-forschung-karriere.md` (Freischaltung), `balancing.md` (alle Teilewerte)

## Prinzip `[implementiert]`

Acht feste Slots mit je 3–5 Optionen. Jede Option ändert Masse, Schwerpunkt, Leistung und Verhalten; jeder Flug hat seine eigene Spezifikation (`makeSpec`). Der Standard-Lander (`DEFAULT_BUILD`) ist die Referenz für alle Vergleiche.

**Unsinn ist erlaubt:** Ein Lander ohne Solar, mit zu schwachem Triebwerk oder ohne Schirm darf starten. Das Spiel warnt, verbietet aber nur, was physikalisch gar nicht geht (fehlende Pflichtteile in Missionen).

## Slots `[implementiert]`

| Slot | Optionen (Standard fett) | Kernentscheidung |
|---|---|---|
| Kapsel | Zweisitzer · **Standard** · Gepanzert · Habitat | Crewzahl und g-Grenze gegen Masse; Hitzefestigkeit |
| Triebwerk | Mini · Effizient · **Standard** · Stark · Bündel | Schub gegen Isp gegen Masse; Stark/Bündel laden beim Brennen |
| Tanks | Mini · Klein · **Standard** · Groß · Riesig | Treibstoffmenge gegen Masse |
| Solarpaneele | Keine · Klein · **Standard** · Groß | Ladung gegen Masse und Hitzeempfindlichkeit |
| Batterie | Klein · **Standard** · Groß | Reserve für Nacht/Manöver gegen Masse |
| Fallschirm | Keiner · Klein · **Standard** · Groß | Bremsfläche gegen Masse; nutzlos ohne Luft |
| Hitzeschild | **Keiner** · Leicht · Standard | Schutz gegen Masse; abwerfbar |
| Landebeine | Leicht · **Standard** · Breit · Gefedert | Toleranz für Sinkrate, Drift, Neigung, unebenen Boden |

Zahlen: `balancing.md`. In Frachtmissionen entfällt der Kapsel-Slot (die Fracht ersetzt die Kapsel).

## Warnungen `[implementiert]`

`buildWarnings` prüft je Planet und meldet als Liste und als ⚠ an Planetenkacheln/Optionskarten:

- Triebwerk zu schwach: Schub/Gewicht < 1 mit vollen Tanks (rot: dort nicht landbar). Unter 1,3 wird nur die Planetenkachel gelb, ohne Zeile in der Liste.
- Weniger Δv als der Standard-Lander (< 93 %).
- Zu schwer für den Schirm in dichter Luft (Flächenlast > +4,8 % gegenüber Standard).
- Ohne Solar: „der Akku hält nur ~x min“; kleine Batterie + kleine Paneele: „Wenig Strom“.
- Ohne Schirm auf Planeten mit dichter Luft.

Die Tests fliegen jede Einzeloption auf sieben Leveln und verlangen eine Landung überall, wo keine Warnung steht – **Warnungen sind also ein Versprechen**. Neue Teile müssen diese Regel einhalten.

## Bedienung `[implementiert]`

- Vollbild-3D-Editor: Lander auf Drehteller; Teil antippen (oder Symbol in der Slot-Leiste) wählt den Slot, Kamera fliegt hin, Varianten erscheinen als Karten mit Abzeichen (Masse, Δv-Änderung, Preis).
- Nicht eingebaute Teile sind Drahtgitter-Geister und ebenfalls antippbar.
- Gewähltes Teil erneut antippen entfernt es (keine „Keiner“-Karten).
- Kopfzeile: ‹ · Titel · ⋯ (Entwürfe, Leeren, Standard-Lander) · Start.
- Eingeklappte Kennzeile mit „Details ▾“: Kosten bzw. Punktefaktor und „Δv ✓ / knapp / ✗“; ausgeklappt Balken gegen den Standard (Masse, Schub, Isp, Batterie, Schirm, Landetoleranz, Δv und Schub/Gewicht je Planet).
- **Entwürfe:** bis zu 30 benannte Lander speichern/laden, von allen Buildern geteilt.

## Drei Kontexte

| Kontext | Einstieg | Besonderheit | Status |
|---|---|---|---|
| Freier Builder | Menü „Lander bauen“ (Modus Orbit/Basis) | alle Teile, keine Kosten; Build ist Teil des Bestwert-Schlüssels | `[implementiert]` |
| Anflug-Briefing | Planet im Modus Anflug antippen | zusätzlich Flugparameter: Starthöhe, Anflug seitlich/gerade, Gelände, Wind, Treibstoff -> Punktefaktor | `[implementiert]` |
| Missions-Briefing | Basis-Mission antippen | startet **leer von der Fracht aus**; Pflichtteile Triebwerk, Tanks, Batterie, Beine; Budget, Δv-Bedarf, Forschungssperren | `[prototyp]` |

### Missions-Briefing im Detail `[prototyp]`

- Leere Pflicht-Slots zeigen ein gelbes „+“; Start heißt dann „Beine fehlt“ / „3 fehlen“.
- **Δv-Bedarf** (`DV_NEED`): Luna ~205 m/s, Mars ~300, Terra 140 + 15 je Tonne über 3 t, Brontes 145 + 28 je Tonne. Anzeige „verfügbar / nötig“ (grün ab 25 % Reserve, gelb knapp, rot zu wenig).
- **Budget** (Karriere): eingeklappt „Kosten 8,5k“ (orange: Konto reicht, rot: kein Start), ausgeklappt Konto / Treibstoff / Teile; Prämie in der Frachtzeile.
- Gesperrte Teile: ein Hinweis „🔒 n weitere“ mit Forschungspreis.
- Der zuletzt mit dieser Fracht geflogene Lander wird als „Zuletzt: …“ angeboten.

## Designabsicht

Der Builder ist die **Vorbereitungsphase** der Missionsschleife: Die Fracht (Masse, Höhe, g-Grenze) stellt die Frage, der Lander ist die Antwort. Gute Antworten sind planetenspezifisch (Luna: kein Schirm, kein Schild; Brontes: starkes Triebwerk, großer Schirm).

## Lücken

- Im Anflug und freien Orbit ist der Builder folgenlos für alles außer dem Bestwert-Schlüssel: Jeder Build hat seine **eigene Bestenliste**, es gibt keinen Vergleich zwischen Builds und keinen Anreiz, billig oder leicht zu bauen.
- Forschung sperrt Teile nur im Missions-Builder; im freien Builder ist alles da. Das nimmt der Freischaltung Gewicht. `[unklar]` ob gewollt.
- Der Lander wird in der Karriere nach jeder Mission „verkauft“ (Bergung 40 %) und neu gekauft; es gibt keine Bindung an ein Fahrzeug. `[idee]` `ideen/05-hangar-wiederverwendung.md`.
- Rettungsmissionen umgehen den Builder komplett (Lander vorgegeben) – gewollt, aber ohne Rückweg („diesen Fremdlander möchte ich behalten/nachbauen“).
