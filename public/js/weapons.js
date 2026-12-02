// Arsenal variado estilo Duck Game + sabor colombiano (17 armas distintas) + Armadura tactica.
// Las balas estandar son pixeles de alto contraste que pulsan entre amarillo y rojo.

export const WEAPONS = {
  pistola: {
    id: "pistola",
    name: "PISTOLA 9MM",
    shortName: "9MM",
    ammo: 12,
    cooldown: 11,
    speed: 14,
    spread: 0.03,
    recoil: 1.8,
    pelletCount: 1,
    bulletType: "pixel",
    auto: false,
    muzzleX: 14,
    muzzleY: -3,
    color: "#94a3b8",
  },
  pistola_doble: {
    id: "pistola_doble",
    name: "DUAL AKIMBO",
    shortName: "DUAL",
    ammo: 18,
    cooldown: 8,
    speed: 14.5,
    spread: 0.09,
    recoil: 2.0,
    pelletCount: 2,
    bulletType: "pixel",
    auto: false,
    muzzleX: 16,
    muzzleY: -3,
    color: "#e2e8f0",
  },
  escopeta: {
    id: "escopeta",
    name: "ESCOPETA",
    shortName: "ESCOP",
    ammo: 4,
    cooldown: 32,
    speed: 13.2,
    spread: 0.26,
    recoil: 6.4,
    pelletCount: 5,
    maxAge: 18,
    bulletType: "pellet",
    auto: false,
    muzzleX: 20,
    muzzleY: -3,
    color: "#78350f",
  },
  doble_canon: {
    id: "doble_canon",
    name: "DOBLE CANON",
    shortName: "DOBLE",
    ammo: 2,
    cooldown: 36,
    speed: 12.6,
    spread: 0.38,
    recoil: 9.2,
    pelletCount: 8,
    maxAge: 15,
    bulletType: "pellet",
    auto: false,
    muzzleX: 21,
    muzzleY: -3,
    color: "#713f12",
  },
  subfusil: {
    id: "subfusil",
    name: "METRALLETA",
    shortName: "UZI",
    ammo: 26,
    cooldown: 5,
    speed: 13,
    spread: 0.14,
    recoil: 1.4,
    pelletCount: 1,
    bulletType: "pixel",
    auto: true,
    muzzleX: 15,
    muzzleY: -2,
    color: "#334155",
  },
  ametralladora: {
    id: "ametralladora",
    name: "GATLING MINIGUN",
    shortName: "MINIGUN",
    ammo: 45,
    cooldown: 3,
    speed: 14,
    spread: 0.2,
    recoil: 1.9,
    pelletCount: 1,
    bulletType: "pixel",
    auto: true,
    muzzleX: 24,
    muzzleY: -2,
    color: "#475569",
  },
  francotirador: {
    id: "francotirador",
    name: "FRANCOTIRADOR",
    shortName: "SNIPER",
    ammo: 3,
    cooldown: 40,
    speed: 28,
    spread: 0.004,
    recoil: 7.5,
    pelletCount: 1,
    bulletType: "sniper",
    piercing: true,
    laserSight: true,
    auto: false,
    muzzleX: 24,
    muzzleY: -3,
    color: "#0f172a",
  },
  lanzagranadas: {
    id: "lanzagranadas",
    name: "PAPA BOMBA",
    shortName: "PAPA",
    ammo: 4,
    cooldown: 34,
    speed: 8.8,
    spread: 0.04,
    recoil: 4.5,
    pelletCount: 1,
    bulletType: "grenade",
    fuseTicks: 95,
    auto: false,
    muzzleX: 18,
    muzzleY: -3,
    color: "#4d7c0f",
  },
  granada: {
    id: "granada",
    name: "GRANADA",
    shortName: "GRAN",
    ammo: 2,
    cooldown: 24,
    speed: 8.2,
    spread: 0.02,
    recoil: 1.0,
    pelletCount: 1,
    bulletType: "grenade",
    fuseTicks: 85,
    auto: false,
    muzzleX: 11,
    muzzleY: -2,
    color: "#15803d",
  },
  tejo: {
    id: "tejo",
    name: "TEJO EXPLOSIVO",
    shortName: "TEJO",
    ammo: 3,
    cooldown: 28,
    speed: 10.2,
    spread: 0.03,
    recoil: 2.2,
    pelletCount: 1,
    bulletType: "tejo",
    auto: false,
    muzzleX: 14,
    muzzleY: -3,
    color: "#eab308",
  },
  mina: {
    id: "mina",
    name: "MINA TRAMPA",
    shortName: "MINA",
    ammo: 2,
    cooldown: 28,
    speed: 4.6,
    spread: 0.02,
    recoil: 0.4,
    pelletCount: 1,
    bulletType: "mine",
    auto: false,
    muzzleX: 12,
    muzzleY: -2,
    color: "#dc2626",
  },
  lanzallamas: {
    id: "lanzallamas",
    name: "FOGON",
    shortName: "FUEGO",
    ammo: 36,
    cooldown: 3,
    speed: 6.4,
    spread: 0.22,
    recoil: 0.65,
    pelletCount: 1,
    bulletType: "flame",
    auto: true,
    muzzleX: 20,
    muzzleY: -2,
    color: "#dc2626",
  },
  rebotador: {
    id: "rebotador",
    name: "LASER REBOTE",
    shortName: "REBOTE",
    ammo: 6,
    cooldown: 20,
    speed: 12.5,
    spread: 0.02,
    recoil: 3.0,
    pelletCount: 1,
    bulletType: "ricochet",
    bounces: 3,
    auto: false,
    muzzleX: 18,
    muzzleY: -3,
    color: "#0284c7",
  },
  taser: {
    id: "taser",
    name: "TASER CHOCADOR",
    shortName: "TASER",
    ammo: 6,
    cooldown: 22,
    speed: 15,
    spread: 0.03,
    recoil: 1.5,
    pelletCount: 1,
    bulletType: "taser",
    auto: false,
    muzzleX: 16,
    muzzleY: -3,
    color: "#06b6d4",
  },
  machete: {
    id: "machete",
    name: "MACHETE CRIOLLO",
    shortName: "MACHETE",
    ammo: 999,
    cooldown: 18,
    speed: 0,
    spread: 0,
    recoil: -4.2,
    pelletCount: 1,
    bulletType: "melee",
    auto: false,
    muzzleX: 20,
    muzzleY: -4,
    color: "#cbd5e1",
  },
  chancla: {
    id: "chancla",
    name: "LA CHANCLA",
    shortName: "CHANCLA",
    ammo: 999,
    cooldown: 32,
    speed: 9.8,
    spread: 0.01,
    recoil: 1.2,
    pelletCount: 1,
    bulletType: "boomerang",
    auto: false,
    muzzleX: 14,
    muzzleY: -3,
    color: "#f43f5e",
  },
  volador: {
    id: "volador",
    name: "VOLADOR BAZUCA",
    shortName: "VOLADOR",
    ammo: 2,
    cooldown: 42,
    speed: 9.5,
    spread: 0.02,
    recoil: 7.0,
    pelletCount: 1,
    bulletType: "rocket",
    auto: false,
    muzzleX: 22,
    muzzleY: -3,
    color: "#b91c1c",
  },
};

export const WEAPON_POOL = Object.keys(WEAPONS);

export function pickRandomWeaponId(rng = Math.random) {
  return WEAPON_POOL[Math.floor(rng() * WEAPON_POOL.length)];
}

export function createWeaponEntity(weaponId, x, y, opts = {}) {
  const def = WEAPONS[weaponId] || WEAPONS.pistola;
  return {
    id: opts.uid || Math.random().toString(36).slice(2, 10),
    weaponId: def.id,
    ammo: opts.ammo !== undefined ? opts.ammo : def.ammo,
    x,
    y,
    vx: opts.vx || 0,
    vy: opts.vy || 0,
    angle: opts.angle || 0,
    spin: opts.spin || 0,
    dir: opts.dir || 1,
    thrownBy: opts.thrownBy ?? null,
    throwActive: Boolean(opts.throwActive),
    onGround: false,
    spawnerIndex: opts.spawnerIndex ?? null,
  };
}

export function createArmorEntity(x, y, opts = {}) {
  return {
    id: opts.uid || Math.random().toString(36).slice(2, 10),
    x,
    y,
    vx: opts.vx || 0,
    vy: opts.vy || 0,
    spawnerIndex: opts.spawnerIndex ?? null,
  };
}

export function drawArmorSprite(ctx, x, y, tick = 0) {
  ctx.save();
  ctx.translate(x, y);
  const glow = 0.25 + 0.18 * Math.sin(tick * 0.12);
  ctx.fillStyle = `rgba(56, 189, 248, ${glow.toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(0, -2, 13, 0, Math.PI * 2);
  ctx.fill();

  // Chaleco tactico azul/dorado
  ctx.fillStyle = "#0284c7";
  ctx.fillRect(-8, -9, 16, 14);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-5, -5, 10, 7);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(-8, -9, 4, 3);
  ctx.fillRect(4, -9, 4, 3);
  ctx.fillRect(-2, -3, 4, 3);
  ctx.restore();
}

/**
 * Dibuja la silueta limpia y legible de cada arma.
 */
export function drawWeaponSprite(ctx, weaponId, x, y, dir = 1, angle = 0, recoil = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(angle);
  ctx.translate(-recoil, 0);

  switch (weaponId) {
    case "pistola":
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(-2, -5, 13, 4);
      ctx.fillStyle = "#334155";
      ctx.fillRect(-2, -1, 5, 6);
      break;
    case "pistola_doble":
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-3, -6, 13, 3.5);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(-1, -2, 13, 3.5);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-2, 1, 4, 5);
      break;
    case "escopeta":
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-7, -3, 9, 5);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(0, -5, 18, 4);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(6, -1, 7, 3);
      break;
    case "doble_canon":
      ctx.fillStyle = "#713f12";
      ctx.fillRect(-8, -3, 9, 5);
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, -6, 18, 3);
      ctx.fillRect(0, -2, 18, 3);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(15, -6, 3, 7);
      break;
    case "subfusil":
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-4, -5, 15, 5);
      ctx.fillStyle = "#475569";
      ctx.fillRect(11, -4, 4, 2);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(2, 0, 3, 8);
      ctx.fillRect(-4, 0, 4, 5);
      break;
    case "ametralladora":
      ctx.fillStyle = "#334155";
      ctx.fillRect(-8, -6, 14, 9);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(6, -5, 18, 2.5);
      ctx.fillRect(6, -2, 18, 2.5);
      ctx.fillRect(6, 1, 18, 2);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-2, 3, 7, 5);
      break;
    case "francotirador":
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-8, -3, 12, 5);
      ctx.fillStyle = "#334155";
      ctx.fillRect(4, -4, 20, 3);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(2, -7, 8, 3);
      break;
    case "lanzagranadas":
      ctx.fillStyle = "#4d7c0f";
      ctx.fillRect(-6, -5, 18, 7);
      ctx.fillStyle = "#eab308";
      ctx.fillRect(4, -4, 5, 5);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-3, 2, 4, 5);
      break;
    case "granada":
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(2, -1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, -7, 4, 2);
      break;
    case "tejo":
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.ellipse(2, -1, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, -2, 4, 2);
      break;
    case "mina":
      ctx.fillStyle = "#334155";
      ctx.fillRect(-6, -2, 12, 4);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(-2, -4, 4, 2);
      break;
    case "lanzallamas":
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-6, -5, 14, 7);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(8, -4, 12, 4);
      ctx.fillStyle = "#f97316";
      ctx.fillRect(-2, 2, 8, 5);
      break;
    case "rebotador":
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(-5, -5, 16, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(9, -4, 8, 4);
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(0, -3, 6, 2);
      break;
    case "taser":
      ctx.fillStyle = "#0891b2";
      ctx.fillRect(-3, -5, 13, 5);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(10, -5, 4, 2);
      ctx.fillRect(10, -2, 4, 2);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-3, 0, 5, 5);
      break;
    case "machete":
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-5, -2, 6, 4);
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(1, -4);
      ctx.lineTo(22, -6);
      ctx.lineTo(20, 1);
      ctx.lineTo(1, 1);
      ctx.closePath();
      ctx.fill();
      break;
    case "chancla":
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(-5, -3, 14, 5);
      ctx.fillStyle = "#fda4af";
      ctx.fillRect(1, -6, 6, 3);
      break;
    case "volador":
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(-9, -6, 28, 8);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(15, -6, 4, 8);
      ctx.fillStyle = "#334155";
      ctx.fillRect(-2, 2, 4, 5);
      break;
  }

  ctx.restore();
}
