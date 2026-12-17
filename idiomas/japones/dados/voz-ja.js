/* Unirversos · escolhe a melhor voz japonesa que o aparelho tiver.
   Prioridade: vozes naturais/aprimoradas > Google > Kyoko/O-Ren (Apple) > Microsoft > qualquer ja-JP. */
(function(){
  function nota(v){
    var n = (v.name || '') + ' ' + (v.voiceURI || ''), p = 0;
    if (/natural|neural|premium|enhanced|aprimorad|online/i.test(n)) p += 50;
    if (/google/i.test(n)) p += 30;
    if (/kyoko|o-ren|otoya|hattori/i.test(n)) p += 25;
    if (/nanami|keita|aoi|daichi|mayu|naoki|shiori/i.test(n)) p += 25;
    if (/microsoft/i.test(n)) p += 10;
    if (/^ja[-_]JP/i.test(v.lang)) p += 5;
    return p;
  }
  window.vozJa = function(){
    try {
      var vs = speechSynthesis.getVoices().filter(function(v){ return /^ja/i.test(v.lang); });
      if (!vs.length) return null;
      vs.sort(function(a, b){ return nota(b) - nota(a); });
      return vs[0];
    } catch (e) { return null; }
  };
  try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', function(){}); } catch (e) {}
})();
/* nas aulas: se o aparelho não tem voz japonesa e o aluno não confirmou o som, mostra uma faixa com o caminho do preparo */
(function(){
  if(!/(aula-zero|mapa-aula)\.html/.test(location.pathname)) return;
  addEventListener('load', function(){ setTimeout(function(){
    try{ if(window.vozJa() || sessionStorage.getItem('uniVozAviso')) return; }catch(e){ return; }
    var d = document.createElement('div'), m = new URLSearchParams(location.search).get('m');
    d.id = 'aviso-voz'; d.setAttribute('role', 'status');
    d.style.cssText = 'max-width:860px;margin:0 auto 10px;padding:10px 14px;background:#fff7df;border-left:5px solid #efc463;border-radius:12px;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:14.5px;color:#382b36';
    d.innerHTML = '<span>🔇 Não achei voz japonesa neste aparelho. A aula pode ficar sem som.</span><a href="preparar.html' + (m ? '?volta=' + encodeURIComponent('mapa-aula.html?m=' + m.replace(/[^a-z]/g, '')) : '') + '" style="color:#a8324f;font-weight:700">Baixar a voz</a><button type="button" style="margin-left:auto;border:0;background:none;font:inherit;color:#726470;min-height:40px;cursor:pointer">Agora não</button>';
    d.querySelector('button').onclick = function(){ try{ sessionStorage.setItem('uniVozAviso', '1'); }catch(e){} d.remove(); };
    document.body.insertBefore(d, document.body.firstChild);
  }, 2500); });
})();
