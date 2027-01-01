// Laço principal.
// a ordem abaixo define a ordem de montagem da cena (o sorteio usa semente fixa)
import './core/renderer.js';
import './core/state.js';
import './core/toolkit.js';
import './core/scene.js';
import './world/scenery.js';
import './models/hunter.js';
import './models/saci.js';
import './anim/poses.js';
import './anim/hunter.js';
import './anim/saci.js';
import './anim/actor.js';
import './game/actors.js';
import './game/feras.js';
import './fx/particles.js';
import './fx/events.js';
import { updateTiro } from './fx/tiro.js';
import './fx/trails.js';
import './render/pixel.js';
import './ui/ui.js';
import './game/confronto.js';

import { V, rnd } from './core/toolkit.js';
import { estado } from './core/state.js';
import { Z, runScript } from './game/confronto.js';
import { hunter, saci } from './game/actors.js';
import { apagarOlhos, emCena, feraAtual, feras } from './game/feras.js';
import { clearBlood, setMode, setOutline, ui } from './ui/ui.js';
import { events } from './fx/events.js';
import { splat, spray, updateBlood, updateDust, updateGhosts, updateSmoke, updateWhirl } from './fx/particles.js';
import { cos, sin } from './anim/poses.js';
import { JUMP } from './anim/saci.js';
import { camera, fire, key, moon, scene } from './core/scene.js';
import { hSmear, sSmear } from './fx/trails.js';
import { trees } from './world/scenery.js';
import { fogoDoCenario } from './world/cenarios/index.js';
import { passoCacada, verCacada } from './game/cacada.js';
import { contar, mostrarMedidas } from './ui/medidor.js';
import { passoCena } from './game/menu-cena.js';
import { usarLeves } from './render/leve.js';
import { luzSimples } from './render/luz.js';
import { ajustes } from './ui/ajustes.js';
import { maskMat, maskMat2, post, postCam, postScene, resize, rtMain, rtMask } from './render/pixel.js';
import { renderer } from './core/renderer.js';

/* ---------- laço ---------- */

let last = performance.now(),
  time = 0,
  camT = V(0, 0.9, 0),
  slowFrames = 0;
const perto = () => estado.perto && estado.mode !== 'rastro' && estado.mode !== 'confronto';
function step(real) {
  let dt = real * (estado.slow ? 0.3 : 1);
  if (estado.hitstop > 0) {
    estado.hitstop -= real;
    dt *= 0.06;
  }
  time += dt;
  if (estado.mode === 'confronto') runScript(dt);
  if (estado.mode === 'rastro') passoCacada(dt);
  if (estado.mode === 'menu') passoCena(dt);
  for (const a of [hunter, saci, ...Object.values(feras)]) {
    if (!a.holder.visible) continue;
    const before = a.t;
    a.update(dt);
    const an = a.anims[a.name];
    if (!an.loop && estado.mode !== 'confronto' && estado.mode !== 'rastro' && a.t > an.len + (a.name === 'morrer' ? 1 : 0.25)) {
      clearBlood();
      a.holder.position.z += a.pose.pos?.[2] || 0;
      a.play('parado');
      a.semAvanco();
      ui();
      continue;
    }
    events(a, before);
    if (an.drop && before < an.drop && a.t >= an.drop) {
      a.holder.updateMatrixWorld(true);
      a.sever('weapon', V(-0.7, 0.6, 0.2));
    }
    if (an.dismember && before < an.dismember && a.t >= an.dismember) {
      const back = a.holder.rotation.y ? 1 : -1;
      a.holder.updateMatrixWorld(true);
      const neck = a.j.head.getWorldPosition(V()),
        arm = a.j.shR.getWorldPosition(V());
      a.sever('head', V(rnd(-0.8, 0.2), 3.6, back * 1.4));
      a.sever('shR', V(back * 1.8, 2.4, back * 0.6));
      spray(neck, V(0, 2.2, back), 80, 1.3);
      spray(arm, V(back, 1, 0), 40, 1.2);
      splat(a.holder.position, 0.55);
      estado.shake = 0.22;
    }
    a.falling(dt);
    if (a.name === 'morrer' && a.detached.length && a.t < 1.6 && rnd() < dt * 40) {
      a.holder.updateMatrixWorld(true);
      spray(a.j.torso.localToWorld(V(0, 0.6, 0.04)), V(0, 1.6 * (1.6 - a.t), 0), 2, 0.4);
    }
  }
  if (estado.mode === 'cacador') {
    const R = 1.6;
    const vel = hunter.anims[hunter.name].vel || 0;
    if (vel) {
      estado.runA += (dt * vel) / R;
      hunter.holder.position.set(R * cos(estado.runA) - R, 0, R * sin(estado.runA));
      hunter.holder.rotation.y = -estado.runA;
    } else {
      hunter.holder.position.multiplyScalar(1 - Math.min(1, real * 6));
      hunter.holder.rotation.y *= 1 - Math.min(1, real * 6);
      if (hunter.holder.position.length() < 0.02) {
        estado.runA = 0;
      }
    }
  }
  if (estado.mode === 'saci') {
    const R = 1.3;
    if (saci.name === 'pular') {
      if (saci.t > JUMP.off && saci.t < JUMP.land) estado.runA += (dt * 2.7) / R;
      saci.holder.position.set(R * cos(estado.runA) - R, 0, R * sin(estado.runA));
      saci.holder.rotation.y = -estado.runA;
    } else {
      saci.holder.position.multiplyScalar(1 - Math.min(1, real * 6));
      saci.holder.rotation.y *= 1 - Math.min(1, real * 6);
      if (saci.holder.position.length() < 0.02) estado.runA = 0;
    }
  }
  if (estado.mode === 'bichos') {
    const fera = feraAtual();
    apagarOlhos(fera);
    /* corre em roda na mesma velocidade das patas, para não parecer esteira */
    const b = fera,
      v = b.anims[b.name].vel || 0,
      R = 1.9;
    if (v) {
      estado.runA += (dt * v) / R;
      b.holder.position.set(R * cos(estado.runA) - R, 0, R * sin(estado.runA));
      b.holder.rotation.set(0, -estado.runA, 0);
    } else {
      b.holder.position.multiplyScalar(1 - Math.min(1, real * 6));
      b.holder.rotation.set(0, 0, 0);
      estado.runA = 0;
    }
  }
  if (estado.dbg)
    for (const a of [hunter, saci, ...Object.values(feras)]) {
      if (estado.mode !== 'confronto') {
        a.holder.position.set(0, 0, 0);
        a.holder.rotation.y = 0;
      }
    }
  /* mordida dos golpes no ar */
  scene.updateMatrixWorld(true);
  hSmear(hunter, () => [hunter.j.weapon.localToWorld(V(0, 0, 0.36)), hunter.j.tipB.getWorldPosition(V())]);
  sSmear(saci, () => [saci.j.elR.getWorldPosition(V()), saci.j.handR.localToWorld(V(0, -0.34, 0.04))]);
  updateBlood(dt);
  updateDust(dt);
  updateTiro(dt);
  updateGhosts(dt);
  const dead = saci.name === 'morrer';
  const spinning = saci.name === 'redemoinho' && saci.t > 0.3 && saci.t < 2.12;
  updateWhirl(
    dt,
    saci.holder.position,
    saci.holder.visible && !dead ? (spinning ? 1 : estado.mode === 'saci' && saci.name === 'parado' ? 0.16 : 0) : 0,
  );
  updateSmoke(dt, saci.j.ember.getWorldPosition(V()), saci.holder.visible && !dead);
  {
    const c = estado.mode === 'bichos' ? feraAtual() : hunter.holder.visible ? hunter : saci;
    key.position.copy(c.holder.position).add(V(0.6, 2.3, 1.1));
  }
  fire.intensity = (13 + sin(time * 11) * 1.6 + sin(time * 23) * 1.2) * fogoDoCenario();
  hunter.j.lampLight.intensity = 2.4 + sin(time * 17) * 0.35;

  /* câmera */
  const portrait = camera.aspect < 1;
  let dist = estado.mode === 'confronto' ? (portrait ? 13.6 : 10.4) : portrait ? 9.2 : 6.8;
  /* o chefe pede a câmera mais aberta */
  if (estado.mode === 'saci') dist *= saci.name === 'redemoinho' || saci.name === 'pular' ? 1.6 : 1.3;
  /* o bicho é baixo e comprido; o ataque precisa de espaço para a frente */
  if (estado.mode === 'bichos') dist = (portrait ? 8.6 : 6) * (['bote', 'investida', 'mergulho'].includes(feraAtual().name) ? 1.35 : 1);
  if (estado.gameCam) dist = portrait ? 29 : 19;
  /* em pé, a câmera recua para o caçador ficar do mesmo tamanho que no celular deitado */
  if (estado.mode === 'rastro') dist = portrait ? Math.min(30, 15 / camera.aspect) : 15;
  scene.fog.near = dist + 1;
  scene.fog.far = dist + 15;
  if (estado.mode === 'cenarios') dist = portrait ? Math.min(30, 15 / camera.aspect) : 15;
  const focus = estado.mode === 'bichos' ? feraAtual() : hunter.holder.visible ? hunter : saci;
  const goal =
    estado.mode === 'confronto'
      ? V(0, 1.1, (Z(hunter).z + Z(saci).z) / 2 + (saci.name === 'morrer' ? 0.55 : 0))
      : V(focus.holder.position.x, focus === saci ? 1.4 : focus.bicho ? focus.olho : 0.92, focus.holder.position.z).add(
          /* a animação avança por dentro: a câmera vai junto, na vitrine */
          V(sin(focus.holder.rotation.y), 0, cos(focus.holder.rotation.y)).multiplyScalar(
            estado.mode === 'rastro' ? 0 : focus.pose.pos?.[2] || 0,
          ),
        );
  if (estado.mode === 'cenarios') goal.set(0, 0.92, 0);
  /* menu: câmera baixa, respirando devagar, com o céu livre para o nome do jogo */
  if (estado.mode === 'menu') {
    dist = portrait ? 11.5 : 8.6;
    goal.set(portrait ? 0 : -1.7, portrait ? (innerHeight < 700 ? 1.05 : 0.7) : 1.2, -0.6);
    estado.yaw = sin(time * 0.17) * 0.07;
    scene.fog.near = dist + 1;
    scene.fog.far = dist + 15;
  }
  camT.lerp(goal, Math.min(1, real * (['bichos', 'cacador', 'saci'].includes(estado.mode) ? 12 : 5)));
  if (estado.dbg) dist = estado.dbg;
  /* ver o modelo de perto, nas telas de modelo */
  else if (perto()) dist = portrait ? 7.4 : 5.4;
  const alto = estado.mode !== 'menu' && !perto() && (estado.gameCam || estado.mode === 'rastro' || estado.mode === 'cenarios');
  const pitch = estado.dbg ? 0.1 : alto ? 0.82 : estado.mode === 'menu' ? 0.2 : 0.34;
  camera.position.set(
    camT.x + sin(estado.yaw) * cos(pitch) * dist,
    camT.y + sin(pitch) * dist,
    camT.z + cos(estado.yaw) * cos(pitch) * dist,
  );
  for (const t of trees) {
    const dx = t.position.x - camT.x,
      dz = t.position.z - camT.z;
    t.visible = !(dx * sin(estado.yaw) + dz * cos(estado.yaw) > 0.5 && Math.abs(dx * cos(estado.yaw) - dz * sin(estado.yaw)) < 2.6);
  }
  if (!ajustes.tremor) estado.shake = 0;
  estado.shake = Math.max(0, estado.shake - real * 0.9);
  estado.flash = Math.max(0, estado.flash - real * 3);
  camera.lookAt(
    camT.x + rnd(-estado.shake, estado.shake) * 0.4,
    camT.y - (alto ? 0.55 : 0.38) + rnd(-estado.shake, estado.shake) * 0.4,
    camT.z,
  );
  post.uniforms.hitS.value = Math.max(0, post.uniforms.hitS.value - real * 7);
  post.uniforms.time.value = time;
  post.uniforms.flash.value = estado.flash;
}
function render() {
  contar();
  /* só onde se joga: as abas de teste dos modelos continuam com a luz cheia */
  luzSimples(estado.luzSimples && ['menu', 'cenarios', 'rastro'].includes(estado.mode));
  renderer.setRenderTarget(rtMain);
  renderer.render(scene, camera);
  /* a máscara só serve para o contorno e para o clarão do golpe: sem eles, não desenha */
  if (post.uniforms.ol.value > 0.5 || post.uniforms.hitS.value > 0) mascara();
  post.uniforms.tex.value = rtMain.texture;
  post.uniforms.depth.value = rtMain.depthTexture;
  post.uniforms.mask.value = rtMask.texture;
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}
function mascara() {
  usarLeves(true);
  const bg = scene.background;
  scene.background = null;
  scene.overrideMaterial = maskMat;
  camera.layers.set(1);
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 1);
  renderer.setRenderTarget(rtMask);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.autoClear = false;
  scene.overrideMaterial = maskMat2;
  camera.layers.set(2);
  renderer.render(scene, camera);
  renderer.autoClear = true;
  scene.background = bg;
  scene.overrideMaterial = null;
  camera.layers.set(0);
  renderer.shadowMap.autoUpdate = true;
  usarLeves(false);
}
function loop(now) {
  const real = Math.min(0.05, (now - last) / 1000);
  last = now;
  /* aparelho fraco: baixa a resolução e desliga a sombra */
  if (real > 0.036) slowFrames++;
  else slowFrames = Math.max(0, slowFrames - 1);
  if (slowFrames > 90 && estado.pixelH > 300) {
    estado.pixelH = 300;
    moon.castShadow = false;
    slowFrames = 0;
    resize();
  }
  step(estado.paused ? 0 : real);
  render();
  mostrarMedidas(now);
  requestAnimationFrame(loop);
}
estado.desenhar = (parado) => {
  if (!parado) step(0);
  render();
};
resize();
setMode('menu');
requestAnimationFrame(loop);
/* usado na revisão por capturas */
estado.avancar = step;
// atalhos usados pelos testes e pelas capturas de tela
window.__cm = {
  setMode,
  cam: (v) => {
    estado.gameCam = v;
    resize();
    ui();
  },
  outline: (v) => {
    setOutline(v);
    ui();
  },
  dbg: (v) => {
    estado.dbg = v;
  },
  play: (n) => {
    const a = emCena(hunter, saci);
    clearBlood();
    a.play(n);
  },
  run(sec) {
    for (let t = 0; t < sec; t += 1 / 60) step(1 / 60);
    render();
  },
  yaw: (v) => (estado.yaw = v),
  cacada: verCacada,
};
