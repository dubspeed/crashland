// GLSL: the uniforms and the varying of the planet relief (set up in terrain-material.ts).
// Declarations only. First part of MOON_GLSL (concatenated in glsl.ts).

/** MOON_GLSL fragment: uniforms and the colour varying */
export const MOON_UNIFORMS_GLSL = /* glsl */ `
uniform float uR;
uniform float uEdge;
uniform float uSite;
uniform vec4 uPads[2];   // approach side pads: x, z, radius (0 = none), ground height h0
uniform float uPadS[2];  // 1 = a rock pillar under the pad
uniform float uRough;    // rough ground between the pads
uniform vec3 uC1;
uniform vec3 uC2;
uniform float uStyle;
uniform float uMount;
uniform float uCraterK;
uniform vec4 uArcN[4];   // n.xyz, width
uniform vec4 uArcC[4];   // c.xyz, cos(half length)
uniform vec4 uArcT[4];   // t.xyz, depth
uniform float uArcM[4];  // meander amplitude
uniform vec4 uVol;       // dir.xyz, base radius (0 = none)
uniform vec4 uVolP;      // height, caldera radius, caldera depth
uniform vec4 uHero;      // dir.xyz, radius (0 = none)
uniform float uHeroD;
varying vec3 vMoonCol;
`;
