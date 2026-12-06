// RNG deterministik (mulberry32) supaya ?seed=N selalu memberi adegan yang sama:
// posisi uap, kunang-kunang, dan goyangan lampu tidak berubah antar run dengan seed sama.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ambil bilangan bulat acak dalam [min, max) dari generator `next`. */
export function randomInt(next, min, max) {
  return min + Math.floor(next() * (max - min));
}
