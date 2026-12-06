// Adegan screenshot di balik ?shot=start|play|end&seed=1.
// Setiap adegan dimainkan maju dari dunia baru mengikuti aturan sungguhan, jadi frame-nya
// adalah seperti apa game itu terlihat — dan seed yang sama selalu memberi frame yang sama.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

export function stageShot(name, world, audio) {
  world.reset();
  if (name === 'end') {
    // Mainkan sampai menang: cangkir, gula, nyalakan ketel, tunggu mendidih, sajikan.
    world.startGame();
    world.clickHotspot('cup', audio);
    world.clickHotspot('sugar', audio);
    world.clickHotspot('kettle', audio);
    for (let i = 0; i < 300; i += 1) world.step(1 / 60);
    world.clickHotspot('darma', audio);
    return { screen: SCREEN_WIN };
  }
  if (name === 'play') {
    // Adegan utama: cangkir + gula aren sudah di inventory, ketel mendidih,
    // dialog Bu Lastri terbuka — lengkap dengan 3 hotspot, dialog, dan inventory 2 objek.
    world.startGame();
    world.clickHotspot('cup', audio);
    world.clickHotspot('sugar', audio);
    world.clickHotspot('kettle', audio);
    for (let i = 0; i < 300; i += 1) world.step(1 / 60);
    world.state.hovered = 'kettle';
    return { screen: SCREEN_PLAY };
  }
  // start: layar judul, dengan sedikit waktu berjalan supaya lampu dan langit hidup.
  for (let i = 0; i < 180; i += 1) world.step(1 / 60);
  return { screen: SCREEN_TITLE };
}
