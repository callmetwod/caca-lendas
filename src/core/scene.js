// Cena, câmera e luzes.
import * as THREE from 'three';

/* ---------- cena ---------- */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1016);
scene.fog = new THREE.Fog(0x0b1016, 11, 25);
const camera = new THREE.PerspectiveCamera(26, 1, 2, 80);

const ceu = new THREE.HemisphereLight(0x7d96b8, 0x2a1a14, 2.2);
scene.add(ceu);
const moon = new THREE.DirectionalLight(0x9db9e8, 2.3);
moon.position.set(-4, 8, 3);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 22 });
scene.add(moon);
const rim = new THREE.DirectionalLight(0xc4503a, 2.4);
rim.position.set(5, 3, -6);
scene.add(rim);
const key = new THREE.PointLight(0xffd9b0, 5, 5.5, 1.6);
scene.add(key);
const fire = new THREE.PointLight(0xff8a35, 14, 9, 1.8);
fire.position.set(-2.1, 1.1, -1.2);
scene.add(fire);

export { camera, ceu, fire, key, moon, rim, scene };
