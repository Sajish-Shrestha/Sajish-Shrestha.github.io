// What pops up: bugs, helmet bugs, golden bugs, gifts and the boss.
import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh, ball, box, T } from './shapes.js';

// One entry per hole. Each hole holds a copy of every look, and shows one at a time.
export function buildHoles(scene, spots) {
  const antenna = (x, color) => [
    paint(new THREE.CylinderGeometry(0.035, 0.035, 0.4, 6).rotateZ(-x * 0.9).translate(x * 1.25, 1.3, 0), C.ink, 0),
    ball(0.1, x * 1.75, 1.5, 0, color),
  ];
  const bugShape = (skin, spot, tooth = true) => [
    paint(new THREE.SphereGeometry(0.62, 20, 14).scale(1, 1.05, 0.9).translate(0, 0.55, 0), skin),
    ...antenna(-0.3, spot),
    ...antenna(0.3, spot),
    ball(0.12, -0.42, 0.98, 0.12, spot, 0),
    ball(0.12, 0.42, 0.98, 0.12, spot, 0),
    ball(0.1, 0, 1.16, 0.08, spot, 0),
    ball(0.25, -0.23, 0.74, 0.43, C.white, 0.035),
    ball(0.28, 0.23, 0.76, 0.42, C.white, 0.035),
    ball(0.12, -0.2, 0.75, 0.62, C.ink, 0),
    ball(0.13, 0.22, 0.77, 0.64, C.ink, 0),
    paint(new THREE.SphereGeometry(0.2, 14, 10).scale(1.3, 0.55, 0.5).translate(0, 0.36, 0.52), C.ink, 0),
    ...(tooth
      ? [box(0.1, 0.1, 0.05, -0.08, 0.41, 0.62, C.white, 0), box(0.1, 0.1, 0.05, 0.08, 0.41, 0.62, C.white, 0)]
      : []),
    ball(0.16, -0.62, 0.32, 0.25, skin),
    ball(0.16, 0.62, 0.32, 0.25, skin),
  ];
  const brow = (x, tilt) =>
    paint(new THREE.BoxGeometry(0.36, 0.09, 0.08).rotateZ(tilt).translate(x, 1.02, 0.6), C.ink, 0);
  const masters = {
    bug: mesh(bugShape(C.lime, 0x4c9a12)),
    bug2: mesh(bugShape(C.aqua, C.grape)),
    tank: mesh([
      ...bugShape(C.hot, C.ink),
      brow(-0.24, -0.4),
      brow(0.24, 0.4),
      paint(new THREE.SphereGeometry(0.68, 20, 10, 0, T, 0, Math.PI * 0.42).translate(0, 0.72, -0.06), 0xb9b4cf),
      paint(new THREE.ConeGeometry(0.14, 0.42, 10).translate(0, 1.58, -0.06), C.sun),
    ]),
    dented: mesh([...bugShape(C.hot, C.ink), brow(-0.24, 0.35), brow(0.24, -0.35)]),
    gold: mesh([
      ...bugShape(C.sun, C.white),
      paint(new THREE.CylinderGeometry(0.34, 0.26, 0.26, 5, 1).translate(0, 1.3, 0), C.hot),
    ]),
    gift: mesh([
      box(1, 0.8, 0.8, 0, 0.45, 0, C.white),
      box(0.22, 0.83, 0.83, 0, 0.45, 0, C.pink, 0),
      box(1.1, 0.2, 0.9, 0, 0.92, 0, C.pink),
      paint(new THREE.TorusGeometry(0.17, 0.07, 8, 14).translate(-0.2, 1.17, 0), C.pink),
      paint(new THREE.TorusGeometry(0.17, 0.07, 8, 14).translate(0.2, 1.17, 0), C.pink),
      ball(0.075, -0.3, 0.52, 0.41, C.ink, 0),
      ball(0.075, 0.3, 0.52, 0.41, C.ink, 0),
      ball(0.08, 0, 0.3, 0.43, C.tongue, 0),
    ]),
    boss: mesh([
      ...bugShape(C.grape, C.sun),
      brow(-0.24, -0.45),
      brow(0.24, 0.45),
      paint(new THREE.ConeGeometry(0.13, 0.4, 8).rotateZ(0.7).translate(-0.55, 1.1, 0), C.white),
      paint(new THREE.ConeGeometry(0.13, 0.4, 8).rotateZ(-0.7).translate(0.55, 1.1, 0), C.white),
    ]),
  };
  return spots.map(([x, z]) => {
    const node = new THREE.Group(),
      looks = {};
    node.position.set(x, 0, z);
    for (const [name, m] of Object.entries(masters)) {
      looks[name] = m.clone();
      looks[name].visible = false;
      node.add(looks[name]);
    }
    node.visible = false;
    scene.add(node);
    return { x, z, node, looks, kind: null, state: 'empty', t: 0, stay: 0, hits: 0, rise: 0, jolt: 0 };
  });
}

export const wear = (hole, name) => {
  for (const k in hole.looks) hole.looks[k].visible = k === name;
};
