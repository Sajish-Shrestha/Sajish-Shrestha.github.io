// Splats: a small pool of blobs that is reused, so nothing is created while playing.
import * as THREE from 'three';
import { C } from './settings.js';
import { ink, steps, T } from './shapes.js';

export function buildGoo(scene) {
  const gooColors = {
    bug: C.lime,
    bug2: C.aqua,
    tank: C.hot,
    dented: C.hot,
    gold: C.sun,
    gift: C.white,
    boss: C.grape,
  };
  const gooMasters = Object.fromEntries(
    [...new Set(Object.values(gooColors))].map((c) => [
      c,
      new THREE.MeshToonMaterial({ color: c, gradientMap: steps }),
    ]),
  );
  const gooShape = new THREE.SphereGeometry(0.16, 8, 6),
    gooLine = new THREE.SphereGeometry(0.2, 8, 6);
  const goo = Array.from({ length: 36 }, () => {
    const m = new THREE.Mesh(gooShape, ink);
    m.add(new THREE.Mesh(gooLine, ink));
    m.visible = false;
    scene.add(m);
    return { m, vx: 0, vy: 0, vz: 0, life: 0 };
  });
  let nextGoo = 0;
  const splat = (x, y, z, color, n) => {
    for (let i = 0; i < n; i++) {
      const g = goo[nextGoo++ % goo.length],
        a = Math.random() * T,
        v = 2 + Math.random() * 3;
      g.m.material = gooMasters[color];
      g.m.position.set(x, y, z);
      g.vx = Math.cos(a) * v;
      g.vz = Math.sin(a) * v;
      g.vy = 3 + Math.random() * 4;
      g.life = 0.7;
      g.m.visible = true;
    }
  };
  const moveGoo = (dt) => {
    for (const g of goo)
      if (g.life > 0) {
        g.life -= dt;
        g.vy -= 18 * dt;
        g.m.position.x += g.vx * dt;
        g.m.position.y += g.vy * dt;
        g.m.position.z += g.vz * dt;
        g.m.scale.setScalar(Math.max(0.01, Math.min(1, g.life * 3)));
        if (g.life <= 0) g.m.visible = false;
      }
  };
  return { gooColors, splat, moveGoo };
}
