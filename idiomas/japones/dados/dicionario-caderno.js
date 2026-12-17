(function(){
'use strict';


/* Vocabulário base offline (Aula Zero + palavras curinga) */
const BASE_WORDS = [
  { id:'tookyoo', k:'とうきょう', h:'<ruby>東京<rt>とうきょう</rt></ruby>', r:'Tōkyō', pt:'Tóquio', tip:'Capital do Japão. Vogal longa: tooo-kyooo.', mapa:'aulazero' },
  { id:'ocha', k:'おちゃ', h:'お<ruby>茶<rt>ちゃ</rt></ruby>', r:'ocha', pt:'chá', tip:'No Japão, chá verde (おちゃ) costuma ser servido como cortesia.', mapa:'aulazero' },
  { id:'kippu', k:'きっぷ', h:'<ruby>切符<rt>きっぷ</rt></ruby>', r:'kippu', pt:'bilhete / passagem', tip:'Pausa curta no っ: ki-ppu.', mapa:'aulazero' },
  { id:'sakana', k:'さかな', h:'<ruby>魚<rt>さかな</rt></ruby>', r:'sakana', pt:'peixe', tip:'Útil para avisar restrições: さかなは たべません.', mapa:'aulazero' },
  { id:'onigiri', k:'おにぎり', r:'onigiri', pt:'bolinho de arroz', tip:'O lanche mais famoso e prático de qualquer konbini.', mapa:'aulazero' },
  { id:'mizu', k:'みず', h:'<ruby>水<rt>みず</rt></ruby>', r:'mizu', pt:'água', tip:'Água costuma ser gratuita nos restaurantes japoneses.', mapa:'aulazero' },
  { id:'desu', k:'です', r:'desu', pt:'é / sou (educado)', tip:'Chave 01: fecha a frase afirmando com educação.', mapa:'aulazero' },
  { id:'janaidesu', k:'じゃないです', r:'janai desu', pt:'não é (educado)', tip:'Chave 02: nega com educação (entre amigos, vira じゃない).', mapa:'aulazero' },
  { id:'masu', k:'ます', r:'masu', pt:'ação educada', tip:'Chave 03: fecha verbos no presente/futuro (いきます, のみます).', mapa:'aulazero' },
  { id:'masen', k:'ません', r:'masen', pt:'não (ação)', tip:'Chave 04: negativo de ます (たべません, いりません, わかりません).', mapa:'aulazero' },
  { id:'kudasai', k:'ください', r:'kudasai', pt:'por favor (me dê)', tip:'Chave 05: palavra mágica de qualquer balcão.', mapa:'aulazero' }
];

const dictById = new Map();
const dictByKana = new Map();

function registrarPalavra(w, mapaFallback){
  if(!w || !w.k) return;
  const item = {
    id: w.id || w.k,
    k: w.k,
    h: w.h || w.k,
    r: w.r || '',
    pt: w.pt || '',
    tip: w.tip || '',
    ic: w.ic || '✨',
    mapa: w.mapa || mapaFallback || 'geral'
  };
  dictById.set(item.id, item);
  dictByKana.set(item.k, item);
}

BASE_WORDS.forEach(w => registrarPalavra(w, 'aulazero'));

function indexarAulas(){
  const aulas = window.AULAS || {};
  Object.keys(aulas).forEach(slug => {
    const a = aulas[slug];
    if(a && Array.isArray(a.words)){
      a.words.forEach(w => registrarPalavra(w, slug));
    }
  });
}

function fala(t){
  try{
    if(!window.speechSynthesis || !t) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'ja-JP'; u.rate = 0.88;
    const v = window.vozJa ? window.vozJa() : speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang));
    if(v) u.voice = v;
    window.__uttr = u;
    setTimeout(()=>{ try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){} }, 40);
  }catch(e){}
}

/* ---------- Caderno oficial (um só) ----------
   As palavras salvas viram linhas "・palavra (romaji) — significado" numa nota por mapa
   no Caderno de Unir Versos (window.UniCaderno, de /caderno-dados.js). A nota do mapa é a
   mesma que as aulas antigas usavam (chave uniNotaMapa_<mapa>), então nada se perde. */
function cad(){ const C = window.UniCaderno; return (C && typeof C.nova === 'function') ? C : null; }
function garantirCaderno(fn){
  if(cad()) return fn();
  let sc = document.getElementById('uni-cad-dados');
  if(!sc){ sc = document.createElement('script'); sc.id = 'uni-cad-dados'; sc.src = '/caderno-dados.js?v=8'; document.head.appendChild(sc); }
  sc.addEventListener('load', () => { if(cad()) fn(); });
}
function tituloMapa(slug){
  const a = (window.AULAS || {})[slug];
  if(slug === 'aulazero') return 'Aula Zero · palavras';
  const fixo = Object.keys(MAPA_POR_TITULO).find(t => MAPA_POR_TITULO[t] === slug); if(!a && fixo) return fixo;
  return a ? `Mapa ${a.num} · ${a.titulo}` : ('Mapa · ' + slug);
}
function notaDoMapa(slug, criar){
  const C = cad(); if(!C) return null;
  const K = 'uniNotaMapa_' + slug; let id = null;
  try{ id = localStorage.getItem(K); }catch(e){}
  let n = id && C.obter(id);
  if(n && n.del) n = null;
  if(!n){ /* outro aparelho: a nota já veio da conta, só falta o atalho local. Acha pelo título do mapa */
    const t0 = tituloMapa(slug); n = C.vivas().find(v => (v.t || '').trim() === t0) || null;
    if(n){ try{ localStorage.setItem(K, n.id); }catch(e){} }
  }
  if(!n && criar){
    n = C.nova();
    try{ localStorage.setItem(K, n.id); }catch(e){}
    const t = tituloMapa(slug);
    C.atualizar(n.id, { t: t, x: t + '\n\nPalavras:\n', mp: 1 }); /* mp: nota de mapa criada já com o aviso de que a professora vê */
    n = C.obter(n.id);
  }
  return n || null;
}
/* aluno de aula particular: as notas de mapa NOVAS ficam visíveis para a professora (a tela avisa).
   As antigas (sem mp) continuam como estavam, e quem desligar no Caderno (sp:false) continua desligado. */
function mostraMapas(){
  const C = cad(); if(!C || !C.prof || !C.prof.disponivel()) return;
  document.body.classList.add('tem-prof');
  C.vivas().forEach(n => { if(n.mp && n.sp === undefined) C.atualizar(n.id, { sp: true }); });
}
function slugsComNota(){
  const out = [];
  try{ for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if(k && k.indexOf('uniNotaMapa_') === 0) out.push(k.slice(12)); } }catch(e){}
  const C = cad(); /* notas de mapas que vieram da conta (outro aparelho) */
  if(C) C.vivas().forEach(n => {
    const t = (n.t || '').trim();
    const s = t === 'Aula Zero · palavras' ? 'aulazero' : MAPA_POR_TITULO[t];
    if(s && out.indexOf(s) < 0) out.push(s);
  });
  return out;
}
/* os mesmos títulos de tituloMapa(): a página da trilha não carrega as aulas */
const MAPA_POR_TITULO = { 'Mapa 01 · Aeroporto':'aeroporto','Mapa 02 · Sinalização':'sinalizacao','Mapa 03 · Trens':'trens','Mapa 04 · Hotel':'hotel','Mapa 05 · Konbini':'kombini','Mapa 06 · Restaurante':'restaurante','Mapa 07 · Apresentação':'apresentacao','Mapa 08 · Horas':'horas','Mapa 09 · Planos':'planos','Mapa 10 · Compras':'compras','Mapa 11 · Roupas':'roupas','Mapa 12 · Emergência':'emergencia' };
const RE_LINHA = /^・(.+?)(?: \((.+?)\))? — (.*)$/;
function lerDeck(){
  const C = cad(); if(!C) return [];
  const deck = [];
  slugsComNota().forEach(slug => {
    const n = notaDoMapa(slug, false); if(!n) return;
    String(n.x || '').split('\n').forEach(l => {
      const m = l.match(RE_LINHA); if(!m) return;
      const w = dictByKana.get(m[1]);
      deck.push({ id: w ? w.id : ('w-' + m[1]), mapa: slug, frente: m[1], html: w ? w.h : m[1], romaji: m[2] || '', verso: m[3] || '', dica: w ? w.tip : '' });
    });
  });
  return deck;
}
function linhaDe(card){ return `・${card.frente}${card.romaji ? ' (' + card.romaji + ')' : ''} — ${card.verso}`; }
function tem(id){
  return lerDeck().some(x => x.id === id || x.frente === id);
}
function salvar(w){
  if(!w) return false;
  const card = { mapa: w.mapa || 'geral', frente: w.k || w.frente, romaji: w.r || w.romaji || '', verso: w.pt || w.verso || '' };
  if(!card.frente) return false;
  if(cad() && lerDeck().some(x => x.frente === card.frente && x.mapa === card.mapa)) return false;
  garantirCaderno(() => {
    const C = cad(); const n = notaDoMapa(card.mapa, true); if(!n) return;
    let x = String(n.x || '');
    if(x.split('\n').some(l => { const m = l.match(RE_LINHA); return m && m[1] === card.frente; })) return;
    if(x.indexOf('Palavras:') < 0) x = x.replace(/\s*$/, '') + '\n\nPalavras:';
    C.atualizar(n.id, { x: x.replace(/\s*$/, '') + '\n' + linhaDe(card) + '\n' });
    mostraMapas();
    try{ C.agora(); }catch(e){}
    atualizarContadores();
  });
  return true;
}
function remover(id){
  const C = cad(); if(!C) return;
  const card = lerDeck().find(x => x.id === id || x.frente === id); if(!card) return;
  const n = notaDoMapa(card.mapa, false); if(!n) return;
  const x = String(n.x || '').split('\n').filter(l => { const m = l.match(RE_LINHA); return !(m && m[1] === card.frente); }).join('\n');
  C.atualizar(n.id, { x: x });
  try{ C.agora(); }catch(e){}
  atualizarContadores();
}
function abrirNoCaderno(slug){
  const n = slug ? notaDoMapa(slug, false) : null;
  const F = window.UniCadernoFlutuante;
  if(F){ if(n && F.abrirNota) F.abrirNota(n.id); else F.abrir(); }
  else location.href = '/idiomas/caderno/';
}
function atualizarContadores(){
  const n = lerDeck().length;
  document.querySelectorAll('[data-unicad-count]').forEach(el => { el.textContent = String(n); });
}

function injetarCSS(){
  if(document.getElementById('unicad-css')) return;
  const s = document.createElement('style');
  s.id = 'unicad-css';
  s.textContent = `
    .unicad-word{
      border-bottom:2px dotted #c24460; cursor:pointer; border-radius:4px;
      padding:0 2px; transition:background .15s;
    }
    .unicad-word:hover{background:#fcecef}
    .unicad-bg{
      position:fixed; inset:0; z-index:999; background:rgba(56,43,54,.46);
      backdrop-filter:blur(4px); display:grid; place-items:center; padding:16px;
      font-family:"Zen Maru Gothic",system-ui,sans-serif; color:#382b36;
    }
    .unicad-modal{
      width:min(490px,100%); background:#fffcf9; border:1.5px solid rgba(56,43,54,.12);
      border-radius:26px; padding:22px; box-shadow:0 22px 50px rgba(56,43,54,.24);
      display:grid; gap:14px; max-height:88vh; overflow:auto;
      animation:unicadPop .2s ease-out;
    }
    @keyframes unicadPop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
    .unicad-head{display:flex; justify-content:space-between; align-items:center; gap:8px}
    .unicad-tag{font-size:11.5px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; color:#4f745b}
    .unicad-close{border:1.5px solid rgba(56,43,54,.12); background:#fff; border-radius:999px; padding:5px 13px; font-weight:700; cursor:pointer; font-size:13px}
    .unicad-jp{font-size:28px; font-weight:800; line-height:1.25}
    .unicad-ro{color:#726470; font-size:14px; font-weight:600; display:none}
    body.ver-ro .unicad-ro{display:block}
    .unicad-pt{font-size:18px; font-weight:800; color:#c24460}
    .unicad-tip{background:#eaf3ec; color:#2f4a35; border-radius:14px; padding:10px 14px; font-size:14px; margin:0}
    .unicad-actions{display:flex; flex-wrap:wrap; gap:8px; margin-top:2px}
    .unicad-btn{
      border:1.5px solid rgba(56,43,54,.12); background:#fff; color:#382b36; border-radius:999px;
      padding:9px 16px; font-weight:700; font-size:13.5px; cursor:pointer; min-height:40px;
      display:inline-flex; align-items:center; justify-content:center; gap:6px; transition:.15s;
    }
    .unicad-btn:hover{transform:translateY(-1px)}
    .unicad-btn.pri{background:#4f745b; border-color:#4f745b; color:#fff}
    .unicad-btn.rose{background:#c24460; border-color:#c24460; color:#fff}
    .unicad-btn.saved{background:#eaf3ec; border-color:#4f745b; color:#2f4a35}
    .unicad-btn.del{background:#fff; border-color:#f2cfd7; color:#c24460; padding:4px 10px; min-height:30px; font-size:12px}

    /* Abas do Caderno */
    .unicad-tabs{display:flex; gap:6px}
    .unicad-tab{
      flex:1; border:1.5px solid rgba(56,43,54,.10); background:#fff; border-radius:999px;
      padding:7px 12px; font-weight:700; font-size:13px; color:#726470; cursor:pointer;
    }
    .unicad-tab.on{background:#4f745b; border-color:#4f745b; color:#fff}

    /* Flip 3D no modo Estudar */
    .unicad-stage{perspective:1000px}
    .unicad-card3d{
      position:relative; width:100%; min-height:215px; transform-style:preserve-3d;
      transition:transform .52s cubic-bezier(.34,1.35,.64,1); cursor:pointer;
    }
    .unicad-card3d.flipped{transform:rotateY(180deg)}
    .unicad-face{
      position:absolute; inset:0; backface-visibility:hidden; border-radius:22px; padding:20px;
      display:grid; align-content:space-between; border:1.5px solid rgba(56,43,54,.12);
      box-shadow:0 12px 26px rgba(56,43,54,.10);
    }
    .unicad-front{background:linear-gradient(155deg,#fff 0%,#fdf4ef 100%)}
    .unicad-back{background:linear-gradient(155deg,#eaf3ec 0%,#fff 100%); border-color:rgba(79,116,91,.35); transform:rotateY(180deg)}
    .unicad-fmeta{display:flex; justify-content:space-between; font-size:11.5px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; color:#726470}
    .unicad-fmain{text-align:center}
    .unicad-fjp{font-size:28px; font-weight:800; line-height:1.25}
    .unicad-fpt{font-size:21px; font-weight:800; color:#4f745b}
    .unicad-ftip{font-size:13.5px; color:#726470; margin-top:4px}
    .unicad-ffoot{display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:700; color:#726470}
    .unicad-srs{display:grid; grid-template-columns:1fr 1fr; gap:8px}

    /* Lista compacta */
    .unicad-list{display:grid; gap:8px; max-height:46vh; overflow:auto}
    .unicad-row{
      border:1.5px solid rgba(56,43,54,.10); border-radius:16px; padding:10px 14px;
      background:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;
    }
    .unicad-row strong{font-size:17px; display:block}
    .unicad-row span{font-size:13px; color:#726470}
  `;
  document.head.appendChild(s);
}

function fecharModal(){
  const ex = document.getElementById('unicad-overlay');
  if(ex){
    if(ex.__keyHandler) document.removeEventListener('keydown', ex.__keyHandler);
    ex.remove();
  }
}

function buscar(ref){
  indexarAulas();
  if(!ref) return null;
  if(typeof ref === 'object') return ref;
  return dictById.get(ref) || dictByKana.get(ref) || null;
}

function getListaMapa(w){
  const aulas = window.AULAS || {};
  if(w && w.mapa && aulas[w.mapa] && Array.isArray(aulas[w.mapa].words)){
    return aulas[w.mapa].words.map(x => dictById.get(x.id) || x);
  }
  return [];
}

function abrirPalavra(ref, opts){
  injetarCSS();
  const w = buscar(ref);
  if(!w) return;
  fecharModal();
  const lista = (opts && Array.isArray(opts.lista) && opts.lista.length) ? opts.lista : getListaMapa(w);
  const pos = lista.findIndex(x => x.id === w.id || x.k === w.k);
  const temNav = lista.length > 1 && pos >= 0;
  const salvo = tem(w.id);
  const bg = document.createElement('div');
  bg.id = 'unicad-overlay';
  bg.className = 'unicad-bg';
  bg.innerHTML = `
    <div class="unicad-modal" role="dialog" aria-label="Dicionário offline">
      <div class="unicad-head">
        <span class="unicad-tag">📖 Dicionário · ${w.mapa === 'aulazero' ? 'Aula Zero' : (((window.AULAS||{})[w.mapa]||{}).titulo || w.mapa)}${temNav ? ` (${pos+1}/${lista.length})` : ''}</span>
        <button type="button" class="unicad-close" id="unicadClose">Fechar</button>
      </div>
      <div>
        <div class="unicad-jp" lang="ja">${w.h || w.k}</div>
        ${w.r ? `<div class="unicad-ro">${w.r}</div>` : ''}
      </div>
      <div class="unicad-pt">${w.pt}</div>
      ${w.tip ? `<p class="unicad-tip">💡 ${w.tip}</p>` : ''}
      <div class="unicad-actions">
        <button type="button" class="unicad-btn" id="unicadOuvir">🔊 Ouvir</button>
        <button type="button" class="unicad-btn ${salvo?'saved':'pri'}" id="unicadSalvar">
          ${salvo ? '✓ Já está nos seus Flashcards' : '📒 + Salvar no Caderno'}
        </button>
      </div>
      ${temNav ? `
        <div style="display:flex; justify-content:space-between; gap:8px; padding-top:6px; border-top:1px solid rgba(56,43,54,.08)">
          <button type="button" class="unicad-btn" id="unicadPrev" style="min-height:36px; padding:6px 14px; font-size:13px">← Anterior</button>
          <button type="button" class="unicad-btn" id="unicadNext" style="min-height:36px; padding:6px 14px; font-size:13px">Próxima →</button>
        </div>` : ''}
    </div>`;
  const onKey = e => {
    if(e.key === 'Escape'){ fecharModal(); return; }
    if(!temNav) return;
    if(e.key === 'ArrowLeft'){ abrirPalavra(lista[(pos - 1 + lista.length) % lista.length], { ...opts, lista }); }
    else if(e.key === 'ArrowRight'){ abrirPalavra(lista[(pos + 1) % lista.length], { ...opts, lista }); }
  };
  bg.__keyHandler = onKey;
  document.addEventListener('keydown', onKey);
  bg.onclick = e => { if(e.target === bg) fecharModal(); };
  document.body.appendChild(bg);
  document.getElementById('unicadClose').onclick = fecharModal;
  document.getElementById('unicadOuvir').onclick = () => fala(w.k);
  if(temNav){
    document.getElementById('unicadPrev').onclick = () => abrirPalavra(lista[(pos - 1 + lista.length) % lista.length], { ...opts, lista });
    document.getElementById('unicadNext').onclick = () => abrirPalavra(lista[(pos + 1) % lista.length], { ...opts, lista });
  }
  const btnS = document.getElementById('unicadSalvar');
  btnS.onclick = () => {
    if(!tem(w.id)){
      salvar(w);
      btnS.className = 'unicad-btn saved';
      btnS.textContent = '✓ Salvo! Virou Flashcard';
      fala(w.k);
      if(opts && typeof opts.onSave === 'function') opts.onSave(w);
    }
  };
  fala(w.k);
}

function abrirMeuCaderno(tabInicial){
  injetarCSS();
  fecharModal();
  const deck = lerDeck();
  const state = {
    tab: tabInicial || 'estudar',
    fila: [...deck],
    dominados: 0,
    virado: false
  };

  const bg = document.createElement('div');
  bg.id = 'unicad-overlay';
  bg.className = 'unicad-bg';
  bg.onclick = e => { if(e.target === bg) fecharModal(); };
  document.body.appendChild(bg);

  function renderModal(){
    const total = lerDeck().length;
    let bodyHtml = '';
    if(total === 0){
      bodyHtml = `<p style="margin:0; font-size:14.5px; color:#726470">Seu caderno ainda está vazio. Toque em qualquer palavra sublinhada nas aulas para criar seu primeiro flashcard!</p>`;
    } else if(state.tab === 'estudar'){
      if(state.fila.length === 0){
        bodyHtml = `
          <div style="text-align:center; padding:18px 8px; display:grid; gap:12px">
            <div style="font-size:36px">🎉</div>
            <strong style="font-size:19px; color:#4f745b">Revisão concluída! (${state.dominados} flashcards dominados)</strong>
            <span style="font-size:13.5px; color:#726470">Ótimo treino! Volte sempre antes de entrar no próximo mapa.</span>
            <div><button type="button" class="unicad-btn pri" id="unicadReestudar">↺ Revisar novamente</button></div>
          </div>`;
      } else {
        const c = state.fila[0];
        bodyHtml = `
          <div style="display:flex; justify-content:space-between; font-size:12.5px; font-weight:700; color:#726470">
            <span>Restam ${state.fila.length} na fila</span>
            <span>✓ Dominados: ${state.dominados}</span>
          </div>
          <div class="unicad-stage">
            <div class="unicad-card3d ${state.virado?'flipped':''}" id="unicadCard3d">
              <div class="unicad-face unicad-front">
                <div class="unicad-fmeta"><span>🌱 ${c.mapa || 'caderno'}</span><span>Frente</span></div>
                <div class="unicad-fmain">
                  <div class="unicad-fjp" lang="ja">${c.html && c.html.includes('<ruby>') ? c.html : escHtml(c.frente)}</div>
                  ${c.romaji ? `<div class="unicad-ro" style="margin-top:4px">${escHtml(c.romaji)}</div>` : ''}
                </div>
                <div class="unicad-ffoot">
                  <button type="button" class="unicad-btn" style="padding:4px 11px; min-height:30px; font-size:12px" id="unicadFcOuvir">🔊 Ouvir</button>
                  <span>Toque para virar ↻</span>
                </div>
              </div>
              <div class="unicad-face unicad-back">
                <div class="unicad-fmeta"><span>🌱 Verso</span><span>${c.mapa || 'caderno'}</span></div>
                <div class="unicad-fmain">
                  <div class="unicad-fpt">${c.verso}</div>
                  ${c.dica ? `<div class="unicad-ftip">💡 ${c.dica}</div>` : ''}
                </div>
                <div class="unicad-ffoot"><span>Avalie abaixo</span><span>Virar ↻</span></div>
              </div>
            </div>
          </div>
          <div class="unicad-srs">
            <button type="button" class="unicad-btn" id="unicadDeNovo">↻ Revisar de novo</button>
            <button type="button" class="unicad-btn pri" id="unicadJaSei">✓ Já sei!</button>
          </div>`;
      }
    } else {
      const lista = lerDeck();
      bodyHtml = `
        <div class="unicad-list" id="unicadLista">
          ${lista.map(c => `
            <div class="unicad-row">
              <div>
                <strong lang="ja">${c.html && c.html.includes('<ruby>') ? c.html : escHtml(c.frente)}</strong>
                <span>${escHtml(c.verso)}${c.romaji ? ' · ' + escHtml(c.romaji) : ''}</span>
              </div>
              <div style="display:flex; gap:6px; align-items:center">
                <button type="button" class="unicad-btn" style="padding:4px 10px; min-height:30px; font-size:12px" data-say="${escHtml(c.frente)}">🔊</button>
                <button type="button" class="unicad-btn del" data-del="${escHtml(c.id)}" title="Remover">✕</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    bg.innerHTML = `
      <div class="unicad-modal" role="dialog" aria-label="Caderno e Flashcards">
        <div class="unicad-head">
          <span class="unicad-tag">🌱 Minhas palavras (${total})</span>
          <span style="display:flex;gap:6px"><button type="button" class="unicad-close" id="unicadAbrirCad">📒 Abrir no Caderno</button><button type="button" class="unicad-close" id="unicadClose">Fechar</button></span>
        </div>
        ${total > 0 ? `
          <div class="unicad-tabs">
            <button type="button" class="unicad-tab ${state.tab==='estudar'?'on':''}" data-utab="estudar">🎴 Estudar (Flip 3D)</button>
            <button type="button" class="unicad-tab ${state.tab==='lista'?'on':''}" data-utab="lista">📋 Lista (${total})</button>
          </div>` : ''}
        ${bodyHtml}
      </div>`;

    document.getElementById('unicadClose').onclick = fecharModal;
    document.getElementById('unicadAbrirCad').onclick = () => { fecharModal(); abrirNoCaderno((new URLSearchParams(location.search)).get('m')); };
    bg.querySelectorAll('[data-utab]').forEach(b => {
      b.onclick = () => { state.tab = b.dataset.utab; state.virado = false; renderModal(); };
    });

    const card3d = document.getElementById('unicadCard3d');
    if(card3d){
      card3d.onclick = e => {
        if(e.target.closest('#unicadFcOuvir')) return;
        state.virado = !state.virado;
        card3d.classList.toggle('flipped', state.virado);
      };
      document.getElementById('unicadFcOuvir').onclick = e => { e.stopPropagation(); fala(state.fila[0].frente); };
      document.getElementById('unicadDeNovo').onclick = () => {
        const atual = state.fila.shift();
        state.fila.push(atual);
        state.virado = false;
        renderModal();
      };
      document.getElementById('unicadJaSei').onclick = () => {
        state.fila.shift();
        state.dominados++;
        state.virado = false;
        renderModal();
      };
    }
    const reest = document.getElementById('unicadReestudar');
    if(reest){
      reest.onclick = () => { state.fila = [...lerDeck()]; state.dominados = 0; state.virado = false; renderModal(); };
    }
    const listaEl = document.getElementById('unicadLista');
    if(listaEl){
      listaEl.onclick = e => {
        const sBtn = e.target.closest('[data-say]');
        if(sBtn){ fala(sBtn.dataset.say); return; }
        const dBtn = e.target.closest('[data-del]');
        if(dBtn){ remover(dBtn.dataset.del); state.fila = state.fila.filter(x => x.id !== dBtn.dataset.del); renderModal(); }
      };
    }
  }

  renderModal();
}

function ativarDelegacao(root){
  injetarCSS();
  const el = root || document;
  if(el.__unicadBound) return;
  el.__unicadBound = true;
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-word-id],[data-word-jp]');
    if(!t) return;
    abrirPalavra(t.dataset.wordId || t.dataset.wordJp);
  });
}

/* Seguro com <ruby>...</ruby> e tags HTML: nunca quebra nem sublinha dentro de <rt> */
function decorarTexto(html, mapaSlug){
  indexarAulas();
  let out = String(html || '');
  const aula = (window.AULAS && mapaSlug) ? window.AULAS[mapaSlug] : null;
  const lista = aula && Array.isArray(aula.words) ? aula.words : Array.from(dictById.values());
  const ordenadas = [...lista].sort((a,b) => (b.h||b.k||'').length - (a.h||a.k||'').length);

  /* 1. Primeiro envolve ocorrências exatas de w.h que contêm <ruby> */
  const placeholders = [];
  const guardar = (spanHtml) => {
    const token = `__UNICAD_${placeholders.length}__`;
    placeholders.push(spanHtml);
    return token;
  };

  ordenadas.forEach(w => {
    if(w.h && w.h.includes('<ruby>') && out.includes(w.h)){
      out = out.split(w.h).join(guardar(`<span class="unicad-word" data-word-id="${w.id}">${w.h}</span>`));
    }
  });

  /* 2. Depois envolve palavras em kana apenas em segmentos de texto fora de tags e de <ruby> */
  const partes = out.split(/(<ruby>[\s\S]*?<\/ruby>|<[^>]+>)/g);
  for(let i = 0; i < partes.length; i++){
    if(partes[i].startsWith('<')) continue;
    let seg = partes[i];
    ordenadas.forEach(w => {
      if(!w.k || w.k.length < 2) return;
      if(seg.includes(w.k)){
        seg = seg.split(w.k).join(guardar(`<span class="unicad-word" data-word-id="${w.id}">${w.k}</span>`));
      }
    });
    partes[i] = seg;
  }
  out = partes.join('');
  placeholders.forEach((val, idx) => { out = out.split(`__UNICAD_${idx}__`).join(val); });
  return out;
}

window.UniPalavras = {
  abrirNoCaderno,
  indexarAulas, registrarPalavra, buscar, abrirPalavra, abrirMeuCaderno,
  salvar, remover, tem, listar: lerDeck, ativarDelegacao, decorarTexto, atualizarContadores
};

garantirCaderno(() => { const C = cad(); if(C && C.on) C.on(t => { if(t === 'remoto') atualizarContadores(); if(t === 'remoto' || t === 'prof') mostraMapas(); }); mostraMapas(); });
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', () => { indexarAulas(); ativarDelegacao(document); atualizarContadores(); garantirCaderno(atualizarContadores); });
} else {
  indexarAulas(); ativarDelegacao(document); atualizarContadores(); garantirCaderno(atualizarContadores);
}
})();
