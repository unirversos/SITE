/* Unirversos · Minha trilha + áudio para a professora, na Área do aluno.
   Trilha: campo "trilha" em aulas/{e-mail} = [{id, de:'AAAA-MM-DD', t, d, url}], escrito só pela professora na ficha.
   Feito: entra em "feitos" como 'trilha:{id}' (o aluno já pode gravar esse campo). Mapas concluídos entram como 'mapa:{slug}'.
   Áudio: aulas_audios/{e-mail}/itens/{id} (um documento por gravação). Sem a regra publicada, oferece o WhatsApp.
   Fica FORA do #area de propósito: o #area é redesenhado a cada 30 s e apagaria uma gravação em andamento. */
import { auth, db } from "/idiomas/dados/conta.js?v=6";
import { doc, updateDoc, arrayUnion, arrayRemove, setDoc, getDocs, collection, query, orderBy, limit, deleteDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { escolheSemana, MAX_SEG, dataBr } from "/aulas/trilha-comum.js?v=2";

const L = window.UniL, EN = () => L && L.lang === 'en', tx = (pt, en) => EN() ? en : pt;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const urlOk = u => /^https:\/\//.test(u || '') || /^\/(?!\/)/.test(u || '');
const MAX_BYTES = 680000; /* um documento do Firestore vai até 1 MB; em texto (base64) o áudio cresce 1/3 */
let cx = null, dados = null, email = '', ler = false, zap = '', chaveAtual = '', sinc = false;
let rec = null, fluxo = null, partes = [], ini = 0, rel = null, pronto = null, semana = null, enviados = null;
const $ = s => cx.querySelector(s);

/* chamado por /aulas/aluno.js sempre que o cadastro chega ou muda */
export function mostraTrilha(a, opc){
  email = opc.email; ler = !!opc.soLeitura; zap = opc.whats || '';
  const area = document.getElementById('area'); if (!area) return;
  if (!cx) { cx = document.createElement('section'); cx.id = 'minha-trilha'; cx.className = 'cx'; area.parentNode.insertBefore(cx, area); estilo(); }
  dados = a; const itens = (a.trilha || []).filter(x => x && x.t);
  if (!itens.length) { if (!rec) { cx.hidden = true; chaveAtual = ''; } mandaMapas(); return; }
  cx.hidden = false;
  const k = JSON.stringify([itens, (a.feitos || []).filter(f => /^trilha:/.test(f)), EN()]);
  if (k === chaveAtual) return; /* nada mudou: não mexe na gravação nem na tela */
  if (rec || pronto) { dados = a; return; }
  chaveAtual = k; pinta(itens); mandaMapas();
}
export function escondeTrilha(){ if (cx && !rec) cx.hidden = true; }

function pinta(itens){
  const fez = id => (dados.feitos || []).includes('trilha:' + id);
  const e = escolheSemana(itens, fez); semana = e.atual;
  const m = semana, on = fez(m.id), n = e.lista.indexOf(m) + 1;
  const outra = x => `<li>${fez(x.id) ? '✓' : '○'} ${urlOk(x.url) ? `<a href="${esc(x.url)}">${esc(x.t)}</a>` : esc(x.t)} <span class="mut peq">${esc(dataBr(x.de))}</span></li>`;
  cx.innerHTML = `<p class="eyebrow verde">🧭 ${tx('Minha trilha', 'My trail')} · ${tx('missão', 'mission')} ${n} ${tx('de', 'of')} ${e.lista.length}</p>
    <h2>${esc(m.t)}${on ? ` <em class="tag">✓ ${tx('feita', 'done')}</em>` : ''}</h2>
    ${e.futura ? `<p class="mut">${tx('Começa em', 'Starts on')} ${esc(dataBr(m.de))}. ${tx('Pode adiantar se quiser.', 'Feel free to start early.')}</p>` : ''}
    ${m.d ? `<p class="pre">${esc(m.d)}</p>` : ''}
    <ol class="tr-passos">
      ${urlOk(m.url) ? `<li><a class="btn" href="${esc(m.url)}"${/^https:/.test(m.url) && !/unirversos\.com/.test(m.url) ? ' target="_blank" rel="noopener"' : ''}>${tx('Abrir a missão', 'Open the mission')} →</a></li>` : ''}
      <li><button type="button" class="btn claro" id="tr-cad"${ler ? ' disabled' : ''}>📒 ${tx('Anotar no Caderno', 'Write in the Notebook')}</button><span class="mut peq">${tx('A professora vê só esta anotação.', 'Your teacher sees only this note.')}</span></li>
      ${/^\/(idiomas\/missoes|aluno\/comecar)\//.test(m.url || '') ? '' : '<li><div id="tr-grava"></div></li>'}
    </ol>
    <div class="linha"><button type="button" class="fiz${on ? ' on' : ''}" id="tr-fiz" aria-pressed="${on}"${ler ? ' disabled' : ''}>${on ? '✓ ' + tx('Missão feita', 'Mission done') : tx('Marcar como feita', 'Mark as done')}</button><span class="mut peq" id="tr-st" aria-live="polite"></span></div>
    ${e.lista.length > 1 ? `<details class="tr-mais"><summary>${tx('Ver todas as missões', 'See all missions')}</summary><ul>${e.lista.map(outra).join('')}</ul><p class="mut peq">${e.ritmo ? tx('No seu ritmo: quando você marca uma missão como feita, a próxima abre.', 'At your own pace: mark a mission as done and the next one opens.') : tx('Perdeu uma semana? Siga da missão atual. Nada acumula.', 'Missed a week? Carry on from the current one.')}</p></details>` : ''}
    <p style="margin:12px 0 0"><a class="btn claro" href="/aluno/audios/">🎧 ${tx('Meus áudios', 'My recordings')}</a> <span class="mut peq">${tx('Ouça, apague e grave de novo. As respostas da professora aparecem lá.', 'Listen, delete and record again. Teacher replies show up there.')}</span></p>`;
  $('#tr-cad').onclick = anota;
  $('#tr-fiz').onclick = async () => {
    const b = $('#tr-fiz'), k = 'trilha:' + m.id; b.disabled = true;
    try { await updateDoc(doc(db, 'aulas', email), { feitos: on ? arrayRemove(k) : arrayUnion(k) }); dados.feitos = (dados.feitos || []).filter(x => x !== k).concat(on ? [] : [k]); chaveAtual = ''; mostraTrilha(dados, { email, soLeitura: ler, whats: zap }); }
    catch (x) { console.warn(x); b.disabled = false; $('#tr-st').textContent = tx('Não consegui salvar. Confira a internet.', 'Could not save. Check your connection.'); }
  };
  $('#tr-env').addEventListener('toggle', ev => { if (ev.target.open) listaEnviados(); });
  botaoGravar();
}

/* ---------- Caderno: uma anotação por missão, já visível para a professora ---------- */
function anota(){
  const C = window.UniCaderno, F = window.UniCadernoFlutuante; if (!C) { location.href = '/idiomas/caderno/'; return; }
  const titulo = 'Missão · ' + semana.t;
  let n = C.vivas().find(x => (x.t || '').trim() === titulo);
  if (!n) { n = C.nova(); C.atualizar(n.id, { t: titulo, sp: true, x: 'O que eu falei ou ouvi:\n\n\nPalavras novas:\n\n\nMinha dúvida:\n' }); C.agora(); }
  if (F) F.abrirNota(n.id); else location.href = '/idiomas/caderno/?n=' + encodeURIComponent(n.id);
}

/* ---------- gravador ---------- */
const rel2 = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function botaoGravar(msg){
  const g = $('#tr-grava'); if (!g) return;
  const pode = !ler && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder;
  g.innerHTML = `<button type="button" class="btn claro" id="tr-rec"${pode ? '' : ' disabled'}>🎙️ ${tx('Gravar áudio para a professora', 'Record for your teacher')}</button> <span class="mut peq" id="tr-rst" aria-live="polite">${msg || (pode || ler ? tx('Até 90 segundos.', 'Up to 90 seconds.') : tx('Este navegador não grava. Mande pelo WhatsApp.', 'This browser cannot record.'))}</span>`;
  $('#tr-rec').onclick = comeca;
}
async function comeca(){
  if (rec) return;
  try { fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch (e) { botaoGravar(tx('O microfone está bloqueado. Libere nas permissões do navegador.', 'The microphone is blocked. Allow it in your browser settings.')); return; }
  const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x));
  partes = []; rec = new MediaRecorder(fluxo, Object.assign({ audioBitsPerSecond: 24000 }, tipo ? { mimeType: tipo } : {}));
  rec.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
  rec.onstop = () => {
    const seg = Math.min(MAX_SEG, Math.max(1, Math.round((Date.now() - ini) / 1000))), mime = (rec.mimeType || tipo || 'audio/webm').split(';')[0];
    clearInterval(rel); fluxo.getTracks().forEach(t => t.stop()); rec = null; fluxo = null;
    pronto = { blob: new Blob(partes, { type: mime }), seg, mime, missao: semana.t }; revisa();
  };
  ini = Date.now(); rec.start(1000);
  const g = $('#tr-grava');
  g.innerHTML = `<button type="button" class="btn" id="tr-para">⏹ ${tx('Parar', 'Stop')}</button> <b id="tr-rel" role="timer">0:00</b> <span class="mut peq">/ ${rel2(MAX_SEG)}</span>`;
  $('#tr-para').onclick = () => rec && rec.stop();
  rel = setInterval(() => { const s = (Date.now() - ini) / 1000; const r = $('#tr-rel'); if (r) r.textContent = rel2(s); if (s >= MAX_SEG && rec) rec.stop(); }, 250);
}
function revisa(){
  const u = URL.createObjectURL(pronto.blob), g = $('#tr-grava');
  g.innerHTML = `<audio controls src="${u}" style="width:100%;max-width:420px"></audio><div class="linha"><button type="button" class="btn" id="tr-ok">${tx('Enviar para a professora', 'Send to your teacher')}</button><button type="button" class="btn claro" id="tr-de">${tx('Gravar de novo', 'Record again')}</button></div><p class="mut peq" id="tr-rst" aria-live="polite"></p>`;
  $('#tr-de').onclick = () => { URL.revokeObjectURL(u); pronto = null; botaoGravar(); };
  $('#tr-ok').onclick = () => envia(u);
}
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
async function envia(u){
  const st = $('#tr-rst'), b = $('#tr-ok');
  if (pronto.blob.size > MAX_BYTES) { planoB(tx('O áudio ficou grande demais para o site.', 'The recording is too large for the site.')); return; }
  b.disabled = true; st.textContent = tx('Enviando…', 'Sending…');
  const q = new Date().toISOString(), id = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try {
    await setDoc(doc(db, 'aulas_audios', email, 'itens', id), { b64: await b64(pronto.blob), mime: pronto.mime, seg: pronto.seg, missao: pronto.missao.slice(0, 120), q });
    /* aviso leve para a lista da professora; se falhar, o áudio já chegou do mesmo jeito */
    updateDoc(doc(db, 'aulas', email), { feitos: arrayUnion('audio:' + q) }).catch(() => {});
    URL.revokeObjectURL(u); pronto = null; enviados = null; botaoGravar('<b>✓ ' + tx('Enviado. A professora já pode ouvir.', 'Sent. Your teacher can listen now.') + '</b>');
    if ($('#tr-env').open) listaEnviados();
  } catch (e) {
    console.warn(e); b.disabled = false;
    if (e && e.code === 'permission-denied') planoB(tx('O envio pelo site ainda não foi liberado.', 'Sending through the site is not enabled yet.'));
    else st.textContent = tx('Não consegui enviar agora. O áudio continua aqui: confira a internet e toque de novo.', 'Could not send. Your recording is still here: check your connection and try again.');
  }
}
/* plano B: compartilha o arquivo (WhatsApp etc.) ou baixa */
function planoB(motivo){
  const ext = /mp4/.test(pronto.mime) ? 'm4a' : /ogg/.test(pronto.mime) ? 'ogg' : 'webm', arq = new File([pronto.blob], 'audio-unirversos.' + ext, { type: pronto.mime }), st = $('#tr-rst');
  const pode = navigator.canShare && navigator.canShare({ files: [arq] });
  st.innerHTML = esc(motivo) + ` <button type="button" class="mini-b" id="tr-b">${pode ? tx('Mandar pelo WhatsApp', 'Share the file') : tx('Baixar o áudio', 'Download')}</button>`;
  $('#tr-b').onclick = async () => {
    if (pode) { try { await navigator.share({ files: [arq], text: 'Áudio da missão: ' + pronto.missao }); } catch (e) {} return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(arq); a.download = arq.name; a.click();
    if (zap) st.insertAdjacentHTML('beforeend', ` <a class="mini-b" href="https://wa.me/${zap}" target="_blank" rel="noopener">${tx('Abrir o WhatsApp', 'Open WhatsApp')}</a>`);
  };
}
async function listaEnviados(){
  const l = $('#tr-lista'); if (!l) return;
  if (!enviados) {
    l.textContent = tx('Carregando…', 'Loading…');
    try { const s = await getDocs(query(collection(db, 'aulas_audios', email, 'itens'), orderBy('q', 'desc'), limit(10))); enviados = s.docs.map(d => Object.assign({ id: d.id }, d.data())); }
    catch (e) { l.textContent = tx('Ainda não há nada aqui.', 'Nothing here yet.'); return; }
  }
  l.innerHTML = enviados.length ? enviados.map(x => `<div class="tr-au"><b>${esc(x.missao || '')}</b> · ${esc(new Date(x.q).toLocaleDateString(EN() ? 'en' : 'pt-BR', { day: 'numeric', month: 'short' }))} · ${rel2(x.seg || 0)}<audio controls preload="none" src="data:${/^audio\/[\w-]+$/.test(x.mime) ? x.mime : 'audio/webm'};base64,${/^[A-Za-z0-9+/=]*$/.test(x.b64 || '') ? x.b64 : ''}"></audio>${x.retorno ? `<p class="tr-ret">💬 ${esc(x.retorno)}</p>` : `<p>${tx('Aguardando a professora.', 'Waiting for your teacher.')}</p>`}${ler ? '' : `<button type="button" class="mini-b" data-ap="${esc(x.id)}">${tx('Apagar', 'Delete')}</button>`}</div>`).join('') : tx('Você ainda não enviou nenhum áudio.', 'You have not sent any recordings yet.');
  l.querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => {
    if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = tx('Apagar mesmo?', 'Really delete?'); return; }
    try { await deleteDoc(doc(db, 'aulas_audios', email, 'itens', b.dataset.ap)); enviados = enviados.filter(x => x.id !== b.dataset.ap); listaEnviados(); } catch (e) { b.textContent = tx('Não consegui apagar', 'Could not delete'); }
  });
}

/* ---------- mapas concluídos → ficha da professora (grava só o que falta, uma vez por visita) ---------- */
function mandaMapas(){
  if (sinc || ler || !dados || !window.UniTrilha) return;
  const ja = dados.feitos || [], novos = window.UniTrilha.estado().filter(m => m.aula).map(m => 'mapa:' + m.slug);
  try { if (localStorage.getItem('aulaZeroCompleted') === 'true') novos.unshift('mapa:aulazero'); } catch (e) {}
  const falta = novos.filter(x => !ja.includes(x)); if (!falta.length) return;
  sinc = true; updateDoc(doc(db, 'aulas', email), { feitos: arrayUnion(...falta) }).catch(e => console.warn('mapas', e));
}
document.addEventListener('uni-progresso', mandaMapas);
window.addEventListener('beforeunload', e => { if (rec || pronto) { e.preventDefault(); e.returnValue = ''; } });

function estilo(){
  const s = document.createElement('style');
  s.textContent = `#minha-trilha{border-left:6px solid var(--sage);display:flex;flex-direction:column;gap:12px;margin-bottom:18px}#minha-trilha[hidden]{display:none}#minha-trilha h2{margin:0}
.tr-passos{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:12px}.tr-passos .mut{display:block;margin:4px 0 0 4px}.tr-passos #tr-grava{display:inline-flex;flex-direction:column;gap:8px;align-items:flex-start;max-width:100%;vertical-align:top}
.tr-mais summary{cursor:pointer;font-weight:700;font-size:15px;min-height:36px}.tr-mais ul{margin:6px 0;padding-left:4px;list-style:none}.tr-mais li{padding:4px 0}.tr-mais a{color:var(--pink-deep);font-weight:700}
.tr-au{border-top:1px dashed var(--line);padding:10px 0;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.tr-au audio{width:100%;max-width:420px}.tr-ret{background:var(--sage-soft);color:#3f5c46;border-radius:12px;padding:8px 12px;margin:0;font-size:15px}`;
  document.head.appendChild(s);
}
