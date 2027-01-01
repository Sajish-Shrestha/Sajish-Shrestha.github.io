// The messy bedroom around the game: tatami floor, window, futon, and everything nobody put away.
import * as THREE from 'three';
import { C } from './settings.js';
import { steps, paint, mesh, ball, box, disc, place, cutout, T } from './shapes.js';

const FLOOR = -1.9,
  WALL = -6;

const picture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// --- Painted pictures
const tatami = () =>
  picture(2048, 1024, (g, w, h) => {
    const mat = (x, y, a, b, shade) => {
      g.fillStyle = shade;
      g.fillRect(x, y, a, b);
      g.strokeStyle = 'rgba(120,110,40,.16)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (let k = 5; k < (a > b ? b : a); k += 6)
        a > b ? (g.moveTo(x, y + k), g.lineTo(x + a, y + k)) : (g.moveTo(x + k, y), g.lineTo(x + k, y + b));
      g.stroke();
      g.fillStyle = '#2f6b5a';
      if (a > b) (g.fillRect(x, y, a, 9), g.fillRect(x, y + b - 9, a, 9));
      else (g.fillRect(x, y, 9, b), g.fillRect(x + a - 9, y, 9, b));
      g.strokeStyle = '#1f0d2e';
      g.lineWidth = 3;
      g.strokeRect(x, y, a, b);
    };
    const s = 128;
    for (let y = -1; y < 8; y++)
      for (let x = -2; x < 17; x++) {
        const k = (((x + y) % 4) + 4) % 4; // a pinwheel-free herringbone of 2 by 1 mats
        if (k === 0) mat(x * s, y * s, s * 2, s, '#e3cf7f');
        if (k === 2) mat(x * s, y * s, s, s * 2, '#d9c470');
      }
    // afternoon light from the window
    g.fillStyle = 'rgba(255,244,190,.5)';
    for (const x of [0.46, 0.57, 0.74, 0.85]) {
      g.beginPath();
      g.moveTo(w * x, 0);
      g.lineTo(w * (x + 0.085), 0);
      g.lineTo(w * (x - 0.03), h * 0.9);
      g.lineTo(w * (x - 0.115), h * 0.9);
      g.fill();
    }
  });
const evening = () =>
  picture(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4fa8f0');
    sky.addColorStop(0.45, '#ffb37a');
    sky.addColorStop(0.8, '#ffe08a');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff6cf';
    g.beginPath();
    g.arc(w * 0.13, h * 0.5, 52, 0, T);
    g.fill();
    const cloud = (x, y, s) => {
      for (const [color, drop] of [
        ['#f59bb0', 9],
        ['#fff', 0],
      ]) {
        g.fillStyle = color;
        g.beginPath();
        for (const [a, b, r] of [
          [-70, 0, 34],
          [-25, -24, 46],
          [32, -14, 40],
          [78, 4, 28],
        ]) {
          g.moveTo(x + a * s, y + b * s + drop);
          g.arc(x + a * s, y + b * s + drop, r * s, 0, T);
        }
        g.rect(x - 100 * s, y + drop, 205 * s, 30 * s);
        g.fill();
      }
    };
    cloud(w * 0.27, h * 0.2, 1);
    cloud(w * 0.9, h * 0.28, 1.15);
    cloud(w * 0.58, h * 0.13, 0.8);
    // Kathmandu: snowy mountains, then pagodas and brick houses
    const range = (points, color) => {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, h);
      for (const [x, y] of points) g.lineTo(w * x, h * y);
      g.lineTo(w, h);
      g.fill();
    };
    range(
      [
        [0, 0.62],
        [0.1, 0.5],
        [0.19, 0.58],
        [0.3, 0.36],
        [0.4, 0.55],
        [0.5, 0.45],
        [0.62, 0.58],
        [0.76, 0.32],
        [0.88, 0.52],
        [1, 0.42],
      ],
      '#a58fd6',
    );
    g.fillStyle = '#fff';
    for (const [x, y, r] of [
      [0.1, 0.5, 0.5],
      [0.3, 0.36, 1],
      [0.5, 0.45, 0.6],
      [0.76, 0.32, 1],
    ]) {
      const a = 62 * r,
        b = 56 * r;
      g.beginPath();
      g.moveTo(w * x, h * y);
      for (const [u, v] of [
        [-0.9, 1],
        [-0.45, 0.75],
        [-0.15, 1.15],
        [0.2, 0.75],
        [0.55, 1.1],
        [0.85, 0.9],
      ])
        g.lineTo(w * x + u * a, h * y + v * b);
      g.fill();
    }
    const pagoda = (x, base, s, color, tiers = 3) => {
      g.fillStyle = color;
      for (let i = 0; i < tiers; i++) {
        const half = (74 - i * 20) * s,
          y = base - i * 50 * s;
        g.fillRect(x - half * 0.5, y - 30 * s, half, 34 * s);
        g.beginPath();
        g.moveTo(x - half, y - 22 * s);
        g.lineTo(x - half * 0.45, y - 54 * s);
        g.lineTo(x + half * 0.45, y - 54 * s);
        g.lineTo(x + half, y - 22 * s);
        g.fill();
      }
      g.fillRect(x - 3 * s, base - tiers * 50 * s - 38 * s, 6 * s, 50 * s);
    };
    pagoda(w * 0.2, h * 0.86, 1.15, '#a8447a');
    pagoda(w * 0.83, h * 0.84, 1.25, '#a8447a');
    pagoda(w * 0.95, h * 0.86, 0.8, '#a8447a', 2);
    for (let x = -10, i = 0; x < w; i++) {
      const a = 60 + ((i * 47) % 46),
        b = 70 + ((i * 31) % 44);
      g.fillStyle = i % 2 ? '#7b3f86' : '#8d4a8f';
      g.fillRect(x, h - b, a + 2, b);
      g.fillStyle = '#ffd98a';
      for (let k = 12; k < a - 14; k += 24) if ((i + k) % 5) g.fillRect(x + k, h - b + 16, 11, 15);
      x += a;
    }
    g.strokeStyle = '#4b2a66';
    g.lineWidth = 3;
    for (const y of [0.42, 0.47]) {
      g.beginPath();
      g.moveTo(0, h * y);
      g.quadraticCurveTo(w * 0.5, h * (y + 0.14), w, h * (y - 0.04));
      g.stroke();
    }
  });
const poster = (paper, draw) =>
  picture(360, 512, (g, w, h) => {
    g.fillStyle = paper;
    g.fillRect(0, 0, w, h);
    draw(g, w, h);
    g.strokeStyle = '#1f0d2e';
    g.lineWidth = 14;
    g.strokeRect(0, 0, w, h);
  });

// --- Things lying around
const star = (size, color = C.steel) => {
  const points = Array.from({ length: 8 }, (_, i) => {
    const r = i % 2 ? 0.16 : 0.5,
      a = (i / 8) * T;
    return [Math.cos(a) * r * size, Math.sin(a) * r * size];
  });
  return [
    cutout(points, 0.05, color, 0.03),
    paint(
      new THREE.CylinderGeometry(0.07 * size, 0.07 * size, 0.08, 10).rotateX(Math.PI / 2).translate(0, 0, 0.04),
      C.ink,
      0,
    ),
  ];
};
const scroll = (color, open = 0) => [
  paint(new THREE.CylinderGeometry(0.17, 0.17, 1.2, 14).rotateZ(Math.PI / 2).translate(0, 0.17, 0), C.cream),
  paint(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 14).rotateZ(Math.PI / 2).translate(0, 0.17, 0), color, 0),
  ...[-0.68, 0.68].map((x) =>
    paint(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 10).rotateZ(Math.PI / 2).translate(x, 0.17, 0), color),
  ),
  ...(open
    ? [
        box(1.1, 0.03, open, 0, 0.03, open / 2, C.cream, 0.03),
        ...Array.from({ length: Math.floor(open / 0.22) - 1 }, (_, i) =>
          box(0.3 + ((i * 37) % 50) / 100, 0.02, 0.06, -0.1, 0.055, 0.35 + i * 0.22, C.ink, 0),
        ),
      ]
    : []),
];
const cup = (color, lid = true) => [
  paint(new THREE.CylinderGeometry(0.34, 0.25, 0.68, 18).translate(0, 0.34, 0), C.white),
  paint(new THREE.CylinderGeometry(0.327, 0.277, 0.36, 18).translate(0, 0.36, 0), color, 0),
  disc(0.31, 0.03, 0, 0.68, 0, lid ? C.cream : C.broth),
  ...(lid
    ? []
    : [-0.05, 0.09].map((x) =>
        paint(new THREE.CylinderGeometry(0.022, 0.022, 1, 5).rotateZ(-0.5).translate(x + 0.12, 0.95, 0), C.bark, 0.015),
      )),
];
const can = (color) => [disc(0.17, 0.52, 0, 0.26, 0, color, 0.03), disc(0.14, 0.03, 0, 0.53, 0, C.steel)];
const books = (colors) =>
  colors.flatMap((color, i) =>
    place(
      [box(1, 0.2, 0.72, 0, 0.1, 0, color), box(0.96, 0.13, 0.06, 0.03, 0.1, 0.35, C.white, 0)],
      ((i * 7) % 3) * 0.05 - 0.05,
      i * 0.2,
      0,
      1,
      ((i * 5) % 4) * 0.13 - 0.2,
    ),
  );
const shirt = (color, mark) => [
  ...place(
    [
      cutout(
        [
          [-0.45, -0.75],
          [0.45, -0.72],
          [0.47, 0.2],
          [0.72, -0.02],
          [0.98, 0.3],
          [0.5, 0.75],
          [0.2, 0.78],
          [0, 0.66],
          [-0.2, 0.78],
          [-0.5, 0.75],
          [-0.98, 0.3],
          [-0.72, 0],
          [-0.47, 0.22],
        ],
        0.1,
        color,
      ),
      ...mark,
    ],
    0,
    0.02,
    0,
    1,
    0,
    -Math.PI / 2,
  ),
];
const sock = (color) => [
  paint(new THREE.CapsuleGeometry(0.13, 0.4, 4, 10).translate(0, 0.3, 0), color),
  paint(new THREE.CapsuleGeometry(0.13, 0.25, 4, 10).rotateZ(Math.PI / 2).translate(0.14, 0.06, 0), color),
  paint(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 12).translate(0, 0.52, 0), C.white, 0.02),
];
const paperBall = (r) => [paint(new THREE.IcosahedronGeometry(r, 0), C.white)];
const duck = () => [
  paint(new THREE.SphereGeometry(0.34, 16, 12).scale(1.2, 0.8, 1).translate(0, 0.27, 0), C.sun),
  ball(0.24, 0.2, 0.68, 0, C.sun),
  paint(new THREE.ConeGeometry(0.1, 0.22, 8).rotateZ(-Math.PI / 2).translate(0.5, 0.65, 0), C.hot),
  ball(0.045, 0.34, 0.77, 0.14, C.ink, 0),
  ball(0.045, 0.34, 0.77, -0.14, C.ink, 0),
];
const gamepad = () => [
  paint(
    new THREE.CapsuleGeometry(0.24, 0.6, 6, 14)
      .rotateZ(Math.PI / 2)
      .scale(1, 0.7, 1.1)
      .translate(0, 0.18, 0),
    C.navy,
  ),
  ...[-0.4, 0.4].map((x) =>
    paint(new THREE.SphereGeometry(0.22, 12, 10).scale(1, 0.75, 1.5).translate(x, 0.16, 0.2), C.navy),
  ),
  box(0.22, 0.05, 0.07, -0.3, 0.36, 0, C.white, 0),
  box(0.07, 0.05, 0.22, -0.3, 0.36, 0, C.white, 0),
  ball(0.055, 0.24, 0.35, 0.03, C.red, 0),
  ball(0.055, 0.38, 0.35, -0.06, C.lime, 0),
];
// asleep on a cushion
const cat = () => [
  paint(new THREE.SphereGeometry(0.95, 20, 10).scale(1.15, 0.22, 1), C.grape),
  paint(new THREE.SphereGeometry(0.62, 20, 14).scale(1.2, 0.72, 0.95).translate(0, 0.5, 0), 0x6b6f86),
  paint(new THREE.SphereGeometry(0.38, 18, 12).scale(1.1, 0.9, 1).translate(0.45, 0.62, 0.38), 0x6b6f86),
  ...[0.2, 0.68].map((x) => paint(new THREE.ConeGeometry(0.13, 0.26, 4).translate(x, 1, 0.34), 0x6b6f86)),
  ...[0.3, 0.6].map((x) => box(0.14, 0.03, 0.03, x, 0.66, 0.76, C.ink, 0)),
  ball(0.045, 0.45, 0.58, 0.77, C.pink, 0),
  paint(
    new THREE.TorusGeometry(0.62, 0.11, 8, 18, 2.4)
      .rotateX(Math.PI / 2)
      .scale(1.15, 1, 1)
      .translate(0, 0.28, 0.1),
    0x6b6f86,
  ),
];
const plant = () => [
  paint(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 16).translate(0, 0.3, 0), C.red),
  disc(0.36, 0.03, 0, 0.6, 0, C.bark),
  ...[0, 1, 2, 3, 4, 5].map((i) =>
    paint(
      new THREE.SphereGeometry(0.5, 10, 8)
        .scale(0.3, 1.1, 0.12)
        .translate(0, 0.5, 0)
        .rotateX(0.35 + (i % 2) * 0.35)
        .rotateY((i / 6) * T)
        .translate(0, 0.65, 0),
      i % 2 ? C.leaf : 0x3d9a55,
    ),
  ),
];
const futon = () => {
  const blanket = new THREE.BoxGeometry(3, 0.5, 3.1, 14, 1, 14);
  const p = blanket.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    if (p.getY(i) > 0) p.setY(i, 0.35 + Math.sin(x * 2.6 + z) * 0.16 + Math.sin(z * 3.1 - x) * 0.12);
    p.setX(i, x + Math.sin(z * 2.2) * 0.2);
  }
  blanket.computeVertexNormals();
  return [
    box(3.3, 0.35, 5.2, 0, 0.18, 0, C.white),
    paint(
      new THREE.SphereGeometry(0.7, 18, 12).scale(1.45, 0.42, 0.8).rotateY(0.25).translate(0.1, 0.6, -1.9),
      C.cream,
    ),
    place([paint(blanket, C.navy)], 0.25, 0.55, 0.75, 1, 0.12)[0],
  ];
};

export function buildRoom(scene) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 22).rotateX(-Math.PI / 2),
    new THREE.MeshToonMaterial({ map: tatami(), gradientMap: steps }),
  );
  floor.position.set(-5, FLOOR, WALL + 11);
  floor.receiveShadow = true;
  scene.add(floor);

  const flat = (texture, w, h, x, y, z, lean = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture }));
    m.position.set(x, y, z);
    m.rotation.z = lean;
    scene.add(m);
    return m;
  };
  flat(evening(), 8.6, 4.5, 0.4, 1.45, WALL + 0.02);
  flat(
    poster('#ffd24a', (g, w, h) => {
      g.fillStyle = '#f2452f';
      g.beginPath();
      g.arc(w / 2, h * 0.42, 128, 0, T);
      g.fill();
      g.fillStyle = '#1f0d2e';
      g.beginPath();
      for (let i = 0; i < 8; i++)
        g.lineTo(
          w / 2 + Math.cos((i * T) / 8 + 0.3) * (i % 2 ? 34 : 112),
          h * 0.42 + Math.sin((i * T) / 8 + 0.3) * (i % 2 ? 34 : 112),
        );
      g.fill();
      g.fillRect(40, h * 0.77, w - 80, 30);
      g.fillRect(90, h * 0.87, w - 180, 20);
    }),
    1.15,
    1.64,
    5.75,
    2.2,
    WALL + 0.03,
    -0.06,
  );

  const parts = [];
  const add = (list, ...where) => parts.push(...place(list, ...where));
  const ground = (list, x, z, scale, turn) => add(list, x, FLOOR, z, scale, turn);

  // window frame, rail, curtains and skirting board
  for (const y of [-0.75, 3.7]) add([box(8.9, 0.2, 0.25, 0, 0, 0, C.wood)], 0.4, y, WALL + 0.1);
  for (const x of [-3.9, 0.4, 4.7]) add([box(0.2, 4.6, 0.22, 0, 0, 0, C.wood)], x, 1.48, WALL + 0.1);
  for (const [side, tilt] of [
    [-3.75, 0.03],
    [4.6, -0.04],
  ])
    for (let i = 0; i < 4; i++)
      add(
        [paint(new THREE.CylinderGeometry(0.17, 0.24, 4.3, 10), i % 2 ? C.hot : 0xff8a4a)],
        side + (i - 1.5) * 0.3,
        1.5,
        WALL + 0.4,
        1,
        0,
        0,
        tilt * (i - 1),
      );
  add([box(44, 0.35, 0.2, 0, 0, 0, C.bark)], -5, FLOOR + 0.17, WALL + 0.1);

  // left of the table, where most of the mess is
  ground(futon(), -13.2, -2.9, 1, 0.1);
  ground(cat(), -6.9, -3.6, 1.05, 0.15);
  ground(
    shirt(C.pink, [
      cutout(
        [
          [-0.2, -0.2],
          [0.2, -0.2],
          [0, 0.2],
        ],
        0.13,
        C.white,
        0,
      ),
    ]),
    -5.5,
    -1.3,
    1.15,
    0.6,
  );
  ground(books([C.red, C.teal, C.sun, C.grape, C.navy]), -5.2, -4.5, 1.1, 0.3);
  ground(cup(C.red), -5.15, 0.55, 1, 0.3);
  ground(cup(C.teal), -5.85, 0.8, 1, 0.3);
  add(cup(C.sun, false), -5.5, FLOOR + 0.69, 0.66, 1, 0.3);
  ground(scroll(C.red, 1.9), -7.2, 0.9, 1, 0.7);
  ground(scroll(C.grape), -6.3, 2, 1, -0.4);
  ground(gamepad(), -7.5, 2.75, 1.1, 0.35);
  ground(shirt(C.aqua, []), -9.3, 1.5, 1.1, -0.5);
  ground(sock(C.pink), -8.3, -0.3, 1, 0.4);
  ground(sock(C.lime), -10.9, 2.2, 1, 2);
  ground(duck(), -5.2, 2.5, 0.95, -0.5);
  ground(can(C.lime), -4.7, 3.1);
  ground(books([C.pink, C.aqua]), -11.6, 1.1, 1, -0.5);
  for (const [x, z, r] of [
    [-8.9, 2.9, 0.22],
    [-6.5, -0.4, 0.2],
    [-4.55, -2.4, 0.22],
    [-10, -0.2, 0.2],
    [4.55, 1.6, 0.2],
    [-10.2, 3.2, 0.2],
  ])
    add(paperBall(r), x, FLOOR + r * 0.8, z, 1, x, z);
  add(star(1), -8.6, FLOOR + 0.08, 0.6, 0.9, 0.4, -Math.PI / 2);

  // right of the table and around the television
  ground(plant(), 4.35, -4.3, 1.15, 0.4);
  ground(scroll(C.teal, 1.2), 4.9, -1.6, 1, -0.5);
  ground(cup(C.red, false), 4.7, 0.3, 1, 0.6);
  ground(can(C.red), 5.3, 0.9);
  ground(books([C.navy, C.hot, C.cream]), 5.4, -3.3, 1, -0.3);
  ground(sock(C.sun), 4.9, 2.4, 1, 2.6);
  add(sock(C.pink), -2.1, -0.35, -3.15, 1, 0, 0, 2.9);
  // practice stars that hit everything but the target
  add(star(1.1), 2.45, 3.05, -3.85, 0.75, 0.5, 0, 0.3);
  add(star(1.2), -5.3, 2.9, WALL + 0.1, 0.8, 0.5, 0, 0.5);
  add(star(1.2), 6.5, 3.2, WALL + 0.1, 0.8, 0.4, 0, 0.1);
  scene.add(mesh(parts));

  // dust in the sunlight
  const n = 46,
    dust = new THREE.BufferGeometry(),
    at = new Float32Array(n * 3);
  for (let i = 0; i < n; i++)
    at.set([(Math.random() - 0.62) * 15, Math.random() * 5 - 1.4, Math.random() * 7 - 5], i * 3);
  dust.setAttribute('position', new THREE.BufferAttribute(at, 3));
  const motes = new THREE.Points(
    dust,
    new THREE.PointsMaterial({ color: 0xfff6c8, size: 0.07, transparent: true, opacity: 0.8 }),
  );
  scene.add(motes);
  return (clock) => {
    motes.position.set(Math.sin(clock * 0.2) * 0.5, Math.sin(clock * 0.31) * 0.35, 0);
  };
}
