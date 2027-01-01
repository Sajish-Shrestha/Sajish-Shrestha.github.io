// Toon shading, ink outlines and the simple shapes everything is built from.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { C } from './settings.js';

export const steps = new THREE.DataTexture(new Uint8Array([130, 205, 255]), 3, 1, THREE.RedFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter;
steps.needsUpdate = true;
export const material = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
export const ink = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
export const paint = (geometry, color, line = 0.045) => {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const c = new THREE.Color(color),
    n = g.attributes.position.count,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  g.userData.line = line;
  return g;
};
// a slightly fatter copy, drawn inside out, shows as the outline
const outline = (g) => {
  let o = new THREE.BufferGeometry();
  o.setAttribute('position', g.attributes.position.clone());
  o = mergeVertices(o, 1e-3);
  o.computeVertexNormals();
  const p = o.attributes.position,
    n = o.attributes.normal;
  for (let i = 0; i < p.count; i++)
    p.setXYZ(
      i,
      p.getX(i) + n.getX(i) * g.userData.line,
      p.getY(i) + n.getY(i) * g.userData.line,
      p.getZ(i) + n.getZ(i) * g.userData.line,
    );
  return o;
};
export const mesh = (parts) => {
  const m = new THREE.Mesh(mergeGeometries(parts), material);
  m.castShadow = m.receiveShadow = true;
  const lined = parts.filter((g) => g.userData.line);
  if (lined.length) m.add(new THREE.Mesh(mergeGeometries(lined.map(outline)), ink));
  return m;
};
export const ball = (r, x, y, z, color, line) =>
  paint(new THREE.SphereGeometry(r, 14, 10).translate(x, y, z), color, line);
export const eye = (r, x, y, z) => [ball(r, x, y, z, C.white), ball(r * 0.5, x + r * 0.12, y, z + r * 0.62, C.ink, 0)]; // looks at the visitor
export const box = (w, h, d, x, y, z, color, line) =>
  paint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), color, line);
// moves a list of shapes: position, size, then turn (y), tip (x) and lean (z)
export const place = (list, x, y, z, scale = 1, turn = 0, tip = 0, lean = 0) => {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, turn, lean, 'YXZ')),
    new THREE.Vector3(scale, scale, scale),
  );
  return list.map((g) => g.applyMatrix4(m));
};
// a flat shape from [x, y] points, standing up with the given thickness
export const cutout = (points, depth, color, line) =>
  paint(
    new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), {
      depth,
      bevelEnabled: false,
    }),
    color,
    line,
  );
export const T = Math.PI * 2;
export const slab = (w, d, r, h, y, color, line) => {
  const a = w / 2,
    b = d / 2,
    p = new THREE.Shape();
  p.moveTo(-a + r, -b)
    .lineTo(a - r, -b)
    .quadraticCurveTo(a, -b, a, -b + r)
    .lineTo(a, b - r)
    .quadraticCurveTo(a, b, a - r, b)
    .lineTo(-a + r, b)
    .quadraticCurveTo(-a, b, -a, b - r)
    .lineTo(-a, -b + r)
    .quadraticCurveTo(-a, -b, -a + r, -b);
  return paint(
    new THREE.ExtrudeGeometry(p, { depth: h, bevelEnabled: false, curveSegments: 8 })
      .rotateX(-Math.PI / 2)
      .translate(0, y, 0),
    color,
    line,
  );
};
export const disc = (r, h, x, y, z, color, line = 0) =>
  paint(new THREE.CylinderGeometry(r, r, h, 36).translate(x, y, z), color, line);
