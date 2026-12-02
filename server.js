import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import QRCode from "qrcode";
import { WebSocket, WebSocketServer } from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, "public");

const MAX_SLOTS = 4;
const VALID_BUTTONS = new Set([
  "UP",
  "DOWN",
  "LEFT",
  "RIGHT",
  "A",
  "B",
  "X",
  "Q",
  "START",
]);

/**
 * Normalizes a room identifier from URL query or WebSocket hello message.
 * @param {string | undefined | null} raw
 * @returns {string}
 */
export function normalizeRoomCode(raw) {
  const cleaned = String(raw || "")
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 16);
  return cleaned || "DEFAULT";
}

/**
 * Selects the best LAN IPv4 address for phones on the same WiFi network,
 * ignoring virtual/container interfaces whenever a physical NIC is present.
 * @returns {string}
 */
export function getLocalLanIp() {
  const nets = os.networkInterfaces();
  const candidates = [];
  const virtualPattern = /^(docker|br-|veth|virbr|tun|tap|wg|tailscale|zt)/i;

  for (const [ifaceName, addrs] of Object.entries(nets)) {
    if (!Array.isArray(addrs)) continue;
    for (const addr of addrs) {
      if (addr.family !== "IPv4" || addr.internal) continue;
      let score = 0;
      if (!virtualPattern.test(ifaceName)) score += 100;
      if (/^192\.168\./.test(addr.address)) score += 30;
      else if (/^10\./.test(addr.address)) score += 20;
      else if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(addr.address)) score += 10;
      candidates.push({ ip: addr.address, score });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.ip || "127.0.0.1";
}

function sendJson(ws, payload) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

/**
 * Creates the Express + WebSocket game server without binding until listen() is called.
 * @param {{ port?: number }} [options]
 */
export function createAppServer(options = {}) {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  /** @type {Map<string, { game: WebSocket | null, pads: Map<number, WebSocket>, slotMeta: Map<number, object> }>} */
  const rooms = new Map();

  function getOrCreateRoom(code) {
    let room = rooms.get(code);
    if (!room) {
      room = {
        game: null,
        pads: new Map(),
        slotMeta: new Map(),
      };
      rooms.set(code, room);
    }
    return room;
  }

  function cleanupRoomIfEmpty(code) {
    const room = rooms.get(code);
    if (!room) return;
    if (!room.game && room.pads.size === 0) {
      rooms.delete(code);
    }
  }

  function getOccupiedSlots(room) {
    return Array.from(room.pads.keys()).sort((a, b) => a - b);
  }

  function broadcastPresenceToGame(room) {
    if (!room.game) return;
    sendJson(room.game, {
      t: "presence",
      role: "pad",
      count: room.pads.size,
      slots: getOccupiedSlots(room),
    });
  }

  function broadcastOccupiedToPads(room) {
    const occupied = getOccupiedSlots(room);
    for (const [slot, padWs] of room.pads.entries()) {
      sendJson(padWs, {
        t: "slot",
        slot,
        maxSlots: MAX_SLOTS,
        occupiedSlots: occupied,
      });
    }
  }

  function broadcastPresenceToPads(room) {
    const gameCount = room.game && room.game.readyState === WebSocket.OPEN ? 1 : 0;
    for (const padWs of room.pads.values()) {
      sendJson(padWs, {
        t: "presence",
        role: "game",
        count: gameCount,
      });
    }
  }

  function findFreeSlot(room, preferredSlot) {
    const pref = Number(preferredSlot);
    if (Number.isInteger(pref) && pref >= 1 && pref <= MAX_SLOTS && !room.pads.has(pref)) {
      return pref;
    }
    for (let s = 1; s <= MAX_SLOTS; s++) {
      if (!room.pads.has(s)) return s;
    }
    return null;
  }

  app.use(express.static(PUBLIC_DIR, { maxAge: 0 }));

  app.get("/favicon.ico", (_req, res) => {
    res.status(204).end();
  });

  app.get("/control", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.sendFile(path.join(PUBLIC_DIR, "control.html"));
  });

  app.get("/whoami", (req, res) => {
    const addr = server.address();
    const activePort =
      typeof addr === "object" && addr ? addr.port : Number(options.port || process.env.PORT || 3000);
    const ip = getLocalLanIp();
    const hostPort = req.headers.host?.includes(":") ? req.headers.host.split(":")[1] : activePort;
    const effectivePort = Number(hostPort) || activePort;
    res.setHeader("Cache-Control", "no-store");
    res.json({
      ip,
      port: effectivePort,
      control: `http://${ip}:${effectivePort}/control`,
    });
  });

  app.get("/api/qr", async (req, res) => {
    const text = String(req.query.text || "").trim();
    if (!text || text.length > 512) {
      return res.status(400).json({ error: "Parametro text invalido o vacio" });
    }
    try {
      const svg = await QRCode.toString(text, {
        type: "svg",
        margin: 1,
        width: 220,
        errorCorrectionLevel: "M",
        color: {
          dark: "#09090b",
          light: "#ffffff",
        },
      });
      res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.send(svg);
    } catch (err) {
      res.status(500).json({ error: "No se pudo generar el codigo QR" });
    }
  });

  server.on("upgrade", (req, socket, head) => {
    try {
      const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      if (url.pathname !== "/ws") {
        socket.destroy();
        return;
      }
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req, url);
      });
    } catch {
      socket.destroy();
    }
  });

  wss.on("connection", (ws, _req, url) => {
    const queryRoom = normalizeRoomCode(url.searchParams.get("room"));
    ws.isAlive = true;
    ws.clientState = {
      roomCode: queryRoom,
      role: null,
      slot: null,
    };

    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.on("message", (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object") return;

      const state = ws.clientState;

      if (msg.t === "hello") {
        const roomCode = normalizeRoomCode(msg.room || state.roomCode);
        state.roomCode = roomCode;
        const room = getOrCreateRoom(roomCode);

        if (msg.role === "game") {
          if (room.game && room.game !== ws) {
            try {
              room.game.close(4000, "Replaced by newer host");
            } catch {
              // ignore
            }
          }
          state.role = "game";
          room.game = ws;
          broadcastPresenceToGame(room);
          broadcastPresenceToPads(room);
          return;
        }

        if (msg.role === "pad") {
          // If this socket already registered as pad in this room, re-announce slot
          if (state.role === "pad" && state.slot !== null) {
            sendJson(ws, {
              t: "slot",
              slot: state.slot,
              maxSlots: MAX_SLOTS,
              occupiedSlots: getOccupiedSlots(room),
            });
            return;
          }

          const slot = findFreeSlot(room, msg.preferredSlot);
          if (slot === null) {
            sendJson(ws, { t: "full", maxSlots: MAX_SLOTS });
            ws.close(4001, "Room full");
            return;
          }

          state.role = "pad";
          state.slot = slot;
          room.pads.set(slot, ws);

          broadcastOccupiedToPads(room);
          sendJson(ws, {
            t: "presence",
            role: "game",
            count: room.game && room.game.readyState === WebSocket.OPEN ? 1 : 0,
          });
          const meta = room.slotMeta.get(slot);
          if (meta) {
            sendJson(ws, { t: "pad_meta", ...meta });
          }
          broadcastPresenceToGame(room);
          return;
        }
      }

      const room = rooms.get(state.roomCode);
      if (!room) return;

      if (msg.t === "btn" && state.role === "pad" && state.slot !== null) {
        const btn = String(msg.b || "").toUpperCase();
        if (!VALID_BUTTONS.has(btn)) return;
        if (room.game && room.game.readyState === WebSocket.OPEN) {
          sendJson(room.game, {
            t: "btn",
            b: btn,
            p: Boolean(msg.p),
            slot: state.slot,
          });
        }
        return;
      }

      if (msg.t === "axis" && state.role === "pad" && state.slot !== null) {
        const rawX = Number(msg.x);
        const rawY = Number(msg.y);
        if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return;
        const x = Math.max(-1, Math.min(1, rawX));
        const y = Math.max(-1, Math.min(1, rawY));
        if (room.game && room.game.readyState === WebSocket.OPEN) {
          sendJson(room.game, {
            t: "axis",
            x,
            y,
            slot: state.slot,
          });
        }
        return;
      }

      if (msg.t === "switch_slot" && state.role === "pad" && state.slot !== null) {
        const targetSlot = Number(msg.slot);
        if (!Number.isInteger(targetSlot) || targetSlot < 1 || targetSlot > MAX_SLOTS) return;
        if (targetSlot === state.slot || room.pads.has(targetSlot)) return;

        const oldSlot = state.slot;
        room.pads.delete(oldSlot);
        room.pads.set(targetSlot, ws);
        state.slot = targetSlot;

        if (room.game && room.game.readyState === WebSocket.OPEN) {
          sendJson(room.game, { t: "pad_disconnected", slot: oldSlot });
        }
        broadcastOccupiedToPads(room);
        const meta = room.slotMeta.get(targetSlot);
        if (meta) {
          sendJson(ws, { t: "pad_meta", ...meta });
        }
        broadcastPresenceToGame(room);
        return;
      }

      if (msg.t === "sync" && state.role === "game" && Array.isArray(msg.slots)) {
        for (const item of msg.slots) {
          if (!item || typeof item !== "object") continue;
          const slot = Number(item.slot);
          if (!Number.isInteger(slot) || slot < 1 || slot > MAX_SLOTS) continue;
          const cleanMeta = {
            slot,
            charName: String(item.charName || ""),
            charColor: String(item.charColor || "#6ee7b7"),
            alive: item.alive !== false,
            ready: Boolean(item.ready),
            wins: Number(item.wins || 0),
            weaponName: String(item.weaponName || ""),
          };
          room.slotMeta.set(slot, cleanMeta);
          const padWs = room.pads.get(slot);
          if (padWs) {
            sendJson(padWs, { t: "pad_meta", ...cleanMeta });
          }
        }
      }
    });

    ws.on("close", () => {
      const state = ws.clientState;
      const room = rooms.get(state.roomCode);
      if (!room) return;

      if (state.role === "game" && room.game === ws) {
        room.game = null;
        broadcastPresenceToPads(room);
      } else if (state.role === "pad" && state.slot !== null) {
        if (room.pads.get(state.slot) === ws) {
          room.pads.delete(state.slot);
          if (room.game && room.game.readyState === WebSocket.OPEN) {
            sendJson(room.game, { t: "pad_disconnected", slot: state.slot });
          }
          broadcastOccupiedToPads(room);
          broadcastPresenceToGame(room);
        }
      }
      cleanupRoomIfEmpty(state.roomCode);
    });

    ws.on("error", () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
    });
  });

  const heartbeat = setInterval(() => {
    for (const client of wss.clients) {
      if (client.isAlive === false) {
        client.terminate();
        continue;
      }
      client.isAlive = false;
      client.ping();
    }
  }, 25000);

  server.on("close", () => {
    clearInterval(heartbeat);
    wss.close();
  });

  return { app, server, wss, rooms };
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint) {
  const PORT = Number(process.env.PORT || 3000);
  const { server } = createAppServer({ port: PORT });
  server.listen(PORT, "0.0.0.0", () => {
    const lanIp = getLocalLanIp();
    console.log(`Pato Criollo servidor activo:`);
    console.log(`  Local:   http://localhost:${PORT}`);
    console.log(`  Red LAN: http://${lanIp}:${PORT}`);
    console.log(`  Control: http://${lanIp}:${PORT}/control`);
  });
}
