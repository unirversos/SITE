(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).roupas={
  slug:'roupas', num:'11', titulo:'Roupas', emoji:'👗', jp:R('服','ふく'), h1:'Provando roupa',
  fio:{
    anterior:'Logo ao lado da loja de lembrancinhas, você entrou numa boutique de Tóquio.',
    gancho:'Pedir para provar a peça, trocar por um tamanho maior e escolher a cor preta.',
    proximo:'Sacolas cheias! Voltando para o hotel no fim do dia, você passa por um posto policial (こうばん) →'
  },
  fim:'Peça provada, tamanho ajustado e cor escolhida sem aperto!',
  intro:{
    titulo:'👚 Provador em Tóquio',
    txt:['No Japão, os tamanhos costumam ser menores do que no Brasil (o M de lá equivale ao nosso P). Dica cultural: tire os sapatos antes de entrar no <b>試着室</b> (provador)!'],
    metasTit:'Missão deste mapa:',
    metas:['pedir permissão para provar','dizer que ficou um pouco pequeno','pedir um tamanho maior','perguntar se tem na cor preta']
  },
  npc:{nome:'Vendedora', sel:{hair:'pony',hairColor:'kuro',face:'egao',clothes:'wanpiisu',clothColor:'aka',acc:['megane'],traits:[],skin:1}},
  cen:{img:'Ibagens/roupas.webp', wall:'#f6f0fa', floor:'#e6dcea',
    back:`<path d="M24 26 H250" stroke="#8a7a8a" stroke-width="4" stroke-linecap="round"/>${[0,1,2,3,4,5].map(k=>`<g transform="translate(${34+k*36} 26)"><path d="M14 0 v6" stroke="#8a7a8a" stroke-width="2"/><path d="M2 14 L14 6 L26 14 L22 18 L22 60 H6 V18 Z" fill="${['#f19bb5','#3a2b38','#fff','#7aa8d6','#f3c969','#8fb996'][k]}" stroke="#0002" stroke-width="1"/></g>`).join('')}`,
    board:`<ellipse cx="53" cy="34" rx="34" ry="32" fill="#c9b6d6"/><ellipse cx="53" cy="34" rx="28" ry="26" fill="#e9f3fa"/><path d="M38 20 l10 -6 M40 30 l18 -12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    counter:{label:'レジ', color:'#d6c8dc', top:'#efe7f2'},
    prop:'<g transform="translate(6 14)"><rect width="36" height="16" rx="3" fill="#f19bb5"/><path d="M6 0 l12 8 l12 -8" fill="none" stroke="#d9506f" stroke-width="2"/></g>',
    hotspots:[
      {x:28, y:60, wordId:'shichaku', say:'これを しちゃく しても いいですか', ro:'kore o shichaku shite mo ii desu ka', tr:'Posso provar isto?', pt:'Camiseta dobrada no balcão'},
      {x:50, y:46, wordId:'kuro', say:'くろは ありますか', ro:'kuro wa arimasu ka', tr:'Tem em preto?', pt:'Arara de roupas coloridas'},
      {x:84, y:50, wordId:'saizu', say:'ぴったりです', ro:'pittari desu', tr:'Ficou perfeito! (o tamanho)', pt:'Espelho do provador'}
    ]
  },
  words:[
    {id:'saizu',k:'サイズ',r:'saizu',pt:'tamanho',en:'size',ic:'📏',tip:'S, M, L (エス、エム、エル).'},
    {id:'shichaku',h:R('試着','しちゃく'),k:'しちゃく',r:'shichaku',pt:'provar (roupa)',en:'try on',ic:'👚',tip:'Usado apenas para roupas/calçados.'},
    {id:'shichakushitsu',h:R('試着室','しちゃくしつ'),k:'しちゃくしつ',r:'shichakushitsu',pt:'provador',en:'fitting room',ic:'🪞',tip:'Tire os sapatos antes de pisar no carpete interno.'},
    {id:'ookii',h:R('大','おお')+'きい',k:'おおきい',r:'ōkii',pt:'grande',en:'big',ic:'🐘',tip:'Vogal longa: oo-kii.'},
    {id:'chiisai',h:R('小','ちい')+'さい',k:'ちいさい',r:'chiisai',pt:'pequeno',en:'small',ic:'🐭',tip:'Vogal longa: chii-sai.'},
    {id:'iro',h:R('色','いろ'),k:'いろ',r:'iro',pt:'cor',en:'color',ic:'🎨',tip:'くろ (preto), しろ (branco), あか (vermelho).'},
    {id:'kuro',h:R('黒','くろ'),k:'くろ',r:'kuro',pt:'preto',en:'black',ic:'⚫',tip:'Cor curinga.'},
    {id:'pittari',k:'ぴったり',r:'pittari',pt:'perfeito, sob medida',en:'perfect fit',ic:'👌',tip:'Serve para roupa e horário exato.'}
  ],
  moldes:[
    {titulo:'"Posso provar ___?"', tpl:'<i>peça</i> を しちゃく しても いいですか', tplRo:'[peça] o shichaku shite mo ii desu ka', parts:[0,'を|o',{k:'しちゃく',r:'shichaku',h:R('試着','しちゃく')},'しても|shite mo','いいですか|ii desu ka'], pt:'Posso provar {0}?', en:'Can I try on {0}?',
     slots:[[['これ|kore','isto','this'],['この シャツ|kono shatsu','esta camisa','this shirt'],['この スカート|kono sukāto','esta saia','this skirt']]],
     gram:'<b>〜ても いいですか</b> usa a forma <b>-て</b> (que você já viu em おしえて ください) para pedir permissão com educação.', use:'Pedir para experimentar.'},
    {titulo:'"Está ___."', tpl:'<i>como ficou</i> です', tplRo:'[como ficou] desu', parts:[0,'です|desu'],
     slots:[[['ちょっと ちいさい|chotto chiisai','Está um pouco pequeno.',"It's a little small.",'ちょっと '+R('小','ちい')+'さい'],['ちょっと おおきい|chotto ōkii','Está um pouco grande.',"It's a little big.",'ちょっと '+R('大','おお')+'きい'],['ぴったり|pittari','Ficou perfeito!','It fits perfectly!'],['わたしの サイズ じゃない|watashi no saizu janai','Não é o meu tamanho.',"It's not my size."]]],
     gram:'<b>ちょっと</b> suaviza qualquer observação · e a chave <b>じゃないです</b> ajuda a avisar quando não é seu tamanho.', use:'Avaliar o caimento.'},
    {titulo:'"Tem tamanho ___?"', tpl:'もっと <i>maior / menor</i> サイズ は ありますか', tplRo:'motto [ōkii/chiisai] saizu wa arimasu ka', parts:['もっと|motto',0,'サイズ|saizu','は|wa','ありますか|arimasu ka'],
     slots:[[['おおきい|ōkii','Tem um tamanho maior?','Do you have a bigger size?',R('大','おお')+'きい'],['ちいさい|chiisai','Tem um tamanho menor?','Do you have a smaller size?',R('小','ちい')+'さい']]],
     gram:'<b>もっと</b> = mais.', use:'Trocar de tamanho.'},
    {titulo:'"Tem em ___?"', tpl:'<i>cor</i> は ありますか', tplRo:'[cor] wa arimasu ka', parts:[0,'は|wa','ありますか|arimasu ka'],
     slots:[[['くろ|kuro','Tem em preto?','Do you have it in black?',R('黒','くろ')],['しろ|shiro','Tem em branco?','Do you have it in white?',R('白','しろ')],['あか|aka','Tem em vermelho?','Do you have it in red?',R('赤','あか')]]],
     gram:'Troque a peça pela cor desejada.', use:'Escolher a cor.'}
  ],
  cenas:[
    {quem:'Vendedora', q:'いらっしゃいませ。どうぞ ご'+R('覧','らん')+'ください。', say:'いらっしゃいませ。どうぞ ごらんください。', ro:'Irasshaimase. Dōzo go-ran kudasai.', pt:'Boas-vindas. Fique à vontade para olhar.',
     ans:['これ|kore','を|o','しちゃく|shichaku','しても|shite mo','いいですか|ii desu ka'], extra:['は|wa','ありますか|arimasu ka'], tarefa:1, ansPt:'Posso provar isto?', molde:0,
     erroNpc:'Peça para experimentar a peça: これ を しちゃく しても いいですか.', distr:['Boas-vindas. O provador está ocupado.','Boas-vindas. Hoje fechamos cedo.']},
    {quem:'Vendedora', q:'サイズは いかがですか？', say:'サイズは いかがですか？', ro:'Saizu wa ikaga desu ka?', pt:'Como ficou o tamanho?',
     ans:['ちょっと ちいさい|chotto chiisai','です|desu'], extra:['ぴったり|pittari','もっと|motto','は|wa'], ansPt:'Está um pouco pequeno.', molde:1,
     erroNpc:'Ficou apertado! Avise com jeitinho: ちょっと ちいさい です.', distr:['Qual é o seu tamanho?','Quer outra cor?']},
    {quem:'Vendedora', q:'そうですか…。', say:'そうですか。', ro:'Sō desu ka…', pt:'Ah, é mesmo?…',
     ans:['もっと|motto','おおきい|ōkii','サイズ|saizu','は|wa','ありますか|arimasu ka'], extra:['ちいさい|chiisai','を|o'], tarefa:1, ansPt:'Tem um tamanho maior?', molde:2,
     erroNpc:'Peça o número acima: もっと おおきい サイズ は ありますか.', distr:['Que pena, acabou.','Pode pagar no caixa.']},
    {quem:'Vendedora', q:'はい、こちらです。いかがですか？', say:'はい、こちらです。いかがですか？', ro:'Hai, kochira desu. Ikaga desu ka?', pt:'Sim, aqui está. Que tal?',
     ans:['ぴったり|pittari','です|desu'], extra:['ちょっと おおきい|chotto ōkii','ありますか|arimasu ka'], ansPt:'Ficou perfeito!', molde:1,
     erroNpc:'Agora vestiu bem! Diga: ぴったり です.', distr:['Não temos esse tamanho.','O provador é ali.']},
    {quem:'Vendedora', q:R('色','いろ')+'は この '+R('白','しろ')+'で よろしいですか？', say:'いろは この しろで よろしいですか？', ro:'Iro wa kono shiro de yoroshii desu ka?', pt:'A cor, pode ser este branco?',
     ans:['くろ|kuro','は|wa','ありますか|arimasu ka'], extra:['あか|aka','です|desu','を|o'], alts:[{ans:['あか|aka','は|wa','ありますか|arimasu ka'],ansPt:'Tem em vermelho?'}], ansPt:'Tem em preto?', molde:3,
     erroNpc:'Pergunte se há na cor preta: くろ は ありますか.', distr:['O tamanho está bom?','Vai levar duas?']}
  ],
  cadernoPrompt:{
    molde:'これを しちゃく しても いいですか。',
    dica:'Anote como pedir para provar uma roupa ou trocar de tamanho.'
  }
};
})();