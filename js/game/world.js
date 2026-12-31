// Everything that stands still: the board, the computer and its face, the props, and the dancing bean.
import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh, ball, eye, box, slab, disc } from './shapes.js';

export function buildWorld(scene) {
  const parts = [];
  const put = (list, x, y, z, scale = 1, turn = 0) => {
    const m = new THREE.Matrix4()
      .makeTranslation(x, y, z)
      .multiply(new THREE.Matrix4().makeRotationY(turn))
      .multiply(new THREE.Matrix4().makeScale(scale, scale, scale));
    for (const g of list) parts.push(g.applyMatrix4(m));
  };
  // --- Props
  const stalk = () => [
    // an eye on a wobbly stalk
    ...[0, 1, 2, 3, 4].map((i) =>
      ball(0.17 - i * 0.012, Math.sin(i * 1.1) * 0.13, i * 0.27, 0, i % 2 ? C.lime : C.aqua),
    ),
    ...eye(0.42, 0.02, 1.62, 0),
  ];
  const shroom = () => [
    paint(new THREE.CylinderGeometry(0.2, 0.3, 0.9, 12).translate(0, 0.4, 0), C.white),
    paint(
      new THREE.SphereGeometry(0.72, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1).translate(0, 0.78, 0),
      C.hot,
    ),
    ...[
      [-0.36, 1.12, 0.46],
      [0.12, 1.22, 0.54],
      [0.45, 0.98, 0.4],
    ].map(([x, y, z]) => ball(0.13, x, y, z, C.sun, 0)),
    ball(0.045, -0.09, 0.5, 0.25, C.ink, 0),
    ball(0.045, 0.09, 0.5, 0.25, C.ink, 0),
  ];
  const tentacle = () =>
    Array.from({ length: 9 }, (_, i) =>
      ball(0.34 - i * 0.03, Math.sin(i * 0.55) * 0.42, i * 0.25, 0, i % 2 ? C.grape : C.aqua),
    );
  const tooth = () => [
    paint(new THREE.CylinderGeometry(0.62, 0.42, 1.3, 14).translate(0, 0.6, 0), C.white),
    ball(0.3, -0.3, 1.28, 0, C.white),
    ball(0.3, 0.3, 1.28, 0, C.white),
    box(0.3, 0.55, 0.08, 0, 0.26, 0.5, C.hot),
    ball(0.12, 0.22, 0.95, 0.52, C.aqua),
    ball(0.12, -0.22, 0.95, 0.52, C.aqua),
  ];

  // --- Board: a pink slab on monster feet, with nine holes
  parts.push(slab(7, 5.6, 1.1, 1.2, -1.2, C.pink, 0.06), slab(7.3, 5.9, 1.2, 0.5, -1.45, 0xe0287f, 0.06));
  for (const x of [-2.5, 2.5])
    for (const z of [-1.8, 2])
      parts.push(
        paint(new THREE.SphereGeometry(0.6, 16, 12).scale(1.1, 0.7, 1.3).translate(x, -1.75, z + 0.35), C.hot),
      );
  for (const [x, z] of [
    [-1, -0.9],
    [1, -0.9],
    [-1, 0.9],
    [1, 0.9],
    [-3, -0.9],
    [3, -0.9],
    [-3, 0.9],
    [3, 0.9],
  ])
    parts.push(disc(0.13, 0.03, x, 0.01, z, 0xe0287f));
  const spots = [];
  for (const z of [-1.75, 0, 1.75])
    for (const x of [-2.1, 0, 2.1]) {
      parts.push(disc(0.9, 0.05, x, 0.02, z, C.pale), disc(0.74, 0.05, x, 0.04, z, C.ink));
      spots.push([x, z]);
    }

  // --- The computer the bugs live in
  parts.push(
    box(4.5, 3.3, 1.5, 0, 1.75, -4.1, C.grape),
    box(4.9, 0.45, 2, 0, -0.1, -4.1, C.deep),
    box(3.8, 2.5, 0.1, 0, 1.9, -3.33, C.ink, 0),
  );
  parts.push(ball(0.13, 1.75, 0.4, -3.32, C.lime), ball(0.13, 1.35, 0.4, -3.32, C.hot));
  put(tentacle(), -2.95, -0.4, -3.6, 1.15);
  put(shroom(), 3.05, -0.5, -3.3, 1.15);
  put(stalk(), 2.9, 0.9, -4.7, 1.05);
  scene.add(mesh(parts));

  const face = new THREE.Group();
  face.position.set(0, 2.15, -3.25);
  const flatBall = (r, x, y, z, color, line) =>
    paint(new THREE.SphereGeometry(r, 28, 18).scale(1, 1, 0.3).translate(x, y, z), color, line);
  const eyes = [
    [-0.78, 0.6],
    [0.78, 0.7],
  ].map(([x, r]) => {
    const g = new THREE.Group(),
      pupil = mesh([
        flatBall(r * 0.46, 0, 0, 0, C.ink, 0),
        flatBall(r * 0.13, -r * 0.16, r * 0.18, r * 0.13, C.white, 0),
      ]);
    g.position.x = x;
    pupil.position.z = r * 0.26;
    pupil.castShadow = false;
    g.add(mesh([flatBall(r, 0, 0, 0, C.white, 0)]), pupil);
    face.add(g);
    return { g, pupil, r };
  });
  const mouth = new THREE.Group();
  mouth.position.set(0, -0.82, 0.02);
  const lip = new THREE.Shape()
    .moveTo(-0.8, 0.1)
    .quadraticCurveTo(0, -0.12, 0.8, 0.1)
    .quadraticCurveTo(0.6, -0.62, 0, -0.62)
    .quadraticCurveTo(-0.6, -0.62, -0.8, 0.1);
  mouth.add(
    mesh([
      paint(new THREE.ShapeGeometry(lip, 14), C.tongue, 0),
      box(0.26, 0.2, 0.04, -0.18, -0.08, 0.03, C.white, 0),
      box(0.22, 0.16, 0.04, 0.14, -0.07, 0.03, C.white, 0),
    ]),
  );
  face.add(mouth);
  scene.add(face);

  // --- Runner: a one-eyed bean on noodle legs (faces +x, turned a little to the visitor)
  const runner = new THREE.Group(),
    body = new THREE.Group();
  body.rotation.order = 'ZYX';
  body.add(
    mesh([
      paint(new THREE.CapsuleGeometry(0.36, 0.42, 8, 18).translate(0, 1.05, 0), C.lime),
      ball(0.27, 0.24, 1.24, 0, C.white),
      ball(0.14, 0.43, 1.24, 0.03, C.ink, 0),
      paint(new THREE.SphereGeometry(0.17, 14, 10).scale(0.6, 0.55, 1.1).translate(0.31, 0.88, 0), C.ink, 0),
      box(0.06, 0.1, 0.1, 0.4, 0.93, 0.06, C.white),
      ball(0.06, -0.1, 1.72, 0, C.lime),
      ball(0.06, -0.15, 1.83, 0, C.lime),
      ball(0.13, -0.22, 1.97, 0, C.hot),
    ]),
  );
  const limb = (x, y, z, r, h, color, foot) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.add(
      mesh([
        paint(new THREE.CapsuleGeometry(r, h, 4, 8).translate(0, -h / 2, 0), color, 0.035),
        foot
          ? paint(new THREE.SphereGeometry(0.17, 14, 10).scale(1.45, 0.75, 1).translate(0.08, -h, 0), C.hot)
          : ball(0.12, 0, -h, 0, C.white),
      ]),
    );
    body.add(g);
    return g;
  };
  const legs = [limb(0, 0.68, 0.17, 0.055, 0.56, C.aqua, true), limb(0, 0.68, -0.17, 0.055, 0.56, C.aqua, true)];
  const arms = [limb(0, 1.1, 0.38, 0.05, 0.46, C.aqua), limb(0, 1.1, -0.38, 0.05, 0.46, C.aqua)];
  runner.add(body);
  runner.position.set(-1.45, 3.42, -4);
  runner.scale.setScalar(0.85);
  scene.add(runner);

  return { spots, eyes, mouth, runner, body, legs, arms };
}
