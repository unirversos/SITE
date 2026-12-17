/* Os 12 mapas da trilha de japonês: a mesma lista e o mesmo progresso
   usados em /idiomas/japones/ e no Planeta Utopia.
   [slug da aula, emoji, título, descrição, id da cena no Planeta] */
(function(){
  var MAPAS=[
    ['aeroporto','✈️','Aeroporto','Imigração, reserva, bagagem','aeroporto'],
    ['sinalizacao','🪧','Sinalização','Placas, saída, proibido, perigo','placas'],
    ['trens','🚆','Trens','Destino, preço, plataforma','trens'],
    ['hotel','🏨','Hotel','Check-in, café da manhã, problemas no quarto','hotel'],
    ['kombini','🏪','Konbini','Esquentar, sacola, recibo','conbini'],
    ['restaurante','🍜','Restaurante','Quantas pessoas, pedido, conta','restaurante'],
    ['apresentacao','🤝','Apresentação','Nome, país, trabalho, hobby','base'],
    ['horas','🕒','Horas','Que horas são, marcar horário','numeros'],
    ['planos','🎬','Planos','Convidar, aceitar, recusar','planos'],
    ['compras','🎁','Compras','Preço, desconto, これ・それ・あれ','compras'],
    ['roupas','👚','Roupas','Provar, tamanho, cor','roupas'],
    ['emergencia','🆘','Emergência','Perdi, dói aqui, chame ajuda','sos']
  ];
  function ler(k){ try{ var v=localStorage.getItem(k); return v==null?null:JSON.parse(v); }catch(e){ return null; } }
  /* aula: passou pelas 4 etapas do mapa (o mesmo critério da trilha). A prova saiu em 1 dez 2026: "prova" acompanha a aula. */
  function estado(){
    var M=ler('utopiaMapas1')||{};
    return MAPAS.map(function(m){ var s=(M[m[0]]&&M[m[0]].steps)||{}, ok=!!(s[1]&&s[2]&&s[3]&&s[4]); return {
      slug:m[0], emoji:m[1], titulo:m[2], desc:m[3], terr:m[4],
      aula:ok,
      prova:ok,
      aulaHref:'/idiomas/mapas/'+m[0]+'/aula/',
      testeHref:'/idiomas/planeta-utopia/?lang=ja&terr='+m[4]+'&from=trilha'
    }; });
  }
  window.UniTrilha={MAPAS:MAPAS, estado:estado};
})();
