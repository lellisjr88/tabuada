/* Módulo 2 — Divisibilidade e frações
   Geradores de exercícios + textos do modo Aprender (escritos para este app). */
'use strict';
const Mod2 = (() => {
  const { rnd, pick, fmt } = typeof M !== 'undefined' ? M : require('./motor.js');
  const b = x => `<b>${x}</b>`;

  // ================= AJUDANTES =================
  const mdc2 = (a, c) => { while (c) [a, c] = [c, a % c]; return a; };
  const mdc = (...v) => v.reduce(mdc2);
  const mmc = (...v) => v.reduce((a, c) => a / mdc2(a, c) * c);
  const ehPrimo = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const menorFator = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n; };
  const fatores = n => { const f = []; while (n > 1) { const p = menorFator(n); f.push(p); n /= p; } return f; };
  // 360 -> [[2,3],[3,2],[5,1]]
  const potencias = n => { const m = new Map(); fatores(n).forEach(p => m.set(p, (m.get(p) || 0) + 1)); return [...m]; };
  const pot = ([p, e]) => e === 1 ? `${p}` : `${p}<sup>${e}</sup>`;
  const produto = n => potencias(n).map(pot).join(' × ');
  const divisoresDe = n => Array.from({ length: n }, (_, i) => i + 1).filter(i => n % i === 0);
  const lista = v => v.length < 2 ? String(v[0]) : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
  // sorteia até a condição valer
  const sorteia = (faz, vale) => { for (let i = 0; i < 20000; i++) { const x = faz(); if (vale(x)) return x; } throw new Error('sorteio sem solução'); };

  // fração em pé
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  const misto = (i, n, d) => `${i}${fr(n, d)}`;
  const simp = (n, d) => { const g = mdc(n, d); return [n / g, d / g]; };
  function passoSimplifica(n, d) {
    const g = mdc(n, d);
    return g === 1 ? `Não dá para simplificar: ${n} e ${d} não têm divisor comum além do 1. Resultado: ${b(fr(n, d))}`
      : `Simplifique: divida em cima e embaixo por ${g}: ${fr(n, d)} = ${b(fr(n / g, d / g))}`;
  }
  const NOTA = 'Responda com a fração simplificada (irredutível).';
  const CAMPOS_FR = [{ chave: 'n', rotulo: 'numerador' }, { chave: 'd', rotulo: 'denominador' }];
  // item cuja resposta é uma fração irredutível
  const itemFracao = (enunciado, n, d, passos, falado) => ({
    enunciado, campos: CAMPOS_FR, resposta: { n, d }, mostrar: fr(n, d), passos, falado, teclado: 'numeric', nota: NOTA,
    quase: v => v.d && v.n * d === v.d * n ? 'O valor está certo, mas falta simplificar' : ''
  });

  // tabela da fatoração (simultânea): cada linha é { ns:[...], p, comum }
  const tabela = linhas => `<table class="fat"><tbody>${linhas.map(l =>
    `<tr${l.comum ? ' class="comum"' : ''}><td>${l.ns.join(', ')}</td><td>${l.p || ''}</td></tr>`).join('')}</tbody></table>`;
  function simultanea(ns, soComuns = false) {
    const linhas = []; let cur = ns.slice();
    for (;;) {
      const p = soComuns ? menorComum(cur) : Math.min(...cur.filter(n => n > 1).map(menorFator));
      if (!p || !isFinite(p)) break;
      linhas.push({ ns: cur, p, comum: ns.length > 1 && cur.every(n => n % p === 0) });
      cur = cur.map(n => n % p === 0 ? n / p : n);
    }
    linhas.push({ ns: cur });
    return linhas;
  }
  const menorComum = v => { const g = mdc(...v); return g > 1 ? menorFator(g) : 0; };

  const SIM_NAO = [{ v: 1, t: 'Sim' }, { v: 0, t: 'Não' }];

  // ================= CRITÉRIOS DE DIVISIBILIDADE =================
  const digs = n => [...String(n)].map(Number);
  function criterio(N, d) {
    const s = String(N), u = N % 10, ok = N % d === 0, S = digs(N).reduce((x, y) => x + y, 0);
    const fim = `${ok ? 'Sim' : 'Não'}: ${fmt(N)} ${ok ? '' : 'não '}é divisível por ${d}`;
    const soma = `${digs(N).join(' + ')} = ${S}`;
    const p = {
      2: () => [`Por 2: o número precisa terminar em algarismo par (0, 2, 4, 6 ou 8)`, `${fmt(N)} termina em ${u}, que é ${u % 2 ? 'ímpar' : 'par'}`],
      5: () => [`Por 5: o número precisa terminar em 0 ou 5`, `${fmt(N)} termina em ${u}`],
      10: () => [`Por 10: o número precisa terminar em 0`, `${fmt(N)} termina em ${u}`],
      3: () => [`Por 3: a soma dos algarismos precisa ser múltiplo de 3`, `${soma}, que ${S % 3 ? 'não é' : 'é'} múltiplo de 3`],
      9: () => [`Por 9: a soma dos algarismos precisa ser múltiplo de 9`, `${soma}, que ${S % 9 ? 'não é' : 'é'} múltiplo de 9`],
      4: () => [`Por 4: basta olhar os dois últimos algarismos`, `${s.slice(-2)} ÷ 4 dá ${Math.floor(N % 100 / 4)} e resto ${N % 4}`],
      8: () => [`Por 8: basta olhar os três últimos algarismos`, `${s.slice(-3)} ÷ 8 dá ${Math.floor(N % 1000 / 8)} e resto ${N % 8}`],
      6: () => [`Por 6: precisa ser divisível por 2 <b>e</b> por 3 ao mesmo tempo`, `Por 2: termina em ${u} → ${u % 2 ? 'não' : 'sim'}`, `Por 3: ${soma} → ${S % 3 ? 'não' : 'sim'}`]
    }[d]();
    return [...p, b(fim)];
  }
  function algarismoQueFalta(nivel) {
    const d = pick(nivel === 2 ? [3, 9, 4] : [9, 4, 6, 8]), tam = nivel === 2 ? 3 : 4;
    const porSoma = d === 3 || d === 9;
    const ds = Array.from({ length: tam }, (_, i) => rnd(i ? 0 : 1, 9)), pos = porSoma ? rnd(1, tam - 1) : tam - 1;
    const com = x => Number(ds.map((v, i) => i === pos ? x : v).join(''));
    let r = 0; while (com(r) % d) r++;
    const desenho = ds.map((v, i) => i === pos ? '▢' : v).join('');
    let p;
    if (porSoma) {
      const con = ds.filter((_, i) => i !== pos), S = con.reduce((x, y) => x + y, 0);
      p = [`Por ${d}: a soma dos algarismos precisa ser múltiplo de ${d}`, `Some os que você já tem: ${con.join(' + ')} = ${S}`,
        r ? `O próximo múltiplo de ${d} é ${S + r}. Falta ${S + r} − ${S} = ${b(r)}` : `${S} já é múltiplo de ${d}, então o menor algarismo é ${b(0)}`];
    } else if (d === 6) {
      const S = ds.slice(0, -1).reduce((x, y) => x + y, 0), pares = [0, 2, 4, 6, 8].filter(x => x <= r);
      p = [`Por 6: precisa ser divisível por 2 e por 3. Para ser por 2, o último algarismo tem que ser par: 0, 2, 4, 6 ou 8`,
        `Para ser por 3, olhe a soma. Os que você já tem somam ${S}`,
        `Teste os pares em ordem: ${pares.map(x => `${S} + ${x} = ${S + x} ${x === r ? '✓' : '✗'}`).join('; ')}`, `Menor algarismo: ${b(r)}`];
    } else {
      const k = d === 4 ? 2 : 3, fim = ds.slice(-k, -1).join('');
      p = [`Por ${d}: olhe só os ${k === 2 ? 'dois' : 'três'} últimos algarismos, ${fim}▢`,
        `Teste em ordem até achar um múltiplo de ${d}: ${Array.from({ length: r + 1 }, (_, x) => `${fim}${x} ${x === r ? '✓' : '✗'}`).join('; ')}`,
        `${Number(fim + r)} = ${d} × ${Number(fim + r) / d}. Menor algarismo: ${b(r)}`];
    }
    p.push(`Confira: ${fmt(com(r))} ÷ ${d} = ${fmt(com(r) / d)} ✓`);
    return {
      enunciado: `<span class="prob">Qual é o menor algarismo (de 0 a 9) que, no lugar de ▢, torna <b>${desenho}</b> divisível por ${d}?</span>`,
      resposta: { r }, mostrar: String(r), passos: p, falado: `menor algarismo que torna ${desenho.replace('▢', ' lacuna ')} divisível por ${d}`, teclado: 'numeric'
    };
  }
  function divisibilidade(nivel) {
    if (nivel > 1 && Math.random() < .5) return algarismoQueFalta(nivel);
    const d = pick({ 1: [2, 3, 5, 10], 2: [3, 4, 6, 9], 3: [4, 6, 8, 9] }[nivel]);
    const [lo, hi] = { 1: [21, 499], 2: [101, 2999], 3: [1001, 29999] }[nivel];
    const sim = Math.random() < .5;
    // nos "não" do 6, quase sempre um dos dois critérios vale: é a pegadinha comum
    const N = sorteia(() => rnd(lo, hi), n => (n % d === 0) === sim && (sim || d !== 6 || n % 2 === 0 || n % 3 === 0));
    return {
      enunciado: `${fmt(N)} é divisível por ${d}?`, campos: [{ chave: 'r', opcoes: SIM_NAO }], resposta: { r: sim ? 1 : 0 },
      mostrar: sim ? 'Sim' : 'Não', passos: criterio(N, d), falado: `${N} é divisível por ${d}`
    };
  }

  // ================= NÚMEROS PRIMOS =================
  function testePrimo(N) {
    if (N === 1) return ['O 1 tem só um divisor: ele mesmo', 'Primo precisa ter exatamente dois divisores. Então o 1 <b>não é primo</b>'];
    if (N === 2 || N === 3) return [`Os divisores de ${N} são só 1 e ${N}`, `Exatamente dois divisores: ${N} <b>é primo</b>`];
    const p = [], usados = []; let q = 2;
    for (; q * q <= N; q++) {
      if (!ehPrimo(q)) continue;
      if (N % q === 0) {
        p.push(`${N} ÷ ${q} = ${N / q}, resto 0`, `Achou um divisor diferente de 1 e dele mesmo: ${N} = ${q} × ${N / q}. ${N} <b>não é primo</b>`);
        return [`Tente dividir pelos primos, em ordem: 2, 3, 5, 7…`, ...p];
      }
      p.push(`${N} ÷ ${q} = ${Math.floor(N / q)}, resto ${N % q}`); usados.push(q);
    }
    while (!ehPrimo(q)) q++;
    return [`Tente dividir pelos primos, em ordem: 2, 3, 5, 7…`, ...p,
      `Pode parar: o próximo primo é ${q}, e ${q} × ${q} = ${q * q} já passa de ${N}`, `Nenhum dividiu: ${N} <b>é primo</b>`];
  }
  function primos(nivel) {
    if (nivel > 1 && Math.random() < .4) {
      const N = nivel === 2 ? rnd(10, 60) : rnd(60, 150); let r = N + 1; while (!ehPrimo(r)) r++;
      const p = [`Teste os números depois do ${N}, um por um`];
      for (let k = N + 1; k < r; k++) p.push(`${k} não: ${k} = ${menorFator(k)} × ${k / menorFator(k)}`);
      const ds = []; for (let q = 2; q * q <= r; q++) if (ehPrimo(q)) ds.push(q);
      p.push(`${r}: não é divisível por ${lista(ds)}. É primo! Resposta: ${b(r)}`);
      return { enunciado: `Qual é o primeiro número primo depois do ${N}?`, resposta: { r }, mostrar: String(r), passos: p, falado: `primeiro primo depois do ${N}`, teclado: 'numeric' };
    }
    const sim = Math.random() < .5, [lo, hi] = { 1: [1, 40], 2: [30, 120], 3: [100, 250] }[nivel];
    // nos níveis 2 e 3, os que não são primos "parecem" primos (ímpares e sem terminar em 5)
    const N = sorteia(() => rnd(lo, hi), n => ehPrimo(n) === sim && (sim || nivel === 1 || (n % 2 && n % 5)));
    return {
      enunciado: `${N} é primo?`, campos: [{ chave: 'r', opcoes: SIM_NAO }], resposta: { r: sim ? 1 : 0 },
      mostrar: sim ? 'Sim' : 'Não', passos: testePrimo(N), falado: `${N} é primo`
    };
  }

  // Crivo de Eratóstenes clicável (modo Aprender)
  function crivo(el) {
    const FIM = 100, CORES = { 2: 'c2', 3: 'c3', 5: 'c5', 7: 'c7' };
    let risc, feitos, msg;
    const zera = () => { risc = { 1: 1 }; feitos = []; msg = 'O 1 já está riscado, porque não é primo. Toque no <b>primeiro número livre</b>: ele é primo.'; };
    const desenha = foco => {
      const acabou = feitos.length === 4;
      el.innerHTML = `<h2>Crivo de Eratóstenes: ache os primos até 100</h2>
        <p class="dica" style="margin-top:0" aria-live="polite">${msg}</p>
        <div class="crivo">${Array.from({ length: FIM }, (_, i) => i + 1).map(n => {
          const primo = feitos.includes(n) || (acabou && !risc[n]);
          const cls = primo ? 'primo' : risc[n] ? 'risc ' + (CORES[risc[n]] || '') : '';
          return `<button type="button" data-n="${n}" class="${cls}" aria-label="${n}${primo ? ', primo' : risc[n] ? ', riscado' : ''}">${n}</button>`;
        }).join('')}</div>
        <div class="acts"><button type="button" class="outro">Recomeçar</button></div>`;
      if (foco) el.querySelector(`[data-n="${foco}"]`).focus({ preventScroll: true });
      el.querySelector('.outro').onclick = () => { zera(); desenha(2); };
    };
    el.onclick = e => {
      const bt = e.target.closest('.crivo button'); if (!bt) return;
      const n = +bt.dataset.n, prox = [2, 3, 5, 7][feitos.length];
      if (!prox) msg = risc[n] ? (n === 1 ? 'O 1 não é primo: só tem um divisor.' : `${n} não é primo: ${n} = ${risc[n]} × ${n / risc[n]}.`) : `${n} é primo: só divide por 1 e por ${n}.`;
      else if (n === prox) {
        feitos.push(n); let k = 0;
        for (let m = n * n; m <= FIM; m += n) if (!risc[m]) { risc[m] = n; k++; }
        msg = feitos.length < 4 ? `<b>${n} é primo.</b> Risquei ${k} múltiplos dele que ainda estavam livres. Qual é o próximo número livre?`
          : `<b>7 é primo.</b> Risquei os últimos ${k}. O próximo livre é o 11, e 11 × 11 = 121 passa de 100: acabou! Os <b>25 números</b> que sobraram são os primos até 100.`;
      } else if (feitos.includes(n)) msg = `O ${n} você já marcou como primo. Procure o próximo número livre.`;
      else if (risc[n]) msg = n === 1 ? 'O 1 não é primo: só tem um divisor.' : `O ${n} já está riscado: ${n} = ${risc[n]} × ${n / risc[n]}.`;
      else msg = `Ainda não: há um número livre menor que ${n}. Vá em ordem, do menor para o maior.`;
      desenha(n);
    };
    zera(); desenha();
  }

  // ================= FATORAÇÃO =================
  const passosFatora = N => {
    const L = simultanea([N]);
    return [`Divida sempre pelo menor primo possível, até chegar em 1`,
      ...L.slice(0, -1).map(l => `${l.ns[0]} ÷ ${l.p} = ${l.ns[0] / l.p}`), `Fatoração pronta: ${N} = ${b(produto(N))}${tabela(L)}`];
  };
  function sorteiaComposto(nivel) {
    const ps = pick({ 1: [[2, 3], [2, 3], [2, 5], [2, 7], [3, 5]], 2: [[2, 3, 5], [2, 3, 7], [2, 3], [2, 5], [3, 5]], 3: [[2, 3, 7], [2, 5, 7], [2, 3, 11], [2, 3, 5]] }[nivel]), min = { 1: 12, 2: 60, 3: 120 }[nivel], max = { 1: 110, 2: 500, 3: 1300 }[nivel];
    return sorteia(() => ps.reduce((x, p) => x * p ** rnd(1, p === 2 ? 5 : p === 3 ? 4 : 2), 1), n => n >= min && n <= max);
  }
  function fatoracao(nivel) {
    const N = sorteiaComposto(nivel), P = potencias(N), L = 'abc';
    const resposta = {}; P.forEach(([, e], i) => resposta[L[i]] = e);
    return {
      enunciado: `${fmt(N)} = ${P.map(([p], i) => `${p}<sup><i>${L[i]}</i></sup>`).join(' × ')}`,
      campos: P.map(([p], i) => ({ chave: L[i], rotulo: `${L[i]} =`, falado: `expoente do ${p}` })),
      resposta, mostrar: P.map(([, e], i) => `${L[i]} = ${e}`).join(', '),
      passos: [...passosFatora(N), `Conte quantas vezes cada primo apareceu: ${P.map(([p, e]) => `o ${p}, ${e} vez${e > 1 ? 'es' : ''}`).join('; ')}`],
      falado: `fatoração de ${N}`, teclado: 'numeric'
    };
  }

  // ================= DIVISORES =================
  function divisores(nivel) {
    const N = nivel === 1 ? sorteia(() => rnd(8, 50), n => !ehPrimo(n)) : sorteiaComposto(nivel), D = divisoresDe(N), r = D.length;
    let p;
    if (nivel === 1) {
      const pares = D.filter(x => x * x <= N);
      p = [`Procure os pares de números que, multiplicados, dão ${N}`, ...pares.map(x => `${x} × ${N / x} = ${N} → ${x * x === N ? `divisor ${x} (repetido, conta uma vez só)` : `divisores ${x} e ${N / x}`}`),
        `Em ordem: ${D.join(', ')}. São ${b(r)} divisores`];
    } else {
      const P = potencias(N);
      p = [...passosFatora(N), `Some 1 a cada expoente: ${P.map(([q, e]) => `${e} + 1 = ${e + 1}`).join('; ')}`,
        `Multiplique: ${P.map(([, e]) => e + 1).join(' × ')} = ${b(r)} divisores`];
      if (r <= 16) p.push(`Conferindo um por um: ${D.join(', ')}`);
    }
    return { enunciado: `Quantos divisores positivos tem o ${fmt(N)}?`, resposta: { r }, mostrar: String(r), passos: p, falado: `quantidade de divisores de ${N}`, teclado: 'numeric' };
  }

  // ================= MMC E MDC =================
  function passosMMC(ns) {
    const L = simultanea(ns), ps = L.slice(0, -1).map(l => l.p);
    return [`Escreva os números lado a lado e divida pelo menor primo que divida <b>pelo menos um</b> deles`,
      ...L.slice(0, -1).map((l, i) => { const nao = l.ns.filter(n => n > 1 && n % l.p); return `Por ${l.p}: ${l.ns.join(', ')} → ${L[i + 1].ns.join(', ')}${nao.length ? ` (${lista([...new Set(nao)])} não ${new Set(nao).size > 1 ? 'são divisíveis' : 'é divisível'} por ${l.p}: só repete)` : ''}`; }),
      `Tudo virou 1. Multiplique todos os primos: ${ps.join(' × ')} = ${b(fmt(mmc(...ns)))}${tabela(L.map(l => ({ ...l, comum: false })))}`];
  }
  function passosMDC(ns) {
    const L = simultanea(ns, true), ps = L.slice(0, -1).map(l => l.p), fim = L[L.length - 1].ns;
    return [`Escreva os números lado a lado e divida só por primos que dividam <b>todos</b> eles ao mesmo tempo`,
      ...L.slice(0, -1).map((l, i) => `Por ${l.p}: ${l.ns.join(', ')} → ${L[i + 1].ns.join(', ')}`),
      `Pare: nenhum primo divide ${lista(fim)} ao mesmo tempo`,
      `Multiplique os primos usados: ${ps.join(' × ')}${ps.length > 1 ? ` = ${b(mdc(...ns))}` : ` → MDC = ${b(ps[0])}`}${tabela(L)}`];
  }
  function sorteiaNumeros(nivel) {
    const [q, max, teto] = { 1: [2, 24, 120], 2: [2, 72, 600], 3: [3, 72, 1000] }[nivel];
    return sorteia(() => { const g = rnd(2, nivel === 1 ? 6 : 12); return Array.from({ length: q }, () => g * rnd(1, Math.floor(max / g))); },
      v => new Set(v).size === q && v.every(x => x >= 4) && mmc(...v) <= teto && (nivel === 1 || mdc(...v) !== Math.min(...v)));
  }
  function mmcmdc(nivel, op = pick(['MMC', 'MDC'])) {
    const v = sorteiaNumeros(nivel), r = op === 'MMC' ? mmc(...v) : mdc(...v), p = op === 'MMC' ? passosMMC(v) : passosMDC(v);
    p.push(op === 'MMC' ? `Confira: ${fmt(r)} é múltiplo de todos (${v.map(x => `${x} × ${r / x}`).join('; ')}) ✓` : `Confira: ${r} divide todos (${v.map(x => `${x} ÷ ${r} = ${x / r}`).join('; ')}) ✓`);
    return { enunciado: `${op}(${v.join(', ')}) =`, resposta: { r }, mostrar: fmt(r), passos: p, falado: `${op} de ${lista(v)}`, teclado: 'numeric' };
  }

  // ================= SITUAÇÕES-PROBLEMA: MMC OU MDC? =================
  const QUAL = [{ v: 1, t: 'MMC' }, { v: 2, t: 'MDC' }];
  const JUNTOS = [
    v => [`Em uma empresa, o backup ${v.length > 2 ? 'dos servidores A, B e C roda' : 'do servidor A e o do servidor B rodam'} a cada ${lista(v)} dias, respectivamente. Hoje todos rodaram no mesmo dia. Daqui a quantos dias isso vai acontecer de novo?`, 'dias'],
    v => [`${v.length > 2 ? 'Três' : 'Duas'} linhas de ônibus saem do terminal a cada ${lista(v)} minutos, respectivamente. Elas acabaram de sair juntas. Depois de quantos minutos sairão juntas outra vez?`, 'minutos'],
    v => [`${v.length > 2 ? 'Três' : 'Dois'} vigias passam pela portaria a cada ${lista(v)} minutos, respectivamente. Eles se encontraram lá agora. Daqui a quantos minutos vão se encontrar de novo na portaria?`, 'minutos'],
    v => [`${v.length > 2 ? 'Três' : 'Duas'} luzes de um painel piscam a cada ${lista(v)} segundos, respectivamente. Elas acabaram de piscar juntas. Em quantos segundos piscarão juntas novamente?`, 'segundos']
  ];
  const REPARTIR = [
    { t: v => `Um técnico tem ${v.length > 2 ? 'três' : 'dois'} rolos de cabo, com ${lista(v)} metros. Ele quer cortar tudo em pedaços do mesmo tamanho, o maior possível, sem sobras.`, q1: 'Quantos metros terá cada pedaço?', q2: 'Quantos pedaços ele vai obter ao todo?' },
    { t: v => `Uma secretaria recebeu ${['canetas', 'cadernos', 'pastas'].slice(0, v.length).map((n, i) => `${v[i]} ${n}`).join(', ').replace(/, ([^,]*)$/, ' e $1')} e vai montar o maior número possível de kits iguais, sem sobrar nada.`, q1: 'Quantos kits serão montados?', q2: 'Quantos itens terá cada kit, somando todos os tipos?' },
    { t: v => `Uma escola vai dividir ${v.length > 2 ? 'três turmas' : 'duas turmas'}, com ${lista(v)} alunos, em equipes de mesmo tamanho, o maior possível, sem misturar as turmas e sem deixar ninguém de fora.`, q1: 'Quantos alunos terá cada equipe?', q2: 'Quantas equipes serão formadas ao todo?' }
  ];
  function situacoes(nivel) {
    const ehMMC = Math.random() < .5;
    if (ehMMC) {
      const v = sorteia(() => Array.from({ length: nivel === 3 ? 3 : 2 }, () => rnd(nivel === 1 ? 3 : 6, nivel === 1 ? 12 : 30)),
        x => { const m = mmc(...x); return new Set(x).size === x.length && m <= (nivel === 1 ? 60 : 360) && m > Math.max(...x); }).sort((a, c) => a - c);
      const [t, un] = pick(JUNTOS)(v), r = mmc(...v);
      return {
        enunciado: `<span class="prob">${t}</span>`, campos: [{ chave: 'q', opcoes: QUAL, falado: 'MMC ou MDC' }, { chave: 'r', rotulo: 'resposta' }], resposta: { q: 1, r },
        mostrar: `MMC, ${r} ${un}`, falado: 'do problema', teclado: 'numeric',
        passos: [`Coisas que se <b>repetem</b> e a pergunta é quando acontecem <b>juntas de novo</b>: procure um múltiplo comum, o menor. É <b>MMC</b>`, ...passosMMC(v), `Resposta: ${b(`${r} ${un}`)}`]
      };
    }
    const v = sorteia(() => { const g = rnd(nivel === 1 ? 3 : 4, nivel === 1 ? 10 : 15); return Array.from({ length: nivel === 3 ? 3 : 2 }, () => g * rnd(2, nivel === 1 ? 6 : 9)); },
      x => new Set(x).size === x.length && Math.max(...x) <= 120 && mdc(...x) >= 3 && mdc(...x) < Math.min(...x)).sort((a, c) => a - c);
    const m = pick(REPARTIR), g = mdc(...v), total = nivel > 1 && Math.random() < .5, partes = v.map(x => x / g), r = total ? partes.reduce((a, c) => a + c) : g;
    const p = [`Quer <b>repartir</b> quantidades em partes iguais, a <b>maior</b> possível, sem sobra: procure um divisor comum, o maior. É <b>MDC</b>`, ...passosMDC(v)];
    if (total) p.push(`O MDC (${g}) responde “${m.q1}” Mas a pergunta é outra: divida cada quantidade por ${g}: ${v.map((x, i) => `${x} ÷ ${g} = ${partes[i]}`).join('; ')}`, `Some: ${partes.join(' + ')} = ${r}`);
    p.push(`Resposta: ${b(r)}`);
    return {
      enunciado: `<span class="prob">${m.t(v)} ${total ? m.q2 : m.q1}</span>`, campos: [{ chave: 'q', opcoes: QUAL, falado: 'MMC ou MDC' }, { chave: 'r', rotulo: 'resposta' }], resposta: { q: 2, r },
      mostrar: `MDC, ${r}`, passos: p, falado: 'do problema', teclado: 'numeric'
    };
  }

  // ================= FRAÇÕES =================
  const irred = (maxD, minD = 2) => sorteia(() => { const d = rnd(minD, maxD); return [rnd(1, d - 1), d]; }, ([n, d]) => mdc(n, d) === 1);
  function passosSoma(n1, d1, op, n2, d2) {
    const K = mmc(d1, d2), a = n1 * K / d1, c = n2 * K / d2, r = op === '+' ? a + c : a - c, p = [];
    if (d1 === d2) p.push(`Os denominadores são iguais: repita o ${d1} e faça a conta só em cima`);
    else {
      p.push(`Denominadores diferentes: ache o MMC de ${d1} e ${d2}, que é ${K}`);
      p.push(`Troque cada fração por uma equivalente com ${K} embaixo (divida pelo de baixo, multiplique pelo de cima): ${fr(n1, d1)} = ${fr(a, K)} e ${fr(n2, d2)} = ${fr(c, K)}`);
    }
    p.push(`${op === '+' ? 'Some' : 'Subtraia'} os numeradores: ${a} ${op} ${c} = ${r} → ${fr(r, K)}`, passoSimplifica(r, K));
    return p;
  }
  function passosMult(n1, d1, n2, d2) {
    return [`Multiplique em cima com em cima e embaixo com embaixo: ${fr(`${n1} × ${n2}`, `${d1} × ${d2}`)} = ${fr(n1 * n2, d1 * d2)}`, passoSimplifica(n1 * n2, d1 * d2)];
  }
  function fracoes(nivel, tipo) {
    tipo = tipo || pick({ 1: ['simp', 'igual', 'de'], 2: ['soma', 'soma', '×', 'de', 'maior'], 3: ['soma', '÷', '÷', 'mista', 'de'] }[nivel]);
    if (tipo === 'simp') {
      const [n, d] = irred(9), k = rnd(2, 9), N = n * k, D = d * k;
      return itemFracao(`Simplifique ${fr(N, D)}`, n, d, [`Ache o maior número que divide ${N} e ${D} ao mesmo tempo (o MDC): ${k}`, `Divida os dois por ${k}: ${N} ÷ ${k} = ${n} e ${D} ÷ ${k} = ${d}`, `Resultado: ${b(fr(n, d))}`], `simplificar ${N} sobre ${D}`);
    }
    if (tipo === 'de') {
      const [n, d] = irred({ 1: 6, 2: 9, 3: 12 }[nivel], 3), k = rnd(3, { 1: 12, 2: 25, 3: 45 }[nivel]), T = d * k, r = n * k;
      return {
        enunciado: `${fr(n, d)} de ${fmt(T)} =`, resposta: { r }, mostrar: fmt(r), falado: `${n} sobre ${d} de ${T}`, teclado: 'numeric',
        passos: [`O denominador diz em quantas partes dividir: ${fmt(T)} ÷ ${d} = ${k}. Cada parte vale ${k}`, `O numerador diz quantas partes pegar: ${n} × ${k} = ${b(fmt(r))}`]
      };
    }
    if (tipo === 'maior') {
      const [x, y] = sorteia(() => [irred(9), irred(9)], ([x, y]) => x[1] !== y[1] && x[0] * y[1] !== y[0] * x[1]);
      const K = mmc(x[1], y[1]), a = x[0] * K / x[1], c = y[0] * K / y[1], g = a > c ? x : y;
      return {
        enunciado: `Qual é a maior: ${fr(...x)} ou ${fr(...y)}?`, campos: [{ chave: 'r', opcoes: [{ v: 1, t: x.join('/') }, { v: 2, t: y.join('/') }] }], resposta: { r: a > c ? 1 : 2 }, mostrar: fr(...g),
        passos: [`Para comparar, deixe os denominadores iguais. MMC de ${x[1]} e ${y[1]} = ${K}`, `${fr(...x)} = ${fr(a, K)} e ${fr(...y)} = ${fr(c, K)}`, `Com o mesmo denominador, ganha o maior numerador: ${Math.max(a, c)} é maior que ${Math.min(a, c)}. A maior é ${b(fr(...g))}`],
        falado: `a maior entre ${x.join(' sobre ')} e ${y.join(' sobre ')}`
      };
    }
    if (tipo === 'mista') { // a/b ± c/d × e/f : a multiplicação vem antes
      const [x, y, z, op, M1, R] = sorteia(() => {
        const x = irred(6), y = irred(5), z = irred(5), op = pick(['+', '−']), M1 = simp(y[0] * z[0], y[1] * z[1]);
        const n = op === '+' ? x[0] * M1[1] + M1[0] * x[1] : x[0] * M1[1] - M1[0] * x[1];
        return [x, y, z, op, M1, n > 0 ? simp(n, x[1] * M1[1]) : [0, 1]];
      }, v => v[5][1] > 1 && v[5][1] <= 60);
      return itemFracao(`${fr(...x)} ${op} ${fr(...y)} × ${fr(...z)} =`, R[0], R[1],
        [`A multiplicação vem antes da ${op === '+' ? 'soma' : 'subtração'}: comece por ${fr(...y)} × ${fr(...z)}`, ...passosMult(...y, ...z), `Agora ${fr(...x)} ${op} ${fr(...M1)}`, ...passosSoma(...x, op, ...M1)],
        `${x.join(' sobre ')} ${op === '+' ? 'mais' : 'menos'} ${y.join(' sobre ')} vezes ${z.join(' sobre ')}`);
    }
    const max = nivel === 1 ? 12 : nivel === 2 ? 10 : 15;
    const [x, y, op, R] = sorteia(() => {
      let x = irred(max, 3), y = irred(max), op = tipo;
      if (tipo === 'igual' || tipo === 'soma') op = pick(['+', '−']);
      if (tipo === 'igual') y = [rnd(1, x[1] - 1), x[1]];
      if (op === '−' && x[0] * y[1] < y[0] * x[1]) [x, y] = [y, x];
      const n = { '+': () => x[0] * y[1] + y[0] * x[1], '−': () => x[0] * y[1] - y[0] * x[1], '×': () => x[0] * y[0], '÷': () => x[0] * y[1] }[op]();
      const d = op === '÷' ? x[1] * y[0] : x[1] * y[1];
      return [x, y, op, n > 0 ? simp(n, d) : [0, 1]];
    }, ([x, y, op, R]) => R[1] > 1 && (tipo !== 'soma' || (x[1] !== y[1] && mmc(x[1], y[1]) <= (nivel === 2 ? 40 : 90))));
    const passos = op === '×' ? passosMult(...x, ...y)
      : op === '÷' ? [`Dividir é multiplicar pelo inverso: repita a primeira e vire a segunda: ${fr(...x)} × ${fr(y[1], y[0])}`, ...passosMult(...x, y[1], y[0])]
        : passosSoma(...x, op, ...y);
    return itemFracao(`${fr(...x)} ${op} ${fr(...y)} =`, R[0], R[1], passos, `${x.join(' sobre ')} ${{ '+': 'mais', '−': 'menos', '×': 'vezes', '÷': 'dividido por' }[op]} ${y.join(' sobre ')}`);
  }

  // ================= NÚMEROS MISTOS =================
  const passoImpropria = (i, n, d) => `${misto(i, n, d)}: multiplique o inteiro pelo de baixo e some o de cima: ${i} × ${d} + ${n} = ${i * d + n}. O de baixo não muda: ${fr(i * d + n, d)}`;
  function mistos(nivel, tipo = pick({ 1: ['ida', 'volta'], 2: ['ida', 'volta'], 3: ['volta', 'soma'] }[nivel])) {
    const maxD = { 1: 6, 2: 12, 3: 15 }[nivel], maxI = { 1: 4, 2: 9, 3: 15 }[nivel];
    if (tipo === 'soma') {
      const [i, x, k, y, R] = sorteia(() => {
        const i = rnd(1, 5), x = irred(8), k = rnd(1, 5), y = irred(8), A = i * x[1] + x[0], C = k * y[1] + y[0];
        return [i, x, k, y, simp(A * y[1] + C * x[1], x[1] * y[1])];
      }, v => v[4][1] > 1 && v[1][1] !== v[3][1]);
      const A = i * x[1] + x[0], C = k * y[1] + y[0];
      return itemFracao(`${misto(i, ...x)} + ${misto(k, ...y)} =`, R[0], R[1],
        ['Transforme os dois números mistos em frações', passoImpropria(i, ...x), passoImpropria(k, ...y), ...passosSoma(A, x[1], '+', C, y[1])], `${i} inteiros e ${x.join(' sobre ')} mais ${k} inteiros e ${y.join(' sobre ')}`);
    }
    const i = rnd(1, maxI), [n, d] = irred(maxD), N = i * d + n;
    if (tipo === 'ida') return itemFracao(`${misto(i, n, d)} em fração =`, N, d,
      [`Multiplique o inteiro pelo denominador: ${i} × ${d} = ${i * d}`, `Some o numerador: ${i * d} + ${n} = ${N}`, `O denominador não muda: ${b(fr(N, d))}`], `${i} inteiros e ${n} sobre ${d} em fração`);
    return {
      enunciado: `${fr(N, d)} em número misto =`, campos: [{ chave: 'i', rotulo: 'inteiro' }, ...CAMPOS_FR], resposta: { i, n, d }, mostrar: misto(i, n, d),
      passos: [`Divida o de cima pelo de baixo: ${N} ÷ ${d} = ${i}, resto ${n}`, `O quociente (${i}) é a parte inteira`, `O resto (${n}) fica em cima e o ${d} continua embaixo: ${b(misto(i, n, d))}`], falado: `${N} sobre ${d} em número misto`, teclado: 'numeric'
    };
  }

  // ================= DÍZIMA → FRAÇÃO =================
  // I = parte inteira, A = antiperíodo (texto, pode ser ''), P = período (texto)
  function dizima(I, A, P) {
    const cauda = P.repeat(P.length === 1 ? 3 : 2) + '…';
    const e1 = 10 ** A.length, e2 = 10 ** (A.length + P.length);
    const antes = Number(`${I}${A}`), depois = Number(`${I}${A}${P}`), N = depois - antes, D = e2 - e1, [n, d] = simp(N, D);
    const x = `${I},${A}${cauda}`, vezes = k => k === 1 ? 'x' : `${fmt(k)}x`;
    const p = [`Chame a dízima de x: x = ${x}<br>O período (a parte que se repete) é ${b(P)}${A ? ` e o ${A} depois da vírgula não se repete` : ''}`];
    if (A) p.push(`Ande a vírgula até a porta do período: ${vezes(e1)} = ${antes},${cauda}`);
    p.push(`Ande a vírgula mais um período inteiro: ${vezes(e2)} = ${depois},${cauda}`,
      `Subtraia para a parte infinita sumir: ${vezes(e2)} − ${vezes(e1)} = ${depois} − ${antes} → ${D}x = ${N}`,
      `Então x = ${fr(N, D)}. ${passoSimplifica(N, D)}`);
    return itemFracao(`${x} =`, n, d, p, `dízima ${I} vírgula ${A ? A + ', depois ' : ''}${P} que se repete`);
  }
  function dizimas(nivel) {
    if (nivel === 1) return dizima(pick([0, 0, 1, 2]), '', String(rnd(1, 8)));
    if (nivel === 2) {
      if (Math.random() < .4) return dizima(rnd(1, 5), '', String(rnd(1, 8)));
      return dizima(0, '', sorteia(() => String(rnd(1, 98)).padStart(2, '0'), p => p[0] !== p[1]));
    }
    const P = String(rnd(1, 8));
    return dizima(pick([0, 0, 0, 1, 2]), sorteia(() => String(rnd(0, 9)), a => a !== P), P);
  }

  // ================= TEXTOS DO MODO APRENDER =================
  const TOPICOS = [
    {
      id: 'divisibilidade', nome: 'Divisibilidade', gerar: divisibilidade,
      texto: `<p>Um número é <b>divisível</b> por outro quando a divisão dá <b>resto zero</b>. Os critérios servem para descobrir isso sem fazer a conta:</p>
      <table><tr><th>por</th><th>olhe para…</th></tr>
      <tr><td>2</td><td>último algarismo: par</td></tr><tr><td>3</td><td>soma dos algarismos: múltiplo de 3</td></tr>
      <tr><td>4</td><td>dois últimos: múltiplo de 4</td></tr><tr><td>5</td><td>último: 0 ou 5</td></tr>
      <tr><td>6</td><td>vale para 2 e para 3</td></tr><tr><td>8</td><td>três últimos: múltiplo de 8</td></tr>
      <tr><td>9</td><td>soma dos algarismos: múltiplo de 9</td></tr><tr><td>10</td><td>último: 0</td></tr></table>
      <p>Exemplo: 4.572 tem soma 4 + 5 + 7 + 2 = 18. Como 18 é múltiplo de 9, o 4.572 é divisível por 9 (e por 3 também).</p>
      <div class="regra">Pegadinha comum: no 6, os <b>dois</b> critérios precisam valer. 14 é par, mas a soma é 5, então não é divisível por 6.</div>`
    },
    {
      id: 'primos', nome: 'Números primos', gerar: primos, extra: crivo,
      texto: `<p>Um número <b>primo</b> tem exatamente <b>dois divisores</b>: o 1 e ele mesmo. O 7 é primo. O 6 não é, porque também divide por 2 e por 3; ele é <b>composto</b>.</p>
      <ul><li>O <b>1 não é primo</b>: só tem um divisor.</li><li>O <b>2 é o único primo par</b>.</li>
      <li>Vale decorar os primeiros: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29.</li></ul>
      <p><b>Como testar:</b> divida pelos primos em ordem (2, 3, 5, 7…). Se algum der resto zero, não é primo. Você pode parar quando o primo vezes ele mesmo passar do número.</p>
      <div class="regra">Exemplo: 97. Não divide por 2, 3, 5 nem 7. O próximo é 11, e 11 × 11 = 121 passa de 97. Então 97 é primo.</div>`
    },
    {
      id: 'fatoracao', nome: 'Fatoração', gerar: fatoracao, n: 6, dica: 'Descubra o expoente de cada primo.',
      texto: `<p><b>Fatorar</b> é escrever o número como multiplicação de primos. Todo número composto tem uma única fatoração.</p>
      <ol><li>Escreva o número e, ao lado do traço, o menor primo que divide ele.</li><li>Divida e escreva o resultado embaixo.</li><li>Repita até chegar em 1.</li></ol>
      ${tabela(simultanea([60]))}
      <p>Lendo os primos da direita: 60 = 2 × 2 × 3 × 5 = <b>2<sup>2</sup> × 3 × 5</b>. O expoente conta quantas vezes o primo apareceu.</p>
      <div class="regra">Primo sem expoente escrito tem expoente <b>1</b>: em 2<sup>2</sup> × 3 × 5, o expoente do 3 é 1.</div>`
    },
    {
      id: 'divisores', nome: 'Divisores', gerar: divisores, n: 6,
      texto: `<p>Os <b>divisores</b> de um número são os que dividem ele com resto zero. Para números pequenos, liste em pares: 12 = 1 × 12 = 2 × 6 = 3 × 4. São 6 divisores: 1, 2, 3, 4, 6 e 12.</p>
      <p>Para números maiores, dá para <b>contar sem listar</b>:</p>
      <ol><li>Fatore: 72 = 2<sup>3</sup> × 3<sup>2</sup>.</li><li>Some 1 a cada expoente: 3 + 1 = 4 e 2 + 1 = 3.</li><li>Multiplique: 4 × 3 = <b>12 divisores</b>.</li></ol>
      <div class="regra">Por que somar 1? Porque o 2 pode aparecer 0, 1, 2 ou 3 vezes no divisor: são 4 escolhas, e não 3.</div>`
    },
    {
      id: 'mmcmdc', nome: 'MMC e MDC', gerar: n => mmcmdc(n), n: 8,
      texto: `<p><b>MMC</b> é o menor múltiplo comum: o menor número que está na tabuada de todos. <b>MDC</b> é o maior divisor comum: o maior número que divide todos.</p>
      <p>Os dois saem da <b>fatoração simultânea</b>. Veja com 18 e 24 (em destaque, as linhas em que o primo dividiu os dois):</p>
      ${tabela(simultanea([18, 24]))}
      <ul><li><b>MMC:</b> multiplique <b>todos</b> os primos: 2 × 2 × 2 × 3 × 3 = 72.</li><li><b>MDC:</b> multiplique só os das linhas em <b>destaque</b>: 2 × 3 = 6.</li></ul>
      <div class="regra">Com dois números, dá para conferir: MMC × MDC = produto dos números. 72 × 6 = 432 e 18 × 24 = 432 ✓</div>`
    },
    {
      id: 'situacoes', nome: 'MMC ou MDC?', gerar: situacoes, n: 5, dica: 'Escolha se o problema é de MMC ou de MDC e depois calcule a resposta.',
      texto: `<p>Na prova, a questão quase nunca diz qual usar. Procure a ideia por trás da história:</p>
      <table><tr><th>MMC</th><th>MDC</th></tr><tr><td>eventos que se repetem</td><td>repartir em partes iguais</td></tr><tr><td>“juntos de novo”</td><td>“maior tamanho possível”</td></tr><tr><td>resposta maior ou igual aos números</td><td>resposta menor ou igual aos números</td></tr></table>
      <p><b>MMC:</b> um alarme toca a cada 6 minutos e outro a cada 8. Tocaram juntos agora; tocam juntos de novo em 24 minutos.</p>
      <p><b>MDC:</b> cordas de 12 m e 18 m cortadas em pedaços iguais, os maiores possíveis: pedaços de 6 m.</p>
      <div class="regra">Leia a pergunta até o fim. Muitas vezes o MDC é o <b>tamanho</b> do pedaço, mas a questão quer a <b>quantidade</b>: 12 ÷ 6 + 18 ÷ 6 = 2 + 3 = 5 pedaços.</div>`
    },
    {
      id: 'fracoes', nome: 'Frações', gerar: n => fracoes(n), dica: NOTA,
      texto: `<p>Em ${fr(3, 4)}, o <b>denominador</b> (4) diz em quantas partes o inteiro foi dividido, e o <b>numerador</b> (3) diz quantas foram pegas.</p>
      <ul><li><b>Simplificar:</b> divida em cima e embaixo pelo mesmo número. ${fr(12, 18)} ÷ 6 = ${fr(2, 3)}.</li>
      <li><b>Somar e subtrair:</b> deixe os denominadores iguais, usando o MMC. ${fr(1, 2)} + ${fr(1, 3)} = ${fr(3, 6)} + ${fr(2, 6)} = ${fr(5, 6)}.</li>
      <li><b>Multiplicar:</b> em cima com em cima, embaixo com embaixo. ${fr(2, 3)} × ${fr(4, 5)} = ${fr(8, 15)}.</li>
      <li><b>Dividir:</b> repita a primeira e multiplique pelo inverso da segunda. ${fr(2, 3)} ÷ ${fr(5, 7)} = ${fr(2, 3)} × ${fr(7, 5)} = ${fr(14, 15)}.</li>
      <li><b>Fração de um valor:</b> divida pelo de baixo e multiplique pelo de cima. ${fr(3, 5)} de 40 = 40 ÷ 5 × 3 = 24.</li></ul>
      <div class="regra">Erro clássico: somar embaixo. ${fr(1, 2)} + ${fr(1, 3)} <b>não</b> é ${fr(2, 5)}, que é até menor que ${fr(1, 2)}.</div>`
    },
    {
      id: 'mistos', nome: 'Números mistos', gerar: n => mistos(n), n: 8, dica: NOTA,
      texto: `<p>Quando o numerador é maior que o denominador, a fração passa de 1 inteiro: é uma fração <b>imprópria</b>. Ela também pode ser escrita como <b>número misto</b>, com uma parte inteira e uma fração.</p>
      <ul><li><b>Misto → fração:</b> inteiro × de baixo + de cima. ${misto(2, 3, 4)}: 2 × 4 + 3 = 11, então ${fr(11, 4)}.</li>
      <li><b>Fração → misto:</b> divida. 11 ÷ 4 = 2, resto 3, então ${misto(2, 3, 4)}.</li></ul>
      <div class="regra">${misto(2, 3, 4)} quer dizer 2 <b>mais</b> ${fr(3, 4)}, e não 2 vezes ${fr(3, 4)}. Para fazer contas, transforme em fração primeiro.</div>`
    },
    {
      id: 'dizimas', nome: 'Dízimas', gerar: dizimas, n: 6, dica: 'Transforme a dízima em fração simplificada (irredutível).',
      texto: `<p>Numa <b>dízima periódica</b>, um grupo de algarismos se repete para sempre: é o <b>período</b>. Toda dízima dessas vira fração.</p>
      <p><b>A ideia:</b> multiplicar por 10, 100… até alinhar as partes infinitas, e subtrair para elas sumirem.</p>
      <ol><li>x = 0,444…</li><li>10x = 4,444…</li><li>10x − x = 4, ou seja, 9x = 4</li><li>x = ${fr(4, 9)}</li></ol>
      <p><b>O atalho para a prova:</b></p>
      <ul><li><b>Simples</b> (repete logo após a vírgula): período em cima e um <b>9</b> embaixo para cada algarismo dele. 0,2727… = ${fr(27, 99)} = ${fr(3, 11)}.</li>
      <li><b>Composta</b> (tem algarismo que não repete antes): em cima, tudo até o fim do 1º período menos a parte que não repete; embaixo, um 9 para cada algarismo do período e um <b>0</b> para cada um que não repete. 0,1666… = ${fr('16 − 1', 90)} = ${fr(15, 90)} = ${fr(1, 6)}.</li></ul>
      <div class="regra">Com parte inteira, some no fim: 2,333… = 2 + ${fr(3, 9)} = 2 + ${fr(1, 3)} = ${fr(7, 3)}.</div>`
    }
  ];

  return { TOPICOS, mdc, mmc, ehPrimo, potencias, divisoresDe, dizima, fracoes, mistos, mmcmdc };
})();
if (typeof module !== 'undefined') module.exports = Mod2;
