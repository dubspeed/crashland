# Basis, Forschung & Karriere

> **Zweck:** Was eine Basis ist, wie sie wächst (Tech-Baum, Module, Boni), wie Forschung Teile freischaltet und wie die Karriere über Planeten läuft.
> **Status:** `[prototyp]` (Basis A+B, Karriere, Forschung) · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** `21-missionen-fracht.md`, `22-oekonomie.md`, `32-progression.md`, `balancing.md`

## Die Basis `[prototyp]`

- Jeder Planet hat **genau eine** Basis mit festem Landeplatz: Luna Krater, Mars Schlucht, Terra Plateau, Brontes Krater (`BASE_SITES`).
- Eine Basis ist eine Liste von Modulen (Typ, Platz, Position, Drehung, beschädigt?). 13 Plätze: Zentrum, 6 nah (16 m), 6 weit (30 m). Acht Modultypen, jeder genau einmal.
- Sichtbar im Flug: Module als 3D-Modelle mit Beschriftung (Name, Bonus oder „beschädigt“), blasse Ringe für freie Plätze, Überflug vor dem Start, graue Quadrate im Radar.

## Tech-Baum der Module `[prototyp]`

Kette (Details in der Tabelle): Funkbake -> Solarfarm / Treibstoffdepot -> Forschungsstation / Raffinerie -> Rover / Rückkehrrakete -> Crew-Habitat.

| Modul | braucht | Bonus für spätere Flüge dieser Basis |
|---|---|---|
| Funkbake | – | „Basis gegründet“ (kein Effekt) |
| Solarfarm | Funkbake | +50 % Solarleistung |
| Treibstoffdepot | Funkbake | +15 % Treibstoff geladen, −15 % Treibstoffpreis |
| Forschungsstation | Solarfarm | +3k Einnahmen je Mission, +1 🔬 je Lieferung (und +20 % Punkte, in der Karriere wirkungslos) |
| Rover | Forschungsstation | +2k Einnahmen, +1 🔬 (und +10 % Punkte, dito) |
| Raffinerie | Depot + Solarfarm | +25 % Treibstoff geladen, −30 % Treibstoffpreis |
| Rückkehrrakete | Raffinerie | „Crew-Mission frei“ (nur Freischaltung) |
| Crew-Habitat | Forschungsstation + Rakete | „Basis bemannt“ = Basis fertig |

Beschädigte Module geben keinen Bonus, erfüllen aber Voraussetzungen. Die Boni gelten nur für **Basis-Missionen auf diesem Planeten**, nicht für Rettung, nicht für andere Planeten.

Hinweis: „Mehr Treibstoff geladen“ heißt auch: schwererer Lander und höhere Treibstoffkosten. Ob das immer ein Bonus ist, ist `[unklar]` – Resttreibstoff wird erstattet, also meist ja.

## Forschung `[prototyp]`

Zweite Währung 🔬, im Hauptmenü (Basis/Rettung) ausgegeben. Jeder Knoten schaltet **ein Bauteil dauerhaft für alle Basen** frei.

| Zweig | Knoten (Kosten in 🔬) |
|---|---|
| Antrieb | Effizient 3 -> Stark 5 -> Bündel 8 |
| Tanks | Groß 3 -> Riesig 6 |
| Energie | Solar groß 2 -> Akku groß 2 |
| Landung | Breite Beine 2 -> Gefedert 5 · Schirm groß 2 |
| Hitzeschutz | Leicht 3 -> Standard 6 |

Summe 47 🔬. Von Anfang an verfügbar: alle Standard-, kleineren und „Keine“-Optionen sowie alle Kapseln.

🔬 je Lieferung (`SCIENCE`): Funkbake/Solarfarm/Depot 1 · Forschungsstation 3 · Rover/Raffinerie/Rakete 2 · Crew 4 · Messgeräte 3 · Crew-Wechsel 2 · Ersatzteile 1 · Treibstoff 0. Plus 1 je intakter Forschungsstation und Rover der Basis. Planetenfaktor Mars ×1,5, Terra/Brontes ×2. Beschädigt: halb. Rettung: 1.
Eine komplette Luna-Basis bringt etwa die Hälfte des Baums.

Designabsicht: Luna wird mit Standardteilen gebaut; für Terra/Brontes braucht man Hitzeschild und starke Triebwerke, die bis dahin erforscht sein sollten.

**Auffällig:** Der Standard-Hitzeschild (Terra/Brontes-relevant) ist anfangs gesperrt, und Terra/Brontes öffnen erst nach Luna und Mars. Die Punkte reichen bis dahin (nachgerechnet): Luna allein bringt mit intakten Lieferungen je nach Reihenfolge 18–25 🔬, der Standard-Hitzeschild kostet mit Vorstufe 9 (3 + 6). Luna und Mars zusammen bringen mindestens 48 🔬, also den ganzen Baum (47). Knapp wird es nur mit vielen beschädigten Lieferungen.

## Karriere über Planeten `[prototyp]`

- Reihenfolge (`PLANET_NEEDS`): Luna -> (Luna 8/8) -> Mars -> (Mars 8/8) -> Terra **und** Brontes offen.
- Gesperrte Planeten zeigen „🔒 erst …-Basis fertig bauen“. Sandbox: alles offen.
- Bezahlung und Forschung steigen mit dem Planeten (siehe `22-oekonomie.md`).
- **Es gibt kein Karriere-Ende:** Nach vier fertigen Basen bleiben Versorgungsverträge und Rettungen, ohne Abschluss, Wertung oder Abspann.

## Spielstand `[implementiert]`

Lokal im Browser: je Planet eine Basis, ein Karriere-Konto (Geld, Kredit, 🔬, erforschte Knoten), Rettungszähler je Planet, Missions-Lander je Frachttyp. Zurücksetzen in den Einstellungen: Geld, Basen oder alles. Ältere Spielstände werden migriert (Plätze, früher durch Module freigeschaltete Teile).

## Lücken

- Jede Basis hat denselben Baum und dieselben acht Module; Mars fühlt sich wie „Luna noch einmal, schwerer“ an. Planetenspezifische Module/Reihenfolgen fehlen. `[idee]`
- Module wirken nur als Zahlen-Boni und als Hindernisse; keines verändert, **wie** man fliegt. `[idee]` `ideen/04-module-mit-flugnutzen.md`.
- Die Basis hat keinen Zweck jenseits ihrer Fertigstellung. Rückkehrrakete und Crew-Habitat deuten eine Geschichte an (Crew lebt hier, Crew fliegt heim), die nicht gespielt wird. `[idee]` `ideen/06-karriere-bogen.md`.
- 4 Planeten × 8 Missionen = 32 Pflichtlieferungen in fester Struktur: Gefahr von Wiederholung ab dem zweiten Planeten.
