/* Unirversos · Exercícios do aluno na ficha da professora (TESTE)
   Lê atividades/{email} (as respostas da Sala de Atividades) e biblioteca/{livro} (quantos itens cada atividade tem).
   Só LÊ do Firestore: não grava nada. Desenha em HTML/SVG simples, sem biblioteca de gráficos (leve). */
import { db } from "/idiomas/dados/conta.js?v=6";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const COR = { ok: '#2f8a57', rev: '#c08a1e', and: '#c2507a', falta: '#ece3e0' }; /* validadas para daltonismo e contraste */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const DIA = 864e5;
/* dias seguidos com pelo menos uma resposta, contando até hoje ou ontem */
function ofensiva(datas){
  const dias = new Set(datas.filter(d => d.k === 'resp').map(d => { const x = new Date(d.t); x.setHours(0,0,0,0); return x.getTime(); }));
  const h = new Date(); h.setHours(0,0,0,0); let t = h.getTime(); if (!dias.has(t)) t -= DIA; let n = 0;
  while (dias.has(t)) { n++; t -= DIA; }
  return n;
}

/* nomes, livro e tipo de cada atividade: lidos da própria lista da Sala de Atividades (uma fonte só) */
let catalogo = null;
async function lerCatalogo(){
  if (catalogo) return catalogo;
  catalogo = {};
  try {
    const t = await (await fetch('/idiomas/atividades/atividades.js', { cache: 'no-cache' })).text();
    const re = /\{\s*id:\s*'([^']+)',\s*livro:\s*'([^']+)'([^\n]*)/g; let m;
    while ((m = re.exec(t))) {
      const resto = m[3], pega = k => { const x = resto.match(new RegExp(k + ":\\s*'([^']*)'")); return x ? x[1] : ''; };
      const por = resto.match(/por:\s*(\d+)/);
      catalogo[m[1]] = { livro: m[2], jp: pega('jp'), cur: pega('cur'), nivel: pega('nivel'), url: pega('url'), quiz: /quiz:\s*true/.test(resto), por: por ? +por[1] : 1 };
    }
  } catch (e) { console.warn('catálogo', e); }
  return catalogo;
}
async function total(a){
  try {
    const s = await getDoc(doc(db, 'biblioteca', a.livro)); if (!s.exists()) return 0;
    const it = JSON.parse(s.data().itens || '[]');
    return a.quiz ? (it.jogo ? it.jogo.length : (it.lacunas || []).length + (it.vf || []).length + (it.montar || []).length) : it.length * (a.por || 1);
  } catch (e) { return 0; }
}

function contar(R, a){
  if (a.quiz) return { ok: R.acertos || 0, rev: 0, and: 0, datas: [] };
  const c = { ok: 0, rev: 0, and: 0, datas: [] };
  Object.values(R || {}).forEach(r => {
    if (!r || typeof r !== 'object') return;
    if (r.st === 'dominado' || (r.st === 'feito' && r.ap)) c.ok++;
    else if (r.st === 'revisao') c.rev++;
    else if (r.st === 'pendente' || r.f) c.and++;
    if (r.fm) c.datas.push({ t: r.fm, k: 'resp' });
    if (r.apm) c.datas.push({ t: r.apm, k: 'apr' });
  });
  return c;
}

/* barra empilhada de uma atividade: aprovadas · esperando você · em andamento · falta */
function barra(c, tot){
  const T = Math.max(tot, c.ok + c.rev + c.and, 1);
  const seg = (n, cor, rot) => n ? `<i style="flex:${n};background:${cor}" title="${rot}: ${n}"></i>` : '';
  return `<div class="rs-bar" role="img" aria-label="${c.ok} aprovadas, ${c.rev} esperando correção, ${c.and} em andamento, de ${T}">
    ${seg(c.ok, COR.ok, 'Aprovadas')}${seg(c.rev, COR.rev, 'Esperando sua correção')}${seg(c.and, COR.and, 'Em andamento')}${seg(Math.max(0, T - c.ok - c.rev - c.and), COR.falta, 'Ainda não começou')}</div>`;
}

/* colunas por semana (últimas 8): respostas enviadas × aprovações */
function semanas(datas){
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const ini = hoje.getTime() - ((hoje.getDay() + 6) % 7) * DIA; /* segunda desta semana */
  const S = Array.from({ length: 8 }, (_, i) => ({ de: ini - (7 - i) * 7 * DIA, resp: 0, apr: 0 }));
  datas.forEach(d => { const s = S.find(x => d.t >= x.de && d.t < x.de + 7 * DIA); if (s) s[d.k]++; });
  const max = Math.max(1, ...S.map(s => Math.max(s.resp, s.apr)));
  const W = 400, H = 150, base = 122, larg = W / 8, bw = 15;
  const rot = s => new Date(s.de).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const col = (x, v, cor, nome, s) => { const h = Math.round(v / max * 92); return v
    ? `<rect x="${x}" y="${base - h}" width="${bw}" height="${h}" rx="4" fill="${cor}"><title>${nome}: ${v} (semana de ${rot(s)})</title></rect><text x="${x + bw / 2}" y="${base - h - 4}" text-anchor="middle" class="rs-v">${v}</text>`
    : ''; };
  return `<svg viewBox="0 0 ${W} ${H}" class="rs-sem" role="img" aria-label="Respostas e aprovações por semana, últimas 8 semanas">
    <line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="#e5d8d4" stroke-width="1"/>
    ${S.map((s, i) => { const cx = i * larg + larg / 2; return col(cx - bw - 1, s.resp, COR.and, 'Respostas enviadas', s) + col(cx + 1, s.apr, COR.ok, 'Aprovadas por você', s)
      + `<text x="${cx}" y="${base + 18}" text-anchor="middle" class="rs-x">${i === 7 ? 'esta' : rot(s)}</text>`; }).join('')}
  </svg>`;
}

const CSS = `.rs-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.rs-t{background:#fff;border:1.5px solid var(--line);border-left:5px solid var(--c);border-radius:14px;padding:10px 14px}
.rs-t{padding:8px 12px}.rs-t b{display:block;font-size:24px;line-height:1.1;font-family:'Baloo 2',system-ui,sans-serif}.rs-t span{font-size:13px;color:var(--muted)}
.rs-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--muted)}.rs-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.rs-lin{display:grid;grid-template-columns:minmax(120px,190px) 1fr auto;gap:10px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)}
.rs-lin:last-child{border:0}.rs-lin .n{font-weight:700;font-size:14px}.rs-lin .n small{display:block;font-weight:400;color:var(--muted);font-size:12px}
.rs-lin .q{font-size:13px;color:var(--muted);white-space:nowrap;text-align:right}
.rs-bar{display:flex;gap:2px;height:14px;border-radius:4px;overflow:hidden;background:#fff}.rs-bar i{display:block;min-width:3px}
.rs-corr{color:#8a6212;font-weight:700;text-decoration:none;border-bottom:1.5px solid #e9c97a}.rs-corr:hover{color:#5e4207}
.rs-sem{width:100%;height:auto;max-width:520px}.rs-sem .rs-v{font-size:12px;fill:#3a2b38;font-weight:700}.rs-sem .rs-x{font-size:12px;fill:#705f6c}
@media(max-width:600px){.rs-lin{grid-template-columns:1fr auto}.rs-lin .rs-bar{grid-column:1 / -1;grid-row:2}}`;

export async function mostrarExercicios(box, email){
  if (!box) return;
  if (!document.getElementById('rs-css')) { const st = document.createElement('style'); st.id = 'rs-css'; st.textContent = CSS; document.head.appendChild(st); }
  box.innerHTML = '<p class="mut peq">Carregando os exercícios…</p>';
  let dados = null;
  try { const s = await getDoc(doc(db, 'atividades', email)); dados = s.exists() ? s.data() : null; }
  catch (e) { box.innerHTML = '<p class="mut peq">Não consegui ler os exercícios agora.</p>'; return; }
  if (!dados) { box.innerHTML = '<p class="mut peq">Este aluno ainda não tem a Sala de Atividades liberada (aba 🔑 Acessos: ligue “Gramática &amp; Atividades”). Quando ele começar a responder, os resultados aparecem aqui.</p>'; return; }
  const cat = await lerCatalogo();
  const ids = Object.keys(dados).filter(k => cat[k] && dados[k] && typeof dados[k] === 'object' && Object.keys(dados[k]).length);
  if (!ids.length) { box.innerHTML = '<p class="mut peq">A Sala de Atividades está liberada, mas o aluno ainda não respondeu nenhum exercício.</p>'; return; }
  const linhas = await Promise.all(ids.map(async id => { const a = cat[id], c = contar(dados[id], a); return { id, a, c, tot: await total(a) }; }));
  linhas.sort((x, y) => (y.c.rev - x.c.rev) || ((y.c.ok + y.c.and) - (x.c.ok + x.c.and)));
  const soma = k => linhas.reduce((s, l) => s + l.c[k], 0);
  const datas = linhas.flatMap(l => l.c.datas), ult = datas.length ? Math.max(...datas.filter(d => d.k === 'resp').map(d => d.t), 0) : 0;
  box.innerHTML = `
    <div class="rs-tiles">
      <div class="rs-t" style="--c:${COR.rev}"><b>${soma('rev')}</b><span>esperando sua correção</span></div>
      <div class="rs-t" style="--c:${COR.ok}"><b>${soma('ok')}</b><span>aprovadas</span></div>
      <div class="rs-t" style="--c:${COR.and}"><b>${soma('and')}</b><span>em andamento</span></div>
      <div class="rs-t" style="--c:#b8a9a4"><b>🔥 ${ofensiva(datas)}</b><span>dias seguidos</span></div>
      <div class="rs-t" style="--c:#b8a9a4"><b>${ult ? new Date(ult).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '—'}</b><span>última resposta</span></div>
    </div>
    <div class="rs-leg"><span><i style="background:${COR.ok}"></i>Aprovadas</span><span><i style="background:${COR.rev}"></i>Esperando sua correção</span><span><i style="background:${COR.and}"></i>Em andamento</span><span><i style="background:${COR.falta};border:1px solid #d9ccc8"></i>Ainda não começou</span></div>
    <div>${linhas.map(l => `<div class="rs-lin"><span class="n" lang="ja">${esc(l.a.jp || l.id)}<small lang="pt-BR">${esc(l.a.cur)}</small></span>${barra(l.c, l.tot)}<span class="q">${l.a.quiz ? `${l.c.ok} certas` : `${l.c.ok}/${l.tot || '?'}`}${l.c.rev && l.a.url ? ` · <a class="rs-corr" href="${esc(l.a.url)}?aluno=${encodeURIComponent(email)}">✍️ corrigir ${l.c.rev} →</a>` : (l.c.rev ? ` · <b style="color:#8a6212">${l.c.rev} p/ corrigir</b>` : '')}</span></div>`).join('')}</div>
    <p class="eyebrow verde" style="margin-top:6px">Semana a semana</p>
    <div class="rs-leg"><span><i style="background:${COR.and}"></i>Respostas enviadas</span><span><i style="background:${COR.ok}"></i>Aprovadas por você</span></div>
    ${semanas(datas)}
    <p class="mut peq">Exercícios da Sala de Atividades deste aluno, direto da conta dele.</p>`;
}
