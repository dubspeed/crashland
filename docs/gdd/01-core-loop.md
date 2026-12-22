# Kernschleifen

> **Zweck:** Die drei Schleifen (Sekunden, Mission, Karriere) und wie sie verbunden sind – oder noch nicht.
> **Status:** Ist-Zustand beschrieben; Verknüpfungen teils `[prototyp]` · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `00-vision.md`, `21-missionen-fracht.md`, `32-progression.md`, `analyse.md`

## Schleife 1: Flug-Sekunden (ca. 1–20 s pro Entscheidung) `[implementiert]`

```
Lage lesen (Höhe, Sinkrate, Aufsetzkreuz, g-Last, Treibstoff)
   -> entscheiden (jetzt brennen? wie stark? kippen? Schirm? Paneele?)
   -> Eingabe (Schubhebel, Kipp-Pad, Schalter)
   -> Physik antwortet sofort (Kreuz wandert, Crew stöhnt, Teile glühen)
```

Spannungsquelle: **spät brennen spart Treibstoff, belastet aber die Crew und lässt keinen Spielraum.**
Zusatzdruck je nach Planet: Wind (Drift), Hitze (Paneele einklappen, Triebwerk voraus), Schirm (richtiges Fenster), Batterie (Nacht).

## Schleife 2: Eine Mission (2–10 min) `[implementiert]`

```
Auftrag wählen (Planet / Modul / Notruf)
   -> Briefing = Builder (Lander bauen oder anpassen, Einstellungen)
   -> Flug (Orbit: Seite -> Bremsen -> Eintritt -> Schirm -> Endanflug | Anflug: Fall -> Burn)
   -> Aufsetzen (Güte, Zielnähe, Zustand von Crew/Fracht)
   -> Ergebnis (Sterne + Punkte ODER Geld + Forschungspunkte; Ursache bei Fehlschlag)
   -> „Nochmal“ (nach Lieferung: „Zur Basis“, nach Rettung: „Nächster Notruf“) / Menü
```

Vier Einstiege in diese Schleife (Startmodi, siehe `21-missionen-fracht.md`):

| Modus | Start | Belohnung | Dauerhafte Wirkung |
|---|---|---|---|
| Anflug | Fall über dem Pad | Punkte, Sterne, Bestwert | nur Bestwert |
| Orbit | Kreisbahn | Punkte, Sterne, Bestwert | nur Bestwert |
| Basis | Orbit, mit Fracht | Geld + Forschungspunkte (Karriere) oder Sterne (Sandbox) | Modul steht in der Basis |
| Rettung | fremder Orbit, fremder Lander | Punkte; in Karriere Prämie + 1 Forschungspunkt | nächster Notruf |

## Schleife 3: Karriere (Stunden) `[prototyp]`

```
Geld  --kauft-->  Lander (Teile + Treibstoff, je Mission neu bezahlt)
Lander --liefert--> Fracht  --wird--> Basis-Modul
Modul --gibt--> Boni (Treibstoff, Solar, Einnahmen) + schaltet Folge-Missionen frei (Tech-Baum)
Lieferung --gibt--> Forschungspunkte --kaufen--> bessere Bauteile (für alle Basen)
Basis fertig (8/8) --öffnet--> nächsten Planeten + Versorgungsverträge
```

Reihenfolge: Luna -> Mars -> Terra oder Brontes. Bezahlung steigt mit dem Planeten (×1 / ×1,3 / ×1,6 / ×2).

## Wie die Schleifen heute ineinandergreifen

| Verbindung | Zustand |
|---|---|
| Flug -> Mission: Landegüte bestimmt Sterne/Punkte bzw. Bergungsanteil und Frachtzustand | `[implementiert]` |
| Builder -> Flug: jedes Teil ändert Masse, Schub, Schwerpunkt, Toleranzen | `[implementiert]` |
| Ökonomie -> Builder: Preise, Budgetanzeige, „Zu teuer“ (nur Basis-Karriere) | `[prototyp]` |
| Basis -> Flug: Module sind Hindernisse; Depot/Raffinerie mehr Treibstoff, Solarfarm mehr Solarleistung | `[prototyp]` |
| Basis -> Ökonomie: billigerer Treibstoff, Einnahmen pro Mission | `[prototyp]` |
| Forschung -> Builder: Teile freischalten (nur im Missions-Builder der Karriere) | `[prototyp]` |
| Rettung -> Karriere: Prämie und 1 Forschungspunkt | `[prototyp]`, lose angebunden |
| Anflug/Orbit -> Karriere | **keine Verbindung** |
| Crew -> Karriere (Erfahrung, Verletzung, Verlust) | **keine Verbindung**; Crew ist pro Flug neu |
| Rettung -> Basis (Gerettete, Fremdlander bleiben) | **keine Verbindung**; Basis ist nur Ziel und Hindernis |

Die Lücken in dieser Tabelle sind der Kern von `analyse.md` und der Ausgangspunkt der Vorschläge in `ideen/`.

## Zielbild `[idee]`

Eine einzige Karriere, in der **jeder Flug etwas dauerhaft verändert** und jeder Modus eine Rolle hat:
Anflug = Schule und Lizenz, Basis = Aufbau, Rettung = Störung und Chance, Orbit-Manöver = Handwerk für späte Aufträge.
Die freien Modi bleiben als Sandbox/Highscore daneben bestehen.
