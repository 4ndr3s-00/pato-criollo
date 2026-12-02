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

  muralla_caribe: {
    id: "muralla_caribe",
    name: "MURALLA HEROICA",
    subtitle: "Cartagena (2-6P) · Baluartes y Torre Alta · 2 Armaduras",
    width: 1180,
    height: 660,
    floorY: 612,
    theme: "muralla",
    solids: [
      { x: 0, y: 612, w: 1180, h: 48, kind: "floor" },
      { x: 0, y: 0, w: 28, h: 660, kind: "wall" },
      { x: 1152, y: 0, w: 28, h: 660, kind: "wall" },
      { x: 0, y: 0, w: 1180, h: 24, kind: "ceiling" },
      { x: 240, y: 568, w: 52, h: 44, kind: "obstacle_crate" },
      { x: 430, y: 552, w: 60, h: 60, kind: "obstacle_brick" },
      { x: 690, y: 552, w: 60, h: 60, kind: "obstacle_brick" },
      { x: 888, y: 568, w: 52, h: 44, kind: "obstacle_crate" },
    ],
    platforms: [
      { x: 88, y: 504, w: 240, h: 14, kind: "platform", label: "BAJA IZQ" },
      { x: 475, y: 504, w: 230, h: 14, kind: "platform", label: "PUENTE" },
      { x: 852, y: 504, w: 240, h: 14, kind: "platform", label: "BAJA DER" },
      { x: 210, y: 396, w: 250, h: 14, kind: "platform", label: "BALUARTE IZQ" },
      { x: 720, y: 396, w: 250, h: 14, kind: "platform", label: "BALUARTE DER" },
      { x: 440, y: 288, w: 300, h: 14, kind: "platform", label: "TORRE ALTA" },
    ],
    spawns: [
      { x: 110, y: 612, dir: 1 },
      { x: 1070, y: 612, dir: -1 },
      { x: 175, y: 504, dir: 1 },
      { x: 1005, y: 504, dir: -1 },
      { x: 335, y: 396, dir: 1 },
      { x: 845, y: 396, dir: -1 },
    ],
    weaponSpawners: [
      { x: 265, y: 504, intervalTicks: 340 },
      { x: 915, y: 504, intervalTicks: 340 },
      { x: 265, y: 396, intervalTicks: 350 },
      { x: 915, y: 396, intervalTicks: 350 },
      { x: 505, y: 288, intervalTicks: 320 },
      { x: 675, y: 288, intervalTicks: 320 },
    ],
    armorSpawners: [
      { x: 590, y: 504, intervalTicks: 660 },
      { x: 590, y: 288, intervalTicks: 660 },
    ],
    destructibleCrates: [
      { x: 574, y: 580, w: 32, h: 32, hp: 2 },
      { x: 345, y: 580, w: 32, h: 32, hp: 2 },
      { x: 803, y: 580, w: 32, h: 32, hp: 2 },
      { x: 488, y: 472, w: 32, h: 32, hp: 2 },
    ],
  },

  calle_cali: {
    id: "calle_cali",
    name: "CALLEJON SALSA",
    subtitle: "Cali (2-6P) · Pista Central y Doble Tarima · 2 Armaduras",
    width: 1240,
    height: 680,
    floorY: 632,
    theme: "cali",
    solids: [
      { x: 0, y: 632, w: 1240, h: 48, kind: "floor" },
      { x: 0, y: 0, w: 28, h: 680, kind: "wall" },
      { x: 1212, y: 0, w: 28, h: 680, kind: "wall" },
      { x: 0, y: 0, w: 1240, h: 24, kind: "ceiling" },
      { x: 250, y: 588, w: 54, h: 44, kind: "obstacle_crate" },
      { x: 470, y: 572, w: 60, h: 60, kind: "obstacle_brick" },
      { x: 710, y: 572, w: 60, h: 60, kind: "obstacle_brick" },
      { x: 936, y: 588, w: 54, h: 44, kind: "obstacle_crate" },
    ],
    platforms: [
      { x: 74, y: 524, w: 170, h: 14, kind: "platform", label: "ESCALON IZQ" },
      { x: 350, y: 524, w: 540, h: 14, kind: "platform", label: "PISTA CENTRAL" },
      { x: 996, y: 524, w: 170, h: 14, kind: "platform", label: "ESCALON DER" },
      { x: 150, y: 416, w: 280, h: 14, kind: "platform", label: "BALCON IZQ" },
      { x: 810, y: 416, w: 280, h: 14, kind: "platform", label: "BALCON DER" },
      { x: 340, y: 308, w: 230, h: 14, kind: "platform", label: "TARIMA IZQ" },
      { x: 670, y: 308, w: 230, h: 14, kind: "platform", label: "TARIMA DER" },
    ],
    spawns: [
      { x: 115, y: 632, dir: 1 },
      { x: 1125, y: 632, dir: -1 },
      { x: 430, y: 524, dir: 1 },
      { x: 810, y: 524, dir: -1 },
      { x: 220, y: 416, dir: 1 },
      { x: 1020, y: 416, dir: -1 },
    ],
    weaponSpawners: [
      { x: 159, y: 524, intervalTicks: 340 },
      { x: 1081, y: 524, intervalTicks: 340 },
      { x: 340, y: 416, intervalTicks: 350 },
      { x: 900, y: 416, intervalTicks: 350 },
      { x: 455, y: 308, intervalTicks: 320 },
      { x: 785, y: 308, intervalTicks: 320 },
    ],
    armorSpawners: [
      { x: 620, y: 524, intervalTicks: 660 },
      { x: 620, y: 632, intervalTicks: 660 },
    ],
    destructibleCrates: [
      { x: 365, y: 600, w: 32, h: 32, hp: 2 },
      { x: 843, y: 600, w: 32, h: 32, hp: 2 },
      { x: 255, y: 384, w: 32, h: 32, hp: 2 },
      { x: 953, y: 384, w: 32, h: 32, hp: 2 },
    ],
  },
};

export const MAP_ORDER = ["plaza_chimba", "terraza_medallo", "muralla_caribe", "calle_cali"];

export function getRotationOrder(playerCount = 2) {
  return playerCount >= 3
    ? ["terraza_medallo", "muralla_caribe", "calle_cali", "plaza_chimba"]
    : MAP_ORDER.slice();
}

export const MAP_DATA = MAPS.plaza_chimba;

export function getMapById(id) {
  return MAPS[id] || MAPS.plaza_chimba;
}
