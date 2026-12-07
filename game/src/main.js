// Boot dan satu loop Warung Senja: input dibaca tiap frame, dunia maju dengan langkah
// tetap 1/60 detik, renderer melukis apa yang ada. Tiga layar: judul, main, menang.
//
// ?seed=N menetapkan seed adegan. ?shot=start|play|end (dengan &seed=N) menata adegan itu
// alih-alih menjalankan loop, melukisnya dua kali lalu menandai window.__shotReady
// untuk screenshot.
import { createRandom } from './random.js';
import { createWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_HINT, ACTION_MUTE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function runShot(name) {
  const scene = stageShot(name, world, null);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.startGame();
    screen = SCREEN_PLAY;
    announce('Bermain. Racik kopi tubruk untuk Pak Darma.');
  }

  function handleClick() {
    const point = input.takeAnyClick();
    if (!point) return;
    audio.unlock();
    // Di layar judul/menang, klik di mana saja memulai game (tombol MULAI bukan hotspot).
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN) {
      startGame();
      return;
    }
    const id = input.idAt(point);
    if (!id) return;
    if (id === 'hint') {
      world.askHint();
      announce(world.state.dialog);
      return;
    }
    const events = world.clickHotspot(id, audio);
    if (world.state.screen === SCREEN_WIN) {
      screen = SCREEN_WIN;
      announce('Menang. Pesanan terakhir tersaji.');
    } else {
      announce(world.state.dialog);
    }
    void events;
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      audio.setMuted(!audio.muted);
      announce(audio.muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (actions & ACTION_HINT && screen === SCREEN_PLAY) {
      world.askHint();
      announce(world.state.dialog);
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN)) startGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick();
    world.state.hovered = input.hovered;
    const wasBoiled = world.state.kettleBoiled;
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    // Ketel baru saja mendidih: siulan ketel sekali.
    if (!wasBoiled && world.state.kettleBoiled) audio.whistle();
    renderer.draw(world.state, screen);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) accumulator = 0;
  });

  announce('Warung Senja, Pesanan Terakhir. Klik atau tekan Spasi untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
