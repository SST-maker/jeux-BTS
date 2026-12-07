/* Planning de Lumen. Les créneaux désignent des périodes, sans durée imposée. */
(function (root) {
  'use strict';
  const activities = [
    {id:'accueil', title:'Accueil et démonstration', short:'Accueil', role:'Le manageur organise. Le tuteur montre, Ana essaie.', proof:'Ana retrouve la procédure et réalise une première saisie accompagnée.', means:'Accès individuel, procédure disponible et temps du tuteur protégé.', tutor:true},
    {id:'pratique', title:'Retraits simples accompagnés', short:'Pratique', role:'Ana pratique avec le tuteur.', proof:'Ana vérifie référence et quantité, renseigne le logiciel et informe le client.', means:'Retraits simples et couverture du comptoir à organiser.', tutor:true},
    {id:'observation', title:'Observer une remise sans aide', short:'Observation', role:'Ana réalise la remise. Le tuteur observe sans intervenir, sauf risque.', proof:'Les contrôles et la saisie sont réalisés sans aide sur les situations observées.', means:'Grille de suivi et créneau d’observation protégé.', tutor:true},
    {id:'incident', title:'Simuler un incident de retrait', short:'Simulation', role:'Le tuteur prépare la simulation et accompagne Ana.', proof:'Ana repère l’anomalie, suspend la remise et sollicite la personne ressource.', means:'Situation simulée hors du flux client et temps du tuteur protégé.', tutor:true},
    {id:'bilan', title:'Bilan et affectation', short:'Bilan', role:'Le manageur échange avec Ana et décide du périmètre autorisé à partir des observations du tuteur.', proof:'L’affectation précise les tâches maîtrisées, les limites et le prochain contrôle.', means:'Grille renseignée et disponibilité du manageur et d’Ana à confirmer.', tutor:false}
  ];
  const days = [
    {id:'lun',label:'Lundi',info:'Réception',tutor:false},
    {id:'mar',label:'Mardi',info:'Tuteur présent',tutor:true},
    {id:'mer',label:'Mercredi',info:'Sans tuteur',tutor:false},
    {id:'jeu',label:'Jeudi',info:'Tuteur présent',tutor:true},
    {id:'ven',label:'Vendredi',info:'Sans tuteur',tutor:false},
    {id:'sam-am',label:'Samedi avant le pic',info:'Tuteur présent',tutor:true},
    {id:'sam-pm',label:'Samedi après-midi',info:'Forte affluence',tutor:true}
  ];
  const slots = [1,2].flatMap(week => days.map(day=>({...day,key:'w'+week+'-'+day.id,week})));
  const slotByKey = new Map(slots.map(slot=>[slot.key,slot]));
  const choices = {
    cover:{title:'Pendant un tutorat',options:[
      ['relais','Prévoir un relais au comptoir','Le manageur doit réserver le temps du tuteur et confirmer la couverture du comptoir.'],
      ['decaler','Protéger un créneau plus calme','Le manageur ajuste les affectations et vérifie la continuité du service avant de libérer le tuteur.'],
      ['seul','Laisser le tuteur assurer seul les deux postes','Le tuteur serait simultanément chargé du client et de la formation.']
    ]},
    peak:{title:'Le samedi après-midi',options:[
      ['anticiper','Former avant le pic, puis limiter les tâches','Avant le pic, le manageur confirme le relais. Pendant le pic, Ana reste dans le périmètre validé.'],
      ['renfort','Prévoir une couverture dédiée pendant le pic','Le manageur doit confirmer une couverture du comptoir et un espace protégé avant toute formation pendant le pic.'],
      ['libre','Laisser Ana gérer aussi les incidents','Une expérience en vente ne prouve pas la maîtrise des incidents de retrait.']
    ]},
    absent:{title:'Quand le tuteur est absent',options:[
      ['limiter','Limiter les tâches et confirmer un interlocuteur','Le manageur borne les tâches aux acquis observés et confirme qui joindre avant l’affectation.'],
      ['reporter','Reporter les tâches qui demandent une aide','Le manageur reporte les apprentissages nécessitant le tuteur et précise le relais en cas de difficulté.'],
      ['improviser','Compter sur un collègue disponible','Aucun collègue disponible n’est nommé dans le dossier.']
    ]}
  };
  const keyFor = id => 'planning' + id;
  const ticketNames = {
    accueil:'Accueil et démonstration', pratique:'Retraits accompagnés',
    observation:'Remise sans aide', incident:'Incident simulé', bilan:'Bilan et affectation'
  };
  const iconPaths = {
    accueil:'<path d="M3 20h18M5 20V5l9-2v17M14 6h5v14"/><path d="M11 12h.01"/>',
    pratique:'<path d="m3 8 9-5 9 5v9l-9 5-9-5zm0 0 9 5 9-5m-9 5v9M7.5 5.5l9 5"/>',
    observation:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    incident:'<path d="m10.6 4.5-8 14a1.5 1.5 0 0 0 1.3 2.3h16.2a1.5 1.5 0 0 0 1.3-2.3l-8-14a1.6 1.6 0 0 0-2.8 0ZM12 9v5m0 3h.01"/>',
    bilan:'<path d="M4 4h16v12H9l-5 4zm4 4h8m-8 4h5"/>'
  };
  const grip='<span class="ap-grip" aria-hidden="true"><svg viewBox="0 0 12 18" width="12" height="18" fill="currentColor">'+
    [3,9,15].map(y=>'<circle cx="3" cy="'+y+'" r="1.25"/><circle cx="8" cy="'+y+'" r="1.25"/>').join('')+'</svg></span>';
  function ticketIcon(id){
    return '<span class="ap-symbol" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[id]+'</svg></span>';
  }
  function picking(work){
    if(!work.planningselected)return false;
    if(work.planningarmed!=null)return work.planningarmed==='oui';
    // Une ancienne partie conservait aussi la dernière fiche déjà déposée.
    return !read(work,work.planningselected);
  }
  const allowed = (group,key) => Object.hasOwn(choices,group) && choices[group].options.some(option=>option[0]===key);
  function observation(work) {
    const base=activities.find(a=>a.id==='observation');
    const manager=work.planningobserver==='manageur';
    return {...base, tutor:!manager, role:manager
      ? 'Ana réalise la remise. Le manageur réserve sa présence pour observer la procédure et recueillir la preuve.'
      : base.role,
      means:manager ? 'Créneau du manageur à confirmer, couverture du service et grille de suivi.' : base.means,
      proof:String(work.planningproof||'').trim() || base.proof};
  }
  const activityFor=(work,a)=> a.id==='observation' ? observation(work) : a;
  function read(work,id) {
    return slotByKey.get(work[keyFor(id)]);
  }
  function choiceLabel(work,group) {
    const row=choices[group].options.find(option=>option[0]===work[keyFor(group)]);
    return row ? row[1] + '. ' + row[2] : 'À organiser';
  }
  function period(slot) {return 'S'+slot.week+' · '+slot.label;}
  function diagnose(work) {
    const warnings=[];
    const issue=(id,text)=>warnings.push({id,text});
    for(const a of activities) {
      const slot=read(work,a.id);
      if(!slot)continue;
      if(slot.id==='lun')issue(a.id,'Le lundi est réservé à la réception. Cette étape mobiliserait Ana ou l’équipe au mauvais moment.');
      else if(a.id==='accueil' && slot.key!=='w1-mar')issue(a.id,'Ana arrive le premier mardi. Elle doit y trouver ses accès, un accueil et une démonstration avant toute prise de poste.');
      else if(activityFor(work,a).tutor && !slot.tutor)issue(a.id,'Le tuteur est absent sur cette période. Personne ne peut lui attribuer la démonstration ou l’observation ce jour-là.');
      else if(a.id==='bilan' && slot.week!==2) issue(a.id,'Un bilan dès la première semaine laisserait la progression de la seconde semaine sans décision d’affectation.');
      if(slot.id==='sam-pm' && work.planningpeak && work.planningpeak!=='renfort')issue(a.id,'Le samedi après-midi est chargé. Déplace cette étape hors du pic ou prévois une couverture dédiée à confirmer par le manageur.');
    }
    const before=(first,last,reason)=>{
      const a=read(work,first), b=read(work,last);
      if(a&&b&&slots.indexOf(a)>slots.indexOf(b))issue(last,reason);
    };
    before('accueil','pratique','Ana doit voir la procédure et disposer de son accès avant de pratiquer les retraits.');
    before('pratique','observation','Observer un retrait sans aide avant la pratique guidée exposerait Ana et le client à des erreurs évitables.');
    before('pratique','incident','L’entraînement à l’incident s’appuie sur une première pratique des retraits simples.');
    before('observation','bilan','Le manageur doit disposer d’observations pour réserver l’autonomie aux tâches maîtrisées.');
    before('incident','bilan','Prévois le bilan après l’entraînement ciblé pour discuter aussi du traitement des incidents.');
    if(work.planningcover==='seul')issue('cover','Le tuteur ne peut pas former et tenir seul le comptoir dans de bonnes conditions. Réserve du temps et organise sa couverture.');
    if(work.planningpeak==='libre')issue('peak','Au pic, un incident pourrait être confié à Ana sans preuve de maîtrise. Limite son affectation et précise le relais.');
    if(work.planningabsent==='improviser')issue('absent','La présence d’un collègue ne garantit pas son aide. Le manageur doit confirmer un interlocuteur ou différer l’apprentissage.');
    return warnings;
  }
  function check(work) {
    const warnings=diagnose(work);
    const missing=activities.filter(a=>!read(work,a.id));
    if(missing.length) warnings.push({id:missing[0].id,text:'Planifie encore '+missing.map(a=>a.short.toLowerCase()).join(', ')+'.'});
    for(const [group,def] of Object.entries(choices)){
      if(!allowed(group,work[keyFor(group)]))warnings.push({id:group,text:'Précise ton organisation pour « '+def.title.toLowerCase()+' ».'});
    }
    return warnings;
  }
  function recommendation(work) {
    const entries={accueil:'w1-mar',pratique:'w1-jeu',observation:'w1-sam-am',incident:'w2-mar',bilan:'w2-jeu',cover:'relais',peak:'anticiper',absent:'limiter'};
    for (const [id,value] of Object.entries(entries))work[keyFor(id)]=value;
    work.planningobserver='tuteur';work.planningguided='oui';work.planningchecked='oui';work.planningvalid='oui';work.planningselected='';
    work.planningnotice='Proposition appliquée. Compare les deux semaines et relis comment le temps du tuteur est couvert. D’autres répartitions sont recevables.';
  }
  function detailText(work) {
    return activities.map(a=>activityFor(work,a)).sort((a,b)=>slots.indexOf(read(work,a.id))-slots.indexOf(read(work,b.id))).map(a=>{
      const slot=read(work,a.id);
      return (slot?period(slot):'Non planifié')+' · '+a.title+' — '+a.role+' Preuve attendue : '+a.proof+' Moyen : '+a.means;
    }).concat(Object.keys(choices).map(g=>choices[g].title+' : '+choiceLabel(work,g)),[
      'Contrôles du planning : '+(work.planningtries||0)+' · proposition de correction consultée : '+(work.planningguided||'non')+'.',
      ...(work.planningfirsterror ? ['Première conséquence relevée : '+work.planningfirsterror] : [])
    ]);
  }
  function writtenTrace(work){return activities.filter(a=>read(work,a.id)).map(a=>period(read(work,a.id))+' · '+a.short).join(' ; ');}
  function requirement(c){
    if(c.m.id!=='planning')return '';
    const issues=check(c.work);
    if(issues.length)return issues[0].text;
    return c.work.planningvalid==='oui'?'':'Teste ton planning pour vérifier les affectations et la couverture du service.';
  }
  function act(c,data){
    if(c.m.id!=='planning')return null;
    const done=root.NCRCore?.missionDone(c.m,c.state);
    if(done&&!['card','placed','week','details'].includes(data.ana))return null;
    const w=c.work, value=data.key, active=activities.find(a=>a.id===value);
    const invalidated=()=>{w.planningvalid='';w.planningchecked='';w.planningnotice='';};
    if(data.ana==='week'&&['1','2'].includes(value)){
      w.planningweek=value;
      return '#ana-plan-week-'+value;
    }
    if(data.ana==='details')return '#ana-plan-selection';
    if(data.ana==='card-return' && picking(w))return '#ana-plan-destination';
    if(data.ana==='service')return '#ana-plan-service';
    if(['card','placed','next-card','adjust'].includes(data.ana)&&active){
      w.planningselected=active.id;
      w.planningarmed=done?'non':'oui';
      if(done)return '#ana-plan-selection';
      w.planningnotice='';
      return '#ana-plan-destination';
    }
    if(data.ana==='place'){
      const a=activities.find(item=>item.id===(data.dragged || (picking(w) && w.planningselected)));
      const slot=slotByKey.get(value);
      if(!slot)return null;
      if(!a){
        const next=activities.find(item=>!read(w,item.id)) || activities[0];
        w.planningnotice='Choisis d’abord une fiche, puis son créneau.';
        return '[data-ana="card"][data-key="'+next.id+'"]';
      }
      invalidated();w[keyFor(a.id)]=slot.key;w.planningselected=a.id;w.planningarmed='non';w.planningweek=String(slot.week);
      const issue=diagnose(w).find(row=>row.id===a.id);
      w.planningnotice=issue?issue.text:'« '+ticketNames[a.id]+' » ajouté au planning · '+period(slot);
      return '#ana-plan-notice';
    }
    if(data.ana==='observer'&&['tuteur','manageur'].includes(value)){
      invalidated();w.planningobserver=value;
      const warning=diagnose(w).find(row=>row.id==='observation');
      w.planningnotice=warning?warning.text:observation(w).means;
      return '[data-ana="observer"][data-key="'+value+'"]';
    }
    if(data.ana==='remove'){
      const a=activities.find(item=>item.id===w.planningselected);
      if(!a || !read(w,a.id))return null;
      invalidated();delete w[keyFor(a.id)];w.planningarmed='non';w.planningnotice=a.short+' est de nouveau à planifier.';
      return '[data-ana="card"][data-key="'+a.id+'"]';
    }
    if(allowed(data.ana,value)){
      invalidated();w[keyFor(data.ana)]=value;
      const issue=diagnose(w).find(row=>row.id===data.ana);
      w.planningnotice=issue?issue.text:choices[data.ana].options.find(o=>o[0]===value)[2];
      return '[data-ana="'+data.ana+'"][data-key="'+value+'"]';
    }
    if(data.ana==='audit'){
      if(w.planningvalid==='oui')return '#ana-plan-audit';
      const issues=check(w);w.planningchecked='oui';
      const complete=activities.every(a=>read(w,a.id)) && Object.keys(choices).every(g=>allowed(g,w[keyFor(g)]));
      if(complete){
        w.planningtries=String(Number(w.planningtries||0)+1);
        if(issues.length&&!w.planningfirsterror)w.planningfirsterror=issues[0].text;
      }
      w.planningvalid=issues.length?'':'oui';
      w.planningnotice=issues.length?'Reprends les points signalés dans le contrôle du planning.':'Planning compatible avec les contraintes. Les renforts proposés restent à confirmer par le manageur.';
      return '#ana-plan-audit';
    }
    if(data.ana==='example'&&Number(w.planningtries)>=2&&w.planningvalid!=='oui'){recommendation(w);return '#ana-plan-audit';}
    return null;
  }
  function recordInput(c,target){
    if(c.m.id!=='planning'||target.id!=='ana-plan-proof'||root.NCRCore?.missionDone(c.m,c.state))return false;
    c.work.planningproof=target.value.slice(0,240);
    return true;
  }
  function render(c,done){
    const w=c.work,e=c.e;
    const selected=activities.map(a=>activityFor(w,a)).find(a=>a.id===w.planningselected);
    const week=w.planningweek==='2'?2:1;
    const problems=diagnose(w);
    const armed=Boolean(selected && !done && picking(w));
    const placed=activities.filter(a=>read(w,a.id)).length;
    const nextCard=activities.find(a=>!read(w,a.id));
    const button=(action,key,label,attributes='',classes='')=>
      '<button type="button" class="'+classes+'" data-ana="'+action+'" data-key="'+key+'" '+attributes+'>'+label+'</button>';
    const bank=activities.map(a=>{
      const slot=read(w,a.id);
      const label=slot?period(slot):'À placer';
      const chosen=armed && a.id===selected.id;
      return button('card',a.id,grip+ticketIcon(a.id)+'<span class="ap-ticket-text"><strong>'+e(ticketNames[a.id])+'</strong><small>'+e(chosen?'En main':label)+'</small></span>',
        'data-step="'+a.id+'" data-placed="'+Boolean(slot)+'" aria-controls="ana-plan-destination ana-plan-selection" aria-pressed="'+chosen+'" draggable="'+(!done)+'" aria-label="'+e((done?'Relire ':slot?'Déplacer ':'Prendre ')+a.title+' · '+label)+'"','ap-card');
    }).join('');
    const observed=selected?.id==='observation'?'<fieldset class="ap-group ap-observer"><legend>Qui observe Ana ?</legend><div>'+
      [['tuteur','Le tuteur'],['manageur','Le manageur · présence à confirmer']].map(([id,title])=>
        button('observer',id,title,'aria-pressed="'+((w.planningobserver||'tuteur')===id)+'" '+(done?'disabled':''),'ap-option')).join('')+
      '</div></fieldset><label for="ana-plan-proof" class="ap-proof">Preuve que je veux observer</label>'+
      '<textarea id="ana-plan-proof" rows="2" maxlength="240" '+(done?'readonly':'')+'>'+
      e(w.planningproof??activities.find(a=>a.id==='observation').proof)+'</textarea>':'';
    const description=selected?'<strong>'+e(selected.title)+'</strong><p>'+e(selected.role)+'</p>'+ (observed || '<p><b>Preuve attendue</b> · '+e(selected.proof)+'</p>')+'<p><b>Moyen</b> · '+e(selected.means)+'</p>'+
      (!done&&read(w,selected.id)?button('remove','','Retirer du créneau','','ap-remove'):''):
      '';
    const renderSlot=slot=>{
      const members=activities.filter(a=>read(w,a.id)===slot);
      const faulty=members.some(a=>problems.some(p=>p.id===a.id));
      const chips=members.map(a=>button('placed',a.id,ticketIcon(a.id)+'<span>'+e(a.short)+'</span>','data-step="'+a.id+'" draggable="'+(!done)+'" aria-label="'+e((done?'Relire ':'Reprendre ')+a.title+' · '+period(slot))+'"','ap-chip')).join('');
      const info=slot.id==='lun'?'Réception des livraisons':slot.id==='sam-pm'?'Tuteur présent · pic':slot.info;
      const title=period(slot)+' · '+info+(members.length?' · '+members.map(a=>a.title).join(', '):' · aucune fiche');
      const actionLabel=(armed?'Placer '+ticketNames[selected.id]+' · ':'')+title;
      return '<div class="ap-slot" data-tutor="'+slot.tutor+'" data-issue="'+faulty+'" data-peak="'+(slot.id==='sam-pm')+'">'+
        button('place',slot.key,'<span class="ap-day">'+e(slot.label)+'</span><small class="ap-condition">'+e(info)+'</small>'+
          (!done?'<span class="ap-drop-label" aria-hidden="true"><span class="ap-slot-state">'+(members.length?'':'Aucune fiche')+'</span><span class="ap-drop-action">+ '+(armed?'Placer ici':'Déposer ici')+'</span></span>':''),
          'aria-label="'+e(actionLabel)+'" '+(done?'disabled':''),'ap-target')+
        '<div class="ap-list">'+chips+'</div>'+(faulty?'<span class="ap-issue">À revoir</span>':'')+'</div>';
    };
    const calendar=[1,2].map(n=>'<section class="ap-week-sheet'+(week===n?' is-active':'')+'" data-week="'+n+'" id="ana-plan-sheet-'+n+'" aria-labelledby="ana-plan-week-'+n+'">'+
      '<h5 class="ap-week-title" tabindex="-1" id="ana-plan-week-'+n+'">Semaine '+n+'</h5><div class="ap-grid">'+
      slots.filter(slot=>slot.week===n).map(renderSlot).join('')+'</div></section>').join('');
    const groups=Object.entries(choices).map(([id,g])=>{
      const current=g.options.find(([key])=>w[keyFor(id)]===key);
      const issue=problems.find(problem=>problem.id===id);
      const feedback=current?'<p class="ap-choice-feedback" data-issue="'+Boolean(issue)+'" id="ana-choice-'+id+'">'+e(issue?issue.text:current[2])+'</p>':'';
      return '<fieldset class="ap-group"><legend>'+e(g.title)+'</legend><div>'+
        g.options.map(([key,label])=>button(id,key,e(label),'aria-pressed="'+(w[keyFor(id)]===key)+'" '+
          (current && key===current[0]?'aria-describedby="ana-choice-'+id+'" ':'')+(done?'disabled':''),'ap-option')).join('')+
        '</div>'+feedback+'</fieldset>';
    }).join('');
    const issues=w.planningchecked==='oui'?check(w):[];
    let feedback='';
    if(w.planningchecked==='oui'){
      feedback=issues.length?'<strong>À ajuster</strong><ul>'+issues.map(p=>'<li><b>'+e(activities.find(a=>a.id===p.id)?.short || choices[p.id]?.title || 'Planning')+'</b> · '+e(p.text)+'</li>').join('')+'</ul>':
        '<strong>Planning cohérent</strong><p>L’accueil, l’apprentissage, les observations et le bilan peuvent tenir dans ces deux semaines avec les moyens que tu proposes. Le manageur doit confirmer les disponibilités et la couverture prévues.</p>';
    }
    let control='';
    if(!done){
      control=button('audit','','Tester mon planning','','ap-audit-button');
      if(Number(w.planningtries)>=2&&w.planningvalid!=='oui'){
        control+=button('example','','Appliquer un exemple expliqué','','ap-example');
      }
    }
    const tabs=[1,2].map(n=>button('week',n,'Semaine '+n,'aria-controls="ana-plan-sheet-'+n+'" aria-pressed="'+(week===n)+'"','ap-week')).join('');
    const selectedIssue=selected && problems.find(issue=>issue.id===selected.id);
    const destination=armed?'Fiche en main · '+ticketNames[selected.id]+'. Choisis un créneau.':
      done?'Sélectionne une fiche placée pour relire son contenu.':
      (placed===5?'Les cinq fiches sont placées. Tu peux encore les déplacer.':'Prends une fiche, puis choisis son créneau.');
    const followup=!done && selected && !armed && read(w,selected.id) ?
      '<div class="ap-next">'+(selectedIssue?button('adjust',selected.id,'Déplacer cette fiche','','ap-follow'):
        nextCard?button('next-card',nextCard.id,'Prendre la fiche « '+e(ticketNames[nextCard.id])+' »','','ap-follow'):
          button('service','','Organiser la couverture du service','','ap-follow'))+
        button('details','','Lire la fiche « '+e(ticketNames[selected.id])+' »','','ap-detail-link')+'</div>':'';
    return '<section class="ana-planner" data-picking="'+armed+'" aria-label="Planning interactif des deux semaines"><header class="ap-head"><span class="ap-brand">Lumen · Comptoir retrait</span><h3>Le planning d’Ana</h3><p id="ana-plan-help">'+
      (done?'Relis les étapes d’intégration et l’organisation du service sur les deux semaines.':'Glisse chaque fiche sur un jour du calendrier. Tu peux aussi sélectionner une fiche, puis un créneau.')+'</p>'+
      '<div class="ap-progress"><span>'+placed+' / 5 fiches placées</span><progress max="5" value="'+placed+'" aria-label="Fiches placées"></progress></div></header>'+
      '<div class="ap-workspace"><section class="ap-tray" aria-labelledby="ana-tray-title"><h4 id="ana-tray-title">'+(done?'Fiches d’activité':'Fiches à déplacer')+'</h4>'+
      '<div class="ap-bank">'+bank+'</div></section><section class="ap-calendar" aria-labelledby="ana-calendar-title"><div class="ap-cal-head"><h4 id="ana-calendar-title">Calendrier du comptoir</h4>'+
      '<div class="ap-weeks" role="group" aria-label="Afficher une semaine">'+tabs+'</div></div>'+
      '<div class="ap-active-instruction" id="ana-plan-destination" tabindex="-1"><span>'+e(destination)+'</span>'+
      (armed?button('details','','Lire la fiche','','ap-detail-link'):'')+'</div>'+calendar+
      '<p class="ap-sequence">Dans un même créneau, les activités se suivent dans l’ordre affiché.</p></section></div>'+
      '<p class="ap-notice" id="ana-plan-notice" role="status" tabindex="-1">'+e(w.planningnotice||'')+'</p>'+followup+
      '<div class="ap-selection" tabindex="-1" id="ana-plan-selection">'+description+
      (armed?button('card-return',selected.id,'Retour au calendrier','','ap-follow'):'')+'</div>'+
      '<h4 id="ana-plan-service" tabindex="-1">Organiser la continuité du service</h4><div class="ap-groups">'+groups+'</div><div class="ap-actions">'+control+'</div>'+
      '<div class="ap-audit" tabindex="-1" id="ana-plan-audit" role="status">'+feedback+'</div></section>';
  }

  /* HTML drag and drop delegates to the same dated button as a touch or keyboard placement. */
  function installDrag(document) {
    const format='application/x-ncr-ana-activity';
    let originalWeek=null;
    function showWeek(board,key){
      board.querySelectorAll('.ap-week-sheet').forEach(sheet=>sheet.classList.toggle('is-active',sheet.dataset.week===key));
      board.querySelectorAll('[data-ana="week"]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.key===key)));
    }
    function finishDrag(){
      const board=document.querySelector('.ana-planner.ap-dragging');
      if(board){
        board.classList.remove('ap-dragging');
        board.querySelectorAll('.ap-over').forEach(slot=>slot.classList.remove('ap-over'));
        if(originalWeek)showWeek(board,originalWeek);
      }
      originalWeek=null;
    }
    document.addEventListener('dragstart',event=>{
      const card=event.target.closest?.('.ana-planner button[draggable="true"]');
      if(!card||!event.dataTransfer)return;
      const board=card.closest('.ana-planner');
      originalWeek=board.querySelector('.ap-week-sheet.is-active')?.dataset.week;
      board.classList.add('ap-dragging');
      event.dataTransfer.effectAllowed='move';
      event.dataTransfer.setData(format,card.dataset.key);
    });
    document.addEventListener('dragover',event=>{
      if(!event.dataTransfer||!Array.from(event.dataTransfer.types).includes(format))return;
      const tab=event.target.closest?.('.ana-planner [data-ana="week"]');
      if(tab){showWeek(tab.closest('.ana-planner'),tab.dataset.key);return;}
      const target=event.target.closest?.('.ana-planner .ap-slot')?.querySelector('[data-ana="place"]:not(:disabled)');
      if(!target)return;
      event.preventDefault();event.dataTransfer.dropEffect='move';
      target.parentElement.classList.add('ap-over');
    });
    document.addEventListener('dragleave',event=>{
      const target=event.target.closest?.('.ana-planner .ap-over');
      if(target&&!target.contains(event.relatedTarget))target.classList.remove('ap-over');
    });
    document.addEventListener('drop',event=>{
      const target=event.target.closest?.('.ana-planner .ap-slot')?.querySelector('[data-ana="place"]:not(:disabled)');
      if(!target||!event.dataTransfer)return;
      const id=event.dataTransfer.getData(format);
      if(!activities.some(a=>a.id===id))return;
      event.preventDefault();finishDrag();target.dataset.dragged=id;
      try {target.click();} finally {delete target.dataset.dragged;}
    });
    document.addEventListener('dragend',finishDrag);
  }
  if(root.document)installDrag(root.document);
  root.NCRPlanning={render,act,recordInput,requirement,detailText,writtenTrace,check,activities,slots};
})(typeof window==='undefined' ? globalThis : window);
