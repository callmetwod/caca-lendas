// Ícones coloridos do menu, 16x16. O contorno escuro é posto sozinho em volta do desenho.
const CORES = {
  a: '#d9e2ea',
  b: '#8b98a6',
  m: '#8a5330',
  n: '#5b321c',
  p: '#efe3c0',
  r: '#c0342a',
  o: '#e8b648',
  q: '#a8751f',
  w: '#ece6d4',
  e: '#b4ab94',
};
const ARTE = {
  facao: `
............aa
..........aaaa
.........aaab.
........aaab..
.......aaab...
......aaab....
.....aaab.....
....aaab......
..qaaab.......
..qqab........
...qqq........
..mmqqq.......
.mmn..q.......
mmn...........
mn............`,
  caderno: `
..mmmmmmmmm.
..mnnnnnnnmp
..mnppppppnp
..mnprrrppnp
..mnppppppnp
..mnpooopqnp
..mnppppppnp
..mnpooooonp
..mnppppppnp
..mnnnnnnnmp
..mmmmmmmmm.
.....rr.....
.....r......`,
  ajustes: `
...oo.......
aaaooaaaaaaa
bbboobbbbbbb
...qq.......
.......oo...
aaaaaaaooaaa
bbbbbbboobbb
.......qq...
.....oo.....
aaaaaooaaaaa
bbbbboobbbbb
.....qq.....`,
  caveira: `
...wwwwww...
.wwwwwwwwww.
.wwwwwwwwwe.
wwwwwwwwwwee
ww..wwww..ee
ww..wwww..ee
wwwww..wwwee
.wwww..wwee.
..wwwwwwee..
..w.w.we.e..
..w.w.we.e..`,
  sino: `
.....oo.....
....oqqo....
...oooooq...
..ooooooqq..
..ooooooqq..
..ooooooqq..
..ooooooqq..
.ooooooooqq.
oooooooooqqq
.....nn.....
....nnnn....`,
};

function iconeCor(nome) {
  const linhas = ARTE[nome].split('\n').slice(1);
  const w = Math.max(...linhas.map((l) => l.length)) + 2,
    h = linhas.length + 2,
    lado = Math.max(w, h);
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  c.className = 'ico-cor';
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'),
    dx = Math.floor((lado - w) / 2) + 1,
    dy = Math.floor((lado - h) / 2) + 1;
  const pintar = (cor, ox, oy) =>
    linhas.forEach((l, j) =>
      [...l].forEach((ch, i) => {
        if (!CORES[ch]) return;
        x.fillStyle = cor || CORES[ch];
        x.fillRect(i + dx + ox, j + dy + oy, 1, 1);
      }),
    );
  for (const [ox, oy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    pintar('#140b08', ox, oy);
  pintar('', 0, 0);
  return c;
}

export { iconeCor };
