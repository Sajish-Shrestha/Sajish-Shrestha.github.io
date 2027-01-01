import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh } from './shapes.js';

// The bug mallet. The grip is the origin and the head points left.
export function buildHammer(scene) {
  const hammer = new THREE.Group();
  hammer.add(
    mesh([
      paint(new THREE.CylinderGeometry(0.11, 0.13, 1.7, 10).rotateZ(Math.PI / 2).translate(-0.8, 0, 0), C.wood),
      ...[-0.15, -0.35, -0.55].map((x) =>
        paint(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10).rotateZ(Math.PI / 2).translate(x, 0, 0), C.red, 0),
      ),
      paint(new THREE.CylinderGeometry(0.5, 0.5, 1, 20).translate(-1.75, 0, 0), C.cream),
      ...[0.5, -0.5].map((y) =>
        paint(new THREE.CylinderGeometry(0.6, 0.6, 0.2, 10, 1).translate(-1.75, y, 0), C.white),
      ),
      // a big pink X marks the business end
      ...[0.12, 0.12 + Math.PI / 2].map((turn) =>
        paint(new THREE.BoxGeometry(0.8, 0.06, 0.18).rotateY(turn).translate(-1.75, 0.62, 0), C.pink, 0),
      ),
    ]),
  );
  scene.add(hammer);
  return hammer;
}
