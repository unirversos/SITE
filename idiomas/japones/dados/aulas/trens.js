(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).trens={
  slug:'trens', num:'03', titulo:'Trens', emoji:'🚆', jp:R('電車','でんしゃ'), h1:'Pegando o trem certo',
  fio:{
    anterior:'Seguindo a placa verde 出口, você chegou ao guichê da estação.',
    gancho:'Informar que quer ir a Shinjuku, perguntar o valor da passagem, descobrir a plataforma 3 e pedir orientação sobre a baldeação.',
    proximo:'Você embarcou na plataforma 3, fez a baldeação tranquila até Shinjuku e já avista a fachada do seu hotel →'
  },
  fim:'Bilhete garantido, plataforma 3 encontrada e baldeação confirmada sem erro!',
  intro:{
    titulo:'🚆 Guichê rumo a Shinjuku',
    txt:['Seu hotel fica em <b>しんじゅく</b> (Shinjuku). No guichê da estação, a funcionária ajuda com a passagem (ou cartão IC como Suica/Pasmo), a plataforma e a baldeação.'],
    metasTit:'Missão deste mapa:',
    metas:['dizer que quer ir a Shinjuku','perguntar o valor da passagem','descobrir o número da plataforma','pedir orientação sobre a baldeação (〜て ください)']
  },
  npc:{nome:'Funcionária da estação', sel:{hair:'nagai',hairColor:'kuro',face:'egao',clothes:'suutsu',clothColor:'kuro',acc:['megane','nekutai'],traits:[],skin:2},
    extra:'<path d="M66 90 Q120 34 174 90 Z" fill="#26324f"/><rect x="60" y="84" width="120" height="13" rx="6" fill="#d2463f"/><path d="M60 95 Q120 112 180 95 L176 100 Q120 116 64 100 Z" fill="#1b2546"/>'},
  cen:{img:'Ibagens/trens.webp', wall:'#eef1f6', floor:'#d9dee8',
    back:`<rect x="14" y="20" width="250" height="78" rx="10" fill="#cfe6f3" stroke="#b8c2d6" stroke-width="4"/><g transform="translate(40 42)"><rect width="200" height="44" rx="12" fill="#fff"/><rect y="28" width="200" height="6" fill="#7fa487"/>${[0,1,2,3,4,5].map(k=>`<rect x="${12+k*31}" y="8" width="22" height="14" rx="3" fill="#7aa8d6"/>`).join('')}</g><rect x="14" y="94" width="250" height="6" fill="#b8c2d6"/>`,
    board:`<rect width="106" height="56" rx="8" fill="#26324f"/><text x="8" y="18" font-family="Zen Maru Gothic, sans-serif" font-size="9" font-weight="700" fill="#f3c969">3ばんせん</text><text x="62" y="18" font-family="Baloo 2, sans-serif" font-size="9" fill="#fff">10:05</text><text x="8" y="34" font-family="Zen Maru Gothic, sans-serif" font-size="9" fill="#9fd3a8">しんじゅく</text><text x="8" y="49" font-family="Zen Maru Gothic, sans-serif" font-size="8" fill="#cfd6e6">1ばんせん  10:12</text>`,
    counter:{label:'きっぷ', color:'#c7cfdf', top:'#e6ebf3'},
    prop:'<g transform="translate(12 18) rotate(-6)"><rect width="30" height="16" rx="2" fill="#f3e7c9"/><rect x="0" y="0" width="7" height="16" fill="#7aa8d6"/><path d="M11 6 h14 M11 10 h10" stroke="#7c6a78" stroke-width="1.5"/></g>',
    hotspots:[
      {x:68, y:55, wordId:'densha', say:'しんじゅくに いきたいです', ro:'Shinjuku ni ikitai desu', tr:'Quero ir a Shinjuku.', pt:'Trem na plataforma'},
      {x:61, y:39, wordId:'nanbansen', say:'でんしゃは なんばんせんですか', ro:'densha wa nanbansen desu ka', tr:'Em que plataforma sai o trem?', pt:'Painel: 3ばんせん (Plataforma 3)'},
      {x:18, y:56, wordId:'kippu', say:'きっぷです', ro:'kippu desu', tr:'É o bilhete.', pt:'Bilhete no balcão'}
    ]
  },
  words:[
    {id:'eki',h:R('駅','えき'),k:'えき',r:'eki',pt:'estação',en:'station',ic:'🚉',tip:'しんじゅくえき = estação Shinjuku.'},
    {id:'densha',h:R('電車','でんしゃ'),k:'でんしゃ',r:'densha',pt:'trem',en:'train',ic:'🚃',tip:'でん (eletricidade) + しゃ (veículo).'},
    {id:'kippu',h:R('切符','きっぷ'),k:'きっぷ',r:'kippu',pt:'bilhete',en:'ticket',ic:'🎫',tip:'Pausa no っ: ki-ppu.'},
    {id:'ikitai',h:R('行','い')+'きたい',k:'いきたい',r:'ikitai',pt:'quero ir',en:'want to go',ic:'🧭',tip:'Tire ます de いきます e junte たい = quero ir.'},
    {id:'ikura',k:'いくら',r:'ikura',pt:'quanto custa',en:'how much',ic:'💴',tip:'Vale para passagem, comida e loja.'},
    {id:'nanbansen',h:R('何番線','なんばんせん'),k:'なんばんせん',r:'nanbansen',pt:'qual plataforma',en:'which platform',ic:'🔢',tip:'3ばんせん = plataforma 3.'},
    {id:'norikae',h:R('乗','の')+'り'+R('換','か')+'え',k:'のりかえ',r:'norikae',pt:'baldeação',en:'transfer',ic:'🔀',tip:'Trocar de linha.'},
    {id:'deguchi',h:R('出口','でぐち'),k:'でぐち',r:'deguchi',pt:'saída',en:'exit',ic:'🚪',tip:'Você já viu nas placas!'},
    {id:'dochira',k:'どちら',r:'dochira',pt:'onde / até onde (educado)',en:'where (polite)',ic:'🧭',tip:'Forma cortês de どこ.'},
    {id:'oshiete',h:R('教','おし')+'えて ください',k:'おしえて ください',r:'oshiete kudasai',pt:'por favor, me informe',en:'please tell me',ic:'💬',tip:'Primeira ponte com 〜て ください: pede orientação com educação.'},
    {id:'suika',k:'スイカ',r:'Suika',pt:'cartão IC (Suica)',en:'Suica IC card',ic:'💳',tip:'Cartão recarregável (チャージ) usado em quase todos os trens e konbinis.'}
  ],
  moldes:[
    {titulo:'"Quero ir a ___."', tpl:'<i>lugar</i> に いきたいです', tplRo:'[lugar] ni ikitai desu', parts:[0,'に|ni',{k:'いきたいです',r:'ikitai desu',h:R('行','い')+'きたいです'}],
     slots:[[['しんじゅく|Shinjuku','Quero ir a Shinjuku.','I want to go to Shinjuku.',R('新宿','しんじゅく')],['あさくさ|Asakusa','Quero ir a Asakusa.','I want to go to Asakusa.',R('浅草','あさくさ')],['きょうと|Kyōto','Quero ir a Kyoto.','I want to go to Kyoto.',R('京都','きょうと')]]],
     gram:'<b>に</b> marca o destino · <b>-たいです</b> = quero fazer.', use:'Informar o destino no guichê.'},
    {titulo:'"Quanto custa até ___?"', tpl:'<i>lugar</i> まで いくら ですか', tplRo:'[lugar] made ikura desu ka', parts:[0,'まで|made','いくら|ikura','ですか|desu ka'],
     slots:[[['しんじゅく|Shinjuku','Quanto custa até Shinjuku?','How much is it to Shinjuku?',R('新宿','しんじゅく')],['あさくさ|Asakusa','Quanto custa até Asakusa?','How much is it to Asakusa?',R('浅草','あさくさ')],['きょうと|Kyōto','Quanto custa até Kyoto?','How much is it to Kyoto?',R('京都','きょうと')]]],
     gram:'<b>まで</b> = até.', use:'Perguntar o preço do bilhete.'},
    {titulo:'"Em que plataforma sai o ___?"', tpl:'<i>trem</i> は なんばんせん ですか', tplRo:'[trem] wa nanbansen desu ka', parts:[0,'は|wa',{k:'なんばんせん',r:'nanbansen',h:R('何番線','なんばんせん')},'ですか|desu ka'],
     slots:[[['でんしゃ|densha','Em que plataforma sai o trem?','Which platform is the train?',R('電車','でんしゃ')],['とっきゅう|tokkyū','Em que plataforma sai o expresso?','Which platform is the limited express?',R('特急','とっきゅう')],['しんかんせん|shinkansen','Em que plataforma sai o trem-bala?','Which platform is the bullet train?',R('新幹線','しんかんせん')]]],
     gram:'<b>なんばんせん</b> = qual número de plataforma.', use:'Descobrir onde embarcar.'},
    {titulo:'"Por favor, me informe ___."', tpl:'<i>coisa</i> を おしえて ください', tplRo:'[coisa] o oshiete kudasai', parts:[0,'を|o',{k:'おしえて ください',r:'oshiete kudasai',h:R('教','おし')+'えて ください'}],
     slots:[[['のりかえ|norikae','Por favor, me informe sobre a baldeação.','Please tell me about the transfer.',R('乗','の')+'り'+R('換','か')+'え'],['みち|michi','Por favor, me informe o caminho.','Please tell me the way.',R('道','みち')],['チャージ|chāji','Por favor, me ensine a recarregar o cartão.','Please show me how to top up the card.']]],
     gram:'<b>〜て ください</b> transforma a chave <b>ください</b> da Aula Zero em um pedido educado de ação.', use:'Pedir orientação na estação.'}
  ],
  cenas:[
    {quem:'Funcionária da estação', q:'どちらまで ですか？', say:'どちらまで ですか？', ro:'Dochira made desu ka?', pt:'Até onde você vai?',
     ans:['しんじゅく|Shinjuku','に|ni','いきたいです|ikitai desu'], extra:['まで|made','は|wa','のりかえ|norikae'], tarefa:1, ansPt:'Quero ir a Shinjuku.', molde:0,
     erroNpc:'Ela abre o mapa das linhas esperando o nome do bairro: しんじゅく に いきたいです.', distr:['Quanto custa?','Onde fica a saída?']},
    {quem:'Funcionária da estação', q:R('切符','きっぷ')+'ですね。', say:'きっぷですね。', ro:'Kippu desu ne.', pt:'Um bilhete, certo?',
     ans:['しんじゅく|Shinjuku','まで|made','いくら|ikura','ですか|desu ka'], extra:['に|ni','おしえて ください|oshiete kudasai','でんしゃ|densha'], tarefa:1, ansPt:'Quanto custa até Shinjuku?', molde:1,
     erroNpc:'Ela prepara o bilhete na máquina. Pergunte o valor: しんじゅく まで いくら ですか.', distr:['Uma baldeação, certo?','Uma saída, certo?']},
    {quem:'Funcionária da estação', q:R('二百円','にひゃくえん')+'です。', say:'にひゃくえんです。', ro:'Nihyaku-en desu.', pt:'São 200 ienes.',
     ans:['でんしゃ|densha','は|wa','なんばんせん|nanbansen','ですか|desu ka'], extra:['いくら|ikura','に|ni','えき|eki'], tarefa:1, ansPt:'Em que plataforma sai o trem?', molde:2,
     erroNpc:'Você pagou os ¥200, mas ainda não sabe para onde ir! Pergunte: でんしゃ は なんばんせん ですか.', distr:['São 2.000 ienes.','É a plataforma 2.']},
    {quem:'Funcionária da estação', q:R('三番線','さんばんせん')+'です。ほかに '+R('何','なに')+'か？', say:'さんばんせんです。ほかに なにか？', ro:'Sanbansen desu. Hoka ni nani ka?', pt:'É a plataforma 3. Mais alguma coisa?',
     ans:['のりかえ|norikae','を|o','おしえて ください|oshiete kudasai'], extra:['まで|made','いきたいです|ikitai desu','は|wa'], tarefa:1, ansPt:'Por favor, me informe sobre a baldeação.', molde:3,
     erroNpc:'Ela aponta para a plataforma 3. Peça orientação sobre a baldeação: のりかえ を おしえて ください.', distr:['É a plataforma 1. Boa viagem!','O trem sai às 3h.']}
  ],
  cadernoPrompt:{
    molde:'＿＿ に いきたいです。',
    dica:'Escreva o lugar do Japão para onde você mais quer ir de trem.'
  }
};
})();