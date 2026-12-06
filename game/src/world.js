// Dunia Warung Senja: keadaan cerita, inventory, dialog, dan aturan puzzle.
// Bu Lastri ingat apa yang sudah pemain lakukan: dialog dan hint berubah mengikuti langkah.
// Puzzle: cangkir -> gula aren -> ketel mendidih -> sajikan ke Pak Darma.
import { BOIL_SECONDS, STEPS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

export const EVENT_NONE = 0;
export const EVENT_STEP = 1;
export const EVENT_WIN = 2;

const DIALOGS = {
  intro: 'Bu Lastri: “Pak Darma ketiduran lagi, Nak. Racikkan kopi tubruknya, ya — cangkir dulu dari rak.”',
  cup: 'Bu Lastri: “Nah, cangkirnya sudah di tangan. Sekarang gula aren dari toples di sebelah rak.”',
  sugar: 'Bu Lastri: “Manisnya pas. Sekarang nyalakan ketel di kompor, tunggu sampai mendidih.”',
  kettleOn: 'Bu Lastri: “Ssst… dengar desisnya. Tunggu sampai ketel mendidih.”',
  boiled: 'Bu Lastri: “Mendidih! Kopi tubruknya siap diseduh. Sajikan ke Pak Darma, Nak.”',
  served: 'Pak Darma: “Hmm… kopi tubruk Bu Lastri memang juara. Terima kasih, Nak.”',
  darmaEarly: 'Pak Darma masih tertidur pulas. Kopinya belum jadi — selesaikan dulu racikannya.',
  darmaNoCup: 'Pak Darma masih tertidur. Ambil cangkir dari rak dulu, Nak.',
  darmaNoSugar: 'Pak Darma masih tertidur. Gula arennya jangan lupa.',
  darmaNoBoil: 'Pak Darma masih tertidur. Ketelnya belum mendidih.',
  kettleAgain: 'Ketelnya sudah mendidih — kopinya tinggal disajikan.',
  cupAgain: 'Cangkirnya sudah ada di tanganmu.',
  sugarAgain: 'Gula arennya sudah ada di tanganmu.',
  oyen: 'Oyen: “Meong~” (Oyen mengibaskan ekor, lalu kembali tidur di kursi.)',
  oyenBoiled: 'Oyen: “Meong!” (Oyen ikut mencium aroma kopi yang mendidih.)',
};

const HINTS = {
  cup: 'Petunjuk: klik rak cangkir di kiri atas — ambil satu cangkir.',
  sugar: 'Petunjuk: klik toples gula aren di sebelah rak cangkir.',
  kettle: 'Petunjuk: klik ketel di kompor untuk menyalakannya.',
  boil: 'Petunjuk: tunggu ketel mendidih — lihat uapnya makin tebal.',
  serve: 'Petunjuk: klik Pak Darma yang tertidur untuk menyajikan kopi.',
};

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    stepIndex: 0, // langkah berikutnya di STEPS
    hasCup: false,
    hasSugar: false,
    kettleOn: false,
    kettleBoiled: false,
    kettleTimer: 0,
    served: false,
    dialog: DIALOGS.intro,
    dialogSpeaker: 'Bu Lastri',
    hovered: null,
    selected: null, // item inventory yang sedang dipilih (cup/sugar) — untuk dipakai ke target
    meowAt: -10,
    steam: [],
    fireflies: [],
  };

  // Uap dan kunang-kunang lahir dari seed: sama untuk seed yang sama.
  for (let i = 0; i < 26; i += 1) {
    state.steam.push({ x: 620 + random() * 50, y: 250, r: 4 + random() * 9, speed: 14 + random() * 22, phase: random() * 6.28 });
  }
  for (let i = 0; i < 18; i += 1) {
    state.fireflies.push({ x: 60 + random() * 1160, y: 380 + random() * 220, phase: random() * 6.28, speed: 0.5 + random() * 0.9 });
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.stepIndex = 0;
    state.hasCup = false;
    state.hasSugar = false;
    state.kettleOn = false;
    state.kettleBoiled = false;
    state.kettleTimer = 0;
    state.served = false;
    state.dialog = DIALOGS.intro;
    state.dialogSpeaker = 'Bu Lastri';
    state.hovered = null;
    state.selected = null;
    state.meowAt = -10;
  }

  function say(key, speaker) {
    state.dialog = DIALOGS[key];
    state.dialogSpeaker = speaker ?? 'Bu Lastri';
  }

  function nextHint() {
    if (!state.hasCup) return HINTS.cup;
    if (!state.hasSugar) return HINTS.sugar;
    if (!state.kettleBoiled) return state.kettleOn ? HINTS.boil : HINTS.kettle;
    return HINTS.serve;
  }

  /** Maju satu langkah cerita; mengembalikan EVENT_STEP atau EVENT_WIN. */
  function advance() {
    state.stepIndex = Math.min(state.stepIndex + 1, STEPS.length);
    return state.stepIndex >= STEPS.length ? EVENT_WIN : EVENT_STEP;
  }

  /**
   * Klik hotspot `id`. `audio` boleh null (mode screenshot).
   * Mengembalikan EVENT_* dan, lewat state, dialog/inventory yang berubah.
   */
  function clickHotspot(id, audio) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    if (id === 'oyen') {
      state.meowAt = state.time;
      say(state.kettleBoiled ? 'oyenBoiled' : 'oyen', 'Oyen');
      if (audio) audio.meow();
      return EVENT_NONE;
    }
    if (id === 'cup') {
      if (state.hasCup) { say('cupAgain'); return EVENT_NONE; }
      state.hasCup = true;
      say('cup');
      if (audio) audio.clink();
      return advance();
    }
    if (id === 'sugar') {
      if (state.hasSugar) { say('sugarAgain'); return EVENT_NONE; }
      state.hasSugar = true;
      say('sugar');
      if (audio) audio.motif();
      return advance();
    }
    if (id === 'kettle') {
      if (state.kettleBoiled) { say('kettleAgain'); return EVENT_NONE; }
      if (!state.kettleOn) {
        state.kettleOn = true;
        state.kettleTimer = 0;
        say('kettleOn');
        if (audio) audio.startHiss(BOIL_SECONDS);
        return EVENT_NONE;
      }
      // Ketel sudah menyala tapi belum mendidih: ingatkan pemain untuk menunggu.
      say('kettleOn');
      return EVENT_NONE;
    }
    if (id === 'darma') {
      if (!state.hasCup) { say('darmaNoCup'); return EVENT_NONE; }
      if (!state.hasSugar) { say('darmaNoSugar'); return EVENT_NONE; }
      if (!state.kettleBoiled) { say('darmaNoBoil'); return EVENT_NONE; }
      state.served = true;
      state.screen = SCREEN_WIN;
      say('served', 'Pak Darma');
      if (audio) audio.winChime();
      advance();
      return EVENT_WIN;
    }
    return EVENT_NONE;
  }

  /** Tombol hint (?): dialog berubah jadi petunjuk langkah berikutnya. */
  function askHint() {
    if (state.screen !== SCREEN_PLAY) return;
    state.dialog = nextHint();
    state.dialogSpeaker = 'Petunjuk';
  }

  /** Langkah waktu: uap naik, api berkedip, ketel mendidih setelah BOIL_SECONDS. */
  function step(dt) {
    state.time += dt;
    if (state.kettleOn && !state.kettleBoiled) {
      state.kettleTimer += dt;
      if (state.kettleTimer >= BOIL_SECONDS) {
        state.kettleBoiled = true;
        say('boiled');
      }
    }
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    state.dialog = DIALOGS.intro;
  }

  return {
    state,
    reset,
    startGame,
    clickHotspot,
    askHint,
    step,
    nextHint,
    dialogs: DIALOGS,
  };
}
