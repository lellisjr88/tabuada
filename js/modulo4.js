/* Módulo 4 — Potências e raízes
   Geradores de exercícios + textos do modo Aprender (escritos para este app). */
'use strict';
const Mod4 = (() => {
  const { rnd, pick, fmt, igual } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;

  // ================= AJUDANTES =================
  const mdc = (a, c) => { a = Math.abs(a); c = Math.abs(c); while (c) [a, c] = [c, a % c]; return a; };
  const simp = (n, d) => { const g = mdc(n, d); return [n / g, d / g]; };
  const sorteia = (faz, vale) => { for (let i = 0; i < 50000; i++) { const x = faz(); if (vale(x)) return x; } throw new Error('sorteio sem solução'); };
  const limpa = n => Math.round(n * 1e9) / 1e9;            // tira a sujeira do ponto flutuante
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const prob = t => `<span class="prob">${t}</span>`;
  const pw = (base, e) => `${typeof base === 'number' ? fmt(base) : base}<sup>${typeof e === 'number' ? fmt(e) : e}</sup>`;
  const neg = n => n < 0 ? `(${fmt(n)})` : fmt(n);         // negativo sempre entre parênteses
  const vezes = (x, n) => Array(n).fill(x).join(' × ');
  // radical desenhado: rz(72) = √72, rz(8, 3) = ∛8
  const rz = (x, i) => `<span class="rz">${i ? `<span class="ix">${i}</span>` : ''}<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5 2.4 11 5.6 19 10 .7"/></svg><span class="rd">${typeof x === 'number' ? fmt(x) : x}</span></span>`;
  const cr = (c, x, i) => c === 1 ? rz(x, i) : `<span class="nb">${fmt(c)}${rz(x, i)}</span>`; // coeficiente + radical
  const fatores = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
  const tabela = n => { let c = n; return `<table class="fat"><tbody>${fatores(n).map(p => { const l = `<tr><td>${c}</td><td>${p}</td></tr>`; c /= p; return l; }).join('')}<tr><td>1</td><td></td></tr></tbody></table>`; };
  const LIVRES = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];      // sem fator quadrado: a raiz não simplifica
  const NOMERAIZ = { 2: 'quadrada', 3: 'cúbica', 4: 'quarta', 5: 'quinta', 6: 'sexta' };

  const num = (enunciado, r, passos, falado, mais = {}) => ({ enunciado, resposta: { r }, mostrar: fmt(r), passos, falado, teclado: r < 0 ? 'text' : 'decimal', ...mais });
  // resposta é só o expoente (no enunciado aparece "?")
  const expo = (enunciado, base, r, passos, falado, quase) => ({
    enunciado: `${enunciado} = ${pw(base, '?')}`, campos: [{ chave: 'r', rotulo: '? =', falado: 'expoente' }], resposta: { r }, mostrar: pw(base, r), passos, falado, teclado: 'text', quase
  });
  const NOTAFR = 'Responda com a fração simplificada.';
  const fracao = (enunciado, n, d, passos, falado, quase) => ({
    enunciado, campos: [{ chave: 'n', rotulo: 'em cima' }, { chave: 'd', rotulo: 'embaixo' }], resposta: { n, d }, mostrar: fr(n, d), passos, falado, teclado: 'numeric', nota: NOTAFR,
    quase: v => v.d && v.n * d === v.d * n ? 'O valor está certo, mas falta simplificar' : v.n === d && v.d === n ? 'A fração está de cabeça para baixo' : quase ? quase(v) || '' : ''
  });
  const NOTARZ = 'Simplifique ao máximo.';
  const radical = (enunciado, a, r, passos, falado, i, quase) => ({
    enunciado, campos: [{ chave: 'a', rotulo: 'fora da raiz' }, { chave: 'r', rotulo: 'dentro' }], resposta: { a, r }, mostrar: cr(a, r, i), passos, falado, teclado: 'numeric', nota: NOTARZ,
    quase: v => v.a > 0 && v.a ** (i || 2) * v.r === a ** (i || 2) * r ? 'O valor está certo, mas dá para simplificar mais' : quase ? quase(v) || '' : ''
  });

  // ================= POTÊNCIAS =================
  function potencias(nivel, tipo = pick({ 1: ['nat', 'nat', 'nat', 'zero', 'dez'], 2: ['neg', 'neg', 'menos', 'dec'], 3: ['menos', 'neg', 'frac', 'expr', 'expr', 'dec'] }[nivel])) {
    if (tipo === 'nat') {
      const [a, n] = sorteia(() => [rnd(2, 12), rnd(2, 6)], ([a, n]) => a ** n <= 1300), r = a ** n;
      const p = [`O expoente ${n} diz quantas vezes o ${a} se repete: ${vezes(a, n)}`];
      if (n > 2) { let v = a; const s = []; for (let i = 1; i < n; i++) { s.push(`${v} × ${a} = ${v * a}`); v *= a; } p.push(`Multiplique aos poucos: ${s.join('; ')}`); }
      p.push(`${pw(a, n)} = ${b(fmt(r))}`);
      return num(`${pw(a, n)} =`, r, p, `${a} elevado a ${n}`, { quase: v => v.r === a * n && r !== a * n ? 'Você multiplicou a base pelo expoente' : '' });
    }
    if (tipo === 'zero') {
      const a = rnd(2, 99), z = Math.random() < .6, r = z ? 1 : a;
      return num(`${pw(a, z ? 0 : 1)} =`, r, z ? ['Todo número diferente de zero, elevado a 0, dá 1', `Veja a sequência: cada expoente a menos divide por ${a}. ${pw(a, 1)} = ${a}, e ${a} ÷ ${a} = 1`, `${pw(a, 0)} = ${b(1)}`] : ['Expoente 1: a base aparece uma vez só', `${pw(a, 1)} = ${b(a)}`], `${a} elevado a ${z ? 0 : 1}`,
        { quase: v => z && v.r === 0 ? 'Expoente zero não dá zero' : z && v.r === a ? 'Esse seria o resultado com expoente 1' : '' });
    }
    if (tipo === 'dez') {
      const n = rnd(2, 7), r = 10 ** n;
      return num(`${pw(10, n)} =`, r, [`Na base 10, o expoente é a quantidade de zeros`, `1 seguido de ${n} zeros: ${b(fmt(r))}`], `10 elevado a ${n}`);
    }
    if (tipo === 'neg' || tipo === 'menos') {
      const [a, n] = sorteia(() => [rnd(2, nivel === 2 ? 9 : 12), rnd(2, nivel === 2 ? 4 : 6)], ([a, n]) => a ** n <= 1000), v0 = a ** n, par = n % 2 === 0;
      if (tipo === 'neg') { const r = par ? v0 : -v0; return num(`${pw(`(−${a})`, n)} =`, r, [`O parêntese inclui o sinal: a base é −${a}, repetida ${n} vezes`, `Expoente ${n} é ${par ? 'par: os sinais de menos se cancelam, resultado positivo' : 'ímpar: sobra um sinal de menos, resultado negativo'}`, `${pw(a, n)} = ${fmt(v0)}. Com o sinal: ${b(fmt(r))}`], `menos ${a}, entre parênteses, elevado a ${n}`, { teclado: 'text', quase: v => v.r === -r ? 'O número está certo, mas o sinal não' : '' }); }
      return num(`−${pw(a, n)} =`, -v0, [`Sem parêntese, o expoente vale só para o ${a}. O sinal de menos fica de fora`, `Primeiro a potência: ${pw(a, n)} = ${fmt(v0)}`, `Depois o sinal: ${b(fmt(-v0))}`], `menos ${a} elevado a ${n}, sem parênteses`, { quase: v => v.r === v0 ? 'Sem parêntese, o sinal de menos fica de fora da potência' : '' });
    }
    if (tipo === 'dec') {
      const [k, n, c] = sorteia(() => [rnd(2, 15), rnd(2, 3), pick([1, 1, 2])], ([k, n, c]) => k % 10 && k ** n < 1500 && c * n <= 4 && !(c === 2 && k > 9)), x = limpa(k / 10 ** c), r = limpa(k ** n / 10 ** (c * n));
      return num(`${pw(`(${fmt(x)})`, n)} =`, r, [`Calcule sem a vírgula: ${pw(k, n)} = ${fmt(k ** n)}`, `${fmt(x)} tem ${c} casa${c > 1 ? 's' : ''} ${c > 1 ? 'decimais' : 'decimal'}. Repetindo ${n} vezes: ${c} × ${n} = ${c * n} casas`, `Coloque a vírgula: ${b(fmt(r))}`], `${fmt(x)} elevado a ${n}`, { quase: v => [1, 2, 3, 4].some(i => igual(v.r, r * 10 ** i) || igual(v.r * 10 ** i, r)) ? 'Os algarismos estão certos, mas a vírgula não' : '' });
    }
    if (tipo === 'frac') {
      const [p, q, n] = sorteia(() => [rnd(1, 7), rnd(2, 9), rnd(2, 4)], ([p, q, n]) => p !== q && mdc(p, q) === 1 && q ** n <= 1000 && p ** n <= 1000);
      return fracao(`${pw(`(${fr(p, q)})`, n)} =`, p ** n, q ** n, ['O expoente vale para o de cima <b>e</b> para o de baixo', `${pw(p, n)} = ${p ** n} e ${pw(q, n)} = ${q ** n}`, `Resultado: ${b(fr(p ** n, q ** n))}`], `${p} sobre ${q}, elevado a ${n}`, v => (v.n === p ** n && v.d === q) || (v.n === p && v.d === q ** n) ? 'O expoente vale para os dois números' : '');
    }
    // expressão: potência antes de tudo
    const [x, m, y, n, c] = [rnd(2, 6), rnd(2, 3), rnd(2, 5), rnd(2, 3), rnd(2, 5)], forma = rnd(1, 3), A = x ** m, B = y ** n;
    if (forma === 1) { const r = A + c * B; return num(`${pw(x, m)} + ${c} × ${pw(y, n)} =`, r, [`Potências primeiro: ${pw(x, m)} = ${A} e ${pw(y, n)} = ${B}`, `Depois a multiplicação: ${c} × ${B} = ${c * B}`, `Por último a soma: ${A} + ${c * B} = ${b(r)}`], 'expressão com potências', { quase: v => v.r === (A + c) * B ? 'A multiplicação vem antes da soma' : v.r === A + (c * y) ** n ? 'O expoente vale só para a base, não para a multiplicação' : '' }); }
    if (forma === 2) { const s = m % 2 ? -A : A, r = s - B; return num(`${pw(`(−${x})`, m)} − ${pw(y, n)} =`, r, [`${pw(`(−${x})`, m)} = ${fmt(s)}, porque o expoente é ${m % 2 ? 'ímpar' : 'par'}`, `${pw(y, n)} = ${B}`, `${fmt(s)} − ${B} = ${b(fmt(r))}`], 'expressão com potências', { teclado: 'text', quase: v => v.r === -s - B ? 'Confira o sinal da primeira potência' : '' }); }
    const r = (x + y) ** 2; return num(`${pw(`(${x} + ${y})`, 2)} =`, r, [`Parêntese primeiro: ${x} + ${y} = ${x + y}`, `Depois a potência: ${pw(x + y, 2)} = ${b(r)}`, `Pegadinha: ${pw(x, 2)} + ${pw(y, 2)} = ${x * x + y * y}, que é outra conta`], `${x} mais ${y}, entre parênteses, ao quadrado`, { quase: v => v.r === x * x + y * y ? 'O quadrado da soma não é a soma dos quadrados' : '' });
  }

  // ================= PROPRIEDADES =================
  function propriedades(nivel, tipo = pick({ 1: ['mult', 'div', 'pot'], 2: ['mista', 'potmult', 'sozinho', 'distrib'], 3: ['bases', 'bases', 'torre', 'metade', 'soma'] }[nivel])) {
    const a = rnd(2, 9);
    if (tipo === 'mult') { const m = rnd(2, 9), n = rnd(2, 9), r = m + n; return expo(`${pw(a, m)} × ${pw(a, n)}`, a, r, ['Mesma base, multiplicação: repita a base e <b>some</b> os expoentes', `${m} + ${n} = ${r}. Resultado: ${b(pw(a, r))}`], `${a} elevado a ${m}, vezes ${a} elevado a ${n}`, v => v.r === m * n ? 'Você multiplicou os expoentes; aqui eles se somam' : ''); }
    if (tipo === 'div') { const n = rnd(2, 8), m = n + rnd(2, 8), r = m - n; return expo(`${pw(a, m)} ÷ ${pw(a, n)}`, a, r, ['Mesma base, divisão: repita a base e <b>subtraia</b> os expoentes', `${m} − ${n} = ${r}. Resultado: ${b(pw(a, r))}`], `${a} elevado a ${m}, dividido por ${a} elevado a ${n}`, v => v.r === m / n ? 'Você dividiu os expoentes; aqui eles se subtraem' : v.r === m + n ? 'Você somou; na divisão, subtraia' : ''); }
    if (tipo === 'pot') { const m = rnd(2, 7), n = rnd(2, 6), r = m * n; return expo(pw(`(${pw(a, m)})`, n), a, r, ['Potência de potência: repita a base e <b>multiplique</b> os expoentes', `${m} × ${n} = ${r}. Resultado: ${b(pw(a, r))}`], `${a} elevado a ${m}, tudo elevado a ${n}`, v => v.r === m + n && r !== m + n ? 'Você somou os expoentes; aqui eles se multiplicam' : v.r === m ** n && r !== m ** n ? 'Com o parêntese, os expoentes se multiplicam' : ''); }
    if (tipo === 'mista') { const m = rnd(3, 9), n = rnd(2, 9), p = sorteia(() => rnd(2, m + n - 1), p => p !== m && p !== n), r = m + n - p; return expo(`${pw(a, m)} × ${pw(a, n)} ÷ ${pw(a, p)}`, a, r, [`Multiplicação soma: ${m} + ${n} = ${m + n}`, `Divisão subtrai: ${m + n} − ${p} = ${r}`, `Resultado: ${b(pw(a, r))}`], 'multiplicação e divisão de potências'); }
    if (tipo === 'potmult') { const m = rnd(2, 5), n = rnd(2, 5), p = rnd(2, 8), r = m * n + p; return expo(`${pw(`(${pw(a, m)})`, n)} × ${pw(a, p)}`, a, r, [`Parêntese primeiro, multiplicando: ${m} × ${n} = ${m * n}`, `Agora a multiplicação de mesma base, somando: ${m * n} + ${p} = ${r}`, `Resultado: ${b(pw(a, r))}`], 'potência de potência vezes outra potência', v => v.r === m + n + p && r !== m + n + p ? 'Na potência de potência, os expoentes se multiplicam' : ''); }
    if (tipo === 'sozinho') { const m = rnd(3, 12), d = Math.random() < .5, r = d ? m - 1 : m + 1; return expo(`${pw(a, m)} ${d ? '÷' : '×'} ${a}`, a, r, [`${a} sozinho tem expoente 1: ${a} = ${pw(a, 1)}`, `${m} ${d ? '−' : '+'} 1 = ${r}. Resultado: ${b(pw(a, r))}`], `${a} elevado a ${m}, ${d ? 'dividido por' : 'vezes'} ${a}`, v => v.r === m ? `O ${a} sozinho tem expoente 1, e não 0` : ''); }
    if (tipo === 'distrib') {
      const [x, y] = sorteia(() => [rnd(2, 12), rnd(2, 9)], ([x, y]) => x !== y), n = rnd(3, 9), d = Math.random() < .4, r = d ? x : x * y;
      return { enunciado: `${pw(d ? x * y : x, n)} ${d ? '÷' : '×'} ${pw(y, n)} = ${pw('?', n)}`, campos: [{ chave: 'r', rotulo: '? =', falado: 'base' }], resposta: { r }, mostrar: pw(r, n), falado: 'potências de mesmo expoente', teclado: 'numeric', passos: [`As bases são diferentes, mas o <b>expoente é igual</b>: junte as bases e repita o expoente`, `${d ? `${x * y} ÷ ${y}` : `${x} × ${y}`} = ${r}. Resultado: ${b(pw(r, n))}`], quase: v => !d && v.r === x + y ? 'Multiplique as bases, não some' : '' };
    }
    if (tipo === 'bases') {
      const p = pick([2, 2, 3, 5]), max = { 2: 5, 3: 4, 5: 3 }[p], d = Math.random() < .5;
      const [i, j, m, n] = sorteia(() => [rnd(1, max), rnd(1, max), rnd(2, 7), rnd(2, 7)], ([i, j, m, n]) => i !== j && (!d || i * m > j * n)), r = i * m + (d ? -1 : 1) * j * n, X = p ** i, Y = p ** j, t = (B, e, k) => k === 1 ? `${pw(B, e)} já está na base ${p}` : `${B} = ${pw(p, k)}, então ${pw(B, e)} = ${pw(p, k * e)}`;
      return expo(`${pw(X, m)} ${d ? '÷' : '×'} ${pw(Y, n)}`, p, r, [`As bases ${X} e ${Y} são potências de ${p}. Escreva tudo na base ${p}`, t(X, m, i), t(Y, n, j), `${i * m} ${d ? '−' : '+'} ${j * n} = ${r}. Resultado: ${b(pw(p, r))}`], 'potências de bases diferentes', v => v.r === (d ? m - n : m + n) ? 'Antes de juntar os expoentes, deixe as bases iguais' : '');
    }
    if (tipo === 'torre') {
      const p = rnd(2, 5), m = rnd(2, 4), n = rnd(2, 3), par = Math.random() < .35, r = par ? m * n : m ** n;
      if (par || m * n === m ** n) return propriedades(1, 'pot');
      return expo(pw(p, pw(m, n)), p, r, ['Sem parêntese, resolva <b>de cima para baixo</b>: primeiro o expoente do expoente', `${pw(m, n)} = ${r}`, `Resultado: ${b(pw(p, r))}`, `Com parêntese seria outra conta: ${pw(`(${pw(p, m)})`, n)} = ${pw(p, m * n)}`], `${p} elevado a ${m} elevado a ${n}, sem parênteses`, v => v.r === m * n ? 'Só se multiplica quando há parêntese' : '');
    }
    if (tipo === 'metade') {
      const [p, k, nome] = pick([[2, -1, 'A metade'], [2, 1, 'O dobro'], [2, -2, 'A quarta parte'], [3, -1, 'A terça parte'], [3, 1, 'O triplo'], [5, -1, 'A quinta parte']]), m = rnd(8, 40), r = m + k, F = p ** Math.abs(k), f = F === p ? `${p} = ${pw(p, 1)}` : `${F} = ${pw(p, 2)}`;
      return { ...expo('', p, r, [`${nome} é ${k < 0 ? 'dividir' : 'multiplicar'} por ${F}, e ${f}`, `${k < 0 ? 'Dividir subtrai' : 'Multiplicar soma'}: ${m} ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${r}`, `Resultado: ${b(pw(p, r))}`], `${nome} de ${p} elevado a ${m}`, v => v.r === m / F || v.r === m * F ? `Não mexa assim no expoente: ${k < 0 ? 'divida' : 'multiplique'} a potência inteira por ${F}` : ''), enunciado: prob(`${nome} de ${pw(p, m)} é igual a ${pw(p, '?')}`) };
    }
    const p = pick([2, 2, 3]), m = rnd(4, 20), r = m + 1;
    return expo(Array(p).fill(pw(p, m)).join(' + '), p, r, [`É uma <b>soma</b>: não existe regra de somar expoentes aqui. Conte as parcelas iguais: são ${p}`, `${p} vezes ${pw(p, m)} = ${pw(p, 1)} × ${pw(p, m)}`, `1 + ${m} = ${r}. Resultado: ${b(pw(p, r))}`], `soma de ${p} parcelas iguais a ${p} elevado a ${m}`, v => v.r === p * m ? 'Somar os expoentes só vale na multiplicação' : '');
  }

  // ================= EXPOENTE NEGATIVO =================
  function expneg(nivel, tipo = pick({ 1: ['um', 'um', 'dez'], 2: ['frac', 'frac', 'inteiro', 'dez'], 3: ['par', 'soma', 'soma', 'prop', 'prop', 'frac'] }[nivel])) {
    if (tipo === 'um' || tipo === 'par') {
      const ng = tipo === 'par', [a, n] = sorteia(() => [rnd(2, 9), ng ? pick([2, 4]) : rnd(1, 4)], ([a, n]) => a ** n <= 1000), D = a ** n, B = ng ? `(−${a})` : a;
      return fracao(`${pw(B, -n)} =`, 1, D, [`Expoente negativo manda <b>inverter</b> a base: ${B} vira ${fr(1, B)}, e o expoente fica positivo`, ng ? `O expoente ${n} é par, então o resultado é positivo: ${pw(B, n)} = ${D}` : `${pw(a, n)} = ${D}`, `Resultado: ${b(fr(1, D))}`], `${ng ? 'menos ' : ''}${a} elevado a menos ${n}`, v => v.n === -1 || v.d < 0 ? 'Expoente negativo inverte; não muda o sinal' : '');
    }
    if (tipo === 'dez') {
      const n = rnd(1, 6), r = Number('1e-' + n);
      return num(`${pw(10, -n)} em decimal =`, r, [`Inverta: ${pw(10, -n)} = ${fr(1, pw(10, n))} = ${fr(1, fmt(10 ** n))}`, `Dá um número com ${n} casa${n > 1 ? 's' : ''} depois da vírgula, terminando em 1: ${b(fmt(r))}`], `10 elevado a menos ${n}, em decimal`, { nota: 'Responda em decimal.', quase: v => v.r > 0 && v.r !== r && /^1e|^0\.0*1$|^10*$/.test(String(v.r)) ? 'Conte de novo as casas decimais' : v.r < 0 ? 'Expoente negativo não deixa o número negativo' : '' });
    }
    if (tipo === 'inteiro') {
      const [a, n] = sorteia(() => [rnd(2, 10), rnd(1, 4)], ([a, n]) => a ** n <= 1000), r = a ** n;
      return num(`${pw(`(${fr(1, a)})`, -n)} =`, r, [`Inverta a base: ${fr(1, a)} vira ${a}, e o expoente fica positivo`, `${pw(a, n)} = ${b(fmt(r))}`], `1 sobre ${a}, elevado a menos ${n}`);
    }
    if (tipo === 'frac') {
      const [p, q, n] = sorteia(() => [rnd(2, 9), rnd(2, 9), rnd(1, 4)], ([p, q, n]) => mdc(p, q) === 1 && p !== q && p ** n <= 1000 && q ** n <= 1000);
      return fracao(`${pw(`(${fr(p, q)})`, -n)} =`, q ** n, p ** n, [`Inverta a fração e troque o sinal do expoente: ${pw(`(${fr(q, p)})`, n)}`, `${pw(q, n)} = ${q ** n} e ${pw(p, n)} = ${p ** n}`, `Resultado: ${b(fr(q ** n, p ** n))}`], `${p} sobre ${q}, elevado a menos ${n}`);
    }
    if (tipo === 'soma') {
      const [x, y, m, n] = sorteia(() => [rnd(2, 6), rnd(2, 6), rnd(1, 2), rnd(1, 2)], ([x, y, m, n]) => x ** m !== y ** n && x !== y), A = x ** m, B = y ** n, [N, D] = simp(A + B, A * B), g = mdc(A, B), L = A * B / g, cima = L / A + L / B;
      return fracao(`${pw(x, -m)} + ${pw(y, -n)} =`, N, D, [`Inverta cada uma: ${fr(1, A)} + ${fr(1, B)}`, `Mesmo denominador, MMC = ${L}: ${fr(L / A, L)} + ${fr(L / B, L)} = ${fr(cima, L)}`, cima === N ? `Já está simplificada: ${b(fr(N, D))}` : `Simplifique: ${b(fr(N, D))}`], 'soma de potências com expoente negativo', v => v.n === 1 && v.d === A + B ? 'Não se somam os denominadores' : '');
    }
    const a = rnd(2, 9), d = Math.random() < .5, [m, n] = sorteia(() => [rnd(-8, 9), rnd(-8, -2)], ([m, n]) => m && m + n && m - n), r = d ? m - n : m + n;
    return expo(`${pw(a, m)} ${d ? '÷' : '×'} ${pw(a, n)}`, a, r, [`As propriedades não mudam: ${d ? 'na divisão, subtraia' : 'na multiplicação, some'} os expoentes`, d ? `${fmt(m)} − (${fmt(n)}) = ${fmt(m)} + ${-n} = ${fmt(r)}` : `${fmt(m)} + (${fmt(n)}) = ${fmt(m)} − ${-n} = ${fmt(r)}`, `Resultado: ${b(pw(a, r))}`], 'potências com expoente negativo', v => v.r === -r ? 'Confira o sinal' : d && v.r === m + n ? 'Cuidado: menos com menos dá mais' : '');
  }

  // ================= NOTAÇÃO CIENTÍFICA =================
  // escreve D × 10^e por extenso, sem depender do ponto flutuante: extenso(45, 5) = "4.500.000"
  function extenso(D, e) {
    let s = String(D), f = '';
    if (e >= 0) s += '0'.repeat(e); else { s = s.padStart(1 - e, '0'); f = s.slice(e); s = s.slice(0, e); }
    return s.replace(/\B(?=(\d{3})+$)/g, '.') + (f ? ',' + f : '');
  }
  const cient = (m, e) => `<span class="nb">${fmt(m)} × ${pw(10, e)}</span>`;
  const itemCient = (enunciado, m, e, passos, falado, mais = {}) => ({
    enunciado, campos: [{ chave: 'm', depois: '× 10', falado: 'número da frente' }, { chave: 'e', rotulo: 'expoente' }], resposta: { m, e }, mostrar: cient(m, e), passos, falado, teclado: 'text', nota: 'O número da frente vai de 1 até menos de 10.',
    quase: v => v.m === m && v.e === -e ? 'Confira o sinal do expoente' : v.m > 0 && Math.abs(Math.log10(v.m) + v.e - Math.log10(m) - e) < 1e-9 ? 'O valor está certo, mas o número da frente precisa ficar entre 1 e 10' : v.m === m ? 'Conte de novo as casas do expoente' : ''
  });
  const casas = n => `${n} casa${n > 1 ? 's' : ''}`;
  const passoAjuste = (x, k) => { // x × 10^k -> notação científica
    const s = Math.floor(Math.log10(x) + 1e-9), m = limpa(x / 10 ** s);
    return { m, e: k + s, txt: s ? `${fmt(x)} não está entre 1 e 10. Ande a vírgula ${casas(Math.abs(s))} para a ${s > 0 ? 'esquerda' : 'direita'} e ${s > 0 ? 'some' : 'tire'} ${Math.abs(s)} ${s > 0 ? 'no' : 'do'} expoente: ${b(cient(m, k + s))}` : '' };
  };
  function cientifica(nivel, tipo = pick({ 1: ['ida', 'ida', 'volta'], 2: ['ida', 'volta', 'ajuste'], 3: ['vezes', 'dividir', 'soma', 'cabe', 'rede'] }[nivel])) {
    const mant = () => { const D = sorteia(() => pick([rnd(1, 9), rnd(11, 99), rnd(101, 999)]), D => D % 10); return [D, String(D).length - 1]; };
    if (tipo === 'ida' || tipo === 'volta') {
      const [D, c] = mant(), peq = nivel > 1 && Math.random() < .6, E = peq ? -rnd(1, tipo === 'volta' ? 6 - c : 8) : rnd(Math.max(3, c), tipo === 'volta' ? 8 : 11), m = limpa(D / 10 ** c), T = extenso(D, E - c), n = Math.abs(E);
      if (tipo === 'ida') return itemCient(`${T} =`, m, E, [`Coloque a vírgula depois do primeiro algarismo que não é zero: ${fmt(m)}`, `Conte quantas casas a vírgula andou: ${n}, para a ${peq ? 'direita' : 'esquerda'}`, `Número ${peq ? 'menor que 1: expoente negativo' : 'grande: expoente positivo'}. ${b(cient(m, E))}`], `${T} em notação científica`);
      const r = Number(`${D}e${E - c}`);
      return { enunciado: `${cient(m, E)} =`, resposta: { r }, mostrar: T, falado: `${fmt(m)} vezes 10 elevado a ${E}, por extenso`, teclado: 'decimal', passos: [`Expoente ${peq ? 'negativo: o número é pequeno, a vírgula anda para a esquerda' : 'positivo: o número é grande, a vírgula anda para a direita'}`, `Ande ${casas(n)}, completando com zeros: ${b(T)}`], nota: 'Escreva o número por extenso.', quase: v => v.r > 0 && Math.abs(Math.log10(v.r / r) % 1) < 1e-9 ? 'Conte de novo as casas da vírgula' : '' };
    }
    if (tipo === 'ajuste') {
      const [D, c] = mant(), s = pick([-2, -1, 1, 2]), k = sorteia(() => rnd(-8, 9), k => k && k + s), x = limpa(D / 10 ** c * 10 ** s), a = passoAjuste(x, k);
      return itemCient(`${cient(x, k)} =`, a.m, a.e, [a.txt, `Pense numa balança: o número da frente ficou ${s > 0 ? 'menor' : 'maior'}, então o expoente ${s > 0 ? 'aumenta' : 'diminui'}`], `${fmt(x)} vezes 10 elevado a ${k}, ajustado`);
    }
    if (tipo === 'soma') {
      const [x, y, p] = sorteia(() => [rnd(11, 79) / 10, rnd(11, 99) / 10, rnd(3, 9)], ([x, y]) => x * 10 % 10 && x + y / 10 < 10 && limpa(x + y / 10) * 100 % 10), m = limpa(x + y / 10);
      return itemCient(`${cient(x, p)} + ${cient(y, p - 1)} =`, m, p, [`Para somar, os expoentes precisam ser iguais. Passe o segundo para ${pw(10, p)}: ${cient(y, p - 1)} = ${cient(limpa(y / 10), p)}`, `Some os números da frente: ${fmt(x)} + ${fmt(limpa(y / 10))} = ${fmt(m)}`, `Repita a potência: ${b(cient(m, p))}`], 'soma em notação científica');
    }
    const mult = tipo === 'vezes' || tipo === 'rede';
    const [x, y] = sorteia(() => [pick([rnd(1, 9), rnd(11, 95) / 10]), rnd(2, 9)], ([x, y]) => { const r = mult ? x * y : x / y; return igual(r * 100, Math.round(r * 100)) && r !== 1 && x !== y; });
    const [p, q] = tipo === 'cabe' ? [rnd(10, 12), rnd(3, 6)] : tipo === 'rede' ? [rnd(6, 9), rnd(2, 4)] : sorteia(() => [rnd(-7, 9), rnd(-6, 8)], ([p, q]) => p && q && Math.abs(p) > 1 && Math.abs(q) > 1);
    const cru = limpa(mult ? x * y : x / y), k = mult ? p + q : p - q, a = passoAjuste(cru, k); if (a.e === 0) return cientifica(nivel, tipo);
    const op = mult ? '×' : '÷', sinalQ = q < 0 ? `(${fmt(q)})` : q;
    const enun = tipo === 'cabe' ? prob(`Um servidor tem ${cient(x, p)} bytes livres. Quantos arquivos de ${cient(y, q)} bytes cabem nele?`) : tipo === 'rede' ? prob(`Um link transmite ${cient(x, p)} bits por segundo. Quantos bits ele transmite em ${cient(y, q)} segundos?`) : `(${cient(x, p)}) ${op} (${cient(y, q)}) =`;
    return itemCient(enun, a.m, a.e, [...(tipo === 'cabe' ? ['“Quantos cabem” é uma divisão: espaço livre ÷ tamanho do arquivo'] : tipo === 'rede' ? ['Bits por segundo × segundos = bits'] : []), `Números da frente: ${fmt(x)} ${op} ${fmt(y)} = ${fmt(cru)}`, `Potências de 10: ${mult ? 'some' : 'subtraia'} os expoentes. ${fmt(p)} ${mult ? '+' : '−'} ${sinalQ} = ${fmt(k)}`, a.txt || `Junte: ${b(cient(a.m, a.e))}`], 'conta em notação científica');
  }

  // ================= RAÍZES =================
  function passosQuad(N, r) {
    if (r % 10 === 0) return [`Separe os zeros: ${fmt(N)} = ${r * r / 100} × 100`, `${rz(r * r / 100)} = ${r / 10} e ${rz(100)} = 10. Multiplique: ${b(r)}`];
    if (r <= 15) return [`Procure o número que, vezes ele mesmo, dá ${N}`, `${r} × ${r} = ${N}, então ${rz(N)} = ${b(r)}`];
    const D = Math.floor(r / 10) * 10, u = r % 10, us = [...new Set([u, 10 - u])].sort((x, y) => x - y), meio = (D + 5) ** 2;
    return [`Ache a dezena: ${pw(D, 2)} = ${fmt(D * D)} e ${pw(D + 10, 2)} = ${fmt((D + 10) ** 2)}. A raiz fica entre ${D} e ${D + 10}`,
      u === 5 ? `${fmt(N)} termina em 5, então a raiz termina em 5: ${b(r)}` : `${fmt(N)} termina em ${N % 10}. Só termina assim o quadrado de quem acaba em ${us.join(' ou ')}: ${us.map(x => D + x).join(' ou ')}`,
      ...(u === 5 ? [] : [`Compare com o meio: ${pw(D + 5, 2)} = ${fmt(meio)}. Como ${fmt(N)} é ${N < meio ? 'menor' : 'maior'}, a raiz é ${b(r)}`]), `Confira: ${r} × ${r} = ${fmt(N)} ✓`];
  }
  function raizes(nivel, tipo = pick({ 1: ['quad', 'quad', 'cubo'], 2: ['quad', 'indice', 'dec', 'frac', 'entre'], 3: ['quad', 'entre', 'dec', 'negcubo', 'soma', 'sala'] }[nivel])) {
    if (tipo === 'quad') {
      const r = nivel === 1 ? pick([rnd(2, 15), rnd(2, 15), 10 * rnd(2, 9)]) : nivel === 2 ? rnd(16, 35) : rnd(36, 99), N = r * r;
      return num(`${rz(N)} =`, r, passosQuad(N, r), `raiz quadrada de ${N}`, { quase: v => v.r === N / 2 ? 'Raiz quadrada não é metade' : '' });
    }
    if (tipo === 'cubo' || tipo === 'indice' || tipo === 'negcubo') {
      const [r, i] = tipo === 'cubo' ? [rnd(2, 5), 3] : tipo === 'negcubo' ? [rnd(2, 10), 3] : pick([[rnd(6, 10), 3], [rnd(2, 5), 4], [rnd(2, 3), 5], [2, 6]]), N = r ** i, ng = tipo === 'negcubo', f = fatores(N);
      const nome = `raiz ${NOMERAIZ[i]} de ${ng ? 'menos ' : ''}${N}`;
      return num(`${rz(ng ? -N : N, i)} =`, ng ? -r : r, [`O número pequeno é o índice: procure quem, multiplicado ${i} vezes, dá ${fmt(ng ? -N : N)}`,
        ...(ng ? ['Raiz de índice ímpar aceita número negativo, e o resultado é negativo'] : f.length > i ? [`Se não vier de cabeça, fatore: ${N} = ${f.join(' × ')}. Separe em ${i} grupos iguais`] : []),
        `${vezes(ng ? `(−${r})` : r, i)} = ${fmt(ng ? -N : N)}, então a raiz é ${b(fmt(ng ? -r : r))}`], nome, { quase: v => v.r === N / i ? `Raiz ${NOMERAIZ[i]} não é dividir por ${i}` : ng && v.r === r ? 'O número está certo, mas o sinal não' : '' });
    }
    if (tipo === 'dec') {
      const [k, c] = sorteia(() => nivel === 2 ? [rnd(2, 12), 1] : [rnd(2, 25), pick([1, 2])], ([k]) => k % 10), D = 10 ** c, N = limpa(k * k / D / D), r = limpa(k / D);
      return num(`${rz(N)} =`, r, [`Escreva como fração: ${fmt(N)} = ${fr(k * k, fmt(D * D))}`, `Tire a raiz em cima e embaixo: ${fr(rz(k * k), rz(D * D))} = ${fr(k, D)}`, `Em decimal: ${b(fmt(r))}`, `Confira: ${fmt(r)} × ${fmt(r)} = ${fmt(N)} ✓`], `raiz quadrada de ${fmt(N)}`, { quase: v => [10, 100, 1000].some(x => igual(v.r, r * x) || igual(v.r * x, r)) ? 'Os algarismos estão certos, mas a vírgula não' : '' });
    }
    if (tipo === 'frac') {
      const [p, q] = sorteia(() => [rnd(1, 12), rnd(2, 12)], ([p, q]) => p !== q && mdc(p, q) === 1);
      return fracao(`${rz(fr(p * p, q * q))} =`, p, q, ['A raiz de uma fração é a raiz de cima sobre a raiz de baixo', `${rz(p * p)} = ${p} e ${rz(q * q)} = ${q}`, `Resultado: ${b(fr(p, q))}`], `raiz quadrada de ${p * p} sobre ${q * q}`);
    }
    if (tipo === 'entre') {
      const a = nivel === 2 ? rnd(2, 12) : rnd(13, 31), N = rnd(a * a + 1, (a + 1) ** 2 - 1);
      return { enunciado: `${rz(N)} fica entre`, campos: [{ chave: 'a', falado: 'inteiro menor' }, { chave: 'c', rotulo: 'e', falado: 'inteiro maior' }], resposta: { a, c: a + 1 }, mostrar: `${a} e ${a + 1}`, falado: `raiz de ${N}, dois inteiros seguidos`, teclado: 'numeric', nota: 'Responda com dois números inteiros seguidos.', passos: [`${N} não é quadrado perfeito. Procure os quadrados vizinhos dele`, `${pw(a, 2)} = ${a * a} e ${pw(a + 1, 2)} = ${(a + 1) ** 2}`, `${a * a} &lt; ${N} &lt; ${(a + 1) ** 2}, então a raiz fica entre ${b(a)} e ${b(a + 1)}`, `Ela está mais perto de ${N - a * a < (a + 1) ** 2 - N ? a : a + 1}`] };
    }
    if (tipo === 'soma') {
      const [x, y, z] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29]]), men = Math.random() < .4, [A, B, r] = men ? [z, x, y] : [x, y, z], s = men ? '−' : '+';
      return num(`${rz(`${A * A} ${s} ${B * B}`)} =`, r, [`A raiz funciona como um parêntese: faça primeiro a conta de dentro. ${A * A} ${s} ${B * B} = ${r * r}`, `${rz(r * r)} = ${b(r)}`, `Pegadinha: ${rz(A * A)} ${s} ${rz(B * B)} = ${A} ${s} ${B} = ${men ? A - B : A + B}, que é outra conta`], `raiz de ${A * A} ${men ? 'menos' : 'mais'} ${B * B}`, { quase: v => v.r === (men ? A - B : A + B) ? 'Faça a conta de dentro antes de tirar a raiz' : '' });
    }
    const [r, t] = [rnd(12, 40), rnd(0, 1)], per = t === 1;
    return num(prob(`Um terreno quadrado tem ${fmt(r * r)} m² de área. ${per ? 'Quantos metros de cerca são necessários para dar uma volta completa nele?' : 'Quanto mede cada lado?'}`), per ? 4 * r : r, [`Área do quadrado = lado × lado. Então o lado é ${rz(r * r)}`, ...passosQuad(r * r, r).slice(-1), per ? `A volta tem 4 lados: 4 × ${r} = ${b(4 * r + ' m')}` : `Cada lado mede ${b(r + ' m')}`], 'do problema', { campos: [{ chave: 'r', depois: 'm' }], mostrar: `${per ? 4 * r : r} m`, quase: v => per && v.r === r ? 'Esse é o lado; a volta tem 4 lados' : '' });
  }

  // ================= SIMPLIFICAR RADICAIS =================
  const GRUPO = { 2: 'par', 3: 'trio' }, GRUPOS = { 2: 'pares', 3: 'trios' };
  function passosSimp(N, i = 2) {
    const f = fatores(N), fora = [], dentro = [], grupos = [];
    for (const p of new Set(f)) { const c = f.filter(x => x === p).length; for (let k = 0; k < Math.floor(c / i); k++) { fora.push(p); grupos.push(`(${vezes(p, i)})`); } for (let k = 0; k < c % i; k++) dentro.push(p); }
    const pr = v => v.reduce((x, y) => x * y, 1), mostra = v => v.length > 1 ? `${v.join(' × ')} = ${pr(v)}` : pr(v);
    return [`Fatore o ${N}:${tabela(N)}`, `Raiz ${NOMERAIZ[i]}: junte em ${GRUPOS[i]} iguais. ${[...grupos, ...dentro].join(' × ')}`, `De cada ${GRUPO[i]} sai <b>um</b> número. Fora: ${mostra(fora)}. O que sobrou fica dentro: ${mostra(dentro)}`];
  }
  function simplificar(nivel, tipo = pick({ 1: ['quad'], 2: ['quad'], 3: ['cubo', 'coef', 'entra', 'quad'] }[nivel])) {
    if (tipo === 'cubo') {
      const [a, r] = sorteia(() => [rnd(2, 5), rnd(2, 10)], ([a, r]) => r !== 8 && a ** 3 * r <= 1000), N = a ** 3 * r;
      return radical(`${rz(N, 3)} =`, a, r, [...passosSimp(N, 3), `Resultado: ${b(cr(a, r, 3))}`], `raiz cúbica de ${N}`, 3);
    }
    const [a, r] = sorteia(() => [rnd(2, { 1: 5, 2: 12, 3: 9 }[nivel]), pick(nivel === 1 ? [2, 3, 5, 6, 7] : LIVRES)], ([a, r]) => a * a * r <= 1000 && (nivel === 1 || a * a * r > 60)), N = a * a * r;
    if (tipo === 'entra') return num(`${cr(a, r)} = ${rz('?')}`, N, [`Para entrar na raiz quadrada, o número entra <b>ao quadrado</b>: ${pw(a, 2)} = ${a * a}`, `Multiplique com o de dentro: ${a * a} × ${r} = ${b(N)}`], `${a} raiz de ${r}, com tudo dentro da raiz`, { campos: [{ chave: 'r', rotulo: '? =' }], mostrar: rz(N), quase: v => v.r === a * r ? `O ${a} precisa entrar ao quadrado` : '' });
    const erro = v => v.a === a * a && v.r === r ? 'De cada par sai um número só' : v.a === r && v.r === a ? 'Você trocou o de fora com o de dentro' : '';
    if (tipo === 'coef') { const c = rnd(2, 5); return radical(`${cr(c, N)} =`, c * a, r, [...passosSimp(N), `${rz(N)} = ${cr(a, r)}. O ${c} que já estava fora multiplica: ${c} × ${a} = ${c * a}`, `Resultado: ${b(cr(c * a, r))}`], `${c} raiz de ${N}`, 0, v => v.a === c + a ? 'O de fora multiplica, não soma' : v.a === a && v.r === r ? `Faltou o ${c} que já estava fora` : ''); }
    return radical(`${rz(N)} =`, a, r, [...passosSimp(N), `Resultado: ${b(cr(a, r))}`], `raiz quadrada de ${N}`, 0, erro);
  }

  // ================= OPERAÇÕES COM RADICAIS =================
  function opradicais(nivel, tipo = pick({ 1: ['soma', 'soma', 'mult'], 2: ['somaS', 'somaS', 'div', 'mult2'], 3: ['tres', 'multS', 'conj', 'quadrado'] }[nivel])) {
    if (tipo === 'soma') {
      const r = pick([2, 3, 5, 6, 7]), d = Math.random() < .5, [x, y] = sorteia(() => [rnd(2, 12), rnd(1, 9)], ([x, y]) => !d || x - y > 1), t = d ? x - y : x + y;
      return radical(`${cr(x, r)} ${d ? '−' : '+'} ${cr(y, r)} =`, t, r, [`As raízes são iguais (${rz(r)}): trate como se fosse uma letra`, `Conte os de fora${y === 1 ? ` (${rz(r)} sozinha vale 1)` : ''}: ${x} ${d ? '−' : '+'} ${y} = ${t}. A raiz se repete: ${b(cr(t, r))}`], 'soma de radicais', 0, v => !d && v.a === t && v.r === 2 * r ? 'O número de dentro não se soma' : '');
    }
    if (tipo === 'mult' || tipo === 'div') {
      const [k, m, n] = sorteia(() => [pick(LIVRES.slice(0, 6)), rnd(1, 5), rnd(1, 5)], ([k, m, n]) => m !== n && k * m * m <= 200 && k * n * n <= 200), A = k * m * m, B = k * n * n;
      if (tipo === 'mult') { const r = k * m * n; return num(`${rz(A)} × ${rz(B)} =`, r, [`Mesmo índice: multiplique o de dentro. ${A} × ${B} = ${fmt(A * B)}`, `${rz(A * B)} = ${b(r)}`], `raiz de ${A} vezes raiz de ${B}`, { quase: v => v.r === A * B ? 'Falta tirar a raiz' : '' }); }
      const q = rnd(2, 9), P = q * q * k; return num(`${fr(rz(P), rz(k))} =`, q, [`Mesmo índice: junte em uma raiz só e divida o de dentro. ${P} ÷ ${k} = ${q * q}`, `${rz(q * q)} = ${b(q)}`], `raiz de ${P} dividida por raiz de ${k}`, { quase: v => v.r === q * q ? 'Falta tirar a raiz' : '' });
    }
    if (tipo === 'somaS' || tipo === 'tres') {
      const n = tipo === 'tres' ? 3 : 2, r = pick([2, 3, 5, 6, 7]);
      const [T, S] = sorteia(() => [Array.from({ length: n }, () => [n === 3 ? rnd(1, 3) : 1, rnd(1, 6)]), [1, ...Array.from({ length: n - 1 }, () => pick([1, -1]))]], ([T, S]) => new Set(T.map(t => t[1])).size === n && T.reduce((s, [c, a], i) => s + S[i] * c * a, 0) > 1), tot = T.reduce((s, [c, a], i) => s + S[i] * c * a, 0);
      const liga = f => T.map((t, i) => (i ? (S[i] > 0 ? ' + ' : ' − ') : '') + f(t)).join('');
      return radical(`${liga(([c, a]) => cr(c, a * a * r))} =`, tot, r, ['As raízes são diferentes, então ainda não dá para somar. Simplifique cada uma', ...T.filter(t => t[1] > 1).map(([c, a]) => `${rz(a * a * r)} = ${rz(`${a * a} × ${r}`)} = ${cr(a, r)}${c > 1 ? `. Vezes ${c}: ${cr(c * a, r)}` : ''}`), `Agora são iguais: ${liga(([c, a]) => cr(c * a, r))} = ${b(cr(tot, r))}`], 'soma de radicais', 0, v => v.r === T.reduce((s, [, a], i) => s + S[i] * a * a * r, 0) ? 'Não se soma o que está dentro das raízes' : '');
    }
    if (tipo === 'mult2') { const [x, y, r] = [rnd(2, 7), rnd(2, 7), pick([2, 3, 5, 7])], t = x * y * r; return num(`${cr(x, r)} × ${cr(y, r)} =`, t, [`Fora com fora: ${x} × ${y} = ${x * y}`, `Dentro com dentro: ${rz(r)} × ${rz(r)} = ${r}`, `Junte: ${x * y} × ${r} = ${b(t)}`], 'produto de radicais', { quase: v => v.r === x * y ? `Faltou ${r}, que vem de raiz vezes raiz` : v.r === x * y * r * r ? 'Raiz de um número vezes ela mesma dá o próprio número' : '' }); }
    if (tipo === 'multS') {
      const [x, y, c, d] = sorteia(() => [pick(LIVRES), pick(LIVRES), rnd(1, 4), rnd(1, 4)], ([x, y]) => x !== y && mdc(x, y) > 1 && x * y <= 200), g = mdc(x, y), r = x * y / g / g;
      return radical(`${cr(c, x)} × ${cr(d, y)} =`, c * d * g, r, [`Dentro com dentro: ${x} × ${y} = ${x * y}${c * d > 1 ? `. Fora com fora: ${c} × ${d} = ${c * d}` : ''}`, `Simplifique: ${rz(x * y)} = ${rz(`${g * g} × ${r}`)} = ${cr(g, r)}`, `Resultado: ${b(cr(c * d * g, r))}`], 'produto de radicais');
    }
    if (tipo === 'conj') {
      const [x, y] = sorteia(() => [rnd(3, 20), rnd(2, 15)], ([x, y]) => x > y && !Number.isInteger(Math.sqrt(x)) && !Number.isInteger(Math.sqrt(y))), X = rz(x), Y = rz(y);
      return num(`(${X} + ${Y}) × (${X} − ${Y}) =`, x - y, ['Soma vezes diferença: o quadrado do primeiro menos o quadrado do segundo', `${pw(`(${X})`, 2)} = ${x} e ${pw(`(${Y})`, 2)} = ${y}: a raiz e o quadrado se cancelam`, `${x} − ${y} = ${b(x - y)}`], 'soma vezes diferença de radicais');
    }
    const [k, m, n] = sorteia(() => [pick([2, 3, 5]), rnd(1, 4), rnd(1, 4)], ([, m, n]) => m < n), x = k * m * m, y = k * n * n, r = x + y + 2 * k * m * n;
    return num(`${pw(`(${rz(x)} + ${rz(y)})`, 2)} =`, r, ['Quadrado da soma: 1º ao quadrado + 2 × 1º × 2º + 2º ao quadrado', `Quadrados: ${x} e ${y}`, `O do meio: 2 × ${rz(x * y)} = 2 × ${k * m * n} = ${2 * k * m * n}`, `${x} + ${2 * k * m * n} + ${y} = ${b(r)}`], 'quadrado da soma de radicais', { quase: v => v.r === x + y ? 'Faltou o termo do meio: 2 × 1º × 2º' : '' });
  }

  // ================= EXPOENTE FRACIONÁRIO =================
  function expfrac(nivel, tipo = pick({ 1: ['um', 'um', 'conv'], 2: ['mn', 'mn', 'conv', 'dec'], 3: ['neg', 'neg', 'dec', 'junta', 'convS'] }[nivel])) {
    if (tipo === 'um') { const [r, n] = pick([[rnd(2, 15), 2], [rnd(2, 15), 2], [rnd(2, 10), 3], [rnd(2, 4), 4]]), N = r ** n; return num(`${pw(N, `1/${n}`)} =`, r, [`O de baixo da fração é o <b>índice</b> da raiz: ${pw(N, `1/${n}`)} = ${rz(N, n === 2 ? 0 : n)}`, `${vezes(r, n)} = ${fmt(N)}, então o resultado é ${b(r)}`], `${N} elevado a 1 sobre ${n}`, { quase: v => igual(v.r, N / n) ? `Expoente 1/${n} é raiz, e não dividir por ${n}` : '' }); }
    if (tipo === 'conv' || tipo === 'convS') {
      const p = pick([2, 3, 5, 7, 10]), S = tipo === 'convS', [m, n, g] = sorteia(() => [rnd(1, 5), rnd(2, 5), S ? rnd(2, 3) : 1], ([m, n]) => m !== n && mdc(m, n) === 1), dentro = m * g === 1 ? p : pw(p, m * g), i = n * g;
      return { ...fracao(`${rz(dentro, i === 2 ? 0 : i)} = ${pw(p, '?')}`, m, n, [`O expoente de dentro vai em cima (${m * g}${m * g === 1 ? ', porque ' + p + ' = ' + pw(p, 1) : ''})`, `O índice vai embaixo (${i}${i === 2 ? ': raiz quadrada, índice que não se escreve' : ''})`, S ? `${pw(p, `${m * g}/${i}`)}: simplifique por ${g}: ${b(pw(p, `${m}/${n}`))}` : `Resultado: ${b(pw(p, `${m}/${n}`))}`], 'raiz escrita como potência; fração do expoente', v => v.n === i && v.d === m * g ? 'Está invertido: o índice vai embaixo' : ''), mostrar: pw(p, `${m}/${n}`) };
    }
    if (tipo === 'mn' || tipo === 'neg') {
      const [r, m, n] = sorteia(() => [rnd(2, 10), rnd(tipo === 'neg' ? 1 : 2, 5), rnd(2, 5)], ([r, m, n]) => mdc(m, n) === 1 && r ** m <= 1000 && r ** n <= 1100), N = r ** n, R = r ** m, s = `${m}/${n}`, raiz = `${rz(N, n === 2 ? 0 : n)} = ${r}`;
      const p = [`O de baixo (${n}) é o índice da raiz. Faça a raiz primeiro, para o número diminuir: ${raiz}`, `O de cima (${m}) é o expoente: ${pw(r, m)} = ${R}`];
      if (tipo === 'mn') return num(`${pw(N, s)} =`, R, [...p.slice(0, 1), `O de cima (${m}) é o expoente: ${pw(r, m)} = ${b(fmt(R))}`], `${N} elevado a ${m} sobre ${n}`, { quase: v => v.r === r ? `Falta elevar a ${m}` : igual(v.r, N * m / n) ? 'O expoente fracionário não multiplica a base' : '' });
      return fracao(`${pw(N, `−${s}`)} =`, 1, R, [`Expoente negativo inverte: ${pw(N, `−${s}`)} = ${fr(1, pw(N, s))}`, ...p, `Resultado: ${b(fr(1, R))}`], `${N} elevado a menos ${m} sobre ${n}`);
    }
    if (tipo === 'dec') {
      const [e, m, n] = pick(nivel === 2 ? [[.5, 1, 2], [1.5, 3, 2], [.25, 1, 4]] : [[1.5, 3, 2], [2.5, 5, 2], [.75, 3, 4], [.4, 2, 5], [.6, 3, 5], [.2, 1, 5], [1.25, 5, 4]]), r = sorteia(() => rnd(2, 12), r => r ** n <= 1100 && r ** m <= 1100), N = r ** n, R = r ** m;
      return num(`${pw(N, e)} =`, R, [`Passe o expoente para fração: ${fmt(e)} = ${fr(m, n)}`, `Embaixo é o índice: ${rz(N, n === 2 ? 0 : n)} = ${r}`, m === 1 ? `Em cima é 1, então acabou: ${b(r)}` : `Em cima é o expoente: ${pw(r, m)} = ${b(fmt(R))}`], `${N} elevado a ${fmt(e)}`);
    }
    const p = pick([2, 3, 5, 7]), [i, j] = sorteia(() => [rnd(2, 5), rnd(2, 6)], ([i, j]) => i < j), [n, d] = simp(i + j, i * j), L = i * j / mdc(i, j);
    return { ...fracao(`${rz(p, i === 2 ? 0 : i)} × ${rz(p, j)} = ${pw(p, '?')}`, n, d, [`Índices diferentes: escreva como potência. ${pw(p, `1/${i}`)} × ${pw(p, `1/${j}`)}`, `Mesma base: some os expoentes. ${fr(1, i)} + ${fr(1, j)} = ${fr(L / i, L)} + ${fr(L / j, L)} = ${fr(L / i + L / j, L)}`, `Resultado: ${b(pw(p, `${n}/${d}`))}`], 'produto de raízes de índices diferentes; fração do expoente', v => v.n === 1 && v.d === i * j ? 'Na multiplicação, os expoentes se somam' : ''), mostrar: pw(p, `${n}/${d}`) };
  }

  // ================= RACIONALIZAÇÃO =================
  function racionalizar(nivel, tipo = pick({ 1: ['simples'], 2: ['frac', 'frac', 'coef'], 3: ['conj', 'conj', 'cubo', 'coef'] }[nivel])) {
    if (tipo === 'simples') {
      const [r, k] = [pick([2, 3, 5, 6, 7, 10, 11]), rnd(2, 9)], a = r * k;
      return radical(`${fr(a, rz(r))} =`, k, r, [`Multiplique em cima e embaixo por ${rz(r)}: ${fr(a, rz(r))} × ${fr(rz(r), rz(r))}`, `Embaixo a raiz some, porque ${rz(r)} × ${rz(r)} = ${r}: ${fr(cr(a, r), r)}`, `Divida o de fora: ${a} ÷ ${r} = ${k}. Resultado: ${b(cr(k, r))}`], `${a} sobre raiz de ${r}`, 0, v => v.a === a && v.r === r ? `Falta dividir por ${r}` : '');
    }
    if (tipo === 'frac' || tipo === 'coef') {
      const [a, c, r] = sorteia(() => [rnd(2, 20), tipo === 'coef' ? rnd(2, 5) : 1, pick(LIVRES.slice(0, 8))], ([a, c, r]) => { const g = mdc(a, c * r); return a / g > 1 && c * r / g > 1; }), D = c * r, g = mdc(a, D), p = a / g, q = D / g;
      return {
        enunciado: `${fr(a, cr(c, r))} =`, campos: [{ chave: 'a', rotulo: 'em cima, fora da raiz' }, { chave: 'r', rotulo: 'dentro' }, { chave: 'd', rotulo: 'embaixo' }], resposta: { a: p, r, d: q }, mostrar: fr(cr(p, r), q), falado: `${a} sobre ${c > 1 ? c + ' ' : ''}raiz de ${r}`, teclado: 'numeric', nota: NOTARZ,
        passos: [`Multiplique em cima e embaixo por ${rz(r)}${c > 1 ? `. O ${c} não atrapalha: só a raiz precisa sair` : ''}`, `Em cima: ${cr(a, r)}. Embaixo: ${c > 1 ? `${c} × ` : ''}${rz(r)} × ${rz(r)} = ${D}. Fica ${fr(cr(a, r), D)}`, g > 1 ? `Simplifique o ${a} com o ${D}, dividindo por ${g}: ${b(fr(cr(p, r), q))}` : `${a} e ${D} não simplificam: ${b(fr(cr(p, r), q))}`],
        quase: v => v.d && v.r === r && v.a * q === v.d * p ? 'O valor está certo, mas falta simplificar' : ''
      };
    }
    if (tipo === 'cubo') {
      const r = pick([2, 3, 5, 7]), k = rnd(2, 6), a = r * k;
      return radical(`${fr(a, rz(r, 3))} =`, k, r * r, [`Na raiz cúbica é preciso completar <b>três</b> fatores ${r}. Só há um: multiplique em cima e embaixo por ${rz(pw(r, 2), 3)}`, `Embaixo: ${rz(r, 3)} × ${rz(pw(r, 2), 3)} = ${rz(pw(r, 3), 3)} = ${r}`, `Em cima: ${cr(a, r * r, 3)}. Divida: ${a} ÷ ${r} = ${k}. Resultado: ${b(cr(k, r * r, 3))}`], `${a} sobre raiz cúbica de ${r}`, 3, v => v.a === k && v.r === r ? `Multiplicar por ${rz(r, 3)} não basta na raiz cúbica` : '');
    }
    const duas = Math.random() < .5, mais = Math.random() < .5;
    const [x, y] = sorteia(() => [pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]), duas ? pick([2, 3, 5, 6, 7, 10, 11]) : rnd(1, 3)], ([x, y]) => x - (duas ? y : y * y) > 1), dif = x - (duas ? y : y * y), k = rnd(2, 6), a = k * dif, X = rz(x), Y = duas ? rz(y) : y, s = mais ? '+' : '−', o = mais ? '−' : '+';
    return num(`${fr(a, `${X} ${s} ${Y}`)} = ? × (${X} ${o} ${Y})`, k, [`Com soma ou diferença embaixo, multiplique pelo <b>conjugado</b>, que é trocar o sinal do meio: ${X} ${o} ${Y}`, `Embaixo vira ${pw(`(${X})`, 2)} − ${duas ? pw(`(${Y})`, 2) : pw(y, 2)} = ${x} − ${duas ? y : y * y} = ${dif}`, `Em cima fica ${a} × (${X} ${o} ${Y}). Divida: ${a} ÷ ${dif} = ${b(k)}`, `Resultado: ${k} × (${X} ${o} ${Y})`], 'racionalização com conjugado', { campos: [{ chave: 'r', rotulo: '? =' }], quase: v => v.r === a ? `Falta dividir por ${dif}` : '' });
  }

  // ================= RECURSO: A VÍRGULA QUE ANDA =================
  function virgula(el) {
    let dg, pos, e, ini, msg, cls;
    const novo = () => {
      const D = sorteia(() => pick([rnd(2, 9), rnd(12, 98), rnd(102, 987)]), D => D % 10), peq = Math.random() < .5, z = rnd(peq ? 2 : 3, peq ? 4 : 5);
      dg = peq ? '0'.repeat(z) + D : D + '0'.repeat(z); pos = peq ? 1 : dg.length; ini = extenso(D, peq ? -(dg.length - 1) : z); e = 0;
      msg = `Leve a vírgula até sobrar <b>um</b> algarismo, diferente de zero, na frente dela.`; cls = ''; desenha();
    };
    const frente = () => Number(dg.slice(0, pos) || 0);
    function mover(d) {
      if (pos + d < 1 || pos + d > dg.length) return;
      pos += d; e -= d; const f = frente();
      if (f >= 1 && f < 10) { const i = [...dg].findIndex(x => x !== '0'), m = Number(dg.slice(i, i + 1) + '.' + dg.slice(i + 1)); msg = `Pronto: <b>${ini} = ${cient(m, e)}</b>. A vírgula andou ${casas(Math.abs(e))} para a ${e > 0 ? 'esquerda, e o expoente é positivo' : 'direita, e o expoente é negativo'}.`; cls = 'bom'; }
      else { msg = f >= 10 ? 'O número da frente ainda é 10 ou mais: continue para a <b>esquerda</b>.' : 'Na frente ainda está zero: continue para a <b>direita</b>.'; cls = ''; }
      desenha(d);
    }
    function desenha(foco) {
      const prim = [...dg].findIndex(x => x !== '0');
      el.innerHTML = `<h2>A vírgula que anda</h2><p>O número não muda: cada casa que a vírgula anda é compensada no expoente. Transforme <b>${ini}</b> em notação científica.</p>
        <div class="visor" aria-live="polite"><span class="dgs">${[...dg].map((x, i) => `<span class="${i < prim && i < pos - 1 ? 'ap' : ''}">${x}</span>${i === pos - 1 ? '<b class="vir">,</b>' : ''}`).join('')}</span><span class="p10">× ${pw(10, e)}</span></div>
        <div class="acts mov"><button type="button" data-d="-1"${pos <= 1 ? ' disabled' : ''}>← vírgula</button><button type="button" data-d="1"${pos >= dg.length ? ' disabled' : ''}>vírgula →</button><button type="button" class="outro">Outro número</button></div>
        <p class="msg3 ${cls}" role="status">${msg}</p>`;
      el.querySelectorAll('[data-d]').forEach(x => { x.onclick = () => mover(+x.dataset.d); if (foco === +x.dataset.d) x.focus({ preventScroll: true }); });
      el.querySelector('.outro').onclick = novo;
    }
    novo();
  }

  // ================= RECURSO: FORME OS PARES =================
  function pares(el) {
    let N, i, itens, sel, fora, msg, cls, fim;
    const novo = () => {
      i = Math.random() < .3 ? 3 : 2;
      const [a, r] = sorteia(() => i === 2 ? [rnd(2, 12), pick([2, 3, 5, 6, 7])] : [rnd(2, 4), pick([2, 3, 5])], ([a, r]) => a ** i * r <= 720);
      N = a ** i * r; itens = fatores(N).map(p => ({ p, on: true })); sel = []; fora = []; fim = false; cls = '';
      msg = `Toque em ${i === 2 ? 'dois' : 'três'} números iguais para formar um ${GRUPO[i]}.`; desenha();
    };
    const resta = () => itens.filter(x => x.on).map(x => x.p), pr = v => v.reduce((x, y) => x * y, 1);
    const temGrupo = () => resta().some((p, _, v) => v.filter(x => x === p).length >= i);
    function toca(k) {
      cls = '';
      if (sel.includes(k)) sel = sel.filter(x => x !== k);
      else if (sel.length && itens[sel[0]].p !== itens[k].p) { msg = `Os números precisam ser iguais: ${itens[sel[0]].p} e ${itens[k].p} não formam ${GRUPO[i]}.`; cls = 'mau'; sel = []; }
      else {
        sel.push(k);
        if (sel.length === i) { const p = itens[k].p; sel.forEach(x => itens[x].on = false); sel = []; fora.push(p); msg = `O ${GRUPO[i]} de ${p} saiu da raiz como <b>um só ${p}</b>.`; cls = 'bom'; }
        else msg = `Falta${i - sel.length > 1 ? 'm' : ''} ${i - sel.length} igua${i - sel.length > 1 ? 'is' : 'l'} a ${itens[k].p}.`;
      }
      desenha(k);
    }
    function acabou() {
      if (temGrupo()) { msg = `Ainda há ${GRUPO[i]} para formar. Olhe de novo os números de dentro.`; cls = 'mau'; }
      else { fim = true; sel = []; msg = `Isso! Fora: ${fora.join(' × ')}${fora.length > 1 ? ' = ' + pr(fora) : ''}. Dentro: ${resta().join(' × ')}${resta().length > 1 ? ' = ' + pr(resta()) : ''}. Então <b>${rz(N, i === 2 ? 0 : i)} = ${cr(pr(fora), pr(resta()), i === 2 ? 0 : i)}</b>.`; cls = 'bom'; }
      desenha();
    }
    function desenha(foco) {
      el.innerHTML = `<h2>Forme os ${GRUPOS[i]}</h2><p>Simplifique ${rz(N, i === 2 ? 0 : i)}. O ${N} já está fatorado; na raiz ${NOMERAIZ[i]}, cada ${GRUPO[i]} de iguais sai como um número só.</p>
        <div class="pares"><div><small>Fora</small><div class="cxp">${fora.length ? fora.map(p => `<span class="fp">${p}</span>`).join('') : '<i>vazio</i>'}</div></div>
        <div><small>Dentro da raiz</small><div class="cxp">${itens.map((x, k) => x.on ? `<button type="button" data-k="${k}" aria-pressed="${sel.includes(k)}"${fim ? ' disabled' : ''}>${x.p}</button>` : '').join('')}</div></div></div>
        <p class="msg3 ${cls}" role="status">${msg}</p>
        <div class="acts"><button type="button" class="go"${fim ? ' hidden' : ''}>Não há mais ${GRUPOS[i]}</button><button type="button" class="outro">Outro número</button></div>`;
      el.querySelectorAll('[data-k]').forEach(x => { x.onclick = () => toca(+x.dataset.k); if (+x.dataset.k === foco) x.focus({ preventScroll: true }); });
      el.querySelector('.go').onclick = acabou; el.querySelector('.outro').onclick = novo;
    }
    novo();
  }

  // ================= TEXTOS DO MODO APRENDER =================
  const TOPICOS = [
    {
      id: 'potencias', nome: 'Potências', gerar: n => potencias(n),
      texto: `<p><b>Potência</b> é uma multiplicação de números iguais. Em ${pw(2, 5)}, a <b>base</b> é 2 e o <b>expoente</b> é 5: 2 × 2 × 2 × 2 × 2 = 32.</p>
      <ul><li>Expoente 1: fica a própria base. ${pw(7, 1)} = 7.</li><li>Expoente 0: dá sempre 1, se a base não for zero. ${pw(7, 0)} = 1.</li><li>Base 10: o expoente é o número de zeros. ${pw(10, 4)} = 10.000.</li></ul>
      <p><b>Base negativa:</b> com expoente par, o resultado é positivo; com expoente ímpar, negativo. ${pw('(−2)', 4)} = 16 e ${pw('(−2)', 3)} = −8.</p>
      <div class="regra">O parêntese muda tudo: ${pw('(−3)', 2)} = <b>9</b>, mas −${pw(3, 2)} = <b>−9</b>. Sem parêntese, o expoente não pega o sinal.</div>`
    },
    {
      id: 'propriedades', nome: 'Propriedades', gerar: n => propriedades(n), dica: 'Descubra o número que fica no lugar do “?”.',
      texto: `<p>As propriedades evitam contas grandes. Elas nascem da própria definição: ${pw(2, 3)} × ${pw(2, 2)} é (2 × 2 × 2) × (2 × 2), ou seja, cinco vezes o 2.</p>
      <ul><li><b>Multiplicação, mesma base:</b> some os expoentes. ${pw(5, 3)} × ${pw(5, 4)} = ${pw(5, 7)}</li><li><b>Divisão, mesma base:</b> subtraia. ${pw(5, 9)} ÷ ${pw(5, 4)} = ${pw(5, 5)}</li><li><b>Potência de potência:</b> multiplique. ${pw(`(${pw(5, 3)})`, 2)} = ${pw(5, 6)}</li></ul>
      <p><b>Bases diferentes?</b> Tente escrever tudo na mesma base: ${pw(8, 2)} × ${pw(4, 3)} = ${pw(2, 6)} × ${pw(2, 6)} = ${pw(2, 12)}.</p>
      <div class="regra">Na <b>soma</b> não há regra de expoente. ${pw(2, 10)} + ${pw(2, 10)} são dois iguais: 2 × ${pw(2, 10)} = ${pw(2, 11)}, e não ${pw(2, 20)}.</div>`
    },
    {
      id: 'expnegativo', nome: 'Expoente negativo', gerar: n => expneg(n),
      texto: `<p>Expoente negativo significa <b>inverter a base</b>. Depois disso, o expoente fica positivo.</p>
      <ul><li>${pw(2, -3)} = ${fr(1, pw(2, 3))} = ${fr(1, 8)}</li><li>${pw(`(${fr(2, 3)})`, -2)} = ${pw(`(${fr(3, 2)})`, 2)} = ${fr(9, 4)}</li><li>${pw(10, -3)} = ${fr(1, '1.000')} = 0,001</li></ul>
      <p><b>Por que é assim?</b> Desça a escada: ${pw(2, 2)} = 4, ${pw(2, 1)} = 2, ${pw(2, 0)} = 1. A cada degrau, divide por 2. Continuando: ${pw(2, -1)} = ${fr(1, 2)} e ${pw(2, -2)} = ${fr(1, 4)}.</p>
      <div class="regra">O expoente negativo <b>não</b> deixa o resultado negativo: ${pw(2, -3)} é ${fr(1, 8)}, e não −8.</div>`
    },
    {
      id: 'cientifica', nome: 'Notação científica', gerar: n => cientifica(n), n: 8, extra: virgula,
      texto: `<p>Serve para escrever números muito grandes ou muito pequenos. O formato é sempre <b>um número de 1 até menos de 10</b>, vezes uma potência de 10.</p>
      <ul><li>4.500.000 = ${cient(4.5, 6)}: a vírgula andou 6 casas para a esquerda.</li><li>0,00032 = ${cient(3.2, -4)}: a vírgula andou 4 casas para a direita.</li></ul>
      <p><b>Para multiplicar,</b> junte os números da frente e some os expoentes: (${cient(3, 5)}) × (${cient(2, 4)}) = ${cient(6, 9)}. <b>Para somar,</b> deixe antes os expoentes iguais.</p>
      <div class="regra">Se a conta der ${cient(12, 9)}, ainda não acabou: 12 passou de 10. O certo é ${cient(1.2, 10)}.</div>`
    },
    {
      id: 'raizes', nome: 'Raízes', gerar: n => raizes(n),
      texto: `<p>A raiz desfaz a potência. ${rz(49)} = 7 porque ${pw(7, 2)} = 49. E ${rz(8, 3)} = 2 porque ${pw(2, 3)} = 8. O número pequeno é o <b>índice</b>; na raiz quadrada ele é 2 e não se escreve.</p>
      <p><b>Raiz de cabeça:</b> ${rz('1.764')}.</p>
      <ol><li>${pw(40, 2)} = 1.600 e ${pw(50, 2)} = 2.500: está entre 40 e 50.</li><li>Termina em 4, então a raiz acaba em 2 ou 8: 42 ou 48.</li><li>${pw(45, 2)} = 2.025, que é maior que 1.764. Logo, é <b>42</b>.</li></ol>
      <p><b>Se não for exata,</b> ache os quadrados vizinhos: ${rz(50)} está entre ${rz(49)} e ${rz(64)}, ou seja, entre 7 e 8.</p>
      <div class="regra">${rz('9 + 16')} = ${rz(25)} = <b>5</b>. Não dá para separar em 3 + 4 = 7: a conta de dentro vem primeiro.</div>`
    },
    {
      id: 'simplificar', nome: 'Simplificar radicais', gerar: n => simplificar(n), n: 8, dica: 'Deixe dentro da raiz o menor número possível.', extra: pares,
      texto: `<p>Quando a raiz não é exata, dá para tirar uma parte dela. Veja ${rz(72)}:</p>
      <ol><li><b>Fatore:</b> 72 = 2 × 2 × 2 × 3 × 3.</li><li><b>Junte em pares:</b> (2 × 2) × (3 × 3) × 2.</li><li><b>De cada par sai um:</b> 2 × 3 = 6. O 2 sem par fica dentro.</li></ol>
      <p>Resultado: ${rz(72)} = <b>${cr(6, 2)}</b>. Na raiz cúbica, em vez de pares, forme <b>trios</b>.</p>
      <p><b>O caminho de volta:</b> para entrar na raiz, o número entra ao quadrado. ${cr(3, 5)} = ${rz('9 × 5')} = ${rz(45)}.</p>
      <div class="regra">Do par (3 × 3) sai <b>um</b> 3, e não 9. Quem sai já saiu com a raiz calculada: ${rz(9)} = 3.</div>`
    },
    {
      id: 'opradicais', nome: 'Contas com radicais', gerar: n => opradicais(n), n: 8,
      texto: `<p><b>Somar e subtrair:</b> só com raízes iguais. ${cr(3, 2)} + ${cr(5, 2)} = ${cr(8, 2)}, como 3 laranjas + 5 laranjas.</p>
      <p>Se forem diferentes, <b>simplifique antes</b>: ${rz(12)} + ${rz(27)} = ${cr(2, 3)} + ${cr(3, 3)} = <b>${cr(5, 3)}</b>.</p>
      <p><b>Multiplicar e dividir:</b> com o mesmo índice, faça direto a conta de dentro. ${rz(2)} × ${rz(18)} = ${rz(36)} = 6.</p>
      <ul><li>Raiz vezes ela mesma: ${rz(5)} × ${rz(5)} = 5.</li><li>Soma vezes diferença: (${rz(7)} + ${rz(3)}) × (${rz(7)} − ${rz(3)}) = 7 − 3 = 4.</li></ul>
      <div class="regra">${rz(9)} + ${rz(16)} = 3 + 4 = <b>7</b>, mas ${rz(25)} = 5. Nunca some o que está dentro das raízes.</div>`
    },
    {
      id: 'expfracionario', nome: 'Expoente fracionário', gerar: n => expfrac(n), n: 8,
      texto: `<p>É outro jeito de escrever raiz. <b>Em cima</b> fica o expoente; <b>embaixo</b>, o índice.</p>
      <ul><li>${pw(25, '1/2')} = ${rz(25)} = 5</li><li>${pw(8, '2/3')} = ${pw(`(${rz(8, 3)})`, 2)} = ${pw(2, 2)} = 4</li><li>${pw(16, '0,5')}: como 0,5 = ${fr(1, 2)}, é ${rz(16)} = 4</li></ul>
      <p>Faça a <b>raiz primeiro</b>: o número diminui e a conta fica fácil. As propriedades das potências continuam valendo: ${pw(5, '1/2')} × ${pw(5, '1/3')} = ${pw(5, '5/6')}.</p>
      <div class="regra">Para lembrar: pense numa árvore. A <b>raiz</b> fica embaixo, e o índice da raiz também.</div>`
    },
    {
      id: 'racionalizar', nome: 'Racionalização', gerar: n => racionalizar(n), n: 6,
      texto: `<p>Racionalizar é <b>tirar a raiz do denominador</b>, sem mudar o valor. O truque é multiplicar em cima e embaixo pelo mesmo número.</p>
      <p><b>Raiz sozinha embaixo:</b> multiplique por ela mesma.</p>
      <p>${fr(6, rz(3))} = ${fr(`6 × ${rz(3)}`, `${rz(3)} × ${rz(3)}`)} = ${fr(cr(6, 3), 3)} = <b>${cr(2, 3)}</b></p>
      <p><b>Soma ou diferença embaixo:</b> multiplique pelo <b>conjugado</b>, que é a mesma expressão com o sinal do meio trocado.</p>
      <p>${fr(6, `${rz(7)} − 2`)} = ${fr(`6 × (${rz(7)} + 2)`, '7 − 4')} = <b>2 × (${rz(7)} + 2)</b></p>
      <div class="regra">Nas provas de múltipla escolha, se o seu resultado tem raiz embaixo e não aparece nas alternativas, provavelmente falta racionalizar.</div>`
    }
  ];

  return { TOPICOS, virgula, pares, extenso };
})();
if (typeof module !== 'undefined') module.exports = Mod4;
