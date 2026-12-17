(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).sinalizacao={
  slug:'sinalizacao', num:'02', titulo:'Sinalização', emoji:'🪧', jp:R('看板','かんばん'), h1:'Pode ou não pode?',
  fio:{
    anterior:'Você saiu da imigração com o passaporte carimbado e suas 2 malas.',
    gancho:'Achar a estação e confirmar o que pode e o que não pode fazer no terminal e no trem (malas, comida, foto, cigarro e espera).',
    proximo:'Regras entendidas e saída encontrada — agora você segue direto para as catracas dos trens →'
  },
  fim:'Você perguntou onde fica a estação e já sabe confirmar o que é permitido ou proibido no Japão!',
  intro:{
    titulo:'🪧 Pode ou não pode no terminal?',
    txt:['Ao sair no saguão rumo à estação, placas de regras aparecem por todo lado: proibido fumar, proibido fotografar, regras de bagagem e espera. Uma funcionária simpática está ali para tirar suas dúvidas.'],
    metasTit:'Missão deste mapa:',
    metas:['pedir licença para fazer uma pergunta','perguntar onde fica a estação','perguntar se pode levar malas, comer, fumar ou fotografar','perguntar se pode esperar ali']
  },
  npc:{nome:'Funcionária do terminal', sel:{hair:'odango',hairColor:'shiro',face:'egao',clothes:'seetaa',clothColor:'murasaki',acc:['megane'],traits:[],skin:1}},
  cen:{img:'Ibagens/sinalizacao.webp', wall:'#eef1ec', floor:'#d7ddd4',
    back:`<rect x="10" y="10" width="262" height="100" rx="6" fill="#e1e7de"/><g transform="translate(176 20)"><rect width="84" height="34" rx="5" fill="#3c8d5a"/><text x="42" y="22" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="13" font-weight="700" fill="#fff">でぐち →</text></g>
      <g transform="translate(184 64)"><circle cx="16" cy="16" r="15" fill="#fff" stroke="#c94a4a" stroke-width="4"/><rect x="5" y="14" width="20" height="5" fill="#7c6a78"/><path d="M5 27 L27 5" stroke="#c94a4a" stroke-width="4"/></g>
      <g transform="translate(228 62)"><path d="M16 2 L31 30 H1 Z" fill="#f3c969" stroke="#3a2b38" stroke-width="2" stroke-linejoin="round"/><text x="16" y="26" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="14" font-weight="800" fill="#3a2b38">!</text></g>`,
    board:`<rect y="6" width="106" height="44" rx="8" fill="#26324f"/><text x="53" y="26" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="11" font-weight="700" fill="#fff">えき</text><text x="53" y="42" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="9" fill="#cfd6e6">STATION</text>`,
    counter:null, prop:'<g transform="translate(-140 66)"><rect width="400" height="6" fill="#f3c969"/><g fill="#e5b84f">'+[...Array(20)].map((_,k)=>`<rect x="${k*20+4}" y="1" width="10" height="4" rx="1"/>`).join('')+'</g></g>',
    hotspots:[
      {x:31, y:15, wordId:'deguchi', say:'でぐち は どこ ですか', ro:'deguchi wa doko desu ka', tr:'Onde fica a saída?', pt:'Placa verde de saída (出口)'},
      {x:70, y:38, wordId:'kinen', say:'ここは きんえんです', ro:'koko wa kin’en desu', tr:'Aqui é proibido fumar.', pt:'Símbolo de proibido fumar (禁煙)'},
      {x:48, y:67, wordId:'dame', say:'ここは だめです', ro:'koko wa dame desu', tr:'Aqui não pode.', pt:'Aviso de proibido / atenção'}
    ]
  },
  words:[
    {id:'shitsumon',h:R('質問','しつもん'),k:'しつもん',r:'shitsumon',pt:'pergunta',en:'question',ic:'🙋',tip:'すみません、しつもん いいですか？ = Com licença, posso fazer uma pergunta?'},
    {id:'eki',h:R('駅','えき'),k:'えき',r:'eki',pt:'estação',en:'station',ic:'🚉',tip:'えき は どこ ですか = onde fica a estação?'},
    {id:'deguchi',h:R('出口','でぐち'),k:'でぐち',r:'deguchi',pt:'saída',en:'exit',ic:'🚪',tip:'Placas verdes com 出口 levam para fora ou para os trens.'},
    {id:'iidesuka',k:'いいですか',r:'ii desu ka',pt:'pode? / é permitido?',en:'is it okay?',ic:'✅',tip:'A chave mais prática de viagem: [coisa] は いいですか = pode ___?'},
    {id:'dame',k:'だめ',r:'dame',pt:'não pode / proibido',en:'not allowed',ic:'🚫',tip:'いいえ、だめです = Não, não pode.'},
    {id:'nimotsu',h:R('荷物','にもつ'),k:'にもつ',r:'nimotsu',pt:'bagagem / malas',en:'luggage',ic:'🧳',tip:'Reciclada do Mapa 01! にもつ は いいですか = posso levar as malas?'},
    {id:'shashin',h:R('写真','しゃしん'),k:'しゃしん',r:'shashin',pt:'foto / fotografia',en:'photo',ic:'📷',tip:'しゃしん は いいですか = posso tirar foto?'},
    {id:'tabemono',h:R('食','た')+'べ'+R('物','もの'),k:'たべもの',r:'tabemono',pt:'comida',en:'food',ic:'🍱',tip:'Em trens locais, comer costuma ser evitado (no Shinkansen pode!).'},
    {id:'kinen',h:R('禁煙','きんえん'),k:'きんえん',r:"kin'en",pt:'proibido fumar',en:'no smoking',ic:'🚭',tip:'たばこ (cigarro) só nas áreas sinalizadas.'},
    {id:'kinshi',h:R('禁止','きんし'),k:'きんし',r:'kinshi',pt:'proibido',en:'prohibited',ic:'⛔',tip:'Aparece em placas: さつえい きんし (proibido fotografar).'},
    {id:'koko',k:'ここ',r:'koko',pt:'aqui',en:'here',ic:'📍',tip:'ここ で まっても いいですか = posso esperar aqui?'}
  ],
  moldes:[
    {titulo:'"Posso fazer uma pergunta?"', tpl:'すみません、<i>coisa</i> いいですか', tplRo:'sumimasen, [coisa] ii desu ka', parts:['すみません、|sumimasen,',0,'いいですか|ii desu ka'],
     slots:[[['しつもん|shitsumon','Com licença, posso fazer uma pergunta?','Excuse me, may I ask a question?',R('質問','しつもん')],['ちょっと|chotto','Com licença, pode um minutinho?','Excuse me, do you have a moment?']]],
     gram:'<b>いいですか</b> = "pode? / está tudo bem?". Abre qualquer pedido educado.', use:'Abordar alguém no terminal para tirar uma dúvida.'},
    {titulo:'"Onde fica ___?"', tpl:'<i>lugar</i> は どこ ですか', tplRo:'[lugar] wa doko desu ka', parts:[0,'は|wa','どこ|doko','ですか|desu ka'],
     slots:[[['えき|eki','Onde fica a estação?','Where is the station?',R('駅','えき')],['でぐち|deguchi','Onde fica a saída?','Where is the exit?',R('出口','でぐち')],['トイレ|toire','Onde fica o banheiro?','Where is the restroom?']]],
     gram:'Estrutura universal para achar qualquer lugar — você vai usar a viagem inteira!', use:'Encontrar a estação, saída ou banheiro.'},
    {titulo:'"Pode ___? (É permitido?)"', tpl:'<i>coisa</i> は いいですか', tplRo:'[coisa] wa ii desu ka', parts:[0,'は|wa','いいですか|ii desu ka'],
     slots:[[['にもつ|nimotsu','Posso levar as malas?','Is luggage allowed?',R('荷物','にもつ')],['しゃしん|shashin','Posso fotografar?','Are photos allowed?',R('写真','しゃしん')],['たべもの|tabemono','Posso levar comida / comer?','Is food allowed?',R('食','た')+'べ'+R('物','もの')],['たばこ|tabako','Posso fumar?','Is smoking allowed?']]],
     gram:'<b>[coisa] は いいですか</b> pergunta se algo é permitido. Respostas: <b>はい、いいです</b> (sim, pode) ou <b>いいえ、だめです</b> (não, não pode).', use:'Checar regras no terminal e no trem.'},
    {titulo:'"Posso esperar aqui?"', tpl:'<i>lugar</i> で まっても いいですか', tplRo:'[lugar] de matte mo ii desu ka', parts:[0,'で|de','まっても|matte mo','いいですか|ii desu ka'],
     slots:[[['ここ|koko','Posso esperar aqui?','May I wait here?'],['でぐち|deguchi','Posso esperar na saída?','May I wait at the exit?',R('出口','でぐち')]]],
     gram:'<b>〜ても いいですか</b> = "posso fazer ___?". Você vai reencontrar essa chave no provador de roupas!', use:'Confirmar se pode aguardar no local.'}
  ],
  cenas:[
    {quem:'Funcionária do terminal', q:'こんにちは！なにか お'+R('手伝','てつだ')+'い しましょうか？', say:'こんにちは！なにか おてつだい しましょうか？', ro:'Konnichiwa! Nani ka o-tetsudai shimashō ka?', pt:'Olá! Posso ajudar em alguma coisa?',
     ans:['すみません、|sumimasen,','しつもん|shitsumon','いいですか|ii desu ka'], extra:['どこ|doko','だめ|dame'], tarefa:1, ansPt:'Com licença, posso fazer uma pergunta?', molde:0, dica:'Peça licença e pergunte se pode fazer uma pergunta (しつもん).',
     erroNpc:'Ela sorri pronta para ouvir. Comece educadamente: すみません、しつもん いいですか.', distr:['Olá! Você perdeu a mala?','Olá! Está com fome?']},
    {quem:'Funcionária do terminal', q:'はい、いいですよ！どうぞ。', say:'はい、いいですよ！どうぞ。', ro:'Hai, ii desu yo! Dōzo.', pt:'Sim, pode sim! Fique à vontade.',
     ans:['えき|eki','は|wa','どこ|doko','ですか|desu ka'], extra:['いいですか|ii desu ka','ここ|koko'], tarefa:1, ansPt:'Onde fica a estação?', molde:1, dica:'Pergunte onde fica a estação de trem (えき).',
     erroNpc:'Ela olha para o mapa do terminal esperando o lugar que você procura: えき は どこ ですか.', distr:['Não, não pode.','A estação já fechou.']},
    {quem:'Funcionária do terminal', q:R('右','みぎ')+'の '+R('出口','でぐち')+'から まっすぐ です。'+R('電車','でんしゃ')+'に '+R('乗','の')+'りますか？', say:'みぎの でぐちから まっすぐ です。でんしゃに のりますか？', ro:'Migi no deguchi kara massugu desu. Densha ni norimasu ka?', pt:'É reto pela saída à direita. Vai pegar o trem?',
     ans:['にもつ|nimotsu','は|wa','いいですか|ii desu ka'], extra:['どこ|doko','だめ|dame','ですか|desu ka'], tarefa:1, ansPt:'Posso levar as malas (no trem)?', molde:2, dica:'Confirme se pode levar suas malas (にもつ) no trem.',
     erroNpc:'Ela olha para as suas 2 malas. Pergunte se pode levá-las: にもつ は いいですか.', distr:['A saída é à esquerda.','O trem está atrasado.']},
    {quem:'Funcionária do terminal', q:'はい、'+R('荷物','にもつ')+'は いいですよ！でも '+R('電車','でんしゃ')+'は '+R('禁煙','きんえん')+'です。', say:'はい、にもつは いいですよ！でも でんしゃは きんえんです。', ro:'Hai, nimotsu wa ii desu yo! Demo densha wa kin\'en desu.', pt:'Sim, malas pode! Mas no trem é proibido fumar.',
     ans:[['しゃしん|shashin','たべもの|tabemono'],'は|wa','いいですか|ii desu ka'], extra:['だめ|dame','どこ|doko'], tarefa:'Pergunte se pode fotografar (しゃしん) ou levar comida (たべもの).', ansPt:'Posso fotografar / levar comida?', molde:2, dica:'Use しゃしん ou たべもの + は いいですか.',
     erroNpc:'Aproveite para tirar sua dúvida sobre foto ou comida: しゃしん は いいですか (ou たべもの は いいですか).', distr:['Não, malas não pode no trem.','No trem pode fumar.']},
    {quem:'Funcionária do terminal', q:'すみません、'+R('撮影禁止','さつえいきんし')+'です。'+R('食','た')+'べ'+R('物','もの')+'も だめ です。', say:'すみません、さつえいきんしです。たべものも だめ です。', ro:'Sumimasen, satsuei kinshi desu. Tabemono mo dame desu.', pt:'Desculpe, é proibido fotografar. Comida também não pode.',
     ans:['ここ|koko','で|de','まっても|matte mo','いいですか|ii desu ka'], extra:['は|wa','だめ|dame','えき|eki'], tarefa:1, ansPt:'Posso esperar aqui?', molde:3, dica:'Pergunte se pode esperar ali um instante (ここで まっても いいですか).',
     erroNpc:'Ela aponta o banco perto da saída. Pergunte: ここ で まっても いいですか.', distr:['Sim, pode fotografar e comer à vontade!','A saída está fechada.']}
  ],
  cadernoPrompt:{
    molde:'＿＿ は いいですか。 / ここ で まっても いいですか。',
    moldeRo:'[coisa] wa ii desu ka. / koko de matte mo ii desu ka.',
    dica:'Salve essa estrutura coringa para perguntar o que é permitido em qualquer lugar do Japão.'
  }
};
})();
