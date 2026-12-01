/* Unirversos · Aulas particulares dentro da Área do aluno (/aluno/)
   Firestore: aulas/{email em minúsculas} — só o próprio aluno (e-mail confirmado) e a professora conseguem ler.
   Quem não é aluno particular não vê nada. Textos em português ou inglês (aluno/i18n.js). */
import { auth, db } from "/idiomas/dados/conta.js?v=6";
import { doc, getDoc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { proximas, chave } from "/aulas/aulas-comum.js?v=2";

const ANTES = 15 * 60e3;            /* o botão fica ativo 15 minutos antes */
const PRAZO = 12 * 3600e3;          /* remarcar: só com 12 horas de antecedência */
const REMARCAR = '5519996390950';   /* WhatsApp com DDI e DDD, só dígitos; vazio = e-mail */
const EMAIL = 'unirversos.idiomas@gmail.com';
const L = window.UniL, t = L.t;
const $ = id => document.getElementById(id), area = $('area');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const longe = new Date().getTimezoneOffset() !== 180;
const fmt = (d, o) => d.toLocaleString(L.loc, o);
const hora = (d, tz) => fmt(d, Object.assign({ hour: '2-digit', minute: '2-digit', hour12: false }, tz ? { timeZone: tz } : {}));
const quando = d => fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + hora(d) + (longe ? ' (' + hora(d, 'America/Sao_Paulo') + ' ' + t('emBrasilia') + ')' : '');
const linkOk = u => /^https:\/\//.test(u || '');
/* texto com links: o que começa com https:// vira link clicável (abre em nova aba) */
const comLinks = s => esc(s).replace(/https:\/\/[^\s<]+[^\s<.,;:!?)\]'"]/g, u => `<a class="lk" href="${u}" target="_blank" rel="noopener">${u.replace(/^https:\/\/(www\.)?/, '').slice(0, 48)}${u.length > 56 ? '…' : ''} ↗</a>`);
/* prévia: a professora abre /aluno/?ver=e-mail e vê a tela do aluno, só para olhar (nada é gravado) */
const PROFS = ['unirversos.idiomas@gmail.com'];
const PREVIA = (new URLSearchParams(location.search).get('ver') || '').trim().toLowerCase();
let soLeitura = false;
const grava = d => soLeitura ? Promise.resolve() : updateDoc(doc(db, 'aulas', meuEmail), d);
let parar = null, aula = null, timer = null, meuEmail = '', aberto = false, novos = { recado: false, tarefa: false, itens: new Set() };

/* formato do material + seta "↗" quando abre fora do site */
function tipo(u){
  try {
    const x = new URL(u), h = x.hostname.replace(/^www\./, ''), path = x.pathname.toLowerCase(), en = L.lang === 'en';
    if (/\.pdf$/.test(path)) return 'PDF';
    if (h === 'docs.google.com') return /\/presentation\//.test(path) ? 'Slides' : /\/spreadsheets\//.test(path) ? (en ? 'Sheet' : 'Planilha') : /\/forms\//.test(path) ? (en ? 'Form' : 'Formulário') : (en ? 'Doc' : 'Documento');
    if (h === 'drive.google.com') return 'Drive';
    if (/(^|\.)youtube\.com$|^youtu\.be$/.test(h) || /\.(mp4|mov|webm)$/.test(path)) return en ? 'Video' : 'Vídeo';
    if (/\.(mp3|m4a|wav|ogg)$/.test(path)) return en ? 'Audio' : 'Áudio';
    if (/\.(png|jpe?g|webp|gif)$/.test(path)) return en ? 'Image' : 'Imagem';
  } catch (e) {}
  return '';
}
const fora = u => { try { return !/(^|\.)unirversos\.com$/.test(new URL(u).hostname); } catch (e) { return true; } };
const idItem = m => (m.t || '') + '|' + (m.url || '');
const tagNovo = sim => sim ? ` <em class="tag novo">${t('novo')}</em>` : '';
const linkMat = m => {
  const n = tagNovo(novos.itens.has(idItem(m)));
  if (!linkOk(m.url)) return esc(m.t) + n;
  const tp = tipo(m.url), ext = fora(m.url);
  return `<a href="${esc(m.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(m.t)}${tp ? ` <span class="fmt">${tp}</span>` : ''} <span aria-hidden="true">${ext ? '↗' : '→'}</span>${ext ? `<span class="sr">${t('novaAba')}</span>` : ''}</a>${n}`;
};

/* materiais da biblioteca livre: ícone, etiqueta de parte paga, frase da professora e "✓ fiz" */
const CAT = (window.UniCursos || []).flatMap(sc => sc.itens);
const EN = () => L.lang === 'en';
const TX = { fiz: () => EN() ? 'Done' : 'Fiz', feito: () => EN() ? '✓ done' : '✓ fiz', mandar: () => EN() ? '📎 Send a link to your teacher' : '📎 Mandar um link para a professora',
  tit: () => EN() ? 'What is it? (optional)' : 'O que é? (opcional)', env: () => EN() ? 'Send' : 'Enviar', ok: () => EN() ? 'Sent ✓' : 'Enviado ✓',
  seus: () => EN() ? 'links you sent' : 'links que você mandou', libera: () => EN() ? 'This still needs to be enabled. Tell your teacher.' : 'Isso ainda precisa ser liberado. Avise a professora.',
  ruim: () => EN() ? 'Paste a link starting with https://' : 'Cole um link que comece com https://' };
const icoCat = (i, m) => i ? `<span class="mi" style="--c:var(--c-${i.c})" aria-hidden="true"><svg viewBox="0 0 24 24">${i.svg}</svg></span>` : m && m.emo ? `<span class="mi emo" aria-hidden="true">${esc(m.emo)}</span>` : '';
function itemMat(m){
  const i = m.cat && CAT.find(x => x.id === m.cat), fez = (aula.feitos || []).includes(m.url);
  return `<li class="mat-i${i || m.emo ? ' doCat' : ''}">${icoCat(i, m)}<span class="mat-c">${linkMat(m)}${i && i.pg ? ` <span class="pg">${esc(i.pg)}</span>` : ''}${m.nota ? `<span class="mat-n">${comLinks(m.nota)}</span>` : ''}</span>${linkOk(m.url) ? `<button type="button" class="fiz${fez ? ' on' : ''}" data-fiz="${esc(m.url)}" aria-pressed="${fez}">${fez ? TX.feito() : TX.fiz()}</button>` : ''}</li>`;
}
/* abrir aqui: planilha, documento, apresentação e arquivos do Drive (PDF, áudio, vídeo) abrem dentro da página.
   Um material pode ter um áudio junto (m.au): o PDF e o áudio aparecem na mesma tela, com o Caderno e o Dicionário ao lado. */
let planAberta = '', planCheia = false, temAtiv = false;
const gid = u => (u.match(/\/d\/([\w-]+)/) || [])[1];
const tipoAqui = u => !u ? '' : /^https:\/\/docs\.google\.com\/spreadsheets\/d\//.test(u) ? 'plan'
  : /^https:\/\/docs\.google\.com\/document\/d\//.test(u) ? 'doc' : /^https:\/\/docs\.google\.com\/presentation\/d\//.test(u) ? 'slides'
  : /^https:\/\/drive\.google\.com\/file\/d\//.test(u) ? 'drive' : '';
const ehPlan = u => !!tipoAqui(u);
const ICO_AQUI = { plan: '📊', doc: '📄', slides: '🖼️', drive: '📁' };
const planEmbed = u => { const t = tipoAqui(u), id = gid(u);
  if (t === 'plan') { const g = (u.match(/[#&?]gid=(\d+)/) || [])[1]; return `https://docs.google.com/spreadsheets/d/${id}/edit${g ? '#gid=' + g : ''}`; }
  if (t === 'doc') return `https://docs.google.com/document/d/${id}/preview`;
  if (t === 'slides') return `https://docs.google.com/presentation/d/${id}/preview`;
  return `https://drive.google.com/file/d/${id}/preview`; };
const auEmbed = u => gid(u || '') ? `https://drive.google.com/file/d/${gid(u)}/preview` : '';
/* bibliotecas e trilhas liberadas pela professora (campo permissoes em aulas/{email}) */
const BIBS_ALUNO = [
  { id:'mapas', ico:'🗺️', nome:'Trilha dos 12 Mapas', nomeEn:'12 Survival Maps', desc:'Roleplay, áudio e vocabulário por cenário.', url:'/idiomas/japones/', padrao:true },
  { id:'bibLivre', ico:'📚', nome:'Biblioteca Livre', nomeEn:'Open Library', desc:'Curadoria de Hiragana, Katakana e materiais gratuitos.', url:'/idiomas/biblioteca/', padrao:true },
  { id:'bibExcl', ico:'✨', nome:'Biblioteca Exclusiva', nomeEn:'Exclusive Library', desc:'PDFs, áudios e guias exclusivos da professora.', url:'/idiomas/teste/biblioteca-exclusiva/', padrao:false },
  { id:'karaoke', ico:'🎤', nome:'Karaokê com Furigana', nomeEn:'Karaoke with Furigana', desc:'Treine leitura e escuta com músicas japonesas.', url:'/idiomas/planeta-utopia/salao/karaoke/', padrao:false }
];
function blocoBibliotecas(a){
  const itens = [];
  const temBibExcl = (a && a.permissoes && a.permissoes.bibExcl) || (a && a.habilidades && (a.habilidades.avancado === 'open' || a.habilidades.avancado === 'done'));
  if (temBibExcl) itens.push({ ico:'✨', nome: EN() ? 'Exclusive Library' : 'Biblioteca Exclusiva', desc: EN() ? 'Exclusive PDFs, audio and guides from your teacher.' : 'PDFs, áudios e guias exclusivos da professora.', url:'/idiomas/teste/biblioteca-exclusiva/' });
  if (temAtiv) itens.push({ ico:'✦', nome: EN() ? 'Activities Room' : 'Sala de Atividades', desc: EN() ? 'Exclusive exercises unlocked for you.' : 'Exercícios exclusivos liberados pela professora.', url:'/idiomas/atividades/' });
  if (!itens.length) return '';
  return `<div class="bloco"><p class="eyebrow verde">✦ ${EN() ? 'Exclusive rooms unlocked' : 'Salas exclusivas liberadas'}</p>
    <div class="bib-grid">${itens.map(b => `<a class="bib-c" href="${esc(b.url)}"><b>${b.ico} ${esc(b.nome)}</b><span>${esc(b.desc)}</span></a>`).join('')}</div></div>`;
}

/* Plano de desbloqueio de habilidades + envio leve anti-regressão para a professora */
let resumoEnviadoAssinatura = '';
function resumoEfetivo(){
  const H = window.UniHabilidades;
  if (!H) return null;
  const remoto = aula && aula.resumo;
  if (soLeitura && remoto) return remoto;
  const local = H.coletarResumoLocal();
  return H.mesclarResumos ? H.mesclarResumos(local, remoto) : local;
}

function pintaHabilidades(){
  const box = $('hab-plano'), H = window.UniHabilidades;
  if (!box || !H) return;
  const en = EN();
  const r = resumoEfetivo();
  if (window.UniAtualizaCarteirinha && r) window.UniAtualizaCarteirinha(r);
  const lista = H.avaliarHabilidades(r, aula && aula.habilidades, aula && aula.permissoes, L.lang);
  const abertas = lista.filter(h => h.estado !== 'locked').length;
  const dom = lista.filter(h => h.estado === 'done').length;
  const ch = $('cart-habs'); if (ch) ch.textContent = `${abertas}/${lista.length}`;
  const hr = $('hab-resumo'); if (hr) hr.textContent = en
    ? `${abertas} of ${lista.length} skills unlocked · ${dom} mastered`
    : `${abertas} de ${lista.length} habilidades liberadas · ${dom} dominada(s)`;
  if (!soLeitura && H.detectarNovidades) {
    const novas = H.detectarNovidades(lista);
    const cel = $('hab-celebracao');
    if (cel && novas.length) {
      const msg = novas.map(n => {
        const nm = en ? (n.h.nomeEn || n.h.nome) : n.h.nome;
        return n.tipo === 'done'
          ? (en ? `🏆 Skill mastered: ${n.h.num} · ${nm}!` : `🏆 Habilidade dominada: ${n.h.num} · ${nm}!`)
          : (en ? `🎉 New skill unlocked: ${n.h.num} · ${nm}!` : `🎉 Nova habilidade liberada: ${n.h.num} · ${nm}!`);
      }).join(' ');
      cel.innerHTML = `<span>${esc(msg)}</span><button type="button" class="mini-b" id="cel-x" style="min-height:30px;padding:2px 10px">OK ✓</button>`;
      cel.hidden = false;
      $('cel-x').onclick = () => { cel.hidden = true; };
    }
  }
  const ST_TXT = { open: en ? 'Unlocked' : '✨ Liberada', done: en ? 'Mastered ✓' : '✓ Dominada', locked: en ? 'Next stage' : '🔒 Próxima etapa' };
  box.innerHTML = lista.map(h => `
    <article class="hab-card ${h.estado}">
      <div class="hab-main">
        <div class="hab-head">
          <span class="hab-num">${h.num}</span>
          <strong style="font-size:15.5px">${h.ico} ${esc(en ? (h.nomeEn || h.nome) : h.nome)}</strong>
          <span class="hab-st ${h.estado}">${ST_TXT[h.estado]}</span>
        </div>
        <p class="mut peq" style="margin:0">${esc(en ? (h.descEn || h.desc) : h.desc)}</p>
        <div class="linha" style="gap:10px">
          <div class="hab-bar" style="flex:1" aria-hidden="true"><i style="width:${h.pct}%"></i></div>
          <span class="mut" style="font-size:12px">${esc(h.motivo)}</span>
        </div>
      </div>
      <div class="linha" style="gap:6px">
        ${h.estado !== 'locked' && h.url2 ? `<a class="mini-b" href="${esc(h.url2)}" style="min-height:34px;padding:4px 12px">${esc(en ? (h.label2En || h.label2) : h.label2)}</a>` : ''}
        ${h.estado !== 'locked' ? `<a class="mini-b pri" href="${esc(h.url)}" style="min-height:34px;padding:4px 14px">${en ? 'Practice →' : 'Praticar →'}</a>` : ''}
      </div>
    </article>`).join('');

  /* Matriz compacta dos 12 Mapas e Medalhas em selos leves */
  const mz = $('mz-aluno');
  if (mz && H.renderMatrizHtml) mz.innerHTML = H.renderMatrizHtml(r.mapasBits, !soLeitura);
  const mg = $('med-grid');
  if (mg && H.avaliarMedalhas) {
    mg.innerHTML = H.avaliarMedalhas(r, L.lang).map(m => `
      <span class="med-c ${m.ok ? 'ok' : 'off'}" title="${esc(m.desc)}">
        <span class="med-ic" aria-hidden="true">${m.emo}</span>
        <b>${esc(m.nome)}</b>
      </span>`).join('');
  }
}

async function enviaResumo(manual){
  const H = window.UniHabilidades;
  if (!H || !aula || !meuEmail || soLeitura) return;
  const merged = resumoEfetivo();
  const sig = H.assinaturaResumo(merged);
  const remoto = aula.resumo || null;
  if (!manual && (sig === resumoEnviadoAssinatura || (H.ehMaisRico && !H.ehMaisRico(merged, remoto)))) return;
  const st = $('st-sync-prof');
  if (manual && st) st.textContent = EN() ? 'Sending progress to teacher…' : 'Enviando evolução para a professora…';
  try {
    const payload = Object.assign({}, merged, { sig, atualizadoEm: new Date().toISOString() });
    await grava({ resumo: payload });
    aula.resumo = payload;
    resumoEnviadoAssinatura = sig;
    if (manual && st) st.textContent = EN() ? 'Progress sent to teacher ✓' : 'Evolução enviada para a professora ✓';
  } catch (e) {
    console.warn('resumo', e);
    if (manual && st) st.textContent = (e && e.code === 'permission-denied')
      ? (EN() ? 'Progress sync still needs to be enabled in Firebase rules (resumo field). Let your teacher know.' : 'O envio de evolução ainda precisa ser liberado nas regras do Firebase (campo resumo). Avise a professora.')
      : (EN() ? 'Could not send right now.' : 'Não consegui enviar agora.');
  }
}
if ($('btn-sync-prof')) $('btn-sync-prof').onclick = () => enviaResumo(true);
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setTimeout(() => { if (aula) pinta(); pintaHabilidades(); }, 25)));
pintaHabilidades();
function cardMat(m){
  const i = m.cat && CAT.find(x => x.id === m.cat), fez = (aula.feitos || []).includes(m.url);
  const podeVisor = ehPlan(m.url), tp = tipo(m.url), n = tagNovo(novos.itens.has(idItem(m)));
  const acao = !linkOk(m.url) ? '' : podeVisor
    ? `<button type="button" class="mini-b pri" data-plan="${esc(m.url)}">${ICO_AQUI[tipoAqui(m.url)]} ${EN() ? 'Open here' : 'Abrir aqui'}${m.au ? ' 🎧' : ''}</button>`
    : `<a class="mini-b pri" href="${esc(m.url)}"${fora(m.url) ? ' target="_blank" rel="noopener"' : ''}>${EN() ? 'Open' : 'Abrir'} ${fora(m.url) ? '↗' : '→'}</a>`;
  return `<div class="lic-card${fez ? ' feita' : ''}">
    <div class="lic-main">${icoCat(i, m)}<div class="mat-c"><strong>${esc(m.t)}${tp ? ` <span class="fmt">${tp}</span>` : ''}${n}</strong>${i && i.pg ? ` <span class="pg">${esc(i.pg)}</span>` : ''}${m.nota ? `<span class="mat-n">${comLinks(m.nota)}</span>` : ''}</div></div>
    <div class="linha">${linkOk(m.url) ? `<button type="button" class="fiz${fez ? ' on' : ''}" data-fiz="${esc(m.url)}" aria-pressed="${fez}">${fez ? TX.feito() : TX.fiz()}</button>` : ''}${acao}</div>
  </div>`;
}
function blocoPlan(a){
  const ps = (a.material || []).filter(m => m && ehPlan(m.url));
  if (planAberta && !ps.some(m => m.url === planAberta)) { planAberta = ''; planCheia = false; }
  setTimeout(montaPlan, 0);
  const lista = (a.material || []).filter(m => m && m.t);
  if (!lista.length) return '';
  return `<div class="bloco"><p class="eyebrow">📚 ${EN() ? 'Your lessons & materials' : 'Suas lições e materiais'}</p>
    <div class="lic-grid">${lista.map(cardMat).join('')}</div><p class="mut peq" id="st-m" aria-live="polite"></p></div>`;
}
/* visor amplo em modal (92% da tela): fora do #area para o timer de 30s não recarregar o conteúdo */
function montaPlan(){
  let box = $('plan-area');
  if (!box) { box = document.createElement('section'); box.id = 'plan-area'; box.className = 'visor-bg'; document.body.appendChild(box); }
  const atual = planAberta && (aula && (aula.material || []).find(m => m.url === planAberta));
  box.hidden = !atual;
  if (!atual) { box.innerHTML = ''; box.dataset.u = ''; return; }
  const t = tipoAqui(atual.url), nomeApp = { plan: 'Google Sheets', doc: 'Google Docs', slides: 'Google Slides', drive: 'Google Drive' }[t];
  const bar = `<div class="plan-bar"><b>${ICO_AQUI[t]} ${esc(atual.t)}</b><span class="esp"></span><a class="mini-b" href="${esc(atual.url)}" target="_blank" rel="noopener">${EN() ? 'Open in' : 'Abrir no'} ${nomeApp} ↗</a><button type="button" class="mini-b pri" id="plan-fecha">✕ ${EN() ? 'Close' : 'Fechar'}</button></div>`;
  const chave = atual.url + '|' + (atual.au || '');
  if (box.dataset.u !== chave) {
    const au = auEmbed(atual.au);
    box.innerHTML = `<div class="visor-box" role="dialog" aria-label="${esc(atual.t)}">${bar}` +
      (au ? `<div class="au-bar"><span>🎧 ${EN() ? 'Audio' : 'Áudio'}</span><iframe class="au-if" src="${esc(au)}" title="${EN() ? 'Audio' : 'Áudio'}: ${esc(atual.t)}" allow="autoplay"></iframe></div>` : '') +
      `<iframe class="plan-if" src="${esc(planEmbed(atual.url))}" title="${esc(atual.t)}" allow="clipboard-read; clipboard-write; autoplay; fullscreen"></iframe>` +
      `<div class="visor-foot">${atual.nota ? `<p class="mat-n">${comLinks(atual.nota)}</p>` : ''}<p class="mut peq">${EN() ? 'If Google asks you to sign in, use the e-mail the file was shared with, or click Open in Google.' : 'Se pedir login, entre com o e-mail com que o arquivo foi compartilhado, ou clique em Abrir no Google.'}</p></div></div>`;
    box.dataset.u = chave;
  } else {
    const oldBar = box.querySelector('.plan-bar');
    if (oldBar) oldBar.outerHTML = bar;
  }
  box.onclick = e => { if (e.target === box) { planAberta = ''; planCheia = false; pinta(); } };
  $('plan-fecha').onclick = () => { planAberta = ''; planCheia = false; pinta(); };
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && planAberta) { planAberta = ''; planCheia = false; pinta(); } });
const erroPerm = (e, el) => { console.warn(e); if (el) el.textContent = e && e.code === 'permission-denied' ? TX.libera() : t('erroSalvar'); };

/* o que mudou desde a última visita (recado, tarefa, materiais, gravações) ganha a etiqueta "novo" */
function calculaNovos(a){
  const k = (soLeitura ? 'uniAulasPrevia:' : 'uniAulasVisto:') + meuEmail, itens = [].concat(a.material || [], a.gravacoes || []).filter(m => m && m.t).map(idItem);
  let v = null; try { v = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
  if (v) {
    novos.recado = !!a.recado && a.recado !== v.recado;
    novos.tarefa = !!a.tarefa && a.tarefa !== v.tarefa;
    const antes = new Set(v.itens || []); novos.itens = new Set(itens.filter(i => !antes.has(i)));
  }
  try { localStorage.setItem(k, JSON.stringify({ recado: a.recado || '', tarefa: a.tarefa || '', itens })); } catch (e) {}
}

/* mudança que chega com a página aberta: recado, tarefa e materiais novos ganham a etiqueta "novo" */
function marcaMudancas(antes, agora){
  if (agora.recado && agora.recado !== antes.recado) novos.recado = true;
  if (agora.tarefa && agora.tarefa !== antes.tarefa) novos.tarefa = true;
  const ids = x => new Set([].concat(x.material || [], x.gravacoes || []).filter(m => m && m.t).map(idItem));
  const vistos = ids(antes); ids(agora).forEach(i => { if (!vistos.has(i)) novos.itens.add(i); });
}

/* avatar: a professora também vê na lista de alunos */
function mandaAvatar(){
  if (!aula || !meuEmail) return;
  let a = null; try { a = window.UtopiaAvatar && window.UtopiaAvatar.load(); } catch (e) {}
  const v = a && a.sel ? JSON.stringify(a.sel) : '';
  if ((aula.avatar || '') !== v) grava({ avatar: v }).then(() => { aula.avatar = v; }).catch(() => {});
}
document.addEventListener('uni-progresso', mandaAvatar);

function falta(ms){
  const m = Math.round(ms / 60e3), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mi = m % 60;
  return d ? `${d} ${d > 1 ? t('dias') : t('dia')}${h ? ' ' + t('e') + ' ' + h + ' h' : ''}` : h ? `${h} h${mi ? ' ' + t('e') + ' ' + mi + ' min' : ''}` : `${mi} min`;
}
const icoGrav = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/></svg>';
const btnGravar = (v, a) => { const on = (a.gravar || []).includes(chave(v.ini));
  return `<button type="button" class="gravar${on ? ' on' : ''}" data-gravar="${chave(v.ini)}" aria-pressed="${on}">${icoGrav}${on ? t('gravPedida') : t('pedirGrav')}</button>`; };

function pinta(){
  const a = aula, prox = proximas(a, 5), agora = Date.now(), p = prox[0], feita = !!a.tarefa && a.tarefaFeita === a.tarefa;
  /* cartão principal: próxima aula, entrar, gravação, recado e tarefa */
  let c = '';
  if (!p) c = `<p class="eyebrow">${t('aulaPart')}</p><h2>${t('semAula')}</h2><p class="mut">${t('semAulaDesc')}</p>`;
  else {
    const abertaAgora = agora >= p.ini - ANTES && agora < p.fim, agoraMesmo = agora >= p.ini;
    c = `<p class="eyebrow">${t('aulaPart')} · ${agoraMesmo ? t('agora') : t('proxima')}</p><h2 class="cap">${esc(quando(p.ini))}</h2>`
      + (abertaAgora && linkOk(a.meet)
        ? `<a class="btn grande primary" id="entrar-meet" href="${esc(a.meet)}" target="_blank" rel="noopener">${t('entrar')} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 10l5-3v10l-5-3z"/><rect x="3" y="6" width="12" height="12" rx="2"/></svg></a><p class="mut peq">${t('abreMeet')}</p>`
        : abertaAgora ? `<p class="mut">${t('semLink')}</p>`
        : `<p class="mut">${t('faltam', { f: falta(p.ini - agora) })}</p><span class="btn grande off" aria-disabled="true">${t('entrar')}</span>`);
    if (agora < p.ini) c += `<div class="linha">${btnGravar(p, a)}<span class="mut peq">${t('gravDica')}</span></div>`;
  }
  if (a.missaoViagem) c += `<div class="bloco" style="border-left:4px solid var(--pink);padding:8px 14px;background:#fff8f9;border-radius:8px;border-top:0"><p class="eyebrow">🧭 ${EN() ? 'Your mission for this trip' : 'Sua missão nesta viagem'}${a.nivelProf ? ` · <span style="color:var(--sage)">${esc(a.nivelProf)}</span>` : ''}</p><p class="pre" style="font-weight:700">${comLinks(a.missaoViagem)}</p></div>`;
  if (a.recado) c += `<div class="bloco"><p class="eyebrow verde">${t('recado')}${tagNovo(novos.recado)}</p><p class="pre">${comLinks(a.recado)}</p></div>`;
  if (a.tarefa) c += `<div class="bloco"><p class="eyebrow">${t('tarefa')}${tagNovo(novos.tarefa)}</p><label class="tarefa${feita ? ' feita' : ''}"><input type="checkbox" id="feita"${feita ? ' checked' : ''}><span class="pre">${comLinks(a.tarefa)}</span></label><p class="mut peq" id="st-t" aria-live="polite">${feita ? t('feita') : ''}</p></div>`;
  c += blocoPlan(a);
  c += blocoBibliotecas(a);
  if (p) c += `<button type="button" class="remarcar" id="anotar" style="align-self:flex-start">${t('anotar')}</button>`;

  /* detalhes secundários: enviar link, gravações, horários fixos e remarcação */
  const gravs = (a.gravacoes || []).filter(m => m && m.t).map(m => `<li>${linkMat(m)}</li>`).join('');
  const sem = t('semana'), fixos = (a.horarios || []).map(h => t('toda', { d: sem[h.dia], h: esc(h.hora) })).join(' · ');
  const seg = prox.slice(1, 2).map(v => `<li class="li-aula"><span><span class="cap">${esc(quando(v.ini))}</span>${v.avulsa ? ` <em class="tag">${t('avulsa')}</em>` : ''}</span>${btnGravar(v, a)}</li>`).join('');
  const rem = prox.find(v => v.ini - agora >= PRAZO);
  let remarcar = '';
  if (rem) {
    const txt = t('remarcarMsg', { q: quando(rem.ini) });
    const href = REMARCAR ? 'https://wa.me/' + REMARCAR + '?text=' + encodeURIComponent(txt) : 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(t('remarcar')) + '&body=' + encodeURIComponent(txt);
    remarcar = `<a class="remarcar" href="${esc(href)}" target="_blank" rel="noopener">${t('remarcar')}</a>`;
  }
  const d = `<details class="det"${aberto ? ' open' : ''}><summary>${EN() ? 'More options (recordings, schedule & send link)' : 'Mais opções (gravações, horários e enviar link)'}</summary><div class="det-c">
      <div class="manda"><p class="eyebrow verde">${TX.mandar()}</p><form id="f-link" class="linha"><label class="sr" for="l-url">Link</label><input id="l-url" type="url" placeholder="https://…" required><label class="sr" for="l-t">${TX.tit()}</label><input id="l-t" type="text" placeholder="${TX.tit()}"><button class="btn" type="submit">${TX.env()}</button></form><p class="mut peq" id="st-l" aria-live="polite"></p>
        ${(a.links || []).length ? `<p class="mut peq">${TX.seus()}:</p><ul class="lst">${a.links.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.t || x.url)} ↗</a></li>`).join('')}</ul>` : ''}</div>
      ${gravs ? `<div><p class="eyebrow">${t('gravacoes')}</p><ul class="lst">${gravs}</ul></div>` : ''}
      <div><p class="eyebrow">${t('proximas')}</p>${fixos ? `<p>${fixos} <span class="mut">${t('horaBr')}</span></p>` : `<p class="mut">${t('semFixo')}</p>`}${seg ? `<p class="mut peq" style="margin-top:6px">${t('depois')}</p><ul class="lst">${seg}</ul>` : ''}</div>
      ${p ? `<div class="regra"><p class="peq">${t('regra')}</p>${remarcar}</div>` : ''}
    </div></details>`;
  area.innerHTML = `<section class="cx destaque">${c}${d}</section>`;

  area.querySelector('.det').addEventListener('toggle', e => { aberto = e.target.open; });
  area.querySelectorAll('[data-gravar]').forEach(b => b.onclick = async () => {
    const k = b.dataset.gravar, atual = (aula.gravar || []).filter(x => x >= chave(new Date()));
    const novo = atual.includes(k) ? atual.filter(x => x !== k) : atual.concat(k).sort();
    b.disabled = true;
    try { await grava({ gravar: novo }); aula.gravar = novo; pinta(); }
    catch (e) { console.warn(e); b.disabled = false; b.textContent = t('erroSalvar'); }
  });
  area.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => { planAberta = planAberta === b.dataset.plan ? '' : b.dataset.plan; planCheia = false; pinta(); });
  area.querySelectorAll('[data-fiz]').forEach(b => b.onclick = async () => {
    const u = b.dataset.fiz, on = (aula.feitos || []).includes(u); b.disabled = true;
    try { await grava({ feitos: on ? arrayRemove(u) : arrayUnion(u) }); /* a lista se atualiza sozinha pelo onSnapshot */ }
    catch (e) { b.disabled = false; erroPerm(e, $('st-m')); }
  });
  const fl = $('f-link');
  if (fl) fl.onsubmit = async e => {
    e.preventDefault(); const url = $('l-url').value.trim(), tt = $('l-t').value.trim();
    if (!linkOk(url)) { $('st-l').textContent = TX.ruim(); return; }
    const item = { url, t: tt.slice(0, 120), q: new Date().toISOString() };
    try { await grava({ links: arrayUnion(item) }); const s2 = $('st-l'); if (s2) s2.textContent = TX.ok(); }
    catch (x) { erroPerm(x, $('st-l')); }
  };
  /* Meet numa janela ao lado do site (no computador); no celular abre normal, no app do Meet */
  const em = $('entrar-meet');
  if (em) em.onclick = e => {
    if (window.innerWidth < 900 || !window.screen) return;
    const W = screen.availWidth, H = screen.availHeight, w = Math.max(480, Math.round(W * .42));
    const j = window.open(em.href, 'uniMeet', `popup=yes,width=${w},height=${H},left=${(screen.availLeft || 0) + W - w},top=${screen.availTop || 0}`);
    if (j) { e.preventDefault(); try { j.focus(); } catch (x) {} }
  };
  if ($('anotar')) $('anotar').onclick = () => { if (window.CadernoNovaSobre) window.CadernoNovaSobre(t('aulaDe', { d: p.ini.toLocaleDateString(L.loc, { day: 'numeric', month: 'long' }) }), p.ini); };
  const ck = $('feita');
  if (ck) ck.onchange = async () => {
    const valor = ck.checked ? a.tarefa : '';
    try { await grava({ tarefaFeita: valor }); aula.tarefaFeita = valor; pinta(); }
    catch (e) { console.warn(e); ck.checked = !ck.checked; $('st-t').textContent = t('erroSalvar'); }
  };
  clearTimeout(timer); timer = setTimeout(pinta, 30e3);
}

onAuthStateChanged(auth, async u => {
  if (!u) { area.innerHTML = ''; return; }
  if (!u.emailVerified) {
    area.innerHTML = `<section class="cx"><p class="eyebrow">${t('aulaPart')}</p><p class="mut">${t('confirma')}</p><div class="linha"><button class="btn" id="mandar" type="button">${t('mandar')}</button><button class="btn" id="ja" type="button">${t('jaConf')}</button></div><p class="mut peq" id="st" aria-live="polite"></p></section>`;
    $('mandar').onclick = async () => { try { await sendEmailVerification(u); $('st').textContent = t('mandado'); } catch (e) { $('st').textContent = t('naoMandou'); } };
    $('ja').onclick = async () => { await u.reload(); if (auth.currentUser.emailVerified) { await auth.currentUser.getIdToken(true); location.reload(); } else $('st').textContent = t('aindaNao'); };
    return;
  }
  try {
    const eu = u.email.toLowerCase();
    soLeitura = !!PREVIA && PROFS.includes(eu) && PREVIA !== eu;
    meuEmail = soLeitura ? PREVIA : eu;
    /* escuta o cadastro em tempo real: quando a professora salva, a área do aluno se atualiza sozinha (sem recarregar) */
    if (parar) parar();
    parar = onSnapshot(doc(db, 'aulas', meuEmail), s => {
      if (!s.exists()) { aula = null; clearTimeout(timer); area.innerHTML = `<p class="mut peq" style="padding:2px 0;border-left:3px solid var(--line);padding-left:10px">${t('semCadastro', { e: esc(meuEmail) })}</p>`; return; }
      const nova = s.data();
      if (!aula) calculaNovos(nova); else marcaMudancas(aula, nova);
      const primeira = !aula; aula = nova; pinta(); pintaHabilidades();
      /* só manda o avatar e o resumo uma vez ao abrir (se mudou): evita qualquer loop de gravação */
      if (primeira) { mandaAvatar(); enviaResumo(false); }
      if (!temAtiv) getDoc(doc(db, 'atividades', meuEmail)).then(x => { if (x.exists()) { temAtiv = true; if (aula) pinta(); } }).catch(() => {});
    }, e => { console.warn(e); if (!aula) area.innerHTML = `<section class="cx"><p class="eyebrow">${t('aulaPart')}</p><p class="mut peq">${t(e && e.code === 'permission-denied' ? 'semPermissao' : 'erroAulas')}</p></section>`; });
  } catch (e) { console.warn(e); area.innerHTML = ''; }
});
