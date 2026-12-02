// Mapa unico de combate: "PLAZA CHIMBA" (960x540)
// Incluye suelo, paredes, 3 plataformas atravesables desde abajo, obstaculos de cobertura y 4 spawners de armas.

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;

export const MAP_DATA = {
  id: "plaza_chimba",
  name: "PLAZA CHIMBA",
  subtitle: "3 Plataformas · Cobertura de Barrio",
  floorY: 492,
  solids: [
    // Suelo y bordes de arena
    { x: 0, y: 492, w: 960, h: 48, kind: "floor" },
    { x: 0, y: 0, w: 28, h: 540, kind: "wall" },
    { x: 932, y: 0, w: 28, h: 540, kind: "wall" },
    { x: 0, y: 0, w: 960, h: 24, kind: "ceiling" },
    // Obstaculos solidos de cobertura en el piso
    { x: 185, y: 448, w: 52, h: 44, kind: "obstacle_crate" },
    { x: 444, y: 432, w: 72, h: 60, kind: "obstacle_brick" },
    { x: 723, y: 448, w: 52, h: 44, kind: "obstacle_crate" },
  ],
  // Exactamente 3 plataformas elevadas
  platforms: [
    { x: 92, y: 376, w: 210, h: 14, kind: "platform", label: "IZQ" },
    { x: 658, y: 376, w: 210, h: 14, kind: "platform", label: "DER" },
    { x: 345, y: 266, w: 270, h: 14, kind: "platform", label: "ALTA" },
  ],
  // Posiciones iniciales justas para 2, 3 o 4 jugadores
  spawns: [
    { x: 112, y: 492, dir: 1 },
    { x: 848, y: 492, dir: -1 },
    { x: 196, y: 376, dir: 1 },
    { x: 764, y: 376, dir: -1 },
  ],
  // 4 pedestales donde nacen y reaparecen armas
  weaponSpawners: [
    { x: 480, y: 432, intervalTicks: 300 },
    { x: 480, y: 266, intervalTicks: 360 },
    { x: 256, y: 376, intervalTicks: 420 },
    { x: 704, y: 376, intervalTicks: 420 },
  ],
  // Cajas destructibles de madera que dan cobertura temporal
  destructibleCrates: [
    { x: 320, y: 460, w: 32, h: 32, hp: 2 },
    { x: 608, y: 460, w: 32, h: 32, hp: 2 },
  ],
};
