// O filete de prata das janelas: arabesco no meio, voluta nas pontas e a linha fina ligando.
const PRATA = '#b9b6ad';
const svg = (w, h, caminhos, extra = '') =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${PRATA}" stroke-width="1" stroke-linecap="round">${extra}<path d="${caminhos}"/></svg>`,
  )}")`;

/* metade esquerda do arabesco; a direita é o espelho */
const GALHO =
  'M80 17C72 17 70 11 74 8C78 5 82 9 79 12C77 14 74 12 76 10M80 17C70 19 62 12 55 14C49 16 49 22 54 22C58 22 59 17 55 17M62 14C58 8 50 7 46 11M46 17H8';
const MEIO = svg(
  160,
  28,
  GALHO,
  `<path d="${GALHO}" transform="matrix(-1 0 0 1 160 0)"/><path fill="${PRATA}" stroke="none" d="M80 0l3 5-3 5-3-5zM80 20l2 3-2 3-2-3z"/>`,
);
const PONTA = 'M48 17H14C6 17 2 12 5 8C8 4 15 7 13 11C11 14 7 12 8 10M14 17C10 18 8 22 11 24C14 25 17 22 15 20';
const ESQUERDA = svg(48, 28, PONTA);
const DIREITA = svg(48, 28, '', `<path d="${PONTA}" transform="matrix(-1 0 0 1 48 0)"/>`);

/* o de baixo é o de cima de cabeça para baixo */
const virar = (url) => url.replace(encodeURIComponent('viewBox='), encodeURIComponent('style="transform:scaleY(-1)" viewBox='));

function vestirMoldura() {
  const s = document.documentElement.style;
  s.setProperty('--orn-meio', MEIO);
  s.setProperty('--orn-esq', ESQUERDA);
  s.setProperty('--orn-dir', DIREITA);
  s.setProperty('--orn-meio-pe', virar(MEIO));
  s.setProperty('--orn-esq-pe', virar(ESQUERDA));
  s.setProperty('--orn-dir-pe', virar(DIREITA));
}

export { vestirMoldura };
