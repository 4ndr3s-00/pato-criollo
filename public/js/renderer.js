// Renderizador 2D crisp (960x540) estilo Duck Game en ambiente nocturno de plaza colombiana.
import { ARENA_HEIGHT, ARENA_WIDTH } from "./map.js";
import { PLAYER_SLOT_COLORS, drawAccessoryProp, drawCharacterSprite } from "./characters.js";
import { WEAPONS, drawWeaponSprite } from "./weapons.js";

const SKY_STARS = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 137) % 900) + 30,
  y: ((i * 73) % 180) + 32,
  size: i % 3 === 0 ? 2 : 1.2,
  phase: i * 0.7,
}));

function drawBackground(ctx, tick) {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  grad.addColorStop(0, "#0b1021");
  grad.addColorStop(0.55, "#171c36");
  grad.addColorStop(1, "#23192d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Estrellas titilantes
  for (const st of SKY_STARS) {
    const alpha = 0.35 + 0.45 * Math.sin(tick * 0.04 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
    ctx.fillRect(st.x, st.y, st.size, st.size);
  }

  // Silueta de montanas andinas al fondo
  ctx.fillStyle = "#111428";
  ctx.beginPath();
  ctx.moveTo(0, 492);
  ctx.lineTo(0, 355);
  ctx.lineTo(140, 275);
  ctx.lineTo(290, 345);
  ctx.lineTo(470, 245);
  ctx.lineTo(655, 340);
  ctx.lineTo(810, 270);
  ctx.lineTo(960, 345);
  ctx.lineTo(960, 492);
  ctx.closePath();
  ctx.fill();

  // Luces lejanas de ciudad en ladera
  ctx.fillStyle = "rgba(251, 191, 36, 0.32)";
  for (let x = 60; x < 910; x += 26) {
    const h = 385 + ((x * 19) % 55);
    ctx.fillRect(x, h, 3, 2);
  }

  // Guirnalda de farolitos tricolor arriba de la plaza
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(28, 42);
  ctx.quadraticCurveTo(480, 74, 932, 42);
  ctx.stroke();

  const bulbColors = ["#facc15", "#2563eb", "#dc2626"];
  for (let i = 1; i <= 14; i++) {
    const t = i / 15;
    const bx = 28 + (932 - 28) * t;
    const by = (1 - t) * (1 - t) * 42 + 2 * (1 - t) * t * 74 + t * t * 42;
    const c = bulbColors[i % 3];
    const pulse = 0.65 + 0.35 * Math.sin(tick * 0.08 + i);
    ctx.fillStyle = c;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMap(ctx, state) {
  const { map, crates, spawners, tick } = state;

  // Solidos y obstaculos
  for (const s of map.solids) {
    if (s.kind === "floor") {
      ctx.fillStyle = "#27272a";
      ctx.fillRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = "#3f3f46";
      ctx.fillRect(s.x, s.y, s.w, 6);
      // Baldosa de plaza
      ctx.fillStyle = "#18181b";
      for (let tx = 28; tx < ARENA_WIDTH - 28; tx += 36) {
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

  // Cajas destructibles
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

  // 3 Plataformas atravesables desde abajo
  for (const p of map.platforms) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    // Borde superior tricolor sutil (amarillo/azul/rojo)
    ctx.fillStyle = "#facc15";
    ctx.fillRect(p.x, p.y, p.w, 3);
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(p.x, p.y + 3, p.w, 2);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(p.x, p.y + 5, p.w, 2);
    // Soportes laterales
    ctx.fillStyle = "#475569";
    ctx.fillRect(p.x + 8, p.y + p.h, 6, 8);
    ctx.fillRect(p.x + p.w - 14, p.y + p.h, 6, 8);
  }

  // Pedestales de armas con indicador de recarga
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
}

function drawProjectiles(ctx, state) {
  const { projectiles, tick } = state;
  const strobeColor = Math.floor(tick / 2) % 2 === 0 ? "#fde047" : "#ef4444";

  for (const b of projectiles) {
    if (b.type === "pixel" || b.type === "pellet") {
      // Bala minimalista estilo Duck Game: pixel que cambia entre amarillo y rojo + estela
      ctx.strokeStyle = "rgba(253, 224, 71, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.fillStyle = strobeColor;
      ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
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
    } else if (b.type === "grenade") {
      const blinkFast = b.fuseTicks < 28 ? tick % 4 < 2 : tick % 10 < 5;
      ctx.fillStyle = blinkFast ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 1.2;
      ctx.stroke();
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
  const count = state.players.length;
  const cardW = 200;
  const gap = 12;
  const totalW = count * cardW + (count - 1) * gap;
  const startX = (ARENA_WIDTH - totalW) / 2;

  for (let i = 0; i < count; i++) {
    const p = state.players[i];
    const cx = startX + i * (cardW + gap);
    const cy = 28;
    const slotColor = PLAYER_SLOT_COLORS[p.slotIndex - 1] || "#e4e4e7";
    const wins = matchWins[p.slotIndex] || 0;

    ctx.fillStyle = p.dead ? "rgba(24, 24, 27, 0.72)" : "rgba(9, 9, 11, 0.82)";
    ctx.fillRect(cx, cy, cardW, 38);
    ctx.strokeStyle = p.dead ? "#3f3f46" : slotColor;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx, cy, cardW, 38);

    // Barra lateral color jugador
    ctx.fillStyle = slotColor;
    ctx.fillRect(cx, cy, 5, 38);

    // Nombre jugador + personaje
    ctx.fillStyle = p.dead ? "#71717a" : "#f4f4f5";
    ctx.font = "800 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`J${p.slotIndex} · ${p.char.name}`, cx + 11, cy + 14);

    // Arma actual y municion
    ctx.font = "700 10px ui-monospace, monospace";
    if (p.dead) {
      ctx.fillStyle = "#f43f5e";
      ctx.fillText("ELIMINADO", cx + 11, cy + 29);
    } else if (p.weapon) {
      const def = WEAPONS[p.weapon.weaponId];
      ctx.fillStyle = "#fbbf24";
      const ammoStr = p.weapon.weaponId === "machete" ? "INF" : String(p.weapon.ammo);
      ctx.fillText(`${def ? def.shortName : ""} [${ammoStr}]`, cx + 11, cy + 29);
    } else {
      ctx.fillStyle = "#71717a";
      ctx.fillText("SIN ARMA", cx + 11, cy + 29);
    }

    // Puntos de ronda (cuadraditos a la derecha)
    for (let w = 0; w < targetWins; w++) {
      const px = cx + cardW - 12 - (targetWins - 1 - w) * 10;
      const py = cy + 14;
      ctx.fillStyle = w < wins ? "#facc15" : "#27272a";
      ctx.fillRect(px, py, 7, 10);
    }
  }
}

export function renderArena(ctx, state, matchWins, targetWins, bannerText) {
  ctx.save();

  if (state.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * state.screenShake * 2;
    const sy = (Math.random() - 0.5) * state.screenShake * 2;
    ctx.translate(sx, sy);
  }

  drawBackground(ctx, state.tick);
  drawMap(ctx, state);

  // Casquillos en el suelo
  for (const cs of state.casings) {
    ctx.save();
    ctx.translate(cs.x, cs.y);
    ctx.rotate(cs.angle);
    ctx.fillStyle = cs.color;
    ctx.fillRect(-2, -1, 4, 2);
    ctx.restore();
  }

  // Armas en el suelo
  for (const w of state.weaponsOnGround) {
    const bob = w.throwActive ? 0 : Math.sin(state.tick * 0.1 + w.x) * 2;
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.beginPath();
    ctx.ellipse(w.x, w.y + 4, 11, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    drawWeaponSprite(ctx, w.weaponId, w.x, w.y - 2 + bob, w.dir, w.angle, 0);
  }

  // Accesorios volando (sombreros / gafas)
  for (const pr of state.props) {
    drawAccessoryProp(ctx, pr.char, pr.x, pr.y, pr.angle, 0.95);
  }

  // Miras laser de francotirador antes de jugadores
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
      ctx.lineTo(sx + Math.cos(angle) * 520, sy + Math.sin(angle) * 520);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Jugadores y sus armas equipadas
  for (const p of state.players) {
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

    if (!p.dead && p.weapon) {
      const wx = p.x + p.dir * 8;
      const wy = p.y - (p.crouching ? 11 : 18);
      drawWeaponSprite(ctx, p.weapon.weaponId, wx, wy, p.dir, p.aimAngle, p.recoilKick);
    }

    // Arco de corte de machete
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

    // Indicador de aturdido
    if (!p.dead && p.stunTicks > 0) {
      ctx.fillStyle = "#fde047";
      for (let s = 0; s < 3; s++) {
        const a = state.tick * 0.25 + (s * Math.PI * 2) / 3;
        ctx.fillRect(p.x + Math.cos(a) * 10 - 1.5, p.y - 38 + Math.sin(a) * 3, 3, 3);
      }
    }

    // Globo de grito colombiano
    if (!p.dead && p.gritoTicks > 0) {
      ctx.save();
      ctx.font = "900 11px system-ui, sans-serif";
      const tw = ctx.measureText(p.gritoText).width + 14;
      const bx = Math.max(36, Math.min(ARENA_WIDTH - 36 - tw, p.x - tw / 2));
      const by = p.y - 54;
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

  // Explosiones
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

  // Particulas
  for (const pt of state.particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0.15, pt.life / pt.maxLife);
    ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, state, matchWins, targetWins);

  // Banner central (PELEA!, GANADOR DE RONDA, PAUSA)
  if (bannerText) {
    ctx.save();
    ctx.fillStyle = "rgba(9, 9, 11, 0.74)";
    ctx.fillRect(0, ARENA_HEIGHT / 2 - 42, ARENA_WIDTH, 84);
    ctx.fillStyle = "#fde047";
    ctx.font = "900 32px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(bannerText, ARENA_WIDTH / 2, ARENA_HEIGHT / 2 + 10);
    ctx.restore();
  }

  ctx.restore();
}
