// Seeded deterministic random: mulberry32. The same seed always gives the
// same sequence, so dust motes and the cat's ear twitches are identical on
// every run and every screenshot.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A fixed table of dust-mote positions, drawn from seed 1 at load time.
export const MOTES = (() => {
  const rnd = mulberry32(1);
  const motes = [];
  for (let i = 0; i < 26; i += 1) {
    motes.push({
      x: 40 + rnd() * 1200,
      y: 40 + rnd() * 480,
      r: 1 + rnd() * 2.2,
      phase: rnd() * Math.PI * 2,
      speed: 0.2 + rnd() * 0.5,
    });
  }
  return motes;
})();
