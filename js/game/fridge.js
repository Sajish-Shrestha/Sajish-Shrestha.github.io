// The fridge. Every game in it is a ramen cup with the game's picture on the side.
import * as THREE from 'three';
import { C } from './settings.js';
import { steps, paint, mesh, ball, box, disc, place } from './shapes.js';

const AT = new THREE.Vector3(-6.9, -1.9, -4.7); // middle of the bottom of the fridge
const W = 3.3,
  H = 6.5,
  D = 1.9;
const ROWS = [3, 2, 1]; // cups on each shelf, from the top
const COLORS = [C.red, C.hot, C.grape, C.teal, C.pink, C.lime];
export const SERVED = { x: -6.9, y: -0.35, z: 1.4, size: 1.9, rim: 0.69 }; // where a picked cup ends up

// the picture that goes around a cup: the trailer's poster, or the drawing when there is no poster
function picture(article, onReady) {
  const texture = new THREE.Texture();
  texture.colorSpace = THREE.SRGBColorSpace;
  const image = new Image();
  image.onload = () => {
    const label = 1.43,
      shape = image.width / image.height;
    if (shape > label) {
      texture.repeat.x = label / shape;
      texture.offset.x = (1 - texture.repeat.x) / 2;
    } else {
      texture.repeat.y = shape / label;
      texture.offset.y = 0.57; // tall posters have their title near the top
    }
    texture.image = image;
    texture.needsUpdate = true;
    onReady();
  };
  const poster = article.querySelector('video')?.poster;
  if (poster) image.src = poster;
  else {
    const drawing = article.querySelector('svg').cloneNode(true);
    drawing.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    drawing.setAttribute('width', 640);
    drawing.setAttribute('height', 360);
    drawing.insertAdjacentHTML('afterbegin', '<rect width="640" height="360" fill="#8fd8ff" />');
    image.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(drawing));
  }
  return texture;
}

export function buildFridge(scene, articles, onReady) {
  const top = AT.y + H;
  const shelfY = [AT.y + 4.25, AT.y + 2.55, AT.y + 0.85];
  const parts = [
    box(W, H, 0.15, 0, H / 2, -D / 2, 0xdff3ff),
    box(0.2, H, D, -W / 2, H / 2, 0, C.sun),
    box(0.2, H, D, W / 2, H / 2, 0, C.sun),
    box(W + 0.2, 0.25, D, 0, H, 0, C.sun),
    box(W + 0.2, 0.7, D, 0, 0.35, 0, C.sun),
    ...shelfY.map((y) => box(W - 0.25, 0.08, D - 0.2, 0, y - AT.y - 0.05, 0, C.white, 0.03)),
    // things on top
    box(1.1, 0.5, 0.8, -0.7, H + 0.38, 0, C.hot),
    box(0.3, 0.52, 0.82, -0.7, H + 0.38, 0, C.cream, 0),
    ball(0.3, 0.7, H + 0.4, 0.1, C.lime),
  ];
  const shell = mesh(place(parts, AT.x, AT.y, AT.z));
  scene.add(shell);

  // the door swings on its left edge
  const door = new THREE.Group();
  door.position.set(AT.x - W / 2 - 0.1, AT.y, AT.z + D / 2);
  const note = (w, h, x, y, color, lean) =>
    place(
      [box(w, h, 0.03, 0, 0, 0, color, 0.02), ball(0.07, 0, h * 0.4, 0.04, C.red, 0.02)],
      x,
      y,
      0.24,
      1,
      0,
      0,
      lean,
    );
  door.add(
    mesh([
      box(W + 0.2, H - 0.75, 0.22, (W + 0.2) / 2, H / 2 + 0.45, 0.1, C.sun),
      box(W - 0.1, H - 1.1, 0.05, (W + 0.2) / 2, H / 2 + 0.45, -0.03, 0xdff3ff, 0),
      box(0.14, 1.5, 0.16, W - 0.15, 3.4, 0.32, C.steel),
      ...note(0.75, 0.9, 0.9, 4.6, C.white, 0.08),
      ...note(0.55, 0.55, 1.75, 5.1, C.aqua, -0.12),
      ...note(0.6, 0.6, 1.1, 3.3, C.pink, -0.06),
      // racks on the inside
      ...[1.5, 3.4].flatMap((y) => [
        box(W - 0.5, 0.35, 0.4, (W + 0.2) / 2, y, -0.25, C.white, 0.03),
        ...[-0.9, -0.3, 0.35, 0.95].map((x, i) =>
          disc(
            0.17,
            0.75,
            (W + 0.2) / 2 + x,
            y + 0.4,
            -0.25,
            [C.red, C.lime, C.white, C.hot][(i + Math.round(y)) % 4],
            0.03,
          ),
        ),
      ]),
    ]),
  );
  scene.add(door);

  const glow = new THREE.PointLight(0xe8f6ff, 0, 9, 1.2);
  glow.position.set(AT.x, AT.y + 4, AT.z + 2.4);
  scene.add(glow);

  const cups = articles.map((article, i) => {
    let row = 0,
      n = i;
    while (n >= ROWS[row] && row < ROWS.length - 1) n -= ROWS[row++];
    const node = new THREE.Group();
    node.add(
      mesh([
        paint(new THREE.CylinderGeometry(0.34, 0.25, 0.68, 22).translate(0, 0.34, 0), C.white),
        paint(new THREE.CylinderGeometry(0.335, 0.277, 0.44, 22).translate(0, 0.36, 0), COLORS[i % COLORS.length], 0),
        paint(new THREE.TorusGeometry(0.34, 0.025, 6, 26).rotateX(Math.PI / 2).translate(0, 0.68, 0), C.white, 0.012),
        disc(0.3, 0.02, 0, 0.66, 0, C.broth),
        paint(new THREE.TorusGeometry(0.17, 0.02, 5, 16, 4).rotateX(Math.PI / 2).translate(0, 0.675, 0), C.noodle, 0),
        paint(new THREE.TorusGeometry(0.23, 0.02, 5, 18, 3).rotateX(Math.PI / 2).translate(0, 0.675, 0), C.noodle, 0),
      ]),
    );
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.339, 0.281, 0.42, 20, 1, true, -1, 2).translate(0, 0.36, 0),
      new THREE.MeshToonMaterial({ map: picture(article, onReady), gradientMap: steps }),
    );
    node.add(label);
    const lid = new THREE.Group();
    lid.position.set(0, 0.7, -0.33);
    lid.add(
      mesh([
        disc(0.345, 0.02, 0, 0, 0.33, C.cream, 0.015),
        box(0.16, 0.02, 0.14, 0, 0, 0.7, C.cream, 0.015),
        disc(0.16, 0.01, 0, 0.018, 0.33, COLORS[i % COLORS.length]),
      ]),
    );
    node.add(lid);
    const x = AT.x + (n - (ROWS[row] - 1) / 2) * 1.02,
      home = new THREE.Vector3(x, shelfY[row], AT.z + 0.35);
    node.position.copy(home);
    node.scale.setScalar(1.25);
    scene.add(node);
    return {
      id: article.id,
      name: article.querySelector('h3').textContent,
      other: article.classList.contains('ktm'),
      node,
      lid,
      home,
      out: 0,
      hop: 0,
    };
  });

  let open = 0;
  const go = new THREE.Vector3(SERVED.x, SERVED.y, SERVED.z);
  const ease = (k) => k * k * (3 - 2 * k);
  // wanted: how far the door should be open, and the cup that should be on show
  const move = (dt, clock, wanted, picked, hovered, instant) => {
    const near = (a, b, speed) => (instant ? b : THREE.MathUtils.damp(a, b, speed, dt));
    open = near(open, wanted, 5);
    door.rotation.y = -open * 1.95;
    glow.intensity = open * 9;
    for (const cup of cups) {
      const on = cup.id === picked;
      cup.out = instant ? +on : THREE.MathUtils.clamp(cup.out + (on ? dt : -dt) * 1.25, 0, 1);
      cup.hop = near(cup.hop, cup.id === hovered && !on ? 1 : 0, 12);
      const k = ease(cup.out);
      cup.node.position.lerpVectors(cup.home, go, k);
      cup.node.position.y += Math.sin(k * Math.PI) * 0.6 + cup.hop * (0.1 + Math.abs(Math.sin(clock * 9)) * 0.1);
      cup.node.scale.setScalar(THREE.MathUtils.lerp(1.25, SERVED.size, k));
      cup.node.rotation.y = k * Math.PI * 2;
      cup.lid.rotation.x = -ease(Math.max(0, cup.out * 2 - 1)) * 1.9;
    }
  };
  return { cups, move, box: [AT.x, AT.y + H / 2, AT.z + 0.2, W + 0.3, H + 0.8, D + 0.6], top };
}
