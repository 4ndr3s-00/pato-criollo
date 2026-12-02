// Motor de fisica y combate a 60 Hz fijos (sin dependencias del DOM para poder testear en Node).
import { MAP_DATA } from "./map.js";
import { getCharacterById } from "./characters.js";
import { WEAPONS, createArmorEntity, createWeaponEntity, pickRandomWeaponId } from "./weapons.js";

export const PHYS = {
  GRAVITY: 0.48,
  MAX_FALL: 11.5,
  GLIDE_MAX_FALL: 1.65,
  JUMP_VEL: -11.4,
  ACCEL_GROUND: 0.76,
  ACCEL_AIR: 0.48,
  MAX_RUN: 3.45,
  FRICTION_GROUND: 0.74,
  FRICTION_AIR: 0.92,
  COYOTE_TICKS: 6,
  JUMP_BUFFER_TICKS: 6,
  DROP_THROUGH_TICKS: 12,
  STUN_TICKS: 38,
  ARMOR_INVULN_TICKS: 24,
  ROUND_GRACE_TICKS: 84,
};

export function createRoundState(slotsConfig, map = MAP_DATA, rng = Math.random) {
  const players = slotsConfig.map((cfg, idx) => {
    const spawn = map.spawns[idx % map.spawns.length];
    const char = getCharacterById(cfg.charId);
    return {
      slotIndex: cfg.slotIndex,
      charId: char.id,
      char,
      isBot: Boolean(cfg.isBot),
      x: spawn.x,
      y: spawn.y,
      vx: 0,
      vy: 0,
      dir: spawn.dir,
      onGround: false,
      onPlatform: false,
      crouching: false,
      sliding: false,
      gliding: false,
      dead: false,
      ragdollAngle: 0,
      ragdollSpin: 0,
      coyoteTicks: 0,
      jumpBufferTicks: 0,
      dropThroughTicks: 0,
      stunTicks: 0,
      invulnTicks: 0,
      fireCooldown: 0,
      meleeSwingTicks: 0,
      recoilKick: 0,
      aimAngle: 0,
      walkPhase: 0,
      squashX: 1,
      squashY: 1,
      leanAngle: 0,
      mouthOpen: 0,
      gritoText: "",
      gritoTicks: 0,
      hatDetached: false,
      hasArmor: false,
      hitFlashTicks: 0,
      weapon: null,
      stats: { kos: 0, shots: 0, gritos: 0, thrownHits: 0 },
    };
  });

  const crates = map.destructibleCrates.map((c, idx) => ({
    id: "crate-" + idx,
    x: c.x,
    y: c.y,
    w: c.w,
    h: c.h,
    hp: c.hp,
    lootDropped: false,
    kind: "destructible",
  }));

  const spawners = map.weaponSpawners.map((sp, idx) => ({
    index: idx,
    x: sp.x,
    y: sp.y,
    intervalTicks: sp.intervalTicks,
    timerTicks: 0,
  }));

  const armorSpawners = (map.armorSpawners || []).map((sp, idx) => ({
    index: idx,
    x: sp.x,
    y: sp.y,
    intervalTicks: sp.intervalTicks || 660,
    timerTicks: 0,
  }));

  const weaponsOnGround = spawners.map((sp) =>
    createWeaponEntity(pickRandomWeaponId(rng), sp.x, sp.y - 12, { spawnerIndex: sp.index })
  );

  const armorsOnGround = armorSpawners.map((sp) =>
    createArmorEntity(sp.x, sp.y - 12, { spawnerIndex: sp.index })
  );

  return {
    tick: 0,
    map,
    players,
    crates,
    spawners,
    armorSpawners,
    weaponsOnGround,
    armorsOnGround,
    projectiles: [],
    props: [],
    particles: [],
    casings: [],
    explosions: [],
    feed: [],
    events: [],
    screenShake: 0,
    hitStopTicks: 0,
    graceTicks: -1,
    roundEnded: false,
    winnerSlot: null,
  };
}

export function getPlayerBox(p) {
  const h = p.crouching || p.dead ? 20 : 34;
  const w = 22;
  return { x: p.x - w / 2, y: p.y - h, w, h };
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tmin = 0;
  let tmax = 1;
  let hitNx = 0;
  let hitNy = 0;

  if (Math.abs(dx) < 1e-9) {
    if (x1 < rect.x || x1 > rect.x + rect.w) return null;
  } else {
    const invDx = 1 / dx;
    let t1 = (rect.x - x1) * invDx;
    let t2 = (rect.x + rect.w - x1) * invDx;
    let nx = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      nx = 1;
    }
    if (t1 > tmin) {
      tmin = t1;
      hitNx = nx;
      hitNy = 0;
    }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }

  if (Math.abs(dy) < 1e-9) {
    if (y1 < rect.y || y1 > rect.y + rect.h) return null;
  } else {
    const invDy = 1 / dy;
    let t1 = (rect.y - y1) * invDy;
    let t2 = (rect.y + rect.h - y1) * invDy;
    let ny = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      ny = 1;
    }
    if (t1 > tmin) {
      tmin = t1;
      hitNx = 0;
      hitNy = ny;
    }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }

  if (tmin < 0 || tmin > 1) return null;
  return { t: tmin, nx: hitNx, ny: hitNy };
}

function getAllSolids(state) {
  const activeCrates = state.crates.filter((c) => c.hp > 0);
  return state.map.solids.concat(activeCrates);
}

function pushFeed(state, text, color = "#f4f4f5") {
  state.feed.unshift({ text, color, ticks: 180 });
  if (state.feed.length > 4) state.feed.length = 4;
}

function spawnParticles(state, x, y, count, opts = {}, rng = Math.random) {
  const {
    colors = ["#fde047", "#ef4444"],
    speedMin = 1.2,
    speedMax = 4.6,
    lifeMin = 12,
    lifeMax = 28,
    gravity = 0.14,
    sizeMin = 2,
    sizeMax = 4.5,
  } = opts;

  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const sp = speedMin + rng() * (speedMax - speedMin);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 0.8,
      life: Math.round(lifeMin + rng() * (lifeMax - lifeMin)),
      maxLife: lifeMax,
      gravity,
      size: sizeMin + rng() * (sizeMax - sizeMin),
      color: colors[Math.floor(rng() * colors.length)],
    });
  }
}

function spawnHatProp(state, player, knockVx = 0) {
  if (player.hatDetached) return;
  player.hatDetached = true;
  state.props.push({
    kind: "hat",
    char: player.char,
    x: player.x,
    y: player.y - 30,
    vx: knockVx * 0.45 + (Math.random() - 0.5) * 3.5,
    vy: -5.5 - Math.random() * 2,
    angle: 0,
    spin: (Math.random() > 0.5 ? 1 : -1) * 0.25,
    life: 600,
  });
  state.events.push({ type: "hatPop" });
}

function maybeDropCrateLoot(state, crate, rng) {
  if (crate.hp > 0 || crate.lootDropped) return;
  crate.lootDropped = true;
  const cx = crate.x + crate.w / 2;
  const cy = crate.y + crate.h / 2;
  spawnParticles(state, cx, cy, 14, { colors: ["#b45309", "#d97706", "#78350f"] }, rng);

  if (rng() < 0.38) {
    state.armorsOnGround.push(createArmorEntity(cx, cy - 6, { vx: (rng() - 0.5) * 2, vy: -3.2 }));
  } else {
    state.weaponsOnGround.push(
      createWeaponEntity(pickRandomWeaponId(rng), cx, cy - 6, {
        vx: (rng() - 0.5) * 2.5,
        vy: -3.4,
      })
    );
  }
}

function killPlayer(state, victim, attackerSlot, impulseVx, impulseVy, rng) {
  if (victim.dead) return;
  if (victim.invulnTicks > 0) return;

  if (victim.hasArmor) {
    victim.hasArmor = false;
    victim.invulnTicks = PHYS.ARMOR_INVULN_TICKS;
    victim.hitFlashTicks = 12;
    victim.vx += impulseVx * 0.45;
    victim.vy = -4.2;
    state.screenShake = Math.max(state.screenShake, 5);
    state.props.push({
      kind: "armor_scrap",
      x: victim.x,
      y: victim.y - 20,
      vx: -Math.sign(impulseVx || 1) * 3.2,
      vy: -4.8,
      angle: 0,
      spin: 0.28,
      life: 240,
    });
    spawnParticles(state, victim.x, victim.y - 18, 16, {
      colors: ["#38bdf8", "#fde047", "#f8fafc"],
      speedMax: 5.5,
    }, rng);
    pushFeed(state, `J${victim.slotIndex} ${victim.char.name} PERDIO ARMADURA`, "#38bdf8");
    state.events.push({ type: "armorBreak" });
    return;
  }

  victim.dead = true;
  victim.hitFlashTicks = 6;
  victim.vx = impulseVx * 0.65;
  victim.vy = Math.min(-3.5, impulseVy - 3.5);
  victim.ragdollSpin = (impulseVx >= 0 ? 1 : -1) * 0.24;
  victim.mouthOpen = 0;

  spawnHatProp(state, victim, impulseVx);

  if (victim.weapon) {
    state.weaponsOnGround.push(
      createWeaponEntity(victim.weapon.weaponId, victim.x, victim.y - 16, {
        ammo: victim.weapon.ammo,
        vx: (rng() - 0.5) * 4,
        vy: -4.2,
        dir: victim.dir,
      })
    );
    victim.weapon = null;
  }

  spawnParticles(state, victim.x, victim.y - 16, 22, {
    colors: ["#ffffff", victim.char.color, "#fde047", "#ef4444"],
    speedMin: 1.5,
    speedMax: 6.2,
    lifeMin: 18,
    lifeMax: 42,
    gravity: 0.1,
  }, rng);

  if (attackerSlot !== null && attackerSlot !== undefined && attackerSlot !== victim.slotIndex) {
    const attacker = state.players.find((p) => p.slotIndex === attackerSlot);
    if (attacker) {
      attacker.stats.kos += 1;
      pushFeed(state, `${attacker.char.name} -> ${victim.char.name}`, "#fde047");
    }
  } else {
    pushFeed(state, `${victim.char.name} KO`, "#f43f5e");
  }

  state.hitStopTicks = Math.max(state.hitStopTicks, 3);
  state.screenShake = Math.max(state.screenShake, 7);
  state.events.push({ type: "ko" });
}

function triggerExplosion(state, x, y, radius, ownerSlot, rng) {
  state.explosions.push({ x, y, radius, ticks: 16, maxTicks: 16 });
  state.screenShake = Math.max(state.screenShake, 11);
  state.events.push({ type: "explosion" });

  spawnParticles(state, x, y, 30, {
    colors: ["#fef08a", "#f97316", "#ef4444", "#ffffff"],
    speedMin: 2.2,
    speedMax: 7.5,
    lifeMin: 14,
    lifeMax: 34,
    gravity: 0.08,
    sizeMin: 3,
    sizeMax: 6.5,
  }, rng);

  for (const crate of state.crates) {
    if (crate.hp <= 0) continue;
    const cx = crate.x + crate.w / 2;
    const cy = crate.y + crate.h / 2;
    if (Math.hypot(cx - x, cy - y) <= radius + 16) {
      crate.hp = 0;
      maybeDropCrateLoot(state, crate, rng);
    }
  }

  for (const p of state.players) {
    if (p.dead) continue;
    const px = p.x;
    const py = p.y - 16;
    const dist = Math.hypot(px - x, py - y);
    if (dist <= radius) {
      const nx = dist > 0.1 ? (px - x) / dist : 0;
      const ny = dist > 0.1 ? (py - y) / dist : -1;
      killPlayer(state, p, ownerSlot, nx * 9.5, ny * 8.5, rng);
    }
  }
}

function deflectProjectilesWithMachete(state, p, rng) {
  const reachBox = {
    x: p.dir === 1 ? p.x : p.x - 40,
    y: p.y - 34,
    w: 40,
    h: 34,
  };
  for (const b of state.projectiles) {
    if (b.ownerSlot === p.slotIndex && b.age < 4) continue;
    if (
      b.type !== "grenade" &&
      b.type !== "mine" &&
      b.x >= reachBox.x &&
      b.x <= reachBox.x + reachBox.w &&
      b.y >= reachBox.y &&
      b.y <= reachBox.y + reachBox.h
    ) {
      b.vx = -b.vx * 1.15;
      b.vy = -b.vy * 1.15;
      b.ownerSlot = p.slotIndex;
      state.events.push({ type: "deflect" });
      spawnParticles(state, b.x, b.y, 7, { colors: ["#ffffff", "#38bdf8", "#fde047"] }, rng);
    }
  }
  return reachBox;
}

function fireWeapon(state, p, rng) {
  const held = p.weapon;
  if (!held) return;
  const def = WEAPONS[held.weaponId];
  if (!def) return;
  if (p.fireCooldown > 0) return;

  if (held.ammo <= 0) {
    p.fireCooldown = 10;
    state.events.push({ type: "emptyClick" });
    return;
  }

  if (def.id !== "machete" && def.id !== "chancla") {
    held.ammo -= 1;
  }
  p.fireCooldown = def.cooldown;
  p.recoilKick = 6;
  p.stats.shots += 1;

  const baseAngle = p.dir === 1 ? p.aimAngle : Math.PI - p.aimAngle;
  const shoulderX = p.x + p.dir * 3;
  const shoulderY = p.y - (p.crouching ? 11 : 18);
  let mx = shoulderX + Math.cos(baseAngle) * def.muzzleX;
  let my = shoulderY + Math.sin(baseAngle) * def.muzzleX + def.muzzleY;

  const solids = getAllSolids(state);
  let barrelHit = null;
  let barrelBestT = 2;
  for (const s of solids) {
    const hit = segmentIntersectsRect(shoulderX, shoulderY, mx, my, s);
    if (hit && hit.t < barrelBestT) {
      barrelBestT = hit.t;
      barrelHit = { s, hit };
    }
  }
  if (barrelHit) {
    mx = shoulderX + (mx - shoulderX) * Math.max(0, barrelBestT - 0.05);
    my = shoulderY + (my - shoulderY) * Math.max(0, barrelBestT - 0.05);
  }

  p.vx -= Math.cos(baseAngle) * def.recoil * 0.55;
  state.events.push({ type: "shoot", weaponId: def.id });

  if (def.bulletType === "melee") {
    p.meleeSwingTicks = 10;
    p.vx += p.dir * 1.6;
    const reachBox = deflectProjectilesWithMachete(state, p, rng);

    for (const crate of state.crates) {
      if (crate.hp > 0 && rectsOverlap(reachBox, crate)) {
        crate.hp -= 1;
        maybeDropCrateLoot(state, crate, rng);
      }
    }

    for (const target of state.players) {
      if (target.dead || target.slotIndex === p.slotIndex) continue;
      if (rectsOverlap(reachBox, getPlayerBox(target))) {
        killPlayer(state, target, p.slotIndex, p.dir * 8.5, -4, rng);
      }
    }
    return;
  }

  if (def.bulletType === "boomerang") {
    p.weapon = null; // La chancla sale volando y regresa
    state.projectiles.push({
      type: "boomerang",
      x: mx,
      y: my,
      prevX: mx,
      prevY: my,
      vx: Math.cos(baseAngle) * def.speed,
      vy: Math.sin(baseAngle) * def.speed,
      ownerSlot: p.slotIndex,
      age: 0,
      maxAge: 220,
      returning: false,
      angle: 0,
      bouncesLeft: 1,
    });
    return;
  }

  if (def.bulletType === "pixel" || def.bulletType === "pellet" || def.bulletType === "sniper") {
    state.casings.push({
      x: shoulderX,
      y: shoulderY - 2,
      vx: -p.dir * (1.5 + rng() * 1.8),
      vy: -2.8 - rng() * 1.5,
      angle: rng() * Math.PI,
      spin: (rng() - 0.5) * 0.4,
      color: def.id === "escopeta" || def.id === "doble_canon" ? "#dc2626" : "#facc15",
      life: 90,
    });
  }

  spawnParticles(state, mx, my, def.id === "escopeta" || def.id === "doble_canon" ? 7 : 3, {
    colors: ["#fde047", "#ef4444", "#ffffff"],
    speedMin: 1,
    speedMax: 3.4,
    lifeMin: 5,
    lifeMax: 10,
    gravity: 0,
    sizeMin: 2,
    sizeMax: 3.5,
  }, rng);

  for (let i = 0; i < def.pelletCount; i++) {
    const spreadOffset = (rng() - 0.5) * def.spread;
    const angle = baseAngle + spreadOffset;
    const speed = def.speed * (def.bulletType === "pellet" ? 0.88 + rng() * 0.24 : 1);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    if (def.bulletType === "grenade") {
      state.projectiles.push({
        type: "grenade",
        x: mx,
        y: my,
        prevX: mx,
        prevY: my,
        vx: vx + p.vx * 0.25,
        vy: vy - 2.3,
        ownerSlot: p.slotIndex,
        age: 0,
        fuseTicks: def.fuseTicks || 90,
        bouncesLeft: 10,
      });
    } else if (def.bulletType === "tejo") {
      state.projectiles.push({
        type: "tejo",
        x: mx,
        y: my,
        prevX: mx,
        prevY: my,
        vx: vx + p.vx * 0.2,
        vy: vy - 2.6,
        ownerSlot: p.slotIndex,
        age: 0,
        bouncesLeft: 0,
      });
    } else if (def.bulletType === "mine") {
      state.projectiles.push({
        type: "mine",
        x: mx,
        y: my,
        prevX: mx,
        prevY: my,
        vx: vx + p.vx * 0.2,
        vy: vy - 2.0,
        ownerSlot: p.slotIndex,
        age: 0,
        armed: false,
        settled: false,
      });
    } else if (def.bulletType === "flame") {
      state.projectiles.push({
        type: "flame",
        x: mx,
        y: my,
        prevX: mx,
        prevY: my,
        vx: vx + p.vx * 0.2,
        vy: vy - 0.4,
        ownerSlot: p.slotIndex,
        age: 0,
        maxAge: 24 + Math.floor(rng() * 10),
        bouncesLeft: 1,
      });
    } else {
      state.projectiles.push({
        type: def.bulletType,
        x: mx,
        y: my,
        prevX: mx,
        prevY: my,
        vx,
        vy,
        ownerSlot: p.slotIndex,
        age: 0,
        maxAge: def.maxAge || (def.bulletType === "sniper" ? 60 : 120),
        bouncesLeft: def.bounces || 0,
        piercing: Boolean(def.piercing),
      });
    }
  }
}

function stepPlayer(state, p, input, solids, rng) {
  if (p.hitFlashTicks > 0) p.hitFlashTicks -= 1;
  if (p.invulnTicks > 0) p.invulnTicks -= 1;
  if (p.fireCooldown > 0) p.fireCooldown -= 1;
  if (p.meleeSwingTicks > 0) {
    if (!p.dead && p.meleeSwingTicks > 3) {
      deflectProjectilesWithMachete(state, p, rng);
    }
    p.meleeSwingTicks -= 1;
  }
  if (p.recoilKick > 0) p.recoilKick = Math.max(0, p.recoilKick - 0.9);
  if (p.gritoTicks > 0) {
    p.gritoTicks -= 1;
    p.mouthOpen = Math.max(0, p.gritoTicks / 26);
  } else {
    p.mouthOpen = 0;
  }

  p.squashX += (1 - p.squashX) * 0.24;
  p.squashY += (1 - p.squashY) * 0.24;

  if (p.dead) {
    p.vy = Math.min(PHYS.MAX_FALL, p.vy + PHYS.GRAVITY);
    p.vx *= 0.94;
    const prevY = p.y;
    p.x += p.vx;
    for (const s of solids) {
      if (rectsOverlap(getPlayerBox(p), s)) {
        p.x -= p.vx;
        p.vx = -p.vx * 0.35;
        break;
      }
    }
    p.y += p.vy;
    for (const s of solids) {
      if (rectsOverlap(getPlayerBox(p), s)) {
        if (p.vy > 0) {
          p.y = s.y;
          p.vy = -p.vy * 0.25;
          if (Math.abs(p.vy) < 1) p.vy = 0;
          p.ragdollSpin *= 0.5;
        } else {
          p.y = prevY;
          p.vy = 0;
        }
      }
    }
    if (Math.abs(p.vx) > 0.2 || !p.onGround) {
      p.ragdollAngle += p.ragdollSpin;
    }
    return;
  }

  if (p.stunTicks > 0) p.stunTicks -= 1;
  if (p.dropThroughTicks > 0) p.dropThroughTicks -= 1;

  const canAct = p.stunTicks <= 0;

  // Grito / Quack
  if (canAct && input.quackJustPressed) {
    p.gritoTicks = 30;
    p.mouthOpen = 1;
    p.gritoText = p.char.grito;
    p.stats.gritos += 1;
    state.events.push({ type: "grito", pitch: p.char.voicePitch });
  }

  const rawMoveX = input.moveX !== undefined ? input.moveX : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const moveDir = canAct && Math.abs(rawMoveX) >= 0.05 ? rawMoveX : 0;
  if (moveDir !== 0) {
    p.dir = moveDir > 0 ? 1 : -1;
  }

  const targetAim = canAct && input.up && !input.jumpHeld ? -0.42 : canAct && input.down && !p.onGround ? 0.35 : 0;
  p.aimAngle += (targetAim - p.aimAngle) * 0.35;

  // Si esta sobre plataforma atravesable y se agacha (DOWN), atraviesa hacia abajo
  if (canAct && p.onPlatform && (input.downJustPressed || input.down)) {
    p.dropThroughTicks = PHYS.DROP_THROUGH_TICKS;
    p.onGround = false;
    p.onPlatform = false;
    p.coyoteTicks = 0;
  }

  const wantsCrouch = canAct && input.down && !p.onPlatform;
  p.crouching = wantsCrouch && p.onGround;
  p.sliding = p.crouching && Math.abs(p.vx) > 1.8;

  const heavyFactor = p.weapon?.weaponId === "ametralladora" && input.shootHeld ? 0.72 : 1;
  const accel = p.onGround ? PHYS.ACCEL_GROUND : PHYS.ACCEL_AIR;
  if (moveDir !== 0 && !p.crouching) {
    const mag = Math.min(1, Math.abs(moveDir));
    const sign = moveDir > 0 ? 1 : -1;
    const targetMax = PHYS.MAX_RUN * heavyFactor * (mag < 1 ? Math.max(0.45, mag) : 1);
    const sameDirection = p.vx === 0 || Math.sign(p.vx) === sign;
    if (sameDirection && Math.abs(p.vx) > targetMax) {
      p.vx = sign * Math.max(targetMax, Math.abs(p.vx) - 0.35);
    } else {
      const nextVx = p.vx + sign * accel * (mag < 1 ? Math.max(0.55, mag) : 1);
      p.vx = sameDirection ? sign * Math.min(targetMax, Math.abs(nextVx)) : nextVx;
    }
  } else {
    const fric = p.crouching ? 0.9 : p.onGround ? PHYS.FRICTION_GROUND : PHYS.FRICTION_AIR;
    p.vx *= fric;
    if (Math.abs(p.vx) < 0.08) p.vx = 0;
  }

  if (p.onGround && Math.abs(p.vx) > 2.2 && state.tick % 5 === 0) {
    state.particles.push({
      x: p.x - p.dir * 6,
      y: p.y - 2,
      vx: -p.dir * 0.6,
      vy: -0.4 - rng() * 0.6,
      life: 10,
      maxLife: 10,
      gravity: 0,
      size: 2.5,
      color: "rgba(226, 232, 240, 0.55)",
    });
  }

  if (p.onGround) {
    p.coyoteTicks = PHYS.COYOTE_TICKS;
  } else if (p.coyoteTicks > 0) {
    p.coyoteTicks -= 1;
  }

  if (canAct && input.jumpJustPressed) {
    if (input.down && p.onPlatform) {
      p.dropThroughTicks = PHYS.DROP_THROUGH_TICKS;
      p.onGround = false;
      p.onPlatform = false;
      p.coyoteTicks = 0;
    } else {
      p.jumpBufferTicks = PHYS.JUMP_BUFFER_TICKS;
    }
  } else if (p.jumpBufferTicks > 0) {
    p.jumpBufferTicks -= 1;
  }

  if (p.jumpBufferTicks > 0 && p.coyoteTicks > 0) {
    p.vy = PHYS.JUMP_VEL;
    p.onGround = false;
    p.onPlatform = false;
    p.coyoteTicks = 0;
    p.jumpBufferTicks = 0;
    p.squashX = 0.82;
    p.squashY = 1.22;
    state.events.push({ type: "jump" });
    spawnParticles(state, p.x, p.y - 2, 4, {
      colors: ["#e2e8f0", "#cbd5e1"],
      speedMin: 0.4,
      speedMax: 1.8,
      lifeMin: 8,
      lifeMax: 14,
      gravity: 0.03,
      sizeMin: 2,
      sizeMax: 3,
    }, rng);
  }

  if (!input.jumpHeld && p.vy < -3.2) {
    p.vy *= 0.58;
  }

  p.gliding = canAct && !p.onGround && p.vy > 0 && input.jumpHeld;
  p.vy += PHYS.GRAVITY;
  const capFall = p.gliding ? PHYS.GLIDE_MAX_FALL : PHYS.MAX_FALL;
  if (p.vy > capFall) p.vy = capFall;
  if (p.gliding && state.tick % 9 === 0) {
    state.events.push({ type: "flutter" });
  }

  p.x += p.vx;
  let box = getPlayerBox(p);
  for (const s of solids) {
    if (rectsOverlap(box, s)) {
      if (p.vx > 0) {
        p.x = s.x - box.w / 2;
      } else if (p.vx < 0) {
        p.x = s.x + s.w + box.w / 2;
      }
      p.vx = 0;
      box = getPlayerBox(p);
    }
  }

  const prevY = p.y;
  const prevVy = p.vy;
  p.y += p.vy;
  p.onGround = false;
  p.onPlatform = false;
  box = getPlayerBox(p);

  for (const s of solids) {
    if (rectsOverlap(box, s)) {
      if (p.vy >= 0) {
        p.y = s.y;
        p.vy = 0;
        p.onGround = true;
        p.onPlatform = false;
      } else {
        p.y = s.y + s.h + box.h;
        p.vy = 0;
      }
      box = getPlayerBox(p);
    }
  }

  if (!p.onGround && p.vy >= 0 && p.dropThroughTicks <= 0) {
    for (const plat of state.map.platforms) {
      if (
        prevY <= plat.y + 2 &&
        p.y >= plat.y &&
        p.x + 10 > plat.x &&
        p.x - 10 < plat.x + plat.w
      ) {
        p.y = plat.y;
        p.vy = 0;
        p.onGround = true;
        p.onPlatform = true;
        break;
      }
    }
  }

  if (p.onGround && prevVy > 2.8) {
    p.squashX = 1.24;
    p.squashY = 0.76;
  }

  if (p.onGround && Math.abs(p.vx) > 0.25 && !p.crouching) {
    p.walkPhase += Math.abs(p.vx) * 0.22;
  } else if (p.onGround) {
    p.walkPhase *= 0.85;
  }
  const targetLean = p.dead ? 0 : Math.max(-0.14, Math.min(0.14, p.vx * 0.025));
  p.leanAngle += (targetLean - p.leanAngle) * 0.25;

  // Agarrar o lanzar arma (boton X)
  if (canAct && input.grabJustPressed) {
    if (p.weapon) {
      const thrown = createWeaponEntity(p.weapon.weaponId, p.x + p.dir * 10, p.y - 18, {
        ammo: p.weapon.ammo,
        vx: p.dir * 8.6 + p.vx * 0.35,
        vy: -3.6,
        spin: p.dir * 0.35,
        dir: p.dir,
        thrownBy: p.slotIndex,
        throwActive: true,
      });
      state.weaponsOnGround.push(thrown);
      p.weapon = null;
      state.events.push({ type: "throw" });
    } else {
      let bestIdx = -1;
      let bestDist = 36;
      for (let i = 0; i < state.weaponsOnGround.length; i++) {
        const w = state.weaponsOnGround[i];
        const d = Math.hypot(w.x - p.x, w.y - (p.y - 14));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      if (bestIdx >= 0) {
        const picked = state.weaponsOnGround.splice(bestIdx, 1)[0];
        p.weapon = { weaponId: picked.weaponId, ammo: picked.ammo };
        state.events.push({ type: "pickup" });
      }
    }
  }

  // Disparar arma (boton B)
  if (canAct && p.weapon) {
    const def = WEAPONS[p.weapon.weaponId];
    const wantsFire = def && def.auto ? input.shootHeld : input.shootJustPressed;
    if (wantsFire) {
      fireWeapon(state, p, rng);
    }
  }
}

function stepArmors(state, solids, rng) {
  for (let i = state.armorsOnGround.length - 1; i >= 0; i--) {
    const a = state.armorsOnGround[i];
    a.vy = Math.min(PHYS.MAX_FALL, a.vy + 0.4);
    const prevY = a.y;
    a.x += a.vx;
    a.y += a.vy;

    const aBox = { x: a.x - 8, y: a.y - 8, w: 16, h: 16 };
    for (const s of solids) {
      if (rectsOverlap(aBox, s)) {
        if (a.vy > 0 && prevY + 8 <= s.y + 4) {
          a.y = s.y - 8;
          a.vy = 0;
          a.vx *= 0.6;
        } else {
          a.vx = -a.vx * 0.5;
        }
      }
    }
    if (a.vy >= 0) {
      for (const plat of state.map.platforms) {
        if (prevY + 8 <= plat.y + 2 && a.y + 8 >= plat.y && a.x >= plat.x && a.x <= plat.x + plat.w) {
          a.y = plat.y - 8;
          a.vy = 0;
          a.vx *= 0.6;
        }
      }
    }

    // Equipar armadura al tocarla si el jugador no lleva una
    for (const p of state.players) {
      if (p.dead || p.hasArmor) continue;
      if (rectsOverlap(aBox, getPlayerBox(p))) {
        p.hasArmor = true;
        state.armorsOnGround.splice(i, 1);
        state.events.push({ type: "armorPickup" });
        pushFeed(state, `J${p.slotIndex} ${p.char.name} + ARMADURA`, "#38bdf8");
        spawnParticles(state, p.x, p.y - 18, 10, { colors: ["#38bdf8", "#fde047", "#ffffff"] }, rng);
        break;
      }
    }
  }
}

function stepGroundWeapons(state, solids, rng) {
  for (let i = state.weaponsOnGround.length - 1; i >= 0; i--) {
    const w = state.weaponsOnGround[i];
    w.vy = Math.min(PHYS.MAX_FALL, w.vy + 0.42);
    w.x += w.vx;
    w.y += w.vy;
    w.angle += w.spin;

    const wBox = { x: w.x - 8, y: w.y - 6, w: 16, h: 12 };

    for (const s of solids) {
      if (rectsOverlap(wBox, s)) {
        if (w.vy > 0 && w.y - w.vy <= s.y + 6) {
          w.y = s.y;
          w.vy = Math.abs(w.vy) > 2 ? -w.vy * 0.35 : 0;
          w.vx *= 0.65;
          w.spin *= 0.5;
          if (Math.abs(w.vx) < 0.25) {
            w.vx = 0;
            w.spin = 0;
            w.angle = 0;
            w.throwActive = false;
          }
        } else {
          w.vx = -w.vx * 0.5;
          w.x += w.vx * 2;
        }
      }
    }

    if (w.vy >= 0) {
      for (const plat of state.map.platforms) {
        if (w.y - w.vy <= plat.y + 2 && w.y >= plat.y && w.x >= plat.x && w.x <= plat.x + plat.w) {
          w.y = plat.y;
          w.vy = 0;
          w.vx *= 0.72;
          w.spin = 0;
          w.angle = 0;
          w.throwActive = false;
        }
      }
    }

    if (w.throwActive && Math.hypot(w.vx, w.vy) > 3.2) {
      for (const p of state.players) {
        if (p.dead || p.slotIndex === w.thrownBy) continue;
        if (rectsOverlap(wBox, getPlayerBox(p))) {
          p.stunTicks = PHYS.STUN_TICKS;
          p.hitFlashTicks = 5;
          p.vx += Math.sign(w.vx) * 4.5;
          p.vy = -3.6;
          spawnHatProp(state, p, w.vx);
          if (p.weapon) {
            state.weaponsOnGround.push(
              createWeaponEntity(p.weapon.weaponId, p.x, p.y - 18, {
                ammo: p.weapon.ammo,
                vx: -Math.sign(w.vx) * 3,
                vy: -4,
              })
            );
            p.weapon = null;
          }
          const thrower = state.players.find((pl) => pl.slotIndex === w.thrownBy);
          if (thrower) thrower.stats.thrownHits += 1;
          w.vx = -w.vx * 0.3;
          w.vy = -2.5;
          w.throwActive = false;
          spawnParticles(state, p.x, p.y - 16, 8, { colors: ["#fde047", "#ffffff"] }, rng);
          break;
        }
      }
    }
  }
}

function stepProjectiles(state, solids, rng) {
  const maxW = state.map.width || 960;
  const maxH = state.map.height || 540;

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const b = state.projectiles[i];
    b.age += 1;
    b.prevX = b.x;
    b.prevY = b.y;

    if (b.type === "grenade") {
      b.fuseTicks -= 1;
      b.vy = Math.min(PHYS.MAX_FALL, b.vy + 0.34);
      b.x += b.vx;
      for (const s of solids) {
        if (b.x + 4 > s.x && b.x - 4 < s.x + s.w && b.y + 4 > s.y && b.y - 4 < s.y + s.h) {
          b.x = b.prevX;
          b.vx = -b.vx * 0.62;
          break;
        }
      }
      b.y += b.vy;
      for (const s of solids) {
        if (b.x + 4 > s.x && b.x - 4 < s.x + s.w && b.y + 4 > s.y && b.y - 4 < s.y + s.h) {
          b.y = b.prevY;
          b.vy = -b.vy * 0.56;
          b.vx *= 0.78;
          break;
        }
      }
      if (b.vy >= 0) {
        for (const plat of state.map.platforms) {
          if (b.prevY <= plat.y + 2 && b.y + 4 >= plat.y && b.x >= plat.x && b.x <= plat.x + plat.w) {
            b.y = plat.y - 4;
            b.vy = -Math.max(2.2, Math.abs(b.vy) * 0.55);
            b.vx *= 0.8;
          }
        }
      }
      if (b.fuseTicks <= 0) {
        state.projectiles.splice(i, 1);
        triggerExplosion(state, b.x, b.y, 76, b.ownerSlot, rng);
      }
      continue;
    }

    if (b.type === "tejo") {
      b.vy = Math.min(PHYS.MAX_FALL, b.vy + 0.24);
      const nextX = b.x + b.vx;
      const nextY = b.y + b.vy;
      let impacted = false;

      for (const p of state.players) {
        if (p.dead || (p.slotIndex === b.ownerSlot && b.age < 5)) continue;
        if (segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, getPlayerBox(p))) {
          impacted = true;
          break;
        }
      }
      if (!impacted) {
        for (const s of solids) {
          if (segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, s)) {
            impacted = true;
            break;
          }
        }
      }
      if (!impacted && b.vy >= 0) {
        for (const plat of state.map.platforms) {
          if (b.prevY <= plat.y + 2 && nextY >= plat.y && nextX >= plat.x && nextX <= plat.x + plat.w) {
            impacted = true;
            break;
          }
        }
      }

      if (impacted) {
        state.projectiles.splice(i, 1);
        triggerExplosion(state, nextX, nextY, 64, b.ownerSlot, rng);
      } else {
        b.x = nextX;
        b.y = nextY;
      }
      continue;
    }

    if (b.type === "mine") {
      if (!b.settled) {
        b.vy = Math.min(PHYS.MAX_FALL, b.vy + 0.36);
        b.x += b.vx;
        for (const s of solids) {
          if (b.x + 5 > s.x && b.x - 5 < s.x + s.w && b.y + 3 > s.y && b.y - 3 < s.y + s.h) {
            b.x = b.prevX;
            b.vx = -b.vx * 0.3;
          }
        }
        b.y += b.vy;
        for (const s of solids) {
          if (b.x + 5 > s.x && b.x - 5 < s.x + s.w && b.y + 3 > s.y && b.y - 3 < s.y + s.h) {
            if (b.vy >= 0) {
              b.y = s.y - 3;
              b.vy = 0;
              b.vx = 0;
              b.settled = true;
            }
          }
        }
        if (b.vy >= 0) {
          for (const plat of state.map.platforms) {
            if (b.prevY <= plat.y + 2 && b.y + 3 >= plat.y && b.x >= plat.x && b.x <= plat.x + plat.w) {
              b.y = plat.y - 3;
              b.vy = 0;
              b.vx = 0;
              b.settled = true;
            }
          }
        }
      }
      if (b.age >= 28) b.armed = true;
      if (b.armed) {
        for (const p of state.players) {
          if (p.dead) continue;
          if (p.slotIndex === b.ownerSlot && b.age < 55) continue;
          if (Math.hypot(p.x - b.x, p.y - 10 - b.y) <= 22) {
            state.projectiles.splice(i, 1);
            triggerExplosion(state, b.x, b.y, 70, b.ownerSlot, rng);
            break;
          }
        }
      }
      continue;
    }

    if (b.type === "boomerang") {
      b.angle += 0.45;
      const owner = state.players.find((pl) => pl.slotIndex === b.ownerSlot);
      if (b.age >= 22) b.returning = true;

      if (b.returning && owner && !owner.dead) {
        const tx = owner.x - b.x;
        const ty = owner.y - 18 - b.y;
        const d = Math.hypot(tx, ty);
        if (d < 22) {
          state.projectiles.splice(i, 1);
          if (!owner.weapon) {
            owner.weapon = { weaponId: "chancla", ammo: 999 };
            state.events.push({ type: "pickup" });
          } else {
            state.weaponsOnGround.push(createWeaponEntity("chancla", owner.x, owner.y - 10, {}));
          }
          continue;
        }
        const desiredVx = (tx / d) * 10.5;
        const desiredVy = (ty / d) * 10.5;
        b.vx += (desiredVx - b.vx) * 0.16;
        b.vy += (desiredVy - b.vy) * 0.16;
      } else if (b.returning) {
        state.projectiles.splice(i, 1);
        state.weaponsOnGround.push(createWeaponEntity("chancla", b.x, b.y, { vx: b.vx * 0.3, vy: -2 }));
        continue;
      }

      const nextX = b.x + b.vx;
      const nextY = b.y + b.vy;

      for (const p of state.players) {
        if (p.dead) continue;
        if (p.slotIndex === b.ownerSlot && !b.returning) continue;
        if (p.slotIndex === b.ownerSlot && b.returning) continue;
        if (segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, getPlayerBox(p))) {
          killPlayer(state, p, b.ownerSlot, b.vx, -3, rng);
          b.returning = true;
          break;
        }
      }

      let hitWall = false;
      for (const s of solids) {
        const hit = segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, s);
        if (hit) {
          if (s.kind === "destructible") {
            s.hp -= 1;
            maybeDropCrateLoot(state, s, rng);
          }
          b.vx = -b.vx * 0.6;
          b.vy = -b.vy * 0.6;
          b.returning = true;
          hitWall = true;
          state.events.push({ type: "ricochet" });
          break;
        }
      }
      if (!hitWall) {
        b.x = nextX;
        b.y = nextY;
      }
      if (b.age >= b.maxAge) {
        state.projectiles.splice(i, 1);
        state.weaponsOnGround.push(createWeaponEntity("chancla", b.x, b.y, {}));
      }
      continue;
    }

    if (b.type === "flame") {
      b.vy -= 0.04;
      b.vx *= 0.96;
      b.x += b.vx;
      b.y += b.vy;
      let hitSolid = false;
      for (const s of solids) {
        if (b.x >= s.x && b.x <= s.x + s.w && b.y >= s.y && b.y <= s.y + s.h) {
          hitSolid = true;
          break;
        }
      }
      for (const p of state.players) {
        if (p.dead || (p.slotIndex === b.ownerSlot && b.age < 5)) continue;
        if (rectsOverlap({ x: b.x - 5, y: b.y - 5, w: 10, h: 10 }, getPlayerBox(p))) {
          killPlayer(state, p, b.ownerSlot, b.vx, -3, rng);
          hitSolid = true;
          break;
        }
      }
      if (hitSolid || b.age >= b.maxAge) {
        state.projectiles.splice(i, 1);
      }
      continue;
    }

    if (b.type === "pellet") {
      b.vx *= 0.96;
      b.vy *= 0.96;
    }

    if (b.type === "rocket") {
      b.vx *= 1.045;
      b.vy *= 1.045;
      if (b.age % 2 === 0) {
        state.particles.push({
          x: b.x,
          y: b.y,
          vx: (rng() - 0.5) * 1.2,
          vy: (rng() - 0.5) * 1.2,
          life: 12,
          maxLife: 12,
          gravity: -0.02,
          size: 3,
          color: b.age % 4 === 0 ? "#fde047" : "#f97316",
        });
      }
    }

    const nextX = b.x + b.vx;
    const nextY = b.y + b.vy;

    let hitPlayer = null;
    let bestPt = 2;
    for (const p of state.players) {
      if (p.dead) continue;
      if (p.slotIndex === b.ownerSlot && b.age < 4 && b.bouncesLeft === 0) continue;
      const box = getPlayerBox(p);
      const hit = segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, box);
      if (hit && hit.t < bestPt) {
        bestPt = hit.t;
        hitPlayer = { p, hit };
      }
    }

    let hitSolid = null;
    let bestSt = 2;
    for (const s of solids) {
      const hit = segmentIntersectsRect(b.prevX, b.prevY, nextX, nextY, s);
      if (hit && hit.t < bestSt) {
        bestSt = hit.t;
        hitSolid = { s, hit };
      }
    }

    if (hitPlayer && (!hitSolid || bestPt <= bestSt)) {
      const hx = b.prevX + (nextX - b.prevX) * bestPt;
      const hy = b.prevY + (nextY - b.prevY) * bestPt;
      if (b.type === "rocket") {
        state.projectiles.splice(i, 1);
        triggerExplosion(state, hx, hy, 86, b.ownerSlot, rng);
        continue;
      }
      if (b.type === "taser") {
        const target = hitPlayer.p;
        target.stunTicks = PHYS.STUN_TICKS + 16;
        target.hitFlashTicks = 8;
        spawnParticles(state, hx, hy, 12, { colors: ["#38bdf8", "#fde047", "#ffffff"] }, rng);
        if (target.weapon) {
          state.weaponsOnGround.push(
            createWeaponEntity(target.weapon.weaponId, target.x, target.y - 16, {
              ammo: target.weapon.ammo,
              vx: Math.sign(b.vx) * 3.5,
              vy: -4,
            })
          );
          target.weapon = null;
        }
        killPlayer(state, target, b.ownerSlot, b.vx, b.vy, rng);
        state.projectiles.splice(i, 1);
        continue;
      }
      killPlayer(state, hitPlayer.p, b.ownerSlot, b.vx, b.vy, rng);
      if (!b.piercing) {
        state.projectiles.splice(i, 1);
        continue;
      }
    }

    if (hitSolid) {
      const hx = b.prevX + (nextX - b.prevX) * bestSt;
      const hy = b.prevY + (nextY - b.prevY) * bestSt;

      if (hitSolid.s.kind === "destructible") {
        hitSolid.s.hp -= 1;
        maybeDropCrateLoot(state, hitSolid.s, rng);
        if (b.piercing) {
          b.x = nextX;
          b.y = nextY;
          continue;
        }
      }

      if (b.type === "rocket") {
        state.projectiles.splice(i, 1);
        triggerExplosion(state, hx, hy, 86, b.ownerSlot, rng);
        continue;
      }

      if (b.type === "ricochet" && b.bouncesLeft > 0) {
        b.bouncesLeft -= 1;
        b.x = hx + hitSolid.hit.nx * 2;
        b.y = hy + hitSolid.hit.ny * 2;
        if (hitSolid.hit.nx !== 0) b.vx = -b.vx;
        if (hitSolid.hit.ny !== 0) b.vy = -b.vy;
        state.events.push({ type: "ricochet" });
        spawnParticles(state, b.x, b.y, 5, { colors: ["#38bdf8", "#fde047"] }, rng);
        continue;
      }

      spawnParticles(state, hx, hy, 5, {
        colors: ["#fde047", "#ef4444"],
        speedMin: 0.8,
        speedMax: 3.2,
        lifeMin: 6,
        lifeMax: 12,
      }, rng);
      state.projectiles.splice(i, 1);
      continue;
    }

    b.x = nextX;
    b.y = nextY;

    if (
      b.age >= b.maxAge ||
      b.x < -40 ||
      b.x > maxW + 40 ||
      b.y < -40 ||
      b.y > maxH + 40
    ) {
      if (b.type === "pellet" && b.age >= b.maxAge) {
        state.particles.push({
          x: b.x,
          y: b.y,
          vx: b.vx * 0.15,
          vy: -0.2,
          life: 6,
          maxLife: 6,
          gravity: 0,
          size: 2,
          color: "#fb923c",
        });
      }
      state.projectiles.splice(i, 1);
    }
  }
}

function stepPropsAndEffects(state, solids) {
  for (let i = state.props.length - 1; i >= 0; i--) {
    const pr = state.props[i];
    pr.life -= 1;
    pr.vy = Math.min(PHYS.MAX_FALL, pr.vy + 0.35);
    pr.x += pr.vx;
    pr.y += pr.vy;
    pr.angle += pr.spin;

    for (const s of solids) {
      if (pr.x > s.x && pr.x < s.x + s.w && pr.y + 4 > s.y && pr.y - 4 < s.y + s.h) {
        if (pr.vy > 0) {
          pr.y = s.y - 4;
          pr.vy = -pr.vy * 0.4;
          pr.vx *= 0.72;
          pr.spin *= 0.5;
        } else {
          pr.vx = -pr.vx * 0.5;
        }
      }
    }
    if (pr.life <= 0) state.props.splice(i, 1);
  }

  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= 1;
    pt.vy += pt.gravity;
    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.casings.length - 1; i >= 0; i--) {
    const cs = state.casings[i];
    cs.life -= 1;
    cs.vy = Math.min(PHYS.MAX_FALL, cs.vy + 0.32);
    cs.x += cs.vx;
    cs.y += cs.vy;
    cs.angle += cs.spin;
    if (cs.y >= state.map.floorY) {
      cs.y = state.map.floorY;
      cs.vy = -cs.vy * 0.4;
      cs.vx *= 0.7;
      cs.spin *= 0.5;
    }
    if (cs.life <= 0) state.casings.splice(i, 1);
  }

  for (let i = state.explosions.length - 1; i >= 0; i--) {
    state.explosions[i].ticks -= 1;
    if (state.explosions[i].ticks <= 0) state.explosions.splice(i, 1);
  }

  for (let i = state.feed.length - 1; i >= 0; i--) {
    state.feed[i].ticks -= 1;
    if (state.feed[i].ticks <= 0) state.feed.splice(i, 1);
  }
}

function stepSpawners(state, rng) {
  for (const sp of state.spawners) {
    const hasNearby = state.weaponsOnGround.some(
      (w) => w.ammo > 0 && Math.hypot(w.x - sp.x, w.y - sp.y) < 30
    );
    if (hasNearby) {
      sp.timerTicks = 0;
    } else {
      sp.timerTicks += 1;
      if (sp.timerTicks >= sp.intervalTicks) {
        sp.timerTicks = 0;
        state.weaponsOnGround.push(
          createWeaponEntity(pickRandomWeaponId(rng), sp.x, sp.y - 14, {
            vy: -2.2,
            spawnerIndex: sp.index,
          })
        );
      }
    }
  }

  for (const asp of state.armorSpawners) {
    const hasNearby = state.armorsOnGround.some(
      (a) => Math.hypot(a.x - asp.x, a.y - asp.y) < 28
    );
    if (hasNearby) {
      asp.timerTicks = 0;
    } else {
      asp.timerTicks += 1;
      if (asp.timerTicks >= asp.intervalTicks) {
        asp.timerTicks = 0;
        state.armorsOnGround.push(
          createArmorEntity(asp.x, asp.y - 14, { vy: -2.0, spawnerIndex: asp.index })
        );
      }
    }
  }

  // Paquete aereo periodico cada ~22s para evitar empates largos
  if (state.tick > 0 && state.tick % 1320 === 0) {
    const dropX = (state.map.width || 960) * (0.25 + rng() * 0.5);
    if (rng() < 0.45) {
      state.armorsOnGround.push(createArmorEntity(dropX, 38, { vy: 0.5 }));
      pushFeed(state, "SUMINISTRO: ARMADURA EN CAMINO", "#38bdf8");
    } else {
      state.weaponsOnGround.push(createWeaponEntity(pickRandomWeaponId(rng), dropX, 38, { vy: 0.5 }));
      pushFeed(state, "SUMINISTRO: ARMA EN CAMINO", "#fde047");
    }
  }
}

/**
 * Avanza un tick exacto (1/60s) de la simulacion de combate.
 */
export function stepRound(state, inputsBySlot, rng = Math.random) {
  state.events = [];
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - 0.65);

  if (state.hitStopTicks > 0) {
    state.hitStopTicks -= 1;
    return;
  }

  state.tick += 1;
  const solids = getAllSolids(state);

  for (const p of state.players) {
    const input = inputsBySlot[p.slotIndex] || {};
    stepPlayer(state, p, input, solids, rng);
  }

  stepArmors(state, solids, rng);
  stepGroundWeapons(state, solids, rng);
  stepProjectiles(state, solids, rng);
  stepPropsAndEffects(state, solids);
  stepSpawners(state, rng);

  const alive = state.players.filter((p) => !p.dead);
  if (!state.roundEnded) {
    if (alive.length <= 1) {
      if (state.graceTicks < 0) {
        state.graceTicks = PHYS.ROUND_GRACE_TICKS;
      } else {
        state.graceTicks -= 1;
        if (state.graceTicks <= 0) {
          state.roundEnded = true;
          state.winnerSlot = alive.length === 1 ? alive[0].slotIndex : null;
        }
      }
    }
  }
}
