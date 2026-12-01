/* ==========================================================================
   Área do Aluno (Teste) · Gráfico de Tempo & Desempenho ao longo da Jornada
   Lê localStorage['uniSalaoHistorico'] gravado pelos jogos do Salão Unirversos
   ========================================================================== */
(function () {
  'use strict';

  const root = document.getElementById('desempenho-salao');
  if (!root) return;

  const EXEMPLO = [
    { jogo: 'sushi', nomeJogo: '🍣 Kaiten-Zushi', data: new Date(Date.now() - 86400000 * 6).toISOString(), duracaoSeg: 78, acertos: 7, erros: 3, precisao: 70, tempoMedio: 5.4, pts: 120, velocidade: 0.8 },
    { jogo: 'sushi', nomeJogo: '🍣 Kaiten-Zushi', data: new Date(Date.now() - 86400000 * 4).toISOString(), duracaoSeg: 84, acertos: 10, erros: 3, precisao: 77, tempoMedio: 4.2, pts: 190, velocidade: 1.0 },
    { jogo: 'konbini', nomeJogo: '🏪 Konbini Express', data: new Date(Date.now() - 86400000 * 3).toISOString(), duracaoSeg: 95, acertos: 5, erros: 1, precisao: 83, tempoMedio: 3.9, pts: 90, velocidade: null },
    { jogo: 'sushi', nomeJogo: '🍣 Kaiten-Zushi', data: new Date(Date.now() - 86400000 * 2).toISOString(), duracaoSeg: 92, acertos: 14, erros: 2, precisao: 88, tempoMedio: 3.1, pts: 310, velocidade: 1.0 },
    { jogo: 'sushi', nomeJogo: '🍣 Kaiten-Zushi', data: new Date(Date.now() - 86400000 * 1).toISOString(), duracaoSeg: 104, acertos: 18, erros: 1, precisao: 95, tempoMedio: 2.3, pts: 460, velocidade: 1.25 }
  ];

  let filtro = 'todos';
  let usandoExemplo = false;

  function lerHistorico() {
    if (usandoExemplo) return EXEMPLO;
    try {
      const arr = JSON.parse(localStorage.getItem('uniSalaoHistorico') || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function fmtData(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    } catch (e) { return ''; }
  }

  function fmtDur(seg) {
    const s = Math.max(0, Math.round(seg || 0));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60), r = s % 60;
    return m + 'min' + (r ? ' ' + r + 's' : '');
  }

  function render() {
    const todos = lerHistorico();
    const lista = filtro === 'todos' ? todos : todos.filter(x => x.jogo === filtro);

    /* Estado vazio */
    if (!todos.length) {
      root.innerHTML = `
        <div style="display:grid;gap:12px">
          <p class="mut">Assim que você jogar no <b>Salão Unirversos</b> (Kaiten-Zushi, Konbini, Caligrafia…), seu tempo e desempenho aparecem automaticamente aqui em um gráfico da sua jornada.</p>
          <div class="linha">
            <a class="btn" href="/idiomas/teste/salao/">🏮 Ir praticar no Salão</a>
            <button type="button" class="mini-b" id="btnVerEx">👀 Ver exemplo de gráfico</button>
          </div>
        </div>
      `;
      const be = document.getElementById('btnVerEx');
      if (be) be.onclick = () => { usandoExemplo = true; render(); };
      return;
    }

    const partidas = lista.length;
    const mediaPrec = partidas ? Math.round(lista.reduce((s, x) => s + (x.precisao || 0), 0) / partidas) : 0;
    const mediaTempo = partidas ? (lista.reduce((s, x) => s + (x.tempoMedio || 0), 0) / partidas).toFixed(1) : '0.0';
    const totalSeg = lista.reduce((s, x) => s + (x.duracaoSeg || 0), 0);

    const jogosPresentes = [...new Set(todos.map(x => x.jogo))];
    const NOMES = { todos: 'Todos', sushi: '🍣 Sushi', konbini: '🏪 Konbini', caligrafia: '🖌️ Caligrafia', mala: '🧳 Mala', dupla: '👥 Dupla' };

    /* Últimas 14 partidas no gráfico */
    const pts = lista.slice(-14);
    const W = 640, H = 220, padL = 42, padR = 42, padT = 20, padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const maxT = Math.max(4, ...pts.map(p => p.tempoMedio || 0));

    const xOf = i => pts.length === 1 ? padL + innerW / 2 : padL + (i / (pts.length - 1)) * innerW;
    const yPrec = v => padT + innerH - (Math.max(0, Math.min(100, v)) / 100) * innerH;
    const yTempo = v => padT + innerH - (Math.max(0, v) / maxT) * innerH;

    const linePrec = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yPrec(p.precisao).toFixed(1)}`).join(' ');
    const areaPrec = pts.length
      ? `${linePrec} L${xOf(pts.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${xOf(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`
      : '';
    const lineTempo = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yTempo(p.tempoMedio).toFixed(1)}`).join(' ');

    root.innerHTML = `
      <style>
        .ds-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
        @media(max-width:640px){.ds-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
        .ds-kpi{background:#fdf6f4;border:1.5px solid #ecdadd;border-radius:14px;padding:10px 12px;display:grid;gap:2px}
        .ds-kpi small{font-size:12px;color:#705f6c;font-weight:700}
        .ds-kpi b{font-family:'Baloo 2',sans-serif;font-size:24px;line-height:1.1;color:#3a2b38}
        .ds-kpi.verde b{color:#517158}
        .ds-kpi.rosa b{color:#c23f5e}
        .ds-filtros{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
        .ds-filtros button{font:inherit;font-size:12.5px;font-weight:700;padding:4px 12px;border-radius:999px;border:1.5px solid #ecdadd;background:#fff;color:#705f6c;cursor:pointer}
        .ds-filtros button.on{background:#3a2b38;border-color:#3a2b38;color:#fff}
        .ds-chart-box{background:#fdf6f4;border:1.5px solid #ecdadd;border-radius:16px;padding:12px;overflow-x:auto}
        .ds-svg{width:100%;height:auto;display:block;min-width:340px}
        .ds-leg{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:#705f6c;margin-top:8px;align-items:center;justify-content:space-between}
        .ds-leg span{display:inline-flex;align-items:center;gap:6px;font-weight:700}
        .ds-dot{width:10px;height:10px;border-radius:50%;display:inline-block}
        .ds-detalhe{background:#e8efe8;border-left:4px solid #517158;border-radius:12px;padding:8px 12px;font-size:13.5px;color:#3a2b38}
        .ds-pt{cursor:pointer;transition:r .15s}
        .ds-pt:hover{r:7}
      </style>

      ${usandoExemplo ? `<div style="background:#fbf1de;color:#7a5418;border-radius:12px;padding:7px 12px;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>👀 Exibindo dados de exemplo — jogue uma partida no Salão para ver seus dados reais.</span><button type="button" class="mini-b" id="btnSairEx" style="min-height:30px;padding:2px 10px">Fechar exemplo</button></div>` : ''}

      <div class="ds-kpis">
        <div class="ds-kpi"><small>Partidas</small><b>${partidas}</b></div>
        <div class="ds-kpi verde"><small>Desempenho médio</small><b>${mediaPrec}%</b></div>
        <div class="ds-kpi rosa"><small>Tempo / resposta</small><b>${mediaTempo}s</b></div>
        <div class="ds-kpi"><small>Tempo praticado</small><b>${fmtDur(totalSeg)}</b></div>
      </div>

      <div class="ds-filtros" id="dsFiltros">
        ${['todos', ...jogosPresentes].map(k => `<button type="button" data-f="${k}" class="${filtro === k ? 'on' : ''}">${NOMES[k] || k}</button>`).join('')}
      </div>

      <div class="ds-chart-box">
        <svg class="ds-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de evolução de desempenho e tempo ao longo das partidas">
          <defs>
            <linearGradient id="dsGradSage" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#517158" stop-opacity="0.25"/>
              <stop offset="100%" stop-color="#517158" stop-opacity="0.02"/>
            </linearGradient>
          </defs>

          <!-- Linhas horizontais guia (0%, 50%, 100%) -->
          ${[0, 50, 100].map(v => `
            <line x1="${padL}" y1="${yPrec(v)}" x2="${W - padR}" y2="${yPrec(v)}" stroke="#e3d3d7" stroke-dasharray="4 4"/>
            <text x="${padL - 8}" y="${yPrec(v) + 4}" text-anchor="end" font-size="11" fill="#705f6c" font-weight="700">${v}%</text>
          `).join('')}

          <!-- Eixo direito (Tempo em segundos) -->
          <text x="${W - padR + 8}" y="${padT + 4}" text-anchor="start" font-size="11" fill="#c23f5e" font-weight="700">${maxT.toFixed(0)}s</text>
          <text x="${W - padR + 8}" y="${padT + innerH + 4}" text-anchor="start" font-size="11" fill="#c23f5e" font-weight="700">0s</text>

          <!-- Área + Linha de Desempenho (%) -->
          ${pts.length > 1 ? `<path d="${areaPrec}" fill="url(#dsGradSage)"/>` : ''}
          ${pts.length > 1 ? `<path d="${linePrec}" fill="none" stroke="#517158" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}

          <!-- Linha de Tempo Médio (s) -->
          ${pts.length > 1 ? `<path d="${lineTempo}" fill="none" stroke="#c23f5e" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round"/>` : ''}

          <!-- Pontos + Datas -->
          ${pts.map((p, i) => `
            <text x="${xOf(i)}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#705f6c">${fmtData(p.data)}</text>
            <circle class="ds-pt" data-idx="${i}" cx="${xOf(i)}" cy="${yTempo(p.tempoMedio)}" r="4.5" fill="#fff" stroke="#c23f5e" stroke-width="2.5"/>
            <circle class="ds-pt" data-idx="${i}" cx="${xOf(i)}" cy="${yPrec(p.precisao)}" r="5.5" fill="#517158" stroke="#fff" stroke-width="2"/>
          `).join('')}
        </svg>

        <div class="ds-leg">
          <div style="display:flex;gap:14px;flex-wrap:wrap">
            <span><i class="ds-dot" style="background:#517158"></i> Desempenho (% acertos)</span>
            <span><i class="ds-dot" style="background:#c23f5e"></i> Tempo médio por resposta (s)</span>
          </div>
          <a href="/idiomas/teste/salao/" style="color:#a8324f;font-weight:700;text-decoration:none">🏮 Ir ao Salão →</a>
        </div>
      </div>

      <div class="ds-detalhe" id="dsDetalhe">Toque em qualquer ponto do gráfico para ver os detalhes da partida.</div>
    `;

    const bs = document.getElementById('btnSairEx');
    if (bs) bs.onclick = () => { usandoExemplo = false; render(); };

    document.getElementById('dsFiltros').addEventListener('click', e => {
      const b = e.target.closest('[data-f]');
      if (!b) return;
      filtro = b.dataset.f;
      render();
    });

    const det = document.getElementById('dsDetalhe');
    root.querySelectorAll('.ds-pt').forEach(c => {
      const mostra = () => {
        const p = pts[+c.dataset.idx];
        if (!p) return;
        det.innerHTML = `<b>${p.nomeJogo}</b> (${fmtData(p.data)}) · 🎯 Desempenho: <b>${p.precisao}%</b> (${p.acertos} acertos / ${p.erros} erros) · ⏱️ Tempo: <b>${fmtDur(p.duracaoSeg)}</b> (média <b>${p.tempoMedio}s</b>)${p.velocidade ? ` · Velocidade: <b>${p.velocidade}x</b>` : ''}`;
      };
      c.addEventListener('mouseenter', mostra);
      c.addEventListener('click', mostra);
    });
  }

  render();
})();
