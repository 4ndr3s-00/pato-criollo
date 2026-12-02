// Personajes miticos/memes colombianos + crew personalizado (Dilan, Esteban, Daniel, Andres).
// Dibujo procedural multi-parte con soporte para proporciones personalizadas, animaciones fluidas y accesorios desmontables.

export const PLAYER_SLOT_COLORS = ["#34d399", "#38bdf8", "#f59e0b", "#f472b6", "#a78bfa", "#fb7185"];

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
  {
    id: "dilan",
    name: "DILAN",
    title: "Rizos Largos",
    color: "#38bdf8",
    shirtColor: "#cbd5e1", // camisa blanca oscuro
    pantsColor: "#2563eb", // pantalones azules
    skinColor: "#7c4a2d",  // moreno
    hairColor: "#18181b",
    bodyScaleX: 0.85,      // delgado
    bodyScaleY: 1.16,      // mas alto
    hatStyle: "dilan_curls",
    grito: "WHAT DO YOU GET THAT?",
    voicePitch: 305,
  },
  {
    id: "esteban",
    name: "ESTEBAN",
    title: "La Casita",
    color: "#3b82f6",
    shirtColor: "#1d4ed8", // buzo azul
    pantsColor: "#7dd3fc", // pantalon azul claro
    skinColor: "#e6b08a",
    hairColor: "#27272a",
    bodyScaleX: 1.28,      // mas ancho (gordito)
    bodyScaleY: 1.0,       // tamano normal
    hatStyle: "esteban_band",
    grito: "BETANO MI CASITA",
    voicePitch: 270,
  },
  {
    id: "daniel",
    name: "DANIEL",
    title: "Modo Nocturno",
    color: "#94a3b8",
    shirtColor: "#64748b", // buzo gris
    pantsColor: "#111827", // pantalones negros
    skinColor: "#7a492c",  // moreno
    hairColor: "#18181b",
    bodyScaleX: 0.85,      // delgado
    bodyScaleY: 1.16,      // alto
    hatStyle: "daniel_shades",
    grito: "MILEROTICOS",
    voicePitch: 295,
  },
  {
    id: "andres",
    name: "ANDRES",
    title: "El Arquitecto",
    color: "#d6c4a0",
    shirtColor: "#d6c4a0", // buzo beige
    pantsColor: "#7dd3fc", // pantalon baggie azul claro
    skinColor: "#e0ab82",
    hairColor: "#1c1917",
    bodyScaleX: 1.0,
    bodyScaleY: 1.0,
    baggyPants: true,
    hatStyle: "andres_cap_glasses",
    grito: "MANO NO SE META CON FEAS",
    voicePitch: 330,
  },
  {
    id: "camille",
    name: "CAMILLE",
    title: "Puntas Rojizas",
    color: "#be123c",
    shirtColor: "#1f2937",
    pantsColor: "#312e81",
    skinColor: "#e8b996",
    hairColor: "#271c19",
    tipColor: "#991b1b", // puntas rojizas oscuras
    bodyScaleX: 0.96,
    bodyScaleY: 0.98,
    hatStyle: "camille_redtips",
    grito: "ES CAMILA NO CAMILLE",
    voicePitch: 455,
  },
  {
    id: "jesu",
    name: "JESU",
    title: "Siempre Espelucao",
    color: "#2dd4bf",
    shirtColor: "#0f766e",
    pantsColor: "#1e293b",
    skinColor: "#dba078",
    hairColor: "#1c1917",
    bodyScaleX: 0.94,
    bodyScaleY: 0.84, // pequeno
    hatStyle: "jesu_messy_glasses",
    grito: "VEDA QUE SI BRO",
    voicePitch: 365,
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

/**
 * Dibuja el accesorio caracteristico de cada personaje (usado en la cabeza y al salir volando).
 */
export function drawAccessoryProp(ctx, char, x, y, angle = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  switch (char.hatStyle) {
    case "vueltiao": {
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
      ctx.fillStyle = "#334155";
      ctx.fillRect(-2, -1, 4, 9);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "supero_visor": {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-10, -4, 20, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(-8, -3, 7, 3);
      ctx.fillRect(1, -3, 7, 3);
      break;
    }
    case "paisa_hat": {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-13, -3, 26, 4);
      ctx.fillRect(-8, -10, 16, 7);
      ctx.fillStyle = "#a855f7";
      ctx.fillRect(-8, -5, 16, 2);
      break;
    }
    case "aguadeno": {
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(-14, -3, 28, 4);
      ctx.fillRect(-8, -10, 16, 7);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-8, -5, 16, 2);
      break;
    }
    case "dilan_curls": {
      // Rizos largos voluminosos
      ctx.fillStyle = "#18181b";
      for (const [cx, cy, r] of [
        [-6, -4, 4.5],
        [0, -6, 5],
        [6, -4, 4.5],
        [-9, 1, 4],
        [-9, 6, 3.5],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "esteban_band": {
      // Cinta / gorrita deportiva azul
      ctx.fillStyle = "#1e40af";
      ctx.fillRect(-9, -3, 18, 4);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-3, -3, 6, 2);
      break;
    }
    case "daniel_shades": {
      // Lentes oscuros urbanos
      ctx.fillStyle = "#09090b";
      ctx.fillRect(-7, -3, 6, 4);
      ctx.fillRect(1, -3, 7, 4);
      ctx.fillRect(-1, -2, 2, 1.5);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(2, -2, 2, 1);
      break;
    }
    case "andres_cap_glasses": {
      // Gorra negra hacia atras (visera hacia -x) + gafas rectangulares
      ctx.fillStyle = "#09090b";
      ctx.fillRect(-8, -9, 16, 6);
      ctx.fillRect(-15, -5, 9, 3); // visera hacia atras
      ctx.fillStyle = "#3f3f46";
      ctx.fillRect(-4, -6, 5, 2);  // broche trasero
      // Gafas rectangulares nitidas
      ctx.strokeStyle = "#18181b";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -2, 7, 4.5);
      ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
      ctx.fillRect(1, -1, 5, 2.5);
      break;
    }
    case "camille_redtips": {
      // Diadema / copete superior y mechon con puntas rojizas oscuras
      ctx.fillStyle = "#881337";
      ctx.fillRect(-8, -4, 15, 2.5);
      ctx.fillStyle = "#271c19";
      ctx.fillRect(-10, -2, 5, 9);
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(-10, 5, 5, 4);
      ctx.fillStyle = "#be123c";
      ctx.fillRect(-9, 7, 3, 2);
      break;
    }
    case "jesu_messy_glasses": {
      // Gafas oscuras + mechas rebeldes espelucadas arriba
      ctx.fillStyle = "#1c1917";
      ctx.beginPath();
      ctx.moveTo(-7, -3); ctx.lineTo(-9, -10); ctx.lineTo(-3, -5);
      ctx.lineTo(0, -12); ctx.lineTo(3, -5); ctx.lineTo(8, -10); ctx.lineTo(6, -3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(0, -2, 7, 4.5);
      ctx.fillStyle = "rgba(186, 230, 253, 0.5)";
      ctx.fillRect(1, -1, 5, 2.5);
      break;
    }
  }

  ctx.restore();
}

/**
 * Dibuja un luchador animado multi-parte estilo Duck Game.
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

  const scaleX = char.bodyScaleX || 1;
  const scaleY = char.bodyScaleY || 1;

  ctx.save();
  ctx.translate(x, y);

  if (dead) {
    ctx.translate(0, -10);
    ctx.rotate(ragdollAngle);
    ctx.translate(0, 10);
  } else {
    ctx.rotate(leanAngle);
  }

  ctx.scale(dir * squashX * scaleX, squashY * scaleY);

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

  // Capa de Super O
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

  // Piernas animadas (pantalon baggie mas ancho para Andres)
  const stride = onGround && !crouching && !sliding ? Math.sin(walkPhase) : 0;
  const liftA = onGround && !crouching ? Math.max(0, -Math.cos(walkPhase)) * 3.5 : !onGround ? 3 : 0;
  const liftB = onGround && !crouching ? Math.max(0, Math.cos(walkPhase)) * 3.5 : !onGround ? 1 : 0;
  const legW = char.baggyPants ? 7 : 5;

  ctx.fillStyle = hitFlash ? "#ffffff" : char.pantsColor;
  ctx.fillRect(-6 - stride * 5, -9 - liftA, legW, 8);
  ctx.fillRect(0 + stride * 5, -9 - liftB, legW, 8);

  // Zapatos / tenis
  ctx.fillStyle = hitFlash ? "#ffffff" : "#18181b";
  ctx.fillRect(-6 - stride * 5, -3 - liftA, legW + 1.5, 3);
  ctx.fillRect(0 + stride * 5, -3 - liftB, legW + 1.5, 3);

  // Torso
  const bodyTop = crouching ? -20 : -23;
  const bodyH = crouching ? 12 : 15;
  ctx.fillStyle = hitFlash ? "#ffffff" : char.shirtColor;
  ctx.fillRect(-8, bodyTop, 16, bodyH);

  // Detalles de ropa
  if (!hitFlash) {
    if (char.id === "diomedes") {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-2, bodyTop + 2, 5, 4);
    } else if (char.id === "elpibe") {
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(-7, bodyTop + 3, 14, 3);
    } else if (char.id === "jorgebaron") {
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(1, bodyTop + 2, 3, 9);
    } else if (char.id === "juanvaldez" || char.id === "octavio") {
      ctx.fillStyle = char.id === "juanvaldez" ? "#92400e" : "#581c87";
      ctx.fillRect(-9, bodyTop, 18, 9);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-9, bodyTop + 7, 18, 2);
    } else if (char.id === "frailejon") {
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(-9, bodyTop - 1, 18, bodyH + 2);
      ctx.fillStyle = "#166534";
      ctx.fillRect(-6, bodyTop + 4, 3, 3);
      ctx.fillRect(3, bodyTop + 7, 3, 3);
    } else if (char.id === "esteban" || char.id === "daniel" || char.id === "andres") {
      // Detalle de buzo (capucha trasera y bolsillo delantero)
      ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
      ctx.fillRect(-9, bodyTop, 5, 4);
      ctx.fillRect(-4, bodyTop + bodyH - 6, 9, 4);
    } else if (char.id === "dilan" || char.id === "camille") {
      // Cuello limpio de camisa/top
      ctx.fillStyle = char.id === "camille" ? "#881337" : "#94a3b8";
      ctx.fillRect(-3, bodyTop, 7, 3);
      ctx.fillRect(1, bodyTop + 3, 1.5, 9);
    } else if (char.id === "jesu") {
      ctx.fillStyle = "#14b8a6";
      ctx.fillRect(-8, bodyTop, 16, 2.5);
      ctx.fillRect(-4, bodyTop + bodyH - 5, 8, 3);
    }
  }

  // Chaleco / Armadura tactica visible cuando tiene proteccion extra
  if (hasArmor && !hitFlash) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
    ctx.fillRect(-9, bodyTop, 18, bodyH - 2);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-6, bodyTop + 3, 12, 6);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-9, bodyTop, 18, bodyH - 2);
  }

  // Borde inferior color de jugador
  if (!dead && slotIndex >= 0 && slotIndex < PLAYER_SLOT_COLORS.length) {
    ctx.fillStyle = PLAYER_SLOT_COLORS[slotIndex];
    ctx.fillRect(-8, bodyTop + bodyH - 2, 16, 2);
  }

  // Cabeza
  const headY = bodyTop - 7;
  ctx.fillStyle = hitFlash ? "#ffffff" : char.id === "frailejon" ? "#22c55e" : char.skinColor;
  ctx.fillRect(-8, headY - 6, 16, 13);

  // Cabello base segun personaje
  if (!hitFlash) {
    ctx.fillStyle = char.hairColor;
    if (char.id === "betty") {
      ctx.fillRect(-9, headY - 7, 18, 5);
      ctx.fillRect(-9, headY - 3, 4, 10);
    } else if (char.id === "dilan") {
      // Rizos largos caidos por detras y los lados (aun si pierde algun rizo de arriba)
      ctx.fillRect(-10, headY - 6, 5, 16);
      ctx.beginPath();
      ctx.arc(-8, headY + 9, 3, 0, Math.PI * 2);
      ctx.arc(-5, headY + 10, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (char.id === "andres") {
      // Cabello un poco largo saliendo por debajo de la gorra
      ctx.fillRect(-9, headY - 5, 5, 12);
      ctx.fillRect(-8, headY - 7, 15, 3);
    } else if (char.id === "camille") {
      // Cabello castano oscuro arriba/largo atras con puntas rojizas oscuras abajo
      ctx.fillRect(-8, headY - 7, 16, 4);
      ctx.fillRect(-10, headY - 5, 5, 13);
      ctx.fillRect(4, headY - 4, 3, 8);
      ctx.fillStyle = char.tipColor || "#991b1b";
      ctx.fillRect(-10, headY + 6, 5, 6);
      ctx.fillRect(4, headY + 3, 3, 4);
      ctx.fillStyle = "#be123c";
      ctx.fillRect(-9, headY + 9, 3, 3);
    } else if (char.id === "jesu") {
      // Siempre espelucao (picos alborotados en la cabeza aunque pierda accesorio)
      ctx.beginPath();
      ctx.moveTo(-8, headY - 5);
      ctx.lineTo(-10, headY - 10);
      ctx.lineTo(-4, headY - 7);
      ctx.lineTo(-1, headY - 11);
      ctx.lineTo(3, headY - 7);
      ctx.lineTo(7, headY - 10);
      ctx.lineTo(8, headY - 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-9, headY - 5, 4, 6);
    } else if (char.id === "daniel") {
      // Cabello corto limpio
      ctx.fillRect(-8, headY - 7, 16, 3);
    } else if (char.id === "jorgebaron") {
      ctx.fillRect(-8, headY - 7, 16, 4);
    } else if (char.id !== "frailejon") {
      ctx.fillRect(-8, headY - 7, 16, 3);
    }
  }

  // Ojos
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

    if (char.id === "diomedes" && !hatDetached) {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, headY - 3, 7, 3);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(1, headY - 2, 2, 1);
    }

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

  // Boca animada al gritar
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

  // Accesorio en cabeza (desmontable al recibir impacto)
  if (!hatDetached) {
    if (char.id === "betty" || char.id === "supero" || char.id === "daniel" || char.id === "jesu") {
      drawAccessoryProp(ctx, char, 1.5, headY - 1, 0, 0.88);
    } else if (char.id === "andres") {
      drawAccessoryProp(ctx, char, 0, headY - 1, 0, 0.95);
    } else if (char.id === "camille") {
      drawAccessoryProp(ctx, char, 0, headY - 3, 0, 0.96);
    } else if (char.id === "dilan") {
      drawAccessoryProp(ctx, char, 0, headY - 5, 0, 0.98);
    } else if (char.id === "jorgebaron") {
      if (!isHoldingWeapon && !dead) {
        drawAccessoryProp(ctx, char, 9, bodyTop + 4, 0.3, 0.9);
      }
    } else {
      drawAccessoryProp(ctx, char, 0, headY - 6, 0, 0.95);
    }
  }

  // Brazo / ala delantera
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
