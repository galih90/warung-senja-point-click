// Warung Senja — Pesanan Terakhir: konstanta dunia.
// Satu adegan 1280x720: warung kopi tepi sawah saat senja. Semua ukuran dalam piksel adegan.
export const VIEW = { width: 1280, height: 720 };

// Palet senja: jingga, ungu, cokelat hangat.
export const PALETTE = {
  skyTop: '#3b2350',
  skyMid: '#8a3d63',
  skyLow: '#e8703a',
  sunCore: '#ffd98a',
  sunGlow: '#ff9d45',
  fieldFar: '#7a6a2f',
  fieldNear: '#4c5a24',
  fieldLine: '#8a7a3a',
  woodDark: '#5a3a22',
  wood: '#7a4e2c',
  woodLight: '#a06a3a',
  wall: '#c98d54',
  cloth: '#d94f4f',
  kebaya: '#2f7a5e',
  kebayaTrim: '#f2d38a',
  skin: '#e8b98a',
  skinShade: '#c98d5e',
  hair: '#2b1d16',
  cat: '#e08a2e',
  catDark: '#b96a1e',
  cream: '#fff3dd',
  ink: '#2b1d16',
  dialogBg: 'rgba(43, 29, 22, 0.88)',
  dialogLine: '#f2d38a',
  hotspot: '#ffd98a',
  steam: 'rgba(255, 243, 221, 0.55)',
};

// Hotspot: nama, kotak (x, y, w, h) di ruang adegan, dan label yang tampil saat di-hover.
export const HOTSPOTS = {
  cup: { id: 'cup', x: 96, y: 150, w: 150, h: 120, label: 'Rak cangkir' },
  kopi: { id: 'kopi', x: 430, y: 170, w: 120, h: 120, label: 'Toples kopi bubuk' },
  sugar: { id: 'sugar', x: 300, y: 176, w: 130, h: 110, label: 'Toples gula aren' },
  kettle: { id: 'kettle', x: 560, y: 250, w: 170, h: 150, label: 'Ketel di kompor' },
  darma: { id: 'darma', x: 880, y: 300, w: 260, h: 260, label: 'Pak Darma' },
  oyen: { id: 'oyen', x: 700, y: 470, w: 170, h: 110, label: 'Oyen si kucing' },
  lastri: { id: 'lastri', x: 410, y: 360, w: 120, h: 170, label: 'Bu Lastri' },
  radio: { id: 'radio', x: 585, y: 480, w: 90, h: 70, label: 'Radio tua' },
};

export const HINT_BUTTON = { x: 1208, y: 24, w: 48, h: 48 };
export const INVENTORY = { x: 24, y: 636, w: 424, h: 60 };
export const DIALOG = { x: 464, y: 628, w: 792, h: 76 };
export const RECIPE = { x: 852, y: 20, w: 328, h: 124 };

// Ketel butuh sekian detik di atas api sampai mendidih.
export const BOIL_SECONDS = 4;
// Langkah cerita, berurutan: cangkir, kopi bubuk, gula aren, ketel, sajikan.
export const STEPS = ['cup', 'kopi', 'sugar', 'kettle', 'serve'];
