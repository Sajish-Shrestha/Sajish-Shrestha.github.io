// Numbers worth playing with: change these to retune Bug Bash.
export const ROUND = 45; // seconds
export const EVERY = [0.85, 0.36]; // seconds between bugs, at the start and at full speed
export const STAY = [1.5, 0.8]; // how long a bug stays up, at the start and at full speed
export const BOSS_AT = 18,
  BOSS_AGAIN = 24; // seconds
export const KINDS = {
  bug: { hits: 1, points: 10 },
  tank: { hits: 2, points: 30 }, // wears a helmet
  gold: { hits: 1, points: 50, time: 3 },
  gift: { hits: 1, points: 0, time: -5 }, // a feature: do not smash
  boss: { hits: 8, points: 200, time: 5 },
};
export const RANKS = [
  [0, 'Intern'],
  [500, 'Junior basher'],
  [1500, 'Senior basher'],
  [4000, 'Lead exterminator'],
  [9000, 'Professional Bug Summoner'],
];
export const BROTH = 0.34; // height of the soup, where bugs come up
// Colours of the 3D scene
export const C = {
  ink: 0x1f0d2e,
  pink: 0xff4fa3,
  pale: 0xffa3d1,
  grape: 0x6d35e0,
  deep: 0x4a1fb0,
  aqua: 0x3fdccb,
  lime: 0xaef02c,
  hot: 0xff6a2b,
  sun: 0xffd91f,
  white: 0xffffff,
  tongue: 0xff5470,
  red: 0xf2452f,
  teal: 0x1f9c94,
  navy: 0x2f3b86,
  cream: 0xfff0d2,
  wood: 0xc97b43,
  bark: 0x8a4a2b,
  broth: 0xf2a33c,
  noodle: 0xffdf86,
  leaf: 0x57b947,
  steel: 0xb9c3da,
};
