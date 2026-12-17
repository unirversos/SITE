(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).compras={
  slug:'compras', num:'10', titulo:'Compras', emoji:'🛍️', jp:R('買','か')+'い'+R('物','もの'), h1:'Lembrancinhas para levar',
  fio:{
    anterior:'Dia 4! Seguindo a dica da Hana, você entrou numa loja de presentes para escolher lembrancinhas (おみやげ) para levar ao Brasil.',
    gancho:'Perguntar por lembrancinhas, usar これ・それ・あれ para preços, checar Tax-Free e pagar no cartão.',
    proximo:'Sacola de lembrancinhas garantida! Ao lado fica uma loja de roupas com uma peça linda na vitrine →'
  },
  fim:'Lembrancinhas escolhidas, Tax-Free confirmado e compra paga em japonês!',
  intro:{
    titulo:'🎁 Loja de lembrancinhas (おみやげ)',
    txt:['Hora de dominar o trio da distância: <b>これ</b> (isto aqui), <b>それ</b> (isso aí) e <b>あれ</b> (aquilo lá longe). Dica real: no Japão não se pechincha preço, mas turistas podem perguntar por <b>タックスフリー</b> (Tax-Free)!'],
    metasTit:'Missão deste mapa:',
    metas:['perguntar se a loja tem lembrancinhas','perguntar preço com これ','perguntar se a loja oferece Tax-Free','escolher aquele item (あれ) e pagar no cartão']
  },
  npc:{nome:'Vendedora', sel:{hair:'mitsuami',hairColor:'chairo',face:'egao',clothes:'seetaa',clothColor:'pinku',acc:[],traits:['sobakasu'],skin:4}},
  cen:{img:'Ibagens/compras.webp', wall:'#fdf0f2', floor:'#efdcd8',
    back:`${[0,1].map(r=>`<rect x="18" y="${44+r*44}" width="236" height="5" rx="2" fill="#d9b9b0"/>${[0,1,2,3,4,5,6].map(k=>`<g transform="translate(${26+k*33} ${18+r*44})"><rect width="24" height="26" rx="3" fill="${['#f19bb5','#f3c969','#7aa8d6','#8fb996','#b7a6dc'][(k+r*2)%5]}"/><path d="M12 0 v26 M0 12 h24" stroke="#fff" stroke-width="3"/></g>`).join('')}`).join('')}`,
    board:`<rect width="106" height="50" rx="10" fill="#d9506f"/><text x="53" y="22" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="14" font-weight="800" fill="#fff">SALE</text><text x="53" y="40" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="10" font-weight="700" fill="#fff">わりびき 20%</text>`,
    counter:{label:'レジ', color:'#e6c9c2', top:'#f6e6e2'},
    prop:'<g transform="translate(10 8)"><rect y="8" width="30" height="22" rx="3" fill="#7aa8d6"/><rect x="12" y="8" width="6" height="22" fill="#f3c969"/><path d="M15 8 q-10 -10 -12 0 M15 8 q10 -10 12 0" fill="none" stroke="#f3c969" stroke-width="3"/></g>',
    hotspots:[
      {x:82, y:72, wordId:'omiyage', say:'これは いくらですか', ro:'kore wa ikura desu ka', tr:'Quanto custa isto?', pt:'Caixinha de presente no balcão'},
      {x:16, y:24, wordId:'takkusufurii', say:'タックスフリーは ありますか', ro:'takkusufurī wa arimasu ka', tr:'Tem Tax-Free?', pt:'Cartaz SALE / Tax-Free'},
      {x:58, y:46, wordId:'are', say:'あれに します', ro:'are ni shimasu', tr:'Vou levar aquele.', pt:'Prateleira do fundo'}
    ]
  },
  words:[
    {id:'omiyage',h:'お'+R('土産','みやげ'),k:'おみやげ',r:'omiyage',pt:'lembrancinha',en:'souvenir',ic:'🎁',tip:'Tradição japonesa trazer lembranças de viagem.'},
    {id:'kore',k:'これ',r:'kore',pt:'isto (perto de mim)',en:'this',ic:'👇',tip:'Perto de quem fala.'},
    {id:'sore',k:'それ',r:'sore',pt:'isso (perto de você)',en:'that (near you)',ic:'👉',tip:'Perto de quem ouve.'},
    {id:'are',k:'あれ',r:'are',pt:'aquilo (longe)',en:'that (over there)',ic:'🔭',tip:'Longe dos dois.'},
    {id:'ikura',k:'いくら',r:'ikura',pt:'quanto custa',en:'how much',ic:'💴',tip:'Pergunta de preço.'},
    {id:'waribiki',h:R('割引','わりびき'),k:'わりびき',r:'waribiki',pt:'desconto (em placa)',en:'discount',ic:'🏷️',tip:'にわりびき = 20% OFF em cartazes de liquidação (não se pede desconto no caixa).'},
    {id:'takkusufurii',k:'タックスフリー',r:'takkusu furī',pt:'Tax-Free (isenção)',en:'tax-free',ic:'🛂',tip:'Turistas podem pedir Tax-Free (ou めんぜい) apresentando o passaporte!'},
    {id:'kaado',k:'カード',r:'kādo',pt:'cartão',en:'card',ic:'💳',tip:'Crédito ou débito.'},
    {id:'genkin',h:R('現金','げんきん'),k:'げんきん',r:'genkin',pt:'dinheiro vivo',en:'cash',ic:'💵',tip:'Lojas pequenas podem pedir げんきん.'}
  ],
  moldes:[
    {titulo:'"Tem ___?"', tpl:'<i>coisa</i> は ありますか', tplRo:'[coisa] wa arimasu ka', parts:[0,'は|wa','ありますか|arimasu ka'],
     slots:[[['おみやげ|omiyage','Tem lembrancinhas?','Do you have souvenirs?','お'+R('土産','みやげ')],['わりびき|waribiki','Tem desconto?','Is there a discount?',R('割引','わりびき')],['タックスフリー|takkusu furī','Tem tax-free?','Is it tax-free?']]],
     gram:'<b>ありますか</b> = "tem?".', use:'Perguntar por produtos e descontos.'},
    {titulo:'"Quanto custa ___?"', tpl:'<i>これ / それ / あれ</i> は いくら ですか', tplRo:'[kore/sore/are] wa ikura desu ka', parts:[0,'は|wa','いくら|ikura','ですか|desu ka'],
     slots:[[['これ|kore','Quanto custa isto?','How much is this?'],['それ|sore','Quanto custa isso?','How much is that?'],['あれ|are','Quanto custa aquilo?','How much is that over there?']]],
     gram:'<b>これ</b> (aqui), <b>それ</b> (aí), <b>あれ</b> (lá longe).', use:'Perguntar preços.'},
    {titulo:'"Vou levar ___."', tpl:'<i>これ / それ / あれ</i> に します', tplRo:'[kore/sore/are] ni shimasu', parts:[0,'に|ni','します|shimasu'],
     slots:[[['これ|kore','Vou levar este.',"I'll take this one."],['それ|sore','Vou levar esse.',"I'll take that one."],['あれ|are','Vou levar aquele.',"I'll take the one over there."]]],
     gram:'<b>に します</b> = escolho este.', use:'Decidir a compra.'},
    {titulo:'"Com ___, por favor."', tpl:'<i>pagamento</i> で おねがいします', tplRo:'[pagamento] de onegaishimasu', parts:[0,'で|de','おねがいします|onegaishimasu'],
     slots:[[['カード|kādo','Com cartão, por favor.','By card, please.'],['げんきん|genkin','Em dinheiro, por favor.','In cash, please.',R('現金','げんきん')]]],
     gram:'<b>で</b> indica o meio de pagamento.', use:'Pagar no caixa.'}
  ],
  cenas:[
    {quem:'Vendedora', q:'いらっしゃいませ！'+R('何','なに')+'か お'+R('探','さが')+'しですか？', say:'いらっしゃいませ！なにか おさがしですか？', ro:'Irasshaimase! Nani ka o-sagashi desu ka?', pt:'Boas-vindas! Procura alguma coisa?',
     ans:['おみやげ|omiyage','は|wa','ありますか|arimasu ka'], extra:['いくら|ikura','で|de','これ|kore'], tarefa:1, ansPt:'Tem lembrancinhas?', molde:0,
     erroNpc:'Pergunte pelas lembrancinhas da loja: おみやげ は ありますか.', distr:['Boas-vindas! Vai pagar com cartão?','Boas-vindas! Quer uma sacola?']},
    {quem:'Vendedora', q:'こちらは いかがですか？', say:'こちらは いかがですか？', ro:'Kochira wa ikaga desu ka?', pt:'Que tal estes aqui?',
     ans:['これ|kore','は|wa','いくら|ikura','ですか|desu ka'], extra:['に|ni','します|shimasu','あれ|are'], tarefa:1, ansPt:'Quanto custa isto?', molde:1,
     erroNpc:'Segurando a caixinha na mão, pergunte o valor: これ は いくら ですか.', distr:['Este é o mais barato.','Onde você mora?']},
    {quem:'Vendedora', q:R('千五百円','せんごひゃくえん')+'です。', say:'せんごひゃくえんです。', ro:'Sen-gohyaku-en desu.', pt:'São 1.500 ienes.',
     ans:['タックスフリー|takkusu furī','は|wa','ありますか|arimasu ka'], extra:['げんきん|genkin','で|de','それ|sore'], alts:[{ans:['わりびき|waribiki','は|wa','ありますか|arimasu ka'],ansPt:'Tem desconto?'}], tarefa:1, ansPt:'Tem Tax-Free?', molde:0,
     erroNpc:'Como visitante com passaporte, pergunte pelo Tax-Free: タックスフリー は ありますか.', distr:['São 5.000 ienes.','São 150 ienes.']},
    {quem:'Vendedora', q:'はい、タックスフリーが あります！どれに なさいますか？', say:'はい、タックスフリーが あります！どれに なさいますか？', ro:'Hai, takkusu furī ga arimasu! Dore ni nasaimasu ka?', pt:'Sim, temos Tax-Free! Qual vai levar?',
     ans:['あれ|are','に|ni','します|shimasu'], extra:['は|wa','いくら|ikura','おみやげ|omiyage'], ansPt:'Vou levar aquele (lá na prateleira).', molde:2, dica:'Aponte para o item lá no fundo (あれ).',
     erroNpc:'Aponte para a prateleira lá atrás: あれ に します.', distr:['Hoje a loja fecha cedo!','Hoje não aceitamos cartão.']},
    {quem:'Vendedora', q:'お'+R('支払','しはら')+'いは どう なさいますか？', say:'おしはらいは どう なさいますか？', ro:'O-shiharai wa dō nasaimasu ka?', pt:'Como vai pagar?',
     ans:['カード|kādo','で|de','おねがいします|onegaishimasu'], extra:['に|ni','を|o','げんきん|genkin'], alts:[{ans:['げんきん|genkin','で|de','おねがいします|onegaishimasu'],ansPt:'Em dinheiro, por favor.'}], ansPt:'Com cartão, por favor.', molde:3,
     erroNpc:'Avise que vai pagar no cartão: カード で おねがいします.', distr:['Quer embrulhar para presente?','Quantos vai levar?']}
  ],
  cadernoPrompt:{
    molde:'＿＿ は いくら ですか。',
    dica:'Anote uma frase de compras para usar nas lojas do Japão.'
  }
};
})();