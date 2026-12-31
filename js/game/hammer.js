import * as THREE from 'three';
import { C } from './settings.js';
import { paint, mesh } from './shapes.js';

// The grip is the origin and the head points left.
export function buildHammer(scene) {
  const hammer = new THREE.Group();
  hammer.add(
    mesh([
      paint(new THREE.CylinderGeometry(0.11, 0.13, 1.7, 10).rotateZ(Math.PI / 2).translate(-0.8, 0, 0), C.sun),
      paint(new THREE.CylinderGeometry(0.5, 0.5, 1, 20).translate(-1.75, 0, 0), C.hot),
      paint(new THREE.CylinderGeometry(0.58, 0.58, 0.24, 20).translate(-1.75, 0.5, 0), C.aqua),
      paint(new THREE.CylinderGeometry(0.58, 0.58, 0.24, 20).translate(-1.75, -0.5, 0), C.aqua),
    ]),
  );
  scene.add(hammer);
  return hammer;
}
