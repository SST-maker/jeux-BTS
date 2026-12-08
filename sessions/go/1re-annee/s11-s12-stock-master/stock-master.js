(function (root) {
  'use strict';
  const annual = root.SMWilson, weekly = root.SMCadencier;
  const annualIds = new Set(annual.missions.map(m => m.id));
  const moduleFor = id => annualIds.has(id) ? annual : weekly;
  const explanations = {
    cadSemaineUne:'Explique au réceptionnaire pourquoi la quantité à décharger diffère du stock final visé.',
    cadSemaineDeux:'Comment nommes-tu cette méthode ? Explique comment ajuster une réception si les ventes constatées diffèrent des prévisions.'
  };

  const validationLabels = {
    cadence:'Valider mes calculs de Wilson',
    arbitrage:'Valider mon plan annuel',
    cadSemaineUne:'Clôturer la semaine S1',
    cadSemaineDeux:'Clôturer la semaine S2'
  };

  function render(c) {
    const {m,index,game,state,e} = c;
    const done = root.NCRCore.missionDone(m,state);
    const last = index === game.missions.length - 1;
    const action = done ? c.button(last?'report':'next',last?'Rédiger la transmission':'Passer à la mission suivante') :
      '<button type="submit" class="btn">'+e(validationLabels[m.id] || 'Valider mon travail')+'</button>';
    const part = annualIds.has(m.id) ? 'Approvisionnement annuel' : 'Réceptions hebdomadaires';
    const note = explanations[m.id] ?
      '<div class="sm-note"><label for="mission-note">Consigne à l’équipe du quai</label><p id="sm-note-help">'+e(explanations[m.id])+
      '</p><textarea aria-describedby="sm-note-help" id="mission-note" maxlength="650" rows="3"'+(done?' readonly':'')+'>'+e(c.notes[m.id]||'')+'</textarea></div>' : '';
    return '<article class="sm-work"><div class="sm-top"><details><summary>Mon parcours</summary>'+c.nav()+'</details>'+
      '<span>Mission '+(index+1)+' sur '+game.missions.length+' · '+m.minutes+' min</span></div>'+
      '<header class="sm-heading"><p class="sm-kicker">'+part+'</p><h1 id="session-heading" tabindex="-1">'+e(m.title)+'</h1><p>'+e(m.brief)+'</p></header>'+
      '<div class="sm-docs">'+c.documents(m)+'</div><form id="mission-form" class="sm-form" tabindex="-1">'+
      '<div id="working-scene" tabindex="-1">'+moduleFor(m.id).render(c,done)+'</div>'+note+
      '<p class="form-message" id="mission-message" role="status">'+e(c.message)+'</p><div class="session-actions">'+action+'</div></form></article>';
  }

  function requirement(c) {
    const missing = moduleFor(c.m.id).requirement(c);
    if (missing) return missing;
    if (explanations[c.m.id] && !c.notes[c.m.id]?.trim()) {
      return 'Écris ta consigne à l’équipe du quai avant de valider.';
    }
    return '';
  }

  function journal(c) {
    return c.game.missions.map(m=>{
      const trial = moduleFor(m.id).trace(c.work,m.id);
      return [m.title,trial,c.notes[m.id]].filter(Boolean).join('\n');
    });
  }

  function report(c,base) {
    const pieces=c.game.missions.map(m=>'<section><h3>'+c.e(m.title)+'</h3><p>'+
      c.e([moduleFor(m.id).trace(c.work,m.id),c.notes[m.id]].filter(Boolean).join('\n'))+'</p></section>').join('');
    return '<div class="sm-report">'+base.replace('<label for="report-text">',
      '<details class="sm-journal"><summary>Relire mes décisions et mes réceptions</summary>'+pieces+'</details><label for="report-text">')+'</div>';
  }

  // Keep help and retries from the register in the same feedback scale as the numerical controls.
  function assessment(game,state,work) {
    const tries=Number(work.swRegisterTries)||0;
    const approved=work.swRegistered==='yes';
    const guided=work.swRegisterGuided==='oui';
    const firstCorrect=work.swRegisterFirst==='validé';
    const question={id:'smRegister',type:'choice',label:'Affecter les quatre relevés aux variables de Wilson',
      answer:'juste',options:[{id:'juste',label:'Quatre affectations correctes'},{id:'erreur',label:'Affectations à reprendre'}],
      explanation:'C mesure la consommation annuelle, Pu le prix unitaire, T le taux annuel et P le coût de passation d’une commande.'};
    const record={attempts:tries,firstValue:tries?(firstCorrect?'juste':'erreur'):null,firstCorrect,
      value:approved?'juste':'',hintUsed:false,solutionUsed:guided,status:approved?(guided?'guided':'valid'):'pending'};
    const missions=game.missions.map(m=>m.id==='releves'?{...m,questions:[...m.questions,question]}:m);
    return {game:{...game,missions},state:{...state,answers:{...state.answers,smRegister:record}}};
  }

  function afterFeedback() {
    return '<details class="sm-journal"><summary>Comparer ma transmission à celle du responsable</summary>'+
      '<h3>La décision annuelle</h3><p>Je retiens 10 commandes de 480 unités, soit quatre lots de 120 par réception. Elles tiennent dans la réserve de 600 unités. Les 480 € de passation et les 480 € de possession donnent 960 € de gestion par an. Avec une demande régulière et un prix stable, les achats annuels de 48 000 € sont les mêmes quelle que soit la cadence.</p>'+
      '<h3>Les consignes pour le quai</h3><p>Les camions arrivent après les ventes. En S1, il reste 30 unités. Il faut en recevoir 124 pour clôturer à 154. Ces 154 unités ouvrent S2 : après les 140 ventes prévues, il reste 14 unités. Une livraison de 96 porte la réserve à 110.</p>'+
      '<p>Nous travaillons à dates fixes et quantités variables. À chaque écart de ventes, recompter le disponible et ajuster les réceptions à la prévision suivante et à la sécurité demandée. Pour la réception de fin S3, je demande la prévision S4.</p></details>';
  }

  root.NCRSessionActivity = {
    entry:base=>'<div class="sm-entry">'+base+'</div>',
    render,requirement,report,afterFeedback,assessment,
    act:(c,data)=>moduleFor(c.m.id).act(c,data),
    recordInput:(c,el)=>moduleFor(c.m.id).recordInput(c,el),
    writtenTrace:(work,id)=>moduleFor(id).trace(work,id),
    detailLabel:'Journal des décisions de la réserve',detailText:journal,
    rememberView(work,view) {
      if (view!=='mission' && view!=='report') return false;
      work.masterView=view;return true;
    },
    resumeView:c=>c.work.masterView==='report'&&root.NCRCore.coreDone(c.game,c.state)?'report':(c.state.reportReady?'report':'mission')
  };
})(window);
