/* Unirversos · Aulas particulares — tela da professora.
   aulas/{email} (o que o aluno vê) e aulas_notas/{email} (anotações só suas). Quem pode abrir é decidido pelas regras do Firestore. */
import { auth, db } from "/idiomas/dados/conta.js?v=6";
import { collection, getDocs, doc, getDoc, setDoc, deleteDoc, updateDoc, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { proximas, DIAS, chave, ymd } from "/aulas/aulas-comum.js?v=2";
import { mostrarExercicios } from "/aulas/resultados.js?v=2";
import { blocoTrilha, ligaTrilha, leTrilha, audioNovo, soMateriais, mostraAudios } from "/aulas/trilha-prof.js?v=1";

const $ = id => document.getElementById(id), area = $('area');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const quando = d => d.toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
let alunos = [], editando = null, perfis = null;
/* pessoas que já entraram no site (anotadas no login) */
async function lePerfis(){
  if (perfis) return perfis;
  try { const s = await getDocs(collection(db, 'perfis')); perfis = s.docs.map(d => d.data()).filter(p => p && p.email).sort((a, b) => (b.visto || '').localeCompare(a.visto || '')); }
  catch (e) { console.warn('perfis', e && e.code); perfis = []; }
  return perfis;
}
function avatar(a){ try { if (!a.avatar || !window.UtopiaAvatar) return ''; return window.UtopiaAvatar.svg(JSON.parse(a.avatar), { viewBox: '40 46 160 160', still: true, label: 'Avatar de ' + (a.nome || '') }); } catch (e) { return ''; } }

async function carrega(){
  area.innerHTML = '<p class="mut">Carregando os alunos…</p>';
  try {
    const s = await getDocs(collection(db, 'aulas'));
    alunos = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
    lista();
  } catch (e) {
    console.warn(e);
    area.innerHTML = `<section class="cx"><h2>Esta página é só da professora</h2><p class="mut">${e && e.code === 'permission-denied' ? 'A sua conta não tem acesso a esta tela. Se você é a Aline, confira se entrou com o e-mail certo e se as regras do Firestore foram publicadas.' : 'Não consegui carregar agora. Confira a internet e recarregue.'}</p></section>`;
  }
}
/* ---------- Hoje: as aulas do dia, com "Entrar na aula" (acende 15 min antes) ---------- */
const ANTES = 15 * 60e3;
let timerHoje = null;
const horaBR = d => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
function falta(ms){ const m = Math.round(ms / 60e3); return m < 60 ? `em ${m} min` : `em ${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`; }
function blocoHoje(){
  const agora = new Date(), hoje = ymd(agora);
  const aulas = alunos.flatMap(a => proximas(a, 4, agora).filter(v => ymd(v.ini) === hoje || v.ini <= agora).map(v => ({ a, v })))
    .sort((x, y) => x.v.ini - y.v.ini);
  if (!aulas.length) return '<section class="cx hoje vazio"><p class="eyebrow">hoje</p><p class="mut">Nenhuma aula hoje. 🌿</p></section>';
  return `<section class="cx hoje"><p class="eyebrow">hoje · ${aulas.length} ${aulas.length > 1 ? 'aulas' : 'aula'}</p><ul class="hoje-l">${aulas.map(({ a, v }) => {
    const agoraMesmo = agora >= v.ini, aberta = agora >= v.ini - ANTES, temMeet = /^https:\/\//.test(a.meet || '');
    const st = agoraMesmo ? '<em class="tag agora">agora</em>' : `<span class="mut peq">${falta(v.ini - agora)}</span>`;
    const ent = temMeet ? `<a class="btn${aberta ? '' : ' off'}" data-meet href="${esc(a.meet)}" target="_blank" rel="noopener"${aberta ? '' : ' aria-disabled="true" tabindex="-1"'}>▶ Entrar na aula</a>` : '<span class="mut peq">sem link do Meet na ficha</span>';
    return `<li class="${agoraMesmo ? 'ja' : ''}"><span class="h">${horaBR(v.ini)}</span><span class="n"><b>${esc(a.nome || a.id)}</b> ${st}${(a.gravar || []).includes(chave(v.ini)) ? ' <em class="tag rec">pediu gravação</em>' : ''}</span><span class="linha">${ent}<button type="button" class="mini" data-ficha="${esc(a.id)}">Abrir ficha</button></span></li>`;
  }).join('')}</ul></section>`;
}
/* Meet numa janela ao lado do site (no computador) */
function abreMeet(e, a){
  if (a.classList.contains('off')) { e.preventDefault(); return; }
  if (window.innerWidth < 900 || !window.screen) return;
  const W = screen.availWidth, H = screen.availHeight, w = Math.max(480, Math.round(W * .42));
  const j = window.open(a.href, 'uniMeet', `popup=yes,width=${w},height=${H},left=${(screen.availLeft || 0) + W - w},top=${screen.availTop || 0}`);
  if (j) { e.preventDefault(); try { j.focus(); } catch (x) {} }
}
function ligaHoje(){
  const box = area.querySelector('.hoje'); if (!box) return;
  box.querySelectorAll('[data-meet]').forEach(a => a.onclick = e => abreMeet(e, a));
  box.querySelectorAll('[data-ficha]').forEach(b => b.onclick = () => ficha(alunos.find(x => x.id === b.dataset.ficha)));
  clearTimeout(timerHoje);
  timerHoje = setTimeout(() => { const b = area.querySelector('.hoje'); if (b && !editando) { b.outerHTML = blocoHoje(); ligaHoje(); } }, 30e3);
}

/* gera array de datas YYYY-MM-DD entre inicio (inclusivo) e volta (exclusivo) */
function datasIntervalo(iniStr, voltaStr){
  const out = [];
  if (!iniStr || !voltaStr || iniStr >= voltaStr) return out;
  const cur = new Date(iniStr + 'T12:00:00Z'), fim = new Date(voltaStr + 'T12:00:00Z');
  for (let i = 0; i < 180 && cur < fim; i++) {
    out.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return out;
}
function fmtDataBR(ymdStr){
  if (!ymdStr) return '';
  const [y, m, d] = ymdStr.split('-');
  return `${d}/${m}/${y}`;
}

/* Modal rápido: Recesso / Férias coletivas (desativa aulas num período e programa a volta) */
function abrirRecesso(){
  fechaPicker();
  const ativos = alunos.filter(x => x.ativo !== false);
  const existente = ativos.find(x => x.recesso && x.recesso.volta)?.recesso || null;
  const hojeYmd = ymd(new Date());
  const anoProx = new Date().getFullYear() + 1;
  const iniDef = (existente && existente.inicio) || '';
  const voltaDef = (existente && existente.volta) || '';
  const msgDef = (existente && existente.msg) || 'Estamos em recesso! As aulas particulares voltam na data programada 🌸';

  const d = document.createElement('div'); d.className = 'picker'; d.id = 'picker'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Recesso e férias coletivas');
  d.innerHTML = `<div class="pk-box">
    <div class="topo"><h2>🏖️ Recesso / Férias para todos</h2><button type="button" class="x" id="pk-x" aria-label="Fechar">×</button></div>
    <p class="mut peq">Pausa as aulas particulares de todos os <b>${ativos.length} alunos ativos</b> no período escolhido e já deixa a volta programada automaticamente (sem apagar horários fixos).</p>
    <div class="dois">
      <div><label for="rc-ini">Pausar aulas a partir de</label><input type="date" id="rc-ini" value="${esc(iniDef)}"></div>
      <div><label for="rc-volta">Volta das aulas em</label><input type="date" id="rc-volta" value="${esc(voltaDef)}"></div>
    </div>
    <div><label for="rc-msg">Aviso para os alunos durante o recesso</label><textarea id="rc-msg" rows="2">${esc(msgDef)}</textarea></div>
    <div class="linha">
      <button type="button" class="btn" id="rc-aplicar">🏖️ Aplicar para todos (${ativos.length})</button>
      ${existente ? '<button type="button" class="btn claro perigo" id="rc-tirar">✕ Cancelar recesso</button>' : ''}
      <span class="mut peq" id="rc-st" aria-live="polite"></span>
    </div>
  </div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('#pk-x')) fechaPicker(); });
  document.addEventListener('keydown', escFecha);

  $('rc-aplicar').onclick = async () => {
    const ini = $('rc-ini').value, volta = $('rc-volta').value, msg = $('rc-msg').value.trim();
    if (!ini || !volta) { $('rc-st').textContent = 'Escolha as duas datas.'; return; }
    const dias = datasIntervalo(ini, volta);
    if (!dias.length) { $('rc-st').textContent = 'A data de volta precisa ser depois do início.'; return; }
    if (!confirm(`Pausar as aulas de ${ativos.length} alunos de ${fmtDataBR(ini)} até ${fmtDataBR(volta)}?`)) return;
    $('rc-aplicar').disabled = true; $('rc-st').textContent = 'Aplicando recesso…';
    let ok = 0;
    for (const a of ativos) {
      const antDias = new Set((a.recesso && a.recesso.dias) || []);
      const basePular = (a.pular || []).filter(x => !antDias.has(x));
      const novoPular = [...new Set(basePular.concat(dias))].sort();
      const recesso = { inicio: ini, volta, msg, dias };
      try {
        await updateDoc(doc(db, 'aulas', a.id), { pular: novoPular, recesso, atualizado: new Date().toISOString() });
        a.pular = novoPular; a.recesso = recesso; ok++;
      } catch (e) { console.warn(a.id, e); }
    }
    $('rc-st').textContent = `Recesso aplicado para ${ok} de ${ativos.length} alunos ✓ (volta em ${fmtDataBR(volta)})`;
    lista();
  };

  if ($('rc-tirar')) $('rc-tirar').onclick = async () => {
    $('rc-tirar').disabled = true; $('rc-st').textContent = 'Removendo recesso…';
    let ok = 0;
    for (const a of ativos) {
      if (!a.recesso) continue;
      const antDias = new Set(a.recesso.dias || []);
      const novoPular = (a.pular || []).filter(x => !antDias.has(x));
      try {
        await updateDoc(doc(db, 'aulas', a.id), { pular: novoPular, recesso: null, atualizado: new Date().toISOString() });
        a.pular = novoPular; a.recesso = null; ok++;
      } catch (e) { console.warn(a.id, e); }
    }
    $('rc-st').textContent = `Recesso removido de ${ok} aluno(s) ✓`;
    lista();
  };
}

function exportarCsv(){
  if (!alunos.length) return;
  const rows = [['Nome','Email','Status','Materiais_Feitos','Materiais_Total','Mapas_12','Salao_Precisao','Salao_Tempo_s','Streak_Dias','Nivel','XP','Atualizado']];
  alunos.forEach(a => {
    const r = a.resumo || {};
    const nMat = (a.material || []).filter(m => m && m.t).length;
    rows.push([
      `"${(a.nome || '').replace(/"/g, '""')}"`,
      a.id,
      a.ativo === false ? 'Pausado' : 'Ativo',
      soMateriais(a).length,
      nMat,
      (a.feitos || []).filter(x => /^mapa:(?!aulazero)/.test(x)).length,
      r.salaoPrecisao || 0,
      r.salaoTempo || 0,
      r.streak || 0,
      r.nivel || 1,
      r.xp || 0,
      r.atualizadoEm || a.atualizado || ''
    ]);
  });
  const blob = new Blob(['\uFEFF' + rows.map(x => x.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'unirversos-alunos.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function lista(){
  editando = null;
  let filtroSt = 'todos', buscaQ = '';
  const passaFiltro = a => {
    if (buscaQ && !(a.nome || '').toLowerCase().includes(buscaQ) && !a.id.toLowerCase().includes(buscaQ)) return false;
    if (filtroSt === 'ativos') return a.ativo !== false;
    if (filtroSt === 'pausados') return a.ativo === false;
    if (filtroSt === 'tarefa') return !!(a.tarefa && a.tarefaFeita === a.tarefa);
    if (filtroSt === 'gravar') { return proximas(a, 5).some(p => (a.gravar || []).includes(chave(p.ini))); }
    return true;
  };
  const NIVEIS = ['Iniciante', 'JLPT N5', 'JLPT N4', 'JLPT N3', 'JLPT N2', 'Conversação'];
  const CHIPS_ATIV = [
    { id:'bibLivre', lbl:'📚 Biblioteca Livre', padrao:true },
    { id:'gramN2',   lbl:'✦ Biblioteca Unirversos', padrao:false }
  ];
  const ativLigada = (a, c) => {
    const p = a.permissoes || null;
    return p && p[c.id] !== undefined ? !!p[c.id] : c.padrao;
  };
  const sugestaoAula = a => {
    const nMat = (a.material || []).filter(m => m && m.t).length;
    const nFeitos = soMateriais(a).length;
    const rec = a.recesso && a.recesso.volta && ymd(new Date()) < a.recesso.volta;
    const dicas = [];
    if (rec) dicas.push(`Em recesso até ${fmtDataBR(a.recesso.volta)}.`);
    if (audioNovo(a)) dicas.push('Tem áudio novo para ouvir.');
    if (a.tarefa && a.tarefaFeita === a.tarefa) dicas.push('Tarefa marcada como feita — corrigir no início da aula.');
    else if (a.tarefa) dicas.push('Tarefa em aberto — retomar juntos.');
    if (nMat > 0 && nFeitos < nMat) dicas.push(`Faltam ${nMat - nFeitos} de ${nMat} materiais enviados.`);
    else if (nMat > 0 && nFeitos === nMat) dicas.push('Todos os materiais concluídos — pronto para avançar!');
    if (!a.missaoViagem) dicas.push('Ainda sem desafio.');
    return dicas.slice(0, 2).join(' · ');
  };
  const renderCards = () => {
    const list = alunos.filter(passaFiltro);
    return list.map(a => {
      const p = proximas(a, 1)[0];
      const nMat = (a.material || []).filter(m => m && m.t).length;
      const nFeitos = soMateriais(a).length;
      const sug = sugestaoAula(a);
      const nvAtual = a.nivelProf || 'Iniciante';
      const recAtivo = a.recesso && a.recesso.volta && ymd(new Date()) < a.recesso.volta;
      return `<article class="al-row${a.ativo === false ? ' pausado' : ''}" data-row="${esc(a.id)}">
        <div class="al-top">
          <div class="al-id">
            <span class="av">${avatar(a) || esc((a.nome || a.id).charAt(0).toUpperCase())}</span>
            <div>
              <b>${esc(a.nome || 'Sem nome')}</b>
              ${recAtivo ? ` <em class="tag">🏖️ volta ${esc(fmtDataBR(a.recesso.volta))}</em>` : ''}
              ${audioNovo(a) ? ' <em class="tag rec">🎙️ áudio novo</em>' : ''}
              ${a.tarefa && a.tarefaFeita === a.tarefa ? ' <em class="tag">✓ tarefa feita</em>' : ''}
              ${p && (a.gravar || []).includes(chave(p.ini)) ? ' <em class="tag rec">gravar</em>' : ''}
              ${a.ativo === false ? ' <em class="tag">pausado</em>' : ''}
              <div class="mut peq">${esc(a.id)}${nMat ? ` · 📚 ${nFeitos}/${nMat}` : ''}${p ? ' · ' + esc(quando(p.ini)) : ''}</div>
            </div>
          </div>
          <div class="al-ctrl">
            <select class="al-nivel" data-nv="${esc(a.id)}" aria-label="Nível de ${esc(a.nome || a.id)}">
              ${NIVEIS.map(n => `<option value="${esc(n)}"${nvAtual === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}
            </select>
            <button type="button" class="mini" data-exp="${esc(a.id)}" title="Mostrar ou ocultar atividades e sugestão">Atividades ▾</button>
            <button type="button" class="mini" data-abrir-ficha="${esc(a.id)}">Ficha →</button>
          </div>
        </div>

        <div class="al-ativs" aria-label="Atividades de ${esc(a.nome || a.id)}">
          <span class="mut peq" style="margin-right:2px">Acessos:</span>
          ${CHIPS_ATIV.map(c => {
            const on = ativLigada(a, c);
            return `<button type="button" class="al-chip ${on ? 'on' : 'off'}" data-al="${esc(a.id)}" data-chip="${c.id}" aria-pressed="${on}">${c.lbl}</button>`;
          }).join('')}
        </div>

        ${sug ? `<div class="al-sug"><b>💡 Sugestão:</b> ${esc(sug)}</div>` : ''}

        <div class="al-missao">
          <span class="peq" style="font-weight:700">🏁 Desafio!</span>
          <input type="text" data-mis="${esc(a.id)}" value="${esc(a.missaoViagem || '')}" placeholder="Ex.: pedir comida sozinha no restaurante">
          <button type="button" class="mini" data-save-row="${esc(a.id)}">Salvar</button>
          <span class="al-st" data-st="${esc(a.id)}" aria-live="polite"></span>
        </div>
      </article>`;
    }).join('') || '<p class="mut">Nenhum aluno encontrado neste filtro.</p>';
  };
  area.innerHTML = blocoHoje() + `<div class="topo"><h2>Seus alunos <span class="mut">(${alunos.length})</span></h2><div class="linha"><button type="button" class="btn claro" id="btn-recesso">🏖️ Recesso / Férias</button><button type="button" class="btn claro" id="todos">📚 Mandar para todos</button><button type="button" class="btn claro" id="btn-csv">📊 CSV</button><button type="button" class="btn" id="novo">+ Novo aluno</button></div></div>
    <div class="linha" style="justify-content:space-between">
      <div class="al-filtros" id="al-filtros">
        <button type="button" class="on" data-fl="todos">Todos (${alunos.length})</button>
        <button type="button" data-fl="ativos">Ativos</button>
        <button type="button" data-fl="tarefa">✓ Tarefa feita</button>
        <button type="button" data-fl="gravar">🔴 Pediu gravação</button>
        <button type="button" data-fl="pausados">Pausados</button>
        <button type="button" id="btn-compacto" title="Alternar modo compacto">☰ Compacto</button>
      </div>
      ${alunos.length > 2 ? '<input type="search" id="busca-al" class="busca-al" placeholder="🔍 Buscar aluno por nome ou e-mail…">' : ''}
    </div>
    <div class="alunos" id="lista-al">${renderCards()}</div>`;

  async function liberaAtiv(email){
    try { const x = await getDoc(doc(db, 'atividades', email)); if (!x.exists()) await setDoc(doc(db, 'atividades', email), { liberado: new Date().toISOString(), n2gram: {} }, { merge: true }); return true; }
    catch (e) { console.warn(e); return false; }
  }
  async function salvarRapido(id){
    const a = alunos.find(x => x.id === id); if (!a) return;
    const row = area.querySelector(`[data-row="${CSS.escape(id)}"]`); if (!row) return;
    const nivelProf = (row.querySelector('[data-nv]') || {}).value || 'Iniciante';
    const missaoViagem = ((row.querySelector('[data-mis]') || {}).value || '').trim();
    const permissoes = Object.assign({}, a.permissoes || {});
    row.querySelectorAll('[data-chip]').forEach(ch => {
      permissoes[ch.dataset.chip] = ch.classList.contains('on');
    });
    const st = row.querySelector('[data-st]');
    if (st) st.textContent = 'Salvando…';
    try {
      await updateDoc(doc(db, 'aulas', id), { nivelProf, missaoViagem, permissoes, atualizado: new Date().toISOString() });
      a.nivelProf = nivelProf; a.missaoViagem = missaoViagem; a.permissoes = permissoes;
      if (permissoes.gramN2 && !(await liberaAtiv(id))) { if (st) st.textContent = 'Salvo, mas a Biblioteca Unirversos não liberou'; return; }
      if (st) { st.textContent = 'Salvo ✓'; setTimeout(() => { if (st.textContent === 'Salvo ✓') st.textContent = ''; }, 2400); }
    } catch (e) {
      console.warn(e);
      if (st) st.textContent = 'Erro ao salvar';
    }
  }

  const atualizaLista = () => {
    $('lista-al').innerHTML = renderCards();
    area.querySelectorAll('[data-abrir-ficha]').forEach(b => b.onclick = () => ficha(alunos.find(a => a.id === b.dataset.abrirFicha)));
    area.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => {
      const row = b.closest('.al-row');
      if (row) row.classList.toggle('aberta');
    });
    area.querySelectorAll('[data-chip]').forEach(b => b.onclick = () => {
      const on = b.classList.toggle('on');
      b.classList.toggle('off', !on);
      b.setAttribute('aria-pressed', String(on));
      salvarRapido(b.dataset.al);
    });
    area.querySelectorAll('[data-nv]').forEach(s => s.onchange = () => salvarRapido(s.dataset.nv));
    area.querySelectorAll('[data-save-row]').forEach(b => b.onclick = () => salvarRapido(b.dataset.saveRow));
    area.querySelectorAll('[data-mis]').forEach(inp => inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); salvarRapido(inp.dataset.mis); } });
  };
  let compacto = false;
  try { compacto = localStorage.getItem('uniProfCompacto') === '1'; } catch (e) {}
  const aplicaCompacto = () => {
    $('lista-al').classList.toggle('compacto', compacto);
    const bc = $('btn-compacto');
    if (bc) { bc.classList.toggle('on', compacto); bc.textContent = compacto ? '☰ Compacto ✓' : '☰ Compacto'; }
  };
  if ($('btn-compacto')) $('btn-compacto').onclick = () => {
    compacto = !compacto;
    try { localStorage.setItem('uniProfCompacto', compacto ? '1' : '0'); } catch (e) {}
    aplicaCompacto();
  };
  $('novo').onclick = () => ficha(null); $('todos').onclick = mandarTodos; $('btn-csv').onclick = exportarCsv; $('btn-recesso').onclick = abrirRecesso;
  if ($('busca-al')) $('busca-al').oninput = e => { buscaQ = e.target.value.trim().toLowerCase(); atualizaLista(); };
  $('al-filtros').querySelectorAll('[data-fl]').forEach(b => {
    b.onclick = () => {
      filtroSt = b.dataset.fl;
      $('al-filtros').querySelectorAll('[data-fl]').forEach(x => x.classList.toggle('on', x === b));
      atualizaLista();
    };
  });
  atualizaLista();
  aplicaCompacto();
  ligaHoje();
}

const linhaHorario = (h = { dia: 1, hora: '19:00' }) => `<div class="rep" data-tipo="h"><label class="sr">Dia</label><select>${DIAS.map((d, i) => `<option value="${i}"${Number(h.dia) === i ? ' selected' : ''}>${d}</option>`).join('')}</select><label class="sr">Hora</label><input type="time" value="${esc(h.hora)}" required><button type="button" class="x" aria-label="Tirar este horário">×</button></div>`;
const linhaAvulsa = (v = '') => `<div class="rep" data-tipo="v"><label class="sr">Data e hora</label><input type="datetime-local" value="${esc(v)}" required><button type="button" class="x" aria-label="Tirar esta aula">×</button></div>`;
const linhaPular = (v = '') => `<div class="rep" data-tipo="p"><label class="sr">Dia sem aula</label><input type="date" value="${esc(v)}" required><button type="button" class="x" aria-label="Tirar este dia">×</button></div>`;
const linhaGrav = (m = { t: '', url: '' }) => `<div class="rep mat" data-tipo="g"><label class="sr">Título</label><input type="text" placeholder="Título (ex.: Aula de 19/11)" value="${esc(m.t)}"><label class="sr">Link</label><input type="url" placeholder="https://…" value="${esc(m.url)}"><button type="button" class="x" aria-label="Tirar esta gravação">×</button></div>`;
const pedidos = a => { const hoje = chave(new Date(Date.now() - 3 * 3600e3)).slice(0, 10), l = (a.gravar || []).filter(k => k.slice(0, 10) >= hoje);
  return l.length ? `<div class="pedido"><b>O aluno pediu gravação:</b> ${l.map(k => esc(new Date(k + ':00-03:00').toLocaleString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }))).join(' · ')}<br><span class="peq">Lembre de apertar "Gravar" no Meet. Depois, cole o link em Gravações.</span></div>` : ''; };
/* catálogo único (idiomas/dados/cursos-gratis.js) */
/* conteúdo da própria Unirversos: aparece primeiro no "escolher da biblioteca" (com emoji no lugar do ícone) */
const UNI = { b: '✦', s: 'Unirversos', itens: [
  { id: 'u-aula-zero', n: 'Aula Zero', emo: '🎫', url: '/idiomas/aula-zero/' },
  ...((window.UniTrilha && window.UniTrilha.MAPAS) || []).map(m => ({ id: 'u-mapa-' + m[0], n: 'Mapa · ' + m[2], emo: m[1], url: '/idiomas/mapas/' + m[0] + '/aula/' })),
  { id: 'u-gram-n2', n: 'Gramática N2 · galeria', emo: '✦', url: '/idiomas/atividades/gramatica-n2/', restrito: true },
  { id: 'u-caderno', n: 'Caderno', emo: '📓', url: '/idiomas/caderno/' },
  { id: 'u-biblioteca', n: 'Biblioteca livre', emo: '📚', url: '/idiomas/biblioteca/' }
] };
const SECOES = [UNI].concat(window.UniCursos || []);
const CAT = SECOES.flatMap(sc => sc.itens.map(i => Object.assign({ sec: sc.b }, i)));
const daCat = id => CAT.find(i => i.id === id);
const absUrl = u => /^\//.test(u || '') ? 'https://unirversos.com' + u : (u || '');
const icone = (i, cls = 'mi') => !i ? '' : i.emo ? `<span class="${cls} emo" aria-hidden="true">${i.emo}</span>` : `<span class="${cls}" style="--c:var(--c-${i.c})"><svg viewBox="0 0 24 24">${i.svg}</svg></span>`;
let feitosAtual = [];
const linhaMat = (m = { t: '', url: '' }) => {
  const i = m.cat && daCat(m.cat), fez = m.url && feitosAtual.includes(m.url);
  return `<div class="rep mat${i ? ' doCat' : ''}" data-tipo="m"${i ? ` data-cat="${esc(i.id)}"` : ''}>${icone(i)}<div class="campos">
    <div class="lin1"><label class="sr">Título</label><input type="text" data-k="t" placeholder="Título (ex.: Aula 3 · slides)" value="${esc(m.t)}">${i && i.pg ? `<span class="pg">${esc(i.pg)}</span>` : ''}${fez ? '<em class="tag">✓ o aluno fez</em>' : ''}</div>
    <div class="lin1"><label class="sr">Link exato</label><input type="url" data-k="url" placeholder="${i ? 'Cole aqui o link exato (ex.: a lição 3)' : 'https://…'}" value="${esc(m.url)}">${i ? `<a class="abre" href="${esc(absUrl(i.url))}" target="_blank" rel="noopener" title="Abrir o site para achar a página e copiar o link">abrir ↗</a>` : ''}<button type="button" class="copia" title="Copiar este link">⧉</button></div>
    ${i ? '<p class="mut peq dica">Abra o site, ache a página certa e cole o link dela aqui. Sem link exato, o aluno vai para a página inicial.</p>' : ''}
    <details class="au-d"${m.au ? ' open' : ''}><summary>🎧 ${m.au ? 'Áudio junto' : '+ áudio junto (PDF com áudio, do Drive)'}</summary><label class="sr">Link do áudio</label><input type="url" data-k="au" placeholder="Link do áudio no Drive (ex.: a faixa 3 do livro)" value="${esc(m.au)}"></details>
    <label class="sr">Frase para o aluno</label><input type="text" data-k="nota" class="nota" placeholder="Sua frase para o aluno (opcional), ex.: ouça antes de quinta" value="${esc(m.nota)}">
  </div><button type="button" class="x" aria-label="Tirar este material">×</button></div>`;
};
const leMat = r => { const g = k => (r.querySelector(`[data-k="${k}"]`) || {}).value || ''; const url = g('url').trim(), m = { t: g('t').trim() || url, url }; if (r.dataset.cat) { m.cat = r.dataset.cat; const i = daCat(m.cat); if (i && i.emo) m.emo = i.emo; } if (g('nota').trim()) m.nota = g('nota').trim(); if (/^https:\/\//.test(g('au').trim())) m.au = g('au').trim(); return m; };
/* escolher da biblioteca: grade de ícones por nível */
function abrePicker(onEscolhe, extraHtml = ''){
  fechaPicker();
  const d = document.createElement('div'); d.className = 'picker'; d.id = 'picker'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Escolher da biblioteca');
  d.innerHTML = `<div class="pk-box"><div class="topo"><h2>📚 Biblioteca livre</h2><button type="button" class="x" id="pk-x" aria-label="Fechar">×</button></div>${extraHtml}
    ${SECOES.map(sc => `<div class="pk-sec"><p class="eyebrow">${esc(sc.b)} · ${esc(sc.s)}</p><div class="pk-g">${sc.itens.map(i => `<button type="button" class="pk-t" data-id="${esc(i.id)}">${icone(i, 'mi')}<b>${i.n}</b>${i.pg ? `<span class="pg">${esc(i.pg)}</span>` : ''}</button>`).join('')}</div></div>`).join('')}
    <p class="mut peq">Os links levam aos sites oficiais e gratuitos. Depois de escolher, cole o link exato da página que você quer.</p></div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('#pk-x')) return fechaPicker(); const b = e.target.closest('.pk-t'); if (b) onEscolhe(daCat(b.dataset.id), d); });
  document.addEventListener('keydown', escFecha);
  d.querySelector('.pk-t').focus();
}
function escFecha(e){ if (e.key === 'Escape') fechaPicker(); }
function fechaPicker(){ const d = $('picker'); if (d) d.remove(); document.removeEventListener('keydown', escFecha); }
const tituloDe = i => i.n.replace(/&amp;/g, '&');

/* anotações do Caderno que o aluno escolheu mostrar (aulas_cadernos/{e-mail}); só leitura, no mesmo visual de caderno */
async function cadernoDoAluno(email){
  const box = $('cad-al'); if (!box) return;
  const topo = '<div class="topo"><h2>Anotações que o aluno mostrou</h2><button type="button" class="mini" id="cad-at">↻ Atualizar</button></div>';
  box.innerHTML = topo + '<p class="mut">Carregando…</p>';
  $('cad-at').onclick = () => cadernoDoAluno(email);
  let notas = [];
  try { const sn = await getDoc(doc(db, 'aulas_cadernos', email)); notas = sn.exists() && Array.isArray(sn.data().notas) ? sn.data().notas : []; }
  catch (e) {
    if (!$('cad-al')) return;
    box.innerHTML = topo + `<p class="mut">${e && e.code === 'permission-denied' ? 'Ainda não foi liberado: publique a regra de <b>aulas_cadernos</b> no Firestore para a professora poder ler.' : 'Não consegui carregar agora. Tente atualizar.'}</p>`;
    $('cad-at').onclick = () => cadernoDoAluno(email); return;
  }
  if (!$('cad-al') || editando !== email) return;
  notas = notas.filter(n => n && n.id).sort((x, y) => (y.m || 0) - (x.m || 0));
  const ehLicao = n => /^Lição de casa/.test((n.t || '').trim());
  notas = notas.filter(ehLicao).concat(notas.filter(n => !ehLicao(n))); /* lições de casa primeiro */
  if (!notas.length || !window.UniLivro) {
    box.innerHTML = topo + '<p class="mut">Este aluno ainda não mostrou nenhuma anotação. Ele escolhe, anotação por anotação, no botão “Mostrar para a professora” do Caderno.</p>';
    $('cad-at').onclick = () => cadernoDoAluno(email); return;
  }
  const nome = n => (ehLicao(n) ? '📝 ' : '') + ((n.t || '').trim() || (n.x || '').trim().split('\n')[0].slice(0, 50) || 'Sem título');
  const dt = n => n.m ? new Date(n.m).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) : '';
  box.innerHTML = topo + `<label class="sr" for="cad-sel">Anotação</label><select id="cad-sel">${notas.map(n => `<option value="${esc(n.id)}">${esc(nome(n))} · ${esc(dt(n))}</option>`).join('')}</select><div id="cad-lv" style="margin-top:12px"></div>`;
  $('cad-at').onclick = () => cadernoDoAluno(email);
  const livro = window.UniLivro.montar($('cad-lv'), { leitura: true, C: { obter: id => notas.find(n => n.id === id) || null, atualizar: () => null } });
  livro.abrir(notas[0].id);
  $('cad-sel').onchange = e => livro.abrir(e.target.value);
}

/* links que o aluno mandou (campo "links" no aulas/{email}) */
function linksDoAluno(a){
  const l = (a.links || []).filter(x => x && x.url);
  return `<fieldset><legend>Links que o aluno mandou para você</legend>${l.length ? `<ul class="lista">${l.map((x, n) => `<li class="lk-al"><span><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t || x.url)} ↗</a>${x.q ? ` <span class="mut peq">· ${esc(new Date(x.q).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }))}</span>` : ''}</span><button type="button" class="mini" data-tira-link="${n}">já vi, tirar</button></li>`).join('')}</ul>` : '<p class="mut peq">Nenhum ainda. Na Área do aluno ele tem o botão "📎 Mandar um link para a professora".</p>'}</fieldset>`;
}
async function tiraLink(n, b){
  const a = alunos.find(x => x.id === editando); if (!a || !a.links) return;
  const item = a.links[n]; b.disabled = true;
  try { await updateDoc(doc(db, 'aulas', editando), { links: arrayRemove(item) }); a.links = a.links.filter((_, i) => i !== n); b.closest('li').remove(); }
  catch (e) { console.warn(e); b.disabled = false; b.textContent = 'não consegui'; }
}
/* mandar um material da biblioteca para todos os alunos ativos */
function mandarTodos(){
  abrePicker((i, d) => {
    const box = d.querySelector('.pk-box');
    box.innerHTML = `<div class="topo"><h2>Mandar para todos</h2><button type="button" class="x" id="pk-x" aria-label="Fechar">×</button></div>
      <div class="rep mat doCat">${icone(i)}<div class="campos"><div class="lin1"><input type="text" id="mt-t" value="${esc(tituloDe(i))}" aria-label="Título"></div>
      <div class="lin1"><input type="url" id="mt-u" value="${esc(absUrl(i.url))}" aria-label="Link exato"><a class="abre" href="${esc(absUrl(i.url))}" target="_blank" rel="noopener">abrir ↗</a></div>
      <p class="mut peq dica">Cole o link exato da página que você quer que eles vejam.</p>
      <input type="text" id="mt-n" class="nota" placeholder="Sua frase para os alunos (opcional)" aria-label="Frase"></div></div>
      <p class="mut peq">Vai para ${alunos.filter(x => x.ativo !== false).length} alunos ativos.</p>
      <div class="linha"><button type="button" class="btn" id="mt-ok">Mandar</button><span class="mut peq" id="mt-st" aria-live="polite"></span></div>`;
    $('mt-u').focus(); $('mt-u').select();
    $('mt-ok').onclick = async () => {
      const url = $('mt-u').value.trim(), m = { t: $('mt-t').value.trim() || url, url, cat: i.id }; if ($('mt-n').value.trim()) m.nota = $('mt-n').value.trim();
      const alvo = alunos.filter(x => x.ativo !== false); $('mt-ok').disabled = true; $('mt-st').textContent = 'Mandando…';
      let ok = 0; for (const x of alvo) { try { await updateDoc(doc(db, 'aulas', x.id), { material: arrayUnion(m) }); x.material = (x.material || []).concat(m); ok++; } catch (e) { console.warn(x.id, e); } }
      $('mt-st').textContent = `Mandado para ${ok} de ${alvo.length} ✓`;
    };
  });
}

/* galeria de gramática: liberar e abrir direto da ficha (sem copiar link) */
async function atividadesDoAluno(email){
  const box = $('ativ'); if (!box) return;
  const url = '/idiomas/atividades/gramatica-n2/?aluno=' + encodeURIComponent(email);
  let lib = false;
  try { lib = (await getDoc(doc(db, 'atividades', email))).exists(); } catch (e) { box.innerHTML = '<legend>✦ Atividades exclusivas</legend><p class="mut peq">Não consegui ver agora.</p>'; return; }
  if (!$('ativ') || editando !== email) return;
  box.innerHTML = `<legend>✦ Atividades exclusivas</legend><div class="lk-al"><span><b>Gramática N2 · 8 semanas</b> ${lib ? '<em class="tag">liberada</em>' : '<span class="mut peq">· ainda não liberada</span>'}</span>
    ${lib ? `<a class="mini" href="${url}">Abrir a galeria deste aluno →</a>` : '<button type="button" class="mini" id="ativ-lib">✦ Liberar para este aluno</button>'}</div>
    ${lib ? '<p class="mut peq">Ele vê "✦ Suas atividades" na Área do aluno, sem precisar de link.</p>' : ''}`;
  if ($('ativ-lib')) $('ativ-lib').onclick = async () => {
    $('ativ-lib').disabled = true;
    try { await setDoc(doc(db, 'atividades', email), { liberado: new Date().toISOString(), n2gram: {} }, { merge: true }); atividadesDoAluno(email); }
    catch (e) { console.warn(e); $('ativ-lib').textContent = 'Não consegui liberar'; }
  };
}

/* prévia da Área do aluno, dentro da ficha (só leitura) */
function previa(email){
  let box = $('prev-cx');
  if (box) { box.remove(); $('prev-ab').textContent = '👁 Ver como o aluno vê'; return; }
  $('f').insertAdjacentHTML('afterend', `<section class="cx" id="prev-cx"><div class="topo"><h2>Como o aluno vê</h2><div class="linha"><button type="button" class="mini" id="prev-at">↻ Atualizar</button><a class="mini" href="/aluno/?ver=${encodeURIComponent(email)}" target="_blank" rel="noopener">Abrir em tela cheia ↗</a></div></div>
    <p class="mut peq">É a Área do aluno com os dados dele, só para olhar: os botões não gravam nada. Depois de salvar a ficha, toque em Atualizar.</p>
    <iframe id="prev-if" class="prev-if" src="/aluno/?ver=${encodeURIComponent(email)}" title="Prévia da Área do aluno"></iframe></section>`);
  $('prev-ab').textContent = '✕ Fechar a prévia';
  $('prev-at').onclick = () => { $('prev-if').src = $('prev-if').src; };
  $('prev-cx').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function liberaAtivFicha(email){
  try { const x = await getDoc(doc(db, 'atividades', email)); if (!x.exists()) await setDoc(doc(db, 'atividades', email), { liberado: new Date().toISOString(), n2gram: {} }, { merge: true }); return true; }
  catch (e) { console.warn(e); return false; }
}

const PERM_BIBS = [
  { id:'bibLivre', ico:'📚', nome:'Biblioteca Livre', desc:'Curadoria de Hiragana, Katakana e materiais gratuitos.', padrao:true },
  { id:'gramN2',   ico:'✦',  nome:'Biblioteca Unirversos', desc:'Atividades exclusivas da sensei (Sala de atividades), de N5 a N1.', padrao:false }
];

async function ficha(a){
  editando = a ? a.id : null; feitosAtual = (a && a.feitos) || []; a = a || { ativo: true, dur: 60, horarios: [], avulsas: [], pular: [], material: [] };
  const perms = Object.assign({ bibLivre: true, gramN2: false }, a.permissoes || {});
  let notas = '';
  if (editando) { try { const n = await getDoc(doc(db, 'aulas_notas', editando)); if (n.exists()) notas = n.data().texto || ''; } catch (e) {} }
  area.innerHTML = `<button type="button" class="voltar" id="voltar">← Todos os alunos</button>
  <form class="cx ficha" id="f">
    <div class="topo"><h2>${editando ? esc(a.nome || editando) : 'Novo aluno'}</h2>${editando ? '<button type="button" class="mini" id="prev-ab">👁 Ver como o aluno vê</button>' : ''}</div>

    <div class="f-tabs" role="tablist">
      <button type="button" class="f-tab on" data-ftab="agenda">📅 Agenda &amp; Pós-Aula</button>
      <button type="button" class="f-tab" data-ftab="licoes">📚 Lições &amp; Materiais</button>
      <button type="button" class="f-tab" data-ftab="perms">🔑 Acessos &amp; Atividades</button>
      ${editando ? `<button type="button" class="f-tab" data-ftab="evolucao">📊 Evolução &amp; Áudios${audioNovo(a) ? ' 🎙️' : ''}</button>` : ''}
      <button type="button" class="f-tab" data-ftab="notas">📒 Caderno &amp; Notas</button>
    </div>

    <div class="f-pane" data-fpane="agenda">
      <div class="dois">
        <div><label for="f-nome">Nome</label><input id="f-nome" type="text" required value="${esc(a.nome)}"></div>
        <div><label for="f-email">E-mail que o aluno usa para entrar</label><input id="f-email" type="email" required value="${esc(editando || '')}" ${editando ? 'readonly' : 'list="f-pessoas" placeholder="Digite ou escolha da lista"'} autocomplete="off"><datalist id="f-pessoas"></datalist>${editando ? '' : '<p class="mut peq" id="f-pdica"></p>'}</div>
      </div>
      <div class="dois">
        <div><label for="f-meet">Link do Google Meet deste aluno</label><input id="f-meet" type="url" placeholder="https://meet.google.com/…" value="${esc(a.meet)}"></div>
        <div><label for="f-dur">Duração da aula (minutos)</label><input id="f-dur" type="number" min="15" max="240" step="5" value="${esc(a.dur || 60)}"></div>
      </div>
      <label class="ck"><input id="f-ativo" type="checkbox" ${a.ativo === false ? '' : 'checked'}> Aulas ativas <span class="mut">(desmarque para pausar sem apagar — não conta licença ativa)</span></label>

      <div class="pos-aula">
        <label for="f-pos">⚡ Fechar aula em 1 minuto <span class="mut">(atualiza o recado e registra nas suas notas privadas)</span></label>
        <div class="linha"><input id="f-pos" type="text" style="flex:1; min-width:200px; background:#fff" placeholder="Ex.: Revisamos いいですか, próximo passo é o Mapa 02…"><button type="button" class="mini" id="btn-pos">Aplicar resumo</button></div>
      </div>

      <div><label for="f-recado">Recado para o aluno</label><textarea id="f-recado" rows="2">${esc(a.recado)}</textarea></div>
      <div><label for="f-tarefa">Tarefa ${a.tarefa && a.tarefaFeita === a.tarefa ? '<em class="tag">✓ o aluno marcou como feita</em>' : ''}</label><textarea id="f-tarefa" rows="3">${esc(a.tarefa)}</textarea><p class="mut peq">Se você trocar o texto da tarefa, a marcação de feita volta a ficar em branco para o aluno.</p></div>

      <fieldset><legend>Horário fixo toda semana <span class="mut">(horário de Brasília)</span></legend><div id="hs">${(a.horarios || []).map(linhaHorario).join('')}</div><button type="button" class="mini" data-add="h">+ horário fixo</button></fieldset>
      <fieldset><legend>Aulas avulsas ou remarcadas</legend><div id="vs">${(a.avulsas || []).map(linhaAvulsa).join('')}</div><button type="button" class="mini" data-add="v">+ aula avulsa</button></fieldset>
      <fieldset><legend>Dias sem aula <span class="mut">(feriado, viagem, falta)</span></legend><div id="ps">${(a.pular || []).map(linhaPular).join('')}</div><button type="button" class="mini" data-add="p">+ dia sem aula</button></fieldset>
    </div>

    <div class="f-pane" data-fpane="licoes" hidden>
      ${blocoTrilha(a)}
      <fieldset><legend>Materiais e lições <span class="mut">(aparecem como cards abertos na Área do aluno)</span></legend><div id="ms">${(a.material || []).map(linhaMat).join('')}</div><div class="linha"><button type="button" class="mini" id="pk-abre">📚 escolher da biblioteca</button><button type="button" class="mini" data-add="m">+ material</button></div></fieldset>
      ${linksDoAluno(a)}
      ${pedidos(a)}
      <fieldset><legend>Gravações <span class="mut">(link do Drive ou YouTube; só para aulas que o aluno pediu)</span></legend><div id="gs">${(a.gravacoes || []).map(linhaGrav).join('')}</div><button type="button" class="mini" data-add="g">+ gravação</button></fieldset>
    </div>

    <div class="f-pane" data-fpane="perms" hidden>
      <fieldset><legend>🔑 Acessos e bibliotecas liberadas para este aluno</legend>
        <div class="perm-list">${PERM_BIBS.map(b => `<label class="perm-row${perms[b.id] ? ' on' : ''}"><span><b>${b.ico} ${b.nome}</b><br><span class="mut peq">${b.desc}</span></span><input type="checkbox" class="perm-ck" data-perm="${b.id}" ${perms[b.id] ? 'checked' : ''}></label>`).join('')}</div>
      </fieldset>
      ${editando ? '<fieldset id="ativ"><legend>✦ Atividades exclusivas (Gramática N2)</legend><p class="mut peq">Carregando…</p></fieldset>' : ''}
    </div>

    ${editando ? '<div class="f-pane" data-fpane="evolucao" hidden><div id="tr-evo" style="display:flex;flex-direction:column;gap:14px"></div><div id="rs-box"></div></div>' : ''}

    <div class="f-pane" data-fpane="notas" hidden>
      <div class="privado"><label for="f-notas">Suas anotações <span class="mut">(só você vê)</span></label><textarea id="f-notas" rows="5">${esc(notas)}</textarea></div>
    </div>

    <div class="linha"><button type="submit" class="btn">Salvar tudo</button>${editando ? '<button type="button" class="btn claro perigo" id="apagar">Apagar aluno</button>' : ''}<span class="mut peq" id="st" aria-live="polite"></span></div>
  </form>`;
  const f = $('f');
  f.querySelectorAll('.f-tab').forEach(b => {
    b.onclick = () => {
      const t = b.dataset.ftab;
      f.querySelectorAll('.f-tab').forEach(x => x.classList.toggle('on', x === b));
      f.querySelectorAll('.f-pane').forEach(p => { p.hidden = p.dataset.fpane !== t; });
      if ($('cad-al')) $('cad-al').hidden = t !== 'notas';
      if (t === 'evolucao' && editando && $('rs-box') && !$('rs-box').dataset.ok) { $('rs-box').dataset.ok = '1'; mostrarExercicios($('rs-box'), editando); mostraAudios($('tr-evo'), a); }
    };
  });
  ligaTrilha(f);
  f.querySelectorAll('.perm-ck').forEach(ck => {
    ck.onchange = () => ck.closest('.perm-row').classList.toggle('on', ck.checked);
  });
  if ($('btn-pos')) $('btn-pos').onclick = () => {
    const v = $('f-pos').value.trim(); if (!v) return;
    $('f-recado').value = v;
    const hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    $('f-notas').value = `[${hoje}] ${v}\n` + $('f-notas').value;
    $('f-pos').value = '';
    $('st').textContent = 'Resumo aplicado — clique em Salvar tudo ✓';
  };
  $('voltar').onclick = () => lista();
  if (editando) $('prev-ab').onclick = () => previa(editando);
  if (editando) { area.insertAdjacentHTML('beforeend', '<section class="cx" id="cad-al" hidden></section>'); cadernoDoAluno(editando); atividadesDoAluno(editando); }
  if (!editando) lePerfis().then(ps => {
    const ja = new Set(alunos.map(x => x.id)), livres = ps.filter(p => !ja.has(p.email));
    $('f-pessoas').innerHTML = livres.map(p => `<option value="${esc(p.email)}">${esc(p.nome || '')}</option>`).join('');
    $('f-pdica').textContent = livres.length ? livres.length + (livres.length > 1 ? ' pessoas que já entraram no site aparecem na lista ao clicar no campo.' : ' pessoa que já entrou no site aparece na lista ao clicar no campo.') : 'Quando alguém entrar no site com a conta, o e-mail aparece aqui para você escolher.';
    $('f-email').addEventListener('change', () => { const p = ps.find(x => x.email === $('f-email').value.trim().toLowerCase()); if (p && p.nome && !$('f-nome').value.trim()) $('f-nome').value = p.nome; });
  });
  f.addEventListener('click', e => {
    const x = e.target.closest('.x'); if (x) { x.parentNode.remove(); return; }
    const cp = e.target.closest('.copia'); if (cp) { const u = cp.parentNode.querySelector('input').value.trim(); if (u) navigator.clipboard.writeText(u).then(() => { cp.textContent = '✓'; setTimeout(() => cp.textContent = '⧉', 1500); }).catch(() => {}); return; }
    const rl = e.target.closest('[data-tira-link]'); if (rl) { tiraLink(Number(rl.dataset.tiraLink), rl); return; }
    if (e.target.closest('#pk-abre')) { abrePicker(i => { fechaPicker(); $('ms').insertAdjacentHTML('beforeend', linhaMat({ t: tituloDe(i), url: absUrl(i.url), cat: i.id })); const inp = $('ms').lastElementChild.querySelector('[data-k="url"]'); inp.focus(); inp.select(); }); return; }
    const ad = e.target.closest('[data-add]'); if (!ad) return;
    const k = ad.dataset.add, alvo = { h: 'hs', v: 'vs', p: 'ps', m: 'ms', g: 'gs' }[k], html = { h: linhaHorario, v: linhaAvulsa, p: linhaPular, m: linhaMat, g: linhaGrav }[k]();
    $(alvo).insertAdjacentHTML('beforeend', html); const inp = $(alvo).lastElementChild.querySelector('input,select'); if (inp) inp.focus();
  });
  if (editando) $('apagar').onclick = async () => {
    if (!confirm('Apagar este aluno? Ele deixa de ver as aulas, e as suas anotações sobre ele também são apagadas.')) return;
    try { await deleteDoc(doc(db, 'aulas', editando)); await deleteDoc(doc(db, 'aulas_notas', editando)).catch(() => {}); alunos = alunos.filter(x => x.id !== editando); lista(); }
    catch (e) { $('st').textContent = 'Não consegui apagar. Tente de novo.'; }
  };
  f.onsubmit = async e => {
    e.preventDefault();
    const email = $('f-email').value.trim().toLowerCase(), st = $('st');
    if (!editando && alunos.some(x => x.id === email)) { st.textContent = 'Esse e-mail já está cadastrado.'; return; }
    const permissoes = Object.assign({}, a.permissoes || {});
    f.querySelectorAll('.perm-ck').forEach(ck => { permissoes[ck.dataset.perm] = ck.checked; });
    const dados = {
      nome: $('f-nome').value.trim(), email, meet: $('f-meet').value.trim().replace(/^(https:\/\/meet\.google\.com\/)meet\//i, '$1'), dur: Number($('f-dur').value) || 60, ativo: $('f-ativo').checked, permissoes,
      horarios: [...f.querySelectorAll('[data-tipo="h"]')].map(r => ({ dia: Number(r.querySelector('select').value), hora: r.querySelector('input').value })).filter(h => h.hora),
      avulsas: [...f.querySelectorAll('[data-tipo="v"] input')].map(i => i.value).filter(Boolean).sort(),
      pular: [...f.querySelectorAll('[data-tipo="p"] input')].map(i => i.value).filter(Boolean).sort(),
      material: [...f.querySelectorAll('[data-tipo="m"]')].map(leMat).filter(m => m.t),
      recado: $('f-recado').value.trim(), tarefa: $('f-tarefa').value.trim(), gravacoes: [...f.querySelectorAll('[data-tipo="g"]')].map(r => { const [t, u] = r.querySelectorAll('input'); const url = u.value.trim(); return { t: t.value.trim() || url, url }; }).filter(m => m.t),
      trilha: leTrilha(f), audioVisto: a.audioVisto || '',
      gravar: a.gravar || [], avatar: a.avatar || '', feitos: a.feitos || [], links: a.links || [], resumo: a.resumo || null, recesso: a.recesso || null, nivelProf: a.nivelProf || 'Iniciante · Viagem', missaoViagem: a.missaoViagem || '', tarefaFeita: (a.tarefaFeita && a.tarefaFeita === $('f-tarefa').value.trim()) ? a.tarefaFeita : '', atualizado: new Date().toISOString()
    };
    st.textContent = 'Salvando…';
    try {
      if (editando) { try { const at = await getDoc(doc(db, 'aulas', email)); if (at.exists()) { const v = at.data(); ['gravar', 'avatar', 'feitos', 'links', 'resumo'].forEach(k => { if (v[k] !== undefined) dados[k] = v[k]; }); } } catch (e) {} }
      await setDoc(doc(db, 'aulas', email), dados);
      await setDoc(doc(db, 'aulas_notas', email), { texto: $('f-notas').value });
      const i = alunos.findIndex(x => x.id === email); const novo = { id: email, ...dados };
      if (i >= 0) alunos[i] = novo; else alunos.push(novo); a = novo;
      alunos.sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
      editando = email; st.textContent = 'Salvo ✓';
      if (permissoes.gramN2 && !(await liberaAtivFicha(email))) st.textContent = 'Salvo, mas a Biblioteca Unirversos não liberou';
      else if (permissoes.gramN2) atividadesDoAluno(email);
    } catch (x) { console.warn(x); st.textContent = 'Não consegui salvar. Confira a internet e tente de novo.'; }
  };
}
onAuthStateChanged(auth, u => { if (u) carrega(); else area.innerHTML = ''; });
