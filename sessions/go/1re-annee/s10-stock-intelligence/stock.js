/* Matériaux Local uses the shared assessment and export engine. */
(function () {
  'use strict';
  const leads={
    volume:'Comparer les quantités vendues',
    valeur:'Vérifier les chiffres d’affaires',
    reserve:'Identifier les produits couverts par le rapport'
  };
  const prompts={
    ordre:'Que t’apprend ton classement que les seules quantités vendues ne montrent pas ?',
    parts:'Choisis une ligne et explique comment tu passes de sa part à son cumul.',
    pareto:'Quel casier proposes-tu de contrôler en premier ? Justifie ton choix avec sa mesure et compare-le à un autre groupe testé.',
    abc:'Quelle lecture retiens-tu ? Justifie ta décision avec une donnée de chaque pièce.'
  };
  const moduleFor=c=>c.index<3?window.NCRQuai:window.NCRArbitrageStock;
  const firstLead=work=>Object.hasOwn(leads,work.pisteInitiale)?leads[work.pisteInitiale]:'';
  function openingNeeded(c){
    if(c.m.id!=='ordre'||firstLead(c.work)||c.work.shelf||c.work.shelfHistory?.length||c.evidence.size||c.notes.ordre)return false;
    return !c.m.questions.some(q=>c.state.answers[q.id].attempts||c.drafts[q.id]);
  }
  const stepNames=['Quai','Pareto','Essais','Rapport ABC','Tournée','Bilan'];
  const arrow='<svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 20 20"><path d="M3 10h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  let lastSurface='';
  function arrive(surface){
    const entering=lastSurface!==surface;
    lastSurface=surface;
    return entering?' si-arrive':'';
  }
  function manifest(c){
    return '<section class="si-opening'+arrive('ordre-de-mission')+'" aria-labelledby="session-heading">'+
      '<div class="si-aisle"><div><span>Matériaux Local</span><b>Quai de stockage</b></div></div>'+
      '<div class="si-dispatch"><p class="si-caption">Ordre de mission</p><h1 id="session-heading" tabindex="-1">À quel casier réserver le contrôle renforcé ?</h1>'+
      '<p>Tu disposes d’un créneau supplémentaire. Les cinq références gardent leur contrôle habituel. Un collègue a laissé cette annotation.</p>'+
      '<figure class="si-annotation"><figcaption>Annotation à vérifier · simulation</figcaption><blockquote>« '+c.e(c.game.hypotheseStock)+' »</blockquote></figure>'+
      '<fieldset class="si-leads"><legend>Quelle piste veux-tu noter dans ton carnet ?</legend>'+
      '<p>Choisis ton idée de départ. Ensuite, tu inspecteras les cinq casiers.</p>'+
      Object.entries(leads).map(([key,label])=>'<button type="button" data-stock="avis" data-value="'+key+'">'+label+arrow+'</button>').join('')+
      '</fieldset></div></section>';
  }
  function rail(c,report=false){
    const core=window.NCRCore, current=report?5:c.index;
    const pending=window.NCRQuai.pendingPriority(c);
    const steps=stepNames.map((name,i)=>{
      const last=i===5,m=c.game.missions[i];
      const unlocked=!(pending&&i>2)&&(last?core.coreDone(c.game,c.state):core.unlocked(c.game,c.state,i));
      const done=last?c.state.reportReady:core.missionDone(m,c.state);
      const title=last?c.game.report.title:m.title;
      return '<button type="button" class="si-stop" '+(last?'data-action="report"':'data-action="mission" data-index="'+i+'"')+
        (i===current?' aria-current="step"':'')+(unlocked?'':' disabled')+(done?' data-done':'')+
        ' aria-label="'+c.e(title+(done?' · terminé':''))+'"><span class="si-stop-mark" aria-hidden="true">'+
        (done?'✓':'')+'</span><span>'+name+'</span></button>';
    }).join('');
    return '<nav class="si-rail" aria-label="Étapes du dossier">'+steps+'</nav>';
  }
  function referenceDrawer(c){
    const open=c.work.classeur===c.m.id,lead=firstLead(c.work);
    return '<div class="si-docs"><button type="button" class="si-disclosure" data-stock="documents" aria-expanded="'+open+'" aria-controls="si-documents">Pièces et carnet</button>'+
      '<div id="si-documents"'+(open?'':' hidden')+'>'+
      (lead?'<div class="si-notebook-lead"><strong>Ma piste de départ</strong><span>'+c.e(lead)+'</span></div>':'')+
      c.m.docs.map(([title,body],i)=>{
        const pinned=c.pins.has(c.m.id+'-'+i);
        return '<article><h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p><button type="button" data-stock="epingler" data-value="'+i+'" aria-pressed="'+pinned+'">'+(pinned?'Retirer du carnet':'Épingler au carnet')+'</button></article>';
      }).join('')+'</div></div>';
  }
  function reason(c,done){
    if(!prompts[c.m.id])return '';
    return '<div class="si-note"><label for="mission-note">'+c.e(prompts[c.m.id])+'</label><textarea id="mission-note" rows="2" maxlength="650"'+(done?' readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea></div>';
  }
  function render(c){
    if(openingNeeded(c))return rail(c)+manifest(c);
    const done=window.NCRCore.missionDone(c.m,c.state);
    const next=c.index===c.game.missions.length-1;
    const surface=moduleFor(c).render(c);
    const inspecting=!done && ((c.m.id==='ordre'&&(c.work.vueQuai==='plan'||Boolean(window.NCRQuai.requirement(c)))) ||
      (c.m.id==='pareto'&&window.NCRQuai.measurements(c).length<2));
    const arbitrage=window.NCRArbitrageStock;
    const canWrite=c.m.id!=='abc'||done||arbitrage.peutRediger(c);
    const canSubmit=c.m.id!=='suivi'||done||arbitrage.peutOrganiser(c);
    const awaitMeasure=c.m.id==='pareto'&&window.NCRQuai.pendingPriority(c);
    const controls=inspecting||!canSubmit||awaitMeasure?'':'<div class="session-actions">'+(done?
      c.button(next?'report':'next',next?'Rédiger le plan de contrôle':'Continuer'):
      '<button type="submit" class="btn">Vérifier mon travail</button>')+'</div>';
    const lead=c.index===0&&!c.work.shelf&&firstLead(c.work);
    return '<section class="si-control'+arrive(c.m.id)+'">'+rail(c)+
      '<header class="si-step"><div><p>Stock Intelligence <span>/</span> Mission '+(c.index+1)+' sur 5</p>'+
      '<h1 id="session-heading" tabindex="-1">'+c.e(c.m.title)+'</h1></div><p>'+c.e(c.m.brief)+'</p></header>'+
      (lead?'<p class="si-first-lead"><strong>Piste notée</strong> '+c.e(lead)+'</p>':'')+
      '<form id="mission-form" class="si-form" novalidate><div id="working-scene" tabindex="-1">'+surface+'</div>'+
      referenceDrawer(c)+(inspecting||!canWrite?'':reason(c,done))+'<p id="mission-message" role="status" class="form-message">'+c.e(c.message)+'</p>'+
      controls+'</form></section>';
  }
  function act(c,data){
    if(data.stock==='avis'&&openingNeeded(c)&&Object.hasOwn(leads,data.value)){
      c.work.pisteInitiale=data.value;return '#session-heading';
    }
    if(data.stock==='documents'){
      const open=c.work.classeur!==c.m.id;
      c.work.classeur=open?c.m.id:'';
      if(open)c.m.docs.forEach((_,i)=>c.evidence.add(c.m.id+'-'+i));
      return '[data-stock="documents"]';
    }
    if(data.stock==='epingler'){
      const i=Number(data.value);
      if(!Number.isInteger(i)||!c.m.docs[i])return null;
      const id=c.m.id+'-'+i;
      if(c.pins.has(id))c.pins.delete(id);else c.pins.add(id);
      return '[data-stock="epingler"][data-value="'+i+'"]';
    }
    return moduleFor(c).act(c,data);
  }
  function recordInput(c,target){
    if(c.m.id==='pareto'&&target.dataset.question==='priorite'&&!window.NCRCore.done(c.state.answers.priorite)){
      window.NCRQuai.recordPriority(c,target);
      return true;
    }
    const key=target.dataset.stockNote;
    if(c.m.id!=='suivi'||!['frequenceA','frequenceAutres'].includes(key)||window.NCRCore.missionDone(c.m,c.state))return false;
    c.work[key]=target.value.slice(0,500);
    return true;
  }
  function writtenTrace(work,id){
    if(id!=='suivi'||typeof work.frequenceA!=='string'||typeof work.frequenceAutres!=='string')return '';
    return work.frequenceA.trim()&&work.frequenceAutres.trim()?'A : '+work.frequenceA+'\nAutres références : '+work.frequenceAutres:'';
  }
  function entry(html,granted){
    lastSurface=granted?'identification':'accès';
    return html.replace('session-entry illustrated','session-entry illustrated si-entry')
      .replace('>Stock Intelligence</h1>','>Stock <em>Intelligence</em></h1>')
      .replace('Ouvrir mon dossier','Entrer sur le quai').replace('Reprendre mon dossier','Reprendre ma tournée');
  }
  function report(c,html){
    const nav=c.nav();
    if(nav)html=html.replace(nav,rail(c,true));
    lastSurface='rapport';
    return window.NCRArbitrageStock.report(c,html);
  }
  function detailText(c){
    const lead=firstLead(c.work);
    return (lead?['Première piste : '+lead]:[]).concat(window.NCRQuai.detailText(c),window.NCRArbitrageStock.detailText(c));
  }
  function assessment(game,state,work){
    const proof=window.NCRQuai.priorityEvidence({game,state,work,drafts:{}});
    if(!proof)return {game,state};
    const missions=game.missions.map(m=>m.id==='pareto'?{...m,observation:proof}:m);
    return {game:{...game,missions},state};
  }
  function rememberView(work,view){
    if(!['mission','report'].includes(view)||work.stockEcran===view)return false;
    work.stockEcran=view;
    return true;
  }
  function resumeView(c){
    if(!window.NCRCore.coreDone(c.game,c.state))return 'mission';
    if(['mission','report'].includes(c.work.stockEcran))return c.work.stockEcran;
    return c.state.reportReady||c.state.report.trim()?'report':'mission';
  }
  window.NCRStock={entry,render,act,recordInput,writtenTrace,detailText,rememberView,resumeView,assessment,
    detailLabel:'Mon dossier de contrôle du stock',integratedDocuments:true,
    requirement:c=>moduleFor(c).requirement(c),report};
})();
