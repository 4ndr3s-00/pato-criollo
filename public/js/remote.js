// Puente de control remoto por celular (lado del juego en PC).
// Soporta automaticamente tunel HTTPS publico (cualquier red/datos moviles) y red WiFi local.
(function () {
  "use strict";

  const WS_URL = (location.protocol === "https:" ? "wss://" : "ws://") + location.host;

  function getOrCreateRoomCode() {
    try {
      let room = sessionStorage.getItem("patoCriolloRoom");
      if (!room) {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        room = "";
        for (let i = 0; i < 5; i++) {
          room += chars[Math.floor(Math.random() * chars.length)];
        }
        sessionStorage.setItem("patoCriolloRoom", room);
      }
      return room;
    } catch {
      return "PATO1";
    }
  }

  function isLocalHost() {
    const h = location.hostname;
    return (
      h === "localhost" ||
      h === "127.0.0.1" ||
      h === "" ||
      /^192\.168\./.test(h) ||
      /^10\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
    );
  }

  function isPhoneLike() {
    if (!window.matchMedia) {
      return "ontouchstart" in window && !("onmousemove" in window);
    }
    return (
      window.matchMedia("(pointer: coarse)").matches &&
      !window.matchMedia("(pointer: fine)").matches
    );
  }

  const ROOM = getOrCreateRoomCode();
  const ROOM_QUERY = "?room=" + encodeURIComponent(ROOM);

  let ws = null;
  let connectedPads = [];
  let onButtonCb = null;
  let onAxisCb = null;
  let onDisconnectSlotCb = null;
  let onPresenceCb = null;

  const netState = {
    mode: "auto", // "auto" | "public" | "lan"
    lanControl: null,
    publicControl: null,
    tunnelStatus: "disabled",
  };

  const badge = {
    panel: null,
    qrImg: null,
    urlEl: null,
    modeSwitch: null,
    btnPublic: null,
    btnLan: null,
    netNote: null,
    led: null,
    text: null,
    slots: [],
    soundBtn: null,
    collapseBtn: null,
  };

  function getActiveControlUrl() {
    const fallback = location.origin.replace(/\/$/, "") + "/control" + ROOM_QUERY;
    if (!isLocalHost()) return fallback;

    const lan = netState.lanControl ? netState.lanControl + ROOM_QUERY : fallback;
    const pub = netState.publicControl ? netState.publicControl + ROOM_QUERY : null;

    if (netState.mode === "lan") return lan;
    if (pub) return pub;
    return lan;
  }

  function refreshQrDisplay() {
    if (!badge.panel) return;
    const url = getActiveControlUrl();
    const expectedQr = "/api/qr?text=" + encodeURIComponent(url);
    if (badge.qrImg && badge.qrImg.getAttribute("src") !== expectedQr) {
      badge.qrImg.setAttribute("src", expectedQr);
    }
    if (badge.urlEl) {
      badge.urlEl.textContent = url;
    }

    if (badge.modeSwitch) {
      const showSwitch = isLocalHost() && (netState.publicControl || netState.tunnelStatus === "starting");
      badge.modeSwitch.style.display = showSwitch ? "grid" : "none";
      const usingPublic = Boolean(netState.publicControl) && netState.mode !== "lan";
      badge.btnPublic.classList.toggle("active", usingPublic);
      badge.btnPublic.disabled = !netState.publicControl;
      badge.btnLan.classList.toggle("active", !usingPublic);
    }

    if (badge.netNote) {
      if (!isLocalHost()) {
        badge.netNote.textContent = "Enlace publico activo";
      } else if (netState.publicControl && netState.mode !== "lan") {
        badge.netNote.textContent = "Cualquier red / datos moviles";
      } else if (netState.tunnelStatus === "starting") {
        badge.netNote.textContent = "Abriendo enlace internet...";
      } else {
        badge.netNote.textContent = "Solo misma red WiFi local";
      }
    }
  }

  function applyServerInfo(info) {
    if (!info) return;
    if (info.lanControl) netState.lanControl = info.lanControl;
    if (info.publicControl !== undefined) netState.publicControl = info.publicControl;
    if (info.tunnelStatus) netState.tunnelStatus = info.tunnelStatus;
    refreshQrDisplay();
  }

  function updatePanelStatus() {
    if (!badge.panel) return;
    const count = connectedPads.length;
    badge.led.classList.toggle("on", count > 0);
    badge.text.textContent =
      count === 0
        ? "Sin celulares"
        : count === 1
          ? "1 celular conectado"
          : `${count} celulares conectados`;

    badge.slots.forEach((el, idx) => {
      const slotNum = idx + 1;
      el.classList.toggle("active", connectedPads.includes(slotNum));
    });
  }

  function buildPanel() {
    const panel = document.createElement("aside");
    panel.id = "remote-panel";

    panel.innerHTML = `
      <div class="rp-header">
        <div class="rp-title">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
            <line x1="12" y1="18" x2="12.01" y2="18"></line>
          </svg>
          <span>CONTROL EN TU CELULAR</span>
        </div>
        <button type="button" id="remote-collapse" aria-label="Plegar panel QR">-</button>
      </div>
      <div class="rp-body">
        <div class="rp-mode-switch" id="rp-mode-switch" style="display:none">
          <button type="button" class="rp-mode-btn" id="rp-mode-public">INTERNET</button>
          <button type="button" class="rp-mode-btn" id="rp-mode-lan">WIFI LOCAL</button>
        </div>
        <div class="rp-qr">
          <img id="rp-qr-img" alt="Codigo QR para conectar celular" src="" />
        </div>
        <div class="rp-net-note" id="rp-net-note"></div>
        <div class="rp-url" id="rp-url"></div>
        <div class="rp-slots" aria-label="Controles por celular conectados">
          <span class="rp-slot" data-slot="1">J1</span>
          <span class="rp-slot" data-slot="2">J2</span>
          <span class="rp-slot" data-slot="3">J3</span>
          <span class="rp-slot" data-slot="4">J4</span>
          <span class="rp-slot" data-slot="5">J5</span>
          <span class="rp-slot" data-slot="6">J6</span>
        </div>
        <div class="rp-status">
          <span id="remote-led"></span>
          <span id="remote-status-text">Sin celulares</span>
        </div>
        <button type="button" id="remote-sound">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          </svg>
          <span>Activar audio</span>
        </button>
      </div>
    `;

    document.body.appendChild(panel);

    badge.panel = panel;
    badge.qrImg = panel.querySelector("#rp-qr-img");
    badge.urlEl = panel.querySelector("#rp-url");
    badge.modeSwitch = panel.querySelector("#rp-mode-switch");
    badge.btnPublic = panel.querySelector("#rp-mode-public");
    badge.btnLan = panel.querySelector("#rp-mode-lan");
    badge.netNote = panel.querySelector("#rp-net-note");
    badge.led = panel.querySelector("#remote-led");
    badge.text = panel.querySelector("#remote-status-text");
    badge.slots = Array.from(panel.querySelectorAll(".rp-slot"));
    badge.soundBtn = panel.querySelector("#remote-sound");
    badge.collapseBtn = panel.querySelector("#remote-collapse");

    badge.btnPublic.addEventListener("click", () => {
      if (!netState.publicControl) return;
      netState.mode = "public";
      refreshQrDisplay();
    });

    badge.btnLan.addEventListener("click", () => {
      netState.mode = "lan";
      refreshQrDisplay();
    });

    badge.soundBtn.addEventListener("click", () => {
      if (window.PatoAudio) window.PatoAudio.unlock();
      badge.soundBtn.classList.add("done");
      badge.soundBtn.querySelector("span").textContent = "Audio activo";
      setTimeout(() => {
        badge.soundBtn.style.display = "none";
      }, 1200);
    });

    badge.collapseBtn.addEventListener("click", () => {
      const collapsed = panel.classList.toggle("collapsed");
      badge.collapseBtn.textContent = collapsed ? "QR" : "-";
    });

    refreshQrDisplay();
    updatePanelStatus();
  }

  function connect() {
    try {
      ws = new WebSocket(WS_URL + "/ws?room=" + encodeURIComponent(ROOM));
    } catch {
      setTimeout(connect, 1200);
      return;
    }

    ws.onopen = () => {
      ws.send(JSON.stringify({ t: "hello", role: "game", room: ROOM }));
    };

    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (msg.t === "server_info") {
        applyServerInfo(msg);
      } else if (msg.t === "btn" && onButtonCb) {
        onButtonCb(Number(msg.slot) || 1, String(msg.b), Boolean(msg.p));
      } else if (msg.t === "axis" && onAxisCb) {
        onAxisCb(Number(msg.slot) || 1, Number(msg.x) || 0, Number(msg.y) || 0);
      } else if (msg.t === "pad_disconnected" && onDisconnectSlotCb) {
        onDisconnectSlotCb(Number(msg.slot) || 1);
      } else if (msg.t === "presence" && msg.role === "pad") {
        connectedPads = Array.isArray(msg.slots) ? msg.slots.map(Number) : [];
        updatePanelStatus();
        if (onPresenceCb) onPresenceCb(connectedPads);
      }
    };

    ws.onclose = () => {
      const prev = connectedPads.slice();
      connectedPads = [];
      updatePanelStatus();
      if (onPresenceCb) onPresenceCb([]);
      if (onDisconnectSlotCb) prev.forEach((s) => onDisconnectSlotCb(s));
      setTimeout(connect, 1200);
    };

    ws.onerror = () => {
      try { ws.close(); } catch {}
    };
  }

  window.PatoRemote = {
    room: ROOM,
    getConnectedPads() {
      return connectedPads.slice();
    },
    setHandlers({ onButton, onAxis, onPadDisconnected, onPresence }) {
      onButtonCb = onButton;
      onAxisCb = onAxis;
      onDisconnectSlotCb = onPadDisconnected;
      onPresenceCb = onPresence;
      if (onPresenceCb && connectedPads.length > 0) {
        onPresenceCb(connectedPads.slice());
      }
    },
    setMatchActive(active) {
      if (!badge.panel) return;
      badge.panel.classList.toggle("hidden-during-round", Boolean(active));
    },
    hideAudioPrompt() {
      if (badge.soundBtn) badge.soundBtn.style.display = "none";
    },
    syncSlots(slotsMeta) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ t: "sync", slots: slotsMeta }));
      }
    },
  };

  function init() {
    if (!isPhoneLike()) {
      buildPanel();
      if (isLocalHost()) {
        fetch("/whoami")
          .then((r) => r.json())
          .then((info) => applyServerInfo(info))
          .catch(() => {});
      }
    }
    connect();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
