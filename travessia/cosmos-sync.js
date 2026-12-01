/* Unirversos Travessia · Cosmos Sync & Login Gate
   - Login obrigatório para salvar e sincronizar a viagem na nuvem (grátis, sem cobrança).
   - Isola rigorosamente o localStorage por UID (travessiaOwnerUid1): ao sair ou trocar de conta,
     limpa os dados locais da conta anterior antes de ler ou gravar no Firestore.
   - Nunca grava no Firestore em resposta a leitura (respeita limite gratuito).
   - Fornece window.CosmosSync.salvar() (debounced) e window.CosmosUI.toast(msg). */
import { auth, db, entrar } from "/idiomas/dados/conta.js?v=6";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* ---------- Isolamento de dados locais por conta (UID) ---------- */
var OWNER_KEY = 'travessiaOwnerUid1';
var TRAVESSIA_KEYS = [
  'uniCalendario1',
  'uniViagemDatas1',
  'travessiaStatusV1',
  'travessiaBurocracia1',
  'travessiaEmergencia1',
  'agQueroIr',
  'uniCalBase',
  'uniCalPend',
  'uniCalBackupConta',
  'uniCalBackupAparelho',
  'uniCalTraj',
  'uniUrgSilenciado',
  'uniLqFechadas',
  'uniPassesCalc'
];

function lerOwner(){
  try{ return localStorage.getItem(OWNER_KEY) || ''; }catch(e){ return ''; }
}
function gravarOwner(uid){
  try{
    if(uid) localStorage.setItem(OWNER_KEY, uid);
    else localStorage.removeItem(OWNER_KEY);
  }catch(e){}
}
function limparDadosLocais(){
  TRAVESSIA_KEYS.forEach(function(k){
    try{ localStorage.removeItem(k); }catch(e){}
  });
  gravarOwner('');
}

/* ---------- Toast global (sem alert() do navegador) ---------- */
function toast(msg, tipo){
  var el = document.getElementById('cosmos-toast');
  if(!el){
    el = document.createElement('div');
    el.id = 'cosmos-toast';
    el.className = 'cosmos-toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = 'cosmos-toast on' + (tipo === 'erro' ? ' erro' : '');
  clearTimeout(el._t);
  el._t = setTimeout(function(){ el.classList.remove('on'); }, 3200);
}
window.CosmosUI = { toast: toast };

/* ---------- Portão de Login (grátis, transparente) ---------- */
var gateEl = null;
var liberadoLocal = false;

function mostrarGate(){
  if(liberadoLocal || gateEl) return;
  gateEl = document.createElement('div');
  gateEl.id = 'cosmos-gate';
  gateEl.className = 'cosmos-gate';
  gateEl.setAttribute('role', 'dialog');
  gateEl.setAttribute('aria-modal', 'true');
  gateEl.setAttribute('aria-labelledby', 'cg-tit');
  var ehLocal = (location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');
  gateEl.innerHTML =
    '<div class="cg-box">'+
      '<span class="c-badge verde">100% gratuito · sem cobrança</span>'+
      '<h2 id="cg-tit">Entre para guardar sua travessia</h2>'+
      '<p>Não há cobrança, assinatura nem cartão. O login serve <b>apenas para salvar seu progresso na nuvem</b> e abrir sua viagem no computador e no celular sem perder nada.</p>'+
      '<button type="button" class="btn pri" id="cg-entrar" style="width:100%;min-height:46px;font-size:15.5px">Entrar ou criar conta grátis →</button>'+
      (ehLocal ? '<button type="button" class="btn sm" id="cg-local" style="width:100%">Continuar só neste aparelho (teste local)</button>' : '')+
      '<p class="cg-foot">Seus dados são privados da sua conta. <a href="/privacidade/">Privacidade</a></p>'+
    '</div>';
  document.body.appendChild(gateEl);
  document.getElementById('cg-entrar').addEventListener('click', function(){
    entrar({
      titulo: 'Entre na sua conta grátis',
      texto: 'Sem cobrança e sem cartão. O login serve apenas para salvar sua viagem na nuvem e sincronizar entre celular e computador.'
    });
  });
  var bl = document.getElementById('cg-local');
  if(bl) bl.addEventListener('click', function(){ liberadoLocal = true; fecharGate(); });
}

function fecharGate(){
  if(gateEl){ gateEl.remove(); gateEl = null; }
}

/* ---------- Sincronização na nuvem (progress/{uid}) ---------- */
var usuarioAtual = null;
var tSave = null;
var uidCarregado = null;
var uidEmCarga = null;

function lerJson(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }

async function carregarDaNuvem(u){
  if(!u || !u.uid) return;
  if(uidCarregado === u.uid || uidEmCarga === u.uid) return;
  uidEmCarga = u.uid;
  clearTimeout(tSave);
  tSave = null;

  var donoAnterior = lerOwner();
  var mesmaConta = (donoAnterior === u.uid);

  /* Se o cache local era de outra conta (ou legado sem dono), limpa ANTES de ler a nuvem
     para nunca exibir nem misturar dados pessoais de outro login. */
  if(!mesmaConta){
    limparDadosLocais();
    gravarOwner(u.uid);
    document.dispatchEvent(new CustomEvent('cosmos-sync-ready'));
  }

  try{
    var snap = await getDoc(doc(db, 'progress', u.uid));
    /* Garante que o usuário não trocou/saiu durante a leitura */
    if(!usuarioAtual || usuarioAtual.uid !== u.uid){
      uidEmCarga = null;
      return;
    }
    uidCarregado = u.uid;
    uidEmCarga = null;
    gravarOwner(u.uid);

    if(!snap.exists()) return;
    var data = snap.data() || {};
    var mudou = false;

    /* 1. Calendário */
    if(data.calendario && typeof data.calendario === 'object'){
      var loc = lerJson('uniCalendario1');
      var tNuv = data.calendario.atualizado || '';
      var tLoc = (loc && loc.atualizado) || '';
      if(!mesmaConta || !loc || !loc.ini || (tNuv && tNuv >= tLoc)){
        localStorage.setItem('uniCalendario1', JSON.stringify(data.calendario));
        if(data.calendario.ini && data.calendario.fim){
          localStorage.setItem('uniViagemDatas1', JSON.stringify({titulo:data.calendario.titulo||'', ini:data.calendario.ini, fim:data.calendario.fim}));
          var st = lerJson('travessiaStatusV1') || {itens:{}};
          st.ida = data.calendario.ini;
          st.volta = data.calendario.fim;
          if(!st.itens) st.itens = {};
          localStorage.setItem('travessiaStatusV1', JSON.stringify(st));
        }
        if(data.calendario.qi && typeof data.calendario.qi === 'object'){
          localStorage.setItem('agQueroIr', JSON.stringify(data.calendario.qi));
        }
        mudou = true;
      }
    }

    /* 2. Extras da Travessia (burocracia + emergência) */
    if(data.travessiaExtra && typeof data.travessiaExtra === 'object'){
      var ex = data.travessiaExtra;
      if(ex.burocracia && typeof ex.burocracia === 'object'){
        if(!mesmaConta){
          localStorage.setItem('travessiaBurocracia1', JSON.stringify(ex.burocracia));
        } else {
          var bLoc = lerJson('travessiaBurocracia1') || {};
          var bNovo = Object.assign({}, ex.burocracia, bLoc);
          localStorage.setItem('travessiaBurocracia1', JSON.stringify(bNovo));
        }
        mudou = true;
      }
      if(ex.emergencia && typeof ex.emergencia === 'object'){
        var eLoc = lerJson('travessiaEmergencia1') || {};
        if(!mesmaConta || !Object.keys(eLoc).length){
          localStorage.setItem('travessiaEmergencia1', JSON.stringify(ex.emergencia));
          mudou = true;
        }
      }
    }

    if(mudou) document.dispatchEvent(new CustomEvent('cosmos-sync-ready'));
  }catch(e){
    uidEmCarga = null;
  }
}

function salvarAgora(){
  if(!usuarioAtual || !usuarioAtual.uid) return;
  if(uidCarregado !== usuarioAtual.uid) return;
  var uidSnap = usuarioAtual.uid;
  clearTimeout(tSave);
  tSave = setTimeout(async function(){
    if(!usuarioAtual || usuarioAtual.uid !== uidSnap) return;
    if(lerOwner() !== uidSnap) return;
    try{
      var payload = {};
      var cal = lerJson('uniCalendario1');
      if(cal && typeof cal === 'object'){
        cal.atualizado = cal.atualizado || new Date().toISOString();
        payload.calendario = cal;
        payload.calendarioAtualizado = cal.atualizado;
      }
      var bur = lerJson('travessiaBurocracia1');
      var emg = lerJson('travessiaEmergencia1');
      if(bur || emg){
        payload.travessiaExtra = {
          burocracia: bur || {},
          emergencia: emg || {},
          atualizado: new Date().toISOString()
        };
      }
      if(Object.keys(payload).length){
        await setDoc(doc(db, 'progress', uidSnap), payload, { merge: true });
      }
    }catch(e){}
  }, 1800);
}

window.CosmosSync = { salvar: salvarAgora, limparLocal: limparDadosLocais, OWNER_KEY: OWNER_KEY };

/* Observa o estado de login emitido por idiomas/dados/conta.js */
document.addEventListener('uni-conta', function(ev){
  var u = (ev.detail && ev.detail.user) || null;
  var anterior = usuarioAtual;
  usuarioAtual = u;
  if(u){
    fecharGate();
    carregarDaNuvem(u);
  } else {
    clearTimeout(tSave);
    tSave = null;
    uidCarregado = null;
    uidEmCarga = null;
    if(anterior || lerOwner()){
      limparDadosLocais();
      document.dispatchEvent(new CustomEvent('cosmos-sync-ready'));
    }
    mostrarGate();
  }
});

/* Caso a conta já esteja resolvida antes do listener */
setTimeout(function(){
  if(auth && auth.currentUser){
    usuarioAtual = auth.currentUser;
    fecharGate();
    carregarDaNuvem(usuarioAtual);
  } else if(!usuarioAtual){
    if(lerOwner()){
      limparDadosLocais();
      document.dispatchEvent(new CustomEvent('cosmos-sync-ready'));
    }
    mostrarGate();
  }
}, 900);
