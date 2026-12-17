(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).restaurante={
  slug:'restaurante', num:'06', titulo:'Restaurante', emoji:'🍽️', jp:R('食堂','しょくどう'), h1:'Uma tigela de lámen',
  fio:{
    anterior:'Dia 2 em Tóquio! Hora de almoçar em um restaurante típico de bairro.',
    gancho:'Pedir mesa para 2, escolher o prato (ou checar caldo de peixe/restrições) e fechar a conta.',
    proximo:'Almoço delicioso! Agora você segue para um café de intercâmbio cultural ali perto →'
  },
  fim:'Você pediu mesa, escolheu seu prato com segurança e pagou a conta!',
  extra:{btn:'🥗 Restrições',titulo:'🥗 Restrições alimentares',
    intro:'Dieta vegetariana, vegana, alergia ou não come peixe? Toque na frase para ouvir e mostre a tela no restaurante.',
    frases:[
      {k:'わたしは ベジタリアンです。',r:'watashi wa bejitarian desu.',pt:'Sou vegetariano(a).'},
      {k:'わたしは ヴィーガンです。',r:'watashi wa vīgan desu.',pt:'Sou vegano(a).',nota:'Também se escreve ビーガン.'},
      {k:'にくと さかなは たべません。',r:'niku to sakana wa tabemasen.',pt:'Não como carne nem peixe.'},
      {k:'だしに さかなは はいっていますか？',r:'dashi ni sakana wa haitte imasu ka?',pt:'O caldo (だし) tem peixe?',nota:'⚠️ Atenção ao ほんだし: muito caldo japonês leva peixe (かつおぶし).'},
      {k:'＿＿アレルギーです。',r:'__ arerugī desu.',pt:'Tenho alergia a ＿＿. Ex.: たまご (ovo), こむぎ (trigo), えび (camarão).'},
      {k:'＿＿ぬきで おねがいします。',r:'__ nuki de onegaishimasu.',pt:'Sem ＿＿, por favor. Ex.: にくぬきで (sem carne).'},
      {k:'とうにゅうに かえられますか？',r:'tōnyū ni kaeraremasu ka?',pt:'Dá para trocar por leite de soja?'}
    ],cena:true},
  cenasVeg:[
    {quem:'Garçom',q:'ご'+R('注文','ちゅうもん')+'は お'+R('決','き')+'まりですか？',say:'ごちゅうもんは おきまりですか？',ro:'Go-chūmon wa o-kimari desu ka?',pt:'Já decidiu o pedido?',
     ans:['わたし|watashi','は|wa','ベジタリアン|bejitarian','です|desu'],extra:['さかな|sakana','を|o','たべません|tabemasen'],ansPt:'Sou vegetariano(a).',tarefa:1,molde:null,
     erroNpc:'Avise primeiro sua restrição: わたし は ベジタリアン です.',distr:['Quantas pessoas são?','A conta, por favor?']},
    {quem:'Garçom',q:'はい。'+R('食','た')+'べられない ものは ありますか？',say:'はい。たべられない ものは ありますか？',ro:'Hai. Taberarenai mono wa arimasu ka?',pt:'Certo. Tem algo que você não pode comer?',
     ans:['にく|niku','と|to','さかな|sakana','は|wa','たべません|tabemasen'],extra:['です|desu','が|ga','ください|kudasai'],ansPt:'Não como carne nem peixe.',tarefa:1,molde:null,
     erroNpc:'Explique usando a chave ません: にく と さかな は たべません.',distr:['Certo. Quer água gelada?','Certo. Vai pagar no cartão?']},
    {quem:'Garçom',q:R('野菜','やさい')+'の ラーメンは いかがですか？',say:'やさいの ラーメンは いかがですか？',ro:'Yasai no rāmen wa ikaga desu ka?',pt:'Que tal o lámen de legumes?',
     ans:[['ほんだし|hondashi','だし|dashi'],'は|wa','はいっていますか|haitte imasu ka'],extra:['さかな|sakana','に|ni','を|o'],ansPt:'Tem ほんだし (caldo de peixe)?',tarefa:'Pergunte se o caldo leva ほんだし (peixe).',molde:null,
     erroNpc:'Cheque o caldo antes de pedir: ほんだし は はいっていますか.',distr:['O lámen de legumes acabou.','Que tal um chá verde?']},
    {quem:'Garçom',q:'すみません、だしは かつおぶしです。',say:'すみません、だしは かつおぶしです。',ro:'Sumimasen, dashi wa katsuobushi desu.',pt:'Desculpe, o caldo é de katsuobushi (peixe).',
     ans:['じゃ|ja','サラダ|sarada','に|ni','します|shimasu'],extra:['だし|dashi','を|o','です|desu'],ansPt:'Então vou de salada.',tarefa:1,molde:null,
     erroNpc:'Troque para a salada: じゃ サラダ に します.',distr:['Sim, o caldo é só de legumes.','Desculpe, a cozinha fechou.']},
    {quem:'Garçom',q:'お'+R('飲','の')+'み'+R('物','もの')+'は いかがですか？',say:'おのみものは いかがですか？',ro:'O-nomimono wa ikaga desu ka?',pt:'E para beber?',
     ans:['とうにゅうラテ|tōnyū rate','を|o','おねがいします|onegaishimasu'],extra:['ぎゅうにゅう|gyūnyū','は|wa','です|desu'],ansPt:'Um latte com leite de soja, por favor.',tarefa:1,molde:null,
     erroNpc:'Peça com leite de soja: とうにゅうラテ を おねがいします.',distr:['E de sobremesa?','Vai levar para viagem?']}
  ],
  intro:{
    titulo:'🍜 Restaurante de lámen',
    txt:['Você veio almoçar com um colega de viagem em um restaurante típico. Ao abrir a porta, a equipe grita <b>いらっしゃいませ！</b> ("boas-vindas!"). Você também pode alternar para o modo <b>🥗 Restrições</b> no topo.'],
    metasTit:'Missão deste mapa:',
    metas:['dizer que são 2 pessoas','escolher o prato apontando','pedir água e a conta','agradecer antes de comer (いただきます)']
  },
  npc:{nome:'Atendente', sel:{hair:'mijikai',hairColor:'chairo',face:'egao',clothes:'tshirt',clothColor:'shiro',acc:[],traits:['hige'],skin:5},
    extra:'<rect x="56" y="86" width="128" height="11" rx="5" fill="#d2463f"/><path d="M84 236 H156 V300 H84 Z" fill="#3e4f7a"/><path d="M92 236 L104 214 M148 236 L136 214" stroke="#3e4f7a" stroke-width="5"/>'},
  cen:{img:'Ibagens/restaurante.webp', wall:'#fbeee0', floor:'#e8d3bd',
    back:`<path d="M20 14 H250" stroke="#8a5a3a" stroke-width="5"/>${[0,1,2,3].map(k=>`<path d="M${24+k*56} 16 h52 v62 q-26 8 -52 0 z" fill="#3e4f7a"/>`).join('')}<circle cx="135" cy="46" r="16" fill="#fff" opacity=".9"/><text x="135" y="52" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="14" font-weight="700" fill="#3e4f7a">めし</text>
      <g transform="translate(232 84)"><ellipse cx="0" cy="18" rx="14" ry="18" fill="#e5605a"/><path d="M-14 18 h28" stroke="#c94a4a" stroke-width="2"/><rect x="-5" y="-4" width="10" height="5" fill="#3a2b38"/></g>`,
    board:`<rect width="106" height="62" rx="6" fill="#c98b5e"/><rect x="5" y="5" width="96" height="52" rx="4" fill="#fff8ec"/><text x="53" y="19" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="10" font-weight="700" fill="#3a2b38">メニュー</text><g fill="#7c6a78" font-family="Zen Maru Gothic, sans-serif" font-size="8"><text x="12" y="33">ラーメン</text><text x="72" y="33">¥900</text><text x="12" y="45">ぎょうざ</text><text x="72" y="45">¥400</text></g>`,
    counter:{label:'カウンター', color:'#c98b5e', top:'#e7c49f'},
    prop:'<g transform="translate(6 12)"><path d="M0 12 h40 a20 16 0 0 1 -40 0z" fill="#d2463f"/><path d="M4 12 q16 -10 32 0" fill="#f3d39a"/><path d="M22 -6 L34 12 M26 -8 L38 10" stroke="#8a5a3a" stroke-width="2"/></g>',
    hotspots:[
      {x:26, y:42, wordId:'menyuu', say:'これに します', ro:'kore ni shimasu', tr:'Vou querer este.', pt:'Cardápio na parede'},
      {x:50, y:74, wordId:'itadakimasu', say:'いただきます', ro:'itadakimasu', tr:'Bom apetite! (dito por quem vai comer, antes de começar)', pt:'Tigela de lámen no balcão'},
      {x:94, y:15, wordId:'okaikei', say:'おかいけいを おねがいします', ro:'okaikei o onegaishimasu', tr:'A conta, por favor.', pt:'Lanterna vermelha da casa'}
    ]
  },
  words:[
    {id:'futari',h:R('二人','ふたり'),k:'ふたり',r:'futari',pt:'duas pessoas',en:'two people',ic:'👥',tip:'ひとり (1), ふたり (2), さんにん (3).'},
    {id:'menyuu',k:'メニュー',r:'menyū',pt:'cardápio',en:'menu',ic:'📖',tip:'Do inglês "menu".'},
    {id:'kore',k:'これ',r:'kore',pt:'isto, este',en:'this',ic:'👉',tip:'Aponte no cardápio e diga これ.'},
    {id:'mizu',h:R('水','みず'),k:'みず',r:'mizu',pt:'água',en:'water',ic:'💧',tip:'Água costuma ser cortesia nos restaurantes.'},
    {id:'okaikei',h:'お'+R('会計','かいけい'),k:'おかいけい',r:'okaikei',pt:'a conta',en:'the bill',ic:'🧾',tip:'Paga-se no caixa perto da saída.'},
    {id:'itadakimasu',k:'いただきます',r:'itadakimasu',pt:'(antes de comer)',en:'(before eating)',ic:'🙏',tip:'Depois de comer: ごちそうさまでした.'},
    {id:'hondashi',k:'ほんだし',r:'hondashi',pt:'caldo em pó de peixe',en:'fish-stock powder',ic:'🍲',tip:'Base de peixe presente até em caldos de legumes.'},
    {id:'tabemasen',h:R('食','た')+'べません',k:'たべません',r:'tabemasen',pt:'não como',en:"I don't eat",ic:'🙅',tip:'Chave ません na mesa! Ex.: さかなは たべません (não como peixe).'}
  ],
  moldes:[
    {titulo:'"Somos ___."', tpl:'<i>pessoas</i> です', tplRo:'[pessoas] desu', parts:[0,'です|desu'],
     slots:[[['ひとり|hitori','Uma pessoa.','One person.',R('一人','ひとり')],['ふたり|futari','Duas pessoas.','Two people.',R('二人','ふたり')],['さんにん|sannin','Três pessoas.','Three people.',R('三人','さんにん')]]],
     gram:'<b>ひとり</b> e <b>ふたり</b> são formas especiais para 1 e 2 pessoas.', use:'Responder quantos são na mesa.'},
    {titulo:'"Vou querer ___."', tpl:'<i>prato</i> に します', tplRo:'[prato] ni shimasu', parts:[0,'に|ni','します|shimasu'],
     slots:[[['これ|kore','Vou querer este.',"I'll have this."],['おすすめ|osusume','Vou querer a recomendação.',"I'll have the recommendation."],['ラーメン|rāmen','Vou querer lámen.',"I'll have ramen."]]],
     gram:'<b>に します</b> = "decido por…".', use:'Escolher o prato.'},
    {titulo:'"___, por favor."', tpl:'<i>coisa</i> を おねがいします', tplRo:'[coisa] o onegaishimasu', parts:[0,'を|o','おねがいします|onegaishimasu'],
     slots:[[['みず|mizu','Água, por favor.','Water, please.',R('水','みず')],['フォーク|fōku','Garfo, por favor.','A fork, please.'],['おかいけい|okaikei','A conta, por favor.','The bill, please.','お'+R('会計','かいけい')]]],
     gram:'<b>を おねがいします</b> pede itens e a conta.', use:'Pedir bebida ou conta.'},
    {titulo:'Antes e depois de comer', tpl:'<i>expressão</i>', tplRo:'[expressão]', parts:[0],
     slots:[[['いただきます|itadakimasu','(antes de comer)','(before eating)'],['ごちそうさまでした|gochisōsama deshita','(depois de comer)','(after eating)']]],
     gram:'Expressões culturais indispensáveis à mesa.', use:'Ao receber e terminar a refeição.'}
  ],
  cenas:[
    {quem:'Atendente', q:'いらっしゃいませ！'+R('何名様','なんめいさま')+'ですか？', say:'いらっしゃいませ！なんめいさまですか？', ro:'Irasshaimase! Nanmei-sama desu ka?', pt:'Bem-vindos! Quantas pessoas?',
     ans:['ふたり|futari','です|desu'], extra:['ひとつ|hitotsu','を|o','これ|kore'], ansPt:'Duas pessoas.', molde:0,
     erroNpc:'Ele mostra 2 dedos perguntando quantos são: ふたり です.', distr:['Bem-vindos! O que vão beber?','Bem-vindos! Têm reserva?']},
    {quem:'Atendente', q:'ご'+R('注文','ちゅうもん')+'は お'+R('決','き')+'まりですか？', say:'ごちゅうもんは おきまりですか？', ro:'Go-chūmon wa o-kimari desu ka?', pt:'Já decidiram o pedido?',
     ans:['これ|kore','に|ni','します|shimasu'], extra:['を|o','おねがいします|onegaishimasu','です|desu'], alts:[{ans:['これ|kore','を|o','おねがいします|onegaishimasu'],ansPt:'Este, por favor.'}], ansPt:'Vou querer este.', molde:1,
     erroNpc:'Aponte no cardápio e decida: これ に します.', distr:['A comida está boa?','Querem mais água?']},
    {quem:'Atendente', q:'お'+R('飲','の')+'み'+R('物','もの')+'は いかがですか？', say:'おのみものは いかがですか？', ro:'O-nomimono wa ikaga desu ka?', pt:'E para beber?',
     ans:['みず|mizu','を|o','おねがいします|onegaishimasu'], extra:['に|ni','フォーク|fōku','です|desu'], ansPt:'Água, por favor.', molde:2,
     erroNpc:'Peça água para acompanhar: みず を おねがいします.', distr:['E de sobremesa?','Quantas pessoas?']},
    {quem:'Atendente', q:'お'+R('待','ま')+'たせしました。ラーメンです。', say:'おまたせしました。ラーメンです。', ro:'O-matase shimashita. Rāmen desu.', pt:'Aqui está o lámen.',
     ans:['いただきます|itadakimasu'], extra:['ごちそうさまでした|gochisōsama deshita','おかいけい|okaikei'], tarefa:'Diga a palavra antes de começar a comer.', ansPt:'いただきます！', molde:3,
     erroNpc:'Antes de pegar os hashis, agradeça: いただきます.', distr:['O lámen acabou.','O lámen custa 900 ienes.']},
    {quem:'Atendente', q:'ほかに ご'+R('注文','ちゅうもん')+'は？', say:'ほかに ごちゅうもんは？', ro:'Hoka ni go-chūmon wa?', pt:'Mais algum pedido?',
     ans:['おかいけい|okaikei','を|o','おねがいします|onegaishimasu'], extra:['これ|kore','に|ni','みず|mizu'], tarefa:1, ansPt:'A conta, por favor.', molde:2,
     erroNpc:'Hora de pagar no caixa! Peça: おかいけい を おねがいします.', distr:['Mais alguma bebida?','Vai pagar com cartão?']}
  ],
  cadernoPrompt:{
    molde:'＿＿ に します。',
    dica:'Registre o prato japonês que você mais quer pedir em Tóquio.'
  }
};
})();