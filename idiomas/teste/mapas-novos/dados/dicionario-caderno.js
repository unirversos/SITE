(function(){
'use strict';

const KEY_FC = 'testeMapasNovos_cartas';
const KEY_NOTAS = 'testeMapasNovos_notas';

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
    const v = speechSynthesis.getVoices().find(x => /^ja/i.test(x.lang));
    if(v) u.voice = v;
    window.__uttr = u;
    setTimeout(()=>{ try{ speechSynthesis.resume(); speechSynthesis.speak(u); }catch(e){} }, 40);
  }catch(e){}
}

function lerDeck(){
  try{ return JSON.parse(localStorage.getItem(KEY_FC) || '[]'); }catch(e){ return []; }
}
function gravarDeck(lista){
  try{ localStorage.setItem(KEY_FC, JSON.stringify(lista)); }catch(e){}
  atualizarContadores();
}
function tem(id){
  return lerDeck().some(x => x.id === id || x.frente === id);
}
function salvar(w){
  if(!w) return false;
  const deck = lerDeck();
  const cardId = w.id || ('w-' + w.k);
  if(deck.some(x => x.id === cardId)) return false;
  const card = {
    id: cardId,
    mapa: w.mapa || 'geral',
    frente: w.k || w.frente,
    html: w.h || w.k || w.frente,
    romaji: w.r || w.romaji || '',
    verso: w.pt || w.verso || '',
    dica: w.tip || w.dica || '',
    criadoEm: new Date().toISOString()
  };
  deck.unshift(card);
  gravarDeck(deck);

  try{
    const notas = JSON.parse(localStorage.getItem(KEY_NOTAS) || '[]');
    if(!notas.some(n => n.id === 'word-' + cardId)){
      notas.unshift({
        id: 'word-' + cardId,
        titulo: `Palavra · ${card.frente} (${card.verso})`,
        mapa: card.mapa,
        data: new Date().toLocaleDateString('pt-BR'),
        conteudo: `${card.frente}${card.romaji ? ' (' + card.romaji + ')' : ''} — ${card.verso}${card.dica ? '\nDica: ' + card.dica : ''}`
      });
      localStorage.setItem(KEY_NOTAS, JSON.stringify(notas));
    }
  }catch(e){}
  return true;
}
function remover(id){
  gravarDeck(lerDeck().filter(x => x.id !== id));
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
  if(ex) ex.remove();
}

function buscar(ref){
  indexarAulas();
  if(!ref) return null;
  if(typeof ref === 'object') return ref;
  return dictById.get(ref) || dictByKana.get(ref) || null;
}

function abrirPalavra(ref, opts){
  injetarCSS();
  const w = buscar(ref);
  if(!w) return;
  fecharModal();
  const salvo = tem(w.id);
  const bg = document.createElement('div');
  bg.id = 'unicad-overlay';
  bg.className = 'unicad-bg';
  bg.innerHTML = `
    <div class="unicad-modal" role="dialog" aria-label="Dicionário offline">
      <div class="unicad-head">
        <span class="unicad-tag">📖 Dicionário Offline · ${w.mapa === 'aulazero' ? 'Aula Zero' : w.mapa}</span>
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
    </div>`;
  bg.onclick = e => { if(e.target === bg) fecharModal(); };
  document.body.appendChild(bg);
  document.getElementById('unicadClose').onclick = fecharModal;
  document.getElementById('unicadOuvir').onclick = () => fala(w.k);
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
                  <div class="unicad-fjp" lang="ja">${c.html || c.frente}</div>
                  ${c.romaji ? `<div class="unicad-ro" style="margin-top:4px">${c.romaji}</div>` : ''}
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
                <strong lang="ja">${c.html || c.frente}</strong>
                <span>${c.verso}${c.romaji ? ' · ' + c.romaji : ''}</span>
              </div>
              <div style="display:flex; gap:6px; align-items:center">
                <button type="button" class="unicad-btn" style="padding:4px 10px; min-height:30px; font-size:12px" data-say="${c.frente}">🔊</button>
                <button type="button" class="unicad-btn del" data-del="${c.id}" title="Remover">✕</button>
              </div>
            </div>`).join('')}
        </div>`;
    }

    bg.innerHTML = `
      <div class="unicad-modal" role="dialog" aria-label="Caderno e Flashcards">
        <div class="unicad-head">
          <span class="unicad-tag">🌱 Caderno · Flashcards (${total})</span>
          <button type="button" class="unicad-close" id="unicadClose">Fechar</button>
        </div>
        ${total > 0 ? `
          <div class="unicad-tabs">
            <button type="button" class="unicad-tab ${state.tab==='estudar'?'on':''}" data-utab="estudar">🎴 Estudar (Flip 3D)</button>
            <button type="button" class="unicad-tab ${state.tab==='lista'?'on':''}" data-utab="lista">📋 Lista (${total})</button>
          </div>` : ''}
        ${bodyHtml}
      </div>`;

    document.getElementById('unicadClose').onclick = fecharModal;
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
  placeholders.forEach((val, idx) => { out = out.replace(`__UNICAD_${idx}__`, val); });
  return out;
}

window.UniCaderno = {
  indexarAulas, registrarPalavra, buscar, abrirPalavra, abrirMeuCaderno,
  salvar, remover, tem, listar: lerDeck, ativarDelegacao, decorarTexto, atualizarContadores
};

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', () => { indexarAulas(); ativarDelegacao(document); atualizarContadores(); });
} else {
  indexarAulas(); ativarDelegacao(document); atualizarContadores();
}
})();
