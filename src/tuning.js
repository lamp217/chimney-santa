// Every number lives here. Each owner edits only their own sub-object. Levels own the block named after their id.
export const TUNING = {
  canvas: { w: 960, h: 540 },

  // Eng A: run flow and scoring
  run: {
    strikes: 3,             // WhatsApp messages until caught
    landingSeconds: 3.4, travelSeconds: 2.4, resultSeconds: 1.7,
    pointsBase: 100, pointsPerSecond: 10, cleanBonus: 500,
    tickFrom: 3,            // audio tick on the last N seconds
    whatsappShowSeconds: 4, // the group chat unfolds this long after a message, then collapses to its header
  },

  // Level blocks. Geometry is in logical 960x540 pixels.
  chawl: {
    seconds: 10, pivot: { x: 560, y: 120 }, rope0: 40, lowerSpeed: 95, raiseSpeed: 140,
    swingAmp: 0.42, swingHz: 0.6, swingGrow: 1.4, swingDamp: 2.6, holdToWin: 0.5, giftR: 17, floorY: 412,
    window: { x: 505, y: 294, w: 110, h: 74 },   // the kid's window: win zone, directly under the pivot
    aunty: { x: 640, y: 294, w: 100, h: 74 },    // wrong window, same floor: swing right too low and she sees you
    lungi: { x: 430, y: 170, w: 70, h: 80 },     // hanging laundry up-left: tangle hazard while the rope is short
  },
  delhi: {
    seconds: 12, startX: 70, liftX: 870, groundY: 440, walkSpeed: 140,
    sleepMin: 1.6, sleepMax: 3.0, stirTime: 0.7, lookTime: 1.1, grace: 0.12,
    booth: { x: 430, y: 440, w: 95, h: 115 },
  },
  goa: {
    seconds: 10, hand: { x: 140, y: 400 }, maxPull: 130, power: 7.5, gravity: 980, giftR: 16,
    groundY: 462, gate: { x: 426, w: 12, top: 310 }, porch: { x: 680, w: 150 }, dog: { x: 560, r: 55, wander: 30 },
    resetDelay: 0.6,
  },
  kerala: {
    seconds: 12, startX: 90, ghatX: 850, laneTop: 120, laneBottom: 470, boatR: 18,
    boatSpeed: 90, paddle: 170, drift: 70, driftHz: 0.35,
    clumps: 7, clumpR: [26, 40], maxHits: 3, pushBack: 40,
  },

  // Product
  audio: { master: 0.5 },

  // Designer
  look: {
    night: ['#0b1036', '#2a1a4a'],
    dusk: ['#2b1c5c', '#e86b3a'],
    dawn: ['#1b2a5c', '#f0a35a'],
    red: '#e03a2f', cream: '#fff3dc', green: '#2e8b57', gold: '#ffd35a', ink: '#1a1222',
  },
};
