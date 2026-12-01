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
