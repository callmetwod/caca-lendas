// O que se mexe atrás do menu: de tempo em tempo o cachorro atravessa a trilha correndo.
import { feras } from './feras.js';

const LONGE = 5.5;
let espera = 2.5,
  lado = 1;

function comecarCena() {
  espera = 2.5;
  feras.cachorro.holder.visible = false;
}
function passoCena(dt) {
  const c = feras.cachorro;
  if (!c.holder.visible) {
    if ((espera -= dt) > 0) return;
    lado = -lado;
    c.holder.visible = true;
    c.holder.position.set(-LONGE * lado, 0, -2.6);
    c.holder.rotation.set(0, (Math.PI / 2) * lado, 0);
    c.play('correr');
    return;
  }
  c.holder.position.x += c.anims.correr.vel * dt * lado;
  if (c.holder.position.x * lado > LONGE) {
    c.holder.visible = false;
    espera = 5 + Math.random() * 6;
  }
}

export { comecarCena, passoCena };
