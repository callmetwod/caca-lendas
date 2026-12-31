import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RUN, ease, footPath, legIK, track } from '../../src/anim/poses.js';

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);

test('ease começa em 0, termina em 1 e passa pelo meio', () => {
  near(ease(0), 0);
  near(ease(0.5), 0.5);
  near(ease(1), 1);
});

test('track interpola entre quadros e segura nas pontas', () => {
  const keys = [
    [0, {}],
    [1, { head: [2, 0, 0] }, 'linear'],
  ];
  near(track(keys, -1).head[0], 0);
  near(track(keys, 0.5).head[0], 1);
  near(track(keys, 9).head[0], 2);
});

test('legIK leva o tornozelo até o alvo', () => {
  const [z, y, hipY] = [0.15, 0.1, 0.9];
  const { hip, knee } = legIK(z, y, hipY);
  near(-0.42 * Math.sin(hip) - 0.4 * Math.sin(hip + knee), z, 1e-3);
  near(hipY - 0.42 * Math.cos(hip) - 0.4 * Math.cos(hip + knee), y, 1e-3);
});

test('na corrida, o pé apoiado anda na velocidade do chão (não desliza)', () => {
  const du = 0.05;
  const speed = (footPath(0.05)[0] - footPath(0.05 + du)[0]) / (du * RUN.len);
  near(speed, RUN.speed);
});
