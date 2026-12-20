/* Módulo 1 — Operações básicas
   Geradores de exercícios + textos do modo Aprender (escritos para este app). */
'use strict';
const Mod1 = (() => {
  const { rnd, pick, fmt, fixo, embaralhar } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;

  // separa um número natural nas suas ordens: 4027 -> [4000, 0, 20, 7]
  const ordens = n => { const s = String(n); return [...s].map((c, i) => +c * 10 ** (s.length - 1 - i)); };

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

  // ================= ADIÇÃO E SUBTRAÇÃO =================
  function adicao(nivel, op = pick(['+', '−'])) {
    const d = nivel + 1; // 2, 3 ou 4 algarismos
    let a = rnd(10 ** (d - 1), 10 ** d - 1), c = rnd(10 ** (d - 1), 10 ** d - 1);
    if (op === '−') { if (a === c) a++; if (a < c) [a, c] = [c, a]; }
    const r = op === '+' ? a + c : a - c, p = [];
    if (op === '+') {
      const oa = ordens(a), oc = ordens(c), soma = [];
      p.push(`Separe cada número por ordens: ${fmt(a)} = ${oa.filter(x => x).map(fmt).join(' + ')} e ${fmt(c)} = ${oc.filter(x => x).map(fmt).join(' + ')}`);
      oa.forEach((x, i) => { const y = oc[i]; if (x + y) { p.push(`${fmt(x)} + ${fmt(y)} = ${fmt(x + y)}`); soma.push(x + y); } });
      p.push(`Junte os resultados: ${soma.map(fmt).join(' + ')} = ${b(fmt(r))}`);
    } else {
      const partes = ordens(c).filter(x => x); let cur = a;
      p.push(`Tire o ${fmt(c)} aos poucos, uma ordem de cada vez: ${partes.map(fmt).join(', ')}`);
      partes.forEach(x => { p.push(`${fmt(cur)} − ${fmt(x)} = ${fmt(cur - x)}`); cur -= x; });
      p.push(`Resultado: ${b(fmt(r))}. Prova real: ${fmt(r)} + ${fmt(c)} = ${fmt(a)} ✓`);
    }
    return { enunciado: `${fmt(a)} ${op} ${fmt(c)} =`, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${a} ${op === '+' ? 'mais' : 'menos'} ${c}`, teclado: 'numeric' };
  }

  // ================= MULTIPLICAÇÃO =================
  function multiplicacao(nivel) {
    let a, c;
    if (nivel === 1) { a = rnd(12, 99); c = rnd(3, 9); }
    else if (nivel === 2) { a = rnd(102, 999); c = rnd(3, 9); }
    else { a = rnd(13, 99); c = rnd(12, 99); if (c % 10 === 0) c++; }
    const r = a * c, p = [];
    if (c < 10) {
      const partes = ordens(a).filter(x => x);
      p.push(`Quebre o ${a} em ${partes.join(' + ')} e multiplique cada parte por ${c}`);
      partes.forEach(x => p.push(`${fmt(x)} × ${c} = ${fmt(x * c)}`));
      p.push(`Some: ${partes.map(x => fmt(x * c)).join(' + ')} = ${b(fmt(r))}`);
    } else {
      const dz = c - c % 10, un = c % 10;
      p.push(`Quebre o ${c} em ${dz} + ${un}`);
      p.push(`${a} × ${dz} = ${fmt(a * dz)} <span class="por">(faça ${a} × ${dz / 10} = ${fmt(a * dz / 10)} e coloque um zero)</span>`);
      p.push(`${a} × ${un} = ${fmt(a * un)}`);
      p.push(`Some: ${fmt(a * dz)} + ${fmt(a * un)} = ${b(fmt(r))}`);
    }
    return { enunciado: `${fmt(a)} × ${c} =`, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${a} vezes ${c}`, teclado: 'numeric' };
  }

  // ================= DIVISÃO COM RESTO =================
  function divisao(nivel) {
    let d, q;
    if (nivel === 1) { d = rnd(2, 9); q = rnd(3, 12); }
    else if (nivel === 2) { d = rnd(3, 9); q = rnd(12, 99); }
    else { d = rnd(11, 25); q = rnd(12, 60); }
    const r = rnd(0, d - 1), D = d * q + r;
    const p = [
      `Procure o maior múltiplo de ${d} que não passa de ${fmt(D)}: ${d} × ${q} = ${fmt(d * q)}`,
      `Confira que o próximo já passa: ${d} × ${q + 1} = ${fmt(d * (q + 1))} > ${fmt(D)}. Então o quociente é ${b(q)}`,
      `Resto = o que sobrou: ${fmt(D)} − ${fmt(d * q)} = ${b(r)}${r === 0 ? ' (divisão exata)' : ''}`,
      `O resto é menor que o divisor (${r} < ${d}) ✓. Prova: ${d} × ${q} + ${r} = ${fmt(D)} ✓`
    ];
    return {
      enunciado: `${fmt(D)} ÷ ${d}`, campos: [{ chave: 'q', rotulo: 'quociente', falado: 'quociente' }, { chave: 'r', rotulo: 'resto', falado: 'resto' }],
      resposta: { q, r }, mostrar: `q = ${q}, r = ${r}`, passos: p, falado: `${D} dividido por ${d}`, teclado: 'numeric'
    };
  }

  // ================= NÚMEROS DECIMAIS =================
  // trabalhamos com inteiros "escalados" para não ter erro de arredondamento
  function decimais(nivel, op = pick(['+', '−', '×', '÷'])) {
    const p = []; let a, c, r, enun;
    const casas = nivel === 1 ? [1, 1] : nivel === 2 ? [pick([1, 2]), pick([1, 2])] : [2, pick([1, 2])];
    if (op === '+' || op === '−') {
      const [k1, k2] = casas;
      let A = rnd(11, nivel === 3 ? 9999 : 999), C = rnd(11, nivel === 3 ? 9999 : 999);
      if (A % 10 === 0) A++; if (C % 10 === 0) C++;
      a = A / 10 ** k1; c = C / 10 ** k2;
      if (op === '−' && a < c) [a, c] = [c, a];
      const K = Math.max(k1, k2), IA = Math.round(a * 10 ** K), IC = Math.round(c * 10 ** K);
      const IR = op === '+' ? IA + IC : IA - IC; r = IR / 10 ** K;
      p.push(`Vírgula embaixo de vírgula: complete com zeros para os dois terem ${K} casa${K > 1 ? 's' : ''} → ${fixo(a, K)} e ${fixo(c, K)}`);
      p.push(`Faça a conta sem vírgula: ${fmt(IA)} ${op} ${fmt(IC)} = ${fmt(IR)}`);
      p.push(`Volte a vírgula ${K} casa${K > 1 ? 's' : ''} da direita para a esquerda: ${b(fmt(r))}`);
      enun = `${fmt(a)} ${op} ${fmt(c)} =`;
    } else if (op === '×') {
      const k1 = casas[0], k2 = nivel === 1 ? 0 : 1;
      let A = rnd(11, nivel === 1 ? 99 : 199); if (A % 10 === 0) A++;
      const C = k2 ? rnd(2, 9) : rnd(2, 9);
      a = A / 10 ** k1; c = C / 10 ** k2;
      const K = k1 + k2; r = (A * C) / 10 ** K;
      p.push(`Ignore as vírgulas e multiplique: ${A} × ${C} = ${fmt(A * C)}`);
      p.push(`Conte as casas decimais: ${fmt(a)} tem ${k1} e ${fmt(c)} tem ${k2} → total ${K}`);
      p.push(`Coloque a vírgula ${K} casa${K > 1 ? 's' : ''} da direita para a esquerda: ${b(fmt(r))}${String(A * C).endsWith('0') ? ' (zero no fim, depois da vírgula, pode sair)' : ''}`);
      enun = `${fmt(a)} × ${fmt(c)} =`;
    } else {
      // quociente "bonito" escolhido antes; o dividendo é calculado
      const kq = nivel === 3 ? 1 : pick([0, 1]), kd = nivel === 1 ? 0 : 1;
      const Q = kq ? rnd(11, 99) : rnd(2, 30), Dv = kd ? rnd(2, 9) + (nivel === 3 ? 10 * rnd(1, 2) : 0) : rnd(2, 9);
      const q = Q / 10 ** kq; c = Dv / 10 ** kd;
      const ID = Q * Dv; a = ID / 10 ** (kq + kd); r = q;
      if (kd) {
        p.push(`O divisor tem vírgula. Multiplique os dois por ${10 ** kd} (a divisão não muda): ${fmt(a)} ÷ ${fmt(c)} = ${fmt(a * 10)} ÷ ${fmt(Dv)}`);
      } else p.push(`O divisor já é inteiro, pode dividir direto`);
      const aa = kd ? a * 10 : a;
      if (kq) p.push(`Divida normalmente; quando passar pela vírgula do dividendo, ponha a vírgula no resultado: ${fmt(aa)} ÷ ${fmt(Dv)} = ${b(fmt(r))}`);
      else p.push(`Divida: ${fmt(aa)} ÷ ${fmt(Dv)} = ${b(fmt(r))}`);
      p.push(`Prova: ${fmt(r)} × ${fmt(c)} = ${fmt(a)} ✓`);
      enun = `${fmt(a)} ÷ ${fmt(c)} =`;
    }
    const nomes = { '+': 'mais', '−': 'menos', '×': 'vezes', '÷': 'dividido por' };
    return { enunciado: enun, resposta: { r }, mostrar: fmt(r), passos: p, falado: enun.replace(' =', '').replace(/[+−×÷]/, s => nomes[s]) };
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
      <p>Um jeito seguro de fazer de cabeça é trabalhar <b>ordem por ordem</b> (milhares, centenas, dezenas, unidades):</p>
      <ol><li>Separe os números em partes: 347 = 300 + 40 + 7.</li>
      <li>Na soma, junte centena com centena, dezena com dezena, unidade com unidade.</li>
      <li>Na subtração, tire o segundo número aos poucos: primeiro as centenas, depois as dezenas, depois as unidades.</li></ol>
      <div class="regra"><b>Prova real:</b> diferença + subtraendo tem que dar o minuendo. Use para conferir na prova.</div>`
    },
    {
      id: 'multiplicacao', nome: 'Multiplicação', gerar: n => multiplicacao(n),
      texto: `<p>Os números multiplicados são os <b>fatores</b> e o resultado é o <b>produto</b>.</p>
      <p>O segredo para contas grandes é <b>quebrar um dos fatores</b> e multiplicar por partes (propriedade distributiva):</p>
      <ol><li>Quebre: 23 × 14 = 23 × (10 + 4).</li><li>Multiplique cada parte: 23 × 10 = 230 e 23 × 4 = 92.</li><li>Some: 230 + 92 = 322.</li></ol>
      <div class="regra">Multiplicar por 10, 100, 1000 é só acrescentar 1, 2 ou 3 zeros. Por 20 = por 2 e depois por 10.</div>`
    },
    {
      id: 'divisao', nome: 'Divisão com resto', gerar: n => divisao(n),
      texto: `<p>Numa divisão temos: <b>dividendo</b> (D), <b>divisor</b> (d), <b>quociente</b> (q) e <b>resto</b> (r). Eles sempre se ligam assim:</p>
      <div class="regra" style="font-size:22px;font-family:Fredoka,sans-serif">D = d × q + r</div>
      <ol><li>Procure o maior múltiplo do divisor que cabe no dividendo. O número que você multiplicou é o quociente.</li>
      <li>O que sobra é o resto.</li><li>O resto é sempre <b>menor que o divisor</b>. Se sobrou mais, cabia mais uma vez.</li></ol>
      <p>Quando o resto é zero, a divisão é <b>exata</b>. Em problemas, se a pergunta é “quantos sobram?”, a resposta é o resto; se é “quantos grupos completos?”, é o quociente.</p>`
    },
    {
      id: 'decimais', nome: 'Números decimais', gerar: n => decimais(n),
      texto: `<p>Números decimais têm vírgula: 3,75 = 3 inteiros e 75 centésimos. Cada operação tem sua regra de onde fica a vírgula:</p>
      <ul><li><b>Somar e subtrair:</b> vírgula embaixo de vírgula. Complete com zeros para igualar as casas (2,5 vira 2,50).</li>
      <li><b>Multiplicar:</b> faça a conta sem vírgula e, no fim, o resultado tem tantas casas decimais quanto os dois fatores juntos.</li>
      <li><b>Dividir:</b> multiplique dividendo e divisor por 10, 100… até o divisor ficar sem vírgula. A divisão não muda.</li></ul>
      <div class="regra">Exemplo: 1,2 × 0,3 → 12 × 3 = 36 → 1 casa + 1 casa = 2 casas → 0,36.</div>`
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
