import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { WebSocket } from "ws";

import { createAppServer, normalizeRoomCode } from "../server.js";
import { CHARACTERS, PLAYER_SLOT_COLORS, getCharacterById } from "../public/js/characters.js";
import { MAP_DATA, MAP_ORDER, MAPS, getRotationOrder } from "../public/js/map.js";
import { WEAPONS, createWeaponEntity } from "../public/js/weapons.js";
import { PHYS, createRoundState, segmentIntersectsRect, stepRound } from "../public/js/physics.js";
import { VIEW_HEIGHT, VIEW_WIDTH, createCameraState, stepCamera } from "../public/js/renderer.js";

function waitForMessage(ws, predicate) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout waiting for WebSocket message"));
    }, 3000);

    function onMessage(raw) {
      let msg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (predicate(msg)) {
        cleanup();
        resolve(msg);
      }
    }

    function onError(err) {
      cleanup();
      reject(err);
    }

    function cleanup() {
      clearTimeout(timer);
      ws.off("message", onMessage);
      ws.off("error", onError);
    }

    ws.on("message", onMessage);
    ws.on("error", onError);
  });
}

test("normalizeRoomCode sanitizes and uppercases codes", () => {
  assert.equal(normalizeRoomCode("ab12!@#"), "AB12");
  assert.equal(normalizeRoomCode(""), "DEFAULT");
});

test("HTTP endpoints serve game, controller, whoami LAN info, public tunnel fallback, and local QR SVG", async () => {
  const { server, setPublicTunnel } = createAppServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const homeRes = await fetch(`${base}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.match(homeHtml, /PATO CRIOLLO/);

    const ctrlRes = await fetch(`${base}/control`);
    assert.equal(ctrlRes.status, 200);
    const ctrlHtml = await ctrlRes.text();
    assert.match(ctrlHtml, /id="joystick"/);
    assert.match(ctrlHtml, /id="joy-knob"/);
    assert.match(ctrlHtml, /data-control="A"/);
    assert.match(ctrlHtml, /data-control="X"/);
    assert.match(ctrlHtml, /patoCriolloPadLayout_v1/);
    assert.match(ctrlHtml, /DOWN:\s*ny\s*>=\s*0\.88/);

    const whoRes = await fetch(`${base}/whoami`);
    assert.equal(whoRes.status, 200);
    const who = await whoRes.json();
    assert.match(who.ip, /^\d+\.\d+\.\d+\.\d+$/);
    assert.equal(who.port, port);
    assert.ok(who.control.endsWith("/control"));
    assert.ok(who.lanControl.endsWith("/control"));
    assert.equal(who.publicControl, null);

    setPublicTunnel("https://demo-pato.trycloudflare.com", "ready");
    const whoPub = await (await fetch(`${base}/whoami`)).json();
    assert.equal(whoPub.publicControl, "https://demo-pato.trycloudflare.com/control");
    assert.equal(whoPub.control, "https://demo-pato.trycloudflare.com/control");
    assert.equal(whoPub.tunnelStatus, "ready");

    const qrRes = await fetch(`${base}/api/qr?text=${encodeURIComponent(who.control + "?room=TEST1")}`);
    assert.equal(qrRes.status, 200);
    assert.match(qrRes.headers.get("content-type") || "", /image\/svg\+xml/);
    const svg = await qrRes.text();
    assert.match(svg, /<svg/);

    const badQr = await fetch(`${base}/api/qr`);
    assert.equal(badQr.status, 400);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test("WebSocket relay supports 6 phone slots, room isolation, slot switching, sync, and disconnect safety", async () => {
  const { server } = createAppServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  const wsBase = `ws://127.0.0.1:${port}/ws`;

  const clients = [];
  const connectWs = async (room) => {
    const ws = new WebSocket(`${wsBase}?room=${room}`);
    clients.push(ws);
    await once(ws, "open");
    return ws;
  };

  try {
    const gameA = await connectWs("ROOMA");
    const serverInfoP = waitForMessage(gameA, (m) => m.t === "server_info");
    const gameAPresence0 = waitForMessage(gameA, (m) => m.t === "presence");
    gameA.send(JSON.stringify({ t: "hello", role: "game", room: "ROOMA" }));
    assert.equal((await serverInfoP).tunnelStatus, "disabled");
    assert.equal((await gameAPresence0).count, 0);

    // Conectar 6 celulares en ROOMA
    const pads = [];
    for (let expectedSlot = 1; expectedSlot <= 6; expectedSlot++) {
      const pad = await connectWs("ROOMA");
      const slotMsgP = waitForMessage(pad, (m) => m.t === "slot" && m.slot === expectedSlot);
      const presenceP = waitForMessage(pad, (m) => m.t === "presence" && m.role === "game");
      pad.send(JSON.stringify({ t: "hello", role: "pad", room: "ROOMA" }));
      const slotMsg = await slotMsgP;
      assert.equal(slotMsg.slot, expectedSlot);
      assert.equal(slotMsg.maxSlots, 6);
      assert.equal((await presenceP).count, 1);
      pads.push(pad);
    }

    // 7mo celular debe ser rechazado con { t: "full", maxSlots: 6 }
    const pad7 = await connectWs("ROOMA");
    const fullP = waitForMessage(pad7, (m) => m.t === "full");
    pad7.send(JSON.stringify({ t: "hello", role: "pad", room: "ROOMA" }));
    assert.equal((await fullP).maxSlots, 6);

    // Otro juego en ROOMB no ve inputs de ROOMA
    const gameB = await connectWs("ROOMB");
    const gameBPresence = waitForMessage(gameB, (m) => m.t === "presence");
    gameB.send(JSON.stringify({ t: "hello", role: "game", room: "ROOMB" }));
    assert.equal((await gameBPresence).count, 0);

    let roomBReceivedBtn = false;
    gameB.on("message", (raw) => {
      const msg = JSON.parse(String(raw));
      if (msg.t === "btn") roomBReceivedBtn = true;
    });

    // Pad 6 envia boton A -> gameA recibe slot: 6
    const btnP = waitForMessage(gameA, (m) => m.t === "btn" && m.b === "A" && m.slot === 6);
    pads[5].send(JSON.stringify({ t: "btn", b: "A", p: true }));
    assert.equal((await btnP).p, true);

    // Pad 1 envia eje analogico del joystick -> gameA recibe axis acotado [-1, 1]
    const axisP = waitForMessage(gameA, (m) => m.t === "axis" && m.slot === 1);
    pads[0].send(JSON.stringify({ t: "axis", x: 1.5, y: -0.45 }));
    const axisMsg = await axisP;
    assert.equal(axisMsg.x, 1);
    assert.equal(axisMsg.y, -0.45);

    // Game envia sync -> Pad 6 recibe pad_meta
    const metaP = waitForMessage(pads[5], (m) => m.t === "pad_meta" && m.charName === "BETTY");
    gameA.send(
      JSON.stringify({
        t: "sync",
        slots: [{ slot: 6, charName: "BETTY", charColor: "#ec4899", alive: true, weaponName: "ESCOPETA" }],
      })
    );
    const meta = await metaP;
    assert.equal(meta.weaponName, "ESCOPETA");

    // Desconectar Pad 5 -> gameA recibe pad_disconnected slot 5
    const discP = waitForMessage(gameA, (m) => m.t === "pad_disconnected" && m.slot === 5);
    pads[4].close();
    assert.equal((await discP).slot, 5);

    // Pad 2 cambia al slot libre 5
    const oldDiscP = waitForMessage(gameA, (m) => m.t === "pad_disconnected" && m.slot === 2);
    const newSlotP = waitForMessage(pads[1], (m) => m.t === "slot" && m.slot === 5);
    pads[1].send(JSON.stringify({ t: "switch_slot", slot: 5 }));
    assert.equal((await oldDiscP).slot, 2);
    assert.equal((await newSlotP).slot, 5);

    assert.equal(roomBReceivedBtn, false);
  } finally {
    for (const c of clients) {
      try {
        c.terminate();
      } catch {
        // ignore
      }
    }
    await new Promise((r) => server.close(r));
  }
});

test("Maps, Characters (including friends), and Weapons match requirements", () => {
  assert.equal(CHARACTERS.length, 14);
  assert.equal(PLAYER_SLOT_COLORS.length, 6);
  assert.equal(getCharacterById("dilan").grito, "WHAT DO YOU GET THAT?");
  assert.equal(getCharacterById("esteban").grito, "BETANO MI CASITA");
  assert.equal(getCharacterById("daniel").grito, "MILEROTICOS");
  assert.equal(getCharacterById("andres").grito, "MANO NO SE META CON FEAS");
  assert.equal(getCharacterById("andres").baggyPants, true);
  assert.equal(getCharacterById("camille").grito, "ES CAMILA NO CAMILLE");
  assert.equal(getCharacterById("camille").tipColor, "#991b1b");
  assert.equal(getCharacterById("jesu").grito, "VEDA QUE SI BRO");
  assert.ok(getCharacterById("jesu").bodyScaleY < 0.9);
  assert.ok(getCharacterById("dilan").bodyScaleY > 1.1);
  assert.ok(getCharacterById("esteban").bodyScaleX > 1.2);

  assert.equal(MAP_ORDER.length, 4);
  assert.equal(getRotationOrder(2).length, 4);
  assert.equal(getRotationOrder(5)[0], "terraza_medallo");
  for (const mapId of MAP_ORDER) {
    const m = MAPS[mapId];
    assert.ok(m, `Falta mapa ${mapId}`);
    assert.equal(m.spawns.length, 6, `${mapId} debe tener 6 spawns`);
    assert.equal(new Set(m.spawns.map((s) => `${s.x},${s.y}`)).size, 6, `${mapId} spawns unicos`);
    assert.ok(m.weaponSpawners.length >= 6, `${mapId} debe tener >=6 weapon spawners`);
  }
  assert.equal(MAP_DATA.platforms.length, 3);
  assert.equal(MAPS.terraza_medallo.width, 1280);
  assert.equal(MAPS.terraza_medallo.height, 720);
  assert.equal(MAPS.terraza_medallo.platforms.length, 6);
  assert.equal(MAPS.terraza_medallo.armorSpawners.length, 2);
  assert.ok(MAPS.muralla_caribe.platforms.length >= 6);
  assert.ok(MAPS.calle_cali.platforms.length >= 6);
  assert.ok(MAP_DATA.solids.some((s) => s.kind === "obstacle_brick"));
  assert.ok(MAP_DATA.solids.some((s) => s.kind === "obstacle_crate"));
  assert.equal(Object.keys(WEAPONS).length, 17);

  // Ronda con 6 jugadores simultaneos en cada mapa tiene 6 posiciones distintas sin superponerse
  for (const mapId of MAP_ORDER) {
    const sixState = createRoundState(
      [
        { slotIndex: 1, charId: "camille" },
        { slotIndex: 2, charId: "jesu" },
        { slotIndex: 3, charId: "esteban" },
        { slotIndex: 4, charId: "daniel" },
        { slotIndex: 5, charId: "dilan" },
        { slotIndex: 6, charId: "andres" },
      ],
      MAPS[mapId],
      () => 0.5
    );
    assert.equal(sixState.players.length, 6);
    const coordKeys = new Set(sixState.players.map((p) => `${p.x},${p.y}`));
    assert.equal(coordKeys.size, 6, `Los 6 jugadores deben aparecer en 6 posiciones distintas en ${mapId}`);
  }
});

test("Physics: platform jump reachability, one-way drop-through, swept sniper KO, hat pop, and tie grace", () => {
  const state = createRoundState(
    [
      { slotIndex: 1, charId: "diomedes" },
      { slotIndex: 2, charId: "betty" },
    ],
    MAP_DATA,
    () => 0.1
  );

  // Colocar J1 bajo la plataforma izquierda (x=150, floor y=492) y saltar
  const p1 = state.players[0];
  const p2 = state.players[1];
  p1.x = 150;
  p1.y = 492;
  p1.onGround = true;

  let landedOnLeftPlat = false;
  for (let t = 0; t < 55; t++) {
    stepRound(state, {
      1: { jumpJustPressed: t === 0, jumpHeld: t < 24 },
      2: {},
    }, () => 0.5);
    if (p1.onGround && p1.y === 376) {
      landedOnLeftPlat = true;
      break;
    }
  }
  assert.equal(landedOnLeftPlat, true, "El jugador debe alcanzar la plataforma desde el piso");

  // Bajar plataforma con DOWN + JUMP
  for (let t = 0; t < 40; t++) {
    stepRound(state, {
      1: { down: t < 8, jumpJustPressed: t === 0 },
      2: {},
    }, () => 0.5);
  }
  assert.equal(p1.y, 492, "DOWN + JUMP debe bajar la plataforma hasta el piso");

  // Verificar salto desde plataforma izquierda (x=280, y=376) a plataforma alta central (x=345..615, y=266) con la velocidad ajustada
  assert.ok(PHYS.MAX_RUN <= 3.6, "Velocidad horizontal debe estar moderada para control preciso");
  p1.x = 285;
  p1.y = 376;
  p1.vx = 0;
  p1.vy = 0;
  p1.onGround = true;
  let reachedHighPlat = false;
  for (let t = 0; t < 65; t++) {
    stepRound(state, {
      1: { right: true, moveX: 1, jumpJustPressed: t === 1, jumpHeld: t >= 1 && t < 26 },
      2: {},
    }, () => 0.5);
    if (p1.onGround && p1.y === 266) {
      reachedHighPlat = true;
      break;
    }
  }
  assert.equal(reachedHighPlat, true, "El jugador debe alcanzar la plataforma alta central con la nueva velocidad");

  // Inclinacion parcial de joystick (moveX: 0.5) limita velocidad respecto a maximo
  p1.x = 400;
  p1.y = 492;
  p1.vx = 0;
  p1.onGround = true;
  for (let t = 0; t < 15; t++) {
    stepRound(state, { 1: { moveX: 0.5 }, 2: {} }, () => 0.5);
  }
  assert.ok(p1.vx > 1.2 && p1.vx <= PHYS.MAX_RUN * 0.55, "Joystick parcial debe mover mas lento que correr a tope");

  // Swept raycast verifica no-tunneling
  assert.ok(segmentIntersectsRect(0, 100, 100, 100, { x: 45, y: 90, w: 10, h: 20 }) !== null);

  // J1 dispara francotirador a traves de la caja destructible (x=320) contra J2 (x=400) -> perfora, KO y sombrero vuela
  p1.x = 300;
  p1.y = 492;
  p1.dir = 1;
  p1.weapon = { weaponId: "francotirador", ammo: 3 };
  p2.x = 400;
  p2.y = 492;
  p2.dir = -1;

  stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
  for (let t = 0; t < 15; t++) {
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
  }
  assert.equal(p2.dead, true);
  assert.equal(p2.hatDetached, true);
  assert.ok(state.props.some((pr) => pr.kind === "hat"));

  for (let t = 0; t < 90; t++) {
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
  }
  assert.equal(state.roundEnded, true);
  assert.equal(state.winnerSlot, 1);
});

test("Physics: thrown weapon stun, grenade explosion, machete deflection, ricochet bounce, and simultaneous KO tie", () => {
  // 1. Arma lanzada aturde y bota sombrero
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "elpibe" },
        { slotIndex: 2, charId: "frailejon" },
      ],
      MAP_DATA,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 365;
    p1.y = 492;
    p1.dir = 1;
    p1.weapon = { weaponId: "pistola", ammo: 1 };
    p2.x = 405;
    p2.y = 492;
    stepRound(state, { 1: { grabJustPressed: true }, 2: {} }, () => 0.5);
    for (let t = 0; t < 12; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.ok(p2.stunTicks > 0);
    assert.equal(p2.hatDetached, true);
  }

  // 2. Granada destruye caja y genera explosion
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "elpibe" },
        { slotIndex: 2, charId: "frailejon" },
      ],
      MAP_DATA,
      () => 0.5
    );
    const crate0 = state.crates[0];
    state.projectiles.push({
      type: "grenade",
      x: crate0.x + 10,
      y: crate0.y - 10,
      prevX: crate0.x + 10,
      prevY: crate0.y - 10,
      vx: 0,
      vy: 0,
      ownerSlot: 1,
      age: 0,
      fuseTicks: 2,
      bouncesLeft: 3,
    });
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    assert.equal(crate0.hp, 0);
    assert.ok(state.explosions.length >= 1);
  }

  // 3. Machete desvia bala entrante
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "elpibe" },
        { slotIndex: 2, charId: "frailejon" },
      ],
      MAP_DATA,
      () => 0.5
    );
    const [p1] = state.players;
    p1.x = 380;
    p1.y = 492;
    p1.dir = 1;
    p1.weapon = { weaponId: "machete", ammo: 999 };
    state.projectiles.push({
      type: "pixel",
      x: 405,
      y: 475,
      prevX: 412,
      prevY: 475,
      vx: -10,
      vy: 0,
      ownerSlot: 2,
      age: 5,
      maxAge: 100,
      bouncesLeft: 0,
      piercing: false,
    });
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    assert.ok(state.events.some((e) => e.type === "deflect"), "Machete debe desviar bala entrante");
    assert.ok(state.projectiles[0].vx > 0, "La bala desviada debe invertir su direccion");
  }

  // 4. Rebotador rebota en pared derecha
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "elpibe" },
        { slotIndex: 2, charId: "frailejon" },
      ],
      MAP_DATA,
      () => 0.5
    );
    const [p1] = state.players;
    p1.x = 895;
    p1.y = 492;
    p1.dir = 1;
    p1.weapon = { weaponId: "rebotador", ammo: 3 };
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    let sawRicochet = false;
    for (let t = 0; t < 12; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
      if (state.events.some((e) => e.type === "ricochet")) sawRicochet = true;
    }
    assert.equal(sawRicochet, true);
  }

  // 5. Doble KO simultaneo resulta en empate (winnerSlot === null)
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "diomedes" },
        { slotIndex: 2, charId: "betty" },
      ],
      MAP_DATA,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 390;
    p1.y = 492;
    p2.x = 415;
    p2.y = 492;
    state.projectiles.push({
      type: "grenade",
      x: 402,
      y: 475,
      prevX: 402,
      prevY: 475,
      vx: 0,
      vy: 0,
      ownerSlot: 1,
      age: 0,
      fuseTicks: 1,
      bouncesLeft: 1,
    });
    for (let t = 0; t < 95; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.equal(p1.dead, true);
    assert.equal(p2.dead, true);
    assert.equal(state.roundEnded, true);
    assert.equal(state.winnerSlot, null);
  }
});

test("Armor pickup absorbs lethal shotgun blast and grants brief i-frames, crouch drops through platforms in Map 2, and new weapons work", () => {
  // 1. Armadura se equipa al tocar y aguanta una rafaga completa de escopeta; el siguiente tiro despues de invuln mata
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "andres" },
        { slotIndex: 2, charId: "dilan" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const [p1, p2] = state.players;
    // Mover p2 al spawner de armadura en (640, 562)
    p2.x = 640;
    p2.y = 562;
    p2.onGround = true;
    p2.onPlatform = true;
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    assert.equal(p2.hasArmor, true, "El jugador debe equipar la armadura al tocarla");

    // Verificar agacharse (solo DOWN sin JUMP) atraviesa plataforma en Terraza Medallo
    p2.x = 160;
    p2.y = 562;
    p2.onGround = true;
    p2.onPlatform = true;
    for (let t = 0; t < 35; t++) {
      stepRound(state, { 1: {}, 2: { downJustPressed: t === 0, down: t < 6 } }, () => 0.5);
    }
    assert.equal(p2.y, 672, "Agacharse sobre plataforma en Mapa 2 debe bajar al suelo");

    // J1 dispara escopeta (6 perdigones) contra J2 con armadura en zona abierta -> sobrevive al impacto
    p1.x = 535;
    p1.y = 672;
    p1.dir = 1;
    p1.weapon = { weaponId: "escopeta", ammo: 4 };
    p2.x = 605;
    p2.y = 672;
    p2.dir = -1;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    for (let t = 0; t < 12; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.equal(p2.dead, false, "Armadura debe salvar de una descarga letal completa");
    assert.equal(p2.hasArmor, false, "La armadura debe romperse al absorber el impacto");

    // Esperar a que pase invuln y disparar de nuevo -> muere
    for (let t = 0; t < 40; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    p2.x = 605;
    p2.y = 672;
    p1.x = 550;
    p1.y = 672;
    p1.fireCooldown = 0;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    for (let t = 0; t < 12; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.equal(p2.dead, true, "Segundo impacto sin armadura debe eliminar al jugador");
  }

  // 2. Chancla boomerang vuela, elimina y vuelve a la mano del lanzador
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "esteban" },
        { slotIndex: 2, charId: "daniel" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 535;
    p1.y = 672;
    p1.dir = 1;
    p1.weapon = { weaponId: "chancla", ammo: 999 };
    p2.x = 610;
    p2.y = 672;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    assert.equal(p1.weapon, null, "La chancla sale de la mano al lanzarse");
    for (let t = 0; t < 75; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.equal(p2.dead, true, "La chancla debe eliminar al enemigo en su trayectoria");
    assert.equal(p1.weapon?.weaponId, "chancla", "La chancla debe regresar a la mano del lanzador");
  }

  // 3. Tejo explota al contacto y Mina armada detona al paso de enemigo
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "andres" },
        { slotIndex: 2, charId: "dilan" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 535;
    p1.y = 672;
    p1.dir = 1;
    p1.weapon = { weaponId: "tejo", ammo: 3 };
    p2.x = 605;
    p2.y = 672;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    let sawTejoExplosion = false;
    for (let t = 0; t < 25; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
      if (state.events.some((e) => e.type === "explosion")) sawTejoExplosion = true;
    }
    assert.equal(sawTejoExplosion, true, "El tejo debe explotar al impactar");
    assert.equal(p2.dead, true);
  }

  // 4. Mina trampa se arma y detona cuando pasa un enemigo
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "dilan" },
        { slotIndex: 2, charId: "esteban" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 150;
    p1.y = 672;
    p1.dir = 1;
    p1.weapon = { weaponId: "mina", ammo: 2 };
    p2.x = 580;
    p2.y = 672;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    // Dejar que la mina caiga y se arme (35 ticks)
    for (let t = 0; t < 35; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    const mine = state.projectiles.find((pr) => pr.type === "mine");
    assert.ok(mine && mine.armed, "La mina debe armarse tras colocarse");
    // Mover enemigo sobre la mina -> detona
    p2.x = mine.x;
    p2.y = 672;
    stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    assert.ok(state.explosions.length >= 1, "La mina debe detonar al pisarla un enemigo");
    assert.equal(p2.dead, true);
  }

  // 5. Escopeta tiene rango corto (letal a 90px, se disipa antes de 320px)
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "andres" },
        { slotIndex: 2, charId: "daniel" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const [p1, p2] = state.players;
    p1.x = 535;
    p1.y = 672;
    p1.dir = 1;
    p1.weapon = { weaponId: "escopeta", ammo: 4 };
    p2.x = 855; // 320px de distancia (fuera de rango)
    p2.y = 672;
    stepRound(state, { 1: { shootJustPressed: true }, 2: {} }, () => 0.5);
    for (let t = 0; t < 30; t++) {
      stepRound(state, { 1: {}, 2: {} }, () => 0.5);
    }
    assert.equal(p2.dead, false, "Los perdigones de escopeta no deben alcanzar 320px");
    assert.equal(state.projectiles.length, 0, "Los perdigones deben disiparse tras su alcance maximo");
  }

  // 6. Camara dinamica en Mapa 2 hace zoom-in cuando jugadores estan cerca y respeta limites
  {
    const state = createRoundState(
      [
        { slotIndex: 1, charId: "andres" },
        { slotIndex: 2, charId: "dilan" },
      ],
      MAPS.terraza_medallo,
      () => 0.5
    );
    const cam = createCameraState(MAPS.terraza_medallo);
    // Jugadores cerca del centro de Terraza Medallo
    state.players[0].x = 600;
    state.players[0].y = 562;
    state.players[1].x = 680;
    state.players[1].y = 562;
    stepCamera(cam, state, true);
    assert.ok(cam.zoom > 1.15, "Camara debe acercarse (>1.15x) cuando pelean de cerca en Mapa 2");
    const visHalfW = VIEW_WIDTH / (2 * cam.zoom);
    const visHalfH = VIEW_HEIGHT / (2 * cam.zoom);
    assert.ok(cam.x >= visHalfW && cam.x <= MAPS.terraza_medallo.width - visHalfW);
    assert.ok(cam.y >= visHalfH && cam.y <= MAPS.terraza_medallo.height - visHalfH);

    // Jugadores en esquinas opuestas -> hace zoom-out sin salirse del mapa
    state.players[0].x = 80;
    state.players[1].x = 1200;
    stepCamera(cam, state, true);
    assert.ok(cam.zoom >= 0.75 && cam.zoom < 0.9, "Camara debe alejarse suavemente si estan en extremos opuestos");
  }
});
