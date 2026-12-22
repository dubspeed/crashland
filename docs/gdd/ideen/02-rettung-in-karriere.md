# Idee 02: Rettung in die Karriere einbetten

> **Zweck:** Notrufe werden Ereignisse der Karriere mit Anlass, Frist, Einsatz und bleibendem Ergebnis.
> **Status:** `[idee]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `../24-rettung.md`, `../22-oekonomie.md`, `../23-basis-forschung-karriere.md`, `07-auftragsbrett.md`, `01-crew-kader.md`

## Problem

Rettung ist ein eigener Modus neben der Karriere: sofort auf allen Planeten offen, ohne Kosten und Risiko, besser bezahlt als Lieferungen, beliebig neu würfelbar. Die Basis ist nur Zielkoordinate. Nichts bleibt zurück. (Siehe `../analyse.md`, Brüche.)

## Vorschlag

### Sofortmaßnahmen (S, ohne neue Systeme)

1. **Gating:** In der Karriere gibt es Notrufe nur auf Planeten, deren Basis eine **Funkbake** hat („ohne Bake hört dich niemand“).
2. **Kein Gratis-Würfeln:** 🎲 in der Karriere entfernen oder einmal je Notruf erlauben.
3. **Prämie senken:** `RESCUE_FEE` so, dass eine leichte Rettung etwa dem Nettogewinn einer Lieferung entspricht (Startwert aus der Spanne der ersten Luna-Lieferungen, ca. 1,5k–9k statt 15k, siehe `../22-oekonomie.md`); Schwierigkeit und Planet skalieren wie heute.
4. **Fehlschlag zählt:** Nach einem gescheiterten Versuch verfällt der Notruf (der nächste kommt), statt unbegrenzt wiederholbar zu sein.

### Ausbau (M)

5. **Notrufe als Ereignisse:** Nach jeder abgeschlossenen Basis-Mission entsteht mit Wahrscheinlichkeit ~30 % ein Notruf auf einem Planeten mit Bake. Er bleibt für **2 Missionen** offen, dann verfällt er (kleiner Rufverlust, siehe Punkt 8).
6. **Eigene Notlagen:** Eine eigene Mission, die mit `far` endet oder deren Lander eine Bruchlandung übersteht, erzeugt einen passenden Folge-Notruf („Fracht bergen“, „Crew abholen“). Verbindung zu `03-fehlschlag-mit-folgen.md`.
7. **Bleibendes Ergebnis:**
   - Gerettete eigene Crew -> Kader (`01-crew-kader.md`) oder einmalig +🔬.
   - Geborgener Fremdlander -> sein Bauplan landet in den Entwürfen („Kestrel (Nordlicht)“), baubar sobald die Teile erforscht sind; alternativ eine Bergungsprämie in Teilewert.
   - Geborgenes Versorgungsmodul -> zählt als kostenlose Lieferung „Ersatzteile“ für die Basis.
8. **Ruf bei Agenturen (optional):** Drei Agenturen (Nordlicht, Orion Mining, Union Spatiale) mit je einem Zähler. Rettungen +1; verfallene Notrufe −1. Ab +3: Rabatt auf eine Teilegruppe (Nordlicht: leichte Teile, Orion: Triebwerke/Beine, Union: Solar/Batterie).
9. **Basis hilft:** Module verbessern Rettungen auf ihrem Planeten: Funkbake = genauere Vorhersage (siehe `04`), Depot = Albatros-Leck zählt nur halb, Habitat = Gerettete bleiben stationiert.

## Betroffene Systeme

Rettung (Auswahl, Belohnung), Ökonomie (Prämie), Basis (Voraussetzung, Hilfen), Builder (Entwürfe aus Fremdlandern), Menü/Auftragsbrett, Spielstand (offene Notrufe, Ruf).

## Spieler-Nutzen

Rettungen fühlen sich wie Einsätze an, nicht wie ein Menüpunkt. Die Karriere bekommt Unvorhergesehenes. Fremdlander werden Sammelstücke. Die Ökonomie hat kein Schlupfloch mehr.

## Aufwand

Sofortmaßnahmen **S** (vier kleine Regeländerungen). Ausbau **M**.

## Risiken

- Fristen können Druck erzeugen, der nicht zum ruhigen Bauen passt -> Fristen in Missionen, nicht in Echtzeit, und Verfall mild bestrafen.
- Der Sandbox-/freie Rettungsmodus muss erhalten bleiben (alle Szenarien wählbar), sonst gehen Testbarkeit und „einfach mal fliegen“ verloren.
- Zufällige Notrufe dürfen nur getestete Kombinationen ziehen (heutige Regel beibehalten).

## Offene Fragen

- Bleibt „Rettung“ als eigener Menü-Modus (Sandbox) neben den Karriere-Notrufen? Empfehlung: ja.
- Soll ein verfallener Notruf sichtbare Folgen haben (Nachricht, Wrack auf der Oberfläche)?
- Ruf-System jetzt oder erst mit dem Auftragsbrett?

## Umsetzungsschritte

1. Karriere-Notrufe nur mit Funkbake (Menükarte zeigt sonst „🔒 erst Funkbake bauen“). Abnahme: Test der Regel als reine Funktion.
2. 🎲 in der Karriere begrenzen; Fehlschlag lässt den Notruf verfallen.
3. Prämienformel anpassen; `../balancing.md` mitziehen; Bilanztest (Rettung ≤ Liefergewinn bei gleicher Stufe).
4. Offene Notrufe als Liste im Spielstand mit Restlaufzeit; Erzeugung nach Missionsende.
5. Folge-Notrufe aus eigenen Fehlschlägen (benötigt `03`, Schritt 1).
6. Bleibende Ergebnisse: Modul -> Lieferung; Fremdlander -> Entwurf.
7. Ruf je Agentur und Rabatte.
