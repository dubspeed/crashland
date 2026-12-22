// What the crew says (German): speaker and text per event. Data only.
// Main entry point: LINES.

/** [speaker id, text] */
export type Line = readonly [who: string, text: string];
type PerPerson = Record<string, string>;
interface Lines {
  start: Line; float: Line; ignite: Line; brake: Line; fuel: Line; power: Line;
  chuteOpen: Line; chuteUseless: Line; chuteTorn: Line; chuteCut: Line; heat: Line;
  land0: Line; land1: Line; land2: Line;
  overG: PerPerson; dark: PerPerson; wake: PerPerson;
  out: Record<string, Line>; lost: Record<string, Line>;
}

/** Every line the crew can say; {p} is the planet name. */
export const LINES: Lines = {
  start: ['kira', 'Abstieg beginnt. Alle angeschnallt?'],
  float: ['ines', 'Schwerelos! Meine Haare…'],
  ignite: ['kira', 'Zündung!'],
  overG: { kira: 'Halte… durch…', bo: 'Ächz! Zu viel G!', ines: 'Uff… das drückt!', juno: 'Puls bei 160…' },
  dark: { kira: 'Mir wird schwarz vor Augen…', bo: 'Ich seh nur noch grau…', ines: 'Mir wird schwarz…', juno: 'Tunnelblick… nicht gut…' },
  out: { kira: ['bo', 'Kira?! KIRA! Wach auf!'], bo: ['ines', 'Bo ist weg!'], ines: ['bo', 'Ines ist ohnmächtig!'], juno: ['kira', 'Juno ist weggetreten!'] },
  wake: { kira: 'Was… bin wieder da!', bo: 'Wo… was ist passiert?', ines: 'Hab ich was verpasst?', juno: 'Okay… Vitalwerte stabil.' },
  brake: ['bo', 'BREMSEN!!'],
  fuel: ['bo', 'Tank fast leer!'],
  power: ['bo', 'Strom weg! Pumpen aus!'],
  chuteOpen: ['kira', 'Schirm offen!'],
  chuteUseless: ['ines', 'Ein Fallschirm. Ohne Luft. Netter Versuch.'],
  chuteTorn: ['bo', 'Der Schirm ist gerissen! Wir waren zu schnell!'],
  chuteCut: ['kira', 'Schirm abgeworfen.'],
  heat: ['bo', 'Die Solarpaneele glühen! Einklappen!'],
  lost: { solarL: ['bo', 'Solarpaneel links weggeschmolzen!'], solarR: ['bo', 'Solarpaneel rechts weggeschmolzen!'],
    tankL: ['kira', 'Tank links explodiert!'], tankR: ['kira', 'Tank rechts explodiert!'], chute: ['ines', 'Der Fallschirm ist verbrannt!'],
    computer: ['bo', 'Bordcomputer ist hin!'], battery: ['bo', 'Batterien durchgebrannt!'], legs: ['kira', 'Die Landebeine… sind weg.'],
    frame: ['bo', 'Der Rahmen bricht!'], engine: ['bo', 'Triebwerk weg!'], capsule: ['ines', 'Die Kapsel!'] },
  land0: ['kira', 'Butterweich. Willkommen auf {p}!'],
  land1: ['kira', 'Gelandet. Etwas holprig.'],
  land2: ['bo', 'Das Fahrwerk… das gibt Ärger mit der Werft.'],
};
