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
      descEn: 'Core base before maps: です, じゃないです, ます, ません and ください.',
      criterio: 'Disponível desde o início',
      criterioEn: 'Available from the start',
      url: '/idiomas/japones/aula-zero.html',
      padrao: 'auto'
    },
    {
      id: 'kana',
      num: '02',
      ico: 'あ',
      nome: 'Leitura Kana (Hiragana & Katakana)',
      nomeEn: 'Kana Reading (Hiragana & Katakana)',
      desc: 'Reconhecimento de sons, sílabas e leitura guiada na Biblioteca Livre.',
      descEn: 'Sound recognition, syllables and guided reading in the Open Library.',
      criterio: 'Disponível desde o início',
      criterioEn: 'Available from the start',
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
      descEn: 'Guided roleplay from Airport to Emergency with audio and notebook.',
      criterio: 'Desbloqueia ao concluir a Aula Zero (ou liberação da professora)',
      criterioEn: 'Unlocks after Lesson Zero (or teacher unlock)',
      url: '/idiomas/japones/',
      padrao: 'auto'
    },
    {
      id: 'salao',
      num: '04',
      ico: '🏮',
      nome: 'Reflexo & Escuta no Salão',
      nomeEn: 'Listening & Reflexes in the Hall',
      desc: 'Treino de velocidade e precisão: Kaiten-Zushi, Konbini Express e Caligrafia.',
      descEn: 'Speed and accuracy drills: Kaiten-Zushi, Konbini Express and Calligraphy.',
      criterio: 'Desbloqueia ao avançar em 2+ Mapas (ou liberação da professora)',
      criterioEn: 'Unlocks after 2+ Maps (or teacher unlock)',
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
      descEn: 'Real-time reading with furigana, translation and pronunciation via songs.',
      criterio: 'Desbloqueia ao jogar no Salão ou 3+ Mapas (ou liberação da professora)',
      criterioEn: 'Unlocks after playing in the Hall or 3+ Maps (or teacher unlock)',
      url: '/idiomas/planeta-utopia/salao/karaoke/',
      padrao: 'auto'
    },
    {
      id: 'avancado',
      num: '06',
      ico: '✨',
      nome: 'Biblioteca Exclusiva & Gramática',
      nomeEn: 'Exclusive Library & Grammar',
      desc: 'PDFs, áudios exclusivos da professora e galeria de gramática (N5 → N2).',
      descEn: 'Exclusive teacher PDFs, audio guides and grammar gallery (N5 → N2).',
      criterio: 'Liberado pela professora conforme seu nível',
      criterioEn: 'Unlocked by your teacher according to your level',
      url: '/idiomas/teste/biblioteca-exclusiva/',
      url2: '/idiomas/atividades/',
      label2: '✦ Atividades',
      label2En: '✦ Activities',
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
    const notasCad = jGet('uniCadernoNotas', []);
    const arrNotas = Array.isArray(notasCad) ? notasCad : [];
    const karaokeXP = parseInt(localStorage.getItem('uniKaraokeXP') || '0', 10) || 0;
    const stk = registrarStreak();

    let mapasFeitos = 0, pedras = 0;
    const emAndamento = [];
    /* Bitmask compacto por mapa (1=Água, 2=Fogo, 4=Terra, 8=Ar) — ocupa ~30 bytes no Firestore! */
    const mapasBits = [];

    MAPAS_META.forEach(m => {
      const st = mapasRaw[m.slug] || {};
      const steps = st.steps || {};
      const temNota = arrNotas.some(n => n && n.mapa === m.slug);
      const agua = !!steps[1];
      const fogo = !!steps[2];
      const terra = !!(steps[4] || temNota);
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

  /* Mescla resumo local + remoto sem NUNCA regredir progresso (protege troca de aparelho!) */
  function mesclarResumos(local, remoto) {
    if (!remoto || typeof remoto !== 'object') return local;
    if (!local || typeof local !== 'object') return remoto;
    const bitsL = Array.isArray(local.mapasBits) ? local.mapasBits : [];
    const bitsR = Array.isArray(remoto.mapasBits) ? remoto.mapasBits : [];
    const mapasBits = MAPAS_META.map((_, i) => (Number(bitsL[i] || 0) | Number(bitsR[i] || 0)));
    const pedras = mapasBits.reduce((s, m) => s + ((m & 1) ? 1 : 0) + ((m & 2) ? 1 : 0) + ((m & 4) ? 1 : 0) + ((m & 8) ? 1 : 0), 0);
    const localTemSalao = (local.salaoPartidas || 0) >= (remoto.salaoPartidas || 0) && (local.salaoPartidas || 0) > 0;
    const pontos = (local.salaoPartidas || local.mapasFeitos || local.azOk)
      ? (local.pontosAtencao || [])
      : (Array.isArray(remoto.pontosAtencao) && remoto.pontosAtencao.length ? remoto.pontosAtencao : (local.pontosAtencao || []));

    return {
      azOk: !!(local.azOk || remoto.azOk),
      mapasFeitos: Math.max(local.mapasFeitos || 0, remoto.mapasFeitos || 0),
      mapasTotal: 12,
      pedras: Math.max(pedras, local.pedras || 0, remoto.pedras || 0),
      pedrasMax: 48,
      mapasBits,
      salaoPartidas: Math.max(local.salaoPartidas || 0, remoto.salaoPartidas || 0),
      salaoPrecisao: localTemSalao ? (local.salaoPrecisao || 0) : (remoto.salaoPrecisao || local.salaoPrecisao || 0),
      salaoTempo: localTemSalao ? (local.salaoTempo || 0) : (remoto.salaoTempo || local.salaoTempo || 0),
      karaokeXP: Math.max(local.karaokeXP || 0, remoto.karaokeXP || 0),
      flashcards: Math.max(local.flashcards || 0, remoto.flashcards || 0),
      nivel: Math.max(local.nivel || 1, remoto.nivel || 1),
      xp: Math.max(local.xp || 0, remoto.xp || 0),
      carimbos: Math.max(local.carimbos || 0, remoto.carimbos || 0),
      streak: Math.max(local.streak || 0, remoto.streak || 0),
      pontosAtencao: pontos.slice(0, 5)
    };
  }

  /* Verifica se o resumo mesclado trouxe algum avanço real em relação ao remoto */
  function ehMaisRico(merged, remoto) {
    if (!remoto || typeof remoto !== 'object') {
      /* Se ainda não existe remoto, só grava se o aluno tiver algum progresso real */
      return !!(merged.azOk || merged.mapasFeitos > 0 || merged.pedras > 0 || merged.salaoPartidas > 0 || merged.karaokeXP > 0 || merged.flashcards > 0 || merged.xp > 0);
    }
    return assinaturaResumo(merged) !== assinaturaResumo(remoto);
  }

  /* 8 Medalhas leves calculadas a partir do resumo */
  function avaliarMedalhas(r, lang) {
    const d = r || coletarResumoLocal();
    const en = lang === 'en';
    return [
      { id:'az',    emo:'🗝️', nome: en ? 'First Landing' : 'Primeiro Pouso',     desc: en ? 'Completed Lesson Zero' : 'Concluiu a Aula Zero',                ok: !!d.azOk },
      { id:'m3',    emo:'🧭', nome: en ? 'Curious Traveler' : 'Viajante Curioso', desc: en ? 'Progressed in 3+ Maps' : 'Avançou em 3+ Mapas',                 ok: (d.mapasFeitos || 0) >= 3 },
      { id:'m6',    emo:'🚅', nome: en ? 'Shinkansen Pace' : 'Ritmo Shinkansen',  desc: en ? 'Progressed in 6+ Maps' : 'Avançou em 6+ Mapas',                 ok: (d.mapasFeitos || 0) >= 6 },
      { id:'m12',   emo:'🏆', nome: en ? 'Tokyo Master' : 'Mestre de Tóquio',     desc: en ? 'Completed all 12 Maps' : 'Completou todos os 12 Mapas',         ok: (d.mapasFeitos || 0) >= 12 },
      { id:'salao', emo:'🏮', nome: en ? 'Sharp Reflex' : 'Reflexo Afiado',       desc: en ? '80%+ accuracy in the Hall' : '80%+ de precisão no Salão',       ok: (d.salaoPartidas || 0) >= 1 && (d.salaoPrecisao || 0) >= 80 },
      { id:'fc',    emo:'🃏', nome: en ? 'Living Notebook' : 'Caderno Vivo',      desc: en ? 'Saved 10+ Flashcards' : 'Salvou 10+ Flashcards',                ok: (d.flashcards || 0) >= 10 },
      { id:'kar',   emo:'🎤', nome: en ? 'Voice of Utopia' : 'Voz de Utopia',     desc: en ? 'Practiced in Karaoke' : 'Praticou no Karaokê Japonês',          ok: (d.karaokeXP || 0) > 0 },
      { id:'stk',   emo:'🔥', nome: en ? 'Steady Focus' : 'Foco Constante',       desc: en ? '3+ day study streak' : 'Estudou 3+ dias seguidos',              ok: (d.streak || 0) >= 3 }
    ];
  }

  /* Calcula estado ('locked' | 'open' | 'done') e progresso (%) de cada habilidade */
  function avaliarHabilidades(resumo, overridesProf, permissoesLegadas, lang) {
    const r = resumo || coletarResumoLocal();
    const ov = overridesProf || {};
    const perm = permissoesLegadas || null;
    const en = lang === 'en';

    return HABILIDADES.map(h => {
      let estado = 'locked';
      let pct = 0;
      let motivo = en ? (h.criterioEn || h.criterio) : h.criterio;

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
      if (regra === 'locked') { estado = 'locked'; motivo = en ? 'Reserved by your teacher for the next stage' : 'Reservado pela professora para a próxima etapa'; }
      else if (regra === 'open') { if (estado === 'locked') estado = 'open'; motivo = en ? 'Unlocked by your teacher' : 'Liberado pela professora'; }
      else if (regra === 'done') { estado = 'done'; pct = 100; motivo = en ? 'Mastered ✓ (confirmed by your teacher)' : 'Dominada ✓ (confirmado pela professora)'; }

      return Object.assign({}, h, { estado, pct, motivo, regra: regra || 'auto' });
    });
  }

  /* Assinatura leve para só gravar no Firestore quando algo realmente mudou */
  function assinaturaResumo(r) {
    if (!r) return '';
    return [r.azOk ? 1 : 0, r.mapasFeitos || 0, r.pedras || 0, (r.mapasBits || []).join(','), r.salaoPartidas || 0, r.salaoPrecisao || 0, r.karaokeXP || 0, r.flashcards || 0, r.nivel || 1, r.xp || 0, r.streak || 0].join('|');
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
      const href = comLink ? ` href="/idiomas/japones/mapa-aula.html?m=${m.slug}"` : '';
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

  /* Gera uma sugestão prática de acompanhamento para a professora bater o olho antes da aula */
  function gerarSugestaoAcompanhamento(aluno) {
    const a = aluno || {};
    const r = a.resumo || null;
    const nMat = (a.material || []).filter(m => m && m.t).length;
    const nFeitos = (a.feitos || []).length;
    const dicas = [];

    if (a.tarefa && a.tarefaFeita === a.tarefa) {
      dicas.push('Tarefa marcada como feita — corrigir no início e passar próximo passo.');
    } else if (a.tarefa && a.tarefaFeita !== a.tarefa) {
      dicas.push('Tarefa ainda em aberto — retomar juntos na aula.');
    }

    if (r) {
      if (Array.isArray(r.pontosAtencao) && r.pontosAtencao.length) {
        dicas.push('Ponto de atenção: ' + r.pontosAtencao[0]);
      }
      if (!r.azOk && (r.mapasFeitos || 0) === 0) {
        dicas.push('Começar pela Aula Zero (5 chaves).');
      } else if ((r.mapasFeitos || 0) >= 2 && !(a.habilidades && a.habilidades.salao === 'open')) {
        dicas.push('Pronto para ativar 🏮 Salão para ganhar velocidade.');
      } else if ((r.salaoPartidas || 0) >= 2 && (r.salaoPrecisao || 0) >= 85 && !(a.habilidades && a.habilidades.karaoke === 'open')) {
        dicas.push('Ótima precisão no Salão (' + r.salaoPrecisao + '%) — vale liberar 🎤 Karaokê.');
      } else if ((r.mapasFeitos || 0) > 0 && (r.mapasFeitos || 0) < 12) {
        const prox = MAPAS_META[r.mapasFeitos];
        if (prox) dicas.push(`Próximo mapa natural: ${prox.num} ${prox.emo} ${prox.nome}.`);
      }
    } else if (nMat > 0 && nFeitos < nMat) {
      dicas.push(`Faltam ${nMat - nFeitos} de ${nMat} materiais enviados.`);
    } else {
      dicas.push('Definir nível e missão inicial desta viagem para orientar a trilha.');
    }

    return dicas.slice(0, 2).join(' · ');
  }

  const NIVEIS_PROF = [
    'Iniciante · Viagem',
    'JLPT N5',
    'JLPT N4',
    'JLPT N3',
    'JLPT N2',
    'Conversação'
  ];

  window.UniHabilidades = {
    MAPAS_META,
    LISTA: HABILIDADES,
    NIVEIS_PROF,
    coletarResumoLocal,
    mesclarResumos,
    ehMaisRico,
    avaliarMedalhas,
    avaliarHabilidades,
    assinaturaResumo,
    detectarNovidades,
    renderMatrizHtml,
    gerarSugestaoAcompanhamento
  };
})();
