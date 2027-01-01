// The game's table, the television with a face, and the bean that dances on it.
import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh, ball, box, slab, disc, place } from './shapes.js';

export function buildWorld(scene) {
  const parts = [];

  // --- The kotatsu: a low table with a quilt, and nine bowls of ramen that the bugs climb out of
  const quilt = slab(7.3, 5.9, 1.2, 1.45, -1.9, C.red, 0.06);
  const q = quilt.attributes.position;
  for (let i = 0; i < q.count; i++) if (q.getY(i) < -1) q.setXYZ(i, q.getX(i) * 1.1, q.getY(i), q.getZ(i) * 1.1);
  quilt.computeVertexNormals();
  parts.push(quilt, slab(7.5, 6.1, 1.2, 0.14, -0.62, C.cream, 0.05), slab(7, 5.6, 0.7, 0.48, -0.48, C.wood, 0.06));
  for (const z of [-2.1, -0.9, 0.9, 2.1]) parts.push(box(6.2, 0.02, 0.05, 0, 0.005, z, C.bark, 0));
  const fishcake = (r) => [
    disc(r, 0.09, 0, 0, 0, C.white, 0.02),
    paint(
      new THREE.TorusGeometry(r * 0.45, r * 0.13, 5, 14, 4.6).rotateX(Math.PI / 2).translate(0, 0.04, 0),
      C.pink,
      0,
    ),
  ];
  const bowl = (color, turn) => [
    paint(new THREE.CylinderGeometry(0.8, 0.5, 0.4, 28).translate(0, 0.2, 0), color),
    paint(new THREE.TorusGeometry(0.77, 0.05, 6, 32).rotateX(Math.PI / 2).translate(0, 0.41, 0), C.white, 0.02),
    disc(0.73, 0.03, 0, 0.4, 0, C.broth),
    ...place(
      [
        ...[0.34, 0.45, 0.56].map((r) =>
          paint(new THREE.TorusGeometry(r, 0.035, 5, 18, 2.2).rotateX(Math.PI / 2).translate(0, 0.43, 0), C.noodle, 0),
        ),
        ...place(fishcake(0.17), 0.1, 0.45, -0.55),
        ...place([ball(0.17, 0, 0, 0, C.white, 0.02), ball(0.1, 0, 0.1, 0, C.sun, 0)], -0.5, 0.4, -0.25),
        ...[-0.2, 0, 0.2].map((x) => box(0.1, 0.04, 0.1, 0.5 + x * 0.3, 0.43, -0.2 + x, C.leaf, 0)),
      ],
      0,
      0,
      0,
      1,
      turn,
    ),
  ];
  const spots = [];
  const glaze = [C.teal, C.navy, C.red];
  for (const [row, z] of [-1.75, 0, 1.75].entries())
    for (const [column, x] of [-2.1, 0, 2.1].entries()) {
      parts.push(...place(bowl(glaze[(row + column) % 3], (row * 3 + column) * 0.4 - 1.2), x, 0, z));
      spots.push([x, z]);
    }

  // --- The old television, on a cabinet with a drawer that never shuts
  parts.push(
    box(5.6, 1.75, 1.9, 0, -1.02, -4.2, C.bark),
    box(4.3, 3.2, 1.5, 0, 1.5, -4.1, C.teal),
    box(3.75, 2.55, 0.1, 0, 1.75, -3.33, C.ink, 0),
    box(3.9, 0.12, 0.12, 0, 0.32, -3.32, C.cream, 0),
    ball(0.13, 1.75, 0.1, -3.32, C.sun),
    ball(0.13, 1.35, 0.1, -3.32, C.red),
    ...[-0.45, 0.45].map((lean) =>
      paint(
        new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6).translate(0, 0.75, 0).rotateZ(lean).translate(1.1, 3.1, -4.3),
        C.ink,
        0,
      ),
    ),
    ball(0.1, 1.1 - 0.65, 4.45, -4.3, C.red),
    ball(0.1, 1.1 + 0.65, 4.45, -4.3, C.red),
    ball(0.2, 1.1, 3.1, -4.3, C.cream),
  );
  scene.add(mesh(parts));

  const face = new THREE.Group();
  face.position.set(0, 2, -3.25);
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
      // a knotted bandana
      paint(new THREE.CylinderGeometry(0.27, 0.34, 0.15, 20).translate(0, 1.52, 0), C.grape, 0.03),
      box(0.5, 0.09, 0.03, -0.5, 1.5, 0.08, C.grape, 0.03),
      box(0.42, 0.09, 0.03, -0.45, 1.38, -0.06, C.grape, 0.03),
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
  runner.position.set(-1.1, 3.17, -4);
  runner.scale.setScalar(0.85);
  scene.add(runner);

  return { spots, eyes, mouth, runner, body, legs, arms };
}
