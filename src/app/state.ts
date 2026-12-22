// The app's shared mutable state in one place: `app` (screen, flight, lander, menus, missions) and the objects that
// live as long as the page (`cam`, `input`, `keys`, `touch`). Any app module may read and write it; no functions
// with side effects here, no DOM. Values the player keeps are read from storage once, at load, and written back
// where they change. State only one module needs stays private in that module.
import * as S from '../sim/index.ts';
import { KEYS, loadText } from './storage.ts';
import type { Build, Planet, Settings, SimState } from './sim-types.ts';
import type { CamState, EditMission, FlightRecord, Mission, Mode, PilotInput, Rescue, StartMode, TouchState } from './types.ts';

/** camera views the player can switch between: id -> name (German UI) */
export const VIEWS: Partial<Record<CamState['view'], string>> = { chase: 'Lander', target: 'Ziel' }; // (the oblique and top views are still in the camera code)

const savedWind = Math.min(S.WIND_LEVELS.length - 1, Math.max(0, +loadText(KEYS.wind)! || 0));

// difficulty settings besides the wind (start menu, remembered)
const settings: Settings = { ...S.DEFAULT_SETTINGS, realistic: true }; // (new players: the realistic attitude modes; saved settings win)
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEYS.settings) || '{}')); } catch { /* defaults */ }

let build: Build = { ...S.DEFAULT_BUILD };
try { build = S.normalizeBuild(JSON.parse(localStorage.getItem(KEYS.build) || '{}')); } catch { /* defaults */ }

export const app = {
  // ---------- what is on screen ----------
  mode: 'menu' as Mode,
  /** the planet drawn and flown on */
  planet: S.PLANETS[0] as Planet,
  /** the current flight; in the menu the lander parked on the pad */
  s: S.createState(S.PLANETS[0]) as SimState,
  /** s of real time since the page loaded (frames capped at 50 ms) */
  time: 0,
  /** s until the result button shows after the end of a flight */
  endTimer: 0,

  // ---------- menu choices ----------
  /** start: from the approach (normal levels) or from orbit; remembered */
  startMode: (loadText(KEYS.startMode) ?? '0') as StartMode,
  /** index into S.WIND_LEVELS */
  windLevel: savedWind,
  settings,
  /** 'career': money and research count; 'sandbox': everything free */
  economy: loadText(KEYS.economy) ?? 'career',

  // ---------- lander ----------
  /** the player's lander for free flights */
  build,
  /** mission briefing open in the builder: which mission, and its lander */
  editMission: null as EditMission | null,
  missionBuild: null as Build | null,
  /** the planet of an open approach briefing, and its empty slots (Leeren, or a part tapped off) */
  approachP: null as Planet | null,
  approachOpen: new Set<string>(),

  // ---------- the flight's mission ----------
  mission: null as Mission | null,
  rescue: null as Rescue | null,

  // ---------- flight controls and aids ----------
  /** RCS mode (docking): the pad slides the lander, the lever moves it forward / back */
  rcsMode: false,
  /** time warp factor chosen by the player (WARPS in warp.ts) */
  warp: 1,
  /** extra time factor for tests (?speed=, 1..50) */
  timeScale: Math.max(1, Math.min(50, +new URLSearchParams(location.search).get('speed')! || 1)),
  /** app.time of the last ground track redraw, null = no track shown */
  trackAt: null as number | null,
  /** centre-of-mass marker and thrust axis: off by default, C (desktop) switches it, remembered */
  showCom: loadText(KEYS.com) === '1',

  // ---------- recording and tests ----------
  /** the current flight's record (recording.ts) */
  rec: null as FlightRecord | null,
  /** the seed of the next flight (tests), null = random */
  forceSeed: null as number | null,
  /** optional (state, act) => {thrust, rcs}, used by automated tests */
  autopilot: null as ((s: SimState, act: (name: string) => unknown) => Partial<PilotInput> | null | undefined) | null,
};

/** the pilot's controls, filled every frame (input/read-input.ts) and passed to the sim */
export const input: PilotInput = { thrust: false, rcs: 0, limitDir: 0 };
/** KeyboardEvent.code of every key held down */
export const keys = new Set<string>();
/** the touch controls held right now */
export const touch: TouchState = { lever: false, px: 0, py: 0 };
/** the flight camera */
export const cam: CamState = { yaw: 0.35, pitch: 0, dist: 28, shake: 0, view: 'chase' };
{ const v = loadText(KEYS.view) as CamState['view']; if (VIEWS[v]) cam.view = v; }

/** the briefing (fly-over of the base) is showing: the flight waits */
export const inBriefing = () => cam.fly !== null && cam.fly !== undefined;
/** the mission's cargo was delivered (intact or damaged) */
export const delivered = () => !!app.mission && (app.mission.result === 'intact' || app.mission.result === 'damaged');
