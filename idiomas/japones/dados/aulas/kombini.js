(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).kombini={
  slug:'kombini', num:'05', titulo:'Konbini', emoji:'🏪', jp:'コンビニ', h1:'Lanche na loja de conveniência',
  fio:{
    anterior:'Você deixou as malas no quarto do hotel em Shinjuku e desceu com fome.',
    gancho:'Encontrar os onigiris, pedir para esquentar o bentô, recusar sacola e pegar o recibo.',
    proximo:'De barriga cheia e recibo no bolso, você acorda com energia para o almoço em um restaurante tradicional →'
  },
  fim:'Lanche garantido e todas as perguntas rápidas do caixa respondidas!',
  intro:{
    titulo:'🏪 Primeira parada noturna: o Konbini',
    txt:['No caixa do <b>コンビニ</b> (konbini), o atendente fala rápido e faz sempre as mesmas perguntas: esquentar, sacola e cartão de pontos.'],
    metasTit:'Missão deste mapa:',
    metas:['perguntar onde ficam os onigiris','pedir para esquentar o bentô','recusar sacola e cartão de pontos','pedir o recibo no final']
  },
  npc:{nome:'Atendente do caixa', sel:{hair:'kurukuru',hairColor:'kuro',face:'egao',clothes:'tshirt',clothColor:'midori',acc:[],traits:[],skin:6},
    extra:'<path d="M70 252 h100" stroke="#fff" stroke-width="5" opacity=".8"/><rect x="140" y="238" width="22" height="12" rx="2" fill="#fff"/>'},
  cen:{img:'Ibagens/kombini.webp', wall:'#eef6f1', floor:'#dfe8e2',
    back:`${[0,1,2].map(r=>`<rect x="18" y="${18+r*30}" width="236" height="4" rx="2" fill="#b8c7bd"/>${[0,1,2,3,4,5,6,7,8,9].map(k=>`<rect x="${24+k*23}" y="${2+r*30}" width="16" height="16" rx="3" fill="${['#f19bb5','#f3c969','#7aa8d6','#8fb996','#e5605a'][(k+r)%5]}"/>`).join('')}`).join('')}`,
    board:`<rect width="106" height="40" rx="8" fill="#fff"/><rect y="6" width="106" height="8" fill="#7fa487"/><rect y="16" width="106" height="8" fill="#f3c969"/><rect y="26" width="106" height="8" fill="#7aa8d6"/><text x="53" y="54" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="11" font-weight="800" fill="#7fa487">24h OPEN</text>`,
    counter:{label:'レジ', color:'#cfdccf', top:'#eef3ee'},
    prop:'<g transform="translate(8 12)"><path d="M16 0 L32 26 H0 Z" fill="#fff" stroke="#ddd" stroke-width="1.5" stroke-linejoin="round"/><rect x="6" y="14" width="20" height="12" fill="#3a2b38"/></g>',
    hotspots:[
      {x:36, y:56, wordId:'onigiri', say:'おにぎりは どこですか', ro:'onigiri wa doko desu ka', tr:'Onde ficam os onigiris?', pt:'Onigiri no balcão'},
      {x:89, y:66, wordId:'obentou', say:'おべんとうを あたためますか', ro:'obentō o atatamemasu ka', tr:'Quer que esquente o bentô? (pergunta do atendente)', pt:'Prateleira de bentôs'},
      {x:73, y:68, wordId:'reshiito', say:'レシートを ください', ro:'reshīto o kudasai', tr:'O recibo, por favor.', pt:'Placa 24h OPEN'}
    ]
  },
  words:[
    {id:'onigiri',k:'おにぎり',r:'onigiri',pt:'bolinho de arroz',en:'rice ball',ic:'🍙',tip:'O lanche mais clássico do konbini.'},
    {id:'obentou',h:'お'+R('弁当','べんとう'),k:'おべんとう',r:'obentō',pt:'marmita (bentô)',en:'boxed meal',ic:'🍱',tip:'O caixa pergunta se quer esquentar no micro-ondas.'},
    {id:'atatamemasu',h:R('温','あたた')+'めます',k:'あたためます',r:'atatamemasu',pt:'esquentar',en:'to heat up',ic:'🔥',tip:'Ouvido no caixa: あたためますか？'},
    {id:'fukuro',h:R('袋','ふくろ'),k:'ふくろ',r:'fukuro',pt:'sacola',en:'bag',ic:'🛍️',tip:'Sacolas são cobradas à parte no Japão.'},
    {id:'ohashi',h:'お'+R('箸','はし'),k:'おはし',r:'ohashi',pt:'hashi (palitinhos)',en:'chopsticks',ic:'🥢',tip:'O お inicial traz gentileza.'},
    {id:'reshiito',k:'レシート',r:'reshīto',pt:'recibo',en:'receipt',ic:'🧾',tip:'Do inglês "receipt".'},
    {id:'irimasen',k:'いりません',r:'irimasen',pt:'não preciso',en:"I don't need it",ic:'🙅',tip:'Chave ません na prática! No dia a dia também se ouve いらないです.'},
    {id:'pointokaado',k:'ポイントカード',r:'pointo kādo',pt:'cartão de pontos',en:'point card',ic:'💳',tip:'Responda いいえ、だいじょうぶです.'}
  ],
  moldes:[
    {titulo:'Aceitar ou recusar', tpl:'<i>resposta</i>', tplRo:'[resposta]', parts:[0],
     slots:[[['はい、おねがいします|hai, onegaishimasu','Sim, por favor.','Yes, please.'],['いいえ、だいじょうぶです|iie, daijōbu desu','Não, está ótimo (agradeço).',"No, I'm fine."]]],
     gram:'<b>だいじょうぶです</b> recusa com leveza no caixa.', use:'Responder perguntas rápidas do atendente.'},
    {titulo:'"Não preciso de ___."', tpl:'<i>coisa</i> は いりません', tplRo:'[coisa] wa irimasen', parts:[0,'は|wa','いりません|irimasen'],
     slots:[[['ふくろ|fukuro','Não preciso de sacola.',"I don't need a bag.",R('袋','ふくろ')],['おはし|ohashi','Não preciso de hashi.',"I don't need chopsticks.",'お'+R('箸','はし')],['レシート|reshīto','Não preciso do recibo.',"I don't need the receipt."]]],
     gram:'Chave 04 (<b>ません</b>) na prática! <b>いりません</b> = não preciso.', use:'Recusar sacola ou talher.'},
    {titulo:'"___, por favor."', tpl:'<i>coisa</i> を ください', tplRo:'[coisa] o kudasai', parts:[0,'を|o','ください|kudasai'],
     slots:[[['レシート|reshīto','O recibo, por favor.','The receipt, please.'],['おにぎり|onigiri','Um onigiri, por favor.','A rice ball, please.'],['おはし|ohashi','Hashi, por favor.','Chopsticks, please.','お'+R('箸','はし')]]],
     gram:'Chave 05 (<b>ください</b>) pede qualquer objeto direto no balcão.', use:'Pedir o recibo ou talher no fim.'},
    {titulo:'"Esquente ___, por favor."', tpl:'<i>coisa</i> を あたためて ください', tplRo:'[coisa] o atatamete kudasai', parts:[0,'を|o',{k:'あたためて ください',r:'atatamete kudasai',h:R('温','あたた')+'めて ください'}],
     slots:[[['おべんとう|obentō','Esquente o bentô, por favor.','Please heat up the bento.','お'+R('弁当','べんとう')],['これ|kore','Esquente isto, por favor.','Please heat this up.']]],
     gram:'Reforço de <b>〜て ください</b> (como おしえて ください em Trens).', use:'Pedir para esquentar no micro-ondas.'}
  ],
  cenas:[
    {quem:'Atendente do caixa', q:'いらっしゃいませー！', say:'いらっしゃいませー！', ro:'Irasshaimasē!', pt:'Boas-vindas!',
     ans:['おにぎり|onigiri','は|wa','どこ|doko','ですか|desu ka'], extra:['を|o','ください|kudasai','ふくろ|fukuro'], tarefa:1, ansPt:'Onde ficam os onigiris?', molde:null, dica:'Relembre o molde do Mapa 02: ＿＿ は どこ ですか.',
     erroNpc:'O atendente sorri esperando o que você procura: おにぎり は どこ ですか.', distr:['Obrigado, volte sempre!','Com licença, um momento.']},
    {quem:'Atendente do caixa', q:'お'+R('弁当','べんとう')+'ですね。いかがなさいますか？', say:'おべんとうですね。いかがなさいますか？', ro:'O-bentō desu ne. Ikaga nasaimasu ka?', pt:'Um bentô, certo. Como prefere?',
     ans:['おべんとう|obentō','を|o','あたためて ください|atatamete kudasai'], extra:['いいえ、だいじょうぶです|iie, daijōbu desu','いりません|irimasen'], alts:[{ans:['はい、おねがいします|hai, onegaishimasu'],ansPt:'Sim, por favor.'},{ans:['いいえ、だいじょうぶです|iie, daijōbu desu'],ansPt:'Não, está ótimo.'}], tarefa:1, ansPt:'Esquente o bentô, por favor.', molde:3,
     erroNpc:'Ele segura o bentô perto do micro-ondas! Peça com 〜て ください: おべんとう を あたためて ください.', distr:['Quer uma sacola?','O bentô custa 500 ienes.']},
    {quem:'Atendente do caixa', q:R('袋','ふくろ')+'は ご'+R('利用','りよう')+'ですか？', say:'ふくろは ごりようですか？', ro:'Fukuro wa go-riyō desu ka?', pt:'Vai usar sacola?',
     ans:['ふくろ|fukuro','は|wa','いりません|irimasen'], extra:['を|o','ください|kudasai','おはし|ohashi'], alts:[{ans:['ふくろ|fukuro','は|wa','いらないです|iranai desu'],ansPt:'Não preciso de sacola.'},{ans:['ふくろ|fukuro','を|o','ください|kudasai'],ansPt:'Uma sacola, por favor.'}], ansPt:'Não preciso de sacola.', molde:1,
     erroNpc:'Você já tem mochila! Use a chave ません: ふくろ は いりません.', distr:['Quer esquentar?','Tem cartão de pontos?']},
    {quem:'Atendente do caixa', q:'ポイントカードは お'+R('持','も')+'ちですか？', say:'ポイントカードは おもちですか？', ro:'Pointo kādo wa o-mochi desu ka?', pt:'Tem cartão de pontos?',
     ans:['いいえ、だいじょうぶです|iie, daijōbu desu'], extra:['はい、おねがいします|hai, onegaishimasu','レシート|reshīto'], ansPt:'Não, está ótimo.', molde:0,
     erroNpc:'Sem cartão de pontos? Responda: いいえ、だいじょうぶです.', distr:['Vai pagar com cartão?','Quer o recibo?']},
    {quem:'Atendente do caixa', q:R('以上','いじょう')+'で よろしいですか？', say:'いじょうで よろしいですか？', ro:'Ijō de yoroshii desu ka?', pt:'É só isso?',
     ans:['レシート|reshīto','を|o','ください|kudasai'], extra:['は|wa','いりません|irimasen','どこ|doko'], tarefa:1, ansPt:'O recibo, por favor.', molde:2,
     erroNpc:'Peça o comprovante antes de sair: レシート を ください.', distr:['Quer hashi?','Onde fica o caixa eletrônico?']}
  ],
  cadernoPrompt:{
    molde:'＿＿ を ください。',
    dica:'Anote seu pedido favorito de konbini no Japão.'
  }
};
})();