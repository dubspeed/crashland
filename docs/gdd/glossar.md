# Glossar

> **Zweck:** Zuordnung deutscher UI-Begriffe zu Code-Bezeichnern und kurzer Bedeutung.
> **Status:** aktuell zum Code-Stand 2026-12-22 · **Zuletzt geändert:** 2026-12-22
> **Verwandt:** alle Dateien

## Modi und Zustände

| UI-Begriff | Code-Bezeichner | Bedeutung |
|---|---|---|
| Anflug | Startmodus `'0'`, `PLANETS` | Start im Fall über dem Pad, flaches Flugmodell |
| Orbit | Startmodus `'1'`, `ORBIT_PLANETS` | Start auf Kreisbahn, Pad als Ziel |
| Basis | Startmodus `'base'`, `mission` | Frachtlieferung zur Basis |
| Rettung | Startmodus `'rescue'`, `rescue`, `scenario` | Notruf mit vorgegebenem Lander |
| Karriere / Sandbox | `economy`: `'career'` / `'sandbox'` | mit Geld und Sperren / alles frei |
| Flugstatus | `s.status`: `flying`, `landed`, `crashed` | |
| Bruchlandung / Explosion | `touch.crash.kind`: `wreck` / `explosion` | Crash ohne / mit Feuer |

## Flug

| UI-Begriff | Code-Bezeichner | Bedeutung |
|---|---|---|
| Schubbegrenzer | `s.limit` | 0–1, Obergrenze des Schubs |
| Sinkrate / Drift / Neigung | `touch.vy` / `touch.vx` / `touch.tilt` | Aufsetzwerte |
| Sanft / Hart / Fahrwerk beschädigt / Crash | `GRADES`: `soft` / `hard` / `damage` / `crash` (0–3) | Landegüte |
| Aufsetzkreuz | `predictImpact`, `s.pred` | vorhergesagter Aufsetzpunkt ohne Schub |
| Brennpunkt, BURN! | `burnAltitude`, `timeToBurn` | spätester Zündzeitpunkt |
| Landeplatz: Ebene / Krater / Plateau / Schlucht | `SITES`: `plain` / `crater` / `mesa` / `canyon` | Geländeform ums Pad |
| Hauptpad / Felsfeld / Felsnadel | `PAD_KINDS`: `main` / `rocks` / `spire` | Pads im Anflug |
| Seitlich / Gerade | `settings.drift` true / false | Anflugart |
| Starthöhe Niedrig / Normal / Hoch | `ALT_LEVELS`, `settings.alt` | |
| Zeitraffer | Warp (1×, 2×, 3×, 10×) | |
| Runden | `s.laps` | Umläufe auf Orbit-Leveln |

## Lageregler

| UI-Begriff | Code-ID | Hinweis |
|---|---|---|
| Lageregler | `s.sas` | „SAS“ im Code |
| Halten / Stabil | `hold` | |
| Bremsen / Retrograd | `retro` | früher „Retro“ |
| Landen | `retro2` | früher „Retro 2“ |
| Senkrecht | `up` | nicht mehr wählbar |
| Aus | `s.sas === false` | Aktion `sas:off`; einen Zustand `off` gibt es nicht |
| Seite | `side` | Seitenburn (`trackMiss`) |
| Ziel | `target` (einfach), `tgt` (realistisch) | Annäherung an Modul (`targetRel`) |
| Prograd, Normal, Antinormal, Radial außen/innen, Anti-Ziel | `pro`, `nrm`, `anrm`, `radout`, `radin`, `atgt` | nur „Realistisch“ (`REAL_MODES`) |
| Einfach / Realistisch | `settings.realistic` | |
| Feinregelung von Hand / automatisch | `settings.autoFine` | Deorbit-Drosselung |
| Hinweise | `settings.hints` | |

## Lander und Bauteile

| UI-Begriff | Code-Bezeichner |
|---|---|
| Slot | `BUILD_SLOTS`: `capsule`, `engine`, `tanks`, `solar`, `battery`, `chute`, `shield`, `legs` |
| Standard-Lander | `DEFAULT_BUILD` |
| Kapsel: Zweisitzer / Standard / Gepanzert / Habitat | `duo` / `std` / `armored` / `hab` |
| Triebwerk: Mini / Effizient / Standard / Stark / Bündel | `mini` / `eco` / `std` / `strong` / `cluster` |
| Tanks: Mini / Klein / Standard / Groß / Riesig | `mini` / `small` / `std` / `large` / `huge` |
| Landebeine: Leicht / Standard / Breit / Gefedert | `light` / `std` / `wide` / `heavy` |
| Hitzeschild: Leicht / Standard | `light` / `shield` |
| Schild ab (Abwurf) | Aktion `shield`, `jettison`, `s.dropped` |
| Teil verloren (verglüht) | `s.lost` |
| Entwürfe | gespeicherte Designs (`crashland.designs`) |
| Frachtkern | `CARGO_CORE`, `build.payload` |

## Basis, Fracht, Karriere

| UI-Begriff | Code-ID |
|---|---|
| Funkbake | `beacon` |
| Solarfarm | `solar` |
| Treibstoffdepot | `depot` |
| Forschungsstation | `lab` |
| Rover | `rover` |
| Raffinerie | `refinery` |
| Rückkehrrakete | `rocket` |
| Crew-Habitat | `crew` |
| Treibstoff-Nachschub / Ersatzteile / Messgeräte / Crew-Wechsel | `fuel` / `parts` / `science` / `crewswap` |
| Nah / Weit (Ring) | `RINGS.near` / `RINGS.far` |
| Versorgungsvertrag | `contracts`, `mission.contract` |
| Frachtzustand intakt / beschädigt / verloren | `s.cargo`: `intact` / `damaged` / `lost` |
| Missionsergebnis | `mission.result`: `intact`, `damaged`, `far`, `lost` |
| Prämie | `FEES` |
| Bergung Lander | `RECOVER` |
| Notkredit, Kredit | `LOAN`, `debt` |
| Forschung, Forschungspunkte 🔬 | `RESEARCH`, `sp` („science points“) |
| Forschungszweige Antrieb / Tanks / Energie / Landung / Hitzeschutz | `drive` / `tanks` / `power` / `land` / `heat` |

## Rettung

| UI-Begriff | Code-ID |
|---|---|
| Fähre Pelikan / Kestrel / Bulldog / Albatros | `shuttle` / `kestrel` / `brick` / `leaky` |
| Parkbahn / Station / Hoher Orbit / Spät abgedockt / Absturzbahn / Einfangbahn / Modul im Orbit | `low` / `station` / `high` / `late` / `falling` / `aero` / `module` |
| Leicht / Mittel / Schwer | `LEVELS` 0 / 1 / 2 |
| Versorgungsmodul | `ORBIT_OBJECTS.module` |
| Treffplan | `meetPlan`, Aktion `plan:k` |
| Begegnung | `closestApproach` |

## Stolperfallen

- Der Speicherschlüssel für den **Startmodus** heißt `crashland.orbit` (historisch), enthält aber `'0'`, `'1'`, `'base'`, `'rescue'`.
- „Solar“ ist doppelt belegt: Builder-Slot `solar` (Paneele) und Basis-Modul `solar` (Solarfarm).
- „Standard“ beim Hitzeschild hat die ID `shield`, nicht `std`; der Standard-Lander hat **keinen** Schild.
- „crew“ ist Modultyp (Crew-Habitat) und zugleich die Crew-Liste eines Flugs (`s.crew`).
- „drift“ ist Planetenwert (Startversatz je Wind), Einstellung (Anflug seitlich) und Messgröße (Horizontalgeschwindigkeit).
