// Renderizador 2D con camara dinamica (viewport 960x540 con zoom/paneo suave en mapas grandes).
import { PLAYER_SLOT_COLORS, drawAccessoryProp, drawCharacterSprite } from "./characters.js";
import { WEAPONS, drawArmorSprite, drawWeaponSprite } from "./weapons.js";

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;

export function createCameraState(map) {
  const mapW = map?.width || VIEW_WIDTH;
  const mapH = map?.height || VIEW_HEIGHT;
  const minZoom = Math.max(VIEW_WIDTH / mapW, VIEW_HEIGHT / mapH);
  return {
    x: mapW / 2,
    y: mapH / 2,
    zoom: minZoom,
    minZoom,
    maxZoom: mapW > VIEW_WIDTH ? 1.26 : 1.0,
  };
}

export function stepCamera(camera, state, instant = false) {
  const mapW = state.map.width || VIEW_WIDTH;
  const mapH = state.map.height || VIEW_HEIGHT;
  const minZoom = Math.max(VIEW_WIDTH / mapW, VIEW_HEIGHT / mapH);
  const maxZoom = mapW > VIEW_WIDTH ? 1.26 : 1.0;

  const targets = state.players.filter((p) => !p.dead);
  const pool = targets.length > 0 ? targets : state.players;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const p of pool) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    const cy = p.y - 18;
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  }

  if (!Number.isFinite(minX)) {
    minX = mapW / 2;
    maxX = mapW / 2;
    minY = mapH / 2;
    maxY = mapH / 2;
  }

  const padX = 210;
  const padY = 160;
  const spanX = Math.max(360, (maxX - minX) + padX);
  const spanY = Math.max(220, (maxY - minY) + padY);
  const desiredZoom = Math.max(
    minZoom,
    Math.min(maxZoom, Math.min(VIEW_WIDTH / spanX, VIEW_HEIGHT / spanY))
  );

  const smooth = instant ? 1 : 0.1;
  camera.zoom += (desiredZoom - camera.zoom) * smooth;

  const visW = VIEW_WIDTH / camera.zoom;
  const visH = VIEW_HEIGHT / camera.zoom;
  const halfW = visW / 2;
  const halfH = visH / 2;

  const rawX = (minX + maxX) / 2;
  const rawY = (minY + maxY) / 2;
  const clampedX = Math.max(halfW, Math.min(mapW - halfW, rawX));
  const clampedY = Math.max(halfH, Math.min(mapH - halfH, rawY));

  camera.x += (clampedX - camera.x) * (instant ? 1 : 0.14);
  camera.y += (clampedY - camera.y) * (instant ? 1 : 0.14);
  camera.x = Math.max(halfW, Math.min(mapW - halfW, camera.x));
  camera.y = Math.max(halfH, Math.min(mapH - halfH, camera.y));
}

const SKY_STARS = Array.from({ length: 36 }, (_, i) => ({
  u: ((i * 137) % 1000) / 1000,
  v: ((i * 73) % 360) / 1000,
  size: i % 3 === 0 ? 2 : 1.3,
  phase: i * 0.7,
}));

function drawBackground(ctx, map, tick) {
  const w = map.width || 960;
  const h = map.height || 540;
  const floorY = map.floorY || h - 48;
  const theme = map.theme || "plaza";
  const isTerraza = theme === "terraza";
  const isMuralla = theme === "muralla";
  const isCali = theme === "cali";

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (isMuralla) {
    grad.addColorStop(0, "#091828");
    grad.addColorStop(0.55, "#112f46");
    grad.addColorStop(1, "#2a1e2e");
  } else if (isCali) {
    grad.addColorStop(0, "#1c0a24");
    grad.addColorStop(0.55, "#3b1438");
    grad.addColorStop(1, "#4c1d2e");
  } else if (isTerraza) {
    grad.addColorStop(0, "#110f24");
    grad.addColorStop(0.55, "#261b3d");
    grad.addColorStop(1, "#3b1f2b");
  } else {
    grad.addColorStop(0, "#0b1021");
    grad.addColorStop(0.55, "#171c36");
    grad.addColorStop(1, "#23192d");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (const st of SKY_STARS) {
    const alpha = 0.35 + 0.45 * Math.sin(tick * 0.04 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
    ctx.fillRect(28 + st.u * (w - 56), 28 + st.v * (h * 0.6), st.size, st.size);
  }

  // Horizonte caracteristico segun mapa
  if (isMuralla) {
    // Almenas de piedra y reflejo del mar caribe en el fondo
    ctx.fillStyle = "#0e2235";
    ctx.fillRect(0, floorY - 82, w, 82);
    ctx.fillStyle = "#162d42";
    for (let ax = 44; ax < w - 44; ax += 64) {
      ctx.fillRect(ax, floorY - 104, 34, 24);
    }
    ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
    for (let sx = 40; sx < w - 40; sx += 44) {
      const wave = Math.sin(tick * 0.06 + sx * 0.05) * 3;
      ctx.fillRect(sx, floorY - 22 + wave, 22, 2);
    }
  } else {
    // Silueta andina o cerros de Cali escalados al ancho del mapa
    ctx.fillStyle = isCali ? "#260f2d" : isTerraza ? "#19132b" : "#111428";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(0, floorY - 135);
    ctx.lineTo(w * 0.15, floorY - 220);
    ctx.lineTo(w * 0.3, floorY - 145);
    ctx.lineTo(w * 0.49, floorY - 250);
    ctx.lineTo(w * 0.68, floorY - 150);
    ctx.lineTo(w * 0.84, floorY - 225);
    ctx.lineTo(w, floorY - 145);
    ctx.lineTo(w, floorY);
    ctx.closePath();
    ctx.fill();

    if (isCali) {
      // Tres cruces simbolicas sobre el cerro central
      ctx.fillStyle = "rgba(244, 114, 182, 0.45)";
      for (const offset of [-18, 0, 18]) {
        ctx.fillRect(w * 0.49 + offset - 1, floorY - 274, 2, 22);
        ctx.fillRect(w * 0.49 + offset - 5, floorY - 268, 10, 2);
      }
    }
  }

  // Luces nocturnas en ladera o faroles
  ctx.fillStyle = isCali
    ? "rgba(244, 63, 94, 0.42)"
    : isMuralla
      ? "rgba(250, 204, 21, 0.38)"
      : isTerraza
        ? "rgba(251, 146, 60, 0.36)"
        : "rgba(251, 191, 36, 0.32)";
  for (let x = 52; x < w - 52; x += 26) {
    const ly = floorY - 105 + ((x * 19) % 58);
    ctx.fillRect(x, ly, 3, 2);
  }

  // Guirnalda superior
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(28, 42);
  ctx.quadraticCurveTo(w / 2, 76, w - 28, 42);
  ctx.stroke();

  const bulbColors = isMuralla
    ? ["#fde047", "#38bdf8", "#fb7185"]
    : isCali
      ? ["#f472b6", "#facc15", "#2dd4bf"]
      : isTerraza
        ? ["#f97316", "#fde047", "#38bdf8"]
        : ["#facc15", "#2563eb", "#dc2626"];
  const bulbs = w > 1000 ? 18 : 14;
  for (let i = 1; i <= bulbs; i++) {
    const t = i / (bulbs + 1);
    const bx = 28 + (w - 56) * t;
    const by = (1 - t) * (1 - t) * 42 + 2 * (1 - t) * t * 76 + t * t * 42;
    const pulse = 0.65 + 0.35 * Math.sin(tick * 0.08 + i);
    ctx.fillStyle = bulbColors[i % bulbColors.length];
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMap(ctx, state) {
  const { map, crates, spawners, armorSpawners, tick } = state;
  const mapW = map.width || 960;

  for (const s of map.solids) {
    if (s.kind === "floor") {
      ctx.fillStyle = "#27272a";
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = "#3f3f46";
      ctx.fillRect(s.x, s.y, s.w, 6);
      ctx.fillStyle = "#18181b";
      for (let tx = 28; tx < mapW - 28; tx += 36) {
        ctx.fillRect(tx, s.y + 8, 2, s.h - 8);
      }
    } else if (s.kind === "wall" || s.kind === "ceiling") {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = "#27272a";
      if (s.kind === "wall") {
        ctx.fillRect(s.x === 0 ? s.w - 4 : s.x, s.y, 4, s.h);
      } else {
        ctx.fillRect(s.x, s.h - 4, s.w, 4);
      }
    } else if (s.kind === "obstacle_crate") {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
      ctx.beginPath();
      ctx.moveTo(s.x + 4, s.y + 4);
      ctx.lineTo(s.x + s.w - 4, s.y + s.h - 4);
      ctx.moveTo(s.x + s.w - 4, s.y + 4);
      ctx.lineTo(s.x + 4, s.y + s.h - 4);
      ctx.stroke();
    } else if (s.kind === "obstacle_brick") {
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(s.x + 4, s.y + 4, s.w - 8, s.h - 8);
      ctx.fillStyle = "#450a0a";
      for (let by = s.y + 14; by < s.y + s.h; by += 14) {
        ctx.fillRect(s.x, by, s.w, 2);
      }
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(s.x - 2, s.y, s.w + 4, 5);
    }
  }

  for (const c of crates) {
    if (c.hp <= 0) continue;
    ctx.fillStyle = c.hp === 1 ? "#92400e" : "#b45309";
    ctx.fillRect(c.x, c.y, c.w, c.h);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2);
    if (c.hp === 1) {
      ctx.strokeStyle = "#451a03";
      ctx.beginPath();
      ctx.moveTo(c.x + 6, c.y + 6);
      ctx.lineTo(c.x + 22, c.y + 24);
      ctx.stroke();
    }
  }

  for (const p of map.platforms) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(p.x, p.y, p.w, 3);
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(p.x, p.y + 3, p.w, 2);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(p.x, p.y + 5, p.w, 2);
    ctx.fillStyle = "#475569";
    ctx.fillRect(p.x + 8, p.y + p.h, 6, 8);
    ctx.fillRect(p.x + p.w - 14, p.y + p.h, 6, 8);
  }

  // Pedestales de armas
  for (const sp of spawners) {
    ctx.fillStyle = "#334155";
    ctx.fillRect(sp.x - 14, sp.y - 4, 28, 4);
    const ratio = sp.timerTicks > 0 ? sp.timerTicks / sp.intervalTicks : 0;
    if (ratio > 0) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sp.x - 12, sp.y - 3, 24 * ratio, 2);
    } else {
      const pulse = 0.4 + 0.35 * Math.sin(tick * 0.1);
      ctx.fillStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
      ctx.fillRect(sp.x - 8, sp.y - 3, 16, 2);
    }
  }

  // Pedestales de armadura
  for (const asp of armorSpawners || []) {
    ctx.fillStyle = "#0c4a6e";
    ctx.fillRect(asp.x - 16, asp.y - 5, 32, 5);
    const ratio = asp.timerTicks > 0 ? asp.timerTicks / asp.intervalTicks : 0;
    if (ratio > 0) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(asp.x - 14, asp.y - 3, 28 * ratio, 2);
    } else {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(asp.x - 10, asp.y - 4, 20, 2);
    }
  }
}

function drawProjectiles(ctx, state) {
  const { projectiles, tick } = state;
  const strobeColor = Math.floor(tick / 2) % 2 === 0 ? "#fde047" : "#ef4444";

  for (const b of projectiles) {
    if (b.type === "pixel" || b.type === "pellet") {
      const fade = b.type === "pellet" && b.maxAge ? Math.min(1, Math.max(0.25, (b.maxAge - b.age + 3) / 7)) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.strokeStyle = "rgba(253, 224, 71, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.fillStyle = strobeColor;
      ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      ctx.restore();
    } else if (b.type === "sniper") {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.prevX - b.vx * 1.4, b.prevY - b.vy * 1.4);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(b.x - 2, b.y - 2, 5, 5);
    } else if (b.type === "ricochet") {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = tick % 4 < 2 ? "#f472b6" : "#ffffff";
      ctx.fillRect(b.x - 3, b.y - 3, 6, 6);
    } else if (b.type === "taser") {
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo((b.prevX + b.x) / 2, b.y + (tick % 2 === 0 ? 3 : -3));
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
    } else if (b.type === "grenade") {
      const blinkFast = b.fuseTicks < 28 ? tick % 4 < 2 : tick % 10 < 5;
      ctx.fillStyle = blinkFast ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (b.type === "tejo") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 5.5, 3.2, tick * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
    } else if (b.type === "mine") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(b.x - 6, b.y - 2, 12, 4);
      const ledOn = b.armed && tick % 16 < 8;
      ctx.fillStyle = ledOn ? "#ef4444" : b.armed ? "#7f1d1d" : "#71717a";
      ctx.fillRect(b.x - 2, b.y - 4, 4, 2);
    } else if (b.type === "boomerang") {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(-6, -2.5, 12, 5);
      ctx.fillStyle = "#fda4af";
      ctx.fillRect(-1, -5, 5, 3);
      ctx.restore();
    } else if (b.type === "flame") {
      const lifeRatio = 1 - b.age / b.maxAge;
      const r = 3 + (1 - lifeRatio) * 5;
      ctx.fillStyle = lifeRatio > 0.65 ? "#fef08a" : lifeRatio > 0.35 ? "#f97316" : "#dc2626";
      ctx.globalAlpha = Math.max(0.25, lifeRatio);
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (b.type === "rocket") {
      ctx.fillStyle = strobeColor;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
    }
  }
}

function drawHud(ctx, state, matchWins, targetWins) {
  const viewW = VIEW_WIDTH;
  const count = Math.max(1, state.players.length);
  const gap = count > 4 ? 7 : 12;
  const maxTotalW = viewW - 24;
  const cardW = count <= 4 ? 208 : Math.floor((maxTotalW - (count - 1) * gap) / count);
  const compact = cardW < 180;
  const totalW = count * cardW + (count - 1) * gap;
  const startX = (viewW - totalW) / 2;

  for (let i = 0; i < count; i++) {
    const p = state.players[i];
    const cx = startX + i * (cardW + gap);
    const cy = 14;
    const slotColor = PLAYER_SLOT_COLORS[p.slotIndex - 1] || "#e4e4e7";
    const wins = matchWins[p.slotIndex] || 0;

    ctx.fillStyle = p.dead ? "rgba(24, 24, 27, 0.72)" : "rgba(9, 9, 11, 0.84)";
    ctx.fillRect(cx, cy, cardW, 40);
    ctx.strokeStyle = p.dead ? "#3f3f46" : slotColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cy, cardW, 40);

    ctx.fillStyle = slotColor;
    ctx.fillRect(cx, cy, 5, 40);

    // Indicador de armadura en HUD
    const hasArmorIcon = !p.dead && p.hasArmor;
    if (hasArmorIcon) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx + cardW - 18, cy + 6, 11, 9);
      ctx.fillStyle = "#09090b";
      ctx.fillRect(cx + cardW - 15, cy + 8, 5, 4);
    }

    const padLeft = compact ? 9 : 11;
    const nameMaxW = Math.max(40, cardW - padLeft - (hasArmorIcon ? 22 : 8));
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + padLeft, cy + 2, nameMaxW, 18);
    ctx.clip();
    ctx.fillStyle = p.dead ? "#71717a" : "#f4f4f5";
    ctx.font = compact ? "800 10px system-ui, sans-serif" : "800 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`J${p.slotIndex} · ${p.char.name}`, cx + padLeft, cy + 14);
    ctx.restore();

    const pipStep = compact ? (targetWins > 5 ? 7 : 8) : 10;
    const pipW = compact ? (targetWins > 5 ? 5 : 6) : 7;
    const pipH = compact ? 9 : 10;
    const firstPipX = cx + cardW - 6 - Math.max(0, targetWins - 1) * pipStep - pipW;

    for (let w = 0; w < targetWins; w++) {
      const px = firstPipX + w * pipStep;
      const py = cy + 21;
      ctx.fillStyle = w < wins ? "#facc15" : "#27272a";
      ctx.fillRect(px, py, pipW, pipH);
    }

    const statusMaxW = Math.max(36, firstPipX - (cx + padLeft) - 4);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx + padLeft, cy + 19, statusMaxW, 18);
    ctx.clip();
    ctx.font = compact ? "700 9px ui-monospace, monospace" : "700 10px ui-monospace, monospace";
    ctx.textAlign = "left";
    if (p.dead) {
      ctx.fillStyle = "#f43f5e";
      ctx.fillText("ELIMINADO", cx + padLeft, cy + 31);
    } else if (p.weapon) {
      const def = WEAPONS[p.weapon.weaponId];
      ctx.fillStyle = "#fbbf24";
      const ammoStr =
        p.weapon.weaponId === "machete" || p.weapon.weaponId === "chancla"
          ? "INF"
          : String(p.weapon.ammo);
      ctx.fillText(`${def ? def.shortName : ""} [${ammoStr}]`, cx + padLeft, cy + 31);
    } else {
      ctx.fillStyle = "#71717a";
      ctx.fillText(p.hasArmor ? (compact ? "ARMADURA" : "CON ARMADURA") : "SIN ARMA", cx + padLeft, cy + 31);
    }
    ctx.restore();
  }

  // Feed de combate (esquina derecha debajo del HUD)
  if (state.feed && state.feed.length > 0) {
    ctx.save();
    ctx.font = "800 10px system-ui, sans-serif";
    ctx.textAlign = "right";
    state.feed.forEach((item, idx) => {
      ctx.globalAlpha = Math.min(1, item.ticks / 40);
      ctx.fillStyle = item.color || "#f4f4f5";
      ctx.fillText(item.text, viewW - 20, 72 + idx * 14);
    });
    ctx.restore();
  }
}

export function renderArena(ctx, state, matchWins, targetWins, bannerText, camera) {
  const mapW = state.map.width || VIEW_WIDTH;
  const cam = camera || createCameraState(state.map);

  ctx.save();
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const shakeX = state.screenShake > 0.2 ? (Math.random() - 0.5) * state.screenShake * 2 : 0;
  const shakeY = state.screenShake > 0.2 ? (Math.random() - 0.5) * state.screenShake * 2 : 0;

  ctx.save();
  ctx.translate(VIEW_WIDTH / 2 + shakeX, VIEW_HEIGHT / 2 + shakeY);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawBackground(ctx, state.map, state.tick);
  drawMap(ctx, state);

  for (const cs of state.casings) {
    ctx.save();
    ctx.translate(cs.x, cs.y);
    ctx.rotate(cs.angle);
    ctx.fillStyle = cs.color;
    ctx.fillRect(-2, -1, 4, 2);
    ctx.restore();
  }

  // Armaduras en el suelo
  for (const arm of state.armorsOnGround || []) {
    const bob = Math.sin(state.tick * 0.1 + arm.x) * 2;
    drawArmorSprite(ctx, arm.x, arm.y + bob, state.tick);
  }

  // Armas en el suelo con halo suave para distinguirlas rapido
  for (const w of state.weaponsOnGround) {
    const bob = w.throwActive ? 0 : Math.sin(state.tick * 0.1 + w.x) * 2;
    const def = WEAPONS[w.weaponId];
    ctx.fillStyle = "rgba(250, 204, 21, 0.16)";
    ctx.beginPath();
    ctx.ellipse(w.x, w.y + 4, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = def?.color || "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(w.x, w.y + 4, 13, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    drawWeaponSprite(ctx, w.weaponId, w.x, w.y - 2 + bob, w.dir, w.angle, 0);
  }

  // Accesorios o placas rotas volando
  for (const pr of state.props) {
    if (pr.kind === "armor_scrap") {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(pr.angle);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-5, -4, 10, 8);
      ctx.restore();
    } else {
      drawAccessoryProp(ctx, pr.char, pr.x, pr.y, pr.angle, 0.95);
    }
  }

  for (const p of state.players) {
    if (!p.dead && p.weapon?.weaponId === "francotirador") {
      const angle = p.dir === 1 ? p.aimAngle : Math.PI - p.aimAngle;
      const sx = p.x + p.dir * 12;
      const sy = p.y - (p.crouching ? 12 : 19);
      ctx.strokeStyle = "rgba(239, 68, 68, 0.32)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(angle) * 680, sy + Math.sin(angle) * 680);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const p of state.players) {
    if (p.invulnTicks > 0 && state.tick % 4 < 2) {
      ctx.globalAlpha = 0.55;
    }

    drawCharacterSprite(ctx, p.char, {
      x: p.x,
      y: p.y,
      dir: p.dir,
      walkPhase: p.walkPhase,
      onGround: p.onGround,
      vy: p.vy,
      crouching: p.crouching,
      sliding: p.sliding,
      gliding: p.gliding,
      dead: p.dead,
      ragdollAngle: p.ragdollAngle,
      squashX: p.squashX,
      squashY: p.squashY,
      leanAngle: p.leanAngle,
      mouthOpen: p.mouthOpen,
      hatDetached: p.hatDetached,
      hasArmor: p.hasArmor,
      hitFlash: p.hitFlashTicks > 0,
      slotIndex: p.slotIndex - 1,
      isHoldingWeapon: Boolean(p.weapon),
      aimAngle: p.aimAngle,
      recoilKick: p.recoilKick,
    });
    ctx.globalAlpha = 1;

    if (!p.dead && p.weapon) {
      const wx = p.x + p.dir * 8;
      const wy = p.y - (p.crouching ? 11 : 18);
      drawWeaponSprite(ctx, p.weapon.weaponId, wx, wy, p.dir, p.aimAngle, p.recoilKick);
    }

    if (!p.dead && p.meleeSwingTicks > 0) {
      ctx.save();
      ctx.translate(p.x + p.dir * 10, p.y - 16);
      ctx.scale(p.dir, 1);
      ctx.strokeStyle = "rgba(248, 250, 252, 0.85)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 26, -0.9, 0.7);
      ctx.stroke();
      ctx.restore();
    }

    if (!p.dead && p.stunTicks > 0) {
      ctx.fillStyle = "#fde047";
      for (let s = 0; s < 3; s++) {
        const a = state.tick * 0.25 + (s * Math.PI * 2) / 3;
        ctx.fillRect(p.x + Math.cos(a) * 10 - 1.5, p.y - 40 + Math.sin(a) * 3, 3, 3);
      }
    }

    if (!p.dead && p.gritoTicks > 0) {
      ctx.save();
      ctx.font = "900 11px system-ui, sans-serif";
      const tw = ctx.measureText(p.gritoText).width + 14;
      const bx = Math.max(36, Math.min(mapW - 36 - tw, p.x - tw / 2));
      const by = p.y - 58;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(bx, by, tw, 18);
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, tw, 18);
      ctx.fillStyle = "#09090b";
      ctx.textAlign = "center";
      ctx.fillText(p.gritoText, bx + tw / 2, by + 13);
      ctx.restore();
    }
  }

  drawProjectiles(ctx, state);

  for (const ex of state.explosions) {
    const progress = 1 - ex.ticks / ex.maxTicks;
    ctx.save();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = Math.max(1, 5 * (1 - progress));
    ctx.globalAlpha = 1 - progress;
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.radius * (0.35 + progress * 0.75), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
    ctx.beginPath();
    ctx.arc(ex.x, ex.y, ex.radius * (1 - progress) * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pt of state.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0.15, pt.life / pt.maxLife);
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // Cerrar transformacion de camara antes de dibujar HUD y banners fijos
  ctx.restore();

  drawHud(ctx, state, matchWins, targetWins);

  if (bannerText) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 9, 11, 0.74)";
    ctx.fillRect(0, VIEW_HEIGHT / 2 - 42, VIEW_WIDTH, 84);
    ctx.fillStyle = "#fde047";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(bannerText, VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 10, VIEW_WIDTH - 48);
    ctx.restore();
  }

  ctx.restore();
}
