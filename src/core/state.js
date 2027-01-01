// Estado compartilhado do jogo (modo, câmera, tremor, pausa).

const estado = {
  mode: 'cacador',
  fera: 'cachorro',
  cenario: 'bambuzal',
  slow: false,
  yaw: 0.55,
  gameCam: true,
  autoAll: false,
  paused: false,
  outline: false,
  hitstop: 0,
  shake: 0,
  flash: 0,
  script: 0,
  scriptT: 0,
  pixelH: 420,
  otimizado: true,
  luzSimples: false,
  bonecosLeves: false,
  runA: 0,
  dbg: 0,
};

export { estado };
