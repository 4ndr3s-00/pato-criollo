// Personajes miticos/memes colombianos estilizados para arena tipo Duck Game.
// Dibujo procedural multi-parte para soportar squash-and-stretch, gestos, y accesorios que vuelan al recibir impacto.

export const PLAYER_SLOT_COLORS = ["#34d399", "#38bdf8", "#f59e0b", "#f472b6"];

export const CHARACTERS = [
  {
    id: "diomedes",
    name: "DIOMEDES",
    title: "El Cacique",
    color: "#f59e0b",
    shirtColor: "#f8fafc",
    pantsColor: "#1e293b",
    skinColor: "#d99b72",
    hairColor: "#18181b",
    hatStyle: "vueltiao",
    grito: "NOJODA!",
    voicePitch: 290,
  },
  {
    id: "betty",
    name: "BETTY",
    title: "La Fea",
    color: "#ec4899",
    shirtColor: "#db2777",
    pantsColor: "#312e81",
    skinColor: "#f1c29b",
    hairColor: "#1e1b18",
    hatStyle: "betty_glasses",
    grito: "AY DON ARMANDO!",
    voicePitch: 480,
  },
  {
    id: "elpibe",
    name: "EL PIBE",
    title: "El Eterno 10",
    color: "#eab308",
    shirtColor: "#facc15",
    pantsColor: "#1d4ed8",
    skinColor: "#d29368",
    hairColor: "#fde047",
    hatStyle: "afro",
    grito: "TODO BIEN!",
    voicePitch: 320,
  },
  {
    id: "frailejon",
    name: "FRAILEJON",
    title: "Ernesto Perez",
    color: "#22c55e",
    shirtColor: "#15803d",
    pantsColor: "#166534",
    skinColor: "#86efac",
    hairColor: "#4ade80",
    hatStyle: "frailejon_crown",
    grito: "CUIDA EL AGUA!",
    voicePitch: 410,
  },
  {
    id: "jorgebaron",
    name: "JORGE BARON",
    title: "El Show",
    color: "#3b82f6",
    shirtColor: "#1e3a8a",
    pantsColor: "#0f172a",
    skinColor: "#e8b48e",
    hairColor: "#94a3b8",
    hatStyle: "baron_mic",
    grito: "ENTUSIASMO!",
    voicePitch: 260,
  },
  {
    id: "supero",
    name: "SUPER O",
    title: "El Profe",
    color: "#ef4444",
    shirtColor: "#dc2626",
    pantsColor: "#1d4ed8",
    skinColor: "#a86b47",
    hairColor: "#18181b",
    hatStyle: "supero_visor",
    grito: "CON-CORRECTO!",
    voicePitch: 340,
  },
  {
    id: "octavio",
    name: "OCTAVIO MESA",
    title: "El Rey",
    color: "#a855f7",
    shirtColor: "#7e22ce",
    pantsColor: "#18181b",
    skinColor: "#dca178",
    hairColor: "#27272a",
    hatStyle: "paisa_hat",
    grito: "PA LAS QUE SEA!",
    voicePitch: 245,
  },
  {
    id: "juanvaldez",
    name: "JUAN VALDEZ",
    title: "El Cafetero",
    color: "#f97316",
    shirtColor: "#f8fafc",
    pantsColor: "#451a03",
    skinColor: "#d69870",
    hairColor: "#292524",
    hatStyle: "aguadeno",
    grito: "TINTO CARGADO!",
    voicePitch: 275,
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

/**
 * Dibuja el accesorio caracteristico de cada personaje (usado tanto en la cabeza como cuando sale volando).
 */
export function drawAccessoryProp(ctx, char, x, y, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  switch (char.hatStyle) {
    case "vueltiao": {
      // Sombrero vueltiao blanco/negro + gafas oscuras
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-13, -3, 26, 4);
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-10, -2, 20, 2);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-8, -9, 16, 7);
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-8, -5, 16, 2);
      break;
    }
    case "betty_glasses": {
      // Gafas gruesas de marco oscuro/rojo
      ctx.fillStyle = "#be123c";
      ctx.fillRect(-9, -4, 8, 6);
      ctx.fillRect(1, -4, 8, 6);
      ctx.fillRect(-2, -3, 4, 2);
      ctx.fillStyle = "rgba(224, 242, 254, 0.7)";
      ctx.fillRect(-7, -2, 4, 3);
      ctx.fillRect(3, -2, 4, 3);
      break;
    }
    case "afro": {
      // Melena dorada inconfundible + cinta tricolor
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(0, -4, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-9, -1, 7, 0, Math.PI * 2);
      ctx.arc(9, -1, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-9, -6, 18, 2);
      break;
    }
    case "frailejon_crown": {
      // Corona de flores amarillas del frailejon
      ctx.fillStyle = "#16a34a";
      ctx.fillRect(-10, -4, 20, 5);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(-6, -6, 3.5, 0, Math.PI * 2);
      ctx.arc(0, -8, 4, 0, Math.PI * 2);
      ctx.arc(6, -6, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "baron_mic": {
      // Microfono dorado de la patadita de la buena suerte
      ctx.fillStyle = "#334155";
      ctx.fillRect(-2, -1, 4, 9);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "supero_visor": {
      // Antifaz / visor de Super O
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-10, -4, 20, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-8, -3, 7, 3);
      ctx.fillRect(1, -3, 7, 3);
      break;
    }
    case "paisa_hat": {
      // Sombrero negro paisa con cinta morada
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-13, -3, 26, 4);
      ctx.fillRect(-8, -10, 16, 7);
      ctx.fillStyle = "#a855f7";
      ctx.fillRect(-8, -5, 16, 2);
      break;
    }
    case "aguadeno": {
      // Sombrero aguadeno cafetero con cinta cafe
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(-14, -3, 28, 4);
      ctx.fillRect(-8, -10, 16, 7);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-8, -5, 16, 2);
      break;
    }
  }

  ctx.restore();
}

/**
 * Dibuja un luchador animado multi-parte estilo Duck Game.
 * El origen (x, y) corresponde al centro inferior (pies sobre el suelo).
 */
export function drawCharacterSprite(ctx, char, pose) {
  const {
    x,
    y,
    dir = 1,
    walkPhase = 0,
    onGround = true,
    vy = 0,
    crouching = false,
    sliding = false,
    gliding = false,
    dead = false,
    ragdollAngle = 0,
    squashX = 1,
    squashY = 1,
    leanAngle = 0,
    mouthOpen = 0,
    hatDetached = false,
    hasArmor = false,
    hitFlash = false,
    slotIndex = 0,
    isHoldingWeapon = false,
    aimAngle = 0,
    recoilKick = 0,
  } = pose;

  ctx.save();
  ctx.translate(x, y);

  if (dead) {
    ctx.translate(0, -10);
    ctx.rotate(ragdollAngle);
    ctx.translate(0, 10);
  } else {
    ctx.rotate(leanAngle);
  }

  ctx.scale(dir * squashX, squashY);

  const crouchDrop = crouching && !dead ? 8 : 0;
  const slideOffset = sliding && !dead ? -3 : 0;
  ctx.translate(slideOffset, crouchDrop);

  // Sombra sutil en el suelo
  if (onGround && !dead) {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(0, -crouchDrop, 11, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Capa especial para Super O o poncho para Juan Valdez/Octavio
  if (char.id === "supero") {
    ctx.fillStyle = hitFlash ? "#ffffff" : "#b91c1c";
    const capeSwing = onGround ? Math.sin(walkPhase) * 2.5 : 5;
    ctx.beginPath();
    ctx.moveTo(-5, -21);
    ctx.lineTo(-14 - capeSwing, -6);
    ctx.lineTo(-6, -5);
    ctx.closePath();
    ctx.fill();
  }

  // Piernas animadas (2 pies estilo Duck Game)
  const stride = onGround && !crouching && !sliding ? Math.sin(walkPhase) : 0;
  const liftA = onGround && !crouching ? Math.max(0, -Math.cos(walkPhase)) * 3.5 : !onGround ? 3 : 0;
  const liftB = onGround && !crouching ? Math.max(0, Math.cos(walkPhase)) * 3.5 : !onGround ? 1 : 0;

  ctx.fillStyle = hitFlash ? "#ffffff" : char.pantsColor;
  // Pierna trasera
  ctx.fillRect(-5 - stride * 5, -9 - liftA, 5, 8);
  // Pierna delantera
  ctx.fillRect(1 + stride * 5, -9 - liftB, 5, 8);

  // Zapatos / patas
  ctx.fillStyle = hitFlash ? "#ffffff" : "#18181b";
  ctx.fillRect(-5 - stride * 5, -3 - liftA, 7, 3);
  ctx.fillRect(1 + stride * 5, -3 - liftB, 7, 3);

  // Torso (mas compacto al agacharse)
  const bodyTop = crouching ? -20 : -23;
  const bodyH = crouching ? 12 : 15;
  ctx.fillStyle = hitFlash ? "#ffffff" : char.shirtColor;
  ctx.fillRect(-8, bodyTop, 16, bodyH);

  // Detalles distintivos de vestuario
  if (!hitFlash) {
    if (char.id === "diomedes") {
      // Cadena dorada
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-2, bodyTop + 2, 5, 4);
    } else if (char.id === "elpibe") {
      // Franja #10
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(-7, bodyTop + 3, 14, 3);
    } else if (char.id === "jorgebaron") {
      // Corbata roja
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(1, bodyTop + 2, 3, 9);
    } else if (char.id === "juanvaldez" || char.id === "octavio") {
      // Ruana / poncho colombiano
      ctx.fillStyle = char.id === "juanvaldez" ? "#92400e" : "#581c87";
      ctx.fillRect(-9, bodyTop, 18, 9);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-9, bodyTop + 7, 18, 2);
    } else if (char.id === "frailejon") {
      // Textura de musgo/hojas
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(-9, bodyTop - 1, 18, bodyH + 2);
      ctx.fillStyle = "#166534";
      ctx.fillRect(-6, bodyTop + 4, 3, 3);
      ctx.fillRect(3, bodyTop + 7, 3, 3);
    }
  }

  // Ruana blindada / armadura si tiene shield
  if (hasArmor && !hitFlash) {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.strokeRect(-9, bodyTop - 1, 18, bodyH + 1);
  }

  // Borde sutil del color del jugador para lectura rapida en caos 4P
  if (!dead && slotIndex >= 0 && slotIndex < PLAYER_SLOT_COLORS.length) {
    ctx.fillStyle = PLAYER_SLOT_COLORS[slotIndex];
    ctx.fillRect(-8, bodyTop + bodyH - 2, 16, 2);
  }

  // Cabeza
  const headY = bodyTop - 7;
  ctx.fillStyle = hitFlash ? "#ffffff" : char.id === "frailejon" ? "#22c55e" : char.skinColor;
  ctx.fillRect(-8, headY - 6, 16, 13);

  // Pelo base segun personaje
  if (!hitFlash) {
    ctx.fillStyle = char.hairColor;
    if (char.id === "betty") {
      // Capul y pelo largo
      ctx.fillRect(-9, headY - 7, 18, 5);
      ctx.fillRect(-9, headY - 3, 4, 10);
    } else if (char.id === "jorgebaron") {
      ctx.fillRect(-8, headY - 7, 16, 4);
    } else if (char.id !== "frailejon") {
      ctx.fillRect(-8, headY - 7, 16, 3);
    }
  }

  // Ojos expresivos (X si esta muerto)
  if (dead) {
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1, headY - 3);
    ctx.lineTo(5, headY + 1);
    ctx.moveTo(5, headY - 3);
    ctx.lineTo(1, headY + 1);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(1, headY - 3, 5, 4);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(3, headY - 2, 2.5, 2.5);

    // Gafas oscuras fijas de Diomedes (se quitan si perdio sombrero/prop? mantenemos en prop o cara)
    if (char.id === "diomedes" && !hatDetached) {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, headY - 3, 7, 3);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(1, headY - 2, 2, 1);
    }

    // Bigote iconico para El Pibe, Octavio, Juan Valdez, Frailejon
    if (
      char.id === "elpibe" ||
      char.id === "octavio" ||
      char.id === "juanvaldez" ||
      char.id === "frailejon"
    ) {
      ctx.fillStyle = char.id === "elpibe" ? "#eab308" : "#27272a";
      ctx.fillRect(0, headY + 2, 7, 2.5);
    }
  }

  // Boca animada al hacer Grito/Quack (o sonrisa con brackets de Betty)
  if (mouthOpen > 0.08 && !dead) {
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(2, headY + 3, 6, 2 + mouthOpen * 4);
    ctx.fillStyle = "#fca5a5";
    ctx.fillRect(3, headY + 4 + mouthOpen * 2, 4, 1.5);
  } else if (char.id === "betty" && !dead) {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(2, headY + 3, 5, 2);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(3, headY + 3, 1, 2);
    ctx.fillRect(5, headY + 3, 1, 2);
  }

  // Accesorio en cabeza (si no ha volado por golpe)
  if (!hatDetached) {
    if (char.id === "betty") {
      drawAccessoryProp(ctx, char, 2, headY - 1, 0, 0.85);
    } else if (char.id === "supero") {
      drawAccessoryProp(ctx, char, 1, headY - 1, 0, 0.85);
    } else if (char.id === "jorgebaron") {
      // Microfono en la mano cuando no tiene arma
      if (!isHoldingWeapon && !dead) {
        drawAccessoryProp(ctx, char, 9, bodyTop + 4, 0.3, 0.9);
      }
    } else {
      drawAccessoryProp(ctx, char, 0, headY - 6, 0, 0.95);
    }
  }

  // Ala / brazo delantero animado (aletear al planear o sostener arma)
  const wingFlap = gliding ? Math.sin(performance.now() * 0.045) * 0.9 : Math.sin(walkPhase) * 0.15;
  ctx.save();
  ctx.translate(2, bodyTop + 5);
  if (isHoldingWeapon) {
    ctx.rotate(aimAngle);
    ctx.translate(-recoilKick, 0);
  } else {
    ctx.rotate(gliding ? -0.6 + wingFlap : vy < -1 ? -0.45 : wingFlap);
  }
  ctx.fillStyle = hitFlash ? "#ffffff" : char.shirtColor;
  ctx.fillRect(-2, -2, 8, 5);
  ctx.fillStyle = hitFlash ? "#ffffff" : char.id === "frailejon" ? "#22c55e" : char.skinColor;
  ctx.fillRect(5, -2, 4, 4);
  ctx.restore();

  ctx.restore();
}
