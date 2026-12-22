// Level-of-detail constants of the CDLOD terrain, used by the tile grid, the quadtree and the shader.
// Data only.

// ---- rendering: CDLOD on a cube sphere, one instanced draw call ----
// Every tile is the same N x N grid; per instance: cube face, corner (u, v), size in face units and size in
// metres. Tiles are fixed to the moon (nothing swims). A tile is split when the camera comes within
// K/2 tile sizes; inside a tile, odd grid vertices slide onto their even neighbours as the camera
// distance approaches K tile sizes (geomorphing), so at a split the new tile starts out exactly as
// coarse as its parent and refines smoothly.
/** grid cells per tile */
export const N = 8;
/** LOD range = K * tile size */
export const K = 5;
/** tile instances per frame, at most */
export const MAX_TILES = 1500;
/** metres: finest tile (2 m cells) */
export const MIN_TILE = 16;
