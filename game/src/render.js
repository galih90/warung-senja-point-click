// Pelukis Warung Senja: semua art digambar dengan canvas 2D — langit senja bergradasi,
// sawah, warung kayu, Bu Lastri, Pak Darma, dan Oyen. Tidak ada gambar eksternal.
import { DIALOG, HINT_BUTTON, HOTSPOTS, INVENTORY, PALETTE, RECIPE, VIEW } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

const TAU = Math.PI * 2;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fill();
  }

  function text(str, x, y, size, color, align, weight) {
    ctx.fillStyle = color;
    ctx.font = `${weight ?? 600} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
    ctx.textAlign = align ?? 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawSky(state) {
    const g = ctx.createLinearGradient(0, 0, 0, 470);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, 470);
    // Matahari senja di kanan atas, jauh dari kepala Pak Darma.
    const sunX = 1150;
    const sunY = 180;
    const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
    halo.addColorStop(0, 'rgba(255, 217, 138, 0.9)');
    halo.addColorStop(0.4, 'rgba(255, 157, 69, 0.35)');
    halo.addColorStop(1, 'rgba(255, 157, 69, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = PALETTE.sunGlow;
    ellipse(sunX, sunY, 62, 62);
    ctx.fillStyle = PALETTE.sunCore;
    ellipse(sunX, sunY, 48, 48);
    // Bintang-bintang awal bermunculan di langit atas.
    for (const s of state.stars) {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(state.time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 243, 221, ${0.85 * tw})`;
      ellipse(s.x, s.y, s.r, s.r);
    }
    // Awan tipis yang bergerak pelan dan melingkar kembali dari kanan.
    const drift = (state.time * 6) % 1400;
    const wrapX = (x) => (((x - drift) % 1400) + 1400) % 1400 - 60;
    ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
    ellipse(wrapX(240), 120, 130, 16);
    ellipse(wrapX(330), 132, 90, 12);
    ellipse(wrapX(760), 90, 110, 13);
    // Burung pulang.
    ctx.strokeStyle = 'rgba(43, 29, 22, 0.8)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [bx, by, s] of [[420, 180, 1], [470, 150, 0.8], [540, 200, 0.9]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 14 * s, by);
      ctx.quadraticCurveTo(bx - 6 * s, by - 9 * s, bx, by);
      ctx.quadraticCurveTo(bx + 6 * s, by - 9 * s, bx + 14 * s, by);
      ctx.stroke();
    }
  }

  function drawField(state) {
    // Sawah berundak: hijau jauh ke hijau dekat, garis-garis padi.
    ctx.fillStyle = PALETTE.fieldFar;
    ctx.fillRect(0, 440, VIEW.width, 90);
    ctx.fillStyle = PALETTE.fieldNear;
    ctx.fillRect(0, 500, VIEW.width, 220);
    ctx.strokeStyle = PALETTE.fieldLine;
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      const y = 462 + row * 18;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y - 24);
      ctx.stroke();
    }
    // Kilau air di petak sawah yang berkedip pelan.
    ctx.strokeStyle = 'rgba(255, 240, 200, 0.5)';
    ctx.lineWidth = 2;
    for (const gl of state.glints) {
      const shimmer = 0.25 + 0.55 * Math.abs(Math.sin(state.time * gl.speed + gl.phase));
      ctx.strokeStyle = `rgba(255, 240, 200, ${shimmer})`;
      ctx.beginPath();
      ctx.moveTo(gl.x, gl.y);
      ctx.lineTo(gl.x + gl.len, gl.y - 3);
      ctx.stroke();
    }
    // Kunang-kunang berdenyut di sawah.
    for (const f of state.fireflies) {
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.time * f.speed + f.phase));
      ctx.fillStyle = `rgba(255, 230, 140, ${0.75 * glow})`;
      ellipse(f.x, f.y, 3, 3);
    }
    // Gubuk petani kecil di kanan jauh, dengan lampu jendela hangat.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(1150, 420, 70, 44);
    ctx.beginPath();
    ctx.moveTo(1142, 422);
    ctx.lineTo(1185, 396);
    ctx.lineTo(1228, 422);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(255, 210, 120, ${0.6 + 0.4 * Math.sin(state.time * 2)})`;
    ctx.fillRect(1176, 436, 16, 16);
    // Pohon kelapa di kiri jauh.
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(110, 470);
    ctx.quadraticCurveTo(118, 380, 140, 320);
    ctx.stroke();
    ctx.strokeStyle = '#2f4a1e';
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i += 1) {
      const a = -0.4 - i * 0.45;
      ctx.beginPath();
      ctx.moveTo(140, 320);
      ctx.quadraticCurveTo(140 + Math.cos(a) * 55, 320 + Math.sin(a) * 36, 140 + Math.cos(a) * 92, 320 + Math.sin(a) * 62 + 20);
      ctx.stroke();
    }
  }

  function drawWarung(state) {
    // Lantai kayu warung.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 560, VIEW.width, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = 600; y < 720; y += 40) ctx.fillRect(0, y, VIEW.width, 3);
    // Dinding belakang + atap jerami.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(60, 120, 560, 330);
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath();
    ctx.moveTo(30, 128);
    ctx.lineTo(350, 40);
    ctx.lineTo(650, 128);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6a4423';
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.moveTo(120 + i * 70, 62 + Math.abs(i - 3) * 12);
      ctx.lineTo(120 + i * 70, 128);
      ctx.stroke();
    }
    // Papan nama warung.
    ctx.fillStyle = '#3a2412';
    roundRect(180, 84, 320, 52, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 2;
    roundRect(180, 84, 320, 52, 10);
    ctx.stroke();
    text('WARUNG SENJA', 340, 111, 30, '#ffd98a', 'center', 800);
    // Lampu gantung yang bergoyang pelan.
    const sway = Math.sin(state.time * 0.8) * 6;
    ctx.strokeStyle = '#2b1d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 40);
    ctx.lineTo(640 + sway, 108);
    ctx.stroke();
    const lampGlow = ctx.createRadialGradient(640 + sway, 128, 4, 640 + sway, 128, 90);
    lampGlow.addColorStop(0, 'rgba(255, 220, 140, 0.85)');
    lampGlow.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(640 + sway - 95, 33, 190, 190);
    ctx.fillStyle = '#ffb347';
    ellipse(640 + sway, 128, 16, 20);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(640 + sway - 18, 104, 36, 8);
  }

  function drawShelf(state) {
    // Rak panjang: papan kayu + 3 cangkir (satu hilang kalau sudah diambil).
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(HOTSPOTS.cup.x - 8, 218, 462, 12);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(HOTSPOTS.cup.x - 8, 218, 462, 4);
    const cups = ['#d94f4f', '#2f7a5e', '#3a6ea5'];
    cups.forEach((color, i) => {
      if (state.hasCup && i === 1) return; // cangkir tengah sudah di tangan pemain
      drawCup(HOTSPOTS.cup.x + 14 + i * 48, 196, color, 1);
    });
    // Toples gula aren di sebelah rak.
    ctx.fillStyle = 'rgba(255, 243, 221, 0.35)';
    roundRect(HOTSPOTS.sugar.x + 18, 196, 74, 62, 10);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    roundRect(HOTSPOTS.sugar.x + 24, 214, 62, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#c98d54';
    roundRect(HOTSPOTS.sugar.x + 18, 188, 74, 16, 6);
    ctx.fill();
    text('GULA AREN', HOTSPOTS.sugar.x + 55, 276, 13, PALETTE.cream, 'center', 700);
    // Toples kopi bubuk di ujung rak (satu sendok hilang kalau sudah diambil).
    ctx.fillStyle = 'rgba(255, 243, 221, 0.35)';
    roundRect(HOTSPOTS.kopi.x + 18, 188, 74, 70, 10);
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    roundRect(HOTSPOTS.kopi.x + 24, 206, 62, 46, 8);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    roundRect(HOTSPOTS.kopi.x + 24, 206, 62, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#c98d54';
    roundRect(HOTSPOTS.kopi.x + 18, 180, 74, 16, 6);
    ctx.fill();
    if (!state.hasKopi) {
      // Sendok kayu bersandar di toples kopi.
      ctx.strokeStyle = '#a06a3a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(HOTSPOTS.kopi.x + 66, 196);
      ctx.lineTo(HOTSPOTS.kopi.x + 82, 168);
      ctx.stroke();
    }
    text('KOPI BUBUK', HOTSPOTS.kopi.x + 55, 276, 13, PALETTE.cream, 'center', 700);
  }

  function drawCup(x, y, color, scale) {
    ctx.fillStyle = color;
    roundRect(x, y, 30 * scale, 24 * scale, 4);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.arc(x + 32 * scale, y + 12 * scale, 8 * scale, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 4 * scale, y + 3 * scale, 22 * scale, 4 * scale);
  }

  function drawStove(state) {
    // Kompor + ketel, api berkedip saat menyala.
    ctx.fillStyle = '#3a3a3a';
    roundRect(560, 380, 170, 70, 10);
    ctx.fill();
    ctx.fillStyle = '#222';
    ellipse(645, 380, 62, 10);
    if (state.kettleOn && !state.kettleBoiled) {
      const flick = 0.7 + 0.3 * Math.sin(state.time * 9);
      ctx.fillStyle = `rgba(255, 140, 40, ${0.85 * flick})`;
      ellipse(645, 372, 46, 12);
      ctx.fillStyle = `rgba(255, 220, 90, ${0.9 * flick})`;
      ellipse(645, 370, 28, 7);
    }
    // Ketel hitam dengan tutup dan cerat.
    ctx.fillStyle = '#2b2b2b';
    ellipse(645, 330, 52, 42);
    ctx.fillRect(600, 330, 90, 26);
    ctx.fillStyle = '#1c1c1c';
    ellipse(645, 292, 26, 10);
    ctx.fillStyle = '#444';
    ellipse(645, 288, 8, 6);
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(690, 320);
    ctx.quadraticCurveTo(716, 300, 712, 272);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(600, 310);
    ctx.quadraticCurveTo(578, 296, 584, 276);
    ctx.stroke();
    // Uap: makin tebal saat mendidih.
    const puffs = state.kettleBoiled ? 14 : state.kettleOn ? 7 : 2;
    for (let i = 0; i < puffs; i += 1) {
      const s = state.steam[i % state.steam.length];
      const rise = ((state.time * s.speed + s.phase * 40) % 120);
      const alpha = (state.kettleBoiled ? 0.6 : 0.35) * (1 - rise / 130);
      ctx.fillStyle = `rgba(255, 243, 221, ${Math.max(0, alpha)})`;
      ellipse(s.x + Math.sin(state.time + s.phase) * 8, 268 - rise, s.r, s.r * 1.3);
    }
    if (state.kettleBoiled) text('MENDIDIH!', 645, 205, 20, '#ffd98a', 'center', 800);
  }

  function drawBuLastri(state) {
    // Bu Lastri di balik meja: kebaya hijau, sanggul, senyum hangat.
    const x = 470;
    const y = 470;
    // Meja kasir.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(400, 520, 260, 20);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(400, 520, 260, 6);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(420, 540, 220, 90);
    // Badan kebaya.
    ctx.fillStyle = PALETTE.kebaya;
    ctx.beginPath();
    ctx.moveTo(x - 46, 520);
    ctx.quadraticCurveTo(x - 52, 440, x - 30, 420);
    ctx.lineTo(x + 30, 420);
    ctx.quadraticCurveTo(x + 52, 440, x + 46, 520);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 424);
    ctx.lineTo(x, 520);
    ctx.stroke();
    // Kerah + selendang.
    ctx.fillStyle = PALETTE.kebayaTrim;
    ellipse(x, 426, 26, 8);
    // Lengan: satu tangan memegang sendok kayu.
    ctx.strokeStyle = PALETTE.kebaya;
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 34, 440);
    ctx.quadraticCurveTo(x - 66, 470, x - 58, 500);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 34, 440);
    ctx.quadraticCurveTo(x + 62, 462, x + 56, 486);
    ctx.stroke();
    ctx.fillStyle = PALETTE.skin;
    ellipse(x - 58, 502, 9, 9);
    ellipse(x + 56, 488, 9, 9);
    // Mangkuk adukan di meja: sendok kayu berputar pelan mengikuti tangan.
    const stir = Math.sin(state.time * 2.2) * 8;
    ctx.fillStyle = '#8a5a2b';
    ellipse(x + 76, 512, 24, 12);
    ctx.fillStyle = '#3a2412';
    ellipse(x + 76, 509, 19, 8);
    ctx.strokeStyle = '#c98d54';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 76 + stir, 508);
    ctx.lineTo(x + 76 + stir * 1.6, 486);
    ctx.stroke();
    // Kepala + sanggul.
    ctx.fillStyle = PALETTE.skin;
    ellipse(x, 392, 26, 30);
    ctx.fillStyle = PALETTE.hair;
    ellipse(x, 372, 27, 18);
    ellipse(x, 348, 16, 14); // sanggul
    ctx.fillStyle = '#d94f4f';
    ellipse(x, 356, 5, 5); // jepit bunga
    // Mata (berkedip sesekali), senyum, pipi merona.
    const blink = (state.time % 4.2) < 0.14;
    if (blink) {
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 13, 390);
      ctx.lineTo(x - 7, 390);
      ctx.moveTo(x + 7, 390);
      ctx.lineTo(x + 13, 390);
      ctx.stroke();
    } else {
      ctx.fillStyle = PALETTE.ink;
      ellipse(x - 10, 390, 3, 4);
      ellipse(x + 10, 390, 3, 4);
    }
    ctx.fillStyle = 'rgba(217, 79, 79, 0.5)';
    ellipse(x - 17, 402, 6, 4);
    ellipse(x + 17, 402, 6, 4);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, 400, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    text('Bu Lastri', x, 560, 16, PALETTE.cream, 'center', 700);
  }

  function drawDarma(state) {
    // Pak Darma: tertidur di meja kanan, topi caping di samping, cangkir kosong di depan.
    const x = 1010;
    const y = 470;
    // Meja bundar.
    ctx.fillStyle = PALETTE.wood;
    ellipse(x, 520, 130, 26);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 12, 520, 24, 100);
    ctx.fillStyle = PALETTE.woodDark;
    ellipse(x, 622, 60, 10);
    // Kursi.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 96, 480, 14, 140);
    ctx.fillRect(x + 96, 480, 60, 12);
    // Badan membungkuk tertidur — naik-turun pelan mengikuti napas.
    const breath = Math.sin(state.time * 1.1) * 2;
    ctx.save();
    ctx.translate(0, -breath);
    ctx.fillStyle = '#4a6a8a';
    ctx.beginPath();
    ctx.moveTo(x - 70, 520);
    ctx.quadraticCurveTo(x - 78, 430, x - 40, 408);
    ctx.lineTo(x + 6, 408);
    ctx.quadraticCurveTo(x + 20, 450, x + 6, 520);
    ctx.closePath();
    ctx.fill();
    // Kepala tertunduk di atas lengan.
    ctx.fillStyle = PALETTE.skin;
    ellipse(x - 18, 420, 24, 22);
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.moveTo(x - 46, 414);
    ctx.quadraticCurveTo(x - 18, 388, x + 10, 412);
    ctx.quadraticCurveTo(x - 18, 424, x - 46, 414);
    ctx.closePath();
    ctx.fill(); // topi caping miring
    ctx.fillStyle = PALETTE.skin;
    ellipse(x - 40, 448, 10, 8); // tangan
    ctx.restore();
    // "Z z z" melayang.
    const bob = Math.sin(state.time * 1.6) * 4;
    text('Z', x + 40, 360 + bob, 26, '#cbb8ff', 'center', 800);
    text('z', x + 62, 330 + bob, 20, '#cbb8ff', 'center', 800);
    text('z', x + 80, 306 + bob, 15, '#cbb8ff', 'center', 800);
    // Cangkir kosong di meja.
    drawCup(x - 90, 496, '#d94f4f', 0.9);
    text('Pak Darma', x, 560, 16, PALETTE.cream, 'center', 700);
  }

  function drawOyen(state) {
    // Oyen: kucing oranye tidur melingkar di kursi, ekor berkibas saat dimeongkan.
    const x = 785;
    const y = 540;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 70, 560, 140, 12);
    ctx.fillRect(x - 66, 572, 12, 60);
    ctx.fillRect(x + 54, 572, 12, 60);
    const wag = state.time - state.meowAt < 1.2 ? Math.sin(state.time * 14) * 10 : Math.sin(state.time * 1.2) * 3;
    ctx.fillStyle = PALETTE.cat;
    ellipse(x, 548, 52, 20); // badan melingkar
    ellipse(x - 34, 536, 20, 16); // kepala
    // Telinga — kiri berkedut sesekali, apalagi saat Oyen baru dimeongkan.
    const twitch = (state.time % 5) < 0.3 || (state.time - state.meowAt < 1.2) ? -4 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 50, 528);
    ctx.lineTo(x - 44 + twitch, 512 + twitch);
    ctx.lineTo(x - 36, 526);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 26, 524);
    ctx.lineTo(x - 20, 510);
    ctx.lineTo(x - 14, 524);
    ctx.closePath();
    ctx.fill();
    // Garis belang.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 10, 532);
    ctx.lineTo(x - 4, 544);
    ctx.moveTo(x + 8, 530);
    ctx.lineTo(x + 14, 542);
    ctx.stroke();
    // Ekor.
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 48, 550);
    ctx.quadraticCurveTo(x + 78, 540, x + 72, 516 + wag);
    ctx.stroke();
    // Mata tertutup (tidur).
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x - 38, 536, 4, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    text('Oyen', x, 596, 14, PALETTE.cream, 'center', 700);
  }

  function drawRecipe(state) {
    // Panel resep di kanan atas: daftar langkah dengan centang, supaya tujuan jelas.
    ctx.fillStyle = 'rgba(43, 29, 22, 0.78)';
    roundRect(RECIPE.x, RECIPE.y, RECIPE.w, RECIPE.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 2;
    roundRect(RECIPE.x, RECIPE.y, RECIPE.w, RECIPE.h, 12);
    ctx.stroke();
    text('RESEP KOPI TUBRUK', RECIPE.x + 16, RECIPE.y + 18, 14, '#ffd98a', 'left', 800);
    const items = [
      ['1. Ambil cangkir', state.hasCup],
      ['2. Masukkan kopi bubuk', state.hasKopi],
      ['3. Tambah gula aren', state.hasSugar],
      ['4. Didihkan ketel', state.kettleBoiled],
      ['5. Sajikan ke Pak Darma', state.served],
    ];
    items.forEach(([label, done], i) => {
      const y = RECIPE.y + 40 + i * 16;
      ctx.fillStyle = done ? '#8fd694' : 'rgba(255, 243, 221, 0.45)';
      ctx.beginPath();
      ctx.arc(RECIPE.x + 26, y, 6, 0, TAU);
      ctx.fill();
      if (done) {
        ctx.strokeStyle = '#2b1d16';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(RECIPE.x + 23, y);
        ctx.lineTo(RECIPE.x + 25.5, y + 2.5);
        ctx.lineTo(RECIPE.x + 29, y - 2.5);
        ctx.stroke();
      }
      text(label, RECIPE.x + 38, y, 13, done ? '#cfe8c9' : PALETTE.cream, 'left', done ? 600 : 400);
    });
  }

  function drawMusicNote(x, y, s, color) {
    // Not balok kedelapan, digambar (bukan karakter font) supaya tampil di semua font.
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, 4 * s, 3 * s, -0.3, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + 3 * s, y - 14 * s, 2 * s, 14 * s);
    ctx.beginPath();
    ctx.moveTo(x + 3 * s, y - 14 * s);
    ctx.quadraticCurveTo(x + 12 * s, y - 12 * s, x + 10 * s, y - 4 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 9 * s, x + 3 * s, y - 10 * s);
    ctx.closePath();
    ctx.fill();
  }

  function drawRadio(state) {
    // Radio tua di ujung meja kasir, dengan antena dan tombol.
    const x = 600;
    const y = 496;
    ctx.strokeStyle = '#2b1d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 44, y);
    ctx.lineTo(x + 62, y - 26);
    ctx.stroke();
    ctx.fillStyle = '#6a4423';
    roundRect(x, y, 62, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#f2d38a';
    ctx.fillRect(x + 6, y + 6, 30, 12);
    ctx.fillStyle = state.radioOn ? '#ff5a4f' : '#8a7a6a';
    ellipse(x + 50, y + 12, 5, 5);
    ctx.fillStyle = '#3a2412';
    ellipse(x + 14, y + 28, 7, 7);
    ellipse(x + 30, y + 28, 7, 7);
    if (state.radioOn) {
      // Not musik melayang dari radio.
      const bob = Math.sin(state.time * 2) * 4;
      drawMusicNote(x + 70, y - 14 + bob, 1, 'rgba(255, 217, 138, 0.9)');
      drawMusicNote(x + 84, y - 30 - bob, 0.8, 'rgba(255, 217, 138, 0.7)');
      drawMusicNote(x + 58, y - 34 + bob * 0.5, 0.7, 'rgba(255, 217, 138, 0.55)');
    }
  }

  function drawHotspots(state) {
    for (const key of Object.keys(HOTSPOTS)) {
      const h = HOTSPOTS[key];
      const active = state.hovered === h.id;
      const done =
        (h.id === 'cup' && state.hasCup) ||
        (h.id === 'kopi' && state.hasKopi) ||
        (h.id === 'sugar' && state.hasSugar) ||
        (h.id === 'kettle' && state.kettleBoiled);
      if (done && h.id !== 'kettle') continue;
      const pulse = 0.45 + 0.35 * Math.sin(state.time * 3 + h.x);
      ctx.strokeStyle = active ? '#ffffff' : `rgba(255, 217, 138, ${pulse})`;
      ctx.lineWidth = active ? 4 : 3;
      ctx.setLineDash([10, 8]);
      roundRect(h.x, h.y, h.w, h.h, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      if (active) {
        ctx.fillStyle = 'rgba(43, 29, 22, 0.85)';
        const label = h.label;
        ctx.font = '700 15px "Trebuchet MS", sans-serif';
        const w = ctx.measureText(label).width + 20;
        roundRect(h.x + h.w / 2 - w / 2, h.y - 30, w, 24, 8);
        ctx.fill();
        text(label, h.x + h.w / 2, h.y - 17, 15, '#ffd98a', 'center', 700);
      }
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(43, 29, 22, 0.75)';
    roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 2;
    roundRect(INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
    ctx.stroke();
    text('TAS', INVENTORY.x + 16, INVENTORY.y + 30, 15, '#ffd98a', 'left', 800);
    // Slot cangkir.
    ctx.fillStyle = state.hasCup ? 'rgba(255, 243, 221, 0.18)' : 'rgba(255, 243, 221, 0.06)';
    roundRect(INVENTORY.x + 62, INVENTORY.y + 8, 110, 44, 8);
    ctx.fill();
    if (state.hasCup) {
      drawCup(INVENTORY.x + 76, INVENTORY.y + 18, '#d94f4f', 0.9);
      text('Cangkir', INVENTORY.x + 114, INVENTORY.y + 30, 14, PALETTE.cream, 'left', 600);
    } else {
      text('—', INVENTORY.x + 117, INVENTORY.y + 30, 18, 'rgba(255,243,221,0.4)', 'center', 600);
    }
    // Slot kopi bubuk.
    ctx.fillStyle = state.hasKopi ? 'rgba(255, 243, 221, 0.18)' : 'rgba(255, 243, 221, 0.06)';
    roundRect(INVENTORY.x + 180, INVENTORY.y + 8, 112, 44, 8);
    ctx.fill();
    if (state.hasKopi) {
      ctx.fillStyle = '#3a2412';
      roundRect(INVENTORY.x + 192, INVENTORY.y + 18, 26, 24, 5);
      ctx.fill();
      text('Kopi', INVENTORY.x + 226, INVENTORY.y + 30, 14, PALETTE.cream, 'left', 600);
    } else {
      text('—', INVENTORY.x + 236, INVENTORY.y + 30, 18, 'rgba(255,243,221,0.4)', 'center', 600);
    }
    // Slot gula aren.
    ctx.fillStyle = state.hasSugar ? 'rgba(255, 243, 221, 0.18)' : 'rgba(255, 243, 221, 0.06)';
    roundRect(INVENTORY.x + 300, INVENTORY.y + 8, 116, 44, 8);
    ctx.fill();
    if (state.hasSugar) {
      ctx.fillStyle = '#8a5a2b';
      roundRect(INVENTORY.x + 312, INVENTORY.y + 18, 26, 24, 5);
      ctx.fill();
      text('Gula aren', INVENTORY.x + 346, INVENTORY.y + 30, 14, PALETTE.cream, 'left', 600);
    } else {
      text('—', INVENTORY.x + 358, INVENTORY.y + 30, 18, 'rgba(255,243,221,0.4)', 'center', 600);
    }
  }

  function drawDialog(state) {
    ctx.fillStyle = PALETTE.dialogBg;
    roundRect(DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.dialogLine;
    ctx.lineWidth = 2;
    roundRect(DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 12);
    ctx.stroke();
    text(state.dialogSpeaker, DIALOG.x + 18, DIALOG.y + 18, 14, '#ffd98a', 'left', 800);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '400 17px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    wrapText(state.dialog, DIALOG.x + 18, DIALOG.y + 46, DIALOG.w - 36, 22);
    // Tombol hint.
    ctx.fillStyle = 'rgba(43, 29, 22, 0.85)';
    roundRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 2;
    roundRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12);
    ctx.stroke();
    text('?', HINT_BUTTON.x + 24, HINT_BUTTON.y + 26, 26, '#ffd98a', 'center', 800);
  }

  function wrapText(str, x, y, maxWidth, lineHeight) {
    const words = str.split(' ');
    let line = '';
    let lineY = y - lineHeight / 2;
    let lines = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, lineY);
        line = word;
        lineY += lineHeight;
        lines += 1;
        if (lines >= 1) break; // dialog cukup dua baris
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, lineY);
  }

  function drawTitle(state) {
    drawSky(state);
    drawField(state);
    ctx.fillStyle = 'rgba(30, 16, 40, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text('WARUNG SENJA', 640, 220, 84, '#ffd98a', 'center', 800);
    text('— Pesanan Terakhir —', 640, 300, 34, PALETTE.cream, 'center', 600);
    text('Point & click: racik kopi tubruk untuk Pak Darma sebelum warung tutup.', 640, 360, 22, '#fff3dd', 'center', 400);
    text('5 langkah: cangkir  •  kopi bubuk  •  gula aren  •  ketel mendidih  •  sajikan', 640, 392, 18, '#ffd98a', 'center', 600);
    const pulse = 0.7 + 0.3 * Math.sin(state.time * 2.4);
    ctx.fillStyle = `rgba(217, 79, 79, ${pulse})`;
    roundRect(490, 410, 300, 64, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3;
    roundRect(490, 410, 300, 64, 14);
    ctx.stroke();
    text('MULAI  ▶', 640, 443, 26, '#fff3dd', 'center', 800);
    text('Klik / tekan Spasi untuk mulai  •  H untuk petunjuk  •  M untuk bisu', 640, 520, 17, 'rgba(255,243,221,0.8)', 'center', 400);
    text('Sebuah game orisinal — seni & suara digambar dan disintesis di dalam game.', 640, 556, 15, 'rgba(255,243,221,0.6)', 'center', 400);
  }

  function drawWin(state) {
    drawSky(state);
    drawField(state);
    drawWarung(state);
    drawShelf(state);
    drawStove(state);
    drawBuLastri(state);
    drawRadio(state);
    // Pak Darma bangun: duduk tegak, mata terbuka, senyum, menyeruput kopi mengepul.
    const x = 1010;
    ctx.fillStyle = PALETTE.wood;
    ellipse(x, 520, 130, 26);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x - 12, 520, 24, 100);
    ctx.fillStyle = PALETTE.woodDark;
    ellipse(x, 622, 60, 10);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(x + 96, 480, 14, 140);
    ctx.fillRect(x + 96, 480, 60, 12);
    // Badan tegak + kepala tersenyum.
    ctx.fillStyle = '#4a6a8a';
    ctx.beginPath();
    ctx.moveTo(x - 62, 520);
    ctx.quadraticCurveTo(x - 70, 436, x - 36, 414);
    ctx.lineTo(x + 14, 414);
    ctx.quadraticCurveTo(x + 28, 460, x + 16, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.skin;
    ellipse(x - 10, 392, 25, 28);
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath();
    ctx.moveTo(x - 38, 384);
    ctx.quadraticCurveTo(x - 10, 356, x + 18, 382);
    ctx.quadraticCurveTo(x - 10, 396, x - 38, 384);
    ctx.closePath();
    ctx.fill(); // topi caping terangkat
    ctx.fillStyle = PALETTE.ink;
    ellipse(x - 19, 388, 3, 4);
    ellipse(x - 1, 388, 3, 4);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x - 10, 398, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(217, 79, 79, 0.5)';
    ellipse(x - 26, 400, 5, 3);
    ellipse(x + 6, 400, 5, 3);
    // Tangan mengangkat cangkir kopi mengepul ke mulut.
    const lift = Math.sin(state.time * 1.4) * 3;
    ctx.strokeStyle = '#4a6a8a';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 30, 450);
    ctx.quadraticCurveTo(x - 52, 440, x - 48, 424 + lift);
    ctx.stroke();
    drawCup(x - 62, 404 + lift, '#d94f4f', 1);
    ctx.strokeStyle = PALETTE.steam;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 48, 400 + lift);
    ctx.quadraticCurveTo(x - 52, 388 + lift, x - 46, 378 + lift);
    ctx.moveTo(x - 38, 400 + lift);
    ctx.quadraticCurveTo(x - 34, 388 + lift, x - 40, 378 + lift);
    ctx.stroke();
    text('Pak Darma', x, 560, 16, PALETTE.cream, 'center', 700);
    // Kunang-kunang berpesta di sekeliling adegan menang.
    for (const f of state.fireflies) {
      const glow = 0.5 + 0.5 * Math.abs(Math.sin(state.time * f.speed * 1.6 + f.phase));
      ctx.fillStyle = `rgba(255, 230, 140, ${glow})`;
      ellipse(f.x, f.y - 60, 3.5, 3.5);
    }
    // Spanduk kemenangan di bawah.
    ctx.fillStyle = 'rgba(43, 29, 22, 0.95)';
    roundRect(240, 596, 800, 108, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.kebayaTrim;
    ctx.lineWidth = 3;
    roundRect(240, 596, 800, 108, 16);
    ctx.stroke();
    text('Pesanan terakhir tersaji.', 640, 628, 30, '#ffd98a', 'center', 800);
    text('Warung Senja tutup dengan senyum.', 640, 662, 20, PALETTE.cream, 'center', 600);
    const secs = Math.max(1, Math.round(state.winTime || 0));
    text(`Kopi tubruk selesai dalam ${secs} detik  •  5 langkah  •  Klik / tekan Spasi untuk main lagi`, 640, 690, 15, 'rgba(255,243,221,0.75)', 'center', 400);
  }

  function drawPlay(state) {
    drawSky(state);
    drawField(state);
    drawWarung(state);
    drawShelf(state);
    drawStove(state);
    drawBuLastri(state);
    drawDarma(state);
    drawOyen(state);
    drawRadio(state);
    drawRecipe(state);
    drawHotspots(state);
    drawInventory(state);
    drawDialog(state);
  }

  function draw(state, screen) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_WIN) drawWin(state);
    else drawPlay(state);
  }

  return { draw };
}
