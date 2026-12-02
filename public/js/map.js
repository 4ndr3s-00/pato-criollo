// Mapas de combate:
// 1. "PLAZA CHIMBA" (960x540): mapa clasico compacto ideal para duelos de 2 jugadores (3 plataformas).
// 2. "TERRAZA MEDALLO" (1280x720): mapa grande para 3-6 jugadores con 6 plataformas atravesables hacia abajo, cobertura y armaduras.

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;

export const MAPS = {
  plaza_chimba: {
    id: "plaza_chimba",
    name: "PLAZA CHIMBA",
    subtitle: "Clasico (2-6P) · 3 Plataformas · Armadura Central",
    width: 960,
    height: 540,
    floorY: 492,
    theme: "plaza",
    solids: [
      { x: 0, y: 492, w: 960, h: 48, kind: "floor" },
      { x: 0, y: 0, w: 28, h: 540, kind: "wall" },
      { x: 932, y: 0, w: 28, h: 540, kind: "wall" },
      { x: 0, y: 0, w: 960, h: 24, kind: "ceiling" },
      { x: 185, y: 448, w: 52, h: 44, kind: "obstacle_crate" },
      { x: 444, y: 432, w: 72, h: 60, kind: "obstacle_brick" },
      { x: 723, y: 448, w: 52, h: 44, kind: "obstacle_crate" },
    ],
    platforms: [
      { x: 92, y: 376, w: 210, h: 14, kind: "platform", label: "IZQ" },
      { x: 658, y: 376, w: 210, h: 14, kind: "platform", label: "DER" },
      { x: 345, y: 266, w: 270, h: 14, kind: "platform", label: "ALTA" },
    ],
    spawns: [
      { x: 112, y: 492, dir: 1 },
      { x: 848, y: 492, dir: -1 },
      { x: 150, y: 376, dir: 1 },
      { x: 810, y: 376, dir: -1 },
      { x: 372, y: 266, dir: 1 },
      { x: 588, y: 266, dir: -1 },
    ],
    weaponSpawners: [
      { x: 415, y: 266, intervalTicks: 340 },
      { x: 545, y: 266, intervalTicks: 340 },
      { x: 256, y: 376, intervalTicks: 400 },
      { x: 704, y: 376, intervalTicks: 400 },
      { x: 278, y: 492, intervalTicks: 420 },
      { x: 682, y: 492, intervalTicks: 420 },
    ],
    armorSpawners: [
      { x: 480, y: 432, intervalTicks: 720 },
    ],
    destructibleCrates: [
      { x: 320, y: 460, w: 32, h: 32, hp: 2 },
      { x: 608, y: 460, w: 32, h: 32, hp: 2 },
    ],
  },

  terraza_medallo: {
    id: "terraza_medallo",
    name: "TERRAZA MEDALLO",
    subtitle: "Grande (3-6P) · 6 Plataformas multinivel · 2 Armaduras",
    width: 1280,
    height: 720,
    floorY: 672,
    theme: "terraza",
    solids: [
      { x: 0, y: 672, w: 1280, h: 48, kind: "floor" },
      { x: 0, y: 0, w: 28, h: 720, kind: "wall" },
      { x: 1252, y: 0, w: 28, h: 720, kind: "wall" },
      { x: 0, y: 0, w: 1280, h: 24, kind: "ceiling" },
      // Obstaculos de cobertura en piso
      { x: 220, y: 628, w: 54, h: 44, kind: "obstacle_crate" },
      { x: 460, y: 612, w: 62, h: 60, kind: "obstacle_brick" },
      { x: 758, y: 612, w: 62, h: 60, kind: "obstacle_brick" },
      { x: 1006, y: 628, w: 54, h: 44, kind: "obstacle_crate" },
    ],
    // 6 plataformas en 3 niveles (todas atravesables hacia abajo al agacharse)
    platforms: [
      { x: 88, y: 562, w: 230, h: 14, kind: "platform", label: "BAJA IZQ" },
      { x: 525, y: 562, w: 230, h: 14, kind: "platform", label: "BAJA CEN" },
      { x: 962, y: 562, w: 230, h: 14, kind: "platform", label: "BAJA DER" },
      { x: 270, y: 452, w: 250, h: 14, kind: "platform", label: "MED IZQ" },
      { x: 760, y: 452, w: 250, h: 14, kind: "platform", label: "MED DER" },
      { x: 485, y: 342, w: 310, h: 14, kind: "platform", label: "ALTA" },
    ],
    spawns: [
      { x: 120, y: 672, dir: 1 },
      { x: 1160, y: 672, dir: -1 },
      { x: 350, y: 452, dir: 1 },
      { x: 930, y: 452, dir: -1 },
      { x: 255, y: 562, dir: 1 },
      { x: 1025, y: 562, dir: -1 },
    ],
    weaponSpawners: [
      { x: 180, y: 562, intervalTicks: 340 },
      { x: 1100, y: 562, intervalTicks: 340 },
      { x: 395, y: 452, intervalTicks: 360 },
      { x: 885, y: 452, intervalTicks: 360 },
      { x: 550, y: 342, intervalTicks: 320 },
      { x: 730, y: 342, intervalTicks: 320 },
    ],
    armorSpawners: [
      { x: 640, y: 562, intervalTicks: 660 },
      { x: 640, y: 342, intervalTicks: 660 },
    ],
    destructibleCrates: [
      { x: 345, y: 640, w: 32, h: 32, hp: 2 },
      { x: 903, y: 640, w: 32, h: 32, hp: 2 },
      { x: 624, y: 640, w: 32, h: 32, hp: 2 },
      { x: 472, y: 420, w: 32, h: 32, hp: 2 },
      { x: 776, y: 420, w: 32, h: 32, hp: 2 },
    ],
  },
};

export const MAP_DATA = MAPS.plaza_chimba;

export function getMapById(id) {
  return MAPS[id] || MAPS.plaza_chimba;
}
