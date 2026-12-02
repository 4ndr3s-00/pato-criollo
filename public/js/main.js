import { CHARACTERS, PLAYER_SLOT_COLORS, drawCharacterSprite, getCharacterById } from "./characters.js";
import { MAPS, getMapById, getRotationOrder } from "./map.js";
import { audio } from "./audio.js";
import { InputManager } from "./input.js";
import { createRoundState, stepRound } from "./physics.js";
import { createBotBrains, computeBotInput } from "./bot.js";
import { VIEW_HEIGHT, VIEW_WIDTH, createCameraState, renderArena, stepCamera } from "./renderer.js";

window.PatoAudio = audio;

const screens = {
  title: document.getElementById("screen-title"),
  lobby: document.getElementById("screen-lobby"),
  arena: document.getElementById("screen-arena"),
  champion: document.getElementById("screen-champion"),
};

const arenaCanvas = document.getElementById("arena-canvas");
const arenaCtx = arenaCanvas.getContext("2d");
const titleShowcaseCanvas = document.getElementById("title-showcase");
const titleShowcaseCtx = titleShowcaseCanvas.getContext("2d");
const champPreviewCanvas = document.getElementById("champion-preview");
const champPreviewCtx = champPreviewCanvas.getContext("2d");

const lobbyGridEl = document.getElementById("lobby-grid");
const lobbyValidationEl = document.getElementById("lobby-validation");
const launchBtn = document.getElementById("btn-launch-match");
const pauseModal = document.getElementById("pause-modal");

let currentScreen = "title";
let targetWins = 5;
let selectedMapId = "plaza_chimba"; // ID de mapa o "rotate" para rotacion entre rondas
let activeRoundMapId = "plaza_chimba";
let rotationIndex = 0;
let manualMapSelection = false;
let paused = false;

const MAX_SLOTS = 6;

// Estado de los 6 slots (minimo 2 activos para pelear, maximo 6)
const slots = [
  { slotIndex: 1, mode: "human", charIdx: 11, ready: true, phoneConnected: false }, // Andres
  { slotIndex: 2, mode: "human", charIdx: 8, ready: true, phoneConnected: false },  // Dilan
  { slotIndex: 3, mode: "empty", charIdx: 9, ready: false, phoneConnected: false }, // Esteban
  { slotIndex: 4, mode: "empty", charIdx: 10, ready: false, phoneConnected: false },// Daniel
  { slotIndex: 5, mode: "empty", charIdx: 0, ready: false, phoneConnected: false }, // Diomedes
  { slotIndex: 6, mode: "empty", charIdx: 1, ready: false, phoneConnected: false }, // Betty
];

function createInitialWins() {
  const wins = {};
  for (const s of slots) wins[s.slotIndex] = 0;
  return wins;
}

function createEmptyStats() {
  const stats = {};
  for (const s of slots) stats[s.slotIndex] = { kos: 0, shots: 0, gritos: 0, thrownHits: 0 };
  return stats;
}

let matchWins = createInitialWins();
let matchStats = createEmptyStats();
let roundState = null;
let cameraState = null;
let botBrains = new Map();
let introTicks = 0;
let postRoundTicks = 0;
let roundBannerText = "";
let lastSyncMs = 0;

const inputManager = new InputManager();
inputManager.attachWindowListeners();

function unlockDesktopAudio() {
  if (audio.unlock() && window.PatoRemote) {
    window.PatoRemote.hideAudioPrompt();
  }
}

window.addEventListener("pointerdown", (e) => {
  if (e.isTrusted) unlockDesktopAudio();
});
window.addEventListener("keydown", (e) => {
  if (e.isTrusted) unlockDesktopAudio();
});

function showScreen(name) {
  currentScreen = name;
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  if (window.PatoRemote) {
    window.PatoRemote.setMatchActive(name === "arena");
  }
  if (name === "lobby") {
    renderLobby();
  }
}

function getActiveSlots() {
  return slots.filter((s) => s.mode !== "empty");
}

function updateLobbyValidation() {
  const active = getActiveSlots();
  const valid = active.length >= 2 && active.length <= MAX_SLOTS;
  launchBtn.disabled = !valid;
  lobbyValidationEl.textContent = valid
    ? `${active.length} jugadores listos`
    : "Minimo 2 jugadores para iniciar";

  if (!manualMapSelection) {
    selectedMapId = active.length >= 3 ? "terraza_medallo" : "plaza_chimba";
  }
  const subEl = document.getElementById("lobby-map-subtitle");
  if (subEl) {
    if (selectedMapId === "rotate") {
      subEl.textContent = "ROTACION ACTIVA · CAMBIA DE MAPA DESPUES DE CADA RONDA (4 MAPAS)";
    } else {
      const activeMap = getMapById(selectedMapId);
      subEl.textContent = `${activeMap.name} · ${activeMap.subtitle}`;
    }
  }
  document.querySelectorAll(".map-opt").forEach((b) => {
    b.classList.toggle("active", b.dataset.map === selectedMapId);
  });
}

function renderLobby() {
  lobbyGridEl.innerHTML = "";
  for (const s of slots) {
    const char = CHARACTERS[s.charIdx];
    const slotColor = PLAYER_SLOT_COLORS[s.slotIndex - 1];
    const isActive = s.mode !== "empty";

    const card = document.createElement("div");
    card.className = `slot-card ${isActive ? "active" : "inactive"} ${isActive && s.ready ? "ready" : ""}`;
    card.style.borderColor = isActive ? slotColor : "rgba(255,255,255,0.08)";

    let sourceText = "VACIO";
    let sourceCls = "";
    if (s.phoneConnected) {
      sourceText = "CELULAR";
      sourceCls = "phone";
    } else if (s.mode === "bot") {
      sourceText = "CPU BOT";
      sourceCls = "bot";
    } else if (s.mode === "human") {
      sourceText = s.slotIndex <= 2 ? "TECLADO" : "HUMANO";
    }

    card.innerHTML = `
      <div class="slot-top">
        <span class="slot-tag" style="color:${slotColor}">JUGADOR ${s.slotIndex}</span>
        <span class="source-pill ${sourceCls}">${sourceText}</span>
      </div>
      <div class="char-stage">
        <button type="button" class="char-arrow prev" aria-label="Personaje anterior">&lt;</button>
        <canvas class="char-preview" width="96" height="74" data-slot="${s.slotIndex}"></canvas>
        <button type="button" class="char-arrow next" aria-label="Siguiente personaje">&gt;</button>
      </div>
      <div class="char-info">
        <div class="char-name" style="color:${isActive ? char.color : "#71717a"}">${isActive ? char.name : "DISPONIBLE"}</div>
        <div class="char-title">${isActive ? char.title : "Conecta celular o activa"}</div>
      </div>
      <div class="slot-actions">
        <button type="button" class="btn-slot-mode cycle-mode">
          ${s.mode === "empty" ? "+ UNIRSE" : s.mode === "human" ? "MODO: HUMANO" : "MODO: BOT"}
        </button>
        ${
          isActive
            ? `<button type="button" class="btn-slot-mode ready-btn ${s.ready ? "is-ready" : ""}">${s.ready ? "LISTO" : "PREPARAR"}</button>`
            : ""
        }
      </div>
    `;

    card.querySelector(".prev").addEventListener("click", () => {
      if (s.mode === "empty") s.mode = "human";
      s.charIdx = (s.charIdx - 1 + CHARACTERS.length) % CHARACTERS.length;
      renderLobby();
    });

    card.querySelector(".next").addEventListener("click", () => {
      if (s.mode === "empty") s.mode = "human";
      s.charIdx = (s.charIdx + 1) % CHARACTERS.length;
      renderLobby();
    });

    card.querySelector(".cycle-mode").addEventListener("click", () => {
      if (s.mode === "empty") {
        s.mode = "human";
        s.ready = true;
      } else if (s.mode === "human") {
        if (s.phoneConnected) return; // celular conectado se mantiene humano
        s.mode = "bot";
        s.ready = true;
      } else {
        s.mode = "empty";
        s.ready = false;
      }
      renderLobby();
    });

    const readyBtn = card.querySelector(".ready-btn");
    if (readyBtn) {
      readyBtn.addEventListener("click", () => {
        s.ready = !s.ready;
        renderLobby();
      });
    }

    lobbyGridEl.appendChild(card);
  }

  updateLobbyValidation();
  syncRemoteMetadata();
}

function syncRemoteMetadata() {
  if (!window.PatoRemote) return;
  const payload = slots.map((s) => {
    const p = roundState?.players.find((pl) => pl.slotIndex === s.slotIndex);
    const char = CHARACTERS[s.charIdx];
    return {
      slot: s.slotIndex,
      charName: char.name,
      charColor: char.color,
      ready: s.ready,
      alive: p ? !p.dead : true,
      wins: matchWins[s.slotIndex] || 0,
      weaponName: p?.weapon
        ? (p.hasArmor ? "ARM · " : "") + p.weapon.weaponId.toUpperCase()
        : p?.hasArmor
          ? "CON ARMADURA"
          : "",
    };
  });
  window.PatoRemote.syncSlots(payload);
}

// Conexiones con el puente remote.js (celulares 1..6)
if (window.PatoRemote) {
  window.PatoRemote.setHandlers({
    onButton(slot, btnName, isDown) {
      inputManager.handlePhoneButton(slot, btnName, isDown);
    },
    onAxis(slot, x, y) {
      inputManager.handlePhoneAxis(slot, x, y);
    },
    onPadDisconnected(slot) {
      inputManager.clearPhoneSlot(slot);
      const s = slots.find((x) => x.slotIndex === slot);
      if (s) {
        s.phoneConnected = false;
        if (currentScreen === "lobby") renderLobby();
      }
    },
    onPresence(connectedSlots) {
      for (const s of slots) {
        const connected = connectedSlots.includes(s.slotIndex);
        s.phoneConnected = connected;
        if (connected && s.mode !== "human") {
          s.mode = "human";
          s.ready = true;
        }
      }
      if (currentScreen === "lobby") renderLobby();
      syncRemoteMetadata();
    },
  });
}

// Navegacion de menus desde teclado o celular
inputManager.onMenuAction((slot, action) => {
  if (currentScreen === "title") {
    if (action === "confirm" || action === "start") {
      showScreen("lobby");
    }
    return;
  }

  if (currentScreen === "lobby") {
    const s = slots.find((x) => x.slotIndex === slot);
    if (!s) return;
    if (action === "left") {
      if (s.mode === "empty") s.mode = "human";
      s.charIdx = (s.charIdx - 1 + CHARACTERS.length) % CHARACTERS.length;
      renderLobby();
    } else if (action === "right") {
      if (s.mode === "empty") s.mode = "human";
      s.charIdx = (s.charIdx + 1) % CHARACTERS.length;
      renderLobby();
    } else if (action === "confirm") {
      if (s.mode === "empty") {
        s.mode = "human";
        s.ready = true;
        renderLobby();
      } else if (slot === 1 && s.ready && getActiveSlots().length >= 2) {
        startMatch();
      } else {
        s.ready = !s.ready;
        renderLobby();
      }
    } else if (action === "start") {
      if (getActiveSlots().length >= 2) startMatch();
    }
    return;
  }

  if (currentScreen === "arena") {
    if (action === "start" || (slot === 1 && action === "back" && paused)) {
      togglePause();
    }
    return;
  }

  if (currentScreen === "champion") {
    if (action === "confirm" || action === "start") {
      startMatch();
    } else if (action === "back") {
      showScreen("lobby");
    }
  }
});

function startMatch() {
  const active = getActiveSlots();
  if (active.length < 2) return;
  matchWins = createInitialWins();
  matchStats = createEmptyStats();
  rotationIndex = 0;
  paused = false;
  pauseModal.classList.add("hidden");
  showScreen("arena");
  beginRound({ advanceRotation: false });
}

function beginRound({ advanceRotation = false } = {}) {
  const active = getActiveSlots().map((s) => ({
    slotIndex: s.slotIndex,
    charId: CHARACTERS[s.charIdx].id,
    isBot: s.mode === "bot",
  }));

  if (selectedMapId === "rotate") {
    const seq = getRotationOrder(active.length);
    if (advanceRotation) {
      rotationIndex = (rotationIndex + 1) % seq.length;
    }
    activeRoundMapId = seq[rotationIndex % seq.length];
  } else {
    activeRoundMapId = selectedMapId;
  }

  const map = getMapById(activeRoundMapId);
  arenaCanvas.width = VIEW_WIDTH;
  arenaCanvas.height = VIEW_HEIGHT;
  const mapLabel = document.getElementById("arena-map-label");
  if (mapLabel) {
    mapLabel.textContent = selectedMapId === "rotate" ? `${map.name} · ROTACION` : map.name;
  }

  roundState = createRoundState(active, map);
  cameraState = createCameraState(map);
  stepCamera(cameraState, roundState, true);
  botBrains = createBotBrains(roundState.players);
  introTicks = 42;
  postRoundTicks = 0;
  roundBannerText = "PELEA!";
  audio.playRoundWin();
  syncRemoteMetadata();
}

function accumulateRoundStats() {
  if (!roundState) return;
  for (const p of roundState.players) {
    const st = matchStats[p.slotIndex];
    if (!st) continue;
    st.kos += p.stats.kos;
    st.shots += p.stats.shots;
    st.gritos += p.stats.gritos;
    st.thrownHits += p.stats.thrownHits;
  }
}

function showChampionScreen(winnerSlot) {
  const active = getActiveSlots();
  const winnerCfg = active.find((s) => s.slotIndex === winnerSlot) || active[0];
  const char = CHARACTERS[winnerCfg.charIdx];

  document.getElementById("champion-name").textContent = `J${winnerCfg.slotIndex} · ${char.name}`;
  document.getElementById("champion-name").style.color = char.color;
  const mapName = selectedMapId === "rotate" ? "la Rotacion de Mapas" : getMapById(activeRoundMapId).name;
  document.getElementById("champion-subtitle").textContent = `${char.title} domina ${mapName} con ${matchWins[winnerCfg.slotIndex]} rondas ganadas.`;

  const standingsEl = document.getElementById("champion-standings");
  standingsEl.innerHTML = "";
  const sorted = active
    .slice()
    .sort((a, b) => (matchWins[b.slotIndex] || 0) - (matchWins[a.slotIndex] || 0));

  sorted.forEach((s, idx) => {
    const c = CHARACTERS[s.charIdx];
    const st = matchStats[s.slotIndex];
    const row = document.createElement("div");
    row.className = "standing-row";
    row.innerHTML = `
      <span style="font-weight:800; color:${PLAYER_SLOT_COLORS[s.slotIndex - 1]}">#${idx + 1} J${s.slotIndex} &middot; ${c.name}</span>
      <span style="color:#a1a1aa">KOs: ${st.kos} &middot; Tiros: ${st.shots} &middot; Gritos: ${st.gritos}</span>
      <span style="font-weight:900; color:#facc15">${matchWins[s.slotIndex] || 0} PTS</span>
    `;
    standingsEl.appendChild(row);
  });

  audio.playChampion();
  showScreen("champion");
}

function processSoundEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case "jump": audio.playJump(); break;
      case "flutter": audio.playFlutter(); break;
      case "pickup": audio.playPickup(); break;
      case "armorPickup": audio.playArmorPickup(); break;
      case "armorBreak": audio.playArmorBreak(); break;
      case "throw": audio.playThrow(); break;
      case "emptyClick": audio.playEmptyClick(); break;
      case "shoot": audio.playShoot(ev.weaponId); break;
      case "explosion": audio.playExplosion(); break;
      case "ricochet": audio.playRicochet(); break;
      case "deflect": audio.playDeflect(); break;
      case "hatPop": audio.playHatPop(); break;
      case "ko": audio.playKO(); break;
      case "grito": audio.playGrito(ev.pitch); break;
    }
  }
}

function togglePause() {
  if (currentScreen !== "arena") return;
  paused = !paused;
  pauseModal.classList.toggle("hidden", !paused);
}

// Botones DOM
document.getElementById("btn-start-lobby").addEventListener("click", () => showScreen("lobby"));
launchBtn.addEventListener("click", () => startMatch());
document.getElementById("btn-pause-arena").addEventListener("click", togglePause);
document.getElementById("btn-resume").addEventListener("click", togglePause);
document.getElementById("btn-restart-round").addEventListener("click", () => {
  paused = false;
  pauseModal.classList.add("hidden");
  beginRound({ advanceRotation: false });
});
document.getElementById("btn-back-lobby").addEventListener("click", () => {
  paused = false;
  pauseModal.classList.add("hidden");
  showScreen("lobby");
});
document.getElementById("btn-rematch").addEventListener("click", () => startMatch());
document.getElementById("btn-champ-lobby").addEventListener("click", () => showScreen("lobby"));

document.querySelectorAll(".map-opt").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.map;
    if (id !== "rotate" && !MAPS[id]) return;
    selectedMapId = id;
    manualMapSelection = true;
    updateLobbyValidation();
  });
});

document.querySelectorAll(".round-opt").forEach((btn) => {
  btn.addEventListener("click", () => {
    targetWins = Number(btn.dataset.rounds) || 5;
    document.querySelectorAll(".round-opt").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

function syncMuteButtons() {
  const muted = audio.muted;
  document.getElementById("btn-mute-lobby").classList.toggle("muted", muted);
  document.getElementById("btn-mute-arena").classList.toggle("muted", muted);
}
document.getElementById("btn-mute-lobby").addEventListener("click", () => {
  audio.toggleMute();
  syncMuteButtons();
});
document.getElementById("btn-mute-arena").addEventListener("click", () => {
  audio.toggleMute();
  syncMuteButtons();
});

// Bucle principal con acumulador fijo de 60 Hz
const FIXED_STEP_MS = 1000 / 60;
let lastFrameTime = performance.now();
let accumulator = 0;

function tickTitleShowcase(now) {
  const ctx = titleShowcaseCtx;
  ctx.clearRect(0, 0, titleShowcaseCanvas.width, titleShowcaseCanvas.height);
  const t = now * 0.004;
  const stepX = (titleShowcaseCanvas.width - 72) / Math.max(1, CHARACTERS.length - 1);
  for (let i = 0; i < CHARACTERS.length; i++) {
    const ch = CHARACTERS[i];
    const x = 36 + i * stepX;
    const bounce = Math.abs(Math.sin(t + i * 0.65)) * 7;
    drawCharacterSprite(ctx, ch, {
      x,
      y: 92 - bounce,
      dir: i % 2 === 0 ? 1 : -1,
      walkPhase: t * 2 + i,
      onGround: bounce < 1.5,
      vy: 0,
      slotIndex: -1,
    });
  }
}

function tickLobbyPreviews(now) {
  const t = now * 0.005;
  lobbyGridEl.querySelectorAll("canvas.char-preview").forEach((canvas) => {
    const slotIdx = Number(canvas.dataset.slot);
    const s = slots.find((x) => x.slotIndex === slotIdx);
    if (!s) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (s.mode === "empty") return;
    const char = CHARACTERS[s.charIdx];
    drawCharacterSprite(ctx, char, {
      x: canvas.width / 2,
      y: canvas.height - 14,
      dir: 1,
      walkPhase: s.ready ? t * 1.4 : 0,
      onGround: true,
      vy: 0,
      mouthOpen: s.ready && Math.sin(t * 1.5) > 0.75 ? 0.8 : 0,
      slotIndex: s.slotIndex - 1,
    });
  });
}

function tickChampionPreview(now) {
  const winnerName = document.getElementById("champion-name").textContent;
  const active = getActiveSlots();
  const found = active.find((s) => winnerName.includes(CHARACTERS[s.charIdx].name)) || active[0];
  if (!found) return;
  const ctx = champPreviewCtx;
  ctx.clearRect(0, 0, champPreviewCanvas.width, champPreviewCanvas.height);
  const bounce = Math.abs(Math.sin(now * 0.008)) * 12;
  drawCharacterSprite(ctx, CHARACTERS[found.charIdx], {
    x: 70,
    y: 96 - bounce,
    dir: 1,
    walkPhase: now * 0.01,
    onGround: bounce < 1.5,
    squashX: 1,
    squashY: 1,
    mouthOpen: 0.7,
    slotIndex: found.slotIndex - 1,
  });
}

function gameLoop(now) {
  const dt = Math.min(100, now - lastFrameTime);
  lastFrameTime = now;

  if (currentScreen === "title") {
    tickTitleShowcase(now);
  } else if (currentScreen === "lobby") {
    tickLobbyPreviews(now);
  } else if (currentScreen === "champion") {
    tickChampionPreview(now);
  } else if (currentScreen === "arena" && roundState) {
    if (!paused) {
      accumulator += dt;
      while (accumulator >= FIXED_STEP_MS) {
        accumulator -= FIXED_STEP_MS;
        const snapshot = inputManager.consumeTickSnapshot();

        if (introTicks > 0) {
          introTicks -= 1;
          const introLabel = selectedMapId === "rotate" ? roundState.map.name : "LISTOS...";
          roundBannerText = introTicks > 10 ? introLabel : "PELEA!";
          continue;
        }
        roundBannerText = "";

        // Reemplazar snapshot de slots CPU por su IA
        for (const p of roundState.players) {
          if (p.isBot) {
            const brain = botBrains.get(p.slotIndex);
            snapshot[p.slotIndex] = computeBotInput(roundState, p, brain);
          }
        }

        stepRound(roundState, snapshot);
        if (cameraState) stepCamera(cameraState, roundState);
        processSoundEvents(roundState.events);

        if (roundState.roundEnded) {
          if (postRoundTicks === 0) {
            accumulateRoundStats();
            if (roundState.winnerSlot !== null) {
              matchWins[roundState.winnerSlot] = (matchWins[roundState.winnerSlot] || 0) + 1;
              const winP = roundState.players.find((pl) => pl.slotIndex === roundState.winnerSlot);
              roundBannerText = `PUNTO PARA J${roundState.winnerSlot} · ${winP?.char.name || ""}`;
              audio.playRoundWin();
            } else {
              roundBannerText = "EMPATE!";
            }
          }
          postRoundTicks += 1;
          if (postRoundTicks >= 115) {
            const championSlot = Object.entries(matchWins).find(([, w]) => w >= targetWins)?.[0];
            if (championSlot) {
              showChampionScreen(Number(championSlot));
              break;
            } else {
              beginRound({ advanceRotation: true });
              break;
            }
          }
        }
      }

      if (now - lastSyncMs > 180) {
        lastSyncMs = now;
        syncRemoteMetadata();
      }
    }

    renderArena(
      arenaCtx,
      roundState,
      matchWins,
      targetWins,
      paused ? "PAUSA" : roundBannerText,
      cameraState
    );
  }

  requestAnimationFrame(gameLoop);
}

renderLobby();
requestAnimationFrame(gameLoop);
