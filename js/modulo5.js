/* Módulo 5 — Álgebra
   Geradores de exercícios + textos do modo Aprender (escritos para este app).
   Assuntos conferidos nos módulos gratuitos do Portal da OBMEP (IMPA), lidos em 24/12/2026:
   - Produtos notáveis e fatoração: https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=14
   - Equações e inequações do 1º grau: https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=44
   - Sistemas de equações do 1º grau (adição e substituição): https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=24
   - Equações do 2º grau (fórmula resolvente, soma e produto): https://portaldaobmep.impa.br/index.php/modulo/ver?modulo=25 */
'use strict';
const Mod5 = (() => {
  const { rnd, pick, fmt, ler, igual } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;

  // ================= AJUDANTES =================
  const sorteia = (faz, vale) => { for (let i = 0; i < 50000; i++) { const x = faz(); if (vale(x)) return x; } throw new Error('sorteio sem solução'); };
  const sn = () => pick([-1, 1]);
  const nz = (a, c) => sorteia(() => rnd(a, c), v => v !== 0);           // inteiro diferente de zero
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const neg = n => n < 0 ? `(${fmt(n)})` : fmt(n);                      // negativo sempre entre parênteses
  const X2 = 'x<sup>2</sup>';
  // escreve um polinômio a partir de [coeficiente, parte literal]: poli([[3, X2], [-2, 'x'], [5, '']]) = 3x² − 2x + 5
  function poli(termos) {
    let s = '';
    for (const [c, l] of termos) {
      if (!c) continue;
      const corpo = (Math.abs(c) === 1 && l ? '' : fmt(Math.abs(c))) + l;
      s += s ? (c < 0 ? ' − ' : ' + ') + corpo : (c < 0 ? '−' : '') + corpo;
    }
    return s || '0';
  }
  const p2 = (A, B, C) => poli([[A, X2], [B, 'x'], [C, '']]);
  const p1 = (B, C) => poli([[B, 'x'], [C, '']]);
  const mais = n => n < 0 ? `− ${fmt(-n)}` : `+ ${fmt(n)}`;                // "+ 3" ou "− 3" para montar contas
  const tira = (k, l = '') => `${k > 0 ? 'tire' : 'some'} ${poli([[Math.abs(k), l]])} ${k > 0 ? 'dos' : 'aos'} dois lados`;
  const DICAP = 'Termo negativo? Digite o sinal de menos no campo.';

  // itens: um número, vários números, ou uma escolha
  const num = (enunciado, r, passos, falado, mais = {}) => ({ enunciado, resposta: { r }, mostrar: fmt(r), passos, falado, teclado: 'text', ...mais });
  // resposta em forma de polinômio: chaves a (x²), b (x), c (número)
  const CAMPO = { a: { chave: 'a', depois: X2 + ' +', falado: 'coeficiente de x ao quadrado' }, b: { chave: 'b', depois: 'x +', falado: 'coeficiente de x' }, bx: { chave: 'b', depois: 'x', falado: 'coeficiente de x' }, c: { chave: 'c', falado: 'número sozinho' }, am: { chave: 'a', depois: X2 + ' −', falado: 'coeficiente de x ao quadrado' }, c0: { chave: 'c', depois: '= 0', falado: 'número sozinho' } };
  const pol = (enunciado, chaves, resposta, mostrar, passos, falado, quase) => ({
    enunciado, campos: chaves.map(k => CAMPO[k]), resposta, mostrar, passos, falado, teclado: 'text', quase: quase || (() => ''), nota: DICAP
  });
  const NOTARZ = 'Raízes iguais? Repita o número nos dois campos.';
  const raizes = (enunciado, r1, r2, passos, falado, quase) => {
    const m = Math.min(r1, r2), Mx = Math.max(r1, r2);
    return {
      enunciado, campos: [{ chave: 'm', rotulo: 'menor raiz' }, { chave: 'M', rotulo: 'maior raiz' }], resposta: { m, M: Mx }, mostrar: m === Mx ? `${fmt(m)} (raiz dupla)` : `${fmt(m)} e ${fmt(Mx)}`, passos, falado, teclado: 'text', nota: NOTARZ,
      quase: v => v.m === Mx && v.M === m && m !== Mx ? 'Os números estão certos, mas a menor raiz vai no primeiro campo' : v.m === -Mx && v.M === -m && m !== -Mx ? 'As raízes estão com o sinal trocado' : quase ? quase(v) || '' : ''
    };
  };
  const SIM = { 1: '&lt;', 2: '&gt;', 3: '≤', 4: '≥' }, VIRA = { 1: 2, 2: 1, 3: 4, 4: 3 };
  const sis = (e1, e2) => `<span class="sis"><span>${e1}</span><span>${e2}</span></span>`;

  // ================= VALOR NUMÉRICO =================
  function valor(nv) {
    const tipo = pick({ 1: ['lin', 'lin', 'menos'], 2: ['neg', 'quad', 'quad'], 3: ['tri', 'tri', 'duas'] }[nv]);
    if (tipo === 'lin' || tipo === 'menos' || tipo === 'neg') {
      const a = tipo === 'neg' ? sn() * rnd(2, 9) : rnd(2, 9), x = tipo === 'neg' ? -rnd(1, 8) : rnd(1, 10), c = (tipo === 'menos' ? -1 : sn()) * rnd(1, 25), ax = a * x, r = ax + c;
      return num(`Se x = ${fmt(x)}, quanto vale ${p1(a, c)}?`, r, [`Troque o x por ${neg(x)}: ${fmt(a)} × ${neg(x)} ${mais(c)}`, `Multiplicação primeiro: ${fmt(a)} × ${neg(x)} = ${fmt(ax)}`, `${fmt(ax)} ${mais(c)} = ${b(fmt(r))}`],
        `valor de ${p1(a, c)} para x igual a ${x}`, { quase: v => v.r === -ax + c && ax ? 'Confira o sinal da multiplicação' : '' });
    }
    if (tipo === 'quad') {
      const a = rnd(1, 5), x = -rnd(1, 6), c = sn() * rnd(1, 20), q = x * x, r = a * q + c;
      return num(`Se x = ${fmt(x)}, quanto vale ${poli([[a, X2], [c, '']])}?`, r, [`Troque o x por ${neg(x)}, sempre com parênteses: ${a === 1 ? '' : fmt(a) + ' × '}${neg(x)}<sup>2</sup> ${mais(c)}`, `Potência primeiro: ${neg(x)}<sup>2</sup> = ${neg(x)} × ${neg(x)} = ${q}. Expoente par: o resultado é positivo`, ...(a > 1 ? [`${fmt(a)} × ${q} = ${a * q}`] : []), `${a * q} ${mais(c)} = ${b(fmt(r))}`],
        `valor de a x ao quadrado mais c para x igual a ${x}`, { quase: v => v.r === -a * q + c ? 'Cuidado: um número negativo ao quadrado dá positivo' : '' });
    }
    if (tipo === 'tri') {
      const a = sn() * rnd(1, 4), bb = sn() * rnd(1, 6), c = sn() * rnd(1, 9), x = nz(-4, 4), q = x * x, r = a * q + bb * x + c;
      return num(`Se x = ${fmt(x)}, quanto vale ${p2(a, bb, c)}?`, r, [`Troque o x por ${neg(x)}: ${fmt(a)} × ${neg(x)}<sup>2</sup> ${mais(bb)} × ${neg(x)} ${mais(c)}`, `Potência primeiro: ${neg(x)}<sup>2</sup> = ${q}`, `Multiplicações: ${fmt(a)} × ${q} = ${fmt(a * q)} e ${fmt(bb)} × ${neg(x)} = ${fmt(bb * x)}`, `Some tudo: ${fmt(a * q)} ${mais(bb * x)} ${mais(c)} = ${b(fmt(r))}`],
        `valor de um polinômio do segundo grau para x igual a ${x}`, { quase: v => v.r === -a * q + bb * x + c && x < 0 ? 'Cuidado: um número negativo ao quadrado dá positivo' : '' });
    }
    const a = sn() * rnd(2, 7), c = sn() * rnd(2, 7), x = nz(-5, 6), y = nz(-5, 6), r = a * x + c * y;
    return num(`Se x = ${fmt(x)} e y = ${fmt(y)}, quanto vale ${poli([[a, 'x'], [c, 'y']])}?`, r, [`Troque cada letra pelo seu valor: ${fmt(a)} × ${neg(x)} ${mais(c)} × ${neg(y)}`, `${fmt(a)} × ${neg(x)} = ${fmt(a * x)} e ${fmt(c)} × ${neg(y)} = ${fmt(c * y)}`, `${fmt(a * x)} ${mais(c * y)} = ${b(fmt(r))}`],
      'valor de uma expressão com x e y', { quase: v => v.r === a * y + c * x && x !== y ? 'Você trocou o valor de x pelo de y' : '' });
  }

  // ================= POLINÔMIOS =================
  function polinomios(nv) {
    const tipo = pick({ 1: ['soma', 'soma'], 2: ['sub', 'sub', 'soma2'], 3: ['mono', 'binxbin', 'binxbin'] }[nv]);
    if (tipo === 'soma') {
      const [a, c] = [rnd(1, 9), rnd(1, 9)], [d, e] = [sn() * rnd(1, 15), sn() * rnd(1, 15)];
      return pol(`(${p1(a, d)}) + (${p1(c, e)}) =`, ['b', 'c'], { b: a + c, c: d + e }, p1(a + c, d + e),
        [`Na soma, os parênteses saem sem mudar nenhum sinal: ${poli([[a, 'x'], [d, ''], [c, 'x'], [e, '']])}`, `Junte o que tem x: ${poli([[a, 'x'], [c, 'x']])} = ${poli([[a + c, 'x']])}`, `Junte os números: ${fmt(d)} ${mais(e)} = ${fmt(d + e)}`, `Resultado: ${b(p1(a + c, d + e))}`], 'soma de polinômios');
    }
    if (tipo === 'sub') {
      const [a, c] = sorteia(() => [rnd(2, 9), rnd(1, 8)], ([a, c]) => a !== c), [d, e] = [sn() * rnd(1, 15), sn() * rnd(1, 15)];
      return pol(`(${p1(a, d)}) − (${p1(c, e)}) =`, ['b', 'c'], { b: a - c, c: d - e }, p1(a - c, d - e),
        [`O sinal de menos antes do parêntese troca o sinal de <b>tudo</b> o que está dentro: ${poli([[a, 'x'], [d, ''], [-c, 'x'], [-e, '']])}`, `Junte o que tem x: ${fmt(a)} − ${fmt(c)} = ${fmt(a - c)}, fica ${poli([[a - c, 'x']])}`, `Junte os números: ${fmt(d)} ${mais(-e)} = ${fmt(d - e)}`, `Resultado: ${b(p1(a - c, d - e))}`], 'subtração de polinômios',
        v => v.b === a - c && v.c === d + e && e ? 'O menos antes do parêntese também troca o sinal do número' : v.b === a + c ? 'O menos antes do parêntese troca o sinal do termo com x' : '');
    }
    if (tipo === 'soma2') {
      const t = Array.from({ length: 6 }, () => sn() * rnd(1, 9));
      const [A, B, C] = [t[0] + t[3], t[1] + t[4], t[2] + t[5]];
      if (!A) return polinomios(nv);
      return pol(`(${p2(t[0], t[1], t[2])}) + (${p2(t[3], t[4], t[5])}) =`, ['a', 'b', 'c'], { a: A, b: B, c: C }, p2(A, B, C),
        [`Junte só os do mesmo tipo: x<sup>2</sup> com x<sup>2</sup>, x com x, número com número`, `Com x<sup>2</sup>: ${fmt(t[0])} ${mais(t[3])} = ${fmt(A)}`, `Com x: ${fmt(t[1])} ${mais(t[4])} = ${fmt(B)}`, `Números: ${fmt(t[2])} ${mais(t[5])} = ${fmt(C)}`, `Resultado: ${b(p2(A, B, C))}`], 'soma de polinômios do segundo grau',
        v => v.a === t[0] * t[3] ? 'Na soma, os coeficientes se somam, não se multiplicam' : '');
    }
    if (tipo === 'mono') {
      const k = sn() * rnd(2, 6), a = rnd(1, 7), c = sn() * rnd(1, 9);
      return pol(`${poli([[k, 'x']])}(${p1(a, c)}) =`, ['a', 'bx'], { a: k * a, b: k * c }, poli([[k * a, X2], [k * c, 'x']]),
        [`O ${poli([[k, 'x']])} de fora multiplica cada termo de dentro do parêntese`, `${poli([[k, 'x']])} × ${poli([[a, 'x']])} = ${poli([[k * a, X2]])}: multiplique os números e some os expoentes (x · x = x<sup>2</sup>)`, `${poli([[k, 'x']])} × ${neg(c)} = ${poli([[k * c, 'x']])}`, `Resultado: ${b(poli([[k * a, X2], [k * c, 'x']]))}`], 'monômio vezes binômio',
        v => v.a === k * a && v.b === c ? 'O termo de fora multiplica também o segundo termo' : v.a === -k * a || v.b === -k * c ? 'Confira a regra de sinais' : '');
    }
    // (px + q)(x + s)
    const pp = nv === 3 && Math.random() < .4 ? rnd(2, 4) : 1, q = nz(-9, 9), s = nz(-9, 9), A = pp, B = pp * s + q, C = q * s;
    const ini = pp === 1 ? `= ${X2} +` : '=';
    return pol(`(${p1(pp, q)})(${p1(1, s)}) ${ini}`, pp === 1 ? ['b', 'c'] : ['a', 'b', 'c'], pp === 1 ? { b: B, c: C } : { a: A, b: B, c: C }, p2(A, B, C),
      [`Cada termo do 1º parêntese multiplica cada termo do 2º`, `${poli([[pp, 'x']])} × x = ${poli([[pp, X2]])}; ${poli([[pp, 'x']])} × ${neg(s)} = ${poli([[pp * s, 'x']])}; ${fmt(q)} × x = ${poli([[q, 'x']])}; ${fmt(q)} × ${neg(s)} = ${fmt(C)}`, `Junte os termos com x: ${fmt(pp * s)} ${mais(q)} = ${fmt(B)}`, `Resultado: ${b(p2(A, B, C))}`], 'produto de dois binômios',
      v => v.b === C && v.c === B && B !== C ? 'Trocou: o termo com x vem da soma dos produtos cruzados, e o número sozinho vem do produto' : v.c === -C ? 'Confira o sinal do número: ' + fmt(q) + ' × ' + neg(s) + ' = ' + fmt(C) : '');
  }

  // ================= PRODUTOS NOTÁVEIS =================
  function notaveis(nv) {
    const tipo = pick({ 1: ['soma', 'soma', 'dif'], 2: ['dif', 'sxd', 'soma'], 3: ['k', 'k', 'conta', 'ksxd'] }[nv]);
    if (tipo === 'soma' || tipo === 'dif') {
      const t = rnd(1, nv === 1 ? 9 : 12), a = tipo === 'soma' ? t : -t;
      return pol(`(${p1(1, a)})<sup>2</sup> = ${X2} +`, ['b', 'c'], { b: 2 * a, c: t * t }, p2(1, 2 * a, t * t),
        [`Ao quadrado quer dizer vezes ele mesmo: (${p1(1, a)}) × (${p1(1, a)}). O atalho tem três partes`, `O primeiro ao quadrado: x × x = x<sup>2</sup>`, `O dobro do primeiro vezes o segundo: 2 × x × ${neg(a)} = ${poli([[2 * a, 'x']])}`, `O segundo ao quadrado: ${neg(a)} × ${neg(a)} = ${t * t}`, `Resultado: ${b(p2(1, 2 * a, t * t))}`],
        `x ${a < 0 ? 'menos' : 'mais'} ${t}, ao quadrado`,
        v => v.b === 0 || isNaN(v.b) ? 'Faltou o termo do meio: 2 × x × ' + neg(a) : v.b === a ? 'O termo do meio é o dobro: 2 × x × ' + neg(a) : v.b === -2 * a ? 'Confira o sinal do termo do meio' : v.c === -t * t ? 'O último termo é um quadrado: sempre positivo' : v.c === 2 * t ? 'O último termo é ' + t + ' × ' + t + ', e não ' + t + ' × 2' : '');
    }
    if (tipo === 'sxd') {
      const t = rnd(2, 12);
      return pol(`(x + ${t})(x − ${t}) = ${X2} −`, ['c'], { c: t * t }, `${X2} − ${t * t}`,
        [`Multiplique todos por todos: x<sup>2</sup> − ${t}x + ${t}x − ${t * t}`, `Os termos do meio se cancelam: −${t}x + ${t}x = 0`, `Sobra o quadrado do primeiro menos o quadrado do segundo: ${b(`${X2} − ${t * t}`)}`], `x mais ${t} vezes x menos ${t}`,
        v => v.c === -t * t ? 'O sinal de menos já está escrito: digite só o número' : v.c === 2 * t ? 'É o quadrado do segundo termo, ' + t + ' × ' + t : '');
    }
    if (tipo === 'ksxd') {
      const k = rnd(2, 5), t = rnd(1, 9);
      return pol(`(${p1(k, t)})(${p1(k, -t)}) =`, ['am', 'c'], { a: k * k, c: t * t }, `${poli([[k * k, X2]])} − ${t * t}`,
        [`Soma vezes diferença dos mesmos termos: quadrado do primeiro menos quadrado do segundo`, `(${k}x)<sup>2</sup> = ${k * k}x<sup>2</sup> e ${t}<sup>2</sup> = ${t * t}`, `Resultado: ${b(`${poli([[k * k, X2]])} − ${t * t}`)}`], `soma vezes diferença`,
        v => v.a === k ? 'O coeficiente também vai ao quadrado: ' + k + ' × ' + k : v.c === -t * t ? 'O sinal de menos já está escrito: digite só o número' : '');
    }
    if (tipo === 'k') {
      const k = rnd(2, 5), a = sn() * rnd(1, 7);
      return pol(`(${p1(k, a)})<sup>2</sup> =`, ['a', 'b', 'c'], { a: k * k, b: 2 * k * a, c: a * a }, p2(k * k, 2 * k * a, a * a),
        [`Primeiro ao quadrado: (${k}x)<sup>2</sup> = ${k * k}x<sup>2</sup>. O ${k} também vai ao quadrado`, `Duas vezes o primeiro vezes o segundo: 2 × ${k}x × ${neg(a)} = ${poli([[2 * k * a, 'x']])}`, `Segundo ao quadrado: ${neg(a)}<sup>2</sup> = ${a * a}`, `Resultado: ${b(p2(k * k, 2 * k * a, a * a))}`], 'quadrado de um binômio',
        v => v.a === k ? 'O coeficiente também vai ao quadrado: ' + k + ' × ' + k : v.b === 0 ? 'Faltou o termo do meio' : v.b === k * a ? 'O termo do meio é o dobro do produto' : v.c === -a * a ? 'O último termo é um quadrado: sempre positivo' : '');
    }
    // conta de cabeça com produto notável: 52² = (50 + 2)²
    const menos = Math.random() < .4, base = menos ? pick([30, 40, 50, 60, 70, 80, 90, 100]) : rnd(2, 9) * 10, u = rnd(1, menos ? 3 : 4), n = menos ? base - u : base + u, r = n * n;
    return num(`Use produto notável: ${n}<sup>2</sup> =`, r, [`Escreva ${n} como ${menos ? `${base} − ${u}` : `${base} + ${u}`}`, `(${base} ${menos ? '−' : '+'} ${u})<sup>2</sup> = ${base}<sup>2</sup> ${menos ? '−' : '+'} 2 × ${base} × ${u} + ${u}<sup>2</sup>`, `${fmt(base * base)} ${menos ? '−' : '+'} ${fmt(2 * base * u)} + ${u * u} = ${b(fmt(r))}`], `${n} ao quadrado`,
      { quase: v => v.r === base * base + u * u ? 'Faltou o termo do meio, 2 × ' + base + ' × ' + u : '' });
  }

  // ================= EQUAÇÃO DO 1º GRAU =================
  // resolve p·x + q = r·x + s e devolve os passos
  function passos1(p, q, r, s) {
    const P = p - r, S = s - q, x = S / P, out = [];
    if (r) out.push(`Há x dos dois lados. Deixe só à esquerda: ${tira(r, 'x')}. Fica ${p1(P, q)} = ${fmt(s)}`);
    if (q) out.push(`Para o ${mais(q)} sumir da esquerda, ${tira(q)}. Fica ${poli([[P, 'x']])} = ${fmt(S)}`);
    if (P !== 1) out.push(`${poli([[P, 'x']])} quer dizer ${fmt(P)} vezes x. Para desfazer, divida os dois lados por ${neg(P)}: x = ${fmt(S)} ÷ ${neg(P)} = ${b(fmt(x))}`);
    else out.push(`x = ${b(fmt(x))}`);
    out.push(`Confira: troque o x por ${neg(x)} na equação. Os dois lados dão ${fmt(p * x + q)}`);
    return out;
  }
  function equacao1(nv) {
    const tipo = pick({ 1: ['ax', 'xb', 'axb', 'axb'], 2: ['dois', 'dois', 'axb'], 3: ['par', 'par', 'fr'] }[nv]);
    const qx = (x, S, P) => v => v.r === -x && x ? 'Confira o sinal ao passar o termo para o outro lado' : v.r === S * P && P !== 1 ? 'Era para dividir, e não multiplicar' : '';
    if (tipo === 'ax') { const a = rnd(2, 12), x = rnd(1, 12); return num(`${fmt(a)}x = ${fmt(a * x)}`, x, passos1(a, 0, 0, a * x), `${a} x igual a ${a * x}`, { quase: qx(x, a * x, a) }); }
    if (tipo === 'xb') { const q = sn() * rnd(1, 30), x = rnd(-5, 30); return num(`x ${mais(q)} = ${fmt(x + q)}`, x, passos1(1, q, 0, x + q), 'equação do primeiro grau', { quase: v => v.r === x + 2 * q ? 'Ao mudar de lado, o número troca de sinal' : '' }); }
    if (tipo === 'axb') { const a = rnd(2, 9), x = nv === 1 ? rnd(1, 12) : nz(-9, 12), q = sn() * rnd(1, 30); return num(`${p1(a, q)} = ${fmt(a * x + q)}`, x, passos1(a, q, 0, a * x + q), 'equação do primeiro grau', { quase: qx(x, a * x, a) }); }
    if (tipo === 'dois') {
      const [p, r] = sorteia(() => [sn() * rnd(1, 9), sn() * rnd(1, 9)], ([p, r]) => p !== r && p > 0), x = nz(-9, 9), q = sn() * rnd(1, 20), s = (p - r) * x + q;
      return num(`${p1(p, q)} = ${p1(r, s)}`, x, passos1(p, q, r, s), 'equação com x dos dois lados', { quase: qx(x, s - q, p - r) });
    }
    if (tipo === 'par') {
      const a = rnd(2, 6), c = sorteia(() => sn() * rnd(1, 9), c => c !== a), k = nz(-9, 9), x = nz(-9, 9), s = a * (x + k) - c * x;
      return num(`${fmt(a)}(${p1(1, k)}) = ${p1(c, s)}`, x, [`Abra o parêntese: o ${fmt(a)} multiplica cada termo de dentro. ${fmt(a)}(${p1(1, k)}) = ${p1(a, a * k)}. A equação fica ${p1(a, a * k)} = ${p1(c, s)}`, ...passos1(a, a * k, c, s)], 'equação com parênteses', { quase: v => v.r === -x ? 'Confira o sinal ao passar o termo para o outro lado' : '' });
    }
    const k = rnd(2, 6), m = nz(-8, 9), x = k * m, q = sn() * rnd(1, 15), s = m + q;
    return num(`${fr('x', k)} ${mais(q)} = ${fmt(s)}`, x, [`Para o ${mais(q)} sumir da esquerda, ${tira(q)}. Fica ${fr('x', k)} = ${fmt(m)}`, `O x está dividido por ${k}. Para desfazer, multiplique os dois lados por ${k}`, `x = ${neg(m)} × ${k} = ${b(fmt(x))}`], 'equação com fração', { quase: v => v.r === m ? 'Falta multiplicar por ' + k : igual(v.r, m / k) ? 'Era para multiplicar por ' + k + ', e não dividir' : '' });
  }

  // ================= INEQUAÇÃO DO 1º GRAU =================
  function inequacao(nv) {
    const sg = rnd(1, 4);
    let p, q, r, s;
    const k = rnd(-6, 10);
    if (nv === 1) { p = rnd(2, 9); r = 0; q = sn() * rnd(1, 20); }
    else if (nv === 2) { p = -rnd(2, 9); r = 0; q = sn() * rnd(1, 20); }
    else [p, r, q] = sorteia(() => [sn() * rnd(1, 9), sn() * rnd(1, 9), sn() * rnd(1, 20)], ([p, r]) => p !== r);
    const P = p - r; s = P * k + q;
    const S = s - q, fim = P < 0 ? VIRA[sg] : sg, passos = [];
    if (r) passos.push(`Há x dos dois lados. Deixe só à esquerda: ${tira(r, 'x')}. Fica ${p1(P, q)} ${SIM[sg]} ${fmt(s)}`);
    if (q) passos.push(`${tira(q).replace(/^./, c => c.toUpperCase())}: ${poli([[P, 'x']])} ${SIM[sg]} ${fmt(S)}`);
    if (P < 0) passos.push(`Divida por ${neg(P)}. Número negativo: o sinal da desigualdade <b>vira</b>. ${SIM[sg]} passa a ser ${SIM[fim]}`);
    else if (P !== 1) passos.push(`Divida por ${P}. Número positivo: o sinal continua ${SIM[sg]}`);
    passos.push(P === 1 ? `Resultado: ${b(`x ${SIM[fim]} ${fmt(k)}`)}` : `x ${SIM[fim]} ${fmt(S)} ÷ ${neg(P)}, ou seja, ${b(`x ${SIM[fim]} ${fmt(k)}`)}`);
    passos.push(`Em palavras: serve qualquer número ${['', 'menor que', 'maior que', 'menor ou igual a', 'maior ou igual a'][fim]} ${fmt(k)}`);
    return {
      enunciado: `${p1(p, q)} ${SIM[sg]} ${r ? p1(r, s) : fmt(s)}`, campos: [{ chave: 's', rotulo: 'x', falado: 'sinal', opcoes: [1, 2, 3, 4].map(v => ({ v, t: SIM[v] })) }, { chave: 'r', falado: 'número' }],
      resposta: { s: fim, r: k }, mostrar: `x ${SIM[fim]} ${fmt(k)}`, passos, falado: 'inequação do primeiro grau', teclado: 'text', nota: 'Escolha o sinal e digite o número.',
      quase: v => v.r === k && v.s === VIRA[fim] ? (P < 0 ? 'Ao dividir por número negativo, o sinal da desigualdade vira' : 'O número está certo, mas o sinal não') : v.r === k && v.s !== fim ? 'O número está certo, mas o sinal não' : v.s === fim && v.r === -k ? 'O sinal está certo, mas confira o sinal do número' : ''
    };
  }

  // ================= SISTEMAS 2 × 2 =================
  const eq = (a, c, d) => `${poli([[a, 'x'], [c, 'y']])} = ${fmt(d)}`;
  const parXY = (x, y, en, passos, falado) => ({
    enunciado: en, campos: [{ chave: 'x', rotulo: 'x =' }, { chave: 'y', rotulo: 'y =' }], resposta: { x, y }, mostrar: `x = ${fmt(x)} e y = ${fmt(y)}`, passos, falado, teclado: 'text',
    quase: v => v.x === y && v.y === x && x !== y ? 'Os valores trocaram de lugar' : ''
  });
  function sistemas(nv) {
    if (nv === 1) {
      const x = rnd(2, 15), y = rnd(1, x - 1), s = x + y, d = x - y;
      return parXY(x, y, sis(eq(1, 1, s), eq(1, -1, d)), [`Some uma equação com a outra. O +y e o −y se cancelam, e sobra só o x`, `x + x = 2x e ${s} + ${d} = ${s + d}. Então 2x = ${s + d}`, `x = ${s + d} ÷ 2 = ${b(x)}`, `Agora volte à 1ª equação e troque o x por ${x}: ${x} + y = ${s}, então y = ${s} − ${x} = ${b(y)}`], 'sistema com soma e diferença');
    }
    if (nv === 2) {
      const x = rnd(1, 12), y = rnd(1, 12), [a, c] = sorteia(() => [rnd(2, 6), rnd(1, 6)], ([a, c]) => a !== c), s = x + y, d = a * x + c * y;
      return parXY(x, y, sis(eq(1, 1, s), eq(a, c, d)), [`Da 1ª equação, o y é o que falta para ${s}: y = ${s} − x`, `Na 2ª, troque o y por ${s} − x: ${fmt(a)}x + ${c === 1 ? '' : fmt(c)}(${s} − x) = ${d}`, `Abra o parêntese: ${poli([[a, 'x'], [c * s, ''], [-c, 'x']])} = ${d}`, `Junte os x e tire ${c * s} dos dois lados: ${poli([[a - c, 'x']])} = ${fmt(d - c * s)}`, ...(a - c === 1 ? [] : [`Divida os dois lados por ${neg(a - c)}: x = ${fmt(d - c * s)} ÷ ${neg(a - c)} = ${b(x)}`]), `Agora o y: y = ${s} − ${x} = ${b(y)}`], 'sistema por substituição');
    }
    // geral, pelo método da adição
    const [a1, b1, a2, b2] = sorteia(() => [sn() * rnd(1, 5), sn() * rnd(1, 5), sn() * rnd(1, 5), sn() * rnd(1, 5)], ([a1, b1, a2, b2]) => a1 > 0 && a1 * b2 - a2 * b1 !== 0);
    const x = nz(-6, 8), y = nz(-6, 8), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
    const mmc = (u, v) => { let m = u; while (m % v) m += u; return m; }, L = mmc(Math.abs(b1), Math.abs(b2));
    const m1 = L / Math.abs(b1), m2 = (Math.sign(b1) === Math.sign(b2) ? -1 : 1) * L / Math.abs(b2), A = a1 * m1 + a2 * m2, C = c1 * m1 + c2 * m2;
    const pp = [];
    if (m1 !== 1 || m2 !== 1) pp.push(`Para o y sumir, ${m1 !== 1 ? `multiplique a 1ª por ${m1}` : 'mantenha a 1ª'} e ${m2 !== 1 ? `multiplique a 2ª por ${neg(m2)}` : 'mantenha a 2ª'}: ${eq(a1 * m1, b1 * m1, c1 * m1)} e ${eq(a2 * m2, b2 * m2, c2 * m2)}`);
    pp.push(`Some as duas: o y se cancela e fica ${poli([[A, 'x']])} = ${fmt(C)}`, `x = ${fmt(C)} ÷ ${neg(A)} = ${b(fmt(x))}`, `Troque x por ${neg(x)} na 1ª: ${poli([[a1 * x, ''], [b1, 'y']])} = ${fmt(c1)}`, `${poli([[b1, 'y']])} = ${fmt(c1)} ${mais(-a1 * x)} = ${fmt(b1 * y)}`, b1 === 1 ? `y = ${b(fmt(y))}` : `y = ${fmt(b1 * y)} ÷ ${neg(b1)} = ${b(fmt(y))}`);
    return parXY(x, y, sis(eq(a1, b1, c1), eq(a2, b2, c2)), pp, 'sistema pelo método da adição');
  }

  // ================= EQUAÇÃO DO 2º GRAU =================
  const raiz = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; };
  function bhaskara(a, B, c) {
    const D = B * B - 4 * a * c, q = raiz(D), out = [`Ache os números da equação, com o sinal: a = ${fmt(a)}, b = ${fmt(B)}, c = ${fmt(c)}`,
      `Δ = b<sup>2</sup> − 4ac = ${neg(B)}<sup>2</sup> − 4 × ${neg(a)} × ${neg(c)} = ${fmt(B * B)} ${mais(-4 * a * c)} = ${b(fmt(D))}`];
    if (D === 0) out.push(`Δ = 0: as duas raízes são iguais. x = ${fr('−b', '2a')} = ${fr(fmt(-B), fmt(2 * a))} = ${b(fmt(-B / (2 * a)))}`);
    else {
      const r1 = (-B + q) / (2 * a), r2 = (-B - q) / (2 * a);
      out.push(`√Δ = √${fmt(D)} = ${q}`, `Ponha na fórmula: x = ${fr('−b ± √Δ', '2a')} = ${fr(`${fmt(-B)} ± ${q}`, fmt(2 * a))}`, `Faça duas vezes, com mais e com menos: x' = ${fr(`${fmt(-B)} + ${q}`, fmt(2 * a))} = ${fmt(r1)} e x'' = ${fr(`${fmt(-B)} − ${q}`, fmt(2 * a))} = ${fmt(r2)}`, `Em ordem: ${b(fmt(Math.min(r1, r2)))} e ${b(fmt(Math.max(r1, r2)))}`);
    }
    return out;
  }
  const QUANTAS = [{ v: 2, t: 'Duas raízes reais diferentes' }, { v: 1, t: 'Uma raiz real (raízes iguais)' }, { v: 0, t: 'Nenhuma raiz real' }];
  function segundo(nv) {
    const tipo = pick({ 1: ['quad', 'evid', 'evid', 'quad'], 2: ['bk', 'bk', 'bk', 'quantas'], 3: ['bka', 'bka', 'quantas'] }[nv]);
    if (tipo === 'quad') {
      const a = pick([1, 1, 2, 3]), t = rnd(1, 12);
      return raizes(`${poli([[a, X2], [-a * t * t, '']])} = 0`, -t, t, [...(a > 1 ? [`Divida tudo por ${a}: x<sup>2</sup> − ${t * t} = 0`] : []), `Some ${t * t} aos dois lados, para o x<sup>2</sup> ficar sozinho: x<sup>2</sup> = ${t * t}`, `Que número ao quadrado dá ${t * t}? Tanto ${t} quanto −${t}: x = ±${t}`, `Raízes: ${b('−' + t)} e ${b(t)}`], 'equação do segundo grau incompleta',
        v => v.m === t && v.M === t ? 'Há duas raízes: o negativo também serve' : '');
    }
    if (tipo === 'evid') {
      const a = pick([1, 1, 2, 3]), p = nz(-9, 9);
      return raizes(`${poli([[a, X2], [-a * p, 'x']])} = 0`, 0, p, [`Ponha o x em evidência: x(${p1(a, -a * p)}) = 0`, `Um produto dá zero quando um dos fatores é zero: x = 0 ou ${p1(a, -a * p)} = 0`, `${p1(a, -a * p)} = 0 → x = ${fmt(a * p)} ÷ ${a} = ${fmt(p)}`, `Raízes: ${b(fmt(Math.min(0, p)))} e ${b(fmt(Math.max(0, p)))}`], 'equação do segundo grau incompleta',
        v => (v.m === 0 || v.M === 0) && (v.m === -p || v.M === -p) ? 'Confira o sinal da raiz que não é zero' : '');
    }
    if (tipo === 'quantas') {
      const a = nv === 3 ? pick([1, 2, 3, -1]) : 1, alvo = rnd(0, 2);
      const [B, c] = sorteia(() => [rnd(-8, 8), nz(-12, 12)], ([B, c]) => Math.sign(B * B - 4 * a * c) === [-1, 0, 1][alvo]);
      const D = B * B - 4 * a * c, r = D > 0 ? 2 : D === 0 ? 1 : 0;
      return {
        enunciado: `Quantas raízes reais tem ${p2(a, B, c)} = 0?`, campos: [{ chave: 'r', falado: 'quantidade de raízes', opcoes: QUANTAS }], resposta: { r }, mostrar: `${QUANTAS.find(o => o.v === r).t} (Δ = ${fmt(D)})`, falado: 'quantidade de raízes',
        passos: [`Basta calcular o Δ: b<sup>2</sup> − 4ac = ${neg(B)}<sup>2</sup> − 4 × ${neg(a)} × ${neg(c)} = ${fmt(D)}`, `Δ ${D > 0 ? 'positivo: duas raízes reais diferentes' : D === 0 ? 'igual a zero: uma raiz (as duas são iguais)' : 'negativo: não existe raiz quadrada real de número negativo, então nenhuma raiz real'}`, b(QUANTAS.find(o => o.v === r).t)],
        quase: v => v.r === 2 && D < 0 ? 'Com Δ negativo não há raiz real' : ''
      };
    }
    const a = tipo === 'bka' ? pick([2, 2, 3, -1]) : 1;
    const [r1, r2] = sorteia(() => [rnd(-9, 9), rnd(-9, 9)], ([r1, r2]) => r1 && r2 && Math.abs(a * (r1 + r2)) <= 30 && Math.abs(a * r1 * r2) <= 60 && (r1 !== r2 || Math.random() < .2));
    const B = -a * (r1 + r2), c = a * r1 * r2;
    return raizes(`${p2(a, B, c)} = 0`, r1, r2, bhaskara(a, B, c), 'equação do segundo grau completa');
  }

  // ================= SOMA E PRODUTO =================
  const parSP = (en, S, P, passos, falado, quase) => ({ enunciado: en, campos: [{ chave: 'S', rotulo: 'soma =' }, { chave: 'P', rotulo: 'produto =' }], resposta: { S, P }, mostrar: `soma ${fmt(S)} e produto ${fmt(P)}`, passos, falado, teclado: 'text', quase: quase || (() => '') });
  function girard(nv) {
    const tipo = pick({ 1: ['sp', 'sp'], 2: ['achar', 'achar', 'sp'], 3: ['spa', 'montar', 'achar'] }[nv]);
    const a = tipo === 'spa' ? pick([2, 3, 4, -1]) : 1;
    const [r1, r2] = sorteia(() => [rnd(-9, 9), rnd(-9, 9)], ([r1, r2]) => r1 && r2 && r1 !== r2 && Math.abs(r1 * r2) <= 60);
    const S = r1 + r2, P = r1 * r2, B = -a * S, c = a * P;
    if (tipo === 'sp' || tipo === 'spa')
      return parSP(`Sem resolver, diga a soma e o produto das raízes de ${p2(a, B, c)} = 0`, S, P, [`Soma = ${fr('−b', 'a')} = ${fr(fmt(-B), fmt(a))} = ${b(fmt(S))}`, `Produto = ${fr('c', 'a')} = ${fr(fmt(c), fmt(a))} = ${b(fmt(P))}`, `Confira: as raízes são ${fmt(r1)} e ${fmt(r2)}, e ${fmt(r1)} + ${neg(r2)} = ${fmt(S)}, ${fmt(r1)} × ${neg(r2)} = ${fmt(P)}`], 'soma e produto das raízes',
        v => v.S === -S && S ? 'A soma é −b ÷ a: troque o sinal do b' : v.S === S && v.P === -P && P ? 'O produto é c ÷ a, com o mesmo sinal do c' : a !== 1 && v.S === -B ? 'Falta dividir pelo a' : '');
    if (tipo === 'achar')
      return raizes(`Resolva por soma e produto: ${p2(1, B, c)} = 0`, r1, r2, [`Soma das raízes = −b = ${fmt(S)}. Produto = c = ${fmt(P)}`, `Procure dois números que multiplicados dão ${fmt(P)} e somados dão ${fmt(S)}`, `São ${fmt(r1)} e ${fmt(r2)}: ${fmt(r1)} × ${neg(r2)} = ${fmt(P)} e ${fmt(r1)} + ${neg(r2)} = ${fmt(S)}`, `Raízes: ${b(fmt(Math.min(r1, r2)))} e ${b(fmt(Math.max(r1, r2)))}`], 'raízes por soma e produto');
    return pol(`Complete a equação cujas raízes são ${fmt(r1)} e ${fmt(r2)}: ${X2} +`, ['b', 'c0'], { b: -S, c: P }, `${p2(1, -S, P)} = 0`,
      [`Com a = 1, a equação é x<sup>2</sup> − (soma)x + (produto) = 0`, `Soma: ${fmt(r1)} + ${neg(r2)} = ${fmt(S)}. Produto: ${fmt(r1)} × ${neg(r2)} = ${fmt(P)}`, `x<sup>2</sup> − ${neg(S)}x ${mais(P)} = 0, ou seja, ${b(p2(1, -S, P) + ' = 0')}`], 'montar a equação pelas raízes',
      v => v.b === S && S ? 'O termo do meio leva o sinal trocado da soma' : '');
  }

  // ================= RECURSO: BALANÇA DA EQUAÇÃO =================
  function balanca(el) {
    let E, D, E0, D0, msg, cls, torta = false, fim, ini;
    const lado = s => p1(s.x, s.n);
    const novo = () => {
      const x = rnd(1, 9), a = rnd(2, 5), c = pick([0, 0, rnd(1, a - 1)]), q = rnd(1, 12);
      E0 = { x: a, n: q }; D0 = { x: c, n: (a - c) * x + q }; E = { ...E0 }; D = { ...D0 }; ini = `${lado(E)} = ${lado(D)}`; fim = false; cls = '';
      msg = 'Faça a mesma operação dos dois lados até sobrar só x de um lado. A balança continua equilibrada.'; desenha();
    };
    // próximo passo sugerido, a partir de como a balança está agora
    const dica = () => {
      if (!E.x && !D.x) return 'O x sumiu. Toque em Recomeçar.';
      const op = k => k < 0 ? ' (com o sinal de menos: tirar um negativo é o mesmo que somar)' : '';
      const [A, B] = E.x === D.x ? [E, D] : Math.abs(E.x) > Math.abs(D.x) ? [E, D] : [D, E];
      if (B.x) return `Há x dos dois lados. Escreva <b>${fmt(B.x)}</b>${op(B.x)} e toque em "Tirar esse tanto de x dos dois lados".`;
      if (A.n) return `Junto do x há ${mais(A.n)}. Para ele sumir, escreva <b>${fmt(A.n)}</b>${op(A.n)} e toque em "Tirar esse número dos dois lados".`;
      return `${poli([[A.x, 'x']])} quer dizer ${fmt(A.x)} vezes x. Escreva <b>${fmt(A.x)}</b> e toque em "Dividir os dois lados por ele".`;
    };
    const isolado = () => (E.x === 1 && !E.n && !D.x) || (D.x === 1 && !D.n && !E.x);
    function faz(op) {
      const k = ler(el.querySelector('#bal-k').value);
      if (op !== 'um' && (isNaN(k) || !Number.isInteger(k) || k === 0)) { msg = 'Digite um número inteiro diferente de zero no campo.'; cls = 'mau'; return desenha(); }
      cls = '';
      if (op === 'num') { E.n -= k; D.n -= k; msg = `Você tirou ${fmt(k)} dos dois lados. A balança continua em equilíbrio.`; }
      else if (op === 'x') { E.x -= k; D.x -= k; msg = `Você tirou ${poli([[k, 'x']])} dos dois lados. A balança continua em equilíbrio.`; }
      else if (op === 'div') {
        if ([E.x, E.n, D.x, D.n].some(v => v % k)) { msg = `Dividindo por ${fmt(k)}, apareceriam frações. Escolha um número que divida todos os termos.`; cls = 'mau'; return desenha(); }
        E.x /= k; E.n /= k; D.x /= k; D.n /= k; msg = `Você dividiu os dois lados por ${fmt(k)}.`;
      } else { torta = true; msg = 'Mexendo só de um lado, a balança pende: a igualdade deixa de valer. Por isso toda operação vale para os dois lados.'; cls = 'mau'; desenha(); setTimeout(() => { if (el.isConnected) { torta = false; desenha(); } }, 1800); return; }
      for (const s of [E, D]) for (const k2 of ['x', 'n']) if (Object.is(s[k2], -0)) s[k2] = 0;
      if (!E.x && !D.x) { msg = 'O x sumiu dos dois lados. Toque em Recomeçar e tire um pouco menos.'; cls = 'mau'; }
      else if (isolado()) { fim = true; const v = E.x ? D.n : E.n; msg = `Pronto: <b>x = ${fmt(v)}</b>. Confira em ${ini}: os dois lados dão o mesmo valor com x = ${fmt(v)}.`; cls = 'bom'; }
      desenha();
    }
    function desenha() {
      el.innerHTML = `<h2>A balança da equação</h2><p>Resolva ${ini}. O objetivo é deixar o x sozinho. Escreva um número e escolha o que fazer com ele. Se travar, peça uma dica.</p>
        <div class="balanca${torta ? ' torta' : ''}" aria-label="Balança: ${lado(E).replace(/<[^>]+>/g, '')} de um lado e ${lado(D).replace(/<[^>]+>/g, '')} do outro"><div class="braco"><div class="prato">${lado(E)}</div><div class="igual">=</div><div class="prato">${lado(D)}</div></div><div class="pe"></div></div>
        <div class="perg3"><label class="campo"><span>Número</span><input id="bal-k" inputmode="text" maxlength="6"${fim ? ' disabled' : ''}></label></div>
        <div class="acts mov"><button type="button" data-op="num"${fim ? ' disabled' : ''}>Tirar esse número dos dois lados</button><button type="button" data-op="x"${fim ? ' disabled' : ''}>Tirar esse tanto de x dos dois lados</button><button type="button" data-op="div"${fim ? ' disabled' : ''}>Dividir os dois lados por ele</button></div>
        <p class="msg3 ${cls}" role="status">${msg}</p>
        <div class="acts"><button type="button" class="dica5"${fim ? ' disabled' : ''}>Me dê uma dica</button><button type="button" data-op="um"${fim ? ' disabled' : ''}>E se mexer só de um lado?</button><button type="button" class="rec">Recomeçar</button><button type="button" class="outro">Outra equação</button></div>`;
      el.querySelectorAll('[data-op]').forEach(x => x.onclick = () => faz(x.dataset.op));
      el.querySelector('.dica5').onclick = () => { cls = ''; msg = dica(); desenha(); el.querySelector('#bal-k').focus({ preventScroll: true }); };
      el.querySelector('.outro').onclick = novo;
      el.querySelector('.rec').onclick = () => { E = { ...E0 }; D = { ...D0 }; fim = false; cls = ''; msg = 'De volta ao começo.'; desenha(); };
    }
    novo();
  }

  // ================= RECURSO: BHASKARA PASSO A PASSO =================
  function montaBk(el) {
    let a, B, c, D, q, etapa, msg, cls, vals, primeira = true;
    const novo = () => {
      a = primeira ? 1 : pick([1, 1, 1, 2, -1]); primeira = false;
      const [r1, r2] = sorteia(() => [nz(-8, 8), nz(-8, 8)], ([r1, r2]) => Math.abs(a * r1 * r2) <= 50 && Math.abs(a * (r1 + r2)) <= 20);
      B = -a * (r1 + r2); c = a * r1 * r2; D = B * B - 4 * a * c; q = Math.round(Math.sqrt(D)); etapa = 0; vals = {}; cls = '';
      msg = `a é o número junto do ${X2}, b é o número junto do x e c é o número sozinho. Copie o sinal também. Sem número escrito, é 1 (ou −1, se houver só o menos).`; desenha();
    };
    const ETAPAS = () => [
      { k: [['a', 'a ='], ['b', 'b ='], ['c', 'c =']], v: { a, b: B, c }, dica: `Os coeficientes vêm com o sinal: em x<sup>2</sup> − 5x + 6, b = −5. Sem número na frente do x<sup>2</sup>, a = 1${a === -1 ? ', e com só o sinal de menos, a = −1' : ''}.` },
      { k: [['D', 'Δ = b<sup>2</sup> − 4ac =']], v: { D }, dica: `${neg(B)}<sup>2</sup> = ${B * B} e 4 × ${neg(a)} × ${neg(c)} = ${4 * a * c}. Agora faça ${B * B} − ${neg(4 * a * c)}.` },
      { k: [['q', '√Δ =']], v: { q }, dica: `Qual número vezes ele mesmo dá ${D}?` },
      { k: [['x1', "x' = (−b + √Δ) ÷ 2a ="]], v: { x1: (-B + q) / (2 * a) }, dica: `−b = ${fmt(-B)} e 2a = ${fmt(2 * a)}. Faça (${fmt(-B)} + ${q}) ÷ ${neg(2 * a)}.` },
      { k: [['x2', "x'' = (−b − √Δ) ÷ 2a ="]], v: { x2: (-B - q) / (2 * a) }, dica: `Faça (${fmt(-B)} − ${q}) ÷ ${neg(2 * a)}.` }
    ];
    function confere() {
      const E = ETAPAS()[etapa]; let ok = true;
      for (const [k] of E.k) { const inp = el.querySelector('#bk-' + k); vals[k] = inp.value; const v = ler(inp.value); if (isNaN(v) || !igual(v, E.v[k])) { ok = false; inp.classList.add('ruim'); } else inp.classList.remove('ruim'); }
      if (!ok) { msg = 'Ainda não. ' + E.dica; cls = 'mau'; return desenha(true); }
      etapa++; cls = 'bom';
      msg = etapa === 1 ? 'Certo! Agora o delta: b vezes b, menos 4 vezes a vezes c.' : etapa === 2 ? (D === 0 ? 'Δ = 0: as duas raízes vão ser iguais. Agora a raiz de Δ.' : 'Δ positivo: vêm duas raízes diferentes. Agora a raiz de Δ.') : etapa === 3 ? 'Agora a primeira raiz, com o sinal de mais.' : etapa === 4 ? 'Falta a segunda, com o sinal de menos.'
        : `Pronto! As raízes são <b>${fmt((-B + q) / (2 * a))}</b> e <b>${fmt((-B - q) / (2 * a))}</b>. Troque cada uma no lugar do x: a conta dá zero.`;
      desenha();
    }
    function desenha(manter) {
      const T = ETAPAS();
      el.innerHTML = `<h2>Bhaskara passo a passo</h2><p class="eq3">${p2(a, B, c)} = 0</p>
        <div class="mont bk">${T.slice(0, Math.min(etapa + 1, T.length)).map((E, i) => `<div class="lin">${E.k.map(([k, r]) => `<label class="campo"><span>${r}</span><input id="bk-${k}" inputmode="text" maxlength="6" value="${String(vals[k] || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"${i < etapa ? ' readonly' : ''}></label>`).join('')}</div>`).join('')}</div>
        <p class="msg3 ${cls}" role="status">${msg}</p>
        <div class="acts">${etapa < T.length ? '<button type="button" class="go">Conferir</button>' : ''}<button type="button" class="outro">Outra equação</button></div>`;
      if (manter) ETAPAS()[etapa].k.forEach(([k]) => { const inp = el.querySelector('#bk-' + k), v = ler(vals[k]); if (isNaN(v) || !igual(v, ETAPAS()[etapa].v[k])) inp.classList.add('ruim'); });
      const go = el.querySelector('.go'); if (go) go.onclick = confere;
      el.querySelector('.outro').onclick = novo;
      const ins = [...el.querySelectorAll('input:not([readonly])')];
      ins.forEach((x, i) => x.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (ins[i + 1]) ins[i + 1].focus(); else confere(); } });
      const f = ins.find(x => !x.value) || ins[0]; if (f && etapa) f.focus({ preventScroll: true });
    }
    novo();
  }

  // ================= AJUDANTES DAS AULAS =================
  // conta comentada: cada linha mostra a expressão e, embaixo, o motivo em palavras simples
  const conta = l => `<ol class="pas">${l.map(([e, p]) => `<li><span class="expr">${e}</span><span class="por">${p}</span></li>`).join('')}</ol>`;
  // desenho: n caixas fechadas (cada uma com x balas) e k balas soltas
  const caixas = (n, k, fala) => `<div class="balas" role="img" aria-label="${fala}">${'<i class="cxb">x</i>'.repeat(n)}${k ? `<b>+</b>${'<i class="bala"></i>'.repeat(k)}` : ''}</div>`;
  const resumo = t => `<div class="regra"><b>Em resumo:</b> ${t}</div>`;

  // ================= RECURSO: TROQUE O X =================
  function trocaX(el) {
    let x = 4;
    const desenha = () => {
      el.innerHTML = `<h2>Mude o x e veja</h2><p>Cada caixa tem x balas. Há 3 caixas e mais 2 balas soltas: <b>3x + 2</b>. Toque para mudar quantas balas vão em cada caixa.</p>
        <div class="acts mov"><button type="button" data-d="-1"${x <= 0 ? ' disabled' : ''}>− 1 bala por caixa</button><button type="button" data-d="1"${x >= 10 ? ' disabled' : ''}>+ 1 bala por caixa</button></div>
        <div class="balas" aria-hidden="true">${`<i class="cxb">${x}</i>`.repeat(3)}<b>+</b><i class="bala"></i><i class="bala"></i></div>
        <div class="msg3" role="status">Com x = <b>${x}</b>: 3 × ${x} + 2 = ${3 * x} + 2 = <b>${3 * x + 2} balas</b></div>`;
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d; x += +d; desenha(); const n = el.querySelector(`[data-d="${d}"]:not([disabled])`) || el.querySelector('[data-d]:not([disabled])'); n.focus({ preventScroll: true }); });
    };
    desenha();
  }

  // ================= TEXTOS DO MODO APRENDER =================
  const TOPICOS = [
    {
      id: 'valor', nome: 'Valor numérico', gerar: valor, n: 8, extra: trocaX,
      texto: `<h3>Comece aqui: o que é esse x?</h3>
      <p>Imagine uma caixa fechada com balas. Você não sabe quantas há dentro. Em vez de escrever "a quantidade de balas da caixa", escrevemos só <b>x</b>.</p>
      <p>O x é isto: <b>um número que ainda não sabemos</b>. Podia ser outra letra, como y ou n.</p>
      <h3>Como se lê 3x + 2</h3>
      ${caixas(3, 2, '3 caixas com x balas cada e mais 2 balas soltas')}
      <ul><li><b>3x</b> são 3 caixas iguais. Quer dizer <b>3 vezes x</b>; o sinal de vezes fica escondido.</li><li><b>+ 2</b> são 2 balas soltas, fora das caixas.</li></ul>
      <h3>Quanto vale?</h3>
      <p>Alguém abriu as caixas e contou: há 4 balas em cada uma. Então x = 4. Agora é só pôr o 4 no lugar do x:</p>
      ${conta([['3x + 2', 'a expressão que temos'], ['3 × 4 + 2', 'troquei o x por 4'], ['12 + 2', 'primeiro a multiplicação'], [b('14'), 'depois a soma: são 14 balas']])}
      <p>Fazer essa troca é achar o <b>valor numérico</b>.</p>
      <h3>E se o x for negativo?</h3>
      <p>O x pode ser qualquer número, até um negativo. Nesse caso, ponha <b>parênteses</b> para não se perder no sinal. Quanto vale ${X2} quando x = −3?</p>
      ${conta([[X2, 'x ao quadrado é x vezes x'], ['(−3) × (−3)', 'troquei cada x por −3'], [b('9'), 'menos com menos dá mais']])}
      ${resumo('tire o x, ponha o número no lugar e faça a conta. Primeiro as potências, depois as multiplicações, por último somas e subtrações.')}`
    },
    {
      id: 'polinomios', nome: 'Polinômios', gerar: polinomios, n: 8, dica: DICAP,
      texto: `<p>O nome assusta, mas a ideia é simples: <b>polinômio</b> é uma soma de pedaços, como 5x + 3. Cada pedaço se chama <b>termo</b>.</p>
      <h3>Só se junta o que é do mesmo tipo</h3>
      <p>Pense de novo nas caixas com x balas. 2 caixas mais 3 caixas são 5 caixas:</p>
      <p class="eq3">2x + 3x = 5x</p>
      <p>Mas 2 caixas e 3 balas soltas não viram 5 de nada, porque são coisas diferentes. <b>2x + 3 fica como está.</b></p>
      <p>O mesmo vale para x e ${X2}: são tipos diferentes e não se juntam.</p>
      <h3>Somar</h3>
      <p>Junte x com x e número com número:</p>
      ${conta([['(5x + 3) + (2x + 4)', 'a conta'], ['5x + 2x + 3 + 4', 'pus os iguais lado a lado'], [b('7x + 7'), '5x + 2x = 7x e 3 + 4 = 7']])}
      <h3>Subtrair: cuidado com o parêntese</h3>
      <p>O sinal de menos antes do parêntese vale para <b>tudo</b> o que está dentro. Por isso, ao tirar o parêntese, cada sinal de dentro se inverte:</p>
      ${conta([['(5x + 3) − (2x + 1)', 'a conta'], ['5x + 3 − 2x − 1', 'o 2x e o 1 passaram a ser subtraídos'], [b('3x + 2'), '5x − 2x = 3x e 3 − 1 = 2']])}
      <p>Se dentro já houver um menos, ele vira mais: −(2x − 7) = −2x + 7.</p>
      <h3>Multiplicar</h3>
      <p>Primeiro, com um número só. 2 pacotes, cada um com 1 caixa e 3 balas, dão 2 caixas e 6 balas:</p>
      <p class="eq3">2(x + 3) = 2x + 6</p>
      <p>O número de fora multiplica <b>cada</b> termo de dentro. Isso se chama <b>distributiva</b>. Com dois parênteses é igual: cada termo do primeiro multiplica cada termo do segundo.</p>
      ${conta([['(x + 3)(x + 2)', 'a conta'], [`${X2} + 2x`, 'o x multiplicou o x e o 2'], ['3x + 6', 'o 3 multiplicou o x e o 2'], [b(`${X2} + 5x + 6`), 'juntei tudo: 2x + 3x = 5x']])}
      ${resumo('na soma, junte só os do mesmo tipo. Na multiplicação, todos multiplicam todos, e x vezes x dá x<sup>2</sup>.')}`
    },
    {
      id: 'notaveis', nome: 'Produtos notáveis', gerar: notaveis, n: 8, dica: DICAP,
      texto: `<p><b>Produto</b> é o resultado de uma multiplicação. <b>Notável</b> quer dizer que merece atenção. São multiplicações que aparecem tanto que vale conhecer o atalho.</p>
      <h3>Primeiro, um teste com números</h3>
      <p>Será que (2 + 3)<sup>2</sup> é igual a 2<sup>2</sup> + 3<sup>2</sup>?</p>
      <ul><li>(2 + 3)<sup>2</sup> = 5<sup>2</sup> = 5 × 5 = <b>25</b></li><li>2<sup>2</sup> + 3<sup>2</sup> = 4 + 9 = <b>13</b></li></ul>
      <p>Deu diferente! Faltaram 12. O desenho mostra de onde eles vêm.</p>
      <h3>O quadrado da soma, no desenho</h3>
      <p>(x + 3)<sup>2</sup> é a área de um quadrado de lado x + 3. Corte esse quadrado em 4 partes:</p>
      <svg class="quad" viewBox="0 0 236 226" role="img" aria-label="Quadrado de lado x mais 3 dividido em quatro partes: x ao quadrado, 3x, 3x e 9"><g stroke="currentColor" stroke-width="2"><rect x="34" y="28" width="120" height="120" fill="var(--mark)"/><rect x="154" y="28" width="70" height="120" class="meio"/><rect x="34" y="148" width="120" height="70" class="meio"/><rect x="154" y="148" width="70" height="70" fill="var(--okbg)"/></g><g fill="currentColor" font-size="20" font-weight="800" text-anchor="middle"><text x="94" y="20">x</text><text x="189" y="20">3</text><text x="18" y="94">x</text><text x="18" y="190">3</text><text x="94" y="95">x²</text><text x="189" y="95">3x</text><text x="94" y="190">3x</text><text x="189" y="190">9</text></g></svg>
      <p>Some as partes: ${X2} + 3x + 3x + 9 = <b>${X2} + 6x + 9</b>. Os dois retângulos de 3x são a parte que mais se esquece. Volte ao teste: com x = 2, o 6x vale 12. Era isso que faltava.</p>
      <h3>O atalho</h3>
      <p>Para fazer (x + 5)<sup>2</sup> sem desenhar:</p>
      ${conta([[X2, 'o primeiro ao quadrado: x vezes x'], ['10x', 'o dobro de um vezes o outro: 2 × x × 5'], ['25', 'o segundo ao quadrado: 5 × 5'], [b(`${X2} + 10x + 25`), 'some os três']])}
      <p>Com menos é quase igual; só o termo do meio fica negativo: (x − 5)<sup>2</sup> = ${X2} <b>− 10x</b> + 25.</p>
      <h3>Soma vezes diferença</h3>
      <p>Em (x + 5)(x − 5), os números são iguais e só o sinal muda. Multiplique todos por todos:</p>
      ${conta([[`${X2} − 5x + 5x − 25`, 'todos por todos'], [b(`${X2} − 25`), '−5x e +5x se cancelam']])}
      <h3>Os três, lado a lado</h3>
      <table><thead><tr><th>Conta</th><th>Resultado</th></tr></thead><tbody>
      <tr><td>(a + b)<sup>2</sup></td><td>a<sup>2</sup> + 2ab + b<sup>2</sup></td></tr>
      <tr><td>(a − b)<sup>2</sup></td><td>a<sup>2</sup> − 2ab + b<sup>2</sup></td></tr>
      <tr><td>(a + b)(a − b)</td><td>a<sup>2</sup> − b<sup>2</sup></td></tr></tbody></table>
      <p>Aqui, a é o primeiro termo e b é o segundo. Esqueceu o atalho? Faça a multiplicação completa: o resultado é o mesmo.</p>
      ${resumo('quadrado do primeiro, dobro de um vezes o outro, quadrado do segundo. Não esqueça o do meio.')}`
    },
    {
      id: 'equacao1', nome: 'Equação do 1º grau', gerar: equacao1, n: 8, extra: balanca, dica: 'Respostas inteiras. Use o sinal de menos se precisar.',
      texto: `<p>Uma <b>equação</b> é uma pergunta: <b>que número o x precisa ser para os dois lados ficarem iguais?</b></p>
      <h3>Uma situação</h3>
      <p>3 caixas iguais e mais 5 balas soltas somam 20 balas. Quantas balas há em cada caixa?</p>
      ${caixas(3, 5, '3 caixas com x balas cada e mais 5 balas soltas')}
      <p class="eq3">3x + 5 = 20</p>
      <p>Como você faria de cabeça? Tiraria as 5 soltas (sobram 15) e dividiria por 3 caixas. É exatamente isso que se faz no papel:</p>
      ${conta([['3x + 5 = 20', 'a equação'], ['3x = 15', 'tirei 5 dos dois lados: 20 − 5 = 15'], [b('x = 5'), 'dividi os dois lados por 3: 15 ÷ 3 = 5'], ['3 × 5 + 5 = 20 ✓', 'conferi, pondo o 5 no lugar do x']])}
      <h3>Por que fazer dos dois lados?</h3>
      <p>O sinal de igual é como uma balança equilibrada. Se você tira peso só de um prato, ela pende. Tirando o mesmo dos dois, ela continua equilibrada.</p>
      <h3>Como saber o que fazer</h3>
      <p>O objetivo é deixar o <b>x sozinho</b>. Para isso, desfaça o que está junto dele com a operação contrária:</p>
      <table><thead><tr><th>Junto do x há…</th><th>Para desfazer</th></tr></thead><tbody><tr><td>+ 5</td><td>tire 5</td></tr><tr><td>− 5</td><td>some 5</td></tr><tr><td>3 vezes o x</td><td>divida por 3</td></tr><tr><td>x dividido por 3</td><td>multiplique por 3</td></tr></tbody></table>
      <p>Muita gente diz "passa para o outro lado e troca o sinal". É um jeito rápido de falar disso.</p>
      <h3>E se houver x dos dois lados?</h3>
      <p>Junte os x em um lado só, tirando a mesma quantidade de x dos dois:</p>
      ${conta([['5x + 1 = 2x + 13', 'há x dos dois lados'], ['3x + 1 = 13', 'tirei 2x dos dois lados'], ['3x = 12', 'tirei 1 dos dois lados'], [b('x = 4'), 'dividi os dois lados por 3']])}
      <h3>E se houver parênteses?</h3>
      <p>Abra o parêntese antes: em 2(x + 3), o 2 multiplica os dois termos e dá 2x + 6. Depois resolva como as outras.</p>
      ${resumo('faça a mesma coisa dos dois lados até o x ficar sozinho. No fim, troque o x pelo número e confira.')}`
    },
    {
      id: 'inequacao', nome: 'Inequação do 1º grau', gerar: inequacao, n: 6,
      texto: `<p>Na equação, os dois lados são iguais. Na <b>inequação</b>, um lado é <b>maior ou menor</b> que o outro.</p>
      <h3>Os quatro sinais</h3>
      <table><thead><tr><th>Sinal</th><th>Lê-se</th></tr></thead><tbody><tr><td>&lt;</td><td>menor que</td></tr><tr><td>&gt;</td><td>maior que</td></tr><tr><td>≤</td><td>menor ou igual a</td></tr><tr><td>≥</td><td>maior ou igual a</td></tr></tbody></table>
      <p>Para não confundir: a abertura fica sempre do lado do número <b>maior</b>. Em 3 &lt; 8, ela está virada para o 8.</p>
      <h3>Uma situação</h3>
      <p>Você tem R$ 20. A passagem custa R$ 5 e cada lanche, R$ 3. Quantos lanches (x) dá para comprar?</p>
      ${conta([['3x + 5 ≤ 20', 'lanches mais passagem: no máximo 20'], ['3x ≤ 15', 'tirei 5 dos dois lados'], [b('x ≤ 5'), 'dividi os dois lados por 3']])}
      <p>A resposta não é um número só. <b>x ≤ 5</b> quer dizer: 5 lanches ou menos.</p>
      <h3>A única diferença para a equação</h3>
      <p>Quando você multiplica ou divide os dois lados por um <b>número negativo</b>, o sinal vira para o outro lado. Para entender, pense em temperaturas:</p>
      <ul><li>2 graus é menos que 5 graus: <b>2 &lt; 5</b>.</li><li>Agora ponha o menos nos dois: −2 e −5.</li><li>−2 graus é mais quente que −5 graus: <b>−2 &gt; −5</b>. O sinal virou.</li></ul>
      <p>Veja numa conta:</p>
      ${conta([['−3x + 4 ≥ 13', 'a inequação'], ['−3x ≥ 9', 'tirei 4 dos dois lados: o sinal não muda'], [b('x ≤ −3'), 'dividi por −3, que é negativo: o ≥ virou ≤']])}
      <p>Somar, subtrair ou dividir por número positivo não vira o sinal.</p>
      ${resumo('resolva como uma equação. Só vire o sinal quando multiplicar ou dividir por número negativo.')}`
    },
    {
      id: 'sistemas', nome: 'Sistemas de equações', gerar: sistemas, n: 5,
      texto: `<p>Às vezes há <b>dois</b> números que não sabemos: x e y. Para achar os dois, precisamos de <b>duas</b> informações. Essas duas equações juntas formam um <b>sistema</b>.</p>
      <h3>Uma situação</h3>
      <p>Um caderno (x) e uma caneta (y) custam juntos R$ 10. O caderno custa R$ 4 a mais que a caneta. Quanto custa cada um?</p>
      <p class="eq3">${sis('x + y = 10', 'x − y = 4')}</p>
      <p>A primeira linha diz que juntos dão 10. A segunda diz que a diferença entre eles é 4. Há dois jeitos de resolver, e os dois dão a mesma resposta.</p>
      <h3>Jeito 1: adição</h3>
      <p>Some uma equação com a outra para uma das letras sumir:</p>
      ${conta([['x + y + x − y = 10 + 4', 'somei os lados esquerdos e os lados direitos'], ['2x = 14', 'o +y e o −y se cancelaram'], ['x = 7', 'dividi por 2: o caderno custa R$ 7'], ['7 + y = 10', 'voltei à 1ª equação com x = 7'], [b('y = 3'), 'a caneta custa R$ 3']])}
      <p>Se nenhuma letra sumir na soma, multiplique uma equação inteira antes. Exemplo: numa há 3y e na outra há −y. Multiplicando a segunda por 3, o −y vira −3y, e aí ele cancela o 3y.</p>
      <h3>Jeito 2: substituição</h3>
      <p>Descubra uma letra em função da outra e troque:</p>
      ${conta([['y = 10 − x', 'da 1ª: a caneta é o que falta para 10'], ['x − (10 − x) = 4', 'na 2ª, troquei o y por 10 − x'], ['x − 10 + x = 4', 'tirei o parêntese: o menos inverteu os sinais'], ['2x = 14', 'juntei os x e somei 10 dos dois lados'], [b('x = 7'), 'e y = 10 − 7 = 3']])}
      <h3>Confira nas duas</h3>
      <p>7 + 3 = 10 ✓ e 7 − 3 = 4 ✓. A resposta só vale se servir para as duas equações.</p>
      ${resumo('faça uma das letras sumir, ache a outra e depois volte para achar a que faltou.')}`
    },
    {
      id: 'segundo', nome: 'Equação do 2º grau', gerar: segundo, n: 5, extra: montaBk, dica: NOTARZ,
      texto: `<p>É a equação em que aparece <b>${X2}</b>, isto é, x vezes x. As respostas dela se chamam <b>raízes</b>. Pode haver duas, uma ou nenhuma.</p>
      <h3>Por que duas respostas?</h3>
      <p>Que número vezes ele mesmo dá 49? O 7 serve: 7 × 7 = 49. Mas o −7 também serve: (−7) × (−7) = 49.</p>
      <p>Então ${X2} = 49 tem duas raízes: <b>7 e −7</b>. Quando a equação é assim, só com ${X2} e um número, basta pensar desse jeito.</p>
      <h3>Quando só há ${X2} e x</h3>
      <p>Se uma multiplicação dá zero, um dos números multiplicados <b>é</b> zero. Use essa ideia:</p>
      ${conta([[`${X2} − 6x = 0`, 'os dois termos têm x'], ['x(x − 6) = 0', 'pus o x para fora do parêntese'], ['x = 0 ou x − 6 = 0', 'um dos dois tem que ser zero'], [b('x = 0 ou x = 6'), 'as duas raízes']])}
      <h3>Quando há os três termos: Bhaskara</h3>
      <p>Aqui se usa uma fórmula. Ela é comprida, mas é uma receita: siga na ordem. Vamos resolver <b>${X2} − 5x + 6 = 0</b>.</p>
      <p><b>1. Ache a, b e c.</b> São os números da equação, com o sinal:</p>
      <ul><li><b>a</b> é o número junto do ${X2}. Não há nada escrito, então é <b>1</b>.</li><li><b>b</b> é o número junto do x: <b>−5</b>.</li><li><b>c</b> é o número sozinho: <b>6</b>.</li></ul>
      <p><b>2. Calcule o delta</b>, que se escreve Δ. A conta é Δ = b<sup>2</sup> − 4ac, ou seja, b vezes b, menos 4 vezes a vezes c:</p>
      ${conta([['(−5) × (−5) = 25', 'b vezes b'], ['4 × 1 × 6 = 24', '4 vezes a vezes c'], [b('Δ = 25 − 24 = 1'), 'o primeiro menos o segundo']])}
      <p><b>3. Tire a raiz quadrada do Δ:</b> que número vezes ele mesmo dá 1? É o 1.</p>
      <p><b>4. Use a fórmula</b> x = ${fr('−b ± √Δ', '2a')}. O sinal <b>±</b> quer dizer "faça duas vezes: uma com mais, outra com menos". Como b = −5, o −b é 5:</p>
      ${conta([['(5 + 1) ÷ 2 = <b>3</b>', 'com mais'], ['(5 − 1) ÷ 2 = <b>2</b>', 'com menos']])}
      <p><b>5. Confira</b> com o 3: 3 × 3 − 5 × 3 + 6 = 9 − 15 + 6 = 0 ✓.</p>
      <h3>O que o Δ conta</h3>
      <table><thead><tr><th>Δ</th><th>Raízes reais</th></tr></thead><tbody><tr><td>maior que zero</td><td>duas</td></tr><tr><td>igual a zero</td><td>uma só</td></tr><tr><td>menor que zero</td><td>nenhuma</td></tr></tbody></table>
      <p>Por que nenhuma? Porque nenhum número real vezes ele mesmo dá um resultado negativo.</p>
      ${resumo('ache a, b e c; calcule o Δ; tire a raiz; faça a conta com mais e com menos. Abaixo você treina uma etapa de cada vez.')}`
    },
    {
      id: 'girard', nome: 'Soma e produto', gerar: girard, n: 6, dica: 'Responda com números inteiros, com sinal se precisar.',
      texto: `<h3>Uma adivinha</h3>
      <p>Pensei em dois números. <b>Somados, dão 7. Multiplicados, dão 10.</b> Quais são?</p>
      <p>Comece pela multiplicação, porque há poucas opções:</p>
      <table><thead><tr><th>Dão 10</th><th>Somam</th></tr></thead><tbody><tr><td>1 × 10</td><td>11 ✗</td></tr><tr><td>2 × 5</td><td>7 ✓</td></tr></tbody></table>
      <p>São <b>2 e 5</b>. Resolvendo a adivinha, você acaba de resolver esta equação do 2º grau:</p>
      <p class="eq3">${X2} − 7x + 10 = 0</p>
      <h3>Como ler a adivinha na equação</h3>
      <p>Quando não há número escrito junto do ${X2}:</p>
      <ul><li>O número sozinho é o <b>produto</b> das raízes, o resultado da multiplicação: <b>10</b>.</li><li>O número junto do x, com o <b>sinal trocado</b>, é a <b>soma</b>: há −7, então a soma é <b>7</b>.</li></ul>
      <h3>E os sinais?</h3>
      <p>Se o produto for negativo, um número é positivo e o outro é negativo. Em ${X2} − 2x − 15 = 0, o produto é −15 e a soma é 2. São <b>5 e −3</b>: 5 × (−3) = −15 e 5 + (−3) = 2.</p>
      <h3>Se houver um número junto do ${X2}</h3>
      <p>Divida por ele. Em 2${X2} − 14x + 20 = 0: soma 14 ÷ 2 = 7 e produto 20 ÷ 2 = 10. É a mesma adivinha.</p>
      <p>Com as letras da equação: soma = ${fr('−b', 'a')} e produto = ${fr('c', 'a')}.</p>
      <h3>O caminho de volta</h3>
      <p>Conhece as raízes e quer a equação? Com raízes 3 e 4, a soma é 7 e o produto é 12. Então: ${X2} <b>− 7</b>x <b>+ 12</b> = 0. A soma entra com o sinal trocado; o produto entra como está.</p>
      ${resumo('ache dois números que multiplicados dão o produto e somados dão a soma. Se não achar números inteiros, use Bhaskara.')}`
    }
  ];

  return { TOPICOS, poli, bhaskara };
})();
if (typeof module !== 'undefined') module.exports = Mod5;
