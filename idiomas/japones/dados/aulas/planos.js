(function(){
const R=(k,f)=>`<ruby>${k}<rt>${f}</rt></ruby>`;
(window.AULAS=window.AULAS||{}).planos={
  slug:'planos', num:'09', titulo:'Planos', emoji:'🎉', jp:R('約束','やくそく'), h1:'Vamos sair?',
  fio:{
    anterior:'Com o museu reservado para amanhã com a Fátima, você conhece a amiga dela, Hana, no grupo de intercâmbio.',
    gancho:'Convidar a Hana para um filme, recusar sábado com jeitinho (ちょっと…) e fechar um chá depois.',
    proximo:'Cinema e chá combinados! Antes de voltar para casa, a Hana indica uma loja ótima de lembrancinhas (おみやげ) →'
  },
  fim:'Convite feito, recusa gentil dominada e encontro marcado em japonês!',
  intro:{
    titulo:'🎬 Combinando um programa',
    txt:['Sua amiga <b>ハナ</b> (Hana) está livre. Você vai convidar para um filme usando <b>〜ませんか</b> e praticar o famoso <b>ちょっと…</b> para recusar sem dizer "não".'],
    metasTit:'Missão deste mapa:',
    metas:['convidar para ver um filme juntos','sugerir amanhã como dia','aceitar hoje à noite com animação','recusar sábado com jeitinho (ちょっと…)']
  },
  npc:{nome:'ハナ (amiga)', sel:{hair:'kurukuru',hairColor:'chairo',face:'egao',clothes:'parka',clothColor:'ao',acc:['hochouki'],traits:[],skin:5}},
  cen:{img:'Ibagens/planos.webp', wall:'#f7eee8', floor:'#e6d3c6',
    back:`<rect x="16" y="14" width="246" height="92" rx="12" fill="#f6c9a8" stroke="#dcbfa8" stroke-width="4"/><circle cx="200" cy="80" r="22" fill="#f3a46b"/><rect x="16" y="78" width="246" height="28" fill="#d9a07f" opacity=".6"/><g fill="#8a6a7a"><rect x="40" y="62" width="20" height="44"/><rect x="66" y="50" width="16" height="56"/><rect x="100" y="70" width="24" height="36"/></g><path d="M139 14 V106" stroke="#dcbfa8" stroke-width="4"/>`,
    board:`<rect x="16" width="74" height="66" rx="4" fill="#3a2b38"/><rect x="21" y="5" width="64" height="40" rx="2" fill="#b7a6dc"/><circle cx="53" cy="25" r="10" fill="#f3c969"/><text x="53" y="59" text-anchor="middle" font-family="Zen Maru Gothic, sans-serif" font-size="10" font-weight="700" fill="#fff">えいが</text>`,
    counter:{label:'', color:'#c98b5e', top:'#e7c49f'},
    prop:'<g transform="translate(4 14)"><path d="M0 4 h16 v10 a8 8 0 0 1 -16 0z" fill="#e8efe8"/><path d="M30 4 h16 v10 a8 8 0 0 1 -16 0z" fill="#e8efe8"/><path d="M6 -2 q2 -4 0 -8 M38 -2 q2 -4 0 -8" stroke="#ccc" stroke-width="1.5" fill="none"/></g>',
    hotspots:[
      {x:67, y:29, wordId:'eiga', say:'いっしょに えいがを みませんか', ro:'issho ni eiga o mimasen ka', tr:'Vamos ver um filme juntos?', pt:'Cartaz de cinema na parede'},
      {x:41, y:78, wordId:'ocha', say:'おちゃを のみましょう', ro:'ocha o nomimashō', tr:'Vamos tomar um chá!', pt:'Xícaras de chá verde na mesa'}
    ]
  },
  words:[
    {id:'issho',h:R('一緒','いっしょ')+'に',k:'いっしょに',r:'issho ni',pt:'juntos',en:'together',ic:'🤝',tip:'Pausa no っ: i-ssho ni.'},
    {id:'konban',h:R('今晩','こんばん'),k:'こんばん',r:'konban',pt:'hoje à noite',en:'tonight',ic:'🌙',tip:'Mesma raiz de こんばんは.'},
    {id:'ashita',h:R('明日','あした'),k:'あした',r:'ashita',pt:'amanhã',en:'tomorrow',ic:'📅',tip:'どようび = sábado · にちようび = domingo.'},
    {id:'eiga',h:R('映画','えいが'),k:'えいが',r:'eiga',pt:'filme',en:'movie',ic:'🎬',tip:'えいがを みます = assistir a um filme.'},
    {id:'ocha',h:'お'+R('茶','ちゃ'),k:'おちゃ',r:'ocha',pt:'chá',en:'tea',ic:'🍵',tip:'Também significa "tomar um café/chá para conversar".'},
    {id:'iidesune',k:'いいですね',r:'ii desu ne',pt:'boa ideia!',en:'sounds good!',ic:'😊',tip:'Jeito animado de aceitar convite.'},
    {id:'chotto',k:'ちょっと…',r:'chotto…',pt:'é que… (recusa gentil)',en:'well… (polite no)',ic:'😅',tip:'Deixar ちょっと… no ar já comunica recusa sem atrito.'},
    {id:'doyoubi',h:R('土曜日','どようび'),k:'どようび',r:'doyōbi',pt:'sábado',en:'Saturday',ic:'🗓️',tip:'ど = sábado.'}
  ],
  moldes:[
    {titulo:'"Vamos ___ juntos?"', tpl:'いっしょに <i>atividade</i> ませんか', tplRo:'issho ni [atividade]-masen ka', parts:[{k:'いっしょに',r:'issho ni',h:R('一緒','いっしょ')+'に'},0],
     slots:[[['えいがを みませんか|eiga o mimasen ka','Vamos ver um filme juntos?','Shall we watch a movie together?',R('映画','えいが')+'を '+R('見','み')+'ませんか'],['ごはんを たべませんか|gohan o tabemasen ka','Vamos comer juntos?','Shall we eat together?','ご'+R('飯','はん')+'を '+R('食','た')+'べませんか'],['おちゃを のみませんか|ocha o nomimasen ka','Vamos tomar um chá juntos?','Shall we have tea together?','お'+R('茶','ちゃ')+'を '+R('飲','の')+'みませんか']]],
     gram:'<b>〜ませんか</b> usa a chave <b>ません</b> + <b>か</b> para fazer o convite mais gentil do japonês ("não vamos…?").', use:'Convidar alguém.'},
    {titulo:'"Que tal ___?"', tpl:'<i>quando</i> は どうですか', tplRo:'[quando] wa dō desu ka', parts:[0,'は|wa','どうですか|dō desu ka'],
     slots:[[['あした|ashita','Que tal amanhã?','How about tomorrow?',R('明日','あした')],['こんばん|konban','Que tal hoje à noite?','How about tonight?',R('今晩','こんばん')],['どようび|doyōbi','Que tal sábado?','How about Saturday?',R('土曜日','どようび')]]],
     gram:'<b>どうですか</b> = "que tal?".', use:'Sugerir data ou horário.'},
    {titulo:'"Boa ideia! Vamos ___!"', tpl:'いいですね！ <i>verbo</i>ましょう', tplRo:'ii desu ne! [verbo]-mashō', parts:['いいですね|ii desu ne',0],
     slots:[[['みましょう|mimashō','Boa ideia! Vamos ver!',"Sounds good! Let's watch!",R('見','み')+'ましょう'],['たべましょう|tabemashō','Boa ideia! Vamos comer!',"Sounds good! Let's eat!",R('食','た')+'べましょう'],['のみましょう|nomimashō','Boa ideia! Vamos tomar!',"Sounds good! Let's drink!",R('飲','の')+'みましょう']]],
     gram:'<b>〜ましょう</b> = "vamos!".', use:'Aceitar convite com entusiasmo.'},
    {titulo:'"___ não dá muito…"', tpl:'<i>quando</i> は ちょっと…', tplRo:'[quando] wa chotto…', parts:[0,'は|wa','ちょっと…|chotto…'],
     slots:[[['どようび|doyōbi','Sábado não dá muito…',"Saturday is a bit…",R('土曜日','どようび')],['あした|ashita','Amanhã não dá muito…',"Tomorrow is a bit…",R('明日','あした')],['こんばん|konban','Hoje à noite não dá muito…',"Tonight is a bit…",R('今晩','こんばん')]]],
     gram:'<b>ちょっと…</b> recusa com delicadeza.', use:'Recusar sem dizer "não" direto.'}
  ],
  cenas:[
    {quem:'ハナ (amiga)', q:'ひまですね〜。', say:'ひまですねー。', ro:'Hima desu ne~.', pt:'Que tédio, né…',
     ans:['いっしょに|issho ni','えいがを みませんか|eiga o mimasen ka'], extra:['ごはんを たべませんか|gohan o tabemasen ka','どうですか|dō desu ka'], tarefa:1, ansPt:'Vamos ver um filme juntos?', molde:0,
     erroNpc:'Hana suspira entediada! Convide para o cinema: いっしょに えいがを みませんか.', distr:['Que calor, né…','Que fome, né…']},
    {quem:'ハナ (amiga)', q:'いいですね！いつが いいですか？', say:'いいですね！いつが いいですか？', ro:'Ii desu ne! Itsu ga ii desu ka?', pt:'Boa! Quando é melhor?',
     ans:['あした|ashita','は|wa','どうですか|dō desu ka'], extra:['ちょっと…|chotto…','みましょう|mimashō'], ansPt:'Que tal amanhã?', molde:1,
     erroNpc:'Sugira amanhã usando どうですか: あした は どうですか.', distr:['Boa! Onde vamos?','Boa! Que filme?']},
    {quem:'ハナ (amiga)', q:R('明日','あした')+'は ちょっと…。'+R('今晩','こんばん')+'は どうですか？', say:'あしたは ちょっと…。こんばんは どうですか？', ro:'Ashita wa chotto…. Konban wa dō desu ka?', pt:'Amanhã não dá muito… Que tal hoje à noite?',
     ans:['いいですね|ii desu ne','みましょう|mimashō'], extra:['のみましょう|nomimashō','ちょっと…|chotto…'], ansPt:'Boa ideia! Vamos ver!', molde:2,
     erroNpc:'Aceite hoje à noite com animação: いいですね みましょう.', distr:['Amanhã está ótimo! Que horas?','Hoje à noite não dá. E amanhã?']},
    {quem:'ハナ (amiga)', q:R('土曜日','どようび')+'も '+R('会','あ')+'いませんか？', say:'どようびも あいませんか？', ro:'Doyōbi mo aimasen ka?', pt:'Vamos nos ver no sábado também?',
     ans:['どようび|doyōbi','は|wa','ちょっと…|chotto…'], extra:['いいですね|ii desu ne','どうですか|dō desu ka'], ansPt:'Sábado não dá muito…', molde:3,
     erroNpc:'Você já tem compromisso no sábado! Recuse com jeitinho: どようび は ちょっと….', distr:['Vamos ao cinema no domingo?','Você trabalha no sábado?']},
    {quem:'ハナ (amiga)', q:R('残念','ざんねん')+'！じゃあ、'+R('映画','えいが')+'の あと、お'+R('茶','ちゃ')+'を '+R('飲','の')+'みませんか？', say:'ざんねん！じゃあ、えいがの あと、おちゃを のみませんか？', ro:'Zannen! Jā, eiga no ato, o-cha o nomimasen ka?', pt:'Que pena! Então, depois do filme, vamos tomar um chá?',
     ans:['いいですね|ii desu ne','のみましょう|nomimashō'], extra:['たべましょう|tabemashō','ちょっと…|chotto…'], ansPt:'Boa ideia! Vamos tomar!', molde:2,
     erroNpc:'Tope o chá depois do cinema: いいですね のみましょう.', distr:['Que pena! Então vamos comer antes do filme?','Que pena! Então até a próxima.']}
  ],
  cadernoPrompt:{
    molde:'いっしょに ＿＿ ませんか。',
    dica:'Escreva um convite em japonês para fazer algo com um amigo.'
  }
};
})();