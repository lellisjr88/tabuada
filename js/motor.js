/* Motor de exercícios — App de Matemática gratuito
   Cada assunto tem um gerador que devolve um "item":
   { enunciado, campos?, resposta:{chave:valor}, mostrar, passos:[html], falado, teclado?, nota?, quase? }
   campo: { chave, rotulo?, depois?:unidade após o campo, falado?, opcoes?:[{v:número, t:texto}] } — com opcoes vira uma lista de escolha
   nota: lembrete mostrado no Desafio; quase(valores): aviso para resposta quase certa (ex.: falta simplificar)
   O motor cuida de: lista de prática, correção, passo a passo do erro,
   exemplo animado (Aprender), desafio com cronômetro e progresso salvo. */
'use strict';
const M = (() => {
  // ---------- utilidades ----------
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const embaralhar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // número no jeito brasileiro: 1.234,5 e sinal de menos de verdade (−)
  const fmt = n => { let r = Math.round(n * 1e6) / 1e6; if (Object.is(r, -0)) r = 0; return r.toLocaleString('pt-BR', { maximumFractionDigits: 6 }).replace('-', '−'); };
  // número com casas fixas (para alinhar vírgulas): fixo(3.5, 2) -> "3,50"
  const fixo = (n, k) => n.toLocaleString('pt-BR', { minimumFractionDigits: k, maximumFractionDigits: k });

  // lê o que a pessoa digitou: aceita "3,5", "−4", "+7", "1.234"
  function ler(s) {
    s = String(s).trim().replace(/\s/g, '').replace(/^R\$/i, '').replace(/%$/, '').replace(/[−–]/g, '-');
    if (!s) return NaN;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^[-+]?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }
  const igual = (a, b) => Math.abs(a - b) < 1e-9;

  // ---------- armazenamento ----------
  const guarda = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  function registrar(topico, ok, total) {
    const p = guarda.get('mat-progresso', {});
    const t = p[topico] || { a: 0, t: 0 };
    t.a += ok; t.t += total; p[topico] = t;
    guarda.set('mat-progresso', p);
  }
  function aproveitamento(topico) {
    const t = guarda.get('mat-progresso', {})[topico];
    return t && t.t ? Math.round(t.a / t.t * 100) : null;
  }
  // guarda os últimos erros (base da futura aba "Meus erros")
  function registrarErro(topico, it) {
    const e = guarda.get('mat-erros', []);
    e.unshift({ topico, enunciado: it.enunciado, mostrar: it.mostrar, passos: it.passos, em: Date.now() });
    guarda.set('mat-erros', e.slice(0, 60));
  }

  // ---------- CONTA ARMADA (em colunas) ----------
  // cada linha: { s:'347' | c:['1','','1'], sinal:'+', desloc:0, peq, traco, res, risca:[bool da direita p/ esquerda], regua }
  // a vírgula não ocupa coluna própria: fica "grudada" no algarismo da esquerda, assim os algarismos alinham
  function celulas(s) {
    const out = [];
    for (const ch of String(s)) {
      if (ch === ',' && out.length) out[out.length - 1] += '<i class="vg">,</i>';
      else out.push(ch === '-' ? '−' : ch === ' ' ? '' : ch);
    }
    return out;
  }
  function armar(linhas, extra = '') {
    const cel = linhas.map(l => l.regua ? null : l.c || celulas(l.s));
    const W0 = Math.max(...linhas.map((l, i) => cel[i] ? cel[i].length + (l.desloc || 0) : 0));
    const W = W0 + (linhas.some(l => l.sinal) ? 1 : 0);
    const trs = linhas.map((l, k) => {
      if (l.regua) return `<tr class="regua"><td colspan="${W}"></td></tr>`;
      const c = cel[k], fim = W - 1 - (l.desloc || 0), ini = fim - c.length + 1;
      const tds = Array.from({ length: W }, (_, j) => {
        let cls = [], v = '';
        if (j >= ini && j <= fim) { v = c[j - ini]; if (l.traco) cls.push('traco'); if (l.risca && l.risca[fim - j]) cls.push('risc'); }
        if (j === 0 && l.sinal) { v = l.sinal; cls.push('s'); }
        return `<td${cls.length ? ` class="${cls.join(' ')}"` : ''}>${v}</td>`;
      }).join('');
      return `<tr${l.peq ? ' class="vai"' : l.res ? ' class="res"' : ''}>${tds}</tr>`;
    }).join('');
    return `<table class="conta${extra}"><tbody>${trs}</tbody></table>`;
  }

  // ---------- DIVISÃO NA CHAVE (método longo) ----------
  // D e d inteiros; com dec:true continua depois da vírgula até o resto zerar
  function chave(D, d, { dec = false, comResultado = true } = {}) {
    const ds = String(D).split('').map(Number), n = ds.length;
    const rows = [{ s: String(D), end: n - 1 }], txt = [];
    let q = '', pos = 0, cur = 0, virg = false, rem = 0;
    while (pos < n && cur < d) { cur = cur * 10 + ds[pos]; pos++; }
    for (let g = 0; g < 40; g++) {
      const qd = Math.floor(cur / d), end = pos - 1; rem = cur - qd * d; q += qd;
      if (qd > 0) { rows.push({ s: '−' + qd * d, end, traco: true }); txt.push(`${cur} ÷ ${d}: cabe ${qd} vez${qd > 1 ? 'es' : ''} (${d} × ${qd} = ${qd * d}), sobra ${rem}`); }
      else txt.push(`${cur} ÷ ${d} não dá: escreva 0 no quociente`);
      if (pos < n) {
        const nc = rem * 10 + ds[pos]; rows.push({ s: String(rem) + ds[pos], end: pos }); pos++;
        txt[txt.length - 1] += `. Baixe o ${ds[pos - 1]}: fica ${nc}`; cur = nc;
      } else if (dec && rem > 0) {
        if (!virg) { q += ','; virg = true; txt[txt.length - 1] += `. Acabaram os algarismos: ponha a vírgula no quociente e acrescente um 0 ao resto`; }
        else txt[txt.length - 1] += `. Acrescente mais um 0`;
        rows.push({ s: String(rem) + '0', end: pos }); pos++; cur = rem * 10;
      } else { if (qd > 0) rows.push({ s: String(rem), end, res: true }); else rows[rows.length - 1].res = true; break; }
    }
    const T = Math.max(...rows.map(r => r.end)) + 1;
    const linhas = (comResultado ? rows : rows.slice(0, 1)).map(r => ({ ...r, desloc: T - 1 - r.end }));
    const html = `<div class="chave">${armar(linhas)}<div class="cx"><div class="dv">${d}</div><div class="qq">${comResultado ? q : '&nbsp;'}</div></div></div>`;
    return { html, q, r: rem, txt };
  }

  let uid = 0;
  // sorteia n itens evitando repetir a mesma pergunta na lista
  function sortear(gerar, n) {
    const v = [], ja = new Set();
    for (let t = 0; v.length < n; t++) { const it = gerar(); if (ja.has(it.enunciado) && t < n * 20) continue; ja.add(it.enunciado); v.push(it); }
    return v;
  }
  const campos = it => it.campos || [{ chave: 'r' }];
  const passosHtml = it => `<ol class="pp">${it.passos.map(p => `<li>${p}</li>`).join('')}</ol>`;
  function confere(it, valores) {
    return campos(it).every(c => { const v = ler(valores[c.chave]); return !isNaN(v) && igual(v, it.resposta[c.chave]); });
  }
  const CAMPO = 'input,select', ehCampo = e => e.matches(CAMPO);
  // aviso de "quase certo" e texto do que a pessoa respondeu
  function aviso(it, vals) {
    if (!it.quase) return '';
    const v = {}; for (const c of campos(it)) v[c.chave] = ler(vals[c.chave]);
    return it.quase(v) || '';
  }
  function dito(c, val) { const o = c.opcoes && c.opcoes.find(o => String(o.v) === val); return (c.rotulo ? c.rotulo + ' ' : '') + (o ? o.t : val.trim() || '—') + (!o && c.depois && val.trim() ? (c.depois === '%' ? '' : ' ') + c.depois.replace('%', /%\s*$/.test(val) ? '' : '%') : ''); }
  function inputs(it, pre) {
    return campos(it).map(c => c.opcoes
      ? `<label class="campo">${c.rotulo ? `<span>${c.rotulo}</span>` : ''}<select id="${pre}${c.chave}" data-k="${c.chave}" aria-label="${(c.falado || c.rotulo || 'resposta')} de ${it.falado}"><option value="">Escolha</option>${c.opcoes.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}</select></label>`
      : `<label class="campo">${c.rotulo ? `<span>${c.rotulo}</span>` : ''}<input id="${pre}${c.chave}" data-k="${c.chave}" inputmode="${it.teclado || 'decimal'}" maxlength="12" aria-label="${(c.falado || c.rotulo || 'resposta')} de ${it.falado}">${c.depois ? `<span>${c.depois}</span>` : ''}</label>`
    ).join('');
  }

  // ---------- PRATICAR: lista de exercícios ----------
  function praticar(el, { itens, gerar, n = 10, topico, titulo = '', dica = '', aoTerminar, rotuloNovo = 'Novos exercícios' }) {
    const lista = itens || sortear(gerar, n);
    const id = 'p' + (++uid);
    el.innerHTML = `${titulo ? `<h2 class="qt">${titulo}</h2>` : ''}${dica ? `<p class="dica">${dica}</p>` : ''}
      <form class="lista" id="${id}" autocomplete="off" novalidate>
        ${lista.map((it, i) => `<div class="row" id="${id}r${i}">
          <div class="enun">${it.enunciado}</div>
          <div class="ins">${inputs(it, `${id}i${i}`)}</div>
          <div class="st" id="${id}s${i}"></div>
          <div class="passos" id="${id}pp${i}" hidden>${passosHtml(it)}</div></div>`).join('')}
        <div class="acts">
          <button type="submit" class="go">Enviar</button>
          <button type="button" class="novo" hidden>${rotuloNovo}</button>
          <button type="button" class="erros" hidden>Refazer só os erros</button>
        </div>
      </form>
      <div class="placar" hidden aria-live="polite"><div class="big"></div><div><p></p><div class="bar"><i></i></div></div></div>`;
    const f = el.querySelector('form'), todos = () => [...f.querySelectorAll(CAMPO)];
    const primeiro = todos()[0]; if (primeiro) primeiro.focus({ preventScroll: true });

    // Enter vai para o próximo campo; no último, envia
    f.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !ehCampo(e.target)) return;
      e.preventDefault();
      const ins = todos(), k = ins.indexOf(e.target);
      if (ins[k + 1] && !ins[k + 1].readOnly && !ins[k + 1].disabled) ins[k + 1].focus(); else f.requestSubmit();
    });

    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = 0; const errados = [];
      lista.forEach((it, i) => {
        const vals = {}; let vazio = true;
        for (const c of campos(it)) { const inp = el.querySelector(`#${id}i${i}${c.chave}`); vals[c.chave] = inp.value; if (inp.value.trim()) vazio = false; if (c.opcoes) inp.disabled = true; else inp.readOnly = true; }
        const row = el.querySelector(`#${id}r${i}`), st = el.querySelector(`#${id}s${i}`);
        if (confere(it, vals)) { ok++; row.className = 'row ok'; st.textContent = '✓ Acertou!'; }
        else {
          errados.push(it); row.className = 'row bad';
          const av = aviso(it, vals);
          st.innerHTML = `${vazio ? '✗ Em branco — correto:' : av ? `✗ ${av} — correto:` : '✗ Errou — correto:'}<b>${it.mostrar}</b><button type="button" class="ver" aria-expanded="false" aria-controls="${id}pp${i}">Ver passo a passo</button>`;
          if (!vazio && topico) registrarErro(topico, it);
        }
      });
      el.querySelectorAll('.ver').forEach(b => b.onclick = () => {
        const p = el.querySelector('#' + b.getAttribute('aria-controls'));
        p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden);
        b.textContent = p.hidden ? 'Ver passo a passo' : 'Esconder passos';
      });
      const n = lista.length, pl = el.querySelector('.placar');
      pl.querySelector('.big').textContent = ok + '/' + n;
      pl.querySelector('p').textContent = ok === n ? 'Perfeito! Você acertou todas.' : ok >= n * .7 ? 'Muito bem! Abra o passo a passo das que ficaram em vermelho.' : 'Continue treinando — veja o passo a passo e tente de novo.';
      pl.hidden = false; setTimeout(() => pl.querySelector('i').style.width = (ok / n * 100) + '%', 30);
      f.querySelector('.go').hidden = true;
      const novo = f.querySelector('.novo'), er = f.querySelector('.erros');
      novo.hidden = false; er.hidden = !errados.length;
      // "refazer só os erros" gera contas novas do mesmo tipo quando há gerador por item
      er.onclick = () => praticar(el, { itens: errados.map(it => it.refazer ? it.refazer() : it), topico, titulo, dica, aoTerminar, rotuloNovo: 'Tentar de novo' });
      novo.onclick = () => praticar(el, { itens: itens && !gerar ? itens.map(it => it.refazer ? it.refazer() : it) : null, gerar, n, topico, titulo, dica, aoTerminar, rotuloNovo });
      if (topico) registrar(topico, ok, n);
      if (aoTerminar) aoTerminar(ok, n, errados);
      pl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  // ---------- APRENDER: exemplo que vai se revelando passo a passo ----------
  function exemplo(el, gerar) {
    let it, k;
    const desenha = () => {
      const fim = k >= it.passos.length;
      el.innerHTML = `<div class="ex">
        <div class="enun">${it.enunciado}</div>
        <ol class="pp" aria-live="polite">${it.passos.slice(0, k).map((p, i) => `<li${i === k - 1 ? ' class="novo"' : ''}>${p}</li>`).join('')}</ol>
        ${fim ? `<p class="resp">Resposta: <b>${it.mostrar}</b></p>` : ''}
        <div class="acts"><button type="button" class="go"${fim ? ' hidden' : ''}>${k ? 'Próximo passo' : 'Mostrar o 1º passo'}</button><button type="button" class="outro">Outro exemplo</button></div></div>`;
      el.querySelector('.go').onclick = () => { k++; desenha(); el.querySelector('.outro').focus({ preventScroll: true }); if (k < it.passos.length) el.querySelector('.go').focus({ preventScroll: true }); };
      el.querySelector('.outro').onclick = novo;
    };
    const novo = () => { it = gerar(); k = 0; desenha(); };
    novo();
  }

  // ---------- DESAFIO: uma conta por vez, com cronômetro ----------
  function desafio(el, { gerar, n = 10, chave, nome }) {
    const recordes = guarda.get('mat-desafio', {});
    const rec = recordes[chave];
    const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    el.innerHTML = `<h2>Desafio — ${nome}</h2>
      <p>${n} contas misturadas, uma de cada vez, como numa prova. O cronômetro corre e você só vê a correção no fim.</p>
      ${rec ? `<p>Seu recorde: <b>${rec.ok}/${n}</b> em <b>${mmss(rec.s)}</b></p>` : ''}
      <div class="acts"><button type="button" class="go">Começar</button></div>`;
    el.querySelector('.go').onclick = () => {
      const lista = sortear(gerar, n), resp = [];
      let i = 0, s = 0; const ini = Date.now();
      const timer = setInterval(() => { if (!el.isConnected || !el.querySelector('.relogio')) return clearInterval(timer); s = Math.floor((Date.now() - ini) / 1000); el.querySelector('.relogio').textContent = mmss(s); }, 500);
      const pergunta = () => {
        const it = lista[i], pre = 'd' + (++uid);
        el.innerHTML = `<form class="desafio" autocomplete="off" novalidate>
          <div class="topo"><span>Questão ${i + 1} de ${n}</span><span class="relogio">${mmss(s)}</span></div>
          <div class="bar"><i style="width:${i / n * 100}%"></i></div>
          <div class="enun">${it.enunciado}</div>${it.nota ? `<p class="dica">${it.nota}</p>` : ''}<div class="ins">${inputs(it, pre)}</div>
          <div class="acts"><button type="submit" class="go">${i + 1 < n ? 'Próxima' : 'Terminar'}</button></div></form>`;
        const f = el.querySelector('form'), ins = [...f.querySelectorAll(CAMPO)];
        ins[0].focus({ preventScroll: true });
        f.addEventListener('keydown', e => { if (e.key !== 'Enter' || !ehCampo(e.target)) return; e.preventDefault(); const k = ins.indexOf(e.target); if (ins[k + 1]) ins[k + 1].focus(); else f.requestSubmit(); });
        f.onsubmit = e => {
          e.preventDefault();
          const vals = {}; ins.forEach(x => vals[x.dataset.k] = x.value); resp.push(vals);
          if (++i < n) pergunta(); else fim();
        };
      };
      const fim = () => {
        clearInterval(timer); s = Math.floor((Date.now() - ini) / 1000);
        let ok = 0;
        const linhas = lista.map((it, k) => {
          const certo = confere(it, resp[k]); if (certo) ok++;
          else if (Object.values(resp[k]).some(v => v.trim())) registrarErro(chave, it);
          const dado = campos(it).map(c => dito(c, resp[k][c.chave])).join('  ');
          const av = certo ? '' : aviso(it, resp[k]);
          return `<div class="row ${certo ? 'ok' : 'bad'}"><div class="enun">${it.enunciado}</div>
            <div class="st">${certo ? '✓ ' + dado : `✗ Você: ${dado}${av ? ` (${av.toLowerCase()})` : ''} — correto:<b>${it.mostrar}</b><button type="button" class="ver" aria-expanded="false" aria-controls="dz${k}">Ver passo a passo</button>`}</div>
            ${certo ? '' : `<div class="passos" id="dz${k}" hidden>${passosHtml(it)}</div>`}</div>`;
        }).join('');
        const novo = !rec || ok > rec.ok || (ok === rec.ok && s < rec.s);
        if (novo) { recordes[chave] = { ok, s }; guarda.set('mat-desafio', recordes); }
        registrar('desafio-' + chave, ok, n);
        el.innerHTML = `<div class="placar"><div class="big">${ok}/${n}</div><div><p>Tempo: <b>${mmss(s)}</b>${novo ? ' — <b>novo recorde!</b>' : rec ? ` (recorde: ${rec.ok}/${n} em ${mmss(rec.s)})` : ''}</p><div class="bar"><i style="width:${ok / n * 100}%"></i></div></div></div>
          <div class="res-lista">${linhas}</div>
          <div class="acts"><button type="button" class="go">Novo desafio</button></div>`;
        el.querySelectorAll('.ver').forEach(b => b.onclick = () => { const p = el.querySelector('#' + b.getAttribute('aria-controls')); p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); b.textContent = p.hidden ? 'Ver passo a passo' : 'Esconder passos'; });
        el.querySelector('.go').onclick = () => desafio(el, { gerar, n, chave, nome });
      };
      pergunta();
    };
  }

  return { armar, chave, rnd, pick, embaralhar, fmt, fixo, ler, igual, guarda, registrar, aproveitamento, praticar, exemplo, desafio };
})();
if (typeof module !== 'undefined') module.exports = M; // permite testar no Node
