/* Módulo 1 — Operações básicas
   Geradores de exercícios + textos do modo Aprender (escritos para este app). */
'use strict';
const Mod1 = (() => {
  const { rnd, pick, fmt, fixo, embaralhar, armar, chave } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;


  // ================= TABUADA =================
  function tabuada(op, t, m) {
    if (op === 'x') {
      const r = t * m, p = [];
      if (t === 1 || m === 1) p.push(`Multiplicar por 1 não muda o número: ${t} × ${m} = ${b(r)}`);
      else if (m === 10) p.push(`Vezes 10: coloque um zero no final do ${t}`, `${t} × 10 = ${b(r)}`);
      else if (m === 5) p.push(`Vezes 5 é a metade de vezes 10`, `${t} × 10 = ${t * 10}`, `Metade de ${t * 10} = ${b(r)}`);
      else if (m === 9) p.push(`Vezes 9 é vezes 10 menos uma vez o número`, `${t} × 10 = ${t * 10}`, `${t * 10} − ${t} = ${b(r)}`);
      else if (m <= 4) p.push(`${t} × ${m} é somar o ${t}, ${m} vezes`, `${Array(m).fill(t).join(' + ')} = ${b(r)}`);
      else p.push(`Quebre o ${m} em 5 + ${m - 5}`, `${t} × 5 = ${t * 5}`, `${t} × ${m - 5} = ${t * (m - 5)}`, `Some as partes: ${t * 5} + ${t * (m - 5)} = ${b(r)}`);
      return { enunciado: `${t} × ${m} =`, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${t} vezes ${m}`, teclado: 'numeric' };
    }
    const D = t * m;
    return {
      enunciado: `${D} ÷ ${t} =`, resposta: { r: m }, mostrar: fmt(m), falado: `${D} dividido por ${t}`, teclado: 'numeric',
      passos: [`Divisão é a pergunta ao contrário: que número vezes ${t} dá ${D}?`, `Na tabuada do ${t}: ${t} × ${m} = ${D}`, `Então ${D} ÷ ${t} = ${b(m)}`]
    };
  }
  const faixaT = { 1: [2, 5], 2: [2, 9], 3: [6, 12] };

  // ================= CONTAS ARMADAS: ajudantes =================
  const ORD = ['Unidades', 'Dezenas', 'Centenas', 'Milhares', 'Dezenas de milhar', 'Centenas de milhar'];
  const dig = n => [...String(n)].reverse().map(Number); // algarismos da direita para a esquerda
  const linhaVai = (v, n) => ({ c: Array.from({ length: n }, (_, i) => v[n - 1 - i] || ''), peq: true });

  // adição armada com "vai um"
  function somaArmada(a, c) {
    const da = dig(a), dc = dig(c), n = Math.max(da.length, dc.length), vais = [], txt = [];
    let vai = 0;
    for (let i = 0; i < n; i++) {
      const x = da[i] || 0, y = dc[i] || 0, s = x + y + vai, ult = i === n - 1;
      const conta = (vai ? `${vai} + ` : '') + `${x} + ${y} = ${s}`;
      if (s >= 10 && !ult) { txt.push(`${ORD[i]}: ${conta} → escreve ${s % 10} e vai 1`); vai = 1; vais[i + 1] = '1'; }
      else { txt.push(`${ORD[i]}: ${conta}${ult && s >= 10 ? ` → escreve ${s} (é a última coluna)` : ` → escreve ${s}`}`); vai = 0; }
    }
    const base = [{ s: String(a) }, { s: String(c), sinal: '+' }, { regua: true }];
    const tem = vais.some(Boolean);
    return {
      montada: armar(base),
      pronta: armar([...(tem ? [linhaVai(vais, n)] : []), ...base, { s: String(a + c), res: true }]),
      txt
    };
  }

  // subtração armada com "empresta"
  function subArmada(a, c) {
    const da = dig(a), dc = dig(c), n = da.length, top = da.slice(), novo = [], risca = [], txt = [];
    for (let i = 0; i < n; i++) {
      const y = dc[i] || 0, orig = da[i], emprestou = top[i] !== orig;
      let t = top[i], f = `${ORD[i]}: `;
      if (i === n - 1 && t === 0 && y === 0) { txt.push(`${ORD[i]}: ficou 0, não precisa escrever`); continue; }
      if (t < y) {
        top[i + 1] -= 1;
        if (t < 0) f += `o 0 não tinha o que emprestar: pega 1 da casa da esquerda (vira 10) e, como já emprestou 1, fica 9. `;
        else f += (emprestou ? `o ${orig} emprestou 1 e ficou ${t}. ` : '') + `${t} é menor que ${y}: pega 1 emprestado da casa da esquerda e o ${t} vira ${t + 10}. `;
        t += 10;
      } else if (emprestou) f += `o ${orig} emprestou 1 e ficou ${t}. `;
      f += `${t} − ${y} = ${t - y}`;
      txt.push(f);
      if (t !== orig) { novo[i] = String(t); risca[i] = true; }
    }
    const base = [{ s: String(a) }, { s: String(c), sinal: '−' }, { regua: true }];
    return {
      montada: armar(base),
      pronta: armar([...(novo.some(Boolean) ? [linhaVai(novo, n)] : []), { s: String(a), risca }, base[1], base[2], { s: String(a - c), res: true }]),
      txt
    };
  }

  // multiplicação armada (fator de 1 ou 2 algarismos)
  function multArmada(a, c) {
    const base = [{ s: String(a) }, { s: String(c), sinal: '×' }, { regua: true }];
    if (c < 10) {
      const da = dig(a), vais = [], txt = []; let vai = 0;
      da.forEach((x, i) => {
        const p = x * c + vai, ult = i === da.length - 1;
        const conta = `${c} × ${x} = ${x * c}` + (vai ? `, mais ${vai} que foi = ${p}` : '');
        if (ult) txt.push(`${ORD[i]}: ${conta} → escreve ${p}`);
        else { txt.push(`${ORD[i]}: ${conta} → escreve ${p % 10}${p >= 10 ? ` e vai ${Math.floor(p / 10)}` : ''}`); vai = Math.floor(p / 10); if (vai) vais[i + 1] = String(vai); }
      });
      return { montada: armar(base), pronta: armar([...(vais.some(Boolean) ? [linhaVai(vais, da.length)] : []), ...base, { s: String(a * c), res: true }]), txt };
    }
    const u = c % 10, t = Math.floor(c / 10) % 10, p1 = a * u, p2 = a * t;
    const txt = [
      `Multiplique ${a} pelo algarismo das unidades (${u}): ${a} × ${u} = ${p1}`,
      `Agora pelo algarismo das dezenas (${t}): ${a} × ${t} = ${p2}. Escreva uma casa para a esquerda, porque esse ${t} vale ${t * 10}`,
      `Some as duas linhas: ${p1} + ${p2 * 10} = ${a * c}`
    ];
    return {
      montada: armar(base),
      pronta: armar([...base, { s: String(p1) }, { s: String(p2), desloc: 1, sinal: '+' }, { regua: true }, { s: String(a * c), res: true }]),
      txt
    };
  }
  const passosArmados = (x, intro = 'Monte a conta: unidade embaixo de unidade, dezena embaixo de dezena') =>
    [`${intro}${x.montada}`, ...x.txt, `Conta pronta:${x.pronta}`];

  // ================= ADIÇÃO E SUBTRAÇÃO =================
  function adicao(nivel, op = pick(['+', '−'])) {
    const d = nivel + 1; // 2, 3 ou 4 algarismos
    let a = rnd(10 ** (d - 1), 10 ** d - 1), c = rnd(10 ** (d - 1), 10 ** d - 1);
    if (op === '−') { if (a === c) a++; if (a < c) [a, c] = [c, a]; }
    const r = op === '+' ? a + c : a - c;
    const p = passosArmados(op === '+' ? somaArmada(a, c) : subArmada(a, c));
    if (op === '−') p.push(`Prova real: ${fmt(r)} + ${fmt(c)} = ${fmt(a)} ✓`);
    return { enunciado: `${fmt(a)} ${op} ${fmt(c)} =`, armada: { linhas: [{ s: String(a) }, { s: String(c), sinal: op }, { regua: true }] }, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${a} ${op === '+' ? 'mais' : 'menos'} ${c}`, teclado: 'numeric' };
  }

  // ================= MULTIPLICAÇÃO =================
  function multiplicacao(nivel) {
    let a, c;
    if (nivel === 1) { a = rnd(12, 99); c = rnd(3, 9); }
    else if (nivel === 2) { a = rnd(102, 999); c = rnd(3, 9); }
    else { a = rnd(13, 99); c = rnd(12, 99); if (c % 10 === 0) c++; }
    const r = a * c;
    const p = passosArmados(multArmada(a, c), c < 10 ? 'Monte a conta e multiplique da direita para a esquerda' : 'Monte a conta: o número maior em cima');
    return { enunciado: `${fmt(a)} × ${c} =`, armada: { linhas: [{ s: String(a) }, { s: String(c), sinal: '×' }, { regua: true }] }, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${a} vezes ${c}`, teclado: 'numeric' };
  }

  // ================= DIVISÃO COM RESTO =================
  function divisao(nivel) {
    let d, q;
    if (nivel === 1) { d = rnd(2, 9); q = rnd(3, 12); }
    else if (nivel === 2) { d = rnd(3, 9); q = rnd(12, 99); }
    else { d = rnd(11, 25); q = rnd(12, 60); }
    const r = rnd(0, d - 1), D = d * q + r, ch = chave(D, d);
    const p = [
      `Monte a chave: o dividendo (${D}) à esquerda e o divisor (${d}) dentro da chave${chave(D, d, { comResultado: false }).html}`,
      ...ch.txt,
      `Conta pronta: quociente ${b(q)} e resto ${b(r)}${r === 0 ? ' (divisão exata)' : ''}${ch.html}`,
      `Confira: o resto é menor que o divisor (${r} < ${d}) e ${d} × ${q} + ${r} = ${fmt(D)} ✓`
    ];
    return {
      enunciado: `${fmt(D)} ÷ ${d}`, armada: { chave: [D, d] }, campos: [{ chave: 'q', rotulo: 'quociente', falado: 'quociente' }, { chave: 'r', rotulo: 'resto', falado: 'resto' }],
      resposta: { q, r }, mostrar: `q = ${q}, r = ${r}`, passos: p, falado: `${D} dividido por ${d}`, teclado: 'numeric'
    };
  }

  // ================= NÚMEROS DECIMAIS =================
  // trabalhamos com inteiros "escalados" para não ter erro de arredondamento
  const comVirg = (I, k) => { if (!k) return String(I); const s = String(I).padStart(k + 1, '0'); return s.slice(0, -k) + ',' + s.slice(-k); };
  function decimais(nivel, op = pick(['+', '−', '×', '÷'])) {
    const p = []; let a, c, r, enun, armada;
    const casas = nivel === 1 ? [1, 1] : nivel === 2 ? [pick([1, 2]), pick([1, 2])] : [2, pick([1, 2])];
    if (op === '+' || op === '−') {
      const [k1, k2] = casas;
      let A = rnd(11, nivel === 3 ? 9999 : 999), C = rnd(11, nivel === 3 ? 9999 : 999);
      if (A % 10 === 0) A++; if (C % 10 === 0) C++;
      a = A / 10 ** k1; c = C / 10 ** k2;
      if (op === '−' && a < c) [a, c] = [c, a];
      const K = Math.max(k1, k2), IA = Math.round(a * 10 ** K), IC = Math.round(c * 10 ** K);
      const IR = op === '+' ? IA + IC : IA - IC; r = IR / 10 ** K;
      const base = [{ s: comVirg(IA, K) }, { s: comVirg(IC, K), sinal: op }, { regua: true }];
      p.push(`Vírgula embaixo de vírgula. Complete com zeros para os dois terem ${K} casa${K > 1 ? 's' : ''} depois da vírgula${armar(base)}`);
      p.push(`Faça a conta normalmente, como se não houvesse vírgula: ${IA} ${op} ${IC} = ${IR}`);
      p.push(`Desça a vírgula para o resultado, na mesma coluna: ${b(fmt(r))}${armar([...base, { s: comVirg(IR, K), res: true }])}`);
      enun = `${fmt(a)} ${op} ${fmt(c)} =`; armada = { linhas: base };
    } else if (op === '×') {
      const k1 = casas[0], k2 = nivel === 1 ? 0 : 1;
      let A = rnd(11, nivel === 1 ? 99 : 199); if (A % 10 === 0) A++;
      const C = rnd(2, 9);
      a = A / 10 ** k1; c = C / 10 ** k2;
      const K = k1 + k2; r = (A * C) / 10 ** K;
      const base = [{ s: comVirg(A, k1) }, { s: comVirg(C, k2), sinal: '×' }, { regua: true }];
      p.push(`Na multiplicação, as vírgulas NÃO precisam ficar alinhadas: arme a conta pela direita${armar(base)}`);
      p.push(`Multiplique ignorando as vírgulas: ${A} × ${C} = ${A * C}`);
      p.push(`Conte as casas decimais: ${fmt(a)} tem ${k1} e ${fmt(c)} tem ${k2} → total ${K}. Conte ${K} casa${K > 1 ? 's' : ''} da direita para a esquerda e ponha a vírgula${armar([...base, { s: comVirg(A * C, K), res: true }])}`);
      p.push(`Resultado: ${b(fmt(r))}${String(A * C).endsWith('0') ? ' (zero no fim, depois da vírgula, pode sair)' : ''}`);
      enun = `${fmt(a)} × ${fmt(c)} =`; armada = { linhas: base };
    } else {
      // quociente "bonito" escolhido antes; o dividendo é calculado
      const kq = nivel === 3 ? 1 : pick([0, 1]), kd = nivel === 1 ? 0 : 1;
      const Q = kq ? rnd(11, 99) : rnd(2, 30), Dv = kd ? rnd(2, 9) + (nivel === 3 ? 10 * rnd(1, 2) : 0) : rnd(2, 9);
      const q = Q / 10 ** kq; c = Dv / 10 ** kd;
      const ID = Q * Dv, kD = kq + kd; a = ID / 10 ** kD; r = q;
      // iguala as casas e tira as vírgulas
      const ka = (fmt(a).split(',')[1] || '').length, K = Math.max(ka, kd);
      const IA = Math.round(a * 10 ** K), IC = Math.round(c * 10 ** K);
      if (K) p.push(`Iguale as casas decimais e tire as vírgulas (é o mesmo que multiplicar os dois por ${10 ** K}, e a divisão não muda): ${fmt(a)} ÷ ${fmt(c)} = ${IA} ÷ ${IC}`);
      else p.push(`Os dois números são inteiros: pode dividir direto`);
      const ch = chave(IA, IC, { dec: true });
      p.push(`Monte a chave${chave(IA, IC, { dec: true, comResultado: false }).html}`);
      p.push(...ch.txt);
      p.push(`Conta pronta: ${b(fmt(r))}${ch.html}`);
      enun = `${fmt(a)} ÷ ${fmt(c)} =`; armada = { chave: [fmt(a), fmt(c)] };
    }
    const nomes = { '+': 'mais', '−': 'menos', '×': 'vezes', '÷': 'dividido por' };
    return { enunciado: enun, armada, resposta: { r }, mostrar: fmt(r), passos: p, falado: enun.replace(' =', '').replace(/[+−×÷]/, s => nomes[s]) };
  }

  // ================= REGRA DE SINAIS =================
  const s = n => n < 0 ? `(−${-n})` : `(+${n})`;
  const sinal = n => n < 0 ? '−' : '+';
  const comSinal = () => rnd(1, 12) * pick([1, -1]);
  function passosSoma(a, c) {
    const r = a + c;
    if ((a < 0) === (c < 0)) return [`Sinais iguais: some ${Math.abs(a)} + ${Math.abs(c)} = ${Math.abs(r)} e mantenha o sinal ${sinal(a)}`, `Resultado: ${b(fmt(r))}`];
    const [g, m] = Math.abs(a) >= Math.abs(c) ? [a, c] : [c, a];
    if (r === 0) return [`Sinais diferentes e números iguais sem o sinal: um cancela o outro`, `Resultado: ${b(0)}`];
    return [`Sinais diferentes: faça o maior menos o menor (sem olhar o sinal): ${Math.abs(g)} − ${Math.abs(m)} = ${Math.abs(r)}`,
      `Fica o sinal de quem é maior sem o sinal, o ${s(g)}: ${b(fmt(r))}`];
  }
  function sinais(nivel) {
    const tipo = nivel === 1 ? pick(['×', '÷']) : nivel === 2 ? pick(['+', '−', '+', '−', '×']) : pick(['3×', '−', '÷', '+']);
    let enun, r, p, fal;
    if (tipo === '×' || tipo === '÷') {
      let a = comSinal(), c = comSinal();
      if (tipo === '÷') { const big = nivel === 3; c = rnd(2, big ? 15 : 9) * pick([1, -1]); const q = rnd(2, big ? 15 : 9) * pick([1, -1]); a = q * c; }
      r = tipo === '×' ? a * c : a / c;
      const iguais = (a < 0) === (c < 0);
      p = [`Primeiro o sinal: ${sinal(a)} ${tipo} ${sinal(c)} → sinais ${iguais ? 'iguais dão <b>+</b>' : 'diferentes dão <b>−</b>'}`,
        `Depois os números, sem sinal: ${Math.abs(a)} ${tipo} ${Math.abs(c)} = ${Math.abs(r)}`, `Junte sinal e número: ${b(fmt(r))}`];
      enun = `${s(a)} ${tipo} ${s(c)} =`;
    } else if (tipo === '3×') {
      const v = [comSinal(), rnd(2, 6) * pick([1, -1]), rnd(2, 5) * pick([1, -1])];
      r = v[0] * v[1] * v[2]; const neg = v.filter(x => x < 0).length;
      p = [`Conte os sinais negativos: ${neg}. ${neg % 2 === 0 ? 'Quantidade par → resultado <b>+</b>' : 'Quantidade ímpar → resultado <b>−</b>'}`,
        `Multiplique os números sem sinal: ${v.map(Math.abs).join(' × ')} = ${Math.abs(r)}`, `Resultado: ${b(fmt(r))}`];
      enun = v.map(s).join(' × ') + ' =';
    } else {
      const a = rnd(1, 20) * pick([1, -1]), c = rnd(1, 20) * pick([1, -1]);
      if (tipo === '+') { r = a + c; p = passosSoma(a, c); enun = `${s(a)} + ${s(c)} =`; }
      else { r = a - c; p = [`Subtrair é somar o oposto: ${s(a)} − ${s(c)} = ${s(a)} + ${s(-c)}`, ...passosSoma(a, -c)]; enun = `${s(a)} − ${s(c)} =`; }
    }
    return { enunciado: enun, resposta: { r }, mostrar: fmt(r), passos: p, falado: enun.replace(' =', '').replace(/−/g, 'menos ').replace(/\+/g, 'mais '), teclado: 'text' };
  }

  // ================= EXPRESSÕES NUMÉRICAS =================
  const ABRE = '([{', FECHA = ')]}', NOME = { '(': 'dos parênteses', '[': 'dos colchetes', '{': 'das chaves' };
  const ehN = t => typeof t === 'number';
  function tokens(modelo, vals) { return modelo.match(/[a-z]|[+−×÷]|[()[\]{}]/g).map(t => /[a-z]/.test(t) ? vals[t] : t); }
  function mostra(tk, ini = -1, fim = -1) {
    const ps = tk.map(t => ehN(t) ? fmt(t) : t);
    if (ini >= 0) { ps[ini] = '<mark>' + ps[ini]; ps[fim] += '</mark>'; }
    return ps.join(' ').replace(/([([{]) /g, '$1').replace(/ ([)\]}])/g, '$1');
  }
  function limpa(tk) { // tira parênteses que ficaram com um número só
    for (let i = 0; i + 2 < tk.length; i++) if (ABRE.includes(tk[i]) && ehN(tk[i + 1]) && FECHA.includes(tk[i + 2])) { tk.splice(i, 3, tk[i + 1]); i = -1; }
    return tk;
  }
  // um passo da resolução: devolve o próximo estado ou null quando acabou
  function passo(tk) {
    const c = tk.findIndex(t => !ehN(t) && FECHA.includes(t));
    let o = -1, f = tk.length;
    if (c >= 0) { f = c; for (let i = c - 1; i >= 0; i--) if (!ehN(tk[i]) && ABRE.includes(tk[i])) { o = i; break; } }
    const trecho = tk.slice(o + 1, f);
    let j = trecho.findIndex(t => t === '×' || t === '÷');
    const prio = j >= 0, temSoma = trecho.some(t => t === '+' || t === '−');
    if (!prio) j = trecho.findIndex(t => t === '+' || t === '−');
    if (j < 0) return null;
    j += o + 1;
    const a = tk[j - 1], op = tk[j], d = tk[j + 1];
    let r;
    if (op === '+') r = a + d; else if (op === '−') r = a - d; else if (op === '×') r = a * d;
    else { if (d === 0 || a % d) return { erro: true }; r = a / d; }
    const nops = trecho.filter(t => !ehN(t)).length;
    let porque;
    if (c >= 0) porque = `Primeiro, dentro ${NOME[tk[o]]}` + (nops === 1 ? '' : prio && temSoma ? ' (e lá dentro × e ÷ vêm antes de + e −)' : ' (da esquerda para a direita)');
    else if (nops === 1) porque = 'Última conta';
    else porque = prio && temSoma ? '× e ÷ vêm antes de + e −' : 'Mesma força: da esquerda para a direita';
    const html = `<span class="expr">${mostra(tk, j - 1, j + 1)}</span><span class="por">${porque} → ${fmt(a)} ${op} ${fmt(d)} = ${fmt(r)}</span>`;
    const novo = tk.slice(); novo.splice(j - 1, 3, r);
    return { tk: limpa(novo), html, r };
  }
  function resolve(tk) {
    const passos = []; let cur = limpa(tk.slice());
    for (let g = 0; g < 30; g++) {
      const st = passo(cur);
      if (!st) break;
      if (st.erro || st.r < 0 || st.r > 5000) return null;
      passos.push(st.html); cur = st.tk;
    }
    return cur.length === 1 ? { valor: cur[0], passos } : null;
  }
  const MODELOS = {
    1: ['a + b × c', 'a × b − c', 'a − b × c', 'a + b ÷ c', 'a × b ÷ c', 'a ÷ b + c', 'a − b + c', 'a + b × c − d', 'a × b + c × d'],
    2: ['(a + b) × c', 'a × (b − c)', '(a + b) ÷ c + d', 'a − (b + c) ÷ d', '(a − b) × (c + d)', 'a + b × c − d ÷ e', 'a × b − (c + d)', '(a + b × c) ÷ d', 'a − b + c × (d − e)'],
    3: ['[a + (b − c) × d] ÷ e', '{a × [b + (c − d)]} − e', 'a + [b × (c + d) − e] ÷ f', '[(a + b) × c − d] ÷ e', 'a − [b + c × (d − e)]', 'a × [(b + c) ÷ d] − e', '{a + [b × (c − d) + e]} ÷ f', '[a − (b + c)] × d + e']
  };
  function expressoes(nivel) {
    const max = { 1: 12, 2: 15, 3: 20 }[nivel];
    // sorteia primeiro o formato e depois tenta números que deem contas inteiras
    for (const modelo of embaralhar(MODELOS[nivel])) {
      for (let tent = 0; tent < 1500; tent++) {
        const vals = {};
        for (const l of 'abcdef') vals[l] = rnd(2, max);
        const tk = tokens(modelo, vals), res = resolve(tk);
        if (!res || !Number.isInteger(res.valor) || res.valor > 500) continue;
        return {
          enunciado: mostra(tk) + ' =', resposta: { r: res.valor }, mostrar: fmt(res.valor), teclado: 'numeric',
          passos: [...res.passos, `<span class="expr">= ${b(fmt(res.valor))}</span>`], falado: 'a expressão ' + mostra(tk)
        };
      }
    }
    return expressoes(Math.max(1, nivel - 1));
  }

  // ================= TEXTOS DO MODO APRENDER =================
  const TOPICOS = [
    {
      id: 'tabuada', nome: 'Tabuada', gerar: n => { const [x, y] = faixaT[n]; return tabuada(pick(['x', 'd']), rnd(x, y), rnd(1, 10)); },
      texto: `<p>A tabuada de um número é a lista dele multiplicado por 1, 2, 3… até 10. Ela é a base de quase tudo no resto do app.</p>
      <p>Você não precisa decorar tudo de uma vez. Alguns atalhos resolvem boa parte:</p>
      <ul><li><b>× 10:</b> coloca um zero no final (7 × 10 = 70).</li>
      <li><b>× 5:</b> é a metade do × 10 (8 × 5 = metade de 80 = 40).</li>
      <li><b>× 9:</b> é o × 10 menos o próprio número (6 × 9 = 60 − 6 = 54).</li>
      <li><b>Quebrar:</b> 7 × 8 = 7 × 5 + 7 × 3 = 35 + 21 = 56.</li>
      <li><b>A ordem não importa:</b> 3 × 8 é o mesmo que 8 × 3.</li></ul>
      <div class="regra">A divisão é a pergunta ao contrário: 56 ÷ 7 = ? quer dizer “que número vezes 7 dá 56?”.</div>`
    },
    {
      id: 'adicao', nome: 'Adição e subtração', gerar: n => adicao(n),
      texto: `<p>Na <b>adição</b>, os números somados são as <b>parcelas</b> e o resultado é a <b>soma</b>. Na <b>subtração</b>, fazemos <b>minuendo − subtraendo = diferença</b>.</p>
      <p>Para fazer no papel, <b>arme a conta</b>: unidade embaixo de unidade, dezena embaixo de dezena, e assim por diante. Depois resolva <b>coluna por coluna, da direita para a esquerda</b>.</p>
      <div class="ex-lado"><div><b>Adição com “vai um”</b>${somaArmada(347, 285).pronta}</div><div><b>Subtração com “empresta”</b>${subArmada(532, 287).pronta}</div></div>
      <ul><li><b>Vai um:</b> se a coluna dá 10 ou mais, escreva só a unidade e leve o 1 para a coluna da esquerda (os números pequenos em laranja).</li>
      <li><b>Empresta:</b> se o algarismo de cima é menor que o de baixo, ele pega 1 da coluna da esquerda e ganha 10. A coluna que emprestou fica com 1 a menos (o algarismo riscado).</li></ul>
      <div class="regra"><b>Prova real:</b> diferença + subtraendo tem que dar o minuendo. Use para conferir na prova.</div>`
    },
    {
      id: 'multiplicacao', nome: 'Multiplicação', gerar: n => multiplicacao(n),
      texto: `<p>Os números multiplicados são os <b>fatores</b> e o resultado é o <b>produto</b>. Arme a conta com o número maior em cima e multiplique <b>da direita para a esquerda</b>.</p>
      <div class="ex-lado"><div><b>Por 1 algarismo</b>${multArmada(47, 6).pronta}</div><div><b>Por 2 algarismos</b>${multArmada(23, 14).pronta}</div></div>
      <ol><li>Multiplique cada algarismo de cima pelo de baixo. Se der 10 ou mais, escreva a unidade e “vai” a dezena, que é somada na próxima multiplicação.</li>
      <li>Com 2 algarismos embaixo: primeiro tudo pelas unidades (23 × 4 = 92); depois tudo pelas dezenas (23 × 1 = 23), escrito <b>uma casa para a esquerda</b>, porque aquele 1 vale 10.</li>
      <li>Some as linhas.</li></ol>
      <div class="regra">Multiplicar por 10, 100, 1000 é só acrescentar 1, 2 ou 3 zeros.</div>`
    },
    {
      id: 'divisao', nome: 'Divisão com resto', gerar: n => divisao(n),
      texto: `<p>Numa divisão temos: <b>dividendo</b> (D), <b>divisor</b> (d), <b>quociente</b> (q) e <b>resto</b> (r). Eles sempre se ligam assim:</p>
      <div class="regra" style="font-size:22px;font-family:Fredoka,sans-serif">D = d × q + r</div>
      <p>No papel, use a <b>chave</b>: dividendo à esquerda, divisor dentro da chave, quociente embaixo do divisor.</p>
      ${chave(256, 3).html}
      <ol><li>Pegue algarismos do dividendo, da esquerda para a direita, até formar um número que dê para dividir: 2 não dá por 3, então pegue 25.</li>
      <li>25 ÷ 3 = 8 (3 × 8 = 24). Escreva 8 no quociente, 24 embaixo do 25, e subtraia: sobra 1.</li>
      <li>Baixe o próximo algarismo (6): fica 16. 16 ÷ 3 = 5 (15), sobra 1.</li>
      <li>Acabaram os algarismos: o quociente é 85 e o resto é 1. Confira: 3 × 85 + 1 = 256 ✓</li></ol>
      <p>O resto é sempre <b>menor que o divisor</b>. Quando ele é zero, a divisão é <b>exata</b>. Em problemas, se a pergunta é “quantos sobram?”, a resposta é o resto; se é “quantos grupos completos?”, é o quociente.</p>`
    },
    {
      id: 'decimais', nome: 'Números decimais', gerar: n => decimais(n),
      texto: `<p>Números decimais têm vírgula: 3,75 = 3 inteiros e 75 centésimos. Cada operação tem sua regra para a vírgula:</p>
      <p><b>Somar e subtrair:</b> vírgula embaixo de vírgula. Complete com zeros para igualar as casas (12,5 vira 12,50) e desça a vírgula no resultado.</p>
      ${armar([{ s: '12,50' }, { s: '3,75', sinal: '+' }, { regua: true }, { s: '16,25', res: true }])}
      <p><b>Multiplicar:</b> arme pela direita (as vírgulas não precisam alinhar), multiplique sem vírgula e conte as casas: 1 casa + 1 casa = 2 casas no resultado.</p>
      ${armar([{ s: '1,2' }, { s: '0,3', sinal: '×' }, { regua: true }, { s: '0,36', res: true }])}
      <p><b>Dividir:</b> iguale as casas e tire as vírgulas. 7,5 ÷ 3 = 7,5 ÷ 3,0 = 75 ÷ 30. Se sobrar resto, ponha vírgula no quociente e acrescente um 0.</p>
      ${chave(75, 30, { dec: true }).html}`
    },
    {
      id: 'sinais', nome: 'Regra de sinais', gerar: n => sinais(n),
      texto: `<p><b>Multiplicação e divisão</b> — olhe só os dois sinais:</p>
      <table><tr><th>sinais</th><th>resultado</th></tr><tr><td>iguais (+ e +, − e −)</td><td>+</td></tr><tr><td>diferentes (+ e −)</td><td>−</td></tr></table>
      <p>Com vários fatores, conte os negativos: quantidade <b>par</b> dá +, <b>ímpar</b> dá −.</p>
      <p><b>Adição</b> — é diferente:</p>
      <ul><li>Sinais iguais: some e mantenha o sinal. (−3) + (−5) = −8.</li>
      <li>Sinais diferentes: faça o maior menos o menor e fique com o sinal do maior. (−9) + (+4) = −5.</li></ul>
      <div class="regra"><b>Subtração</b> vira soma do oposto: (−2) − (−7) = (−2) + (+7) = +5.</div>`
    },
    {
      id: 'expressoes', nome: 'Expressões numéricas', gerar: n => expressoes(n),
      texto: `<p>Numa expressão, a ordem das contas muda o resultado. Siga sempre esta sequência:</p>
      <ol><li>Primeiro o que está dentro dos <b>parênteses ( )</b>, depois <b>colchetes [ ]</b>, depois <b>chaves { }</b> — sempre de dentro para fora.</li>
      <li>Dentro de cada parte: <b>× e ÷ primeiro</b>, na ordem em que aparecem.</li>
      <li>Por último <b>+ e −</b>, também na ordem em que aparecem, da esquerda para a direita.</li></ol>
      <div class="regra">Pegadinha comum: 10 − 4 + 2 = 8 (e não 4). Soma e subtração têm a mesma força; vale a ordem da esquerda para a direita.</div>
      <p>No exemplo abaixo, a parte que está sendo resolvida em cada passo fica destacada.</p>`
    }
  ];

  return { TOPICOS, tabuada, adicao, multiplicacao, divisao, decimais, sinais, expressoes, resolve, tokens };
})();
if (typeof module !== 'undefined') module.exports = Mod1;
