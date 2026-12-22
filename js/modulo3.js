/* Módulo 3 — Proporção e porcentagem
   Geradores de exercícios + textos do modo Aprender (escritos para este app). */
'use strict';
const Mod3 = (() => {
  const { rnd, pick, embaralhar, fmt, ler, igual } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;

  // ================= AJUDANTES =================
  const mdc2 = (a, c) => { while (c) [a, c] = [c, a % c]; return a; };
  const mdc = (...v) => v.reduce(mdc2);
  const mmc = (...v) => v.reduce((a, c) => a / mdc2(a, c) * c);
  const simp = (n, d) => { const g = mdc(n, d); return [n / g, d / g]; };
  const lista = v => v.length < 2 ? String(v[0]) : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
  const sorteia = (faz, vale) => { for (let i = 0; i < 50000; i++) { const x = faz(); if (vale(x)) return x; } throw new Error('sorteio sem solução'); };
  const limpa = n => Math.round(n * 1e6) / 1e6;           // tira a sujeira do ponto flutuante
  const inteiro = n => igual(n, Math.round(n));
  const centavos = n => igual(limpa(n * 100), Math.round(n * 100));
  const rs = n => { n = limpa(n); return 'R$ ' + (Number.isInteger(n) ? fmt(n) : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })); };
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const prob = t => `<span class="prob">${t}</span>`;
  const soma = v => v.reduce((x, y) => x + y, 0);

  const NOTA = 'Responda com a razão simplificada.';
  const itemRazao = (enunciado, n, d, passos, falado) => ({
    enunciado, campos: [{ chave: 'n', rotulo: 'em cima' }, { chave: 'd', rotulo: 'embaixo' }], resposta: { n, d }, mostrar: fr(n, d), passos, falado, teclado: 'numeric', nota: NOTA,
    quase: v => v.d && v.n * d === v.d * n ? 'O valor está certo, mas falta simplificar' : v.n === d && v.d === n ? 'Você inverteu a ordem da razão' : ''
  });
  const passoSimp = (n, d) => { const g = mdc(n, d); return g === 1 ? `Já está simplificada: ${b(fr(n, d))}` : `Simplifique, dividindo os dois por ${g}: ${fr(n, d)} = ${b(fr(n / g, d / g))}`; };

  // ================= RAZÃO =================
  const GRUPOS = [
    ['Uma turma tem', 'homens', 'mulheres', 'pessoas'], ['Um estojo tem', 'canetas azuis', 'canetas pretas', 'canetas'],
    ['Um laboratório tem', 'notebooks', 'computadores de mesa', 'máquinas'], ['Um estacionamento tem', 'carros', 'motos', 'veículos'],
    ['Uma biblioteca recebeu', 'romances', 'livros técnicos', 'livros']
  ];
  function razao(nivel, tipo = pick({ 1: ['grupo', 'grupo', 'velocidade'], 2: ['total', 'velocidade', 'escala', 'cada'], 3: ['total', 'escala', 'cada', 'escalaInv'] }[nivel])) {
    if (tipo === 'grupo' || tipo === 'total') {
      const g = pick(GRUPOS), k = rnd(2, nivel === 1 ? 6 : 15);
      const [x, y] = sorteia(() => [rnd(1, 9), rnd(2, 9)], ([x, y]) => x !== y && mdc(x, y) === 1), A = x * k, B = y * k;
      const abre = `${g[0]} ${A} ${g[1]} e ${B} ${g[2]}.`;
      if (tipo === 'grupo') return itemRazao(prob(`${abre} Qual é a razão entre o número de ${g[1]} e o de ${g[2]}?`), x, y,
        [`A ordem da pergunta manda: ${g[1]} em cima, ${g[2]} embaixo: ${fr(A, B)}`, passoSimp(A, B)], `razão de ${A} para ${B}`);
      const T = A + B, [n, d] = simp(A, T), it = itemRazao(prob(`${abre} Qual é a razão entre o número de ${g[1]} e o <b>total</b> de ${g[3]}?`), n, d,
        [`O total não foi dado. Some: ${A} + ${B} = ${T} ${g[3]}`, `Coloque ${g[1]} em cima e o total embaixo: ${fr(A, T)}`, passoSimp(A, T)], `razão de ${A} para o total`);
      const q = it.quase; it.quase = v => q(v) || (v.n * B === v.d * A && v.d ? 'Você comparou com o outro grupo, e não com o total' : '');
      return it;
    }
    if (tipo === 'velocidade') {
      const t = rnd(2, nivel === 1 ? 5 : 8), v = 5 * rnd(10, nivel === 1 ? 18 : 22), d = v * t;
      return {
        enunciado: prob(`Um carro percorreu ${fmt(d)} km em ${t} horas. Qual foi a velocidade média?`), campos: [{ chave: 'r', depois: 'km/h' }], resposta: { r: v }, mostrar: `${v} km/h`, falado: 'velocidade média', teclado: 'numeric',
        passos: ['Velocidade média é a razão entre a distância e o tempo', `${fr(fmt(d) + ' km', t + ' h')} = ${fmt(d)} ÷ ${t} = ${b(v + ' km/h')}`]
      };
    }
    if (tipo === 'escala') {
      const E = pick(nivel === 2 ? [100, 200, 500, 1000] : [2000, 5000, 25000, 50000, 100000]), cm = rnd(2, 18), real = cm * E;
      const km = E >= 25000, r = limpa(real / (km ? 100000 : 100)), un = km ? 'km' : 'm';
      return {
        enunciado: prob(`Em ${km ? 'um mapa' : 'uma planta'} na escala 1 : ${fmt(E)}, uma distância mede ${cm} cm. Qual é a distância real, em ${km ? 'quilômetros' : 'metros'}?`),
        campos: [{ chave: 'r', depois: un }], resposta: { r }, mostrar: `${fmt(r)} ${un}`, falado: `distância real em ${un}`,
        passos: [`Escala 1 : ${fmt(E)} quer dizer: 1 cm no desenho vale ${fmt(E)} cm de verdade`, `${cm} × ${fmt(E)} = ${fmt(real)} cm`,
          km ? `1 km = 100.000 cm. Divida: ${fmt(real)} ÷ 100.000 = ${b(fmt(r) + ' km')}` : `1 m = 100 cm. Divida: ${fmt(real)} ÷ 100 = ${b(fmt(r) + ' m')}`],
        quase: v => v.r === real ? 'Esse valor está em centímetros' : ''
      };
    }
    if (tipo === 'escalaInv') {
      const E = pick([100, 200, 250, 500, 1000]), cm = rnd(3, 30), m = cm * E / 100;
      const D = `${fmt(m)} m = ${fmt(m * 100)} cm`;
      return {
        enunciado: prob(`Um corredor de ${fmt(m)} metros foi desenhado com ${cm} cm em uma planta. A escala é 1 para quanto?`), campos: [{ chave: 'r', rotulo: '1 :' }], resposta: { r: E }, mostrar: `1 : ${fmt(E)}`, falado: 'escala da planta', teclado: 'numeric',
        passos: [`Escala é a razão entre o desenho e o real, na <b>mesma unidade</b>: ${D}`, `${fr(cm, fmt(m * 100))}: divida os dois por ${cm}`, `${fmt(m * 100)} ÷ ${cm} = ${fmt(E)}. Escala ${b('1 : ' + fmt(E))}`]
      };
    }
    // "de cada d, n": acha o total ou a parte que falta
    const [n, d] = sorteia(() => { const d = rnd(3, 12); return [rnd(1, d - 1), d]; }, ([n, d]) => mdc(n, d) === 1), k = rnd(3, nivel === 2 ? 20 : 45), A = n * k, T = d * k, nao = nivel === 3 && Math.random() < .5, r = nao ? T - A : T;
    return {
      enunciado: prob(`Em um concurso, a razão entre aprovados e inscritos foi ${fr(n, d)}. Foram ${fmt(A)} aprovados. ${nao ? 'Quantos inscritos <b>não</b> foram aprovados?' : 'Quantas pessoas se inscreveram?'}`),
      campos: [{ chave: 'r', depois: 'pessoas' }], resposta: { r }, mostrar: fmt(r), falado: 'do problema', teclado: 'numeric',
      passos: [`A razão diz: para cada ${d} inscritos, ${n} aprovado${n > 1 ? 's' : ''}`, `Descubra quantos grupos são: ${fmt(A)} ÷ ${n} = ${k}`, `Inscritos: ${k} × ${d} = ${nao ? fmt(T) : b(fmt(T))}`, ...(nao ? [`Não aprovados: ${fmt(T)} − ${fmt(A)} = ${b(fmt(r))}`] : [])],
      quase: v => nao && v.r === T ? 'Esse é o total de inscritos; falta tirar os aprovados' : ''
    };
  }

  // ================= PROPORÇÃO =================
  function proporcao(nivel, tipo = pick({ 1: ['x'], 2: ['x', 'x', 'soma'], 3: ['x', 'soma', 'diferenca'] }[nivel])) {
    if (tipo === 'x') {
      const max = { 1: 9, 2: 15, 3: 24 }[nivel];
      const [p, q, k, j] = sorteia(() => [rnd(1, max), rnd(2, max), rnd(2, nivel === 1 ? 6 : 12), rnd(1, nivel === 1 ? 1 : 5)], ([p, q, k, j]) => p !== q && mdc(p, q) === 1 && k !== j);
      const v = [p * j, q * j, p * k, q * k], pos = rnd(nivel === 1 ? 2 : 0, 3), r = v[pos];   // a/b = c/d
      const s = v.map((x, i) => i === pos ? 'x' : x);
      const par = [3, 2, 1, 0][pos], [m1, m2] = [0, 1, 2, 3].filter(i => i !== pos && i !== par), prod = v[m1] * v[m2];
      return {
        enunciado: `${fr(s[0], s[1])} = ${fr(s[2], s[3])}`, campos: [{ chave: 'r', rotulo: 'x =' }], resposta: { r }, mostrar: `x = ${r}`, falado: `x na proporção ${s[0]} sobre ${s[1]} igual a ${s[2]} sobre ${s[3]}`, teclado: 'numeric',
        passos: [`Multiplique em cruz: x × ${v[par]} = ${v[m1]} × ${v[m2]}`, ...(v[par] === 1 ? [`x = ${b(r)}`] : [`${v[par]}x = ${fmt(prod)}`, `Divida por ${v[par]}: x = ${fmt(prod)} ÷ ${v[par]} = ${b(r)}`]), `Confira: ${fr(v[0], v[1])} e ${fr(v[2], v[3])} são ${fr(...simp(v[0], v[1]))} ✓`]
      };
    }
    const dif = tipo === 'diferenca', [p, q] = sorteia(() => [rnd(1, 9), rnd(2, 11)], ([p, q]) => p < q && mdc(p, q) === 1), k = rnd(3, nivel === 2 ? 9 : 20), A = p * k, B = q * k;
    const partes = dif ? q - p : p + q, total = dif ? B - A : A + B, maior = Math.random() < .5, r = maior ? B : A;
    const ctx = pick([
      ['A razão entre as idades de Pedro e de sua mãe', 'anos', `A ${dif ? 'diferença' : 'soma'} das idades é ${total} anos.`, ['Qual é a idade de Pedro?', 'Qual é a idade da mãe?']],
      ['A razão entre o número de computadores novos e o de antigos em um setor', '', dif ? `Há ${total} antigos a mais que novos.` : `Ao todo são ${total} computadores.`, ['Quantos são os novos?', 'Quantos são os antigos?']],
      ['A razão entre dois números', '', `A ${dif ? 'diferença' : 'soma'} deles é ${total}.`, ['Qual é o menor?', 'Qual é o maior?']]
    ].filter((c, i) => i || (B - A >= 16 && B - A <= 45 && B <= 90)));
    return {
      enunciado: prob(`${ctx[0]} é ${fr(p, q)}. ${ctx[2]} ${ctx[3][maior ? 1 : 0]}`), campos: [{ chave: 'r', depois: ctx[1] }], resposta: { r }, mostrar: `${r}${ctx[1] ? ' ' + ctx[1] : ''}`, falado: 'do problema', teclado: 'numeric',
      passos: [`Pense em partes iguais: um tem ${p} parte${p > 1 ? 's' : ''} e o outro, ${q}`, `${dif ? `A diferença é de ${q} − ${p}` : `Ao todo são ${p} + ${q}`} = ${partes} parte${partes > 1 ? 's' : ''}, que vale${partes > 1 ? 'm' : ''} ${total}`,
        `Cada parte: ${total} ÷ ${partes} = ${k}`, `A pergunta quer o ${maior ? 'maior' : 'menor'}: ${maior ? q : p} × ${k} = ${b(r)}`, `Confira: ${B} ${dif ? '−' : '+'} ${A} = ${total} ✓`],
      quase: v => v.r === (maior ? A : B) ? 'Esse é o outro valor; releia a pergunta' : ''
    };
  }

  // ================= DIRETA OU INVERSA? =================
  const REL = [{ v: 1, t: 'Direta' }, { v: 2, t: 'Inversa' }, { v: 3, t: 'Nenhuma' }];
  const PARES = [
    ['a quantidade de litros de gasolina e o valor pago', 1, 'O dobro de litros custa o dobro'],
    ['o número de páginas e o tempo de impressão, na mesma impressora', 1, 'O dobro de páginas leva o dobro do tempo'],
    ['o tamanho de um arquivo e o tempo de download, na mesma velocidade', 1, 'Um arquivo com o dobro do tamanho leva o dobro do tempo'],
    ['as horas trabalhadas e o valor recebido por um diarista que cobra por hora', 1, 'O dobro de horas rende o dobro do valor'],
    ['a distância no mapa e a distância real', 1, 'O dobro no mapa é o dobro de verdade'],
    ['o número de pães e a quantidade de farinha da receita', 1, 'O dobro de pães pede o dobro de farinha'],
    ['o número de pedreiros e os dias para levantar o mesmo muro', 2, 'Com o dobro de pedreiros, a obra leva metade do tempo'],
    ['a velocidade do carro e o tempo da mesma viagem', 2, 'Com o dobro da velocidade, a viagem leva metade do tempo'],
    ['a velocidade da internet e o tempo para baixar o mesmo arquivo', 2, 'Com o dobro da velocidade, o download leva metade do tempo'],
    ['o número de torneiras iguais abertas e o tempo para encher o mesmo tanque', 2, 'Com o dobro de torneiras, enche em metade do tempo'],
    ['o número de ganhadores e o valor que cada um recebe do mesmo prêmio', 2, 'Com o dobro de ganhadores, cada um fica com metade'],
    ['o número de animais e os dias que o mesmo estoque de ração dura', 2, 'Com o dobro de animais, a ração dura metade do tempo'],
    ['a idade de uma pessoa e a sua altura', 3, 'A pessoa cresce, mas não dobra de altura quando dobra de idade. E chega uma hora em que para de crescer'],
    ['o lado de um quadrado e a sua área', 3, 'Se o lado dobra, a área fica 4 vezes maior, e não 2. Aumentam juntos, mas não na mesma proporção'],
    ['o valor de uma corrida de táxi com bandeirada fixa e a distância', 3, 'A bandeirada é cobrada uma vez só: o dobro da distância não custa o dobro'],
    ['o número da camisa de um jogador e os gols que ele faz', 3, 'Uma coisa não depende da outra']
  ];
  function grandezas(nivel) {
    if (Math.random() < { 1: 0, 2: .4, 3: .7 }[nivel]) {
      const rel = rnd(1, 3), T = v => `<table class="tr3"><tbody>${['A', 'B'].map((n, i) => `<tr><th>${n}</th>${v[i].map(x => `<td>${fmt(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      const mult = pick([[1, 2, 4], [1, 2, 3], [1, 3, 6], [2, 3, 6]]), m = rnd(2, 6), A = mult.map(x => x * m), L = mmc(...mult) * rnd(1, 4), k = rnd(2, 7);
      const B = rel === 1 ? A.map(x => x * k) : rel === 2 ? mult.map(x => L / x * 2) : (c => A.map(x => x * k + c))(rnd(1, 9));
      return {
        enunciado: prob(`As grandezas A e B variam assim. A relação entre elas é:${T([A, B])}`), campos: [{ chave: 'r', opcoes: REL }], resposta: { r: rel }, mostrar: REL[rel - 1].t, falado: `relação entre A (${A.join(', ')}) e B (${B.join(', ')})`,
        passos: [`Teste da direta: a <b>divisão</b> B ÷ A tem que dar sempre o mesmo. ${A.map((x, i) => fr(B[i], x)).join(' ; ')} → ${rel === 1 ? `sempre ${k}: é ${b('direta')}` : 'os valores mudam: não é direta'}`,
          ...(rel === 1 ? [] : [`Teste da inversa: a <b>multiplicação</b> A × B tem que dar sempre o mesmo. ${A.map((x, i) => `${x} × ${B[i]} = ${fmt(x * B[i])}`).join('; ')} → ${rel === 2 ? `é ${b('inversa')}` : 'os valores mudam: também não é inversa'}`]),
          ...(rel === 3 ? [`B aumenta junto com A, mas isso não basta. Resposta: ${b('nenhuma')}`] : [])]
      };
    }
    const [t, rel, pq] = pick(nivel === 1 ? PARES.slice(0, 12) : PARES);
    return {
      enunciado: prob(`Qual é a relação entre ${t}?`), campos: [{ chave: 'r', opcoes: nivel === 1 ? REL.slice(0, 2) : REL }], resposta: { r: rel }, mostrar: REL[rel - 1].t, falado: `relação entre ${t}`,
      passos: ['Pergunte: se uma <b>dobrar</b>, o que acontece com a outra?', `${pq}`, rel === 1 ? `As duas dobram juntas: ${b('direta')}` : rel === 2 ? `Uma dobra e a outra cai pela metade: ${b('inversa')}` : `Não dobra nem cai pela metade: ${b('nenhuma')} das duas`]
    };
  }

  // ================= DIVISÃO PROPORCIONAL =================
  const NOMES = ['Ana', 'Bruno', 'Carla'];
  function divprop(nivel, tipo = pick({ 1: ['d'], 2: ['d', 'i'], 3: ['i', 'm', 'm'] }[nivel])) {
    const n = tipo === 'd' ? (nivel === 1 ? 2 : 3) : tipo === 'i' ? (nivel === 2 ? 2 : 3) : 2;
    const [P, F, w] = sorteia(() => {
      const P = Array.from({ length: n }, () => rnd(tipo === 'd' ? 1 : 2, tipo === 'd' ? 9 : 8)), F = Array.from({ length: n }, () => rnd(2, 6));
      const K = mmc(...(tipo === 'i' ? P : F));
      const w = tipo === 'd' ? P : P.map((p, i) => tipo === 'i' ? K / p : K / F[i] * p), g = mdc(...w);
      return [P, F, w.map(x => x / g)];
    }, ([P, F, w]) => new Set(P).size === n && new Set(w).size === n && soma(w) <= 40 && (tipo !== 'm' || F[0] !== F[1]) && (tipo !== 'd' || P.every((x, i) => i === 0 || P[i - 1] < x)));
    const S = soma(w), k = 10 * rnd(nivel === 1 ? 2 : 5, nivel === 1 ? 20 : 60), T = S * k, R = w.map(x => x * k), nomes = NOMES.slice(0, n);
    const txt = {
      d: `diretamente proporcionais ao tempo de serviço de cada um: ${lista(P)} anos, respectivamente`,
      i: `inversamente proporcionais ao número de faltas de cada um: ${lista(P)}, respectivamente`,
      m: `diretamente proporcionais ao tempo de serviço (${lista(P)} anos) e inversamente proporcionais ao número de faltas (${lista(F)}), respectivamente`
    }[tipo];
    const p = [];
    if (tipo === 'd') { p.push(`Direta: os pesos são os próprios números: ${lista(P)}`); if (mdc(...P) > 1) p.push(`Dá para simplificar por ${mdc(...P)}: ${lista(w)}`); }
    else {
      const den = tipo === 'i' ? P : F, num = P.map(x => tipo === 'i' ? 1 : x), K = mmc(...den), cru = den.map((d, i) => K / d * num[i]), g = mdc(...cru);
      p.push(tipo === 'i' ? `Inversa: troque cada número pelo seu inverso: ${den.map(d => fr(1, d)).join(' ; ')}` : `O que é direto fica em cima; o que é inverso, embaixo: ${den.map((d, i) => fr(num[i], d)).join(' ; ')}`,
        `Deixe o mesmo denominador. MMC = ${K}: ${cru.map(c => fr(c, K)).join(' ; ')}`, `Fique só com os de cima, que são os pesos: ${lista(cru)}${g > 1 ? `. Simplificando por ${g}: ${lista(w)}` : ''}`);
    }
    p.push(`Some os pesos: ${w.join(' + ')} = ${S}`, `Cada parte vale ${fmt(T)} ÷ ${S} = ${fmt(k)}`, `Multiplique cada peso: ${w.map((x, i) => `${nomes[i]} ${x} × ${fmt(k)} = ${b(fmt(R[i]))}`).join('; ')}`, `Confira: ${R.map(fmt).join(' + ')} = ${fmt(T)} ✓`);
    const CH = 'abc', resposta = {}; R.forEach((x, i) => resposta[CH[i]] = x);
    return {
      enunciado: prob(`Uma gratificação de ${rs(T)} será dividida entre ${lista(nomes)} em partes ${txt}. Quanto cada um recebe?`),
      campos: nomes.map((x, i) => ({ chave: CH[i], rotulo: x, falado: `parte de ${x}` })), resposta, mostrar: nomes.map((x, i) => `${x} ${fmt(R[i])}`).join(', '), passos: p, falado: 'da divisão', teclado: 'numeric',
      quase: v => {
        if (tipo === 'd') return '';
        if (n === 2 && v.a === R[1] && v.b === R[0]) return 'Você trocou as partes';
        const s = soma(P); return P.every((x, i) => Math.abs(v[CH[i]] - T * x / s) < .01) ? (tipo === 'i' ? 'Você dividiu como direta, mas é inversa' : 'Faltou usar as faltas') : '';
      }
    };
  }

  // ================= REGRA DE TRÊS (simples e composta) =================
  // col: [nome no cabeçalho, nome na frase, 'd' ou 'i', de, até, passo]. alvo: [cabeçalho, frase, de, até, passo, unidade na resposta]
  // t(a, B, z): a = 1ª linha, B = 2ª linha, z = valor conhecido da grandeza perguntada
  const SIMPLES = [
    { c: [['Minutos', 'minutos', 'd', 2, 30, 1]], alvo: ['Páginas', 'páginas', 20, 600, 10], t: ([a], [B], z) => `Uma impressora imprime ${z} páginas em ${a} minutos. No mesmo ritmo, quantas páginas ela imprime em ${B} minutos?` },
    { c: [['Resmas', 'resmas', 'd', 2, 20, 1]], alvo: ['Preço (R$)', 'reais', 30, 600, 5], t: ([a], [B], z) => `${a} resmas de papel custam R$ ${z}. Quanto custam ${B} resmas do mesmo papel?` },
    { c: [['MB', 'megabytes', 'd', 40, 900, 10]], alvo: ['Segundos', 'segundos', 5, 120, 1], t: ([a], [B], z) => `Um arquivo de ${a} MB é baixado em ${z} segundos. Na mesma velocidade, quantos segundos leva um arquivo de ${B} MB?` },
    { c: [['Km', 'quilômetros', 'd', 60, 720, 12]], alvo: ['Litros', 'litros', 5, 60, 1], t: ([a], [B], z) => `Um carro gasta ${z} litros para rodar ${a} km. Mantendo o consumo, quantos litros gasta em ${B} km?` },
    { c: [['Técnicos', 'técnicos', 'i', 2, 15, 1]], alvo: ['Dias', 'dias', 3, 40, 1], t: ([a], [B], z) => `${a} técnicos instalam a rede de uma escola em ${z} dias. No mesmo ritmo, em quantos dias ${B} técnicos fariam esse serviço?`, mais: ([a], n, z) => `${a} técnicos instalam a rede de uma escola em ${z} dias. Se a equipe receber <b>mais ${n}</b> técnicos desde o início, em quantos dias o serviço fica pronto?` },
    { c: [['Torneiras', 'torneiras', 'i', 2, 12, 1]], alvo: ['Minutos', 'minutos', 10, 180, 2], t: ([a], [B], z) => `${a} torneiras iguais enchem um tanque em ${z} minutos. Em quantos minutos ${B} dessas torneiras enchem o mesmo tanque?`, mais: ([a], n, z) => `${a} torneiras iguais enchem um tanque em ${z} minutos. Abrindo <b>mais ${n}</b> torneiras iguais, em quantos minutos o tanque enche?` },
    { c: [['Km/h', 'velocidade', 'i', 40, 120, 10]], alvo: ['Minutos', 'minutos', 20, 240, 5], t: ([a], [B], z) => `A ${a} km/h, uma viagem leva ${z} minutos. Quantos minutos ela leva a ${B} km/h?` },
    { c: [['Cães', 'cães', 'i', 3, 30, 1]], alvo: ['Dias', 'dias', 5, 60, 1], t: ([a], [B], z) => `O estoque de ração de um canil alimenta ${a} cães por ${z} dias. Por quantos dias alimentaria ${B} cães?`, mais: ([a], n, z) => `O estoque de ração de um canil alimenta ${a} cães por ${z} dias. Se chegarem <b>mais ${n}</b> cães, por quantos dias o estoque vai durar?` },
    { c: [['Linhas por página', 'linhas por página', 'i', 20, 50, 2]], alvo: ['Páginas', 'páginas', 30, 300, 5], t: ([a], [B], z) => `Um relatório tem ${z} páginas, com ${a} linhas em cada uma. Se tivesse ${B} linhas por página, quantas páginas teria?` }
  ];
  const DUAS = [
    { c: [['Máquinas', 'máquinas', 'd', 2, 12, 1], ['Horas', 'horas', 'd', 2, 12, 1]], alvo: ['Peças', 'peças', 40, 900, 10], t: (a, B, z) => `${a[0]} máquinas iguais produzem ${z} peças em ${a[1]} horas. Quantas peças ${B[0]} dessas máquinas produzem em ${B[1]} horas?` },
    { c: [['Impressoras', 'impressoras', 'i', 2, 10, 1], ['Páginas', 'páginas', 'd', 100, 900, 50]], alvo: ['Minutos', 'minutos', 4, 60, 1], t: (a, B, z) => `${a[0]} impressoras iguais imprimem ${a[1]} páginas em ${z} minutos. Em quantos minutos ${B[0]} dessas impressoras imprimem ${B[1]} páginas?` },
    { c: [['Técnicos', 'técnicos', 'i', 2, 12, 1], ['Horas por dia', 'horas por dia', 'i', 4, 10, 1]], alvo: ['Dias', 'dias', 3, 40, 1], t: (a, B, z) => `${a[0]} técnicos, trabalhando ${a[1]} horas por dia, atualizam os computadores de uma prefeitura em ${z} dias. Quantos dias levariam ${B[0]} técnicos, trabalhando ${B[1]} horas por dia?` },
    { c: [['Páginas', 'páginas', 'd', 100, 900, 50], ['Dias', 'dias', 'i', 2, 15, 1]], alvo: ['Digitadores', 'digitadores', 2, 20, 1], t: (a, B, z) => `${z} digitadores passam a limpo ${a[0]} páginas em ${a[1]} dias. Quantos digitadores são necessários para ${B[0]} páginas em ${B[1]} dias, no mesmo ritmo?` }
  ];
  const TRES = [
    { c: [['Operários', 'operários', 'i', 3, 15, 1], ['Horas por dia', 'horas por dia', 'i', 4, 10, 1], ['Metros', 'metros', 'd', 20, 300, 10]], alvo: ['Dias', 'dias', 3, 40, 1], t: (a, B, z) => `${a[0]} operários, trabalhando ${a[1]} horas por dia, constroem ${a[2]} metros de muro em ${z} dias. Em quantos dias ${B[0]} operários, trabalhando ${B[1]} horas por dia, constroem ${B[2]} metros?` },
    { c: [['Metros', 'metros', 'd', 20, 300, 10], ['Dias', 'dias', 'i', 3, 20, 1], ['Horas por dia', 'horas por dia', 'i', 4, 10, 1]], alvo: ['Operários', 'operários', 3, 24, 1], t: (a, B, z) => `${z} operários asfaltam ${a[0]} metros de rua em ${a[1]} dias, trabalhando ${a[2]} horas por dia. Quantos operários são necessários para asfaltar ${B[0]} metros em ${B[1]} dias, trabalhando ${B[2]} horas por dia?` },
    { c: [['Costureiras', 'costureiras', 'd', 2, 12, 1], ['Dias', 'dias', 'd', 2, 12, 1], ['Horas por dia', 'horas por dia', 'd', 4, 10, 1]], alvo: ['Uniformes', 'uniformes', 40, 600, 10], t: (a, B, z) => `${a[0]} costureiras fazem ${z} uniformes em ${a[1]} dias, trabalhando ${a[2]} horas por dia. Quantos uniformes ${B[0]} costureiras fazem em ${B[1]} dias, trabalhando ${B[2]} horas por dia?` }
  ];
  // tabela da regra de três; setas: mostra ↑ ou ↓ em cada coluna
  function tabR3(q, setas) {
    const s = q.cols.map(c => c.rel === 'd' ? '↑' : '↓');
    return `<table class="tr3"><thead><tr>${[...q.cols.map(c => c.nome), q.alvo.nome].map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>
      <tr>${q.cols.map(c => `<td>${fmt(c.a)}</td>`).join('')}<td>${fmt(q.alvo.a)}</td></tr><tr>${q.cols.map(c => `<td>${fmt(c.b)}</td>`).join('')}<td><b>x</b></td></tr>
      ${setas ? `<tr class="st3">${s.map((x, i) => `<td class="${q.cols[i].rel}">${x}</td>`).join('')}<td class="d">↑</td></tr>` : ''}</tbody></table>`;
  }
  const frase = (c, q) => c.rel === 'd' ? `Mais ${c.un}, <b>mais</b> ${q.alvo.un}: direta ↑↑` : `Mais ${c.un}, <b>menos</b> ${q.alvo.un}: inversa ↑↓`;
  // a/x = produto das razões (a inversa entra virada)
  const razoes = q => q.cols.map(c => c.rel === 'd' ? [c.a, c.b] : [c.b, c.a]);
  function equacao(q) {
    const R = razoes(q);
    return `${fr(fmt(q.alvo.a), 'x')} = ${R.map(([n, d], i) => q.cols[i].rel === 'i' ? `<mark>${fr(fmt(n), fmt(d))}</mark>` : fr(fmt(n), fmt(d))).join(' × ')}`;
  }
  function contaR3(q) {
    const R = razoes(q), N = R.reduce((x, y) => x * y[0], 1), D = R.reduce((x, y) => x * y[1], 1), [n, d] = simp(N, D), p = [], a = q.alvo.a;
    if (R.length > 1) p.push(`Multiplique as frações e simplifique: ${fr(fmt(N), fmt(D))}${n !== N ? ` = ${fr(fmt(n), fmt(d))}` : ''}`);
    else if (n !== N) p.push(`Simplifique para facilitar: ${fr(fmt(N), fmt(D))} = ${fr(fmt(n), fmt(d))}`);
    p.push(`Multiplique em cruz: ${n === 1 ? '' : fmt(n)}x = ${fmt(a)} × ${fmt(d)} = ${n === 1 ? b(fmt(a * d)) : fmt(a * d)}`);
    if (n !== 1) p.push(`Divida: x = ${fmt(a * d)} ÷ ${fmt(n)} = ${b(fmt(q.r))}`);
    return p;
  }
  function sorteiaR3(ctxs, { limite = 1, maxR = 900, mais = false } = {}) {
    if (mais) ctxs = ctxs.filter(c => c.mais);
    for (;;) {
      const ctx = pick(ctxs), num = (de, ate, passo) => de + passo * rnd(0, Math.floor(Math.floor((ate - de) / passo) * limite));
      for (let t = 0; t < 400; t++) {
        const cols = ctx.c.map(([nome, un, rel, de, ate, ps]) => ({ nome, un, rel, a: num(de, ate, ps), b: num(de, ate, ps) }));
        const [nome, un, de, ate, ps] = ctx.alvo, z = num(de, ate, ps);
        const r = cols.reduce((x, c) => c.rel === 'd' ? x * c.b / c.a : x * c.a / c.b, z);
        if (!inteiro(r) || Math.round(r) === z || r < 2 || r < de / 3 || r > Math.min(maxR, ate * 1.6)) continue;
        if (cols.some(c => c.a === c.b) || (mais && cols[0].b <= cols[0].a + 1)) continue;
        const A = cols.map(c => c.a), B = cols.map(c => c.b), q = { cols, alvo: { nome, un, a: z }, r: Math.round(r), n: mais ? B[0] - A[0] : 0 };
        q.texto = mais ? ctx.mais(A, q.n, fmt(z)) : ctx.t(A, B, fmt(z));
        return q;
      }
    }
  }
  function itemR3(q) {
    const din = q.alvo.un === 'reais', um = q.cols.length === 1, c = q.cols[0];
    const errada = um ? (c.rel === 'd' ? q.alvo.a * c.a / c.b : q.alvo.a * c.b / c.a) : q.cols.reduce((x, c) => x * c.b / c.a, q.alvo.a);
    return {
      q3: q, enunciado: prob(q.texto), campos: [{ chave: 'r', rotulo: din ? 'R$' : '', depois: din ? '' : q.alvo.un }], resposta: { r: q.r }, mostrar: din ? rs(q.r) : `${fmt(q.r)} ${q.alvo.un}`, falado: 'do problema', teclado: 'decimal',
      passos: [...(q.n ? [`Cuidado: são <b>mais</b> ${q.n}. O total passa a ser ${c.a} + ${q.n} = ${c.b}`] : []), `Monte a tabela, com x no que a pergunta quer:${tabR3(q)}`,
        ...q.cols.map(c => frase(c, q)), `Monte a proporção, com o x sozinho de um lado${q.cols.some(c => c.rel === 'i') ? '. A razão <mark>inversa</mark> entra virada' : ''}: ${equacao(q)}`, ...contaR3(q)],
      quase: v => {
        if (q.n && igual(v.r, limpa(q.alvo.a * c.a / q.n))) return `Você usou ${q.n}, mas são mais ${q.n}`;
        if (igual(q.r, errada) || !(Math.abs(v.r - errada) <= .01)) return '';
        return um ? (c.rel === 'i' ? 'Você fez como direta, mas é inversa' : 'Você fez como inversa, mas é direta') : 'Você tratou tudo como direta';
      }
    };
  }
  const regra3 = nivel => itemR3(nivel === 3 && Math.random() < .4 ? sorteiaR3(SIMPLES, { mais: true }) : sorteiaR3(SIMPLES, { limite: { 1: .4, 2: .8, 3: 1 }[nivel] }));
  const composta = nivel => itemR3(sorteiaR3(nivel === 3 ? TRES : DUAS, { limite: { 1: .5, 2: 1, 3: 1 }[nivel] }));

  // Montador: a pessoa preenche a tabela, escolhe as setas e só então faz a conta
  const montador = gerar => el => {
    let q, fase, setas, msg, tom, vals;
    const novo = foco => { q = gerar().q3; fase = 0; setas = q.cols.map(() => ''); vals = {}; tom = ''; msg = 'Copie os números do problema para a tabela. No que a pergunta quer descobrir, escreva <b>x</b>.'; desenha(foco); };
    const certo = (l, i) => i === q.cols.length ? (l ? 'x' : q.alvo.a) : q.cols[i][l ? 'b' : 'a'];
    const bate = (l, i) => { const v = (vals[l + '-' + i] || '').trim().toLowerCase(), c = certo(l, i); return c === 'x' ? v === 'x' || v === '?' : igual(ler(v), c); };
    const nomes = () => [...q.cols.map(c => c.nome), q.alvo.nome];
    function desenha(foco, erros = []) {
      const N = q.cols.length + 1;
      const cel = (l, i) => fase ? `<td>${certo(l, i) === 'x' ? '<b>x</b>' : fmt(certo(l, i))}</td>`
        : `<td><input data-c="${l}-${i}" value="${(vals[l + '-' + i] || '').replace(/[&"<]/g, '')}" maxlength="7" autocapitalize="off" autocomplete="off"${erros.includes(l + '-' + i) ? ' class="ruim" aria-invalid="true"' : ''} aria-label="${nomes()[i]}, ${l ? '2ª' : '1ª'} linha"></td>`;
      const linha = l => `<tr>${Array.from({ length: N }, (_, i) => cel(l, i)).join('')}</tr>`;
      el.innerHTML = `<h2>Monte você: tabela e setas</h2><p class="prob3">${q.texto}</p>
        <form class="mont" novalidate><div class="rola"><table class="tr3"><thead><tr>${nomes().map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>${linha(0)}${linha(1)}
        ${fase ? `<tr class="st3">${q.cols.map((c, i) => `<td class="${setas[i]}">${setas[i] ? setas[i] === 'd' ? '↑' : '↓' : '?'}</td>`).join('')}<td class="d">↑</td></tr>` : ''}</tbody></table></div>
        ${fase === 1 ? q.cols.map((c, i) => `<div class="perg3"><span>Mais ${c.un}${q.cols.length > 1 ? ', com o resto igual' : ''}:</span><div class="chips">${[['d', '↑ mais'], ['i', '↓ menos']].map(([k, t]) => `<button type="button" data-s="${i}-${k}" aria-pressed="${setas[i] === k}">${t} ${q.alvo.un}</button>`).join('')}</div></div>`).join('') : ''}
        ${fase >= 2 ? `<p class="eq3">${equacao(q)}</p>` : ''}
        ${fase === 2 ? `<label class="campo"><span>x =</span><input id="mx" inputmode="decimal" maxlength="12" autocomplete="off" aria-label="valor de x"></label>` : ''}
        <p class="msg3 ${tom}" aria-live="polite">${msg}</p>
        ${fase === 3 ? `<ol class="pp">${contaR3(q).map(p => `<li>${p}</li>`).join('')}</ol>` : ''}
        <div class="acts">${fase < 3 ? `<button type="submit" class="go">${['Conferir tabela', 'Conferir setas', 'Conferir resposta'][fase]}</button><button type="button" class="mostra">Mostrar esta etapa</button>` : ''}<button type="button" class="outro">Outro problema</button></div></form>`;
      el.querySelector('form').onsubmit = e => { e.preventDefault(); confere(); };
      el.querySelector('.outro').onclick = () => novo(true);
      const mo = el.querySelector('.mostra'); if (mo) mo.onclick = () => avanca(true);
      el.querySelectorAll('[data-c]').forEach(x => x.oninput = () => { vals[x.dataset.c] = x.value; });
      el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { const [i, k] = x.dataset.s.split('-'); setas[i] = k; desenha(`[data-s="${i}-${k}"]`); });
      if (foco) { const f = el.querySelector(foco === true ? '.ruim, [data-c], [data-s], #mx, .outro' : foco); if (f) f.focus({ preventScroll: true }); }
    }
    function avanca(ajuda) {
      tom = ajuda ? '' : 'bom'; const ok = ajuda ? '' : '✓ ';
      if (fase === 0) msg = `${ok}${ajuda ? 'A tabela fica assim.' : 'Tabela certa!'} Agora as setas: a do x aponta para cima. Se a outra grandeza <b>aumentar</b>, o que acontece com ${q.alvo.un}?`;
      if (fase === 1) { setas = q.cols.map(c => c.rel); msg = `${ok}${q.cols.map(c => frase(c, q)).join('. ')}. ${q.cols.some(c => c.rel === 'i') ? 'A razão com seta contrária entra <mark>virada</mark>.' : 'Nenhuma razão precisa virar.'} Agora calcule o x.`; }
      if (fase === 2) msg = `${ok}${ajuda ? 'Resposta' : 'Isso mesmo'}: x = <b>${fmt(q.r)}</b> ${q.alvo.un}. Veja a conta:`;
      fase++; desenha(true);
    }
    function confere() {
      const nao = (t, erros, foco = true) => { msg = t; tom = 'mau'; desenha(foco, erros); };
      if (fase === 0) {
        const er = []; for (const l of [0, 1]) for (let i = 0; i <= q.cols.length; i++) if (!bate(l, i)) er.push(l + '-' + i);
        if (!er.length) return avanca();
        return nao(`Confira ${er.length > 1 ? `os ${er.length} campos marcados` : 'o campo marcado'}. A 1ª linha é a situação que já aconteceu; a 2ª é a da pergunta.${q.n ? ` E atenção: a questão diz “mais ${q.n}”.` : ''}`, er);
      }
      if (fase === 1) {
        if (setas.includes('')) return nao('Falta escolher uma seta.');
        const i = q.cols.findIndex((c, j) => c.rel !== setas[j]);
        if (i < 0) return avanca();
        const c = q.cols[i];
        return nao(`Olhe de novo “${c.nome}”: imagine o dobro de ${c.un}, sem mudar mais nada. Seriam precisos o dobro ou a metade de ${q.alvo.un}?`, [], `[data-s="${i}-d"]`);
      }
      const v = ler(el.querySelector('#mx').value);
      if (igual(v, q.r)) return avanca();
      nao(isNaN(v) ? 'Digite o valor de x.' : `Ainda não é ${fmt(v)}. Multiplique em cruz e depois divida.`);
    }
    novo();
  };

  // ================= PORCENTAGEM =================
  const dec = p => fmt(limpa(p / 100));
  function passosPct(p, V, r, f = fmt) {
    const s = [`${fmt(p)}% quer dizer ${fmt(p)} em cada 100: ${fr(fmt(p), 100)} = ${dec(p)}`, `Multiplique: ${dec(p)} × ${fmt(V)} = ${b(f(r))}`];
    const at = { 50: ['a metade', 2], 25: ['a quarta parte', 4], 20: ['a quinta parte', 5], 10: ['a décima parte', 10], 5: ['a metade de 10%', 20] }[p];
    if (at) s.push(`Atalho: ${p}% é ${at[0]}. ${fmt(V)} ÷ ${at[1]} = ${f(r)} ✓`);
    else if (p % 10 === 0 && p < 100) s.push(`Atalho: 10% de ${fmt(V)} é ${fmt(limpa(V / 10))}. Vezes ${p / 10} = ${f(r)} ✓`);
    return s;
  }
  function porcentagem(nivel, tipo = pick({ 1: ['de', 'de', 'dec'], 2: ['de', 'qual', 'probDe', 'probQual'], 3: ['qual', 'total', 'probTotal', 'probNao', 'pp'] }[nivel])) {
    if (tipo === 'dec') {
      const p = pick([rnd(1, 99), rnd(1, 9), 10 * rnd(1, 9), rnd(101, 180)]), r = limpa(p / 100);
      return {
        enunciado: `${p}% em decimal =`, resposta: { r }, mostrar: fmt(r), falado: `${p} por cento em decimal`,
        passos: [`Porcentagem é uma divisão por 100: ${fr(p, 100)}`, `Dividir por 100 é andar a vírgula duas casas para a esquerda: ${p} → ${b(fmt(r))}`, ...(p < 10 ? [`Cuidado com o zero: ${p}% é ${fmt(r)}, e não ${fmt(p / 10)}, que seria ${p * 10}%`] : [])],
        quase: v => v.r === p / 10 ? 'Faltou uma casa: a vírgula anda duas' : ''
      };
    }
    if (tipo === 'de' || tipo === 'probDe' || tipo === 'probNao') {
      const [p, V] = sorteia(() => [nivel === 1 ? pick([10, 20, 25, 50, 5, 30, 75]) : pick([5 * rnd(1, 19), rnd(2, 98)]), nivel === 1 ? 20 * rnd(1, 30) : 10 * rnd(4, 120)], ([p, V]) => inteiro(p * V / 100)), r = p * V / 100;
      if (tipo === 'de') return { enunciado: `${p}% de ${fmt(V)} =`, resposta: { r }, mostrar: fmt(r), passos: passosPct(p, V, r), falado: `${p} por cento de ${V}` };
      const nao = tipo === 'probNao', [t, q1, q2, un] = pick([
        [`Uma câmara municipal tem ${fmt(V)} servidores, e ${p}% deles trabalham no atendimento ao público.`, 'Quantos trabalham no atendimento?', 'Quantos <b>não</b> trabalham no atendimento?', 'servidores'],
        [`De ${fmt(V)} candidatos inscritos, ${p}% faltaram à prova.`, 'Quantos faltaram?', 'Quantos <b>fizeram</b> a prova?', 'candidatos'],
        [`Um disco de ${fmt(V)} GB está com ${p}% do espaço ocupado.`, 'Quantos GB estão ocupados?', 'Quantos GB estão <b>livres</b>?', 'GB']
      ]), R = nao ? V - r : r;
      return {
        enunciado: prob(`${t} ${nao ? q2 : q1}`), campos: [{ chave: 'r', depois: un }], resposta: { r: R }, mostrar: `${fmt(R)} ${un}`, falado: 'do problema',
        passos: nao ? [`A pergunta quer o <b>resto</b>. O total é 100%: 100% − ${p}% = ${100 - p}%`, ...passosPct(100 - p, V, R)] : passosPct(p, V, r),
        quase: v => nao && v.r !== R && igual(v.r, r) ? 'Você achou a outra parte; releia a pergunta' : ''
      };
    }
    if (tipo === 'qual' || tipo === 'probQual') {
      const [V, p] = sorteia(() => [nivel === 2 ? pick([20, 25, 40, 50, 60, 80, 120, 150, 200, 300, 400]) : pick([16, 32, 40, 48, 64, 80, 120, 160, 240, 250, 320, 400]), nivel === 2 ? 5 * rnd(1, 19) : 2.5 * rnd(1, 39)], ([V, p]) => inteiro(V * p / 100) && V * p >= 200), A = Math.round(V * p / 100);
      const t = tipo === 'qual' ? `${A} é quantos por cento de ${V}?` : pick([`Em uma prova de ${V} questões, Paula acertou ${A}. Qual foi a porcentagem de acertos?`, `De ${V} chamados abertos no suporte, ${A} já foram resolvidos. Que porcentagem foi resolvida?`, `Em um lote de ${V} teclados, ${A} vieram com defeito. Qual é a porcentagem com defeito?`]);
      return {
        enunciado: prob(t), campos: [{ chave: 'r', depois: '%' }], resposta: { r: p }, mostrar: `${fmt(p)}%`, falado: 'porcentagem',
        passos: [`Parte em cima, total embaixo: ${fr(A, V)}`, `Divida: ${A} ÷ ${V} = ${fmt(limpa(A / V))}`, `Multiplique por 100 para virar porcentagem: ${b(fmt(p) + '%')}`],
        quase: v => igual(v.r, limpa(A / V)) ? 'Falta multiplicar por 100' : ''
      };
    }
    if (tipo === 'pp') {
      const [p, q] = sorteia(() => [5 * rnd(2, 18), 5 * rnd(2, 18)], ([p, q]) => inteiro(p * q / 10)), r = p * q / 100;
      return {
        enunciado: prob(`Em uma empresa, ${q}% dos funcionários são da área de TI. Desses, ${p}% trabalham de casa. Que porcentagem de <b>todos</b> os funcionários é de TI e trabalha de casa?`),
        campos: [{ chave: 'r', depois: '%' }], resposta: { r }, mostrar: `${fmt(r)}%`, falado: 'porcentagem',
        passos: [`É uma porcentagem de outra: ${p}% <b>de</b> ${q}%. O “de” vira multiplicação`, `${dec(p)} × ${dec(q)} = ${fmt(limpa(r / 100))}`, `Em porcentagem: ${b(fmt(r) + '%')}`, `Confira com 100 funcionários: ${q} são de TI, e ${p}% de ${q} = ${fmt(r)} ✓`]
      };
    }
    // acha o todo a partir da parte
    const [p, T] = sorteia(() => [5 * rnd(1, 19), 10 * rnd(4, 150)], ([p, T]) => inteiro(p * T / 100) && p !== 50), A = p * T / 100;
    const t = tipo === 'total' ? `${p}% de um número é ${fmt(A)}. Qual é o número?` : pick([`Já foram digitalizados ${fmt(A)} processos, o que representa ${p}% do total. Quantos processos existem ao todo?`, `Em uma cidade, ${fmt(A)} alunos usam o transporte escolar, ou seja, ${p}% dos alunos. Quantos alunos há ao todo?`]);
    return {
      enunciado: prob(t), resposta: { r: T }, mostrar: fmt(T), falado: 'valor total',
      passos: [`${fmt(A)} é a <b>parte</b>, e a pergunta quer o total, que é 100%`, `${dec(p)} × total = ${fmt(A)}. Então divida: total = ${fmt(A)} ÷ ${dec(p)} = ${b(fmt(T))}`, `Outro jeito: ache 1% e multiplique por 100. ${fmt(A)} ÷ ${p} = ${fmt(limpa(A / p))}; vezes 100 = ${fmt(T)} ✓`],
      quase: v => igual(v.r, limpa(p * A / 100)) ? `Você calculou ${p}% da parte, mas ela já é os ${p}%` : ''
    };
  }

  // ================= AUMENTOS E DESCONTOS =================
  const COISAS = ['Um monitor', 'Uma impressora', 'Uma cadeira de escritório', 'Um roteador', 'Um curso on-line', 'Uma mochila'];
  const fator = (p, sobe) => limpa(1 + (sobe ? p : -p) / 100);
  const passoFator = (p, sobe) => `${sobe ? `Aumento de ${fmt(p)}%: fica 100% + ${fmt(p)}% = ${fmt(100 + p)}%` : `Desconto de ${fmt(p)}%: fica 100% − ${fmt(p)}% = ${fmt(100 - p)}%`}. Fator: ${b(fmt(fator(p, sobe)))}`;
  function variacao(nivel, tipo = pick({ 1: ['final'], 2: ['final', 'taxa', 'taxa'], 3: ['taxa', 'antes', 'antes'] }[nivel])) {
    const sobe = Math.random() < .5, c = pick(COISAS), ps = nivel === 1 ? [5, 10, 20, 25, 30, 50] : [4, 5, 8, 10, 12, 15, 18, 20, 25, 30, 35, 40, 60];
    const [p, V] = sorteia(() => [pick(ps), nivel === 1 ? 20 * rnd(2, 40) : 5 * rnd(8, 240)], ([p, V]) => tipo === 'final' && nivel > 1 ? inteiro(V * p / 10) : inteiro(V * p / 100));
    const F = limpa(V * fator(p, sobe)), dif = limpa(V * p / 100);
    if (tipo === 'final') return {
      enunciado: prob(`${c} custa ${rs(V)}. ${sobe ? `O preço vai subir ${p}%. Qual será o novo preço?` : `À vista, há desconto de ${p}%. Qual é o preço à vista?`}`), campos: [{ chave: 'r', rotulo: 'R$' }], resposta: { r: F }, mostrar: rs(F), falado: 'preço final em reais',
      passos: [passoFator(p, sobe), `Multiplique pelo fator: ${fmt(V)} × ${fmt(fator(p, sobe))} = ${b(rs(F))}`, `Confira pelo outro caminho: ${p}% de ${fmt(V)} = ${rs(dif)}, e ${rs(V)} ${sobe ? '+' : '−'} ${rs(dif)} = ${rs(F)} ✓`],
      quase: v => v.r !== F && igual(v.r, dif) ? `Esse é só o valor do ${sobe ? 'aumento' : 'desconto'}` : ''
    };
    if (tipo === 'taxa') return {
      enunciado: prob(`${c} passou de ${rs(V)} para ${rs(F)}. Qual foi a porcentagem de ${sobe ? 'aumento' : 'desconto'}?`), campos: [{ chave: 'r', depois: '%' }], resposta: { r: p }, mostrar: `${p}%`, falado: 'porcentagem da variação',
      passos: [`Quanto mudou: ${sobe ? `${fmt(F)} − ${fmt(V)}` : `${fmt(V)} − ${fmt(F)}`} = ${fmt(dif)}`, `Compare com o valor <b>de antes</b>: ${fr(fmt(dif), fmt(V))} = ${dec(p)}`, `Em porcentagem: ${b(p + '%')}`],
      quase: v => Math.abs(v.r - dif / F * 100) < .06 ? 'Você comparou com o preço novo; use o de antes' : igual(v.r, sobe ? 100 + p : 100 - p) && v.r !== p ? 'Falta comparar com 100%' : ''
    };
    return {
      enunciado: prob(`Depois de um ${sobe ? 'aumento' : 'desconto'} de ${p}%, ${c.toLowerCase()} passou a custar ${rs(F)}. Quanto custava antes?`), campos: [{ chave: 'r', rotulo: 'R$' }], resposta: { r: V }, mostrar: rs(V), falado: 'preço anterior em reais',
      passos: [passoFator(p, sobe), `Preço antigo × ${fmt(fator(p, sobe))} = ${fmt(F)}`, `Para voltar, <b>divida</b> pelo fator: ${fmt(F)} ÷ ${fmt(fator(p, sobe))} = ${b(rs(V))}`, `Pegadinha: ${sobe ? 'tirar' : 'somar'} ${p}% de ${fmt(F)} daria ${rs(Math.round(F * fator(p, !sobe) * 100) / 100)}, que está errado. Os ${p}% foram calculados sobre o preço antigo`],
      quase: v => Math.abs(v.r - F * fator(p, !sobe)) < .011 ? `Você calculou os ${p}% sobre o preço novo` : ''
    };
  }

  // ================= VARIAÇÕES SUCESSIVAS =================
  const SENT = [{ v: 1, t: 'Aumento' }, { v: 2, t: 'Desconto' }];
  function sucessivos(nivel, tipo = pick({ 1: ['valor'], 2: ['taxa', 'taxa', 'valor'], 3: ['taxa3', 'taxa', 'volta', 'antes'] }[nivel])) {
    if (tipo === 'volta') { // aumento p -> desconto que devolve o preço, e o contrário
      const [p, r] = pick([[25, 20], [100, 50], [60, 37.5]]), sobe = p === 100 || p === 60 || Math.random() < .5, [x, y] = sobe ? [p, r] : [r, p];
      const f = fator(x, sobe), g = limpa(100 * f);
      return {
        enunciado: prob(`O preço de um produto ${sobe ? 'subiu' : 'caiu'} ${fmt(x)}%. Que porcentagem de ${sobe ? 'desconto' : 'aumento'} faz o preço voltar ao valor de antes?`), campos: [{ chave: 'r', depois: '%' }], resposta: { r: y }, mostrar: `${fmt(y)}%`, falado: 'porcentagem para voltar ao preço',
        passos: [`Escolha um preço fácil: ${rs(100)}. Depois ${sobe ? 'do aumento' : 'do desconto'}, fica ${rs(g)}`, `Para voltar a R$ 100, precisa ${sobe ? 'cair' : 'subir'} ${rs(x)}. Mas agora a comparação é com ${fmt(g)}: ${fr(fmt(x), fmt(g))} = ${fmt(limpa(x / g))}`, `Resposta: ${b(fmt(y) + '%')}`],
        quase: v => igual(v.r, x) ? 'Não é a mesma porcentagem: a base mudou' : ''
      };
    }
    const n = tipo === 'taxa3' ? 3 : 2, ps = nivel === 1 ? [10, 20, 50] : [5, 10, 15, 20, 25, 30, 40, 50];
    const [P, S] = sorteia(() => [Array.from({ length: n }, () => pick(ps)), Array.from({ length: n }, () => Math.random() < .5)], ([P, S]) => { const f = P.reduce((x, p, i) => x * fator(p, S[i]), 1); return !igual(limpa(f), 1) && centavos(limpa(f * 10)); });
    const fs = P.map((p, i) => fator(p, S[i])), f = limpa(fs.reduce((x, y) => x * y, 1)), nome = i => `${S[i] ? 'aumento' : 'desconto'} de ${P[i]}%`;
    const seq = P.map((_, i) => nome(i)), hist = n === 2 && S[0] === S[1] ? `dois ${S[0] ? 'aumentos' : 'descontos'} seguidos, de ${P[0]}% e ${P[1]}%` : `${seq.slice(0, -1).join(', ')} e, depois, ${seq[n - 1]}`;
    const fatores = [...P.map((p, i) => passoFator(p, S[i])), `Multiplique os fatores: ${fs.map(fmt).join(' × ')} = ${b(fmt(f))}`];
    if (tipo === 'valor' || tipo === 'antes') {
      const V = sorteia(() => (nivel === 1 ? 100 : 20) * rnd(1, nivel === 1 ? 8 : 60), V => inteiro(limpa(V * f * (tipo === 'valor' ? 10 : 1)))), F = limpa(V * f), c = pick(COISAS), somado = limpa(1 + soma(P.map((p, i) => S[i] ? p : -p)) / 100);
      if (tipo === 'valor') {
        let v = V; const passo = P.map((p, i) => { const a = v; v = limpa(v * fs[i]); return `${rs(a)} → ${rs(v)}`; });
        return {
          enunciado: prob(`${c} de ${rs(V)} teve ${hist}. Qual é o preço final?`), campos: [{ chave: 'r', rotulo: 'R$' }], resposta: { r: F }, mostrar: rs(F), falado: 'preço final em reais',
          passos: [...fatores, `Preço final: ${fmt(V)} × ${fmt(f)} = ${b(rs(F))}`, `Uma de cada vez: ${passo.join('; ')} ✓`],
          quase: v => igual(v.r, limpa(V * somado)) ? 'Você juntou as porcentagens; a 2ª é sobre o novo preço' : ''
        };
      }
      return {
        enunciado: prob(`Após ${hist}, ${c.toLowerCase()} passou a custar ${rs(F)}. Quanto custava no começo?`), campos: [{ chave: 'r', rotulo: 'R$' }], resposta: { r: V }, mostrar: rs(V), falado: 'preço inicial em reais',
        passos: [...fatores, `Preço do começo × ${fmt(f)} = ${fmt(F)}. Divida: ${fmt(F)} ÷ ${fmt(f)} = ${b(rs(V))}`]
      };
    }
    const r = limpa(Math.abs(f - 1) * 100), sobe = f > 1, bruto = Math.abs(soma(P.map((p, i) => S[i] ? p : -p)));
    return {
      enunciado: prob(`Um produto teve ${hist}. Isso equivale a uma única variação de quanto?`), campos: [{ chave: 'q', opcoes: SENT, falado: 'aumento ou desconto' }, { chave: 'r', depois: '%' }], resposta: { q: sobe ? 1 : 2, r }, mostrar: `${sobe ? 'aumento' : 'desconto'} de ${fmt(r)}%`, falado: 'da variação única',
      passos: [...fatores, sobe ? `${fmt(f)} é ${fmt(limpa(f * 100))}%, ou seja, passou de 100%: ${b(`aumento de ${fmt(r)}%`)}` : `${fmt(f)} é ${fmt(limpa(f * 100))}%. Para 100% faltam ${fmt(r)}%: ${b(`desconto de ${fmt(r)}%`)}`],
      quase: v => v.r === bruto && bruto !== r ? 'Você juntou as porcentagens; multiplique os fatores' : igual(v.r, r) ? 'O número está certo, mas o sentido não' : ''
    };
  }

  // ================= TEXTOS DO MODO APRENDER =================
  const exemploR3 = { cols: [{ nome: 'Pintores', un: 'pintores', rel: 'i', a: 4, b: 6 }], alvo: { nome: 'Dias', un: 'dias', a: 9 }, r: 6 };
  const TOPICOS = [
    {
      id: 'razao', nome: 'Razão', gerar: n => razao(n), n: 8, dica: 'Quando a resposta for uma razão, simplifique.',
      texto: `<p><b>Razão</b> é uma comparação por divisão. Se há 10 carros e 15 motos, a razão entre carros e motos é ${fr(10, 15)} = ${fr(2, 3)}: para cada 2 carros, 3 motos.</p>
      <ul><li><b>A ordem importa:</b> o que vem primeiro na pergunta fica em cima. De motos para carros, seria ${fr(3, 2)}.</li>
      <li><b>Velocidade média</b> é a razão entre distância e tempo: 180 km em 2 h dão 90 km/h.</li>
      <li><b>Escala</b> é a razão entre o desenho e o real, na mesma unidade. Em 1 : 200, cada 1 cm do desenho vale 200 cm, que são 2 m.</li></ul>
      <div class="regra">Pegadinha comum: comparar com o <b>total</b>. A razão entre carros e o total de veículos é ${fr(10, 25)} = ${fr(2, 5)}, e não ${fr(2, 3)}.</div>`
    },
    {
      id: 'proporcao', nome: 'Proporção', gerar: n => proporcao(n), n: 8,
      texto: `<p><b>Proporção</b> é a igualdade entre duas razões: ${fr(2, 3)} = ${fr(8, 12)}. Nela, a <b>multiplicação em cruz</b> dá o mesmo resultado: 2 × 12 = 3 × 8 = 24.</p>
      <p><b>Para achar o x</b> em ${fr(5, 8)} = ${fr('x', 24)}:</p>
      <ol><li>Multiplique em cruz: 8x = 5 × 24 = 120.</li><li>Divida: x = 120 ÷ 8 = <b>15</b>.</li></ol>
      <p><b>Quando a questão dá a soma,</b> pense em partes. Dois números estão na razão ${fr(2, 3)} e somam 40: são 2 + 3 = 5 partes, e cada uma vale 40 ÷ 5 = 8. Os números são 2 × 8 = 16 e 3 × 8 = 24.</p>
      <div class="regra">Se a questão der a <b>diferença</b>, subtraia as partes em vez de somar: 3 − 2 = 1 parte.</div>`
    },
    {
      id: 'grandezas', nome: 'Direta ou inversa?', gerar: grandezas, n: 8, dica: 'Pergunte sempre: se uma dobrar, o que acontece com a outra?',
      texto: `<p>Duas grandezas são <b>proporcionais</b> quando uma muda e a outra acompanha na mesma medida.</p>
      <table><tr><th></th><th>se uma dobra…</th><th>não muda</th></tr><tr><td>Direta ↑↑</td><td>a outra dobra</td><td>a divisão</td></tr><tr><td>Inversa ↑↓</td><td>a outra cai pela metade</td><td>a multiplicação</td></tr></table>
      <p><b>Direta:</b> litros e preço. 2 litros por R$ 12 e 4 litros por R$ 24: 12 ÷ 2 = 24 ÷ 4 = 6.</p>
      <p><b>Inversa:</b> pedreiros e dias. 2 pedreiros em 12 dias e 4 pedreiros em 6 dias: 2 × 12 = 4 × 6 = 24.</p>
      <div class="regra">“Aumentam juntas” <b>não basta</b> para ser direta. O lado e a área do quadrado crescem juntos, mas o dobro do lado dá 4 vezes a área.</div>`
    },
    {
      id: 'divprop', nome: 'Divisão proporcional', gerar: n => divprop(n), n: 5, dica: 'Digite quanto cada pessoa recebe.',
      texto: `<p>É repartir um valor em partes que seguem <b>pesos</b>, e não em partes iguais.</p>
      <p><b>Direta:</b> R$ 500 em partes proporcionais a 2 e 3.</p>
      <ol><li>Some os pesos: 2 + 3 = 5.</li><li>Ache o valor de cada parte: 500 ÷ 5 = 100.</li><li>Multiplique: 2 × 100 = 200 e 3 × 100 = 300.</li></ol>
      <p><b>Inversa:</b> quem tem o número maior recebe menos. Troque cada número pelo inverso: 2 e 3 viram ${fr(1, 2)} e ${fr(1, 3)}, ou seja, ${fr(3, 6)} e ${fr(2, 6)}. Os pesos são <b>3 e 2</b>. Daí em diante, é igual à direta.</p>
      <p><b>Mista:</b> o que é direto vai em cima e o que é inverso vai embaixo. Com 4 anos de serviço e 3 faltas, o peso é ${fr(4, 3)}.</p>
      <div class="regra">Confira sempre: a soma das partes tem que dar o valor total.</div>`
    },
    {
      id: 'regra3', nome: 'Regra de três simples', gerar: regra3, n: 6, extra: montador(() => regra3(2)),
      texto: `<p>A regra de três acha um valor quando você conhece os outros três. Exemplo: 4 pintores pintam um prédio em 9 dias. E 6 pintores?</p>
      <ol><li><b>Monte a tabela</b>, com x no que a pergunta quer.</li><li><b>Decida a relação.</b> Mais pintores, menos dias: inversa. Setas contrárias.</li><li><b>Monte a proporção.</b> Se for direta, copie como está. Se for inversa, <b>vire</b> a outra razão.</li><li><b>Multiplique em cruz.</b></li></ol>
      ${tabR3(exemploR3, true)}
      <p>${equacao(exemploR3)}, então 6x = 9 × 4 = 36 e x = <b>6 dias</b>.</p>
      <div class="regra">Antes de marcar, veja se faz sentido: com mais pintores, a resposta tinha que ser <b>menor</b> que 9. Se desse 13,5, seria sinal de que faltou virar.</div>`
    },
    {
      id: 'composta', nome: 'Regra de três composta', gerar: composta, n: 4, extra: montador(() => composta(pick([2, 2, 3]))),
      texto: `<p>É a regra de três com <b>três ou mais grandezas</b>. O segredo é comparar <b>uma de cada vez com o x</b>, imaginando que as outras não mudam.</p>
      <p>Exemplo: 3 impressoras imprimem 600 páginas em 10 minutos. Em quantos minutos 5 impressoras imprimem 1.500 páginas?</p>
      ${tabR3({ cols: [{ nome: 'Impressoras', rel: 'i', a: 3, b: 5 }, { nome: 'Páginas', rel: 'd', a: 600, b: 1500 }], alvo: { nome: 'Minutos', a: 10 } }, true)}
      <ul><li>Mais impressoras, menos minutos: inversa. Essa razão vira: ${fr(5, 3)}.</li><li>Mais páginas, mais minutos: direta. Fica como está: ${fr(600, '1.500')} = ${fr(2, 5)}.</li></ul>
      <p>${fr(10, 'x')} = ${fr(5, 3)} × ${fr(2, 5)} = ${fr(2, 3)}, então 2x = 30 e x = <b>15 minutos</b>.</p>
      <div class="regra">Não compare as grandezas entre si, como impressoras com páginas. A comparação é sempre com a coluna do <b>x</b>.</div>`
    },
    {
      id: 'porcentagem', nome: 'Porcentagem', gerar: n => porcentagem(n),
      texto: `<p><b>Por cento</b> quer dizer “em cada 100”: 35% = ${fr(35, 100)} = 0,35. Quase toda questão é uma destas três:</p>
      <ul><li><b>Achar a parte:</b> 35% de 200 = 0,35 × 200 = 70.</li><li><b>Achar a porcentagem:</b> 70 é quanto de 200? 70 ÷ 200 = 0,35 = 35%.</li><li><b>Achar o total:</b> 70 é 35% de quanto? 70 ÷ 0,35 = 200.</li></ul>
      <p><b>De cabeça:</b> 10% é dividir por 10. A partir dele você monta o resto: 5% é a metade, 20% é o dobro e 35% é 10% + 10% + 10% + 5%.</p>
      <div class="regra">Porcentagem de porcentagem se <b>multiplica</b>: 20% de 50% = 0,20 × 0,50 = 0,10 = 10%.</div>`
    },
    {
      id: 'variacao', nome: 'Aumentos e descontos', gerar: n => variacao(n), n: 8,
      texto: `<p>O caminho mais rápido é o <b>fator</b>: some ou tire a porcentagem de 100% e escreva em decimal.</p>
      <table><tr><th>variação</th><th>fica</th><th>fator</th></tr><tr><td>+ 20%</td><td>120%</td><td>1,20</td></tr><tr><td>− 20%</td><td>80%</td><td>0,80</td></tr><tr><td>+ 5%</td><td>105%</td><td>1,05</td></tr></table>
      <ul><li><b>Preço novo</b> = antigo × fator. R$ 150 com 20% de desconto: 150 × 0,80 = R$ 120.</li><li><b>Preço antigo</b> = novo ÷ fator. Custa R$ 120 depois de 20% de desconto: 120 ÷ 0,80 = R$ 150.</li><li><b>Porcentagem da mudança</b> = diferença ÷ valor <b>antigo</b>. De 80 para 100: 20 ÷ 80 = 25%.</li></ul>
      <div class="regra">Para voltar ao preço antigo, não some 20% de volta: 120 + 20% = 144, e não 150. A porcentagem foi calculada sobre outro valor.</div>`
    },
    {
      id: 'sucessivos', nome: 'Variações sucessivas', gerar: n => sucessivos(n), n: 6, dica: 'Não some as porcentagens: multiplique os fatores.',
      texto: `<p>Quando há um aumento ou desconto <b>depois do outro</b>, o segundo é calculado sobre o preço já mudado. Por isso as porcentagens não se somam: os <b>fatores se multiplicam</b>.</p>
      <p>Dois descontos seguidos, de 20% e 10%:</p>
      <ol><li>Fatores: 0,80 e 0,90.</li><li>Multiplique: 0,80 × 0,90 = 0,72.</li><li>Sobrou 72% do preço, então o desconto total foi de <b>28%</b>, e não de 30%.</li></ol>
      <div class="regra">Subir 10% e depois cair 10% <b>não</b> volta ao começo: 1,10 × 0,90 = 0,99. O preço fica 1% menor.</div>`
    }
  ];

  return { TOPICOS, itemR3, razao, proporcao, divprop, porcentagem, variacao, sucessivos };
})();
if (typeof module !== 'undefined') module.exports = Mod3;
