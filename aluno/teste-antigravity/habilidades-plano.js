/* ==========================================================================
   Unirversos · Plano de Desbloqueio de Habilidades, Streak, Medalhas e Matriz
   Usado por /aluno/teste/ e /aulas/professora/teste/
   ========================================================================== */
(function () {
  'use strict';

  const MAPAS_META = [
    { slug:'aeroporto',    num:'01', emo:'✈️', nome:'Aeroporto' },
    { slug:'sinalizacao',  num:'02', emo:'🪧', nome:'Sinalização' },
    { slug:'trens',        num:'03', emo:'🚆', nome:'Trens' },
    { slug:'hotel',        num:'04', emo:'🏨', nome:'Hotel' },
    { slug:'kombini',      num:'05', emo:'🏪', nome:'Konbini' },
    { slug:'restaurante',  num:'06', emo:'🍜', nome:'Restaurante' },
    { slug:'apresentacao', num:'07', emo:'🤝', nome:'Apresentação' },
    { slug:'horas',        num:'08', emo:'🕒', nome:'Horas' },
    { slug:'planos',       num:'09', emo:'🎉', nome:'Planos' },
    { slug:'compras',      num:'10', emo:'🛍️', nome:'Compras' },
    { slug:'roupas',       num:'11', emo:'👗', nome:'Roupas' },
    { slug:'emergencia',   num:'12', emo:'🆘', nome:'Emergência' }
  ];

  const HABILIDADES = [
    {
      id: 'chaves',
      num: '01',
      ico: '🗝️',
      nome: 'As 5 Chaves Educadas',
      nomeEn: 'The 5 Polite Keys',
      desc: 'Base antes dos mapas: です, じゃないです, ます, ません e ください.',
      criterio: 'Disponível desde o início',
      url: '/idiomas/teste/mapas/aula-zero.html',
      padrao: 'auto'
    },
    {
      id: 'kana',
      num: '02',
      ico: 'あ',
      nome: 'Leitura Kana (Hiragana & Katakana)',
      nomeEn: 'Kana Reading (Hiragana & Katakana)',
      desc: 'Reconhecimento de sons, sílabas e leitura guiada na Biblioteca Livre.',
      criterio: 'Disponível desde o início',
      url: '/idiomas/biblioteca/',
      padrao: 'auto'
    },
    {
      id: 'mapas',
      num: '03',
      ico: '🗺️',
      nome: '12 Mapas de Sobrevivência',
      nomeEn: '12 Survival Maps',
      desc: 'Roleplay guiado do Aeroporto até Emergência com áudio e caderno.',
      criterio: 'Desbloqueia ao concluir a Aula Zero (ou liberação da professora)',
      url: '/idiomas/teste/mapas/trilha-home.html',
      padrao: 'auto'
    },
    {
      id: 'salao',
      num: '04',
      ico: '🏮',
      nome: 'Reflexo & Escuta no Salão',
      nomeEn: 'Listening & Reflexes in the Hall',
      desc: 'Treino de velocidade e precisão: Kaiten-Zushi, Konbini Express e Caligrafia.',
      criterio: 'Desbloqueia ao avançar em 2+ Mapas (ou liberação da professora)',
      url: '/idiomas/teste/salao/',
      padrao: 'auto'
    },
    {
      id: 'karaoke',
      num: '05',
      ico: '🎤',
      nome: 'Ouvido & Ritmo (Karaokê)',
      nomeEn: 'Ear & Rhythm (Karaoke)',
      desc: 'Leitura em tempo real com furigana, tradução e pronúncia com músicas.',
      criterio: 'Desbloqueia ao jogar no Salão ou 3+ Mapas (ou liberação da professora)',
      url: '/idiomas/teste/mapas/karaoke.html',
      padrao: 'auto'
    },
    {
      id: 'avancado',
      num: '06',
      ico: '✨',
      nome: 'Gramática & Biblioteca Exclusiva',
      nomeEn: 'Grammar & Exclusive Library',
      desc: 'Materiais exclusivos da professora e galeria de gramática (N5 → N2).',
      criterio: 'Liberado pela professora conforme seu nível',
      url: '/idiomas/atividades/',
      padrao: 'locked'
    }
  ];

  function jGet(k, fb) {
    try {
      const v = localStorage.getItem(k);
      return v == null ? fb : JSON.parse(v);
    } catch (e) { return fb; }
  }

  function todayKey(d) {
    const dt = d || new Date();
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }

  /* Registra presença hoje e calcula sequência de dias (Streak) */
  function registrarStreak() {
    const KEY = 'uniStreakData';
    const st = jGet(KEY, { dias: [], streak: 0 });
    const dias = Array.isArray(st.dias) ? st.dias.slice(-90) : [];
    const hoje = todayKey();
    if (!dias.includes(hoje)) dias.push(hoje);
    const set = new Set(dias);
    let count = 0;
    const cur = new Date();
    for (let i = 0; i < 90; i++) {
      if (set.has(todayKey(cur))) { count++; cur.setDate(cur.getDate() - 1); }
      else break;
    }
    const novo = { dias, streak: count, ultimoDia: hoje };
    try { localStorage.setItem(KEY, JSON.stringify(novo)); } catch (e) {}
    return novo;
  }

  /* Coleta um resumo compacto do localStorage do aluno (para Carteirinha, Medalhas e Professora) */
  function coletarResumoLocal() {
    const azOk = localStorage.getItem('aulaZeroCompleted') === 'true' || localStorage.getItem('aulaZeroPulada') === 'true';
    const mapasRaw = jGet('utopiaMapas1', {}) || {};
    const save = jGet('utopiaSave1', {}) || {};
    const salao = jGet('uniSalaoHistorico', []);
    const flashcards = jGet('uniFlashcards', []);
    const karaokeXP = parseInt(localStorage.getItem('uniKaraokeXP') || '0', 10) || 0;
    const stk = registrarStreak();

    let mapasFeitos = 0, pedras = 0;
    const emAndamento = [];
    /* Bitmask compacto por mapa (1=Água, 2=Fogo, 4=Terra, 8=Ar) — ocupa ~30 bytes no Firestore! */
    const mapasBits = [];

    MAPAS_META.forEach(m => {
      const st = mapasRaw[m.slug] || {};
      const steps = st.steps || {};
      const agua = !!steps[1];
      const fogo = !!steps[2];
      const terra = !!steps[4];
      const ar = !!(st.salao || st.ar || steps[3]);
      const mask = (agua ? 1 : 0) | (fogo ? 2 : 0) | (terra ? 4 : 0) | (ar ? 8 : 0);
      mapasBits.push(mask);
      const p = (agua ? 1 : 0) + (fogo ? 1 : 0) + (terra ? 1 : 0) + (ar ? 1 : 0);
      pedras += p;
      const feito = !!(steps[3] || steps[4] || (save.done && save.done['ja:' + m.slug]));
      if (feito) mapasFeitos++;
      else if (p > 0) emAndamento.push(`🗺️ ${m.nome} (${p}/4 pedras)`);
    });

    const arrSalao = Array.isArray(salao) ? salao : [];
    const salaoPartidas = arrSalao.length;
    const salaoPrecisao = salaoPartidas
      ? Math.round(arrSalao.reduce((acc, x) => acc + (Number(x.precisao) || 0), 0) / salaoPartidas)
      : 0;
    const salaoTempo = salaoPartidas
      ? Number((arrSalao.reduce((acc, x) => acc + (Number(x.tempoMedio) || 0), 0) / salaoPartidas).toFixed(1))
      : 0;

    /* Pontos de atenção leves (máx. 5 itens) para os primeiros 5 min da aula */
    const pontosAtencao = [];
    const errosPalavras = [];
    arrSalao.slice(-6).forEach(x => {
      const listErr = x.errosLista || x.errosItens || x.palavrasErradas;
      if (Array.isArray(listErr)) listErr.forEach(w => { if (w && !errosPalavras.includes(w)) errosPalavras.push(String(w)); });
      if ((Number(x.precisao) || 0) < 80) {
        const label = `${x.nomeJogo || x.jogo || 'Salão'} (${x.precisao || 0}% · ${x.tempoMedio || 0}s)`;
        if (!pontosAtencao.includes(label)) pontosAtencao.push(label);
      }
    });
    if (errosPalavras.length) pontosAtencao.unshift('🎯 Revisar: ' + errosPalavras.slice(0, 4).join(', '));
    emAndamento.slice(0, 2).forEach(m => pontosAtencao.push(m));
    if (!azOk && mapasFeitos === 0) pontosAtencao.push('🗝️ Aula Zero ainda não concluída');

    return {
      azOk,
      mapasFeitos,
      mapasTotal: 12,
      pedras,
      pedrasMax: 48,
      mapasBits,
      salaoPartidas,
      salaoPrecisao,
      salaoTempo,
      karaokeXP,
      flashcards: Array.isArray(flashcards) ? flashcards.length : 0,
      nivel: save.level || 1,
      xp: save.xp || 0,
      carimbos: save.done ? Object.keys(save.done).length : 0,
      streak: stk.streak || 1,
      pontosAtencao: pontosAtencao.slice(0, 5)
    };
  }

  /* 8 Medalhas leves calculadas a partir do resumo */
  function avaliarMedalhas(r) {
    const d = r || coletarResumoLocal();
    return [
      { id:'az',    emo:'🗝️', nome:'Primeiro Pouso',   desc:'Concluiu a Aula Zero',             ok: !!d.azOk },
      { id:'m3',    emo:'🧭', nome:'Viajante Curioso', desc:'Avançou em 3+ Mapas',              ok: (d.mapasFeitos || 0) >= 3 },
      { id:'m6',    emo:'🚅', nome:'Ritmo Shinkansen', desc:'Avançou em 6+ Mapas',              ok: (d.mapasFeitos || 0) >= 6 },
      { id:'m12',   emo:'🏆', nome:'Mestre de Tóquio', desc:'Completou todos os 12 Mapas',      ok: (d.mapasFeitos || 0) >= 12 },
      { id:'salao', emo:'🏮', nome:'Reflexo Afiado',   desc:'80%+ de precisão no Salão',        ok: (d.salaoPartidas || 0) >= 1 && (d.salaoPrecisao || 0) >= 80 },
      { id:'fc',    emo:'🃏', nome:'Caderno Vivo',     desc:'Salvou 10+ Flashcards',            ok: (d.flashcards || 0) >= 10 },
      { id:'kar',   emo:'🎤', nome:'Voz de Utopia',    desc:'Praticou no Karaokê Japonês',      ok: (d.karaokeXP || 0) > 0 },
      { id:'stk',   emo:'🔥', nome:'Foco Constante',   desc:'Estudou 3+ dias seguidos',         ok: (d.streak || 0) >= 3 }
    ];
  }

  /* Calcula estado ('locked' | 'open' | 'done') e progresso (%) de cada habilidade */
  function avaliarHabilidades(resumo, overridesProf, permissoesLegadas) {
    const r = resumo || coletarResumoLocal();
    const ov = overridesProf || {};
    const perm = permissoesLegadas || null;

    return HABILIDADES.map(h => {
      let estado = 'locked';
      let pct = 0;
      let motivo = h.criterio;

      if (h.id === 'chaves') {
        estado = r.azOk ? 'done' : 'open';
        pct = r.azOk ? 100 : 15;
      } else if (h.id === 'kana') {
        estado = 'open';
        pct = Math.min(100, (r.flashcards || 0) * 5);
      } else if (h.id === 'mapas') {
        pct = Math.round(((r.mapasFeitos || 0) / 12) * 100);
        if ((r.mapasFeitos || 0) >= 12) estado = 'done';
        else if (r.azOk || (r.mapasFeitos || 0) > 0 || (perm && perm.mapas)) estado = 'open';
      } else if (h.id === 'salao') {
        pct = Math.min(100, (r.salaoPartidas || 0) * 15);
        if ((r.salaoPartidas || 0) >= 5 && (r.salaoPrecisao || 0) >= 80) estado = 'done';
        else if ((r.mapasFeitos || 0) >= 2 || (r.salaoPartidas || 0) > 0) estado = 'open';
      } else if (h.id === 'karaoke') {
        pct = Math.min(100, Math.round(((r.karaokeXP || 0) / 100) * 100));
        if ((r.karaokeXP || 0) >= 100) estado = 'done';
        else if ((r.salaoPartidas || 0) >= 1 || (r.mapasFeitos || 0) >= 3 || (r.karaokeXP || 0) > 0 || (perm && perm.karaoke)) estado = 'open';
      } else if (h.id === 'avancado') {
        if (perm && perm.bibExcl) estado = 'open';
        pct = estado === 'open' ? 20 : 0;
      }

      /* Regra manual da professora tem prioridade total */
      const regra = ov[h.id];
      if (regra === 'locked') { estado = 'locked'; motivo = 'Reservado pela professora para a próxima etapa'; }
      else if (regra === 'open') { if (estado === 'locked') estado = 'open'; motivo = 'Liberado pela professora'; }
      else if (regra === 'done') { estado = 'done'; pct = 100; motivo = 'Dominada ✓ (confirmado pela professora)'; }

      return Object.assign({}, h, { estado, pct, motivo, regra: regra || 'auto' });
    });
  }

  /* Assinatura leve para só gravar no Firestore quando algo realmente mudou */
  function assinaturaResumo(r) {
    return [r.azOk ? 1 : 0, r.mapasFeitos, r.pedras, (r.mapasBits || []).join(','), r.salaoPartidas, r.salaoPrecisao, r.karaokeXP, r.flashcards, r.nivel, r.xp, r.streak || 0].join('|');
  }

  /* Detecta conquistas/desbloqueios novos desde a última visita para celebração leve */
  function detectarNovidades(avaliadas) {
    const KEY = 'uniHabsVistas';
    const prev = jGet(KEY, null);
    const atual = {};
    const novas = [];
    (avaliadas || []).forEach(h => {
      atual[h.id] = h.estado;
      if (prev) {
        const ant = prev[h.id];
        if (ant === 'locked' && h.estado === 'open') novas.push({ tipo: 'open', h });
        else if (ant && ant !== 'done' && h.estado === 'done') novas.push({ tipo: 'done', h });
      }
    });
    try { localStorage.setItem(KEY, JSON.stringify(atual)); } catch (e) {}
    return novas;
  }

  /* Renderiza a Matriz compacta dos 12 Mapas (💧 Água · 🔥 Fogo · 🌱 Terra · 🌬️ Ar) */
  function renderMatrizHtml(mapasBits, comLink) {
    const bits = Array.isArray(mapasBits) ? mapasBits : [];
    return `<div class="mz-grid">${MAPAS_META.map((m, i) => {
      const mask = Number(bits[i] || 0);
      const a = !!(mask & 1), f = !!(mask & 2), t = !!(mask & 4), ar = !!(mask & 8);
      const tot = (a ? 1 : 0) + (f ? 1 : 0) + (t ? 1 : 0) + (ar ? 1 : 0);
      const tag = comLink ? 'a' : 'div';
      const href = comLink ? ` href="/idiomas/teste/mapas/mapa-aula.html?m=${m.slug}"` : '';
      return `<${tag}${href} class="mz-item${tot === 4 ? ' ok' : ''}">
        <span class="mz-t"><b>${m.num}</b> ${m.emo} ${m.nome}</span>
        <span class="mz-dots" title="Água · Fogo · Terra · Ar">
          <i class="mz-d ag${a ? ' on' : ''}"></i>
          <i class="mz-d fg${f ? ' on' : ''}"></i>
          <i class="mz-d tr${t ? ' on' : ''}"></i>
          <i class="mz-d ar${ar ? ' on' : ''}"></i>
          <small>${tot}/4</small>
        </span>
      </${tag}>`;
    }).join('')}</div>`;
  }

  window.UniHabilidades = {
    MAPAS_META,
    LISTA: HABILIDADES,
    coletarResumoLocal,
    avaliarMedalhas,
    avaliarHabilidades,
    assinaturaResumo,
    detectarNovidades,
    renderMatrizHtml
  };
})();
