// Regras da noite sem nada de tela: mapa de caminhos, força do chefe, melhorias e o caderno do caçador.

const CAMADAS = 4;
const TIPOS = {
  pista: { nome: 'Pista', desc: 'Aprende algo do Saci' },
  mata: { nome: 'Mata fechada', desc: 'Bicho e recompensa' },
  mascate: { nome: 'Mascate', desc: 'Remédio e conserto' },
  chefe: { nome: 'O Saci', desc: '' },
};

const PISTAS = [
  { id: 'cachimbo', nome: 'Cachimbo morno', texto: 'A fumaça entrega o salto: uma marca no chão mostra onde ele vai cair.' },
  { id: 'crina', nome: 'Crina trançada', texto: 'Nó de crina segura redemoinho: você passa a levar uma peneira.' },
  { id: 'leite', nome: 'Leite talhado', texto: 'Depois da garra ele perde o equilíbrio: o dano vale em dobro.' },
];

const MELHORIAS = [
  { id: 'fio', nome: 'Ferro bem cuidado', desc: 'ataque comum mais forte', preco: 5 },
  { id: 'couro', nome: 'Gibão reforçado', desc: 'apanha 20% menos', preco: 5 },
  { id: 'braco', nome: 'Braço de lenhador', desc: 'golpe pesado mais forte', preco: 4 },
  { id: 'folego', nome: 'Fôlego de vaqueiro', desc: 'esquiva volta mais cedo', preco: 3 },
];

/* quatro camadas de escolhas; cada camada tem tipos diferentes e os caminhos não se cruzam */
function gerarNoite(sorte = Math.random) {
  const tipos = ['pista', 'mata', 'mascate'];
  const embaralhar = (v) => {
    const a = [...v];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(sorte() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const camadas = [];
  for (let c = 0; c < CAMADAS; c++) {
    let t = embaralhar(tipos).slice(0, sorte() < 0.5 ? 2 : 3);
    /* a primeira parada nunca é o mascate (ainda não há o que gastar) e sempre oferece uma pista */
    if (c === 0) t = embaralhar(['pista', 'mata']);
    camadas.push(t.map((tipo) => ({ tipo, segue: [] })));
  }
  camadas.push([{ tipo: 'chefe', segue: [] }]);
  for (let c = 0; c < CAMADAS; c++) {
    const a = camadas[c],
      b = camadas[c + 1],
      pos = (i, n) => (n === 1 ? 0.5 : i / (n - 1));
    a.forEach((no, i) => {
      /* com duas paradas de cada lado os caminhos se cruzam, senão não haveria o que escolher */
      const alcance = a.length === 2 && b.length === 2 ? 1 : 0.5;
      no.segue = b.map((_, j) => j).filter((j) => b.length === 1 || Math.abs(pos(i, a.length) - pos(j, b.length)) <= alcance);
    });
  }
  return camadas;
}

/* quanto mais tarde, mais forte: 0,6 às 22h até 1 às 3h */
const forcaDoChefe = (horas) => 0.6 + (0.4 * Math.min(5, Math.max(0, horas))) / 5;

const horaTexto = (horas) => `${(22 + Math.min(5, horas)) % 24}h`;

/* o caderno fica salvo entre as mortes; qualquer coisa estranha no save vira caderno vazio */
const cadernoVazio = () => ({ v: 1, pistas: [], capturas: 0 });
function lerCaderno(texto) {
  let d;
  try {
    d = JSON.parse(texto);
  } catch {
    return cadernoVazio();
  }
  if (!d || d.v !== 1 || !Array.isArray(d.pistas)) return cadernoVazio();
  return {
    v: 1,
    pistas: PISTAS.map((p) => p.id).filter((id) => d.pistas.includes(id)),
    capturas: Number.isInteger(d.capturas) && d.capturas > 0 ? d.capturas : 0,
  };
}
const proximaPista = (caderno, sorte = Math.random) => {
  const falta = PISTAS.filter((p) => !caderno.pistas.includes(p.id));
  return falta.length ? falta[Math.floor(sorte() * falta.length)] : null;
};

export { CAMADAS, MELHORIAS, PISTAS, TIPOS, cadernoVazio, forcaDoChefe, gerarNoite, horaTexto, lerCaderno, proximaPista };
