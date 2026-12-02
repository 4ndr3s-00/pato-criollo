// Logica opcional de jugador CPU para practicar o completar sala si se habilita en un slot.

export function createBotBrains(players) {
  const map = new Map();
  for (const p of players) {
    if (p.isBot) {
      map.set(p.slotIndex, { thinkTimer: 0, jumpCooldown: 0, jumpHoldTicks: 0, wanderDir: p.dir });
    }
  }
  return map;
}

function triggerBotJump(out, brain, cooldown = 28, holdTicks = 20) {
  out.jumpJustPressed = true;
  out.jumpHeld = true;
  brain.jumpHoldTicks = holdTicks;
  brain.jumpCooldown = cooldown;
}

export function computeBotInput(state, botPlayer, brain, rng = Math.random) {
  const out = {
    left: false,
    right: false,
    up: false,
    down: false,
    downJustPressed: false,
    jumpHeld: false,
    jumpJustPressed: false,
    shootHeld: false,
    shootJustPressed: false,
    grabJustPressed: false,
    quackJustPressed: false,
  };

  if (botPlayer.dead || botPlayer.stunTicks > 0) return out;
  if (brain.jumpCooldown > 0) brain.jumpCooldown -= 1;
  if (brain.jumpHoldTicks > 0) {
    brain.jumpHoldTicks -= 1;
    out.jumpHeld = true;
  }

  // Buscar enemigo vivo mas cercano
  let nearestEnemy = null;
  let nearestEnemyDist = Infinity;
  for (const other of state.players) {
    if (other.dead || other.slotIndex === botPlayer.slotIndex) continue;
    const d = Math.hypot(other.x - botPlayer.x, other.y - botPlayer.y);
    if (d < nearestEnemyDist) {
      nearestEnemyDist = d;
      nearestEnemy = other;
    }
  }

  // Si no tiene arma (o sin balas), buscar arma en el mapa
  if (!botPlayer.weapon || botPlayer.weapon.ammo <= 0) {
    if (botPlayer.weapon && botPlayer.weapon.ammo <= 0) {
      out.grabJustPressed = true; // lanzar arma vacia
      return out;
    }

    let bestW = null;
    let bestDist = Infinity;
    for (const w of state.weaponsOnGround) {
      if (w.ammo <= 0) continue;
      const d = Math.hypot(w.x - botPlayer.x, w.y - botPlayer.y);
      if (d < bestDist) {
        bestDist = d;
        bestW = w;
      }
    }

    if (bestW) {
      if (bestDist < 30) {
        out.grabJustPressed = true;
      } else {
        out.left = bestW.x < botPlayer.x - 8;
        out.right = bestW.x > botPlayer.x + 8;
        const blocked = (out.left || out.right) && Math.abs(botPlayer.vx) < 0.2;
        if ((bestW.y < botPlayer.y - 36 || blocked) && botPlayer.onGround && brain.jumpCooldown <= 0) {
          triggerBotJump(out, brain, 28, 22);
        } else if (bestW.y > botPlayer.y + 42 && botPlayer.onPlatform && rng() < 0.14) {
          out.down = true;
          out.downJustPressed = true;
        }
      }
      return out;
    }
  }

  if (!nearestEnemy) return out;

  const dx = nearestEnemy.x - botPlayer.x;
  const dy = nearestEnemy.y - botPlayer.y;
  const alignedY = Math.abs(dy) < 30;
  const desiredDist = botPlayer.weapon?.weaponId === "machete" ? 28 : 170;

  if (Math.abs(dx) > desiredDist) {
    out.left = dx < 0;
    out.right = dx > 0;
  } else if (Math.abs(dx) < 75 && botPlayer.weapon?.weaponId !== "machete") {
    // Retroceder un poco si esta muy encima con arma de fuego
    out.left = dx > 0;
    out.right = dx < 0;
  } else {
    // Mirar hacia el enemigo sin moverse demasiado
    if ((dx > 0 && botPlayer.dir < 0) || (dx < 0 && botPlayer.dir > 0)) {
      out.left = dx < 0;
      out.right = dx > 0;
    }
  }

  if (dy < -42 && botPlayer.onGround && brain.jumpCooldown <= 0) {
    triggerBotJump(out, brain, 32, 22);
  } else if (dy > 55 && botPlayer.onPlatform && rng() < 0.08) {
    out.down = true;
    out.downJustPressed = true;
  }

  // Saltar obstaculos de piso si queda atascado
  if ((out.left || out.right) && Math.abs(botPlayer.vx) < 0.2 && botPlayer.onGround && brain.jumpCooldown <= 0) {
    triggerBotJump(out, brain, 24, 18);
  }

  // Disparar cuando esta alineado y mirando hacia el objetivo
  const facingEnemy = (dx >= 0 && botPlayer.dir === 1) || (dx <= 0 && botPlayer.dir === -1);
  if (botPlayer.weapon && facingEnemy && alignedY && Math.abs(dx) < 520) {
    if (rng() < 0.24) {
      out.shootJustPressed = true;
      out.shootHeld = true;
    }
  }

  if (rng() < 0.003) {
    out.quackJustPressed = true;
  }

  return out;
}
