// Adegan screenshot di balik ?shot=start|play|boil|end&seed=1.
// Setiap adegan dimainkan maju dari dunia baru mengikuti aturan sungguhan, jadi frame-nya
// adalah seperti apa game itu terlihat — dan seed yang sama selalu memberi frame yang sama.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function brewUntilBoiled(world, audio) {
  world.startGame();
  world.clickHotspot('cup', audio);
  world.clickHotspot('kopi', audio);
  world.clickHotspot('sugar', audio);
  world.clickHotspot('kettle', audio);
  for (let i = 0; i < 300; i += 1) world.step(1 / 60);
}

export function stageShot(name, world, audio) {
  world.reset();
  if (name === 'end') {
    // Mainkan sampai menang: cangkir, kopi, gula, nyalakan ketel, tunggu mendidih, sajikan.
    brewUntilBoiled(world, audio);
    world.clickHotspot('darma', audio);
    return { screen: SCREEN_WIN };
  }
  if (name === 'boil') {
    // Momen ketel di atas api, separuh jalan menuju mendidih: api menyala di bawah
    // ketel, uap mulai menebal, dialog Bu Lastri menyuruh menunggu.
    world.startGame();
    world.clickHotspot('cup', audio);
    world.clickHotspot('kopi', audio);
    world.clickHotspot('sugar', audio);
    world.clickHotspot('kettle', audio);
    for (let i = 0; i < 120; i += 1) world.step(1 / 60);
    world.state.hovered = 'kettle';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'play') {
    // Adegan utama: cangkir + kopi + gula aren sudah di inventory, ketel mendidih,
    // dialog Bu Lastri terbuka — lengkap dengan hotspot, dialog, dan inventory 3 objek.
    brewUntilBoiled(world, audio);
    world.state.hovered = 'kettle';
    return { screen: SCREEN_PLAY };
  }
  // start: layar judul, dengan sedikit waktu berjalan supaya lampu dan langit hidup.
  for (let i = 0; i < 180; i += 1) world.step(1 / 60);
  return { screen: SCREEN_TITLE };
}
