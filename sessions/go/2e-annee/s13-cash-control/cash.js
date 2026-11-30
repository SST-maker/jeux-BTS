/* Équipement Local: the case file wraps the platform's existing save, marking and export lifecycle. */
(function () {
  'use strict';
  const steps=['Échéances','Fournisseurs','Décaissements','Trésorerie','Diagnostic','Note'];
  const prompts={
    dates:'Choisis un talon et explique ce qui détermine son mois de paiement.',
    fournisseurs:'Quelles pièces composent ton règlement de février ? Que reste-t-il ensuite à payer ?',
    sorties:'Comment as-tu vérifié que chaque sortie figure une seule fois dans le budget ?',
    soldes:'Quel montant reportes-tu de la clôture de janvier à l’ouverture de février ? Explique pourquoi.',
    alerte:'Quelle réponse donnes-tu à la direction ? Appuie-toi sur tes deux soldes et précise une limite de la prévision.'
  };
  const core=window.NCRCore;
  let previousSurface='';
  const moduleFor=c=>c.index<2?window.NCREcheances:window.NCRBudgetCash;

  function entry(html,granted){
    previousSurface='';
    return html.replace('session-entry illustrated','session-entry illustrated cc-entry')
      .replace('>Cash Control</h1>','>Cash <em>Control</em></h1>')
      .replace('Ouvrir mon dossier','Recevoir le message de la direction')
      .replace('Reprendre mon dossier','Reprendre mon enquête')
      .replace('Ouvrir la séance','Accéder à la séance')
      .replace('</form></section>','</form><div class="cc-cover-photo" aria-hidden="true"></div></section>');
  }
  function menu(c,report){
    const position=report?5:c.index;
    const links=steps.map((label,i)=>{
      const last=i===5, m=c.game.missions[i], title=last?c.game.report.title:m.title;
      const done=last?c.state.reportReady:core.missionDone(m,c.state);
      const unlocked=last?core.coreDone(c.game,c.state):core.unlocked(c.game,c.state,i);
      return '<button type="button" '+(last?'data-action="report"':'data-action="mission" data-index="'+i+'"')+
        (position===i?' aria-current="step"':'')+(unlocked?'':' disabled')+(done?' data-done':'')+
        ' aria-label="'+c.e(title+(done?' · terminé':''))+'"><span class="cc-stepmark" aria-hidden="true">'+
        (done?'✓':String(i+1).padStart(2,'0'))+'</span><span>'+label+'</span></button>';
    }).join('');
    return '<nav class="cc-menu" aria-label="Étapes du dossier"><p>Journal de trésorerie</p><div>'+links+'</div></nav>';
  }
  function introNeeded(c){
    if(c.index!==0||c.work.cashOuvert==='oui'||c.evidence.size||c.notes.dates)return false;
    return !c.m.questions.some(q=>c.drafts[q.id]||c.state.answers[q.id].attempts);
  }
  function initialLead(c){return typeof c.work.cashPiste==='string'?c.work.cashPiste.trim().slice(0,400):'';}
  function inbox(c){
    return '<div class="cc-inbox"><div class="cc-inbox-photo" aria-hidden="true"></div>'+
      '<section class="cc-dispatch"><p class="cc-kicker">Message de la direction</p>'+
      '<h1 id="session-heading" tabindex="-1">Alerte sur février</h1>'+
      '<dl class="cc-envelope"><div><dt>De</dt><dd>Direction</dd></div><div><dt>À</dt><dd>Assistant de gestion</dd></div><div><dt>Objet</dt><dd>Trésorerie de janvier et février</dd></div></dl>'+
      '<blockquote>La direction demande <q>une solution au déficit de février</q>.</blockquote>'+
      '<p>Ton travail chez Équipement Local consiste à vérifier cette affirmation. Reconstitue les paiements, calcule ce qui restera en banque à la fin de chaque mois, puis adresse ta recommandation à la direction.</p>'+
      '<details class="cc-first-note"><summary>Noter une première piste <small>(facultatif)</small></summary>'+
      '<label for="cc-hypothese">Quelle information vérifierais-tu en premier ?</label>'+
      '<textarea id="cc-hypothese" data-cash-piste rows="2" maxlength="400">'+c.e(initialLead(c))+'</textarea></details>'+
      '<button class="btn cc-primary" type="button" data-cash="ouvrir">Ouvrir les pièces fournisseurs <span aria-hidden="true">→</span></button></section></div>';
  }
  function papers(c){
    const open=c.work.cashClasseur===c.m.id, lead=initialLead(c);
    const items=c.m.docs.map(([title,body],i)=>{
      const pinned=c.pins.has(c.m.id+'-'+i);
      return '<article><h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p><button type="button" data-cash="epingler" data-value="'+i+'" aria-pressed="'+pinned+'">'+
        (pinned?'Retirer de ma note':'Garder pour ma note')+'</button></article>';
    }).join('');
    return '<aside class="cc-papers"><button type="button" aria-expanded="'+open+'" aria-controls="cc-pieces" data-cash="classeur">Pièces et carnet <span aria-hidden="true">'+(open?'−':'+')+'</span></button>'+
      '<div id="cc-pieces"'+(open?'':' hidden')+'>'+(lead?'<p class="cc-lead"><b>Ma piste de départ</b> '+c.e(lead)+'</p>':'')+items+'</div></aside>';
  }
  function note(c,done){
    return '<div class="cc-note"><p class="cc-note-title">'+(done?'Ma justification':'Justification à rédiger')+'</p><label for="mission-note">'+c.e(prompts[c.m.id])+'</label><textarea id="mission-note" rows="2" maxlength="650" aria-required="true"'+
      (done?' readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea></div>';
  }
  function render(c){
    if(introNeeded(c))return inbox(c);
    const area=moduleFor(c), done=core.missionDone(c.m,c.state), last=c.index===c.game.missions.length-1;
    const ready=done||(area.ready?area.ready(c):!area.requirement(c));
    const next=done?c.button(last?'report':'next',last?'Préparer la note à la direction':'Continuer vers « '+steps[c.index+1]+' »'):
      '<button type="submit" class="btn cc-primary">Vérifier mon travail</button>';
    const entering=previousSurface!==c.m.id;previousSurface=c.m.id;
    return '<div class="cc-desk">'+menu(c,false)+'<section class="cc-case">'+
      '<header class="cc-head'+(entering?' cc-enter':'')+'"><p class="cc-kicker">Étape '+(c.index+1)+' sur 6 <span aria-hidden="true">/</span> '+c.m.minutes+' min indicatives</p>'+
      '<h1 id="session-heading" tabindex="-1">'+c.e(c.m.title)+'</h1><p>'+c.e(c.m.brief)+'</p></header>'+
      '<form id="mission-form" class="cc-form" novalidate><div id="working-scene" tabindex="-1">'+area.render(c)+'</div>'+
      papers(c)+(ready?note(c,done):'')+'<p id="mission-message" class="form-message" role="status">'+c.e(c.message)+'</p>'+
      (ready?'<div class="session-actions">'+next+'</div>':'')+'</form></section></div>';
  }
  function act(c,data){
    if(data.cash==='ouvrir'&&introNeeded(c)){
      c.work.cashOuvert='oui';return '#session-heading';
    }
    if(data.cash==='classeur'){
      const open=c.work.cashClasseur!==c.m.id;c.work.cashClasseur=open?c.m.id:'';
      if(open)c.m.docs.forEach((doc,i)=>c.evidence.add(c.m.id+'-'+i));
      return '[data-cash="classeur"]';
    }
    if(data.cash==='epingler'){
      const i=Number(data.value);
      if(!Number.isInteger(i)||!c.m.docs[i])return null;
      const id=c.m.id+'-'+i;
      if(c.pins.has(id))c.pins.delete(id);else c.pins.add(id);
      return '[data-cash="epingler"][data-value="'+i+'"]';
    }
    return moduleFor(c).act(c,data);
  }
  function recordInput(c,target){
    if(target.dataset.cashPiste!==undefined&&introNeeded(c)){
      c.work.cashPiste=target.value.slice(0,400);return true;
    }
    return Boolean(moduleFor(c).recordInput?.(c,target));
  }
  function report(c,html){
    const nav=c.nav();if(nav)html=html.replace(nav,'');
    const content=window.NCRBudgetCash.report(c,html);
    const lead=initialLead(c);
    const recalled=lead?'<details class="cc-recall"><summary>Relire ma piste de départ</summary><p>'+c.e(lead)+'</p></details>':'';
    return '<div class="cc-desk cc-report">'+menu(c,true)+'<section class="cc-report-main">'+
      (recalled?content.replace('<label for="report-text">',recalled+'<label for="report-text">'):content)+'</section></div>';
  }
  function detailText(c){
    const lead=initialLead(c);
    return (lead?['Ma piste de départ : '+lead]:[]).concat(window.NCREcheances.detailText(c),window.NCRBudgetCash.detailText(c));
  }
  function reviewTarget(c,q){
    if(c.m.id==='dates')return window.NCREcheances.act(c,{cash:'revoir',value:q.id});
    if(q.id==='diagnostic')return c.valueOf(q)?'[data-cash="statuer"][aria-pressed="true"]:not(:disabled)':'[data-cash="statuer"]:not(:disabled)';
    return '[data-question="'+q.id+'"]:not(:disabled)';
  }
  function rememberView(work,view){
    if(!['mission','report'].includes(view)||work.cashEcran===view)return false;
    work.cashEcran=view;
    return true;
  }
  function resumeView(c){
    if(!core.coreDone(c.game,c.state))return 'mission';
    if(c.work.cashEcran==='mission'||c.work.cashEcran==='report')return c.work.cashEcran;
    return c.state.reportReady||c.state.report.trim()?'report':'mission';
  }
  // The reconciliation is assessed once, independently of the two month totals.
  // Older dossiers may have the totals without any record of the reconciliation.
  function journalAssessment(game,state,work){
    const attempts=Number(work.sortiesEssais);
    if(work.sortiesPointees!=='oui'||!Number.isInteger(attempts)||attempts<1)return {game,state};
    const guided=Array.isArray(work.sortiesAidees)&&work.sortiesAidees.length>0;
    const firstCorrect=attempts===1&&!guided;
    const count=attempts+' pointage'+(attempts===1?'':'s')+' du journal';
    const observation=count+(guided?' · guidage utilisé':' · sans guidage');
    const control={id:'pointagePieces',type:'choice',label:'Rapprocher les six pièces du journal',answer:'exact',
      options:[{id:'exact',label:'Six pièces au bon poste et au bon mois'},{id:'ecart',label:'Au moins une pièce à déplacer'}],
      explanation:'Vérifie pour chaque justificatif la nature du paiement et le mois du règlement.'};
    const record={status:guided?'guided':'valid',value:'exact',firstValue:firstCorrect?'exact':'ecart',
      attempts,firstCorrect,hintUsed:false,solutionUsed:guided};
    return {game:{...game,missions:game.missions.map(m=>m.id==='sorties'?{...m,questions:[control,...m.questions],observation}:m)},
      state:{...state,answers:{...state.answers,pointagePieces:record}}};
  }
  function assessment(game,state,work){
    const result=journalAssessment(game,state,work);
    const revisions=window.NCRBudgetCash.proofRevisions(work);
    if(!revisions.length)return result;
    // Exploration stays separate from the two assessed decisions.
    const missions=result.game.missions.map(m=>m.id==='alerte'?{...m,
      title:m.title+' · verdict et suivi',observation:revisions.join(' ')}:m);
    return {game:{...result.game,missions},state:result.state};
  }
  window.NCRCash={entry,render,act,recordInput,report,detailText,integratedDocuments:true,
    assessment,reviewTarget,rememberView,resumeView,detailLabel:'Mon dossier de trésorerie',requirement:c=>moduleFor(c).requirement(c)};
})();
