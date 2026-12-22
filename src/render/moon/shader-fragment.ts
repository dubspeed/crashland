// Fragment shader chunks patched into three's standard material: per-pixel triplanar detail normals and
// albedo from the detail texture. Text only. Entry points: FRAGMENT_COMMON_GLSL, FRAGMENT_NORMAL_GLSL.

/** replaces #include <common> in the fragment shader */
export const FRAGMENT_COMMON_GLSL = `#include <common>
varying vec3 vMoonCol;
varying vec3 vPP;
varying vec3 vPN;
uniform sampler2D uDetail;
uniform mat3 uNV;
uniform float uDetailK;
// triplanar detail at one scale: returns the normal perturbation (planet frame) and albedo offset in .w
vec4 detailAt(float scale, vec3 N, vec3 w, vec3 sg) {
  vec4 tx = texture2D(uDetail, vec2(vPP.z * sg.x, vPP.y) / scale);
  vec4 ty = texture2D(uDetail, vec2(vPP.x * sg.y, vPP.z) / scale);
  vec4 tz = texture2D(uDetail, vec2(vPP.x * sg.z, vPP.y) / scale);
  vec2 nx = tx.xy * 2.0 - 1.0, ny = ty.xy * 2.0 - 1.0, nz = tz.xy * 2.0 - 1.0;
  vec3 pert = w.x * vec3(0.0, nx.y * sg.x, nx.x) + w.y * vec3(ny.x, 0.0, ny.y * sg.y) + w.z * vec3(nz.x, nz.y * sg.z, 0.0);
  return vec4(pert, dot(vec3(tx.b, ty.b, tz.b), w) - 0.5);
}`;

/** replaces #include <normal_fragment_begin> */
export const FRAGMENT_NORMAL_GLSL = `#include <normal_fragment_begin>
  {
    // per-pixel detail: small craters and grain at two scales, fading out with distance (no shimmer)
    vec3 N = normalize(vPN);
    vec3 w = pow(abs(N), vec3(4.0)); w /= dot(w, vec3(1.0));
    vec3 sg = sign(N + 1e-6);
    float dist = length(vViewPosition);
    float f1 = smoothstep(900.0, 120.0, dist), f2 = smoothstep(16000.0, 1500.0, dist) * (0.55 + 0.45 * smoothstep(150.0, 1200.0, dist)), f3 = smoothstep(80000.0, 5000.0, dist);
    vec4 d1 = f1 > 0.0 ? detailAt(38.0, N, w, sg) : vec4(0.0);
    vec4 d2 = detailAt(330.0, N, w, sg);
    vec4 d3 = detailAt(2700.0, N, w, sg);
    vec3 np = normalize(N + (d1.xyz * f1 * 0.7 + d2.xyz * f2 * 0.7 + d3.xyz * f3 * 0.6) * uDetailK);
    normal = normalize(uNV * np);
    diffuseColor.rgb *= 1.0 + (d1.w * f1 * 0.8 + d2.w * f2 + d3.w * f3 * 0.8) * 0.55;
  }`;
