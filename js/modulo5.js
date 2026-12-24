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
        [`Termos semelhantes têm a mesma parte com letra. Junte cada grupo`, `Com x<sup>2</sup>: ${fmt(t[0])} ${mais(t[3])} = ${fmt(A)}`, `Com x: ${fmt(t[1])} ${mais(t[4])} = ${fmt(B)}`, `Números: ${fmt(t[2])} ${mais(t[5])} = ${fmt(C)}`, `Resultado: ${b(p2(A, B, C))}`], 'soma de polinômios do segundo grau',
        v => v.a === t[0] * t[3] ? 'Na soma, os coeficientes se somam, não se multiplicam' : '');
    }
    if (tipo === 'mono') {
      const k = sn() * rnd(2, 6), a = rnd(1, 7), c = sn() * rnd(1, 9);
      return pol(`${poli([[k, 'x']])}(${p1(a, c)}) =`, ['a', 'bx'], { a: k * a, b: k * c }, poli([[k * a, X2], [k * c, 'x']]),
        [`Distributiva: o ${poli([[k, 'x']])} multiplica cada termo do parêntese`, `${poli([[k, 'x']])} × ${poli([[a, 'x']])} = ${poli([[k * a, X2]])}: multiplique os números e some os expoentes (x · x = x<sup>2</sup>)`, `${poli([[k, 'x']])} × ${neg(c)} = ${poli([[k * c, 'x']])}`, `Resultado: ${b(poli([[k * a, X2], [k * c, 'x']]))}`], 'monômio vezes binômio',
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
        [`Quadrado da ${tipo === 'soma' ? 'soma' : 'diferença'}: o primeiro ao quadrado, ${tipo === 'soma' ? 'mais' : 'menos'} duas vezes o primeiro vezes o segundo, mais o segundo ao quadrado`, `Primeiro ao quadrado: x<sup>2</sup>`, `Duas vezes o primeiro vezes o segundo: 2 × x × ${neg(a)} = ${poli([[2 * a, 'x']])}`, `Segundo ao quadrado: ${neg(a)}<sup>2</sup> = ${t * t}`, `Resultado: ${b(p2(1, 2 * a, t * t))}`],
        `x ${a < 0 ? 'menos' : 'mais'} ${t}, ao quadrado`,
        v => v.b === 0 || isNaN(v.b) ? 'Faltou o termo do meio: 2 × x × ' + neg(a) : v.b === a ? 'O termo do meio é o dobro: 2 × x × ' + neg(a) : v.b === -2 * a ? 'Confira o sinal do termo do meio' : v.c === -t * t ? 'O último termo é um quadrado: sempre positivo' : v.c === 2 * t ? 'O último termo é ' + t + ' × ' + t + ', e não ' + t + ' × 2' : '');
    }
    if (tipo === 'sxd') {
      const t = rnd(2, 12);
      return pol(`(x + ${t})(x − ${t}) = ${X2} −`, ['c'], { c: t * t }, `${X2} − ${t * t}`,
        [`Produto da soma pela diferença: o quadrado do primeiro menos o quadrado do segundo`, `Os termos do meio se cancelam: −${t}x + ${t}x = 0`, `x<sup>2</sup> − ${t}<sup>2</sup> = ${b(`${X2} − ${t * t}`)}`], `x mais ${t} vezes x menos ${t}`,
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
    if (r) out.push(`Leve os termos com x para a esquerda: ${tira(r, 'x')}. Fica ${p1(P, q)} = ${fmt(s)}`);
    if (q) out.push(`Leve o número para a direita: ${tira(q)}. Fica ${poli([[P, 'x']])} = ${fmt(S)}`);
    if (P !== 1) out.push(`Divida os dois lados por ${neg(P)}: x = ${fmt(S)} ÷ ${neg(P)} = ${b(fmt(x))}`);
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
      return num(`${fmt(a)}(${p1(1, k)}) = ${p1(c, s)}`, x, [`Distributiva: ${fmt(a)}(${p1(1, k)}) = ${p1(a, a * k)}. A equação fica ${p1(a, a * k)} = ${p1(c, s)}`, ...passos1(a, a * k, c, s)], 'equação com parênteses', { quase: v => v.r === -x ? 'Confira o sinal ao passar o termo para o outro lado' : '' });
    }
    const k = rnd(2, 6), m = nz(-8, 9), x = k * m, q = sn() * rnd(1, 15), s = m + q;
    return num(`${fr('x', k)} ${mais(q)} = ${fmt(s)}`, x, [`Leve o número para a direita: ${tira(q)}. Fica ${fr('x', k)} = ${fmt(m)}`, `x está dividido por ${k}: multiplique os dois lados por ${k}`, `x = ${neg(m)} × ${k} = ${b(fmt(x))}`], 'equação com fração', { quase: v => v.r === m ? 'Falta multiplicar por ' + k : igual(v.r, m / k) ? 'Era para multiplicar por ' + k + ', e não dividir' : '' });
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
    if (r) passos.push(`Leve os termos com x para a esquerda: ${tira(r, 'x')}. Fica ${p1(P, q)} ${SIM[sg]} ${fmt(s)}`);
    if (q) passos.push(`${tira(q).replace(/^./, c => c.toUpperCase())}: ${poli([[P, 'x']])} ${SIM[sg]} ${fmt(S)}`);
    if (P < 0) passos.push(`Divida por ${neg(P)}. Número negativo: o sinal da desigualdade <b>vira</b>. ${SIM[sg]} passa a ser ${SIM[fim]}`);
    else if (P !== 1) passos.push(`Divida por ${P}. Número positivo: o sinal continua ${SIM[sg]}`);
    passos.push(P === 1 ? `Resultado: ${b(`x ${SIM[fim]} ${fmt(k)}`)}` : `x ${SIM[fim]} ${fmt(S)} ÷ ${neg(P)}, ou seja, ${b(`x ${SIM[fim]} ${fmt(k)}`)}`);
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
      return parXY(x, y, sis(eq(1, 1, s), eq(1, -1, d)), [`Método da adição: some as duas equações. O +y e o −y se cancelam`, `x + x = 2x e ${s} + ${d} = ${s + d}. Então 2x = ${s + d}`, `x = ${s + d} ÷ 2 = ${b(x)}`, `Volte na 1ª: ${x} + y = ${s}, então y = ${s} − ${x} = ${b(y)}`], 'sistema com soma e diferença');
    }
    if (nv === 2) {
      const x = rnd(1, 12), y = rnd(1, 12), [a, c] = sorteia(() => [rnd(2, 6), rnd(1, 6)], ([a, c]) => a !== c), s = x + y, d = a * x + c * y;
      return parXY(x, y, sis(eq(1, 1, s), eq(a, c, d)), [`Método da substituição. Da 1ª equação: y = ${s} − x`, `Troque o y na 2ª: ${fmt(a)}x + ${fmt(c)}(${s} − x) = ${d}`, `Distributiva: ${poli([[a, 'x'], [c * s, ''], [-c, 'x']])} = ${d}`, `${poli([[a - c, 'x']])} = ${d} − ${c * s} = ${d - c * s}`, `x = ${fmt(d - c * s)} ÷ ${neg(a - c)} = ${b(x)}`, `y = ${s} − ${x} = ${b(y)}`], 'sistema por substituição');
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
    const D = B * B - 4 * a * c, q = raiz(D), out = [`Coeficientes: a = ${fmt(a)}, b = ${fmt(B)}, c = ${fmt(c)}`,
      `Δ = b<sup>2</sup> − 4ac = ${neg(B)}<sup>2</sup> − 4 × ${neg(a)} × ${neg(c)} = ${fmt(B * B)} ${mais(-4 * a * c)} = ${b(fmt(D))}`];
    if (D === 0) out.push(`Δ = 0: as duas raízes são iguais. x = ${fr('−b', '2a')} = ${fr(fmt(-B), fmt(2 * a))} = ${b(fmt(-B / (2 * a)))}`);
    else {
      const r1 = (-B + q) / (2 * a), r2 = (-B - q) / (2 * a);
      out.push(`√Δ = √${fmt(D)} = ${q}`, `x = ${fr('−b ± √Δ', '2a')} = ${fr(`${fmt(-B)} ± ${q}`, fmt(2 * a))}`, `x' = ${fr(`${fmt(-B)} + ${q}`, fmt(2 * a))} = ${fmt(r1)} e x'' = ${fr(`${fmt(-B)} − ${q}`, fmt(2 * a))} = ${fmt(r2)}`, `Em ordem: ${b(fmt(Math.min(r1, r2)))} e ${b(fmt(Math.max(r1, r2)))}`);
    }
    return out;
  }
  const QUANTAS = [{ v: 2, t: 'Duas raízes reais diferentes' }, { v: 1, t: 'Uma raiz real (raízes iguais)' }, { v: 0, t: 'Nenhuma raiz real' }];
  function segundo(nv) {
    const tipo = pick({ 1: ['quad', 'evid', 'evid', 'quad'], 2: ['bk', 'bk', 'bk', 'quantas'], 3: ['bka', 'bka', 'quantas'] }[nv]);
    if (tipo === 'quad') {
      const a = pick([1, 1, 2, 3]), t = rnd(1, 12);
      return raizes(`${poli([[a, X2], [-a * t * t, '']])} = 0`, -t, t, [...(a > 1 ? [`Divida tudo por ${a}: x<sup>2</sup> − ${t * t} = 0`] : []), `Isole o x<sup>2</sup>: x<sup>2</sup> = ${t * t}`, `Que número ao quadrado dá ${t * t}? Tanto ${t} quanto −${t}: x = ±${t}`, `Raízes: ${b('−' + t)} e ${b(t)}`], 'equação do segundo grau incompleta',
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
      el.innerHTML = `<h2>A balança da equação</h2><p>Resolva ${ini}. Escreva um número e escolha o que fazer com ele.</p>
        <div class="balanca${torta ? ' torta' : ''}" aria-label="Balança: ${lado(E).replace(/<[^>]+>/g, '')} de um lado e ${lado(D).replace(/<[^>]+>/g, '')} do outro"><div class="braco"><div class="prato">${lado(E)}</div><div class="igual">=</div><div class="prato">${lado(D)}</div></div><div class="pe"></div></div>
        <div class="perg3"><label class="campo"><span>Número</span><input id="bal-k" inputmode="text" maxlength="6"${fim ? ' disabled' : ''}></label></div>
        <div class="acts mov"><button type="button" data-op="num"${fim ? ' disabled' : ''}>Tirar esse número dos dois lados</button><button type="button" data-op="x"${fim ? ' disabled' : ''}>Tirar esse tanto de x dos dois lados</button><button type="button" data-op="div"${fim ? ' disabled' : ''}>Dividir os dois lados por ele</button></div>
        <p class="msg3 ${cls}" role="status">${msg}</p>
        <div class="acts"><button type="button" data-op="um"${fim ? ' disabled' : ''}>E se mexer só de um lado?</button><button type="button" class="rec">Recomeçar</button><button type="button" class="outro">Outra equação</button></div>`;
      el.querySelectorAll('[data-op]').forEach(x => x.onclick = () => faz(x.dataset.op));
      el.querySelector('.outro').onclick = novo;
      el.querySelector('.rec').onclick = () => { E = { ...E0 }; D = { ...D0 }; fim = false; cls = ''; msg = 'De volta ao começo.'; desenha(); };
    }
    novo();
  }

  // ================= RECURSO: BHASKARA PASSO A PASSO =================
  function montaBk(el) {
    let a, B, c, D, q, etapa, msg, cls, vals;
    const novo = () => {
      a = pick([1, 1, 1, 2, -1]);
      const [r1, r2] = sorteia(() => [nz(-8, 8), nz(-8, 8)], ([r1, r2]) => Math.abs(a * r1 * r2) <= 50 && Math.abs(a * (r1 + r2)) <= 20);
      B = -a * (r1 + r2); c = a * r1 * r2; D = B * B - 4 * a * c; q = Math.round(Math.sqrt(D)); etapa = 0; vals = {}; cls = '';
      msg = 'Comece pelos coeficientes. Eles vêm com o sinal que está na frente.'; desenha();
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
      msg = etapa === 1 ? 'Coeficientes certos. Agora o discriminante, Δ.' : etapa === 2 ? (D === 0 ? 'Δ = 0: as duas raízes vão ser iguais. Agora a raiz de Δ.' : 'Δ positivo: vêm duas raízes diferentes. Agora a raiz de Δ.') : etapa === 3 ? 'Agora a primeira raiz, com o sinal de mais.' : etapa === 4 ? 'Falta a segunda, com o sinal de menos.'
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

  // ================= TEXTOS DO MODO APRENDER =================
  const TOPICOS = [
    {
      id: 'valor', nome: 'Valor numérico', gerar: valor, n: 8,
      texto: `<p>Na álgebra, a <b>letra</b> guarda o lugar de um número. Calcular o valor numérico é trocar a letra pelo número e fazer a conta.</p>
      <p>Se x = 4, então 3x + 2 = 3 × 4 + 2 = 12 + 2 = <b>14</b>. Repare que 3x quer dizer 3 vezes x.</p>
      <h3>O cuidado com o negativo</h3>
      <p>Ao trocar a letra por um número negativo, ponha <b>parênteses</b>. Se x = −3:</p>
      <ul><li>x<sup>2</sup> = (−3)<sup>2</sup> = (−3) × (−3) = <b>9</b></li><li>−x<sup>2</sup> = −(−3)<sup>2</sup> = −9, porque o menos de fora fica de fora</li></ul>
      <p>Depois de trocar, a ordem das operações é a de sempre: potência, multiplicação e divisão, soma e subtração.</p>
      <div class="regra">Sem parênteses, −3<sup>2</sup> vira −9 e a conta sai errada. Com x negativo, escreva sempre (−3).</div>`
    },
    {
      id: 'polinomios', nome: 'Polinômios', gerar: polinomios, n: 8, dica: DICAP,
      texto: `<p>Um <b>polinômio</b> é uma soma de termos como 4x<sup>2</sup>, −3x e 7. O número na frente da letra é o <b>coeficiente</b>.</p>
      <p><b>Termos semelhantes</b> têm a mesma parte com letra: 5x e −2x são semelhantes; 5x e 5x<sup>2</sup> não são. Só os semelhantes se juntam.</p>
      <p>(5x + 3) + (2x − 7) = 5x + 2x + 3 − 7 = <b>7x − 4</b></p>
      <h3>Subtração</h3>
      <p>O sinal de menos antes do parêntese troca o sinal de <b>todos</b> os termos de dentro: (5x + 3) − (2x − 7) = 5x + 3 − 2x + 7 = <b>3x + 10</b>.</p>
      <h3>Multiplicação</h3>
      <p>É a distributiva: cada termo de um parêntese multiplica cada termo do outro. Letras iguais somam os expoentes: x × x = x<sup>2</sup>.</p>
      <p>(x + 3)(x − 2) = x<sup>2</sup> − 2x + 3x − 6 = <b>x<sup>2</sup> + x − 6</b></p>
      <div class="regra">Somar: junte os coeficientes e a letra fica igual (3x + 4x = 7x). Multiplicar: os expoentes se somam (3x × 4x = 12x<sup>2</sup>).</div>`
    },
    {
      id: 'notaveis', nome: 'Produtos notáveis', gerar: notaveis, n: 8, dica: DICAP,
      texto: `<p>Alguns produtos aparecem tanto que vale decorar o resultado. Eles economizam a distributiva inteira.</p>
      <table><thead><tr><th>Produto</th><th>Resultado</th></tr></thead><tbody>
      <tr><td>(a + b)<sup>2</sup></td><td>a<sup>2</sup> + 2ab + b<sup>2</sup></td></tr>
      <tr><td>(a − b)<sup>2</sup></td><td>a<sup>2</sup> − 2ab + b<sup>2</sup></td></tr>
      <tr><td>(a + b)(a − b)</td><td>a<sup>2</sup> − b<sup>2</sup></td></tr></tbody></table>
      <p>Em palavras: <b>o quadrado do primeiro, mais (ou menos) duas vezes o primeiro vezes o segundo, mais o quadrado do segundo.</b></p>
      <p>(x + 5)<sup>2</sup> = x<sup>2</sup> + 2 × x × 5 + 25 = <b>x<sup>2</sup> + 10x + 25</b></p>
      <p>Também ajuda na conta de cabeça: 41<sup>2</sup> = (40 + 1)<sup>2</sup> = 1.600 + 80 + 1 = 1.681.</p>
      <div class="regra">(x + 5)<sup>2</sup> <b>não</b> é x<sup>2</sup> + 25. O termo do meio, 2ab, é o erro mais comum.</div>`
    },
    {
      id: 'equacao1', nome: 'Equação do 1º grau', gerar: equacao1, n: 8, extra: balanca, dica: 'Respostas inteiras. Use o sinal de menos se precisar.',
      texto: `<p>Uma equação é uma <b>balança em equilíbrio</b>: o lado esquerdo vale o mesmo que o direito. Resolver é descobrir o valor de x que deixa os dois lados iguais.</p>
      <p>A regra de ouro: o que você fizer de um lado, faça do outro. Assim a balança não pende.</p>
      <ol><li><b>3x + 5 = 20.</b> Tire 5 dos dois lados: 3x = 15.</li><li>Divida os dois lados por 3: <b>x = 5</b>.</li><li>Confira: 3 × 5 + 5 = 20. ✓</li></ol>
      <p>O atalho "passa para o outro lado trocando o sinal" é essa mesma ideia: quem está somando passa subtraindo, e quem está multiplicando passa dividindo.</p>
      <h3>x dos dois lados</h3>
      <p>Junte os termos com x de um lado e os números do outro: 5x − 4 = 2x + 8 → 5x − 2x = 8 + 4 → 3x = 12 → <b>x = 4</b>.</p>
      <div class="regra">Com parênteses, faça a distributiva primeiro: 2(x + 3) = 2x + 6.</div>`
    },
    {
      id: 'inequacao', nome: 'Inequação do 1º grau', gerar: inequacao, n: 6,
      texto: `<p>Na inequação, no lugar do = aparece <b>&lt;</b>, <b>&gt;</b>, <b>≤</b> ou <b>≥</b>. A resposta não é um número só, e sim todos os números de um lado: x &gt; 3 quer dizer "qualquer número maior que 3".</p>
      <p>Ela se resolve como a equação, com <b>uma diferença</b>:</p>
      <div class="regra">Ao multiplicar ou dividir os dois lados por um <b>número negativo</b>, o sinal <b>vira</b>: &lt; vira &gt;, e ≤ vira ≥.</div>
      <p>Por quê? 2 &lt; 5 é verdade. Multiplicando por −1: −2 e −5. Agora −2 é maior que −5, então o sinal tem que virar: −2 &gt; −5.</p>
      <ol><li><b>−3x + 4 ≥ 13.</b> Tire 4 dos dois lados: −3x ≥ 9.</li><li>Divida por −3, que é negativo. O sinal vira: <b>x ≤ −3</b>.</li></ol>
      <p>Somar ou subtrair, mesmo números negativos, não vira o sinal. Só multiplicar ou dividir por negativo.</p>`
    },
    {
      id: 'sistemas', nome: 'Sistemas de equações', gerar: sistemas, n: 5,
      texto: `<p>Um sistema junta duas equações com duas letras. A resposta é o par de valores que serve para as <b>duas ao mesmo tempo</b>.</p>
      <p class="eq3">${sis('x + y = 10', 'x − y = 4')}</p>
      <h3>Método da adição</h3>
      <p>Some as equações para uma letra sumir. Aqui, +y e −y se cancelam: 2x = 14, então <b>x = 7</b>. Volte numa delas: 7 + y = 10, então <b>y = 3</b>.</p>
      <p>Se nenhuma letra some de cara, multiplique uma equação (ou as duas) para os coeficientes de uma letra ficarem opostos, como 3y e −3y.</p>
      <h3>Método da substituição</h3>
      <p>Isole uma letra numa equação e troque na outra. Da 1ª: y = 10 − x. Na 2ª: x − (10 − x) = 4 → 2x − 10 = 4 → x = 7.</p>
      <div class="regra">Confira sempre nas <b>duas</b> equações: 7 + 3 = 10 ✓ e 7 − 3 = 4 ✓.</div>`
    },
    {
      id: 'segundo', nome: 'Equação do 2º grau', gerar: segundo, n: 5, extra: montaBk, dica: NOTARZ,
      texto: `<p>É a equação com x<sup>2</sup>: <b>ax<sup>2</sup> + bx + c = 0</b>, com a diferente de zero. Ela pode ter duas raízes, uma ou nenhuma real.</p>
      <h3>Incompletas: sem fórmula</h3>
      <ul><li><b>Sem o b:</b> x<sup>2</sup> − 49 = 0 → x<sup>2</sup> = 49 → x = 7 ou x = −7.</li><li><b>Sem o c:</b> x<sup>2</sup> − 6x = 0 → x(x − 6) = 0 → x = 0 ou x = 6.</li></ul>
      <h3>Completa: fórmula de Bhaskara</h3>
      <p>Primeiro o discriminante: <b>Δ = b<sup>2</sup> − 4ac</b>. Depois: <b>x = ${fr('−b ± √Δ', '2a')}</b>.</p>
      <table><thead><tr><th>Δ</th><th>Raízes reais</th></tr></thead><tbody><tr><td>positivo</td><td>duas, diferentes</td></tr><tr><td>zero</td><td>uma (as duas são iguais)</td></tr><tr><td>negativo</td><td>nenhuma</td></tr></tbody></table>
      <p>Exemplo: x<sup>2</sup> − 5x + 6 = 0. a = 1, b = −5, c = 6. Δ = 25 − 24 = 1. x = (5 ± 1) ÷ 2: <b>3 e 2</b>.</p>
      <div class="regra">Copie o b com o sinal. Se b = −5, então −b = 5 e b<sup>2</sup> = 25.</div>`
    },
    {
      id: 'girard', nome: 'Soma e produto', gerar: girard, n: 6, dica: 'Responda com números inteiros, com sinal se precisar.',
      texto: `<p>Em ax<sup>2</sup> + bx + c = 0, as raízes guardam uma relação direta com os coeficientes:</p>
      <ul><li><b>Soma das raízes</b> = ${fr('−b', 'a')}</li><li><b>Produto das raízes</b> = ${fr('c', 'a')}</li></ul>
      <p>Quando a = 1, dá para achar as raízes de cabeça: procure dois números que <b>multiplicados</b> dão c e <b>somados</b> dão −b.</p>
      <p>x<sup>2</sup> − 7x + 10 = 0: soma 7, produto 10. Os números são <b>2 e 5</b>.</p>
      <h3>O caminho de volta</h3>
      <p>Conhecendo as raízes, monte a equação: <b>x<sup>2</sup> − (soma)x + (produto) = 0</b>. Raízes 3 e −1: soma 2, produto −3, então x<sup>2</sup> − 2x − 3 = 0.</p>
      <div class="regra">Comece pelo produto: há poucos pares de inteiros que dão c. Depois veja qual par tem a soma certa.</div>`
    }
  ];

  return { TOPICOS, poli, bhaskara };
})();
if (typeof module !== 'undefined') module.exports = Mod5;
