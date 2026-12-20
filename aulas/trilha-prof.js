/* Unirversos · Minha trilha e áudios, na ficha da professora */
import { db } from "/idiomas/dados/conta.js?v=6";
import { doc, updateDoc, getDocs, deleteDoc, collection, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { dataBr } from "/aulas/trilha-comum.js?v=2";
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/* missões prontas: preenchem título, texto e link; a professora edita à vontade */
const P = (slug, t, d) => ({ t, d, url: '/idiomas/japones/mapa-aula.html?m=' + slug });
export const PRONTAS = [
  { t: 'Aula Zero', d: 'Prepare o aparelho e faça a Aula Zero. Depois grave 1 minuto se apresentando em japonês, sem preparar. Pode travar.', url: '/idiomas/japones/preparar.html' },
  P('restaurante', 'Restaurante', 'Faça a cena. Depois grave o pedido inteiro, da chegada até a conta, sem olhar.'),
  P('kombini', 'Konbini', 'Faça a cena. Depois grave as suas respostas no caixa: sacola, cartão de pontos e recibo.'),
  P('trens', 'Trens', 'Faça a cena. Depois grave como você compra a passagem e pergunta a plataforma.'),
  P('hotel', 'Hotel', 'Faça a cena. Depois grave o check-in e um problema no quarto.'),
  P('emergencia', 'Emergência', 'Faça a cena. Depois grave: você perdeu algo e precisa de ajuda.'),
  P('apresentacao', 'Apresentação', 'Faça a cena. Depois grave quem você é, de onde vem e o que faz.'),
  P('aeroporto', 'Aeroporto', 'Faça a cena. Depois grave as suas respostas na imigração.'),
  P('sinalizacao', 'Sinalização', 'Faça a cena. Depois grave 3 perguntas de “posso…?”.'),
  P('horas', 'Horas', 'Faça a cena. Depois grave como você marca um horário.'),
  P('planos', 'Planos', 'Faça a cena. Depois grave um convite e uma recusa educada.'),
  P('compras', 'Compras', 'Faça a cena. Depois grave uma compra inteira.'),
  P('roupas', 'Roupas', 'Faça a cena. Depois grave o pedido para provar e trocar o tamanho.')
];
const linha = (m, fez) => `<div class="rep tr-l" data-tr="${esc(m.id)}"><div class="campos">
  <div class="lin1"><label class="sr">Começa em (opcional)</label><input type="date" data-k="de" title="Opcional: em branco, o aluno segue no ritmo dele" value="${esc(m.de)}"><label class="sr">Título</label><input type="text" data-k="t" placeholder="Título da missão" value="${esc(m.t)}">${fez ? '<em class="tag">✓ feita</em>' : ''}</div>
  <label class="sr">O que fazer</label><textarea data-k="d" rows="2" placeholder="O que fazer, em 1 ou 2 frases">${esc(m.d)}</textarea>
  <label class="sr">Link</label><input type="text" data-k="url" placeholder="Link (https://… ou /idiomas/…)" value="${esc(m.url)}">
</div><button type="button" class="x" aria-label="Remover esta missão">×</button></div>`;
export const blocoTrilha = a => `<fieldset id="tr-box"><legend>🧭 Minha trilha <span class="mut">(o aluno vê uma missão por vez)</span></legend>
  <div id="tr-ls">${(a.trilha || []).map(m => linha(m, (a.feitos || []).includes('trilha:' + m.id))).join('')}</div>
  <div class="linha"><label class="sr" for="tr-pr">Missão pronta</label><select id="tr-pr"><option value="">+ missão pronta…</option>${PRONTAS.map((p, i) => `<option value="${i}">${esc(p.t)}</option>`).join('')}</select><button type="button" class="mini" id="tr-nova">+ missão em branco</button></div>
  <p class="mut peq">Sem datas, o aluno vai no ritmo dele: a próxima missão abre quando ele marca a anterior como feita. Se as missões já têm data, a nova vem uma semana depois da última. Clique em “Salvar tudo” no fim.</p></fieldset>`;
export function ligaTrilha(f){
  const ls = f.querySelector('#tr-ls');
  const mais = p => {
    /* no ritmo do aluno (nenhuma data): a nova também vem sem data; com datas, uma semana depois da última */
    const ds = [...ls.querySelectorAll('[data-k="de"]')].map(i => i.value).filter(Boolean).sort();
    let de = '';
    if (ds.length) { const d = new Date(ds.pop() + 'T12:00:00'); d.setDate(d.getDate() + 7); de = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    ls.insertAdjacentHTML('beforeend', linha(Object.assign({ id: novoId(), de, t: '', d: '', url: '' }, p)));
  };
  f.querySelector('#tr-nova').onclick = () => mais({});
  f.querySelector('#tr-pr').onchange = e => { if (e.target.value !== '') mais(PRONTAS[+e.target.value]); e.target.value = ''; };
}
export const leTrilha = f => [...f.querySelectorAll('.tr-l')].map(r => { const v = k => r.querySelector(`[data-k="${k}"]`).value.trim(); return { id: r.dataset.tr, de: v('de'), t: v('t'), d: v('d'), url: v('url') }; }).filter(m => m.t).sort((a, b) => a.de.localeCompare(b.de));

/* áudio mais novo que a última vez que a professora abriu os áudios deste aluno */
export const audioNovo = a => { const u = (a.feitos || []).filter(x => /^audio:/.test(x)).sort().pop(); return u && u.slice(6) > (a.audioVisto || '') ? u.slice(6) : ''; };
export const soMateriais = a => (a.feitos || []).filter(x => !/^(trilha|mapa|audio):/.test(x));

export async function mostraAudios(box, a){
  const mapas = [['aulazero', '🗝️', 'Aula Zero']].concat(((window.UniTrilha && window.UniTrilha.MAPAS) || []).map(m => [m[0], m[1], m[2]])), F = a.feitos || [], n = mapas.filter(m => F.includes('mapa:' + m[0])).length;
  box.innerHTML = `<fieldset><legend>🗺️ Mapas concluídos (${n} de ${mapas.length})</legend><div class="tr-mp">${mapas.map(m => { const ok = F.includes('mapa:' + m[0]); return `<span class="${ok ? 'on' : ''}">${ok ? '✓' : m[1]} ${esc(m[2])}</span>`; }).join('')}</div><p class="mut peq">Atualiza quando o aluno abre a Área do aluno.</p></fieldset>
    <fieldset><legend>🎙️ Áudios do aluno</legend><div id="tr-aus"><p class="mut peq">Carregando…</p></div></fieldset>`;
  const l = box.querySelector('#tr-aus'); let it;
  try { const s = await getDocs(query(collection(db, 'aulas_audios', a.id, 'itens'), orderBy('q', 'desc'), limit(10))); it = s.docs.map(d => Object.assign({ id: d.id }, d.data())); }
  catch (e) { l.innerHTML = `<p class="mut peq">${e && e.code === 'permission-denied' ? 'Falta publicar a regra de <b>aulas_audios</b> no Firestore.' : 'Não consegui carregar agora.'}</p>`; return; }
  if (!l.isConnected) return;
  l.innerHTML = it.length ? it.map(x => `<div class="tr-au"><b>${esc(x.missao || 'Áudio')}</b><span class="mut peq">${esc(new Date(x.q).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))} · ${Math.round(x.seg || 0)} s</span>
    <audio controls preload="none" src="data:${/^audio\/[\w-]+$/.test(x.mime) ? x.mime : 'audio/webm'};base64,${/^[A-Za-z0-9+/=]*$/.test(x.b64 || '') ? x.b64 : ''}"></audio>
    <label class="sr">Retorno para o aluno</label><textarea rows="2" data-ret="${esc(x.id)}" placeholder="Seu retorno para o aluno">${esc(x.retorno || '')}</textarea>
    <div class="linha"><button type="button" class="mini" data-env="${esc(x.id)}">Enviar retorno</button><button type="button" class="mini" data-apa="${esc(x.id)}">Apagar áudio</button><span class="mut peq" aria-live="polite"></span></div></div>`).join('') : '<p class="mut peq">Nenhum áudio ainda. Quando o aluno gravar na trilha, aparece aqui.</p>';
  const ref = id => doc(db, 'aulas_audios', a.id, 'itens', id);
  l.querySelectorAll('[data-env]').forEach(b => b.onclick = async () => {
    const st = b.parentNode.querySelector('span'); b.disabled = true;
    try { await updateDoc(ref(b.dataset.env), { retorno: l.querySelector(`[data-ret="${b.dataset.env}"]`).value.trim().slice(0, 2000), retornoEm: new Date().toISOString() }); st.textContent = 'Enviado ✓'; } catch (e) { console.warn(e); st.textContent = 'Não consegui enviar.'; }
    b.disabled = false;
  });
  l.querySelectorAll('[data-apa]').forEach(b => b.onclick = async () => { if (!confirm('Apagar este áudio? Não dá para desfazer.')) return; try { await deleteDoc(ref(b.dataset.apa)); b.closest('.tr-au').remove(); } catch (e) { b.textContent = 'não consegui'; } });
  const nv = audioNovo(a); if (nv) { a.audioVisto = nv; updateDoc(doc(db, 'aulas', a.id), { audioVisto: nv }).catch(() => {}); }
}
const s = document.createElement('style');
s.textContent = `#tr-ls{display:flex;flex-direction:column;gap:12px}.tr-l{align-items:flex-start!important;border-left:5px solid var(--sage);padding-left:12px}.tr-l .campos{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}.tr-l .lin1{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tr-l .lin1 input[type=text]{flex:1 1 180px}.tr-l input,.tr-l textarea{width:100%}.tr-l input[type=date]{width:auto}
.tr-mp{display:flex;flex-wrap:wrap;gap:6px}.tr-mp span{border:1.5px solid var(--line);border-radius:99px;padding:4px 12px;font-size:13.5px;color:var(--muted);background:#fff}.tr-mp .on{background:var(--sage-soft);border-color:var(--sage);color:#3f5c46;font-weight:700}
.tr-au{display:flex;flex-direction:column;gap:6px;border-top:1px dashed var(--line);padding:10px 0}.tr-au:first-child{border-top:0}.tr-au audio{width:100%;max-width:460px}`;
document.head.appendChild(s);
