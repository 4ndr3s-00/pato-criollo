// Gestor unificado de entradas: Teclado (J1 y J2) + Celulares (Slots 1-6 via WebSocket) + Gamepads USB/BT.
// Usa latch de pulsaciones rapidas y snapshots a 60 Hz para cero teclas perdidas o pegadas.

const SLOT_IDS = [1, 2, 3, 4, 5, 6];

const ACTIONS = [
  "left",
  "right",
  "up",
  "down",
  "jump",
  "shoot",
  "grab",
  "quack",
  "start",
];

const KEYBOARD_BINDINGS = {
  // Jugador 1 (WASD + F/G/R)
  KeyA: { slot: 1, action: "left" },
  KeyD: { slot: 1, action: "right" },
  KeyW: { slot: 1, action: "jump" },
  KeyS: { slot: 1, action: "down" },
  KeyF: { slot: 1, action: "shoot" },
  KeyG: { slot: 1, action: "grab" },
  KeyR: { slot: 1, action: "quack" },

  // Jugador 2 (Flechas + K/L/I o Numpad)
  ArrowLeft: { slot: 2, action: "left" },
  ArrowRight: { slot: 2, action: "right" },
  ArrowUp: { slot: 2, action: "jump" },
  ArrowDown: { slot: 2, action: "down" },
  KeyK: { slot: 2, action: "shoot" },
  Period: { slot: 2, action: "shoot" },
  Numpad1: { slot: 2, action: "shoot" },
  KeyL: { slot: 2, action: "grab" },
  Slash: { slot: 2, action: "grab" },
  Numpad2: { slot: 2, action: "grab" },
  KeyI: { slot: 2, action: "quack" },
  Numpad3: { slot: 2, action: "quack" },
};

const PHONE_BUTTON_MAP = {
  LEFT: "left",
  RIGHT: "right",
  UP: "up",
  DOWN: "down",
  A: "jump",
  B: "shoot",
  X: "grab",
  Q: "quack",
  START: "start",
};

function createSlotBuffer() {
  const heldKb = {};
  const heldPhone = {};
  const heldPad = {};
  const prevHeld = {};
  const pendingTap = {};
  for (const a of ACTIONS) {
    heldKb[a] = false;
    heldPhone[a] = false;
    heldPad[a] = false;
    prevHeld[a] = false;
    pendingTap[a] = false;
  }
  return {
    heldKb,
    heldPhone,
    heldPad,
    prevHeld,
    pendingTap,
    phoneAxisX: 0,
    phoneAxisY: 0,
  };
}

export class InputManager {
  constructor() {
    this.slots = {};
    for (const s of SLOT_IDS) {
      this.slots[s] = createSlotBuffer();
    }
    this.menuListeners = [];
    this.anyKeyListeners = [];
  }

  onMenuAction(fn) {
    this.menuListeners.push(fn);
  }

  onAnyHumanInput(fn) {
    this.anyKeyListeners.push(fn);
  }

  _emitMenu(slot, action) {
    for (const fn of this.menuListeners) {
      fn(slot, action);
    }
  }

  _emitHumanActivity(slot, source) {
    for (const fn of this.anyKeyListeners) {
      fn(slot, source);
    }
  }

  attachWindowListeners() {
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "Enter" || e.code === "Space") {
        this._emitMenu(1, "confirm");
      } else if (e.code === "Escape") {
        this._emitMenu(1, "back");
      }

      const binding = KEYBOARD_BINDINGS[e.code];
      if (!binding) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      const buf = this.slots[binding.slot];
      buf.heldKb[binding.action] = true;
      buf.pendingTap[binding.action] = true;
      this._emitHumanActivity(binding.slot, "keyboard");

      // Mapear acciones a navegacion del lobby/menus
      if (binding.action === "left") this._emitMenu(binding.slot, "left");
      else if (binding.action === "right") this._emitMenu(binding.slot, "right");
      else if (binding.action === "jump") this._emitMenu(binding.slot, "up");
      else if (binding.action === "down") this._emitMenu(binding.slot, "down");
      else if (binding.action === "shoot") this._emitMenu(binding.slot, "confirm");
      else if (binding.action === "grab") this._emitMenu(binding.slot, "back");
    });

    window.addEventListener("keyup", (e) => {
      const binding = KEYBOARD_BINDINGS[e.code];
      if (!binding) return;
      this.slots[binding.slot].heldKb[binding.action] = false;
    });

    window.addEventListener("blur", () => this.clearAllKeyboard());
  }

  clearAllKeyboard() {
    for (const s of SLOT_IDS) {
      for (const a of ACTIONS) {
        this.slots[s].heldKb[a] = false;
      }
    }
  }

  handlePhoneButton(slot, btnName, isDown) {
    const s = this.slots[slot];
    if (!s) return;
    const action = PHONE_BUTTON_MAP[btnName];
    if (!action) return;

    s.heldPhone[action] = Boolean(isDown);
    if (isDown) {
      s.pendingTap[action] = true;
      this._emitHumanActivity(slot, "phone");

      if (btnName === "LEFT") this._emitMenu(slot, "left");
      else if (btnName === "RIGHT") this._emitMenu(slot, "right");
      else if (btnName === "UP") this._emitMenu(slot, "up");
      else if (btnName === "DOWN") this._emitMenu(slot, "down");
      else if (btnName === "A") this._emitMenu(slot, "confirm");
      else if (btnName === "B") this._emitMenu(slot, "back");
      else if (btnName === "START") this._emitMenu(slot, "start");
    }
  }

  handlePhoneAxis(slot, x, y) {
    const s = this.slots[slot];
    if (!s) return;
    s.phoneAxisX = Math.max(-1, Math.min(1, Number(x) || 0));
    s.phoneAxisY = Math.max(-1, Math.min(1, Number(y) || 0));
  }

  clearPhoneSlot(slot) {
    const s = this.slots[slot];
    if (!s) return;
    s.phoneAxisX = 0;
    s.phoneAxisY = 0;
    for (const a of ACTIONS) {
      s.heldPhone[a] = false;
    }
  }

  _pollGamepads() {
    if (typeof navigator === "undefined" || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    for (const s of SLOT_IDS) {
      for (const a of ACTIONS) this.slots[s].heldPad[a] = false;
    }
    let idx = 0;
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const slot = idx + 1;
      if (slot > SLOT_IDS.length) break;
      idx += 1;
      const buf = this.slots[slot];
      const axX = gp.axes[0] || 0;
      const axY = gp.axes[1] || 0;
      buf.heldPad.left = axX < -0.35 || Boolean(gp.buttons[14]?.pressed);
      buf.heldPad.right = axX > 0.35 || Boolean(gp.buttons[15]?.pressed);
      buf.heldPad.up = axY < -0.45 || Boolean(gp.buttons[12]?.pressed);
      buf.heldPad.down = axY > 0.45 || Boolean(gp.buttons[13]?.pressed);
      buf.heldPad.jump = Boolean(gp.buttons[0]?.pressed);
      buf.heldPad.shoot = Boolean(gp.buttons[2]?.pressed || gp.buttons[7]?.pressed);
      buf.heldPad.grab = Boolean(gp.buttons[1]?.pressed || gp.buttons[3]?.pressed);
      buf.heldPad.quack = Boolean(gp.buttons[4]?.pressed || gp.buttons[5]?.pressed);
      buf.heldPad.start = Boolean(gp.buttons[9]?.pressed);
    }
  }

  /**
   * Toma un snapshot atomico para exactamente 1 tick de fisica (60Hz).
   */
  consumeTickSnapshot() {
    this._pollGamepads();
    const result = {};

    for (const slot of SLOT_IDS) {
      const buf = this.slots[slot];
      const held = {};
      const just = {};

      for (const a of ACTIONS) {
        const isHeld = Boolean(buf.heldKb[a] || buf.heldPhone[a] || buf.heldPad[a]);
        const tapped = Boolean(buf.pendingTap[a]);
        held[a] = isHeld;
        just[a] = (isHeld && !buf.prevHeld[a]) || tapped;
        buf.prevHeld[a] = isHeld;
        buf.pendingTap[a] = false;
      }

      let moveX = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (!buf.heldKb.left && !buf.heldKb.right && !buf.heldPad.left && !buf.heldPad.right) {
        if (Math.abs(buf.phoneAxisX) >= 0.24) {
          moveX = buf.phoneAxisX;
        }
      }

      result[slot] = {
        left: held.left,
        right: held.right,
        moveX,
        up: held.up,
        down: held.down,
        downJustPressed: just.down,
        jumpHeld: held.jump,
        jumpJustPressed: just.jump,
        shootHeld: held.shoot,
        shootJustPressed: just.shoot,
        grabJustPressed: just.grab,
        quackJustPressed: just.quack,
        startJustPressed: just.start,
      };
    }

    return result;
  }
}
