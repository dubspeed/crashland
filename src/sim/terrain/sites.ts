// The landing sites: names and icons of the land shapes around the pad. Their heights are in
// terrain/height.ts siteHeight (order of SITE_IDS = the numbers used there and in the renderer).

/** a landing site: name (German UI) and icon */
export interface Site { name: string; icon: string }

// ---------- landing sites: the shape of the land around the pad (the pad itself stays flat) ----------
export const SITES: Record<string, Site> = {
  plain: { name: 'Ebene', icon: '▬' },
  crater: { name: 'Krater', icon: '◡' }, // pad on a crater floor, walls ~95 m high around it
  mesa: { name: 'Plateau', icon: '⏏' }, // pad on a mesa, a 65 m cliff beyond 150 m
  canyon: { name: 'Schlucht', icon: '⋁' }, // a 55 m deep gorge 110 m past the pad (overshoot)
};
export const SITE_IDS = Object.keys(SITES);
