// Three things that hold words: a book from the shelf (Skills), a letter from the drawer (Contact)
// and an ID card from under the pillow (About me). Each one flies to where the page lays out its text,
// takes that exact size on screen, and opens. Then the real, selectable text appears on top of it.
import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh, ball, box } from './shapes.js';

const ease = (k) => (k = Math.min(1, Math.max(0, k))) * k * (3 - 2 * k);
const part = (k, from, to) => ease((k - from) / (to - from));

// paper keeps its own colour, even when the room is dark
const plain = new THREE.MeshBasicMaterial({ vertexColors: true });
const sheet = (parts) => {
  const m = mesh(parts);
  m.material = plain;
  m.receiveShadow = false;
  return m;
};

// An open book, 2 wide and 1.333 high. Closed, its spine faces the room like the books beside it.
function makeBook() {
  const node = new THREE.Group(),
    H = 1.333;
  node.add(
    mesh([
      box(0.17, H, 0.04, 0, 0, -0.09, C.teal, 0.02),
      box(0.17, 0.07, 0.05, 0, 0.42, -0.09, C.sun, 0),
      box(0.17, 0.07, 0.05, 0, -0.42, -0.09, C.sun, 0),
    ]),
  );
  const halves = [-1, 1].map((side) => {
    const half = new THREE.Group();
    half.add(mesh([box(1, H, 0.035, side * 0.5, 0, -0.075, C.teal, 0.02)]));
    half.add(
      sheet([
        box(0.95, H - 0.07, 0.07, side * 0.475, 0, -0.025, 0xf3dfb4, 0.008),
        box(0.94, H - 0.09, 0.012, side * 0.47, 0, 0.014, C.cream, 0),
        box(0.035, H - 0.09, 0.014, side * 0.018, 0, 0.014, 0xe2c68f, 0), // the fold
      ]),
    );
    node.add(half);
    return half;
  });
  const leaves = [0, 1, 2].map(() => {
    const leaf = new THREE.Group();
    leaf.add(sheet([box(0.92, H - 0.1, 0.006, 0.46, 0, 0.03, C.cream, 0.006)]));
    node.add(leaf);
    return leaf;
  });
  return {
    node,
    wide: 2,
    high: H,
    open: (k) => {
      const a = (Math.PI / 2) * (1 - part(k, 0, 0.6));
      halves[0].rotation.y = -a;
      halves[1].rotation.y = a;
      // a few pages flick over after it opens
      leaves.forEach((leaf, i) => {
        const turn = part(k, 0.45 + i * 0.12, 0.76 + i * 0.12);
        leaf.visible = turn > 0 && turn < 1;
        leaf.rotation.y = -turn * Math.PI;
      });
    },
  };
}

// A letter folded in three, 1 by 1 when flat
function makeLetter() {
  const node = new THREE.Group(),
    third = 1 / 3;
  const panel = (y) => [box(1, third, 0.012, 0, y, 0, C.cream, 0.011)];
  node.add(sheet(panel(0)));
  const flaps = [1, -1].map((side) => {
    const hinge = new THREE.Group();
    hinge.position.y = (side * third) / 2;
    hinge.add(sheet([...panel((side * third) / 2), box(0.992, 0.03, 0.05, 0, 0, 0, 0xfbe8c6, 0)]));
    node.add(hinge);
    return hinge;
  });
  return {
    node,
    wide: 1,
    high: 1,
    open: (k) => {
      flaps[0].rotation.x = (1 - part(k, 0, 0.6)) * 3.08;
      flaps[1].rotation.x = -(1 - part(k, 0.35, 1)) * 3.02;
    },
  };
}

// A plastic card with a coloured band and a slot for the strap, 1 by 1
function makeCard() {
  const node = new THREE.Group();
  node.add(
    sheet([
      box(1, 1, 0.02, 0, 0, 0, C.white, 0.01),
      box(1, 0.13, 0.022, 0, 0.435, 0, C.grape, 0),
      box(0.16, 0.03, 0.024, 0, 0.45, 0, C.ink, 0),
      box(1, 0.035, 0.022, 0, -0.4825, 0, C.hot, 0),
    ]),
  );
  return { node, wide: 1, high: 1, open: () => {} };
}

export function buildProps(scene, camera) {
  const FLOOR = -1.9;
  // the drawer of the telephone stand
  const drawer = new THREE.Group();
  drawer.position.set(-10.3, FLOOR + 1, -5.1);
  drawer.add(
    mesh([
      box(1.4, 0.5, 0.08, 0, 0, 0.66, C.bark),
      ball(0.07, 0, 0, 0.74, C.sun),
      box(1.3, 0.04, 1, 0, -0.2, 0.14, C.wood, 0.02),
      ...[-0.63, 0.63].map((x) => box(0.05, 0.34, 1, x, -0.05, 0.14, C.wood, 0.02)),
    ]),
  );
  // the pillow
  const pillow = new THREE.Group();
  pillow.position.set(-13.29, FLOOR + 0.6, -4.8);
  pillow.add(mesh([paint(new THREE.SphereGeometry(0.7, 18, 12).scale(1.45, 0.42, 0.8).rotateY(0.35), C.cream)]));
  scene.add(drawer, pillow);

  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const turned = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.1));
  // size: [width, height, depth] at rest. pull: the way it slides out before flying
  const props = {
    skills: {
      ...makeBook(),
      at: [8.05, FLOOR + 2.08, -4.72],
      size: [0.71, 0.71, 0.71],
      turn: new THREE.Quaternion(),
      pull: [0, 0.05, 1.1],
    },
    contact: { ...makeLetter(), at: [-10.3, FLOOR + 0.9, -4.95], size: [1, 1.9, 1], turn: flat, pull: [0, 0.75, 0.95] },
    about: {
      ...makeCard(),
      at: [-13.2, FLOOR + 0.43, -4.72],
      size: [1.15, 0.85, 1],
      turn: turned,
      pull: [0.1, 0.12, 1.35],
    },
  };
  for (const p of Object.values(props)) {
    Object.assign(p, {
      k: 0,
      at: new THREE.Vector3(...p.at),
      size: new THREE.Vector3(...p.size),
      pull: new THREE.Vector3(...p.pull),
    });
    p.goal = { at: p.at.clone(), turn: p.turn.clone(), size: p.size.clone() };
    p.node.traverse((m) => (m.frustumCulled = false));
    scene.add(p.node);
  }

  const ray = new THREE.Vector3(),
    ahead = new THREE.Vector3(),
    out = new THREE.Vector3();
  return {
    // Call with the camera already standing at the spot: finds where the prop must be to cover the text's box
    aim: (name, el, w, h) => {
      const p = props[name];
      if (!p || !el) return;
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      camera.getWorldDirection(ahead);
      const depth = 6;
      ray
        .set(((r.left + r.width / 2) / w) * 2 - 1, 1 - ((r.top + r.height / 2) / h) * 2, 0.5)
        .unproject(camera)
        .sub(camera.position);
      ray.multiplyScalar(depth / ray.dot(ahead));
      const unit = (2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h; // room units in one pixel
      p.goal.at.copy(camera.position).add(ray);
      p.goal.turn.copy(camera.quaternion);
      const x = (r.width * unit) / p.wide,
        y = (r.height * unit) / p.high;
      p.goal.size.set(x, y, Math.min(x, y));
    },
    // returns true when the prop of this spot is open and its text can show
    move: (dt, spot, arriving, instant) => {
      for (const [name, p] of Object.entries(props)) {
        const on = name === spot && arriving;
        p.k = instant ? +on : THREE.MathUtils.clamp(p.k + (on ? dt / 1.5 : -dt / 0.8), 0, 1);
        const slide = part(p.k, 0, 0.28),
          fly = part(p.k, 0.24, 0.66);
        out.copy(p.at).addScaledVector(p.pull, slide);
        p.node.position.lerpVectors(out, p.goal.at, fly);
        p.node.quaternion.slerpQuaternions(p.turn, p.goal.turn, fly);
        p.node.scale.lerpVectors(p.size, p.goal.size, fly);
        p.open((p.k - 0.56) / 0.44);
      }
      const pulled = part(props.contact.k, 0, 0.25);
      drawer.position.z = -5.1 + pulled * 0.75;
      const lift = Math.sin(Math.min(1, props.about.k / 0.5) * Math.PI);
      pillow.position.y = FLOOR + 0.6 + lift * 0.4;
      pillow.rotation.x = -lift * 0.5;
      return !!props[spot] && props[spot].k > 0.96;
    },
  };
}
