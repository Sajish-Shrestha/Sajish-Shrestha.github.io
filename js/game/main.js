// Bug Bash, the 3D mini game: rules, score, input and the frame loop.
// The page is complete without it: if WebGL is missing, the flat picture stays.
import * as THREE from 'three';
import { BROTH, ROUND, EVERY, STAY, BOSS_AT, BOSS_AGAIN, KINDS, RANKS } from './settings.js';
import { buildWorld } from './world.js';
import { buildRoom } from './room.js';
import { buildFridge } from './fridge.js';
import { buildProps } from './props.js';
import { buildTour } from './tour.js';
import { buildHoles, wear } from './bugs.js';
import { buildHammer } from './hammer.js';
import { buildGoo } from './goo.js';
import { beep, unlockSound, soundOn, toggleSound } from './sound.js';

const hero = document.querySelector('.hero');
const speedLines = hero.querySelector('.lines');
const canvas = hero.querySelector('canvas');
const [playUi, hud, scoreText, timeText, comboText, soundButton, playButton, tip, shoutText] = [
  '.play',
  '.hud',
  '#score',
  '#time',
  '#combo',
  '#sound',
  '#play',
  '.tip',
  '.shout',
].map((q) => hero.querySelector(q));

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  /* the flat picture stays */
}
if (renderer) start();

function start() {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 80);
  const sky = new THREE.HemisphereLight(0xffffff, 0xd9a6ff, 1.7);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.position.set(-12, 26, 17);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 13, top: 11, bottom: -9, near: 1, far: 60 });
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const { spots, eyes, mouth, runner, body, legs, arms } = buildWorld(scene);
  const moveRoom = buildRoom(scene);
  const holes = buildHoles(scene, spots);
  const hammer = buildHammer(scene);
  const { gooColors, splat, moveGoo } = buildGoo(scene);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fridge = buildFridge(scene, [...document.querySelectorAll('.work article')], () => render());
  const tour = buildTour({
    camera,
    canvas,
    fridge,
    props: buildProps(scene, camera),
    reduced,
    onMove: (spot) => {
      if (spot === 'bugbash') return;
      if (playing) endGame(true); // walking away ends the round
      shoutText.textContent = '';
      hero.classList.remove('mouse');
    },
  });
  const aim = { x: 0, z: 0, y: 0, swing: 1 };

  // --- Game state
  let playing = false,
    score = 0,
    best = 0,
    left = ROUND,
    played = 0,
    combo = 0,
    spawnIn = 0.4,
    bossIn = BOSS_AT,
    boss = null,
    bossWait = 0;
  let clock = 1,
    shake = 0,
    freeze = 0,
    dizzy = 0,
    joy = 0,
    shoutLeft = 0,
    overAt = -1e4,
    demo = null,
    pointerPx = null;
  try {
    best = +localStorage.getItem('bugbash-best') || 0;
  } catch {
    /* storage may be blocked */
  }
  const times = () => Math.min(5, 1 + Math.floor(combo / 5));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const mix = ([a, b]) => a + (b - a) * Math.min(1, played / 40);

  const replay = (el, name) => {
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
  };
  const shout = (text, seconds) => {
    shoutText.textContent = text;
    shoutLeft = seconds;
    replay(shoutText, 'pop');
    if (/Smash|Boss|Combo x|Big/.test(text)) replay(speedLines, 'go');
  };
  const showSound = () => {
    soundButton.textContent = soundOn() ? 'Sound on' : 'Sound off';
    soundButton.setAttribute('aria-pressed', soundOn());
  };
  const showHud = () => {
    scoreText.textContent = score;
    const x = 'x' + times();
    if (comboText.textContent !== x) {
      comboText.textContent = x;
      replay(comboText, 'hit');
    }
  };
  const showTime = () => {
    const t = String(Math.max(0, Math.ceil(left)));
    if (timeText.textContent !== t) {
      timeText.textContent = t;
      timeText.classList.toggle('low', left <= 10);
      if (playing && left <= 5 && left > 0) beep(660, 640, 0.08);
    }
  };
  const v = new THREE.Vector3();
  const toPx = (x, y, z) => {
    // world point to pixels in the canvas
    v.set(x, y, z).project(camera);
    return [((v.x + 1) / 2) * canvas.clientWidth, ((1 - v.y) / 2) * canvas.clientHeight];
  };
  const popup = (hole, text, cls = '') => {
    const el = document.createElement('span'),
      [x, y] = toPx(hole.x, 1.6, hole.z);
    el.className = 'plus ' + cls;
    el.textContent = text;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = x + 'px';
    el.style.top = y + canvas.offsetTop + 'px';
    hero.append(el);
    setTimeout(() => el.remove(), 750);
  };

  function spawn(hole, kind, stay) {
    Object.assign(hole, { kind, stay, state: 'up', t: 0, rise: 0, hits: KINDS[kind].hits, jolt: 0 });
    hole.look = kind === 'bug' && Math.random() < 0.5 ? 'bug2' : kind;
    wear(hole, hole.look);
    hole.node.visible = true;
    if (playing && kind !== 'boss') beep(180, 320, 0.06, 'sine');
  }
  function smash(hole) {
    // the hammer lands on something that is up
    const kind = KINDS[hole.kind];
    hole.hits--;
    hole.jolt = 1;
    splat(hole.x, 0.9, hole.z, gooColors[hole.look], hole.hits ? 4 : hole.kind === 'boss' ? 24 : 9);
    shake = hole.hits ? 0.5 : hole.kind === 'boss' ? 2 : 1;
    if (hole.kind === 'gift') {
      hole.state = 'hit';
      hole.t = 0;
      if (!playing) return;
      combo = 0;
      left += kind.time;
      dizzy = 1.2;
      beep(300, 70, 0.4, 'sawtooth');
      popup(hole, '-5 sec', 'bad');
      shout('That was a feature!', 1.3);
      showHud();
      showTime();
      return;
    }
    joy = 0.35;
    if (playing) {
      combo++;
      freeze = 0.035;
    }
    if (hole.hits) {
      if (hole.kind === 'tank') {
        hole.look = 'dented';
        wear(hole, 'dented');
        hole.stay += 0.5;
      }
      if (playing) {
        beep(240, 180, 0.09);
        score += 5 * times();
        popup(hole, '+' + 5 * times());
        showHud();
      }
      return;
    }
    hole.state = 'hit';
    hole.t = 0;
    if (hole === boss) boss = null;
    if (!playing) return;
    const gain = kind.points * times();
    score += gain;
    if (kind.time) {
      left += kind.time;
      showTime();
    }
    beep(220 + Math.min(combo, 20) * 22, 60, 0.16, 'sawtooth');
    beep(520 + Math.min(combo, 20) * 30, 900, 0.08, 'triangle', 0.03);
    popup(hole, '+' + gain, kind.points >= 50 ? 'big' : '');
    if (hole.kind === 'boss') shout('Boss squashed!', 1.2);
    else if (combo % 5 === 0 && combo <= 20) shout('Combo x' + times(), 0.8);
    replay(scoreText, 'hit');
    showHud();
  }
  const swingAt = (x, z, y = 0) => {
    aim.x = x;
    aim.z = z;
    aim.y = y;
    aim.swing = 0;
  };
  function strike(hole) {
    const up = hole.state === 'up' && hole.rise > 0.25;
    swingAt(hole.x, hole.z, hole === boss ? 0.9 : 0);
    if (up) smash(hole);
    else miss();
  }
  function miss() {
    if (!playing) return;
    if (combo >= 5) shout('Combo lost', 0.7);
    combo = 0;
    shake = 0.3;
    beep(110, 70, 0.09, 'sine');
    showHud();
  }
  const ray = new THREE.Raycaster(),
    floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5),
    ndc = new THREE.Vector2(),
    spot = new THREE.Vector3();
  const pointAt = (px, py) => {
    // pixels to a point on the board
    ndc.set((px / canvas.clientWidth) * 2 - 1, 1 - (py / canvas.clientHeight) * 2);
    ray.setFromCamera(ndc, camera);
    if (!ray.ray.intersectPlane(floor, spot)) return false;
    spot.x = THREE.MathUtils.clamp(spot.x, -3.6, 3.6);
    spot.z = THREE.MathUtils.clamp(spot.z, -3, 3);
    return true;
  };
  function strikeAt(px, py) {
    // generous: the nearest thing that is up, within about a hole's width
    let target = null,
      near = Infinity;
    const [ax] = toPx(0, 0.6, 0),
      [bx] = toPx(1, 0.6, 0),
      unit = bx - ax;
    for (const h of holes)
      if (h.state === 'up' && h.rise > 0.25) {
        const [x, y] = toPx(h.x, h === boss ? 1.2 : 0.65, h.z),
          d = Math.hypot(x - px, y - py) / (h === boss ? 1.9 : 1);
        if (d < near) {
          near = d;
          target = h;
        }
      }
    if (target && near < unit * 0.98) strike(target);
    else if (pointAt(px, py)) {
      swingAt(spot.x, spot.z);
      miss();
    }
  }

  function startGame() {
    if (playing || !tour.at('bugbash') || performance.now() - overAt < 700) return; // a late click should not restart
    playing = true;
    score = combo = played = 0;
    left = ROUND;
    spawnIn = 0.7;
    bossIn = BOSS_AT;
    boss = null;
    bossWait = 0;
    demo = null;
    unlockSound();
    for (const h of holes) if (h.state === 'up') h.state = 'down';
    hero.classList.add('playing');
    hud.hidden = false;
    playButton.hidden = true;
    tip.textContent = matchMedia('(hover: hover)').matches
      ? 'Click the bugs, or use the keys Q W E, A S D and Z X C.'
      : 'Tap the bugs. Do not tap the gifts.';
    showHud();
    showTime();
    shout('Smash!', 0.9);
    updateLoop();
  }
  function endGame(quiet) {
    playing = false;
    overAt = performance.now();
    boss = null;
    bossWait = 0;
    for (const h of holes) if (h.state === 'up') h.state = 'down';
    const record = score > best;
    if (record) {
      best = score;
      try {
        localStorage.setItem('bugbash-best', best);
      } catch {
        /* fine without */
      }
    }
    hero.classList.remove('playing');
    playButton.hidden = false;
    playButton.textContent = 'Play again';
    const rank = RANKS.filter(([n]) => score >= n).pop()[1];
    tip.textContent = `${score} points${record ? ', your new best' : `. Your best is ${best}`}. Rank: ${rank}.`;
    if (quiet) return;
    playButton.focus({ preventScroll: true });
    [523, 659, 784, 1046].forEach((f, i) => beep(f, f, 0.16, 'square', i * 0.11));
    spawnIn = 1.5;
    shout('Time is up!', 3);
  }

  function step(dt) {
    clock += dt;
    if (shoutLeft > 0 && (shoutLeft -= dt) <= 0) shoutText.textContent = '';
    if (playing) {
      played += dt;
      left -= dt;
      showTime();
      if (left <= 0) endGame();
    }
    // who comes up next
    const empty = holes.filter((h) => h.state === 'empty');
    if (playing && bossWait > 0) {
      if ((bossWait -= dt) <= 0) {
        boss = holes[4];
        spawn(boss, 'boss', 4.5);
        beep(90, 200, 0.5, 'sawtooth');
      }
    } else if (playing && !boss && (bossIn -= dt) <= 0) {
      bossIn = BOSS_AGAIN;
      bossWait = 0.7;
      for (const h of holes) if (h.state === 'up') h.state = 'down';
      shout('Big bug!', 1.2);
    } else if (!boss && (spawnIn -= dt) <= 0 && empty.length > 2) {
      if (playing) {
        const r = Math.random();
        const kind = r < 0.12 && played > 6 ? 'gift' : r < 0.26 && played > 9 ? 'tank' : r > 0.94 ? 'gold' : 'bug';
        spawn(pick(empty), kind, mix(STAY) * (kind === 'gold' ? 0.75 : 1));
        spawnIn = mix(EVERY) * (left < 10 ? 0.75 : 1);
      } else {
        spawn(pick(empty), pick(['bug', 'bug', 'tank', 'gold', 'gift']), 2.2);
        spawnIn = 1.1;
      }
    }
    // between games the hammer plays by itself
    if (!playing && aim.swing >= 1) {
      demo ??= holes.find((h) => h.state === 'up' && h.kind !== 'gift' && h.t > 0.7);
      if (demo) {
        aim.x = THREE.MathUtils.damp(aim.x, demo.x, 9, dt);
        aim.z = THREE.MathUtils.damp(aim.z, demo.z, 9, dt);
        if (demo.state !== 'up') demo = null;
        else if (Math.hypot(aim.x - demo.x, aim.z - demo.z) < 0.12) {
          strike(demo);
          demo = null;
        }
      }
    }
    for (const h of holes) {
      if (h.state === 'empty') continue;
      h.t += dt;
      h.jolt = Math.max(0, h.jolt - dt * 5);
      const size = h.kind === 'boss' ? 1.9 : 1;
      if (h.state === 'up') {
        h.rise = Math.min(1, h.rise + dt * (h.kind === 'boss' ? 3.5 : 7));
        if (h.t > h.stay) {
          h.state = 'down';
          if (h === boss) boss = null;
        }
      } else if (h.state === 'down') h.rise -= dt * 6;
      else h.rise = h.t > 0.22 ? h.rise - dt * 7 : h.rise;
      if (h.rise <= 0) {
        h.state = 'empty';
        h.kind = null;
        h.node.visible = false;
        continue;
      }
      const e = h.rise >= 1 ? 1 : 1 + 2.2 * (h.rise - 1) ** 3 + 1.2 * (h.rise - 1) ** 2; // overshoots a little
      const flat = h.state === 'hit' ? Math.max(0.16, 1 - h.t * 14) : 1 - h.jolt * 0.35 + Math.sin(h.t * 9) * 0.03;
      h.node.position.y = BROTH - 1.3 * size * (1 - e);
      h.node.scale.set(size * (1 + (1 - flat) * 0.6), size * flat, size * (1 + (1 - flat) * 0.6));
      h.node.rotation.set(-0.38 * flat, 0, h.state === 'up' ? Math.sin(h.t * 7) * 0.09 : 0);
    }
    moveGoo(dt);
    aim.swing = Math.min(1, aim.swing + dt * 5.5);
    if (playing && aim.swing >= 1 && pointerPx && pointAt(...pointerPx)) {
      aim.x = spot.x;
      aim.z = spot.z;
      aim.y = 0;
    }
  }

  function pose(dt) {
    moveRoom(clock, tour.night());
    sky.intensity = 1.7 - tour.night() * 1;
    sun.intensity = 1.9 - tour.night() * 1.6;
    // hammer: down fast, back up slowly
    const k = aim.swing,
      down = k < 0.12 ? k / 0.12 : Math.max(0, 1 - (k - 0.25) / 0.75);
    hammer.position.set(aim.x + 1.75, 1.05 + aim.y - down * 0.35, aim.z + 0.35);
    hammer.rotation.set(0, -0.12, -0.75 + Math.min(1, down) * 0.8);
    shake = Math.max(0, shake - dt * 6);
    // the computer watches the hammer, gapes at hits and goes dizzy when a feature breaks
    dizzy = Math.max(0, dizzy - dt);
    joy = Math.max(0, joy - dt);
    mouth.scale.y = THREE.MathUtils.damp(mouth.scale.y, joy ? 1.35 : 0.55 + Math.sin(clock * 2) * 0.08, 14, dt);
    const blink = clock % 3.7 < 0.13 && !dizzy ? 0.08 : 1;
    eyes.forEach(({ g, pupil, r }, i) => {
      const x = dizzy ? Math.cos(clock * 14 + i * 3) : aim.x / 3,
        y = dizzy ? Math.sin(clock * 14 + i * 3) : -0.55 - aim.z / 6;
      pupil.position.x = THREE.MathUtils.damp(pupil.position.x, x * r * 0.45, 12, dt);
      pupil.position.y = THREE.MathUtils.damp(pupil.position.y, y * r * 0.45, 12, dt);
      g.scale.y = blink;
    });
    // the bean dances on top
    const beat = Math.sin(clock * (playing ? 11 : 6));
    legs[0].rotation.z = beat * 0.5;
    legs[1].rotation.z = -beat * 0.5;
    arms[0].rotation.z = 2.4 + beat * 0.6;
    arms[1].rotation.z = 2.4 - beat * 0.6;
    body.rotation.set(0, -0.9, beat * 0.12);
    runner.position.y = 3.17 + Math.abs(beat) * 0.12;
  }

  // --- Loop, resize, visibility
  const timer = new THREE.Timer();
  timer.connect(document);
  const render = () => {
    if (shake && tour.at('bugbash') && !reduced.matches) {
      camera.position.x += Math.sin(clock * 91) * shake * 0.05;
      camera.position.y += Math.cos(clock * 77) * shake * 0.05;
    }
    renderer.render(scene, camera);
  };
  const tick = (time) => {
    timer.update(time);
    let dt = Math.min(timer.getDelta(), 0.05);
    tour.update(dt, clock);
    if (freeze > 0) {
      freeze -= dt;
      dt *= 0.15;
    } // a tiny pause makes hits land harder
    if (!playing && reduced.matches) dt *= 0.5; // calmer between games with reduced motion
    step(dt);
    pose(dt);
    render();
  };
  let visible = true;
  function updateLoop() {
    renderer.setAnimationLoop(visible ? tick : null); // scrolled away: the game pauses
  }
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    tour.resize();
    render();
  };
  new ResizeObserver(resize).observe(canvas);
  document.fonts?.ready.then(resize);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    updateLoop();
  }).observe(canvas);

  const local = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener('pointermove', (e) => {
    hero.classList.toggle('mouse', e.pointerType === 'mouse' && tour.at('bugbash'));
    pointerPx = e.pointerType === 'mouse' ? local(e) : null;
  });
  canvas.addEventListener('pointerleave', () => {
    pointerPx = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (playing && e.button === 0) {
      e.preventDefault();
      strikeAt(...local(e));
    }
  });
  canvas.addEventListener('click', startGame);
  playButton.addEventListener('click', startGame);
  soundButton.addEventListener('click', () => {
    toggleSound();
    showSound();
  });
  const keys = ['KeyQ', 'KeyW', 'KeyE', 'KeyA', 'KeyS', 'KeyD', 'KeyZ', 'KeyX', 'KeyC'],
    pad = [7, 8, 9, 4, 5, 6, 1, 2, 3].map((n) => 'Numpad' + n);
  addEventListener('keydown', (e) => {
    if (!playing || !visible || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      return endGame();
    }
    const i = Math.max(keys.indexOf(e.code), pad.indexOf(e.code));
    if (i < 0) return;
    e.preventDefault();
    strike(boss?.state === 'up' ? boss : holes[i]); // the big bug covers every hole
  });

  showSound();
  hero.classList.add('ready');
  tour.start();
  resize();
  tour.update(0, clock);
  step(0.01);
  pose(0);
  updateLoop();
  playUi.hidden = false;
  if (location.search === '?debug')
    window.hero3d = {
      info: renderer.info,
      step,
      strikeAt,
      state: () => ({ playing, score, best, left, combo, played, boss: !!boss }),
      up: () => {
        const r = canvas.getBoundingClientRect();
        return holes
          .map((h, i) => ({
            i,
            kind: h.kind,
            state: h.state,
            rise: h.rise,
            at: toPx(h.x, 0.65, h.z).map((n, k) => n + (k ? r.top : r.left)),
          }))
          .filter((h) => h.state === 'up');
      },
    };
}
