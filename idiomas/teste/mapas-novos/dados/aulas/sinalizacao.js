(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).sinalizacao={
  slug:'sinalizacao', num:'02', titulo:'Sinalização', emoji:'🪧', jp:R('看板','かんばん'), h1:'Lendo as placas',
  fio:{
    anterior:'Você saiu da imigração com o passaporte carimbado e suas 2 malas.',
    gancho:'Decifrar as placas do saguão (saída, banheiro, proibido fumar) para chegar à estação de trem.',
    proximo:'Você atravessou a saída verde (出口) e já avista as catracas dos trens →'
  },
  fim:'Você leu as placas do terminal, checou as regras e achou o caminho certo para os trens!',
  intro:{
    titulo:'🪧 O saguão cheio de kanji',
    txt:['Logo na saída do desembarque, placas verdes, vermelhas e amarelas apontam para todos os lados. Uma senhora simpática está ao lado do mapa do terminal para orientar viajantes.'],
    metasTit:'Missão deste mapa:',
    metas:['perguntar como se lê uma placa (出口)','achar o banheiro usando as placas','confirmar onde é proibido fumar ou fotografar','corrigir uma direção errada usando じゃないです']
  },
  npc:{nome:'Senhora no terminal', sel:{hair:'odango',hairColor:'shiro',face:'egao',clothes:'seetaa',clothColor:'murasaki',acc:['megane'],traits:[],skin:1}},
  cen:{img:'Ibagens/sinalizacao.webp', wall:'#eef1ec', floor:'#d7ddd4',
    back:`<rect x="10" y="10" width="262" height="100" rx="6" fill="#e1e7de"/><g transform="translate(176 20)"><rect width="84" height="34" rx="5" fill="#3c8d5a"/><text x="42" y="22" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="13" font-weight="700" fill="#fff">でぐち →</text></g>
      <g transform="translate(184 64)"><circle cx="16" cy="16" r="15" fill="#fff" stroke="#c94a4a" stroke-width="4"/><rect x="5" y="14" width="20" height="5" fill="#7c6a78"/><path d="M5 27 L27 5" stroke="#c94a4a" stroke-width="4"/></g>
      <g transform="translate(228 62)"><path d="M16 2 L31 30 H1 Z" fill="#f3c969" stroke="#3a2b38" stroke-width="2" stroke-linejoin="round"/><text x="16" y="26" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="14" font-weight="800" fill="#3a2b38">!</text></g>`,
    board:`<rect y="6" width="106" height="44" rx="8" fill="#26324f"/><text x="53" y="26" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="11" font-weight="700" fill="#fff">えき</text><text x="53" y="42" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="9" fill="#cfd6e6">STATION</text>`,
    counter:null, prop:'<g transform="translate(-140 66)"><rect width="400" height="6" fill="#f3c969"/><g fill="#e5b84f">'+[...Array(20)].map((_,k)=>`<rect x="${k*20+4}" y="1" width="10" height="4" rx="1"/>`).join('')+'</g></g>',
    hotspots:[
      {x:31, y:15, wordId:'deguchi', say:'でぐちです', pt:'Placa verde de saída (出口)'},
      {x:70, y:38, wordId:'kinen', say:'ここは きんえんです', pt:'Símbolo de proibido fumar (禁煙)'},
      {x:48, y:67, wordId:'abunai', say:'あぶないですよ', pt:'Triângulo amarelo de alerta'}
    ]
  },
  words:[
    {id:'deguchi',h:R('出口','でぐち'),k:'でぐち',r:'deguchi',pt:'saída',en:'exit',ic:'🚪',tip:'Placas verdes com 出口 levam para fora ou para os trens.'},
    {id:'iriguchi',h:R('入口','いりぐち'),k:'いりぐち',r:'iriguchi',pt:'entrada',en:'entrance',ic:'🚶',tip:'O kanji 口 (boca) marca qualquer passagem.'},
    {id:'toire',k:'トイレ',r:'toire',pt:'banheiro',en:'restroom',ic:'🚻',tip:'Mais formal nas placas: おてあらい.'},
    {id:'kinen',h:R('禁煙','きんえん'),k:'きんえん',r:"kin'en",pt:'proibido fumar',en:'no smoking',ic:'🚭',tip:'Separe na leitura: kin-en.'},
    {id:'kinshi',h:R('禁止','きんし'),k:'きんし',r:'kinshi',pt:'proibido',en:'prohibited',ic:'🚫',tip:'Aparece no fim de avisos: さつえい きんし (proibido foto).'},
    {id:'abunai',h:R('危','あぶ')+'ない',k:'あぶない',r:'abunai',pt:'perigoso!',en:'dangerous!',ic:'⚠️',tip:'Sozinho, あぶない！ = "cuidado!".'},
    {id:'yomimasu',h:R('読','よ')+'みます',k:'よみます',r:'yomimasu',pt:'ler',en:'to read',ic:'📖',tip:'なんと よみますか = como se lê?'},
    {id:'imi',h:R('意味','いみ'),k:'いみ',r:'imi',pt:'significado',en:'meaning',ic:'💡',tip:'でぐちの いみです = significa saída.'},
    {id:'achira',k:'あちら',r:'achira',pt:'lá (educado)',en:'over there',ic:'👉',tip:'Jeito gentil de apontar direção.'},
    {id:'koko',k:'ここ',r:'koko',pt:'aqui',en:'here',ic:'📍',tip:'Trio de lugar: ここ (aqui), そこ (aí), あそこ (lá).'},
    {id:'eki',h:R('駅','えき'),k:'えき',r:'eki',pt:'estação',en:'station',ic:'🚉',tip:'Siga as placas de 出口 até a estação.'}
  ],
  moldes:[
    {titulo:'"Como se lê ___?"', tpl:'<i>これ / それ / あれ</i> は なんと よみますか', tplRo:'[kore/sore/are] wa nan to yomimasu ka', parts:[0,'は|wa','なんと|nan to',{k:'よみますか',r:'yomimasu ka',h:R('読','よ')+'みますか'}],
     slots:[[['これ|kore','Como se lê isto?','How do you read this?'],['それ|sore','Como se lê isso?','How do you read that?'],['あれ|are','Como se lê aquilo?','How do you read that one over there?']]],
     gram:'<b>なんと</b> = "como" (o quê). Ótimo para apontar kanji no alto.', use:'Descobrir o que diz uma placa.'},
    {titulo:'"Onde fica ___?"', tpl:'<i>lugar</i> は どこ ですか', tplRo:'[lugar] wa doko desu ka', parts:[0,'は|wa','どこ|doko','ですか|desu ka'],
     slots:[[['トイレ|toire','Onde fica o banheiro?','Where is the restroom?'],['でぐち|deguchi','Onde fica a saída?','Where is the exit?',R('出口','でぐち')],['えき|eki','Onde fica a estação?','Where is the station?',R('駅','えき')]]],
     gram:'Estrutura universal para achar qualquer lugar — você vai reutilizá-la por toda a viagem!', use:'Achar o banheiro, a saída ou a estação.'},
    {titulo:'"Aqui é ___?"', tpl:'ここ は <i>regra</i> ですか', tplRo:'koko wa [regra] desu ka', parts:['ここ|koko','は|wa',0,'ですか|desu ka'],
     slots:[[['きんえん|kin\'en','Aqui é proibido fumar?','Is this a no-smoking area?',R('禁煙','きんえん')],['さつえい きんし|satsuei kinshi','Aqui é proibido fotografar?','Is photography prohibited here?',R('撮影禁止','さつえいきんし')]]],
     gram:'<b>ここ</b> = aqui · <b>きんし</b> aparece em várias placas de proibição.', use:'Confirmar uma placa de regra.'},
    {titulo:'"Aqui não é ___."', tpl:'ここ は <i>lugar</i> じゃないです', tplRo:'koko wa [lugar] janai desu', parts:['ここ|koko','は|wa',0,'じゃないです|janai desu'],
     slots:[[['でぐち|deguchi','Aqui não é a saída.','This is not the exit.',R('出口','でぐち')],['いりぐち|iriguchi','Aqui não é a entrada.','This is not the entrance.',R('入口','いりぐち')],['トイレ|toire','Aqui não é o banheiro.','This is not the restroom.']]],
     gram:'Chave 02 da Aula Zero em ação! <b>じゃないです</b> corrige um caminho errado com educação.', use:'Confirmar que pegou a porta errada.'}
  ],
  cenas:[
    {quem:'Senhora no terminal', q:R('何','なに')+'か お'+R('困','こま')+'りですか？', say:'なにか おこまりですか？', ro:'Nani ka o-komari desu ka?', pt:'Está precisando de ajuda?',
     ans:['あれ|are','は|wa','なんと|nan to','よみますか|yomimasu ka'], extra:['どこ|doko','ですか|desu ka'], tarefa:1, ansPt:'Como se lê aquilo?', molde:0, dica:'Aponte para a placa verde lá no alto (あれ).',
     erroNpc:'Ela segue o seu olhar para o teto, mas espera sua pergunta: あれ は なんと よみますか.', distr:['Está procurando a saída?','Está com fome?']},
    {quem:'Senhora no terminal', q:'「でぐち」と '+R('読','よ')+'みます。'+R('出口','でぐち')+'の '+R('意味','いみ')+'ですよ。', say:'でぐちと よみます。でぐちの いみですよ。', ro:'"Deguchi" to yomimasu. Deguchi no imi desu yo.', pt:'Lê-se "deguchi". Quer dizer saída.',
     ans:['トイレ|toire','は|wa','どこ|doko','ですか|desu ka'], extra:['ここ|koko','きんし|kinshi'], tarefa:1, ansPt:'Onde fica o banheiro?', molde:1, dica:'Aproveite para perguntar onde fica o banheiro.',
     erroNpc:'Ela sorri feliz por ajudar. Agora pergunte: トイレ は どこ ですか.', distr:['Lê-se "iriguchi". Quer dizer entrada.','Lê-se "kinshi". Quer dizer proibido.']},
    {quem:'Senhora no terminal', q:'トイレは あちらです。あっ、その '+R('看板','かんばん')+'は '+R('見','み')+'ましたか？', say:'トイレは あちらです。あっ、その かんばんは みましたか？', ro:'Toire wa achira desu. A, sono kanban wa mimashita ka?', pt:'O banheiro é ali. Ah, você viu aquela placa?',
     ans:['ここ|koko','は|wa','きんえん|kin\'en','ですか|desu ka'], extra:['じゃないです|janai desu','あぶない|abunai'], tarefa:1, ansPt:'Aqui é proibido fumar?', molde:2, dica:'Confirme o significado do símbolo do cigarro cortado.',
     erroNpc:'Ela aponta para o símbolo vermelho na parede. Pergunte: ここ は きんえん ですか.', distr:['O banheiro está fechado.','Você perdeu a saída?']},
    {quem:'Senhora no terminal', q:'はい、ここは '+R('禁煙','きんえん')+'ですよ。この '+R('ドア','どあ')+'は '+R('入口','いりぐち')+'ですね。', say:'はい、ここは きんえんですよ。この ドアは いりぐちですね。', ro:'Hai, koko wa kin\'en desu yo. Kono doa wa iriguchi desu ne.', pt:'Sim, aqui é proibido fumar. E esta porta é a entrada, né.',
     ans:['ここ|koko','は|wa','でぐち|deguchi','じゃないです|janai desu'], extra:['ですか|desu ka','きんえん|kin\'en'], tarefa:1, ansPt:'Aqui não é a saída.', molde:3, dica:'Confirme usando じゃないです que ali não é a saída.',
     erroNpc:'Olhe a placa de 入口 (entrada)! Confirme com a Chave 02: ここ は でぐち じゃないです.', distr:['Sim, aqui pode fumar.','Esta porta está quebrada.']},
    {quem:'Senhora no terminal', q:'そうです！'+R('出口','でぐち')+'は '+R('右','みぎ')+'ですよ。ほかに '+R('探','さが')+'していますか？', say:'そうです！でぐちは みぎですよ。ほかに さがしていますか？', ro:'Sō desu! Deguchi wa migi desu yo. Hoka ni sagashite imasu ka?', pt:'Isso mesmo! A saída é à direita. Está procurando mais algum lugar?',
     ans:['えき|eki','は|wa','どこ|doko','ですか|desu ka'], extra:['じゃないです|janai desu','きんえん|kin\'en'], tarefa:1, ansPt:'Onde fica a estação?', molde:1, dica:'Pergunte onde fica a estação de trem (えき).',
     erroNpc:'Agora só falta chegar aos trens! Pergunte: えき は どこ ですか.', distr:['A saída é à esquerda.','A estação já fechou.']}
  ],
  cadernoPrompt:{
    molde:'＿＿ は なんと よみますか。',
    dica:'Anote 2 placas que você já sabe ler em japonês (ex.: 出口, 禁煙).'
  }
};
})();