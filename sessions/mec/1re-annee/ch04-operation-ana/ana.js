(function () {
  'use strict';
  const book = [
    ['unite','Bienvenue chez Lumen','Quelles missions Ana découvre-t-elle au comptoir retrait ?','Présente le service et ce qu’Ana y apportera grâce à son expérience en vente.'],
    ['contacts','Équipe et interlocuteurs','À qui demander un appui sur un retrait ?','Distingue le tuteur pour un geste, le manageur pour une affectation et les RH pour les démarches.'],
    ['planning','Planning et règles pratiques','Quand et où retrouver un accompagnement ?','Utilise les jours du tuteur et indique comment Ana fera confirmer le relais.'],
    ['retrait','Procédure et logiciel','Que vérifier avant de remettre une commande ?','Propose un repère de contrôle et indique comment retrouver la procédure avec un accès individuel.'],
    ['alerte','Sécurité et alertes','Que faire devant une anomalie ?','Indique à quel moment suspendre l’opération, qui prévenir et comment obtenir le contact confirmé.'],
    ['suivi','Parcours et suivi','Comment Ana saura-t-elle qu’une tâche est validée ?','Décris l’observation du geste, le retour du tuteur et la décision du manageur.']
  ];
  const ask = [
    ['acquis','Acquis et preuves','Fais raconter une situation réussie.','Sur quel retrait as-tu pu agir seule et quels contrôles as-tu réalisés ?'],
    ['appui','Difficultés et appuis','Invite Ana à préciser où elle a eu besoin d’aide.','À quel moment as-tu hésité devant l’article manquant et comment as-tu alerté ?'],
    ['suite','Prochain entraînement','Fais participer Ana à la suite du parcours.','Quel geste aimerais-tu reprendre avec le tuteur et comment verrons-nous que tu le maîtrises ?']
  ];
  const bookExamples=[
    'Bienvenue au comptoir retrait de Lumen. Tu y retrouves la relation client que tu connais déjà. Le tuteur te montrera comment contrôler et enregistrer une remise.',
    'Pour apprendre le geste, adresse-toi au tuteur. Le manageur confirme tes affectations et l’interlocuteur disponible en son absence. Les RH suivent ton dossier administratif.',
    'Tu commences mardi. Regarde ton planning avec le manageur. Le tuteur est présent mardi, jeudi et samedi. Avant le pic du samedi après-midi, fais confirmer le relais.',
    'Utilise ton accès individuel. Retrouve avec le tuteur la procédure en vigueur. Vérifie la référence, la quantité et la saisie avant la remise au client.',
    'En cas d’article manquant ou d’écart, suspends la validation et sollicite la personne ressource confirmée. Demande au manageur où consulter le contact et les consignes applicables.',
    'Après une remise observée, demande au tuteur quel geste tu as réussi seule et lequel reprendre. Le manageur précisera les tâches autorisées et le prochain point de suivi.'
  ];
  function compareWritten(prefix,rows,c){
    return '<details class="ana-model"><summary>'+ (prefix==='book'?'Comparer mon livret avec un exemple rempli':'Comparer mes questions avec des exemples')+'</summary>'+
      '<p>Relis ta production avec ces repères. Plusieurs formulations sont recevables.</p>'+
      rows.map((row,i)=>'<section><h3>'+c.e(row[1])+'</h3><p>'+c.e(prefix==='book'?bookExamples[i]:row[3])+'</p></section>').join('')+'</details>';
  }
  const phases = ['Prise de poste','Planning de l’équipe','Suivi terrain','Livret remis à Ana','Entretien de bilan'];
  const planning=()=>window.NCRPlanning;
  const hasDraft=(w,key)=>typeof w[key]==='string' && Boolean(w[key].trim());
  const readKey=(prefix,key)=>prefix+key;
  function entry(base){
    return '<div class="ana-entry">'+base.replace('Prévois un brouillon et une calculatrice. ', '')+'</div>';
  }
  function collection(c,prefix,rows,readonly){
    const selected=rows.find(row=>row[0]===c.work[prefix+'Tab']) || rows[0];
    const [id,title,question,help]=selected;
    const tabs=rows.map(([key,label],i)=>{
      const complete=hasDraft(c.work,readKey(prefix,key));
      return c.button(prefix, '<span aria-hidden="true">'+(complete?'✓':('0'+(i+1)))+'</span> '+c.e(label),
        'data-ana="'+prefix+'" data-key="'+key+'" aria-pressed="'+(id===key)+'" aria-controls="ana-editor"'+(complete?' aria-label="'+c.e(label+' · renseigné')+'"':''),'ana-tab');
    }).join('');
    const count=rows.filter(([key])=>hasDraft(c.work,readKey(prefix,key))).length;
    const value=c.work[readKey(prefix,id)]||'';
    const writing=prefix==='book';
    return '<section class="ana-notebook" aria-label="'+(writing?'Livret d’accueil':'Trame d’entretien')+'"><header><span class="ana-overline">'+(writing?'Lumen / Livret d’accueil':'Lumen / Fiche entretien')+'</span><h3>'+(writing?'Le livret d’Ana':'Tes trois questions')+'</h3><small class="ana-count">'+count+' / '+rows.length+' '+(writing?'rubriques':'questions')+'</small></header><div class="ana-edit-layout"><div class="ana-tabs">'+tabs+'</div><div id="ana-editor" class="ana-paper"><p>'+c.e(title)+'</p><label for="'+prefix+'-'+id+'">'+c.e(question)+'</label><textarea data-write="'+prefix+'" data-key="'+id+'" id="'+prefix+'-'+id+'" maxlength="450" rows="4" '+(readonly?'readonly':'')+' placeholder="'+(writing?'Rédige une consigne directement adressée à Ana…':'Écris la question que tu poseras à Ana…')+'">'+c.e(value)+'</textarea>'+(writing?'<p class="ana-tip">'+c.e(help)+'</p>':'<p class="ana-tip">Laisse à Ana la possibilité de décrire son expérience.</p>')+'</div></div></section>';
  }
  function writtenTrace(work,id){
    if(id==='planning')return planning().writtenTrace(work);
    const prefix=id==='livret'?'book':id==='entretien'?'ask':null;
    if(!prefix)return '';
    return (prefix==='book'?book:ask).filter(([key])=>hasDraft(work,readKey(prefix,key))).map(([key,title])=>title+' — '+work[readKey(prefix,key)]).join('\n');
  }
  function missingEntry(c,rows,prefix){
    const missing=rows.find(([key])=>!hasDraft(c.work,readKey(prefix,key)));
    if(!missing)return '';
    document.querySelector('[data-ana="'+prefix+'"][data-key="'+missing[0]+'"]')?.focus();
    return (prefix==='book'?'Complète la rubrique « ':'Prépare la question « ')+missing[1]+' » avant de transmettre.';
  }
  function requirement(c){
    if(c.m.id==='planning')return planning().requirement(c);
    if(c.m.id==='livret')return missingEntry(c,book,'book');
    if(c.m.id==='entretien')return missingEntry(c,ask,'ask');
    return '';
  }
  function act(c,data){
    if(c.m.id==='planning')return planning().act(c,data);
    if(data.ana==='book'||data.ana==='ask'){
      const rows=data.ana==='book'?book:ask;
      if(!rows.some(([key])=>key===data.key))return null;
      c.work[data.ana+'Tab']=data.key;
      return '#'+data.ana+'-'+data.key;
    }
    return null;
  }
  function recordInput(c,element){
    if(c.m.id==='planning')return planning().recordInput?.(c,element)||false;
    const p=element.dataset.write, key=element.dataset.key;
    const rows=p==='book'&&c.m.id==='livret'?book:p==='ask'&&c.m.id==='entretien'?ask:null;
    if(!rows?.some(row=>row[0]===key))return false;
    c.work[readKey(p,key)]=element.value.slice(0,450);
    const count=rows.filter(([k])=>hasDraft(c.work,readKey(p,k))).length;
    document.querySelector('.ana-count').textContent=count+' / '+rows.length+(p==='book'?' rubriques':' questions');
    const tab=document.querySelector('[data-ana="'+p+'"][data-key="'+key+'"]');
    const filled=hasDraft(c.work,readKey(p,key));
    tab.querySelector('span').textContent=filled?'✓':'0'+(rows.findIndex(r=>r[0]===key)+1);
    tab.setAttribute('aria-label',rows.find(r=>r[0]===key)[1]+(filled?' · renseigné':' · à renseigner'));
    return true;
  }
  function fields(c){
    return c.m.questions.map(q=>{
      const a=c.state.answers[q.id];
      const relapse=a.status==='invalid'?'<p class="ana-consequence"><b>Conséquence sur le terrain</b> '+c.e(consequences[q.id]||q.explanation)+'</p>':'';
      return '<div>'+c.field(q)+relapse+'</div>';
    }).join('');
  }
  const consequences={
    couverture:'Si personne n’organise le relais, le tuteur risque de devoir servir les clients au milieu de la démonstration.',
    demo:'Un responsable administratif ou une présence sur le papier ne permettent pas, à eux seuls, d’observer le geste au poste.',
    cadre:'L’accompagnement au comptoir ne suffit pas pour sécuriser le cadre administratif.',
    signaler:'Si Ana ne pratique pas et ne signale pas son hésitation, le tuteur ne peut pas repérer l’étape à reprendre.',
    relais:'Sans relais réellement disponible, Ana peut se retrouver seule au moment où il faudrait suspendre une remise.',
    simple:'Une restriction trop large écarte des tâches déjà réussies. Une autorisation trop large expose Ana à des situations encore non observées.',
    incident:'Un incident validé trop tôt peut entraîner une remise incorrecte. Interdire tous les retraits ferait aussi perdre à Ana le bénéfice de ses acquis.',
    preuve:'Un jugement ou une prédiction inscrit dans le dossier orienterait la décision sans décrire de geste vérifiable.',
    acces:'Un accès partagé empêche de savoir qui a validé une opération.',
    conclusion:'Le prochain responsable du comptoir a besoin de savoir ce qu’Ana peut faire et dans quels cas il doit intervenir.'
  };
  function note(c,done){
    return '<div class="ana-note"><label for="mission-note">'+(c.m.id==='equipe'?'Ta consigne à l’équipe':'Ton retour à Ana')+'</label><p>'+c.e(c.m.action)+'</p><textarea id="mission-note" rows="3" maxlength="650" '+(done?'readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea></div>';
  }
  function desk(c,done){
    switch(c.m.id){
      case 'planning': return planning().render(c,done)+fields(c);
      case 'livret': return collection(c,'book',book,done)+fields(c)+(done?compareWritten('book',book,c):'');
      case 'entretien': return collection(c,'ask',ask,done)+fields(c)+(done?compareWritten('ask',ask,c):'');
      case 'suivi': return '<div class="ana-fieldwork"><img src="./observation.webp" alt="Deux collègues vérifient ensemble un colis au comptoir"><div><span class="ana-overline">Poste retrait / Suivi</span><h3>Décider tâche par tâche</h3><p>Appuie chaque affectation sur un geste observé et sur le niveau d’aide nécessaire.</p></div></div>'+fields(c)+note(c,done);
      default: return '<div class="ana-brief"><strong>Lumen</strong><span>Feuille de répartition</span></div>'+fields(c)+note(c,done);
    }
  }
  function render(c){
    const {m,e}=c,done=window.NCRCore.missionDone(m,c.state);
    const open=m.docs.every((_,i)=>c.evidence.has(m.id+'-'+i));
    const next=c.index+1<c.game.missions.length;
    const action=done?c.button(next?'next':'report',next?'Continuer le parcours':'Rédiger la décision'):'<button class="btn" type="submit">Valider cette étape</button>';
    const isPlanning=m.id==='planning';
    let documents=c.documents(m);
    if(isPlanning && open && c.openDocument!=null){
      const jump='<a class="ana-open-board" href="#working-scene">Accéder au planning <span aria-hidden="true">↓</span></a>';
      documents=documents.replace('</aside>',jump+'</aside>');
    }
    const lockedMessage=isPlanning
      ? 'Consulte les disponibilités du tuteur et le message du comptoir pour ouvrir le planning.'
      : 'Elles te donnent les informations nécessaires pour agir.';
    return '<article class="ana-work"><div class="ana-top"><details><summary>Parcours de la mission</summary>'+c.nav()+'</details><span>Étape '+(c.index+1)+' sur 6 · '+m.minutes+' min</span></div><header class="ana-head"><span class="ana-overline">Lumen / '+e(phases[c.index])+'</span><h1 id="session-heading" tabindex="-1">'+e(m.title)+'</h1><p>'+e(m.brief)+'</p></header><div class="ana-station '+(isPlanning?'wide':'')+'">'+documents+'<form class="ana-desk" id="mission-form" tabindex="-1"><div id="working-scene" tabindex="-1">'+(open?desk(c,done):'<div class="ana-envelope"><span aria-hidden="true">↗</span><div><h2>Ouvre les deux pièces du dossier</h2><p>'+lockedMessage+'</p></div></div>')+'</div><p id="mission-message" class="form-message" role="status">'+e(c.message)+'</p><div class="session-actions">'+(open?action:'')+'</div></form></div></article>';
  }
  function report(c,base){
    const docs=c.game.missions.map(m=>'<section><h3>'+c.e(m.title)+'</h3><p>'+c.e(m.id==='planning'?planning().detailText(c.work).join('\n'):c.notes[m.id]||writtenTrace(c.work,m.id))+'</p></section>').join('');
    const portfolio='<details class="ana-portfolio"><summary>Relire mon planning, mon livret et mes questions</summary>'+docs+'</details>';
    return '<div class="ana-report">'+base.replace('<label for="report-text">',portfolio+'<label for="report-text">')+'</div>';
  }
  function afterFeedback(){
    return '<details class="ana-model"><summary>Comparer ma décision avec une proposition de manageur</summary><p>« Ana, tu as mené trois retraits simples en contrôlant la référence et la quantité. Je te confie les remises simples déjà observées. Pour un article manquant, suspends la validation et appelle le relais confirmé. Je réserve avec le tuteur un essai accompagné hors du pic et je fais couvrir le comptoir. Nous reverrons ton affectation quand tu auras repéré et traité une anomalie en appliquant les contrôles prévus. »</p><p>Une autre organisation est recevable si elle s’appuie sur les observations et rend les moyens d’accompagnement réalisables.</p><h3>Exemples de questions pour le bilan</h3><ol>'+ask.map(row=>'<li>'+row[3]+'</li>').join('')+'</ol></details>';
  }
  function detailText(c){return planning().detailText(c.work);}
  function assessment(game,state,work){
    const id='organisationDeuxSemaines';
    const accepted='Contraintes respectées';
    const firstError=work.planningfirsterror || '';
    const attempts=Number(work.planningtries || 0);
    const validated=work.planningvalid==='oui';
    const guided=work.planningguided==='oui';
    const check={id, type:'choice',label:'Construire et vérifier le planning des deux semaines',answer:accepted,
      explanation:'Vérifie la progression, les disponibilités et la couverture du comptoir pour chaque période.'};
    const answer={value:validated?accepted:'',firstValue:firstError || (attempts?accepted:''),attempts,
      firstCorrect:Boolean(attempts && !firstError),hintUsed:false,solutionUsed:guided,
      status:validated?(guided?'guided':'valid'):'pending'};
    return {game:{...game,missions:game.missions.map(m=>m.id==='planning'?{...m,questions:[...m.questions,check]}:m)},
      state:{...state,answers:{...state.answers,[id]:answer}}};
  }
  window.NCRAna={entry,render,requirement,act,recordInput,writtenTrace,report,afterFeedback,detailText,
    detailLabel:'Organisation du planning et essais',assessment};
})();
