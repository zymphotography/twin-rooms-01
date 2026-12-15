// scenes.js — the four twin rooms and every difference hidden in them.
// Each painter draws one picture; the right-hand twin is drawn with the
// scene's difference ids switched on, so a difference is a real change
// in the drawing (a colour, a missing key, a moved clock hand), never
// a marker painted over an identical picture. Coordinates are 0..1
// across one panel, so hit-testing and painting always agree.

export const SCENES = [
  {
    id: 'workshop', name: "The Clockmaker's Workshop", time: 180,
    blurb: 'Eight things moved while the clocks were wound.',
    diffs: [
      { id: 'clock',  x: .205, y: .255, r: .075, label: 'the wall clock tells a different hour' },
      { id: 'moon',   x: .815, y: .235, r: .070, label: 'the moon has slipped out of the window' },
      { id: 'lamp',   x: .500, y: .175, r: .065, label: 'the hanging lamp has gone out' },
      { id: 'gear',   x: .385, y: .420, r: .070, label: 'one wall gear turned verdigris' },
      { id: 'cat',    x: .845, y: .545, r: .075, label: 'the shelf cat lost its red scarf' },
      { id: 'mug',    x: .300, y: .735, r: .060, label: 'the desk mug changed colour' },
      { id: 'book',   x: .625, y: .720, r: .065, label: 'a red book left the stack' },
      { id: 'flower', x: .115, y: .615, r: .065, label: 'the plant bloomed a different colour' },
    ],
  },
  {
    id: 'greenhouse', name: 'The Greenhouse After Rain', time: 200,
    blurb: 'Nine small betrayals among the wet leaves.',
    diffs: [
      { id: 'butterfly', x: .270, y: .300, r: .060, label: 'the butterfly changed its wings' },
      { id: 'lantern',   x: .500, y: .190, r: .060, label: 'the hanging lantern went dark' },
      { id: 'bird',      x: .760, y: .320, r: .065, label: 'the bird on the branch flew off' },
      { id: 'can',       x: .180, y: .740, r: .065, label: 'the watering can was repainted' },
      { id: 'bloom',     x: .390, y: .640, r: .060, label: 'the tall flower lost its bloom' },
      { id: 'mushroom',  x: .640, y: .790, r: .060, label: 'a third mushroom pushed up' },
      { id: 'sign',      x: .830, y: .660, r: .060, label: 'the plant label turned over' },
      { id: 'frog',      x: .520, y: .820, r: .060, label: 'the fountain frog is wearing a crown' },
      { id: 'cloud',     x: .120, y: .180, r: .065, label: 'a cloud crossed the glass roof' },
    ],
  },
  {
    id: 'train', name: 'The Night Train, Carriage 4', time: 220,
    blurb: 'Nine changes between one station and the next.',
    diffs: [
      { id: 'signal',   x: .300, y: .400, r: .060, label: 'the lineside signal turned green' },
      { id: 'snowcap',  x: .150, y: .300, r: .070, label: 'the mountain lost its snow' },
      { id: 'moon2',    x: .430, y: .200, r: .060, label: 'the moon is fuller than before' },
      { id: 'hat',      x: .720, y: .430, r: .065, label: "the passenger's hat changed colour" },
      { id: 'sticker',  x: .760, y: .185, r: .060, label: 'a sticker appeared on the suitcase' },
      { id: 'steam',    x: .580, y: .680, r: .060, label: 'the tea stopped steaming' },
      { id: 'book2',    x: .660, y: .730, r: .060, label: 'the book cover turned blue' },
      { id: 'shade',    x: .905, y: .360, r: .060, label: 'the wall lamp shade is striped now' },
      { id: 'cat2',     x: .860, y: .840, r: .065, label: 'the cat under the seat woke up' },
    ],
  },
  {
    id: 'observatory', name: "The Astronomer's Observatory", time: 240,
    blurb: 'Ten differences, and the stars are not helping.',
    diffs: [
      { id: 'planet',  x: .300, y: .220, r: .065, label: 'the ringed planet lost its ring' },
      { id: 'star',    x: .620, y: .160, r: .055, label: 'a new star joined the constellation' },
      { id: 'scope',   x: .470, y: .470, r: .075, label: 'the telescope ring turned red' },
      { id: 'owl',     x: .855, y: .330, r: .065, label: 'the owl opened its eyes' },
      { id: 'chart',   x: .180, y: .620, r: .065, label: 'the star chart gained a red pin' },
      { id: 'orrery',  x: .700, y: .680, r: .070, label: 'an orrery planet changed colour' },
      { id: 'candle',  x: .360, y: .760, r: .055, label: 'the candle burned down' },
      { id: 'globe',   x: .115, y: .400, r: .065, label: 'the globe shows another continent' },
      { id: 'books',   x: .845, y: .720, r: .065, label: 'the book stack grew by one' },
      { id: 'comet',   x: .800, y: .140, r: .060, label: 'a comet crossed the dome slit' },
    ],
  },
];

// ---- tiny painting helpers (u,v are panel fractions) -----------------
function kit(ctx, w, h) {
  return {
    ctx, w, h,
    rect(u, v, uw, vh, c, r = 0) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.roundRect(u * w, v * h, uw * w, vh * h, r); ctx.fill();
    },
    circ(u, v, rad, c) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.arc(u * w, v * h, rad * w, 0, Math.PI * 2); ctx.fill();
    },
    ell(u, v, ru, rv, c, rot = 0) {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.ellipse(u * w, v * h, ru * w, rv * h, rot, 0, Math.PI * 2); ctx.fill();
    },
    line(u1, v1, u2, v2, c, lw = 3) {
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u1 * w, v1 * h); ctx.lineTo(u2 * w, v2 * h); ctx.stroke();
    },
    poly(pts, c) {
      ctx.fillStyle = c; ctx.beginPath();
      pts.forEach(([u, v], i) => i ? ctx.lineTo(u * w, v * h) : ctx.moveTo(u * w, v * h));
      ctx.closePath(); ctx.fill();
    },
    text(s, u, v, size, c, align = 'center', font = 'Georgia, serif') {
      ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = 'middle';
      ctx.font = `${size}px ${font}`; ctx.fillText(s, u * w, v * h);
    },
  };
}

function gear(k, u, v, rad, c, teeth = 9) {
  const { ctx, w, h } = k;
  ctx.fillStyle = c;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save(); ctx.translate(u * w, v * h); ctx.rotate(a);
    ctx.fillRect(rad * w * .78, -rad * w * .16, rad * w * .34, rad * w * .32);
    ctx.restore();
  }
  k.circ(u, v, rad * .82, c);
  k.circ(u, v, rad * .34, '#2a1e2e');
  k.circ(u, v, rad * .15, c);
}

function cat(k, u, v, s, body, scarf, awake) {
  k.ell(u, v, .045 * s, .038 * s, body);                       // curled body
  k.circ(u + .038 * s, v - .028 * s, .026 * s, body);          // head
  k.poly([[u + .02 * s, v - .05 * s], [u + .03 * s, v - .082 * s], [u + .042 * s, v - .052 * s]], body);
  k.poly([[u + .045 * s, v - .052 * s], [u + .058 * s, v - .08 * s], [u + .062 * s, v - .045 * s]], body);
  if (scarf) k.ell(u + .036 * s, v - .008 * s, .03 * s, .012 * s, '#c0392b');
  if (awake) { k.circ(u + .032 * s, v - .03 * s, .005 * s, '#ffe9a8'); k.circ(u + .048 * s, v - .03 * s, .005 * s, '#ffe9a8'); }
  else { k.line(u + .026 * s, v - .03 * s, u + .038 * s, v - .03 * s, '#241a20', 2);
         k.line(u + .044 * s, v - .03 * s, u + .056 * s, v - .03 * s, '#241a20', 2); }
  k.line(u - .04 * s, v + .02 * s, u - .075 * s, v - .01 * s, body, 6 * s); // tail
}

// ---- room 1: the clockmaker's workshop --------------------------------
function paintWorkshop(k, has) {
  const g = k.ctx.createLinearGradient(0, 0, 0, k.h);
  g.addColorStop(0, '#4a2c3a'); g.addColorStop(.72, '#5d3644'); g.addColorStop(1, '#3a2430');
  k.ctx.fillStyle = g; k.ctx.fillRect(0, 0, k.w, k.h);
  for (let i = 0; i < 8; i++) k.rect(i / 8, 0, .004, .78, 'rgba(0,0,0,.18)'); // wall boards
  k.rect(0, .78, 1, .22, '#2e1c22');                                          // floor
  k.ell(.5, .93, .42, .07, '#6e2f3c'); k.ell(.5, .93, .34, .05, '#8a4152');  // rug

  // arched window with the moon
  k.rect(.715, .07, .20, .34, '#1d2440', 60); k.rect(.73, .085, .17, .31, '#27335c', 50);
  if (!has('moon')) { k.circ(.815, .20, .038, '#f4e3b2'); k.circ(.833, .188, .032, '#27335c'); }
  [[.76, .14], [.86, .30], [.78, .34], [.88, .12]].forEach(([u, v]) => k.circ(u, v, .006, '#ffe9a8'));
  k.line(.815, .07, .815, .41, '#171226', 5); k.line(.715, .24, .915, .24, '#171226', 5);
  k.rect(.70, .40, .23, .025, '#2a1a20');

  // big wall clock
  k.circ(.205, .255, .105, '#8a5a2b'); k.circ(.205, .255, .092, '#f2e4c4');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    k.line(.205 + Math.sin(a) * .078, .255 - Math.cos(a) * .078 * 1.16,
           .205 + Math.sin(a) * .088, .255 - Math.cos(a) * .088 * 1.16, '#5d3a1a', 3);
  }
  const hourA = (has('clock') ? 10.15 : 4.1) / 12 * Math.PI * 2;
  const minA = (has('clock') ? 2 : 11) / 60 * Math.PI * 2;
  k.line(.205, .255, .205 + Math.sin(hourA) * .05, .255 - Math.cos(hourA) * .058, '#33241a', 6);
  k.line(.205, .255, .205 + Math.sin(minA) * .075, .255 - Math.cos(minA) * .087, '#33241a', 4);
  k.circ(.205, .255, .011, '#8a5a2b');
  k.rect(.185, .36, .04, .16, '#6e4520'); k.circ(.205, .545, .026, '#c99b4a'); // pendulum

  // gears on the wall
  gear(k, .385, .42, .062, has('gear') ? '#3f8f7a' : '#c99b4a');
  gear(k, .475, .335, .042, '#a87c3a', 8);
  gear(k, .320, .520, .036, '#8a5a2b', 8);

  // hanging lamp
  k.line(.5, 0, .5, .115, '#1c1420', 4);
  k.poly([[.445, .185], [.555, .185], [.525, .115], [.475, .115]], '#7a2e35');
  if (has('lamp')) k.circ(.5, .195, .020, '#5a4a52');
  else { k.circ(.5, .195, .034, 'rgba(255,214,120,.35)'); k.circ(.5, .195, .020, '#ffd678'); }

  // shelf with jars and the cat
  k.rect(.68, .585, .30, .022, '#4a2c1c');
  [.71, .76, .805].forEach((u, i) => {
    k.rect(u, .50 - i * .012, .034, .085 + i * .012, ['#7fa3a1', '#b5814d', '#8a6fa8'][i], 5);
    k.rect(u + .004, .485 - i * .012, .026, .018, '#3a2a1c', 3);
  });
  cat(k, .845, .545, 1, '#d98e4a', !has('cat'), false);

  // pegboard of tools
  k.rect(.032, .08, .062, .20, '#54382a', 6);
  k.line(.05, .11, .05, .20, '#c9c9c9', 4); k.circ(.05, .105, .010, '#c9c9c9');
  k.line(.072, .11, .072, .22, '#c99b4a', 4); k.line(.088, .11, .08, .20, '#a8b6c4', 4);

  // desk, mug, books, plant
  k.rect(.06, .775, .88, .035, '#5d3a22'); k.rect(.09, .81, .035, .17, '#452a18'); k.rect(.88, .81, .035, .17, '#452a18');
  k.rect(.275, .705, .05, .07, has('mug') ? '#3f7f8f' : '#c0392b', 6);
  k.ctx.strokeStyle = has('mug') ? '#3f7f8f' : '#c0392b'; k.ctx.lineWidth = 6;
  k.ctx.beginPath(); k.ctx.arc(.335 * k.w, .74 * k.h, .018 * k.w, -1.2, 1.2); k.ctx.stroke();
  const stack = has('book') ? ['#37506e', '#7a5a2e'] : ['#37506e', '#7a5a2e', '#a83a3a'];
  stack.forEach((c, i) => k.rect(.575 + i * .006, .745 - i * .038, .105, .036, c, 3));
  k.poly([[.085, .775], [.145, .775], [.135, .685], [.095, .685]], '#a85f3a'); // pot
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * .42;
    k.line(.115, .69, .115 + Math.cos(a) * .055, .69 + Math.sin(a) * .10, '#4a7d4f', 5);
    k.ell(.115 + Math.cos(a) * .058, .69 + Math.sin(a) * .105, .016, .010, '#5d9a5f', a);
  }
  k.circ(.115, .615, .020, has('flower') ? '#e8e3f2' : '#e87aa1');
  k.circ(.115, .615, .008, '#f4c542');
  // scattered clock parts on the desk
  gear(k, .44, .745, .030, '#c99b4a', 8); gear(k, .50, .755, .022, '#a87c3a', 7);
  k.line(.70, .76, .78, .735, '#c9c9c9', 4);
}

// ---- room 2: the greenhouse after rain --------------------------------
function paintGreenhouse(k, has) {
  const g = k.ctx.createLinearGradient(0, 0, 0, k.h);
  g.addColorStop(0, '#bfe3d8'); g.addColorStop(.55, '#8fc7ae'); g.addColorStop(1, '#4f7d63');
  k.ctx.fillStyle = g; k.ctx.fillRect(0, 0, k.w, k.h);
  // glass roof panes
  k.ctx.strokeStyle = 'rgba(240,255,248,.75)'; k.ctx.lineWidth = 4;
  for (let i = 0; i <= 6; i++) { k.ctx.beginPath(); k.ctx.moveTo(i / 6 * k.w, 0); k.ctx.lineTo(i / 6 * k.w, k.h * .42); k.ctx.stroke(); }
  [.14, .28, .42].forEach(v => k.line(0, v, 1, v, 'rgba(240,255,248,.6)', 4));
  k.circ(.88, .12, .045, '#fff3b0'); // sun
  if (has('cloud')) { k.ell(.115, .17, .075, .035, '#ffffff'); k.ell(.16, .145, .05, .03, '#ffffff'); }
  // distant hedge
  k.rect(0, .42, 1, .16, '#5d9671');
  for (let i = 0; i < 14; i++) k.circ(.04 + i * .07, .44 + (i % 3) * .02, .045, i % 2 ? '#679f78' : '#548a66');
  k.rect(0, .58, 1, .42, '#6b4a33');                       // soil floor
  k.poly([[.44, 1], [.56, 1], [.525, .60], [.475, .60]], '#c9b18c'); // path

  // hanging lantern
  k.line(.5, 0, .5, .13, '#33523f', 4);
  k.rect(.468, .13, .064, .095, '#33523f', 8);
  k.rect(.478, .145, .044, .065, has('lantern') ? '#7d8b84' : '#ffe9a8', 5);
  if (!has('lantern')) k.circ(.5, .177, .05, 'rgba(255,233,168,.35)');

  // butterfly
  const wing = has('butterfly') ? '#7a5fd0' : '#e8873a';
  k.ell(.245, .285, .030, .020, wing, -.6); k.ell(.295, .285, .030, .020, wing, .6);
  k.ell(.25, .325, .022, .015, wing, .5); k.ell(.29, .325, .022, .015, wing, -.5);
  k.line(.27, .27, .27, .34, '#33241a', 5);

  // branch and bird
  k.line(.66, .40, .90, .30, '#5d4030', 9); k.line(.78, .345, .84, .26, '#5d4030', 6);
  for (let i = 0; i < 7; i++) k.ell(.70 + i * .035, .36 - i * .012, .024, .012, '#4a8a58', -.5);
  if (!has('bird')) {
    k.ell(.76, .325, .034, .026, '#4a7fb5'); k.circ(.792, .30, .019, '#5d93c9');
    k.poly([[.808, .30], [.832, .308], [.808, .314]], '#e8a13a');
    k.circ(.797, .296, .005, '#1c1420'); k.ell(.755, .325, .02, .012, '#37506e', .4);
    k.line(.752, .35, .752, .368, '#e8a13a', 3); k.line(.766, .35, .766, .368, '#e8a13a', 3);
  }

  // plant benches with pots
  const bench = (u0, pots) => {
    k.rect(u0, .80, .34, .025, '#7a5638'); k.rect(u0 + .02, .825, .025, .14, '#5d4030'); k.rect(u0 + .30, .825, .025, .14, '#5d4030');
    pots.forEach(([du, c, bloom]) => {
      k.poly([[u0 + du, .80], [u0 + du + .07, .80], [u0 + du + .06, .735], [u0 + du + .01, .735]], '#b06a42');
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * .5;
        k.line(u0 + du + .035, .74, u0 + du + .035 + Math.cos(a) * .045, .74 + Math.sin(a) * .085, '#3f7d4f', 5);
      }
      if (bloom) { k.circ(u0 + du + .035, .645, .021, c); k.circ(u0 + du + .035, .645, .008, '#fff3b0'); }
    });
  };
  bench(.04, [[.02, '#e87aa1', true], [.13, '#e8e3f2', true], [.24, '#f4c542', true]]);
  bench(.62, [[.02, '#e87aa1', true], [.13, '#7ab5e8', true], [.24, '#e8873a', true]]);
  // the tall flower whose bloom may vanish (centre-left, taller than benches)
  k.line(.39, .80, .39, .665, '#3f7d4f', 6);
  k.ell(.365, .73, .028, .013, '#4a8a58', -.6); k.ell(.415, .70, .028, .013, '#4a8a58', .6);
  if (!has('bloom')) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2;
      k.ell(.39 + Math.cos(a) * .026, .64 + Math.sin(a) * .045, .016, .010, '#d94f70', a); }
    k.circ(.39, .64, .013, '#f4c542'); }
  else k.circ(.39, .655, .010, '#7ab5e8');

  // watering can
  const canC = has('can') ? '#c0392b' : '#3f7f8f';
  k.rect(.145, .705, .075, .075, canC, 8);
  k.line(.145, .72, .095, .665, canC, 10); k.circ(.09, .66, .016, canC);
  k.ctx.strokeStyle = canC; k.ctx.lineWidth = 7;
  k.ctx.beginPath(); k.ctx.arc(.235 * k.w, .74 * k.h, .026 * k.w, -1.3, 1.3); k.ctx.stroke();

  // fountain and frog
  k.ell(.52, .88, .11, .045, '#9db8b5'); k.ell(.52, .865, .095, .035, '#bfe3ea');
  k.rect(.505, .76, .03, .10, '#8aa8a5'); k.ell(.52, .755, .05, .02, '#9db8b5');
  k.line(.52, .72, .52, .755, 'rgba(220,245,255,.9)', 5);
  k.ell(.52, .83, .026, .018, '#5da85f'); k.circ(.508, .812, .009, '#5da85f'); k.circ(.532, .812, .009, '#5da85f');
  k.circ(.508, .810, .004, '#1c2a1c'); k.circ(.532, .810, .004, '#1c2a1c');
  if (has('frog')) k.poly([[.502, .80], [.508, .782], [.516, .796], [.524, .780], [.532, .796], [.538, .782], [.54, .80]], '#f4c542');

  // mushrooms and plant label
  const shroom = (u, v, s) => { k.rect(u - .008 * s, v, .016 * s, .035 * s, '#f2e4c4', 4);
    k.ell(u, v, .026 * s, .016 * s, '#c0392b'); k.circ(u - .01 * s, v - .006 * s, .005 * s, '#fff'); };
  shroom(.615, .79, 1); shroom(.665, .805, .75);
  if (has('mushroom')) shroom(.64, .765, .85);
  k.line(.83, .70, .83, .80, '#7a5638', 5);
  k.rect(.795, .625, .07, .045, has('sign') ? '#8a6a4a' : '#f6efdc', 4);
  if (!has('sign')) k.text('ROSA', .83, .648, 15, '#5d4030');
}

// ---- room 3: the night train ------------------------------------------
function paintTrain(k, has) {
  k.rect(0, 0, 1, 1, '#3a2a3e');
  for (let i = 0; i < 6; i++) k.rect(i / 6, 0, .003, 1, 'rgba(0,0,0,.25)');
  k.rect(0, .90, 1, .10, '#2a1c2e');
  // big window onto the night
  k.rect(.06, .08, .46, .52, '#141c38', 26);
  const sky = k.ctx.createLinearGradient(0, 0, 0, k.h * .6);
  sky.addColorStop(0, '#1d2a52'); sky.addColorStop(1, '#3a4a7a');
  k.ctx.fillStyle = sky; k.ctx.beginPath(); k.ctx.roundRect(.075 * k.w, .095 * k.h, .43 * k.w, .49 * k.h, 20); k.ctx.fill();
  [[.12, .16], [.20, .12], [.36, .14], [.46, .26], [.14, .30]].forEach(([u, v]) => k.circ(u, v, .005, '#ffe9a8'));
  if (has('moon2')) k.circ(.43, .20, .034, '#f4e3b2');
  else { k.circ(.43, .20, .034, '#f4e3b2'); k.circ(.448, .19, .029, '#27335c'); }
  k.poly([[.075, .46], [.20, .26], [.30, .46]], '#2c3a5e');            // mountains
  k.poly([[.24, .46], [.38, .30], [.505, .46]], '#35466e');
  if (!has('snowcap')) k.poly([[.181, .298], [.20, .26], [.219, .298], [.208, .288], [.20, .302], [.192, .288]], '#eef4ff');
  k.rect(.075, .46, .43, .125, '#22304e');                              // fields
  k.line(.075, .545, .505, .50, '#8a93a8', 4); k.line(.075, .575, .505, .53, '#8a93a8', 4);
  // lineside signal
  k.line(.30, .46, .30, .585, '#14100f', 6); k.rect(.282, .355, .036, .105, '#14100f', 8);
  k.circ(.30, .385, .013, has('signal') ? '#3a2a2a' : '#e84a4a');
  k.circ(.30, .43, .013, has('signal') ? '#4ae87a' : '#24382a');
  k.rect(.05, .60, .48, .03, '#54382a', 4);                            // sill

  // luggage rack and suitcase
  k.line(.58, .27, .96, .27, '#8a6a4a', 6);
  for (let i = 0; i < 7; i++) k.line(.60 + i * .055, .27, .60 + i * .055, .30, '#8a6a4a', 3);
  k.rect(.66, .115, .20, .145, '#8a5a3a', 12);
  k.rect(.66, .175, .20, .022, '#6e4520'); k.rect(.735, .115, .05, .145, '#a87c4a');
  if (has('sticker')) { k.circ(.76, .185, .026, '#e8e3f2'); k.text('★', .76, .187, 22, '#c0392b'); }

  // passenger with hat, reading
  k.ell(.72, .78, .105, .20, '#37506e');                               // coat
  k.circ(.72, .50, .052, '#e8b48f');                                   // face
  k.ell(.72, .462, .075, .020, has('hat') ? '#7a2e5e' : '#2e5e4a');    // hat brim
  k.rect(.682, .385, .076, .075, has('hat') ? '#8a3a6e' : '#3a705c', 10);
  k.circ(.705, .50, .006, '#241a20'); k.circ(.735, .50, .006, '#241a20');
  k.ell(.72, .535, .016, .007, '#b57a5a');
  k.line(.655, .68, .60, .76, '#37506e', 20); k.line(.785, .68, .75, .76, '#37506e', 20);

  // seat, table, tea, book
  k.rect(.60, .82, .36, .10, '#7a2e35', 14); k.rect(.60, .62, .05, .28, '#8a3a42', 12);
  k.rect(.50, .78, .20, .025, '#6e4a2e'); k.line(.60, .805, .60, .92, '#54382a', 8);
  k.rect(.555, .725, .05, .055, '#f2e4c4', 6);                         // teacup
  k.ell(.58, .728, .025, .008, '#8a5a2b');
  if (!has('steam')) {
    k.ctx.strokeStyle = 'rgba(255,255,255,.85)'; k.ctx.lineWidth = 4; k.ctx.lineCap = 'round';
    [.568, .592].forEach(u => { k.ctx.beginPath();
      k.ctx.moveTo(u * k.w, .705 * k.h);
      k.ctx.bezierCurveTo((u - .012) * k.w, .675 * k.h, (u + .012) * k.w, .655 * k.h, u * k.w, .625 * k.h);
      k.ctx.stroke(); });
  }
  k.rect(.625, .715, .075, .06, has('book2') ? '#3750b5' : '#a83a3a', 4); // book
  k.rect(.632, .722, .061, .046, '#f6efdc', 2);
  k.line(.64, .738, .685, .738, '#8a93a8', 3); k.line(.64, .752, .678, .752, '#8a93a8', 3);

  // wall lamp
  k.line(.905, .27, .905, .315, '#1c1420', 5);
  k.poly([[.862, .405], [.948, .405], [.928, .315], [.882, .315]], '#e8a13a');
  if (has('shade')) { k.line(.878, .345, .932, .345, '#a83a3a', 7); k.line(.87, .378, .94, .378, '#a83a3a', 7); }
  k.circ(.905, .42, .045, 'rgba(255,214,120,.30)');

  // cat asleep under the seat
  cat(k, .855, .855, .9, '#4a4258', false, has('cat2'));
  // hanging strap and timetable card
  k.line(.56, 0, .56, .14, '#8a6a4a', 5);
  k.ctx.strokeStyle = '#c9a86a'; k.ctx.lineWidth = 6;
  k.ctx.beginPath(); k.ctx.arc(.56 * k.w, .165 * k.h, .026 * k.w, 0, Math.PI * 2); k.ctx.stroke();
  k.rect(.10, .68, .13, .17, '#f6efdc', 4);
  k.text('23:40', .165, .715, 20, '#37506e');
  [.75, .785, .82].forEach(v => k.line(.12, v, .21, v, '#b8b0a0', 3));
}

// ---- room 4: the observatory ------------------------------------------
function paintObservatory(k, has) {
  const g = k.ctx.createLinearGradient(0, 0, 0, k.h);
  g.addColorStop(0, '#1a2140'); g.addColorStop(.7, '#2a2a4e'); g.addColorStop(1, '#1e1a33');
  k.ctx.fillStyle = g; k.ctx.fillRect(0, 0, k.w, k.h);
  // dome slit with sky
  k.poly([[.16, 0], [.84, 0], [.74, .52], [.26, .52]], '#101736');
  const stars = [[.30, .10], [.42, .18], [.55, .08], [.66, .22], [.36, .30], [.58, .34], [.72, .12], [.26, .40]];
  stars.forEach(([u, v]) => k.circ(u, v, .005, '#ffe9a8'));
  // constellation
  const con = [[.56, .26], [.60, .20], [.65, .23], [.69, .16]];
  for (let i = 0; i < con.length - 1; i++) k.line(con[i][0], con[i][1], con[i + 1][0], con[i + 1][1], 'rgba(255,233,168,.55)', 2);
  con.forEach(([u, v]) => k.circ(u, v, .009, '#fff3b0'));
  if (has('star')) { k.line(.69, .16, .62, .115, 'rgba(255,233,168,.55)', 2); k.circ(.62, .115, .011, '#fff3b0'); }
  // ringed planet
  k.circ(.30, .22, .042, '#d9a05b');
  k.ell(.30, .235, .038, .012, '#b57f42');
  if (!has('planet')) {
    k.ctx.strokeStyle = '#e8d9b0'; k.ctx.lineWidth = 7;
    k.ctx.beginPath(); k.ctx.ellipse(.30 * k.w, .22 * k.h, .075 * k.w, .020 * k.h, -.35, 0, Math.PI * 2); k.ctx.stroke();
  }
  if (has('comet')) {
    k.circ(.815, .125, .016, '#dff4ff');
    k.line(.805, .135, .735, .20, 'rgba(180,225,255,.8)', 7);
    k.line(.81, .14, .76, .215, 'rgba(180,225,255,.45)', 4);
  }
  k.circ(.115, .14, .030, '#f4e3b2'); k.circ(.13, .13, .026, '#232a4e'); // crescent
  // dome ribs
  k.ctx.strokeStyle = 'rgba(160,170,220,.35)'; k.ctx.lineWidth = 5;
  [.16, .84].forEach(u => { k.ctx.beginPath(); k.ctx.moveTo(u * k.w, 0); k.ctx.lineTo((u < .5 ? .26 : .74) * k.w, .52 * k.h); k.ctx.stroke(); });
  k.rect(0, .52, 1, .025, '#3a3a5e');
  k.rect(0, .90, 1, .10, '#171226');

  // globe
  k.line(.115, .47, .115, .56, '#8a6a4a', 7); k.ell(.115, .575, .045, .014, '#6e4a2e');
  k.circ(.115, .40, .058, '#3a6ea8');
  if (has('globe')) { k.ell(.095, .385, .026, .02, '#5da85f', .5); k.ell(.135, .435, .02, .026, '#5da85f', -.4); }
  else { k.ell(.13, .38, .024, .018, '#5da85f', -.5); k.ell(.10, .44, .018, .024, '#5da85f', .4); }

  // telescope on its mount
  k.line(.47, .62, .40, .90, '#6e5a8a', 11); k.line(.47, .62, .55, .90, '#6e5a8a', 11); k.line(.47, .62, .47, .90, '#5a4a75', 9);
  k.ctx.save(); k.ctx.translate(.47 * k.w, .50 * k.h); k.ctx.rotate(-.62);
  k.ctx.fillStyle = '#c9a86a'; k.ctx.fillRect(-.16 * k.w, -.032 * k.h, .32 * k.w, .064 * k.h);
  k.ctx.fillStyle = has('scope') ? '#c0392b' : '#37506e';
  k.ctx.fillRect(.10 * k.w, -.040 * k.h, .045 * k.w, .080 * k.h);
  k.ctx.fillStyle = '#8a6a3a'; k.ctx.fillRect(-.185 * k.w, -.020 * k.h, .03 * k.w, .040 * k.h);
  k.ctx.fillStyle = '#8a6a3a'; [-.08, .0, .07].forEach(u => k.ctx.fillRect(u * k.w, -.034 * k.h, .014 * k.w, .068 * k.h));
  k.ctx.restore();
  k.circ(.47, .62, .026, '#8a7ab5');

  // owl on a beam
  k.rect(.76, .425, .20, .022, '#54382a');
  k.ell(.855, .365, .040, .052, '#8a6a4a');
  k.ell(.855, .375, .027, .036, '#c9a87a');
  k.poly([[.828, .325], [.836, .295], [.848, .322]], '#8a6a4a');
  k.poly([[.862, .322], [.876, .295], [.882, .328]], '#8a6a4a');
  if (has('owl')) { k.circ(.842, .345, .010, '#ffe9a8'); k.circ(.868, .345, .010, '#ffe9a8');
    k.circ(.842, .345, .005, '#1c1420'); k.circ(.868, .345, .005, '#1c1420'); }
  else { k.line(.834, .345, .850, .345, '#3a2a1c', 3); k.line(.860, .345, .876, .345, '#3a2a1c', 3); }
  k.poly([[.849, .358], [.861, .358], [.855, .368]], '#e8a13a');

  // chart desk, candle, orrery, books
  k.rect(.05, .78, .90, .03, '#4a3560'); k.rect(.08, .81, .03, .12, '#3a2a4e'); k.rect(.89, .81, .03, .12, '#3a2a4e');
  k.rect(.115, .565, .13, .20, '#e8dfc8', 4);                            // star chart
  k.ctx.strokeStyle = '#7a8ab5'; k.ctx.lineWidth = 3;
  k.ctx.beginPath(); k.ctx.arc(.18 * k.w, .635 * k.h, .038 * k.w, 0, Math.PI * 2); k.ctx.stroke();
  [[.16, .61], [.195, .60], [.205, .65], [.165, .665]].forEach(([u, v]) => k.circ(u, v, .006, '#37506e'));
  if (has('chart')) { k.circ(.18, .62, .014, '#c0392b'); k.circ(.18, .62, .006, '#e87a7a'); }
  // candle
  const ch = has('candle') ? .035 : .085;
  k.rect(.348, .78 - ch, .024, ch, '#f2e4c4', 3);
  k.ell(.36, .78 - ch - .018, .009, .016, '#ffb347');
  k.circ(.36, .78 - ch - .018, .030, 'rgba(255,179,71,.28)');
  // orrery
  k.line(.70, .78, .70, .70, '#8a6a3a', 7); k.circ(.70, .695, .020, '#f4c542');
  k.ctx.strokeStyle = 'rgba(201,168,106,.8)'; k.ctx.lineWidth = 3;
  k.ctx.beginPath(); k.ctx.ellipse(.70 * k.w, .695 * k.h, .085 * k.w, .030 * k.h, 0, 0, Math.PI * 2); k.ctx.stroke();
  k.circ(.625, .715, .017, has('orrery') ? '#d94f70' : '#4a9ad9');
  k.circ(.775, .675, .013, '#5da85f'); k.circ(.705, .645, .010, '#e8873a');
  // book stack
  const stack = has('books') ? ['#37506e', '#7a2e35', '#2e5e4a', '#a87c2e'] : ['#37506e', '#7a2e35', '#2e5e4a'];
  stack.forEach((c, i) => k.rect(.795 + i * .005, .745 - i * .036, .10, .034, c, 3));
  gear(k, .565, .745, .028, '#c9a86a', 8);
}

const PAINTERS = { workshop: paintWorkshop, greenhouse: paintGreenhouse, train: paintTrain, observatory: paintObservatory };

// Draw one panel picture. `variant` true = the twin, with every
// difference of the scene switched on.
export function paintScene(ctx, scene, w, h, variant) {
  const has = id => variant && scene.diffs.some(d => d.id === id);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 18); ctx.clip();
  PAINTERS[scene.id](kit(ctx, w, h), has);
  ctx.restore();
}
