// Input Warung Senja: klik mouse / sentuh, hover mengubah kursor, keyboard secukupnya.
// Koordinat klik dipetakan dari ukuran canvas di layar ke ruang adegan 1280x720.
import { HINT_BUTTON, HOTSPOTS, VIEW } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  let actions = 0;
  let click = null; // {x, y} terakhir di ruang adegan, diambil sekali oleh takeClick
  let hover = null; // id hotspot / 'hint' yang sedang di-hover

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function hitAt(point) {
    if (!point) return null;
    if (
      point.x >= HINT_BUTTON.x && point.x <= HINT_BUTTON.x + HINT_BUTTON.w &&
      point.y >= HINT_BUTTON.y && point.y <= HINT_BUTTON.y + HINT_BUTTON.h
    ) return 'hint';
    for (const key of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[key];
      if (point.x >= h.x && point.x <= h.x + h.w && point.y >= h.y && point.y <= h.y + h.h) return h.id;
    }
    return null;
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = hitAt(toScene(event));
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    click = toScene(event);
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyH') {
      actions |= ACTION_HINT;
    } else if (event.code === 'KeyM') {
      actions |= ACTION_MUTE;
    }
  });

  // Canvas harus bisa menerima fokus keyboard.
  canvas.tabIndex = 0;

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Klik terakhir (id hotspot / 'hint' / null), sekali pakai. */
    takeClick() {
      const point = this.takeAnyClick();
      return point === null ? null : hitAt(point);
    },
    /** Klik mentah terakhir di ruang adegan (atau null), sekali pakai. */
    takeAnyClick() {
      if (!click) return null;
      const point = click;
      click = null;
      return point;
    },
    /** Id hotspot di titik adegan `point` ('hint', id hotspot, atau null). */
    idAt(point) {
      return hitAt(point);
    },
    get hovered() {
      return hover;
    },
  };
}
