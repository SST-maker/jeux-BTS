(function (root) {
  'use strict';
  const packaging = root.FCPaquet;
  const pricing = root.FCPrix;
  const dossier = id => ['objet','qualite'].includes(id) ? packaging : pricing;
  const trace = (work,id) => dossier(id).trace(work,id) || '';
  const caseName = id => dossier(id) === packaging ? 'Dossier A · Emballage' : 'Dossier B · Prix';

  function entry(base) {
    return '<div class="fc-entry">'+base.replace('Prévois un brouillon et une calculatrice. ','')+'</div>';
  }

  function render(c) {
    const {m, e, index}=c;
    const done=root.NCRCore.missionDone(m,c.state);
    const total=c.game.missions.length;
    const next=index<c.game.missions.length-1;
    const advance=done ? c.button(next?'next':'report',next?'Passer au poste suivant':'Préparer ma recommandation') :
      '<button class="btn" type="submit">Valider mon travail</button>';
    const unread=m.docs.filter((_,i)=>!c.evidence.has(m.id+'-'+i)).length;
    const backToSources=unread?'<a class="fc-source-link" href="#mission-evidence">Revenir aux pièces à lire ('+unread+')</a>':'';
    const note=m.id==='objet' ? '<div class="fc-desk-note"><label for="mission-note">Ta note d’observation</label>'+
      '<p>Relève un détail que tu as vu sur le coffret. Qu’apporte-t-il au client qui le choisit ou qui l’ouvre ?</p>'+
      '<textarea id="mission-note" rows="3" maxlength="650" '+(done?'readonly':'')+'>'+e(c.notes[m.id]||'')+'</textarea></div>' : '';
    const evidence=c.documents(m);
    return '<article class="fc-work"><div class="fc-track"><details><summary>Mon parcours</summary>'+c.nav()+'</details>'+
      '<span>Poste '+(index+1)+' sur '+total+' · '+m.minutes+' min</span></div>'+
      '<header class="fc-heading"><span class="fc-section">'+caseName(m.id)+'</span><h1 id="session-heading" tabindex="-1">'+e(m.title)+'</h1><p>'+e(m.brief)+'</p></header>'+
      '<div class="fc-docs">'+evidence+'</div>'+
      '<form id="mission-form" class="fc-desk" tabindex="-1"><div id="working-scene" tabindex="-1">'+dossier(m.id).render(c,done)+'</div>'+
      '<section class="fc-findings" aria-labelledby="fc-conclusions"><h2 id="fc-conclusions" tabindex="-1">Consigner tes conclusions</h2>'+m.questions.map(q=>c.field(q)).join('')+note+'</section>'+
      '<p id="mission-message" role="status" class="form-message">'+e(c.message)+'</p><div class="session-actions">'+advance+backToSources+'</div></form></article>';
  }
  function requirement(c) {
    if(!c.m.docs.every((_,i)=>c.evidence.has(c.m.id+'-'+i)))return '';
    const missing=dossier(c.m.id).requirement(c);
    if(missing)return missing;
    if(c.m.id==='objet' && !c.notes.objet?.trim()){
      root.document?.getElementById('mission-note')?.focus();
      return 'Note un détail du coffret que tu as examiné et explique à quoi il sert au client.';
    }
    return '';
  }
  function report(c,base){
    const sections=c.game.missions.map(m=>{
      const text=[trace(c.work,m.id),c.notes[m.id]].filter(Boolean).join('\n');
      return '<section><h3>'+c.e(m.title)+'</h3><p>'+c.e(text)+'</p></section>';
    }).join('');
    const portfolio='<details class="fc-portfolio"><summary>Relire mon prototype, mon affiche et mes notes</summary>'+sections+'</details>';
    return '<div class="fc-report">'+base.replace('<label for="report-text">',portfolio+'<label for="report-text">')+'</div>';
  }
  function afterFeedback(){
    return '<details class="fc-portfolio"><summary>Comparer ma recommandation à un exemple argumenté</summary>'+
      '<h3>Nouvelle fabrication</h3><p>Je garde le sachet étanche et l’ouverture pratique. Une cliente ne retrouve plus les conseils une fois le coffret ouvert. Je les déplace sur une face qui reste visible. Je retire la mention « qualité suprême » ou j’en précise clairement l’origine interne. Le fournisseur confirme la fermeture du sachet. Son message ne certifie pas le thé.</p>'+
      '<h3>Mise en rayon</h3><p>Je retire le projet à 20 € de l’affichage. C’est un montant HT et le taux applicable manque. Pour l’offre actuelle, je prépare un support indiquant 24 € TTC avec conseil. Avant de l’exposer, je vérifie le total et les conditions applicables puis j’en informe l’équipe.</p>'+
      '<h3>Décision de prix</h3><p>Je propose de conserver provisoirement l’offre avec conseil. Deux clients cherchent de l’aide pour un cadeau et le concurrent à 19 € ne propose pas ce service. J’observe d’autres achats, je demande le coût du coffret et je compare des offres de même contenu et de même base. Ces vérifications permettront de juger une baisse éventuelle et son effet sur la marge.</p></details>';
  }
  function assessment(game,state,work){
    const answers={...state.answers};
    const missions=game.missions.map(m=>{
      const extra=(dossier(m.id).records?.(work,m.id)||[]).map(item=>{
        const n=Number(item.attempts)||0;
        const valid=item.valid??root.NCRCore.missionDone(m,state);
        const expected='Décision étayée';
        const firstCorrect=item.firstCorrect??(n>0&&!item.firstError);
        answers[item.id]={value:valid?expected:'',firstValue:firstCorrect?expected:item.firstError||'',
          firstCorrect,attempts:n,hintUsed:Boolean(item.hintUsed),solutionUsed:Boolean(item.guided),
          status:valid?(item.guided?'guided':'valid'):'pending'};
        return {id:item.id,label:item.label,type:'choice',answer:expected,expectedLabel:item.explanation,explanation:item.explanation};
      });
      return {...m,questions:[...m.questions,...extra]};
    });
    return {game:{...game,missions},state:{...state,answers}};
  }
  root.NCRFeuille={entry,render,report,afterFeedback,requirement,assessment,
    act:(c,data)=>dossier(c.m.id).act(c,data),recordInput:(c,el)=>dossier(c.m.id).recordInput(c,el),
    writtenTrace:trace,
    detailLabel:'Dossier remis par le responsable commercial',
    detailText:c=>c.game.missions.filter(m=>c.notes[m.id]).map(m=>m.title+'\n'+trace(c.work,m.id)),
    rememberView:(work,view)=>{if(view!=='mission'&&view!=='report')return false;work.fcSessionView=view;return true;},
    resumeView:c=>c.work.fcSessionView==='report'&&root.NCRCore.coreDone(c.game,c.state)?'report':(c.state.reportReady?'report':'mission')
  };
})(window);
