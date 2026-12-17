(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).emergencia={
  slug:'emergencia', num:'12', titulo:'Emergência', emoji:'🆘', jp:R('緊急','きんきゅう'), h1:'No posto policial',
  fio:{
    anterior:'Última etapa da sua preparação: você está diante de um こうばん (posto policial de bairro).',
    gancho:'Reportar uma carteira perdida, avisar que está com dor de cabeça, checar onde fica o hospital e pedir ambulância (119) se piorar.',
    proximo:'Parabéns! Você completou os 12 Mapas da Trilha Unirversos e está preparado(a) para viver o Japão →'
  },
  fim:'Campanha concluída! Você domina todos os 12 mapas de sobrevivência e conexão no Japão.',
  intro:{
    titulo:'🆘 Segurança no Kōban (110 / 119)',
    txt:['No Japão existe o <b>こうばん</b> (posto policial) em quase toda esquina — eles devolvem itens perdidos e orientam viajantes. Guarde: <b>110</b> polícia · <b>119</b> ambulância.'],
    metasTit:'Missão final da trilha:',
    metas:['avisar que perdeu a carteira','explicar que está com dor de cabeça','perguntar onde fica o hospital','pedir para chamar uma ambulância']
  },
  npc:{nome:'Policial do posto', sel:{hair:'bouzu',hairColor:'kuro',face:'egao',clothes:'suutsu',clothColor:'ao',acc:['nekutai'],traits:[],skin:5},
    extra:'<path d="M66 90 Q120 34 174 90 Z" fill="#26324f"/><rect x="60" y="84" width="120" height="13" rx="6" fill="#1b2546"/><path d="M60 95 Q120 112 180 95 L176 100 Q120 116 64 100 Z" fill="#141c33"/><circle cx="120" cy="68" r="7" fill="#e3b341"/>'},
  cen:{img:'Ibagens/emergencia.webp', wall:'#f3f1ec', floor:'#dedad2',
    back:`<rect x="20" y="18" width="110" height="80" rx="6" fill="#fff" stroke="#c8c2b6" stroke-width="3"/><path d="M28 30 h94 M28 50 h60 M28 70 h80" stroke="#cfe6f3" stroke-width="6"/><path d="M60 26 v66 M96 26 v66" stroke="#e8efe8" stroke-width="5"/><circle cx="84" cy="58" r="5" fill="#d9506f"/>
      <rect x="150" y="30" width="70" height="56" rx="6" fill="#fff8e6" stroke="#e3d3a8" stroke-width="3"/><text x="185" y="56" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#c94a4a">110</text><text x="185" y="76" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#d98a2c">119</text>`,
    board:`<rect x="18" y="10" width="70" height="30" rx="6" fill="#fff" stroke="#26324f" stroke-width="3"/><text x="53" y="31" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="12" font-weight="700" fill="#26324f">こうばん</text><circle class="blink" cx="53" cy="2" r="7" fill="#e5605a"/>`,
    counter:{label:'こうばん', color:'#c9cdd8', top:'#e6e8ee'},
    prop:'<g transform="translate(10 14)"><rect width="30" height="18" rx="4" fill="#3a2b38"/><rect x="4" y="-6" width="22" height="8" rx="4" fill="#3a2b38"/><circle cx="15" cy="9" r="5" fill="#9aa"/></g>',
    hotspots:[
      {x:86, y:15, wordId:'kyuukyuusha', say:'きゅうきゅうしゃを よんで ください', ro:'kyūkyūsha o yonde kudasai', tr:'Chame uma ambulância, por favor!', pt:'Placa 110 Polícia / 119 Ambulância'},
      {x:60, y:37, wordId:'byouin', say:'びょういんは どこですか', ro:'byōin wa doko desu ka', tr:'Onde fica o hospital?', pt:'Mapa do bairro na parede'},
      {x:61, y:74, wordId:'saifu', say:'さいふを なくしました', ro:'saifu o nakushimashita', tr:'Perdi a carteira.', pt:'Balcão do Kōban'}
    ]
  },
  words:[
    {id:'tasukete',h:R('助','たす')+'けて',k:'たすけて',r:'tasukete',pt:'socorro!',en:'help!',ic:'🆘',tip:'Mais educado: たすけて ください.'},
    {id:'keisatsu',h:R('警察','けいさつ'),k:'けいさつ',r:'keisatsu',pt:'polícia',en:'police',ic:'👮',tip:'Telefone 110.'},
    {id:'byouin',h:R('病院','びょういん'),k:'びょういん',r:'byōin',pt:'hospital',en:'hospital',ic:'🏥',tip:'Vogal longa: byōin.'},
    {id:'kyuukyuusha',h:R('救急車','きゅうきゅうしゃ'),k:'きゅうきゅうしゃ',r:'kyūkyūsha',pt:'ambulância',en:'ambulance',ic:'🚑',tip:'Telefone 119.'},
    {id:'itai',h:R('痛','いた')+'い',k:'いたい',r:'itai',pt:'dói',en:'it hurts',ic:'🤕',tip:'ここが いたいです = dói aqui.'},
    {id:'atama',h:R('頭','あたま'),k:'あたま',r:'atama',pt:'cabeça',en:'head',ic:'🧠',tip:'おなか = barriga · あし = pé/perna.'},
    {id:'saifu',h:R('財布','さいふ'),k:'さいふ',r:'saifu',pt:'carteira',en:'wallet',ic:'👛',tip:'Itens achados costumam ser entregues no こうばん.'},
    {id:'nakushimashita',k:'なくしました',r:'nakushimashita',pt:'perdi',en:'I lost (it)',ic:'🔍',tip:'Passado educado (〜ました) de なくす.'},
    {id:'wakarimasen',h:R('分','わ')+'かりません',k:'わかりません',r:'wakarimasen',pt:'não entendo',en:"I don't understand",ic:'❓',tip:'Chave ません essencial em emergências: にほんごが わかりません.'}
  ],
  moldes:[
    {titulo:'"Perdi ___."', tpl:'<i>coisa</i> を なくしました', tplRo:'[coisa] o nakushimashita', parts:[0,'を|o','なくしました|nakushimashita'],
     slots:[[['さいふ|saifu','Perdi a carteira.','I lost my wallet.',R('財布','さいふ')],['パスポート|pasupōto','Perdi o passaporte.','I lost my passport.'],['スマホ|sumaho','Perdi o celular.','I lost my phone.']]],
     gram:'<b>を なくしました</b> = perdi (passado <b>〜ました</b>).', use:'Registrar perda no kōban.'},
    {titulo:'"Estou com dor de ___."', tpl:'<i>parte do corpo</i> が いたいです', tplRo:'[parte] ga itai desu', parts:[0,'が|ga',{k:'いたいです',r:'itai desu',h:R('痛','いた')+'いです'}],
     slots:[[['あたま|atama','Dor de cabeça.','Headache.',R('頭','あたま')],['おなか|onaka','Dor de barriga.','Stomachache.'],['あし|ashi','Dor no pé / perna.','Foot / leg pain.',R('足','あし')]]],
     gram:'<b>が</b> marca o local da dor.', use:'Descrever sintoma.'},
    {titulo:'"Não entendo ___."', tpl:'<i>coisa</i> が わかりません', tplRo:'[coisa] ga wakarimasen', parts:[0,'が|ga',{k:'わかりません',r:'wakarimasen',h:R('分','わ')+'かりません'}],
     slots:[[['にほんご|nihongo','Não entendo japonês.',"I don't understand Japanese.",R('日本語','にほんご')],['みち|michi','Não sei o caminho.',"I don't know the way.",R('道','みち')],['いみ|imi','Não entendo o significado.',"I don't understand the meaning.",R('意味','いみ')]]],
     gram:'Chave 04 (<b>ません</b>) salva-vidas! Use sempre que precisar que falem mais devagar ou ajudem.', use:'Pedir ajuda quando não entender.'},
    {titulo:'"Chame ___, por favor!"', tpl:'<i>quem</i> を よんで ください', tplRo:'[quem] o yonde kudasai', parts:[0,'を|o',{k:'よんで ください',r:'yonde kudasai',h:R('呼','よ')+'んで ください'}],
     slots:[[['きゅうきゅうしゃ|kyūkyūsha','Chame uma ambulância, por favor!','Please call an ambulance!',R('救急車','きゅうきゅうしゃ')],['けいさつ|keisatsu','Chame a polícia, por favor!','Please call the police!',R('警察','けいさつ')]]],
     gram:'<b>〜て ください</b> (como おしえて ください e あたためて ください) em pedido urgente.', use:'Pedir socorro imediato.'}
  ],
  cenas:[
    {quem:'Policial do posto', q:'どうしましたか？', say:'どうしましたか？', ro:'Dō shimashita ka?', pt:'O que aconteceu?',
     ans:['さいふ|saifu','を|o','なくしました|nakushimashita'], extra:['が|ga','いたいです|itai desu','は|wa'], tarefa:1, ansPt:'Perdi a carteira.', molde:0,
     erroNpc:'Explique o que sumiu: さいふ を なくしました.', distr:['Onde você mora?','Precisa de um táxi?']},
    {quem:'Policial do posto', q:'こちらの '+R('書類','しょるい')+'に ご'+R('記入','きにゅう')+'ください。', say:'こちらの しょるいに ごきにゅう ください。', ro:'Kochira no shorui ni go-kinyū kudasai.', pt:'Por favor, preencha este documento oficial.',
     ans:['にほんご|nihongo','が|ga','わかりません|wakarimasen'], extra:['を|o','さいふ|saifu','ですか|desu ka'], tarefa:1, ansPt:'Não entendo japonês.', molde:2,
     erroNpc:'O formulário está todo em kanji! Use a chave ません para pedir ajuda: にほんご が わかりません.', distr:['Qual é o seu telefone?','De onde você é?']},
    {quem:'Policial do posto', q:R('顔色','かおいろ')+'が '+R('悪','わる')+'いですね。'+R('大丈夫','だいじょうぶ')+'ですか？', say:'かおいろが わるいですね。だいじょうぶですか？', ro:'Kaoiro ga warui desu ne. Daijōbu desu ka?', pt:'Você não parece bem. Está tudo bem?',
     ans:['あたま|atama','が|ga','いたいです|itai desu'], extra:['を|o','なくしました|nakushimashita','おなか|onaka'], ansPt:'Estou com dor de cabeça.', molde:1,
     erroNpc:'Avise que sua cabeça está doendo: あたま が いたいです.', distr:['Você está com fome?','Você perdeu o passaporte?']},
    {quem:'Policial do posto', q:R('病院','びょういん')+'に '+R('行','い')+'きますか？', say:'びょういんに いきますか？', ro:'Byōin ni ikimasu ka?', pt:'Vai ao hospital?',
     ans:['びょういん|byōin','は|wa','どこ|doko','ですか|desu ka'], extra:['が|ga','を|o','けいさつ|keisatsu'], tarefa:1, ansPt:'Onde fica o hospital?', molde:null, dica:'Relembre o molde do Mapa 02: ＿＿ は どこ ですか.',
     erroNpc:'Pergunte o caminho do hospital: びょういん は どこ ですか.', distr:['Vai à farmácia?','Vai para o hotel?']},
    {quem:'Policial do posto', q:R('歩','ある')+'けますか？つらいなら '+R('言','い')+'って ください。', say:'あるけますか？つらいなら いって ください。', ro:'Arukemasu ka? Tsurai nara itte kudasai.', pt:'Consegue andar? Se estiver passando mal, pode falar.',
     ans:['きゅうきゅうしゃ|kyūkyūsha','を|o','よんで ください|yonde kudasai'], extra:['けいさつ|keisatsu','は|wa','わかりません|wakarimasen'], tarefa:1, ansPt:'Chame uma ambulância, por favor!', molde:3,
     erroNpc:'A dor piorou e você não consegue ir andando — peça: きゅうきゅうしゃ を よんで ください.', distr:['Quer beber um chá?','O hospital fecha às 5h.']}
  ],
  cadernoPrompt:{
    molde:'＿＿ を なくしました。 / ＿＿ が いたいです。',
    dica:'Salve essas frases de emergência no seu Caderno de Viagem para ter sempre à mão!'
  }
};
})();