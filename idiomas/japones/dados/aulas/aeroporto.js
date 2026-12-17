(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).aeroporto={
  slug:'aeroporto', num:'01', titulo:'Aeroporto', emoji:'🛂', jp:R('空港','くうこう'), h1:'Chegando em Tóquio',
  fio:{
    anterior:'Você completou o simulador de bordo da Aula Zero com as 5 chaves no bolso — e o avião acaba de pousar.',
    gancho:'Carimbar sua entrada na imigração e retirar as 2 malas para seguir rumo à estação.',
    proximo:'Com o passaporte carimbado e as malas na mão, você cruza as portas rumo às placas do terminal →'
  },
  fim:'Passaporte carimbado e malas retiradas! Agora é hora de achar a saída para o trem.',
  intro:{
    titulo:'✈️ Desembarque em Tóquio',
    txt:['Você está no balcão da imigração em 1ª pessoa: passaporte na mão, malas na esteira ao fundo.'],
    metasTit:'Missão deste mapa:',
    metas:['dizer que veio a turismo','confirmar seu destino em Tóquio','responder sobre reserva e visto','informar suas 2 bagagens']
  },
  npc:{nome:'Oficial da imigração', sel:{hair:'mijikai',hairColor:'kuro',face:'egao',clothes:'suutsu',clothColor:'ao',acc:['nekutai'],traits:[],skin:1},
    extra:'<path d="M66 90 Q120 34 174 90 Z" fill="#2e3f6e"/><rect x="60" y="84" width="120" height="13" rx="6" fill="#22305a"/><path d="M60 95 Q120 112 180 95 L176 100 Q120 116 64 100 Z" fill="#1b2546"/><circle cx="120" cy="68" r="7" fill="#e3b341"/><path d="M116 68 h8 M120 64 v8" stroke="#b98a2a" stroke-width="2"/>'},
  cen:{img:'Ibagens/aeroporto.webp', wall:'#fbefe6', floor:'#f1dccd', meProp:'svg:nimotsu',
    back:`<defs><linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0f2"/><stop offset="1" stop-color="#e6f3fa"/></linearGradient></defs>
      <rect x="14" y="12" width="250" height="96" rx="14" fill="url(#skyA)" stroke="#e8d7cb" stroke-width="4"/>
      <g fill="#fff" opacity=".95"><ellipse cx="70" cy="44" rx="24" ry="9"/><ellipse cx="86" cy="38" rx="14" ry="9"/><ellipse cx="196" cy="70" rx="22" ry="8"/><ellipse cx="210" cy="64" rx="12" ry="8"/></g>
      <g class="plane"><g transform="translate(20 52)"><path d="M0 8 L36 6 Q44 6 46 9 Q44 12 36 12 L0 10 Z" fill="#fff"/><path d="M14 8 L26 -4 L30 -4 L22 8 Z M14 11 L26 22 L30 22 L22 11 Z M2 8 L-2 0 L3 0 L8 8 Z" fill="#d9506f"/></g></g>
      <path d="M139 12 V108" stroke="#e8d7cb" stroke-width="4"/>`,
    board:`<rect width="106" height="56" rx="8" fill="#3a2b38"/><text x="10" y="20" font-family="Baloo 2, sans-serif" font-size="10" font-weight="700" fill="#f3c969">ARR</text><text x="40" y="20" font-family="Baloo 2, sans-serif" font-size="10" fill="#fff">TOKYO</text>
      <text x="10" y="36" font-family="Baloo 2, sans-serif" font-size="10" font-weight="700" fill="#f3c969">10:30</text><text x="48" y="36" font-family="Baloo 2, sans-serif" font-size="10" fill="#9fd3a8">LANDED</text><circle class="blink" cx="96" cy="46" r="3" fill="#f3c969"/>`,
    counter:{label:'にゅうこく', color:'#e7cdb9', top:'#f6e5d8'},
    prop:'<g transform="translate(10 18) rotate(-8)"><rect width="32" height="20" rx="3" fill="#7d2b3a"/><circle cx="16" cy="10" r="5" fill="none" stroke="#e3b341" stroke-width="1.5"/></g>',
    hotspots:[
      {x:24, y:78, wordId:'pasupooto', say:'パスポートです', ro:'pasupōto desu', tr:'É o passaporte.', pt:'Passaporte na bancada'},
      {x:78, y:36, wordId:'tookyoo', say:'もくてきちは とうきょうです', ro:'mokutekichi wa Tōkyō desu', tr:'Meu destino é Tóquio.', pt:'Painel de chegada em Tóquio'},
      {x:49, y:84, wordId:'nimotsu', say:'にもつは ふたつです', ro:'nimotsu wa futatsu desu', tr:'São duas bagagens.', pt:'Suas 2 malas ao lado'}
    ]
  },
  words:[
    {id:'pasupooto',k:'パスポート',r:'pasupōto',pt:'passaporte',en:'passport',ic:'svg:pasupooto',tip:'Do inglês "passport", escrito em katakana.'},
    {id:'biza',k:'ビザ',r:'biza',pt:'visto',en:'visa',ic:'svg:biza',tip:'Também em katakana.'},
    {id:'nimotsu',h:R('荷物','にもつ'),k:'にもつ',r:'nimotsu',pt:'bagagem',en:'luggage',ic:'svg:nimotsu',tip:'Serve para mala, mochila ou sacola.'},
    {id:'yoyaku',h:R('予約','よやく'),k:'よやく',r:'yoyaku',pt:'reserva',en:'reservation',ic:'svg:yoyaku',tip:'Palavra-chave no aeroporto, hotel e restaurante.'},
    {id:'kankou',h:R('観光','かんこう'),k:'かんこう',r:'kankō',pt:'turismo',en:'sightseeing',ic:'svg:kankou',tip:'Resposta padrão para o motivo da viagem.'},
    {id:'mokutekichi',h:R('目的地','もくてきち'),k:'もくてきち',r:'mokutekichi',pt:'destino',en:'destination',ic:'svg:mokutekichi',tip:'もくてき = motivo; com ち no fim = lugar de destino.'},
    {id:'tookyoo',h:R('東京','とうきょう'),k:'とうきょう',r:'Tōkyō',pt:'Tóquio',en:'Tokyo',ic:'svg:tookyoo',tip:'Vogal longa: tooo-kyooo.'},
    {id:'futatsu',k:'ふたつ',r:'futatsu',pt:'dois (objetos)',en:'two (things)',ic:'svg:futatsu',tip:'Contagem de volumes: ひとつ (1), ふたつ (2), みっつ (3).'},
    {id:'arimasu',k:'あります',r:'arimasu',pt:'tem / tenho',en:'there is / I have',ic:'✅',tip:'よやくが あります = tenho reserva. No balcão vira ございます.'},
    {id:'mokuteki',h:R('目的','もくてき'),k:'もくてき',r:'mokuteki',pt:'motivo',en:'purpose',ic:'🎯',tip:'もくてきは なんですか？ = qual o motivo?'},
    {id:'doko',k:'どこ',r:'doko',pt:'onde',en:'where',ic:'📍',tip:'もくてきちは どこですか？ = qual o destino?'},
    {id:'ikutsu',k:'いくつ',r:'ikutsu',pt:'quantos (objetos)',en:'how many',ic:'🔢',tip:'にもつは いくつですか？ = quantas bagagens?'},
    {id:'wakarimasen',h:R('分','わ')+'かりません',k:'わかりません',r:'wakarimasen',pt:'não entendi',en:"I don't understand",ic:'❓',tip:'Chave ません na prática! Use すみません、わかりません se falarem rápido.'},
    {id:'mouichido',k:'もう いちど',r:'mō ichido',pt:'mais uma vez',en:'one more time',ic:'🔁',tip:'もう いちど おねがいします = pode repetir, por favor? Frase salva-vidas!'}
  ],
  moldes:[
    {titulo:'"É ___."', tpl:'<i>coisa</i> です', tplRo:'[coisa] desu', parts:[0,'です|desu'],
     slots:[[['かんこう|kankō','É turismo.',"It's sightseeing.",R('観光','かんこう')],['にもつ|nimotsu','É a bagagem.',"It's the luggage.",R('荷物','にもつ')],['パスポート|pasupōto','É o passaporte.',"It's the passport."]]],
     gram:'<b>です</b> fecha a frase com educação e já vale por "é".', use:'Responder o motivo da viagem.'},
    {titulo:'"Meu destino é ___."', tpl:'もくてきち は <i>lugar</i> です', tplRo:'mokutekichi wa [lugar] desu', parts:[{k:'もくてきち',r:'mokutekichi',h:R('目的地','もくてきち')},'は|wa',0,'です|desu'],
     slots:[[['とうきょう|Tōkyō','Meu destino é Tóquio.','My destination is Tokyo.',R('東京','とうきょう')],['おおさか|Ōsaka','Meu destino é Osaka.','My destination is Osaka.'],['きょうと|Kyōto','Meu destino é Kyoto.','My destination is Kyoto.']]],
     gram:'<b>は</b> se lê <b>wa</b> quando marca o assunto da frase.', use:'Confirmar a cidade de destino.'},
    {titulo:'"Tenho / Não tenho ___."', tpl:'<i>coisa</i> が / は <i>あります / ありません</i>', tplRo:'[coisa] ga / wa arimasu / arimasen', parts:[0,'が|ga',1], pt:'{1} {0}.', en:'{1} {0}.',
     slots:[[['よやく|yoyaku','reserva','a reservation',R('予約','よやく')],['ビザ|biza','visto','a visa'],['パスポート|pasupōto','passaporte','a passport']],[['あります|arimasu','Tenho','I have'],['ありません|arimasen','Não tenho',"I don't have"]]],
     gram:'<b>あります</b> = tenho · <b>ありません</b> = não tenho (chave ません). Na negativa, <b>が</b> costuma virar <b>は</b>.', use:'Confirmar reserva e visto.'},
    {titulo:'"São ___ bagagens."', tpl:'にもつ は <i>quantidade</i> です', tplRo:'nimotsu wa [quantidade] desu', parts:[{k:'にもつ',r:'nimotsu',h:R('荷物','にもつ')},'は|wa',0,'です|desu'],
     slots:[[['ひとつ|hitotsu','É uma bagagem.','One piece of luggage.'],['ふたつ|futatsu','São duas bagagens.','Two pieces of luggage.'],['みっつ|mittsu','São três bagagens.','Three pieces of luggage.']]],
     gram:'Contagem geral: <b>ひとつ</b> 1, <b>ふたつ</b> 2, <b>みっつ</b> 3.', use:'Informar quantas malas você está levando.'}
  ],
  cenas:[
    {quem:'Oficial da imigração', q:R('目的','もくてき')+'は'+R('何','なん')+'ですか？', say:'もくてきは なんですか？', ro:'Mokuteki wa nan desu ka?', pt:'Qual é o motivo da viagem?',
     ans:['かんこう|kankō','です|desu'], extra:['よやく|yoyaku','ビザ|biza','が|ga'], ansPt:'É turismo.', molde:0,
     erroNpc:'O oficial inclina a cabeça esperando o motivo. Dica: turismo é かんこう + です.', distr:['Onde fica o banheiro?','Qual é o seu nome?']},
    {quem:'Oficial da imigração', q:R('目的地','もくてきち')+'はどこですか？', say:'もくてきちは どこですか？', ro:'Mokutekichi wa doko desu ka?', pt:'Qual é o seu destino?',
     ans:['もくてきち|mokutekichi','は|wa','とうきょう|Tōkyō','です|desu'], extra:['が|ga','にもつ|nimotsu','ありません|arimasen'], ansPt:'Meu destino é Tóquio.', molde:1,
     erroNpc:'Ele aponta para o mapa do Japão na parede. Comece com もくてきち は…', distr:['Qual é o motivo da viagem?','Quanto custa?']},
    {quem:'Oficial da imigração', q:'ビザはありますか？', say:'ビザは ありますか？', ro:'Biza wa arimasu ka?', pt:'Tem visto?',
     ans:['ビザ|biza',['は|wa','が|ga'],'ありません|arimasen'], extra:['あります|arimasu','です|desu','パスポート|pasupōto'], tarefa:1, ansPt:'Não tenho visto.', molde:2,
     erroNpc:'Ele folheia o passaporte procurando o visto. Responda com ビザ は ありません.', distr:['Tem reserva?','Tem bagagem?']},
    {quem:'Balcão da companhia', q:'ご'+R('予約','よやく')+'はございますか？', say:'ごよやくは ございますか？', ro:'Go-yoyaku wa gozaimasu ka?', pt:'Tem reserva?',
     ans:['よやく|yoyaku',['が|ga','は|wa'],'あります|arimasu'], extra:['ありません|arimasen','かんこう|kankō','です|desu'], tarefa:1, ansPt:'Tenho reserva.', molde:2,
     erroNpc:'A atendente olha a tela do computador. Confirme: よやく が あります.', distr:['Tem passaporte?','Qual é o seu destino?']},
    {quem:'Balcão da companhia', q:R('荷物','にもつ')+'はいくつですか？', say:'にもつは いくつですか？', ro:'Nimotsu wa ikutsu desu ka?', pt:'Quantas bagagens?',
     ans:['にもつ|nimotsu','は|wa','ふたつ|futatsu','です|desu'], extra:['が|ga','よやく|yoyaku','とうきょう|Tōkyō'], ansPt:'São duas bagagens.', molde:3,
     erroNpc:'Ela aponta para as suas 2 malas no chão! Use ふたつ.', distr:['Onde está a bagagem?','Quantas pessoas?']}
  ],
  cadernoPrompt:{
    molde:'もくてきち は ＿＿ です。',
    dica:'Registre sua chegada em Tóquio e o destino da sua viagem no Caderno.'
  }
};
})();