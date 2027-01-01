// Walking around the room: one camera position per spot, picked by the address (#work, #about, #chaos-wars ...).
import * as THREE from 'three';
import { SERVED } from './fridge.js';

// at: the point to look at. down / side: camera angles. w, h: how much of the room must fit.
// shift: where that point lands, as a part of the screen away from the middle. tall: the same for upright phones.
const SPOTS = {
  home: {
    at: [-2.7, 1.2, -3],
    down: 0.4,
    w: 27,
    h: 15.2,
    shift: [0, 0.1],
    tall: { at: [-3, 1.2, -3], w: 12.4, h: 17, shift: [0, 0.2] },
  },
  bugbash: {
    at: [0, 0.75, -1],
    down: 0.68,
    w: 13,
    h: 10.6,
    shift: [0, 0.03],
    tall: { w: 8.2, h: 12, shift: [0, 0.04] },
  },
  work: {
    at: [-6.9, 1.5, -3.8],
    down: 0.1,
    w: 9,
    h: 7.9,
    shift: [0, 0.03],
    tall: { w: 4.5, h: 8.8, shift: [0, 0.035] },
  },
  cup: {
    at: [SERVED.x, SERVED.y + SERVED.rim * SERVED.size, SERVED.z],
    down: 0.24,
    w: 6,
    h: 4.9,
    shift: [-0.17, 0.22],
    tall: { w: 3.7, h: 7.4, shift: [0, -0.14] },
  },
  about: {
    at: [-12.6, -0.9, -2.2],
    down: 0.62,
    side: 0.12,
    w: 13,
    h: 7.6,
    shift: [-0.22, 0.04],
    tall: { w: 6.2, h: 13, shift: [0, -0.24] },
  },
  skills: {
    at: [8.6, 0.9, -5],
    down: 0.14,
    side: -0.12,
    w: 11,
    h: 7.6,
    shift: [0.23, 0.03],
    tall: { w: 4.8, h: 13, shift: [0, -0.2] },
  },
  contact: {
    at: [-10.3, 0.2, -5],
    down: 0.2,
    side: 0.1,
    w: 10,
    h: 6,
    shift: [-0.24, 0.12],
    tall: { w: 4.6, h: 11, shift: [0, -0.2] },
  },
};
// signs that hang on things in the wide view
const SIGNS = [
  ['work', 'My games', [-6.9, 0.4, -3.5]],
  ['bugbash', 'Play Bug Bash', [0, -1.2, 3.4]],
  ['about', 'About me', [-12.9, -0.5, -0.4]],
  ['skills', 'Skills', [8.6, 4.2, -5]],
  ['contact', 'Contact', [-10.3, 1.9, -5]],
];
const ZONES = [
  ['bugbash', [0, 0.6, -1, 7.8, 5, 7.5]],
  ['about', [-13, -1.2, -2.6, 3.8, 1.8, 6]],
  ['skills', [8.6, 0.9, -5.2, 3.8, 5.8, 1.8]],
  ['contact', [-10.3, -0.5, -5.1, 1.9, 3, 1.6]],
];

export function buildTour({ camera, canvas, fridge, props, reduced, onMove }) {
  const root = document.documentElement,
    main = document.querySelector('main'),
    bar = document.querySelector('.walk'),
    [before, back, after] = bar.children,
    signs = document.createElement('div');
  signs.className = 'signs';
  canvas.after(signs);
  const articles = [...document.querySelectorAll('.work article')];
  const link = (href, text, cls = '') => {
    const a = document.createElement('a');
    a.href = '#' + href;
    a.className = 'sign ' + cls;
    a.textContent = text;
    if (!cls) a.ariaHidden = 'true'; // the menu has the same links
    signs.append(a);
    return a;
  };
  const labels = [
    ...SIGNS.map(([id, text, at]) => ({ el: link(id, text), at: new THREE.Vector3(...at), on: 'home' })),
    ...fridge.cups.map((cup) => {
      const el = link(cup.id, cup.name, 'small');
      if (cup.other) el.dataset.kind = 'Other games';
      el.onpointerenter = () => (hovered = cup.id);
      el.onpointerleave = () => (hovered = null);
      return { el, at: cup.home.clone().add(new THREE.Vector3(0, -0.02, 0.75)), on: 'work' };
    }),
  ];
  const zone = (id, [x, y, z, w, h, d]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d));
    m.position.set(x, y, z);
    m.updateMatrixWorld();
    m.userData.id = id;
    return m;
  };
  const zones = {
    home: [zone('work', fridge.box), ...ZONES.map((z) => zone(...z))],
    work: fridge.cups.map((c) => zone(c.id, [c.home.x, c.home.y + 0.45, c.home.z, 0.95, 1.1, 1])),
  };

  let spot = 'home',
    game = null,
    hovered = null,
    travel = 1,
    night = 0;
  const pose = () => ({ eye: new THREE.Vector3(), look: new THREE.Vector3(), shift: new THREE.Vector2() });
  const from = pose(),
    to = pose(),
    now = pose();
  const upright = () => canvas.clientWidth < canvas.clientHeight;
  const aimAt = (name, out) => {
    const base = SPOTS[name],
      s = upright() ? { ...base, ...base.tall } : base;
    const tall = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const far = Math.max(s.h / tall, s.w / (tall * camera.aspect)),
      side = s.side ?? 0;
    out.look.set(...s.at);
    out.eye
      .set(Math.sin(side) * Math.cos(s.down), Math.sin(s.down), Math.cos(side) * Math.cos(s.down))
      .multiplyScalar(far)
      .add(out.look);
    out.shift.set(...s.shift);
    if (name === 'cup' && upright() && game?.classList.contains('tall')) out.shift.y = -0.02;
    root.style.setProperty('--rim', `${(0.5 + out.shift.y) * 100}%`);
  };
  const apply = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    camera.position.copy(now.eye);
    camera.lookAt(now.look);
    camera.setViewOffset(w, h, -now.shift.x * w, -now.shift.y * h, w, h);
    camera.updateMatrixWorld();
  };
  // stand at the end of the walk for a moment, to see where the book, letter or card has to go
  const panels = {
    skills: document.querySelector('#skills'),
    about: document.querySelector('#about'),
    contact: document.querySelector('.contact > .wrap'),
  };
  const layOut = () => {
    if (!panels[spot]) return;
    const keep = { ...now };
    Object.assign(now, to);
    apply();
    props.aim(spot, panels[spot], canvas.clientWidth, canvas.clientHeight);
    Object.assign(now, keep);
    apply();
  };
  const v = new THREE.Vector3();
  const hang = () => {
    for (const { el, at, on } of labels) {
      const show = on === spot && travel > 0.85;
      el.classList.toggle('show', show);
      el.tabIndex = show && on === 'work' ? 0 : -1;
      if (on !== spot) continue;
      v.copy(at).project(camera);
      const x = ((v.x + 1) / 2) * canvas.clientWidth,
        y = ((1 - v.y) / 2) * canvas.clientHeight;
      el.classList.toggle('off', x < 30 || x > canvas.clientWidth - 30);
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  };

  const go = (instant) => {
    const id = location.hash.slice(1);
    game = articles.find((a) => a.id === id) ?? null;
    spot = game ? 'cup' : id === 'other' ? 'work' : Object.hasOwn(SPOTS, id) && id !== 'cup' ? id : 'home';
    root.dataset.spot = spot;
    hovered = null;
    for (const a of articles) {
      a.classList.toggle('on', a === game);
      if (a !== game) a.querySelector('video')?.pause();
    }
    for (const a of document.querySelectorAll('header a')) {
      const here = a.hash === '#' + (spot === 'cup' ? 'work' : spot);
      here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    }
    bar.hidden = spot === 'home';
    before.hidden = after.hidden = !game;
    back.textContent = game ? 'Back to the fridge' : 'Back to the room';
    back.hash = game ? 'work' : 'top';
    if (game) {
      const i = articles.indexOf(game),
        n = articles.length;
      before.hash = articles[(i + n - 1) % n].id;
      after.hash = articles[(i + 1) % n].id;
    }
    from.eye.copy(now.eye);
    from.look.copy(now.look);
    from.shift.copy(now.shift);
    aimAt(spot, to);
    travel = instant || reduced.matches ? 1 : 0;
    root.classList.toggle('arrived', travel === 1);
    root.classList.remove('open');
    layOut();
    if (travel === 1) Object.assign(now, { eye: to.eye.clone(), look: to.look.clone(), shift: to.shift.clone() });
    scrollTo(0, 0);
    main.scrollTop = 0;
    onMove(spot, game);
    // the trailer starts by itself after a click; on a direct visit the browser may say no, and the poster stays
    if (game && !instant) {
      const picked = game;
      setTimeout(
        () =>
          picked === game &&
          picked
            .querySelector('video')
            ?.play()
            .catch(() => {}),
        reduced.matches ? 0 : 900,
      );
    }
    if (!instant && spot !== 'home' && spot !== 'bugbash') {
      const title = game?.querySelector('h3') ?? document.getElementById(spot)?.querySelector('h2');
      if (title) ((title.tabIndex = -1), title.focus({ preventScroll: true }));
    }
  };
  addEventListener('hashchange', () => go(false));
  addEventListener('cup-changed', () => aimAt(spot, to) ?? now.shift.copy(to.shift));
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('video, iframe')) return;
    const midRound = document.querySelector('.hero.playing'); // there, Escape only ends the round
    if (e.key === 'Escape' && spot !== 'home' && !midRound) back.click();
    if (game && e.key === 'ArrowLeft') before.click();
    if (game && e.key === 'ArrowRight') after.click();
  });

  // clicking on things in the room works too
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2();
  const under = (px, py) => {
    if (!zones[spot] || travel < 0.85) return null;
    ndc.set((px / canvas.clientWidth) * 2 - 1, 1 - (py / canvas.clientHeight) * 2);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(zones[spot])[0]?.object.userData.id ?? null;
  };
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || spot === 'bugbash') return;
    hovered = under(e.offsetX, e.offsetY);
    canvas.style.cursor = hovered ? 'pointer' : 'default';
  });
  canvas.addEventListener('click', (e) => {
    const id = under(e.offsetX, e.offsetY);
    if (id) location.hash = id;
  });

  const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
  let first = true;
  return {
    at: (name) => spot === name && travel > 0.85,
    night: () => night,
    start: () => {
      root.classList.add('room');
      go(true);
    },
    resize: () => {
      aimAt(spot, to);
      if (travel >= 1) {
        now.eye.copy(to.eye);
        now.look.copy(to.look);
        now.shift.copy(to.shift);
      }
      layOut();
      apply();
      hang();
    },
    update: (dt, clock) => {
      if (travel < 1) {
        travel = Math.min(1, travel + dt / 1.15);
        const k = ease(travel);
        now.eye.lerpVectors(from.eye, to.eye, k);
        now.look.lerpVectors(from.look, to.look, k);
        now.shift.lerpVectors(from.shift, to.shift, k);
        // step back a little on the way, like a person would
        now.eye.z += Math.sin(k * Math.PI) * Math.min(4, from.eye.distanceTo(to.eye) * 0.18);
        if (travel > 0.7) root.classList.add('arrived');
      }
      const dark = spot === 'contact' ? 1 : 0;
      night = first || reduced.matches ? dark : THREE.MathUtils.damp(night, dark, 4, dt);
      const wide = spot === 'work' || spot === 'cup' ? 1 : hovered === 'work' ? 0.22 : 0;
      fridge.move(dt, clock, wide, game?.id, hovered, first || reduced.matches);
      root.classList.toggle('open', props.move(dt, spot, travel > 0.6, first || reduced.matches));
      first = false;
      apply();
      hang();
    },
  };
}
