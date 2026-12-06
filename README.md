[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/galih90/warung-senja-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/galih90/warung-senja-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
# Warung Senja — Pesanan Terakhir

Entry for the make.fun bounty `best-point-and-click-game-20261206-2000`
(https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Game point-and-click orisinal satu adegan: sebuah warung kopi kecil di tepi sawah
saat senja. Pak Darma, pelanggan tetap, tertidur sebelum kopinya selesai. Bantu
Bu Lastri meracik **kopi tubruk sempurna** sebelum warung tutup.

## Cara main

1. Klik **rak cangkir** untuk mengambil cangkir.
2. Klik **toples gula aren** untuk mengambil gula aren.
3. Klik **ketel di kompor** untuk menyalakannya, tunggu sampai mendidih.
4. Klik **Pak Darma** untuk menyajikan kopi dan membangunkannya.

- Arahkan kursor ke objek: hotspot yang bisa dipakai menyala dan menampilkan nama.
- Tombol **?** (atau tekan `H`) memberi petunjuk langkah berikutnya.
- Klik **Oyen** si kucing oranye untuk mendengar meongnya.
- `Spasi` / `Enter` untuk mulai dan main lagi, `M` untuk bisu.

## Teknologi

- Semua art digambar dengan canvas 2D di dalam game (langit senja, sawah, warung
  kayu, Bu Lastri, Pak Darma, Oyen) — tanpa gambar eksternal.
- Semua suara disintesis WebAudio (gamelan pentatonik lembut, denting cangkir,
  desis ketel, meong) — tanpa file audio eksternal.
- Game statis di `game/`, tanpa build step, tanpa network request: buka
  `game/index.html` di desktop Chrome dan mainkan offline.
- `?shot=start|play|end&seed=1` merender adegan deterministik untuk screenshot.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

## Kredit

Game orisinal oleh galih90, dibuat untuk bounty make.fun
"Make the best point and click game" (best-point-and-click-game-20261206-2000).
Lisensi MIT — lihat `LICENSE`.
