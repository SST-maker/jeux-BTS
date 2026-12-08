/* Individual session runner, isolated from the two original games. */
(function () {
  'use strict';
  const game=window.NCRSession, core=window.NCRStudio?.core || window.NCRCore, scene=window.NCRScenes;
  const access=window.NCR_ACCESS, main=document.querySelector('main'), status=document.querySelector('#status');
  const logo=game.localLogo || '../../../../assets/ncr-logo.png';
  document.body.dataset.theme=game.theme;
  const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const year=game.year===1?'1re année':'2e année';
  const reference=window.NCRReflexes?.[game.id];
  const referenceButton=document.getElementById('open-reflexes');
  const referenceDialog=document.getElementById('session-reflexes');
  const subjects={MEC:'MANAGEMENT DE L’ÉQUIPE COMMERCIALE',CEJM:'CULTURE ÉCONOMIQUE, JURIDIQUE ET MANAGÉRIALE',ADOC:'ANIMATION DE L’OFFRE',DRCV:'RELATION CLIENT ET VENTE',GO:'GESTION OPÉRATIONNELLE'};
  const panelNames={ana:'Bureau du manageur',bois:'Atelier MaisonBois',studio:'Studio de création',commerce:'Boutique de recette',map:'Carte de travail',investigation:'Bureau d’enquête',warehouse:'Pilotage de l’entrepôt',finance:'Pilotage financier'};
  const questions=Object.fromEntries(game.missions.flatMap(m=>m.questions.map(q=>[q.id,q])));
  const pieceIds=new Set(game.missions.flatMap(m=>m.docs.map((_,i)=>m.id+'-'+i)));
  let state=null,drafts={},work={},evidence=new Set(),notes={},pins=new Set(),hints={},index=0;
  let classVerifiedInMemory=false,granted=false,view='access',openDocument=null,message='',saveMessage='',feedbackExpanded=new Set();
  let vault=null,stage=0,releaseGate=null,releaseGuard=null,closing=Promise.resolve();
  const current=()=>game.missions[index];
  function restoreSession(saved){
    window.NCRShop?.prepareSaved?.(saved.state);
    window.NCRTerritory?.prepareSaved?.(saved,game);
    state=core.restore(game,saved.state);
    drafts=Object.fromEntries(Object.entries(saved.drafts||{}).filter(([id,v])=>questions[id]&&typeof v==='string').map(([id,v])=>[id,v.slice(0,80)]));
    work=Object.fromEntries(Object.entries(saved.work||{}).filter(([k,v])=>/^[a-zA-Z]+$/.test(k)&&(typeof v==='string'||Array.isArray(v))));
    evidence=new Set(Array.isArray(saved.evidence)?saved.evidence.filter(v=>typeof v==='string'):[]);
    notes=Object.fromEntries(Object.entries(saved.notes||{}).filter(([id,v])=>game.missions.some(m=>m.id===id)&&typeof v==='string').map(([id,v])=>[id,v.slice(0,650)]));
    pins=new Set(Array.isArray(saved.pins)?saved.pins.filter(id=>pieceIds.has(id)):[]);
    hints=Object.fromEntries(Object.entries(saved.hints||{}).filter(([id,n])=>questions[id]&&Number.isInteger(n)&&n>=1&&n<=2));
    index=core.unlocked(game,state,state.mission)?state.mission:0;
  }
  function save(){
    if(!vault||!state)return;
    const account=vault;
    account.write(game.id,{state,drafts,work,evidence:[...evidence],hints,notes,pins:[...pins]}).catch(error=>{
      if(vault!==account)return;
      saveMessage=error.code==='CONFLICT'?'Une autre fenêtre a enregistré cette partie. Ton travail dans cette fenêtre ne peut plus être sauvegardé. Garde une copie de ton travail avant de quitter.':'Sauvegarde indisponible. Garde une copie de ton travail avant de quitter cette fenêtre.';
      status.textContent=saveMessage;
    });
  }
  function clearPrivate(){
    ++stage;
    releaseGate?.();releaseGate=null;releaseGuard?.();releaseGuard=null;
    const account=vault;vault=null;
    if(account)closing=Promise.allSettled([closing,account.close()]);
    state=null;work={};drafts={};notes={};hints={};evidence.clear();pins.clear();feedbackExpanded.clear();
    index=0;openDocument=null;message='';saveMessage='';view='locked';
    main.replaceChildren();document.getElementById('session-profile').textContent='';status.textContent='';
    referenceButton.hidden=true;
    if(referenceDialog.open)referenceDialog.close();referenceDialog.replaceChildren();
  }
  async function enter(){
    clearPrivate();granted=classAccess();
    if(!granted){view='access';render();return;}
    const token=stage;
    main.textContent='Ouverture du jeu…';
    await closing;
    if(stage!==token)return;
    releaseGate=window.NCRStudentGate.show({host:main,year:game.year,title:game.title,gameId:game.id,legacyKey:'ncr.missions.session.'+game.id,onReady:async account=>{
      if(token!==stage){await account.close();return;}
      vault=account;releaseGuard=window.NCRStudentGate.guard({temporary:account.temporary,onLock:enter});
      try{
        const saved=await account.read(game.id);
        if(token!==stage)return;
        restoreSession(saved||{});
        view=state.started?resumeView():'entry';render();scrollTop();focus('#session-heading');
      }catch(error){
        if(token!==stage)return;
        enter();status.textContent=error.code==='DAMAGED'?'Ta sauvegarde est illisible et reste conservée.':'Impossible de lire la partie sur ce navigateur. Réessaie depuis le même navigateur.';
      }
    }});
  }
  function focus(selector,reveal=false){const element=main.querySelector(selector);if(element)element.focus({preventScroll:!reveal});}
  function scrollTop(){window.scrollTo({top:0,behavior:'instant'});}
  function navigate(next){
    view=next;message='';openDocument=null;
    if(activity?.rememberView?.(work,next))save();
    render();scrollTop();focus('#session-heading');
  }
  function resumeView(){return activity?.resumeView?.(activityContext())||(state.reportReady?'report':'mission');}
  function classAccess(){
    try{const s=JSON.parse(sessionStorage.getItem('ncr.class.access')||'null');return (s?.year===game.year&&s.hash===access.hashes[game.year])||(!s&&classVerifiedInMemory);}
    catch{return classVerifiedInMemory;}
  }
  function button(action,content,attrs='',kind='btn'){
    return '<button class="'+kind+'" type="button" data-action="'+action+'" '+attrs+'>'+content+'</button>';
  }
  referenceButton.addEventListener('click',()=>{
    if(!vault||!state||!reference||referenceDialog.open)return;
    if(!referenceDialog.hasChildNodes()){
      const sections=reference.sections.map(section=>
        '<section><h3>'+e(section.title)+'</h3><ul>'+section.items.map(item=>'<li>'+e(item)+'</li>').join('')+'</ul></section>'
      ).join('');
      referenceDialog.innerHTML='<header class="reflexes-head"><span>Fiche réflexes</span><button type="button" class="reflexes-close" autofocus>Fermer</button></header>'+
        '<div class="reflexes-body"><p class="reflexes-course">'+e(game.subject+' · '+year+' · '+game.code)+'</p>'+
        '<h2 id="reflexes-title">'+e(reference.title)+'</h2>'+sections+'</div>';
      referenceDialog.querySelector('.reflexes-close').addEventListener('click',()=>referenceDialog.close());
    }
    referenceDialog.showModal();
    referenceDialog.scrollTop=0;
  });
  // Keep the game's keyboard shortcuts (such as the map zoom) outside the sheet.
  referenceDialog.addEventListener('keydown',event=>event.stopPropagation());
  referenceDialog.addEventListener('close',()=>{if(vault&&state)referenceButton.focus({preventScroll:true});});
  function startPanel(){
    const meta=game.subject+' · '+year+' · '+game.code;
    const intro=granted?game.intro:'Entre le code de la '+year+' fourni par ton formateur.';
    const label=granted?'Prénom ou pseudo (facultatif)':'Code de classe';
    const id=granted?'pseudo':'code';
    const formId=granted?'start-form':'access-form';
    const input=granted
      ? '<input id="pseudo" maxlength="40" autocomplete="off" value="'+e(state.pseudo)+'">'
      : '<input id="code" type="password" autocomplete="off" maxlength="128" required>';
    const cta=granted?(state.started?'Reprendre mon dossier':'Ouvrir mon dossier'):'Ouvrir la séance';
    return '<section class="session-entry illustrated"><div class="entry-copy"><p class="session-meta">'+e(meta)+'</p><h1 tabindex="-1" id="session-heading">'+e(game.title)+'</h1>'+
      '<p class="session-lead">'+e(intro)+'</p><div class="session-brief-tags"><span>'+e(game.company)+'</span><span>'+e(game.role)+'</span><span>'+e(game.durationLabel||'45 min indicatives')+'</span></div></div>'+
      '<form id="'+formId+'" class="entry-form"><label for="'+id+'">'+label+'</label>'+input+'<button class="btn" type="submit">'+cta+'</button>'+
      (granted?'<p>Prévois un brouillon et une calculatrice. Ta progression reste dans ce navigateur.</p>':'<p role="alert" id="code-error"></p>')+'</form></section>';
  }
  function missionHead(meta,title,brief,trail=''){
    return '<section class="mission-head illustrated"><div class="mission-intro"><p class="session-meta">'+e(meta)+'</p>'+
      '<h1 tabindex="-1" id="session-heading">'+e(title)+'</h1><p>'+e(brief)+'</p>'+trail+'</div></section>';
  }
  function missionTrail(m){
    const found=m.docs.filter((_,n)=>evidence.has(m.id+'-'+n)).length;
    const validated=m.questions.filter(q=>core.done(state.answers[q.id])).length;
    return '<nav class="mission-trail" aria-label="Étapes du travail">'+
      '<a href="#mission-evidence"><span>Pièces</span><b>'+found+' / '+m.docs.length+'</b></a>'+
      '<a href="#working-scene"><span>'+e(panelNames[game.theme])+'</span></a>'+
      '<a href="#mission-form"><span>Contrôles</span><b>'+validated+' / '+m.questions.length+'</b></a></nav>';
  }
  function nav(){
    return '<nav class="session-nav" aria-label="Missions">'+game.missions.map((m,i)=>{
      const done=core.missionDone(m,state), selected=view==='mission'&&i===index;
      return button('mission','<span class="step-symbol" aria-hidden="true">'+(done?'✓':String(i+1).padStart(2,'0'))+'</span><span class="step-name">'+e(m.title)+'</span>',
        'data-index="'+i+'" '+(!core.unlocked(game,state,i)?'disabled ':'')+(selected?'aria-current="step" ':'')+(done?'data-complete="true"':''),'mission-link');
    }).join('')+button('report','<span class="step-symbol" aria-hidden="true">'+(state.reportReady?'✓':String(game.missions.length+1).padStart(2,'0'))+'</span><span class="step-name">'+e(game.report.title)+'</span>',
      (!core.coreDone(game,state)?'disabled ':'')+(view==='report'?'aria-current="step" ':'')+(state.reportReady?'data-complete="true"':''),'mission-link')+'</nav>';
  }
  function documents(m){
    const currentDoc=m.docs[openDocument];
    const pinId=m.id+'-'+openDocument;
    const pinned=pins.has(pinId);
    return '<aside class="session-docs" id="mission-evidence" aria-label="Pièces de mission" tabindex="-1"><h3>Pièces de mission</h3><div class="doc-tabs">'+m.docs.map(([title],i)=>{
      const id=m.id+'-'+i;
      const icon=pins.has(id)?'◆':evidence.has(id)?'✓':'◇';
      return button('document','<span aria-hidden="true">'+icon+'</span> '+e(title),
        'data-index="'+i+'" aria-expanded="'+(openDocument===i)+'" aria-controls="document-text"','doc-tab');
    }).join('')+'</div><div id="document-text"'+(currentDoc?' class="opened"':'')+'>'+
      (currentDoc?'<h4>'+e(currentDoc[0])+'</h4><p>'+e(currentDoc[1])+'</p>'+
        button('pin-document',pinned?'Retirer du carnet':'Épingler au carnet','aria-pressed="'+pinned+'"','pin-document'):
        '<p>Ouvre les pièces pour relever les faits utiles.</p>')+'</div></aside>';
  }
  function pinnedDocuments(m){
    return m.docs.filter((_,i)=>pins.has(m.id+'-'+i));
  }
  function casebook(){
    if(!pins.size)return '';
    return '<details class="casebook"><summary>Carnet de preuves · '+pins.size+' pièce(s)</summary>'+
      '<ul>'+game.missions.flatMap(m=>pinnedDocuments(m).map(([title,body])=>
        '<li><strong>'+e(title)+'</strong><p>'+e(body)+'</p></li>')).join('')+'</ul></details>';
  }
  function valueOf(q){
    const answer=state.answers[q.id];
    return core.done(answer)?answer.value:(drafts[q.id]??(answer.value||q.initial||''));
  }
  function pretty(q,value){
    if(core.empty(value))return 'Non renseignée';
    if(q.options)return q.options.find(o=>o.id===String(value))?.label||String(value);
    if(q.items)return String(value).split(',').map(i=>q.items[Number(i)]??i).join(q.type==='order'?' → ':' · ');
    return String(value)+(q.unit?' '+q.unit:'');
  }
  function marker(q){
    const a=state.answers[q.id], n=hints[q.id]||0;
    if(core.done(a))return '<div class="answer-feedback good">'+(a.solutionUsed?'Correction consultée. ':'Validé. ')+e(q.explanation)+'</div>';
    return (a.status==='invalid'?'<div class="answer-feedback retry">À revoir · '+a.attempts+' essai'+(a.attempts>1?'s':'')+'</div>':'')+
      (n?'<ol class="hint-list">'+q.hints.slice(0,n).map(t=>'<li>'+e(t)+'</li>').join('')+'</ol>':'')+
      '<div class="field-actions">'+(n<q.hints.length?button('hint','Indice '+(n+1),'data-id="'+q.id+'"','text-link'):'')+
      (a.attempts>=2?button('solution','Consulter la correction','data-id="'+q.id+'"','text-link'):'')+'</div>';
  }
  function field(q,compact=false){
    const a=state.answers[q.id], value=valueOf(q), done=core.done(a), identifier='q-'+q.id, disabled=done?' disabled':'';
    let input='';
    if(q.type==='numeric')input='<div class="number-field"><input id="'+identifier+'" name="'+q.id+'" type="text" inputmode="decimal" autocomplete="off" maxlength="24" value="'+e(value)+'" data-question="'+q.id+'"'+disabled+'><span>'+e(q.unit)+'</span></div>';
    if(q.type==='choice')input='<select id="'+identifier+'" name="'+q.id+'" data-question="'+q.id+'"'+disabled+'><option value="">Choisir</option>'+q.options.map(o=>'<option value="'+o.id+'" '+(value===o.id?'selected':'')+'>'+e(o.label)+'</option>').join('')+'</select>';
    if(q.type==='order'){
      const list=value.split(',').map(Number);
      input='<ol class="sort-board" id="'+identifier+'">'+list.map((item,i)=>'<li><b>'+e(q.items[item])+'</b><div>'+
        button('move','↑','data-id="'+q.id+'" data-index="'+i+'" data-delta="-1" aria-label="'+e('Monter '+q.items[item])+'" '+(done||i===0?'disabled':''),'move')+
        button('move','↓','data-id="'+q.id+'" data-index="'+i+'" data-delta="1" aria-label="'+e('Descendre '+q.items[item])+'" '+(done||i===list.length-1?'disabled':''),'move')+'</div></li>').join('')+'</ol>';
    }
    if(q.type==='evidence')input='<div id="'+identifier+'" class="evidence-picks">'+q.items.map((item,i)=>'<label><input type="checkbox" data-question="'+q.id+'" value="'+i+'" '+(value.split(',').includes(String(i))?'checked':'')+disabled+'><span>'+e(item)+'</span></label>').join('')+'</div>';
    const grouped=q.type==='order'||q.type==='evidence';
    const label=grouped?'<span class="field-label" id="label-'+q.id+'">'+e(q.label)+'</span>':'<label class="field-label" for="'+identifier+'">'+e(q.label)+'</label>';
    return '<div class="session-field '+(compact?'compact':'')+'" data-field="'+q.id+'" '+(grouped?'role="group" aria-labelledby="label-'+q.id+'"':'')+'>'+label+input+marker(q)+'</div>';
  }
  function table(m,rows,headers){
    const ids=new Set(m.questions.map(q=>q.id));
    return '<div class="session-table" role="region" aria-label="Tableau de travail" tabindex="0"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([name,...cells])=>'<tr><th scope="row">'+e(name)+'</th>'+cells.map(x=>'<td>'+(ids.has(x)?field(questions[x],true):e(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function worksheet(m){
    if(m.rows)return table(m,m.rows,m.headers);
    if(game.theme==='warehouse'&&m.id==='parts')return table(m,game.stock.map(r=>[r.id,new Intl.NumberFormat('fr-FR').format(r.ca)+' €','part'+r.id,'cumul'+r.id]),['Référence','CA','Part','Cumul']);
    return '<div class="session-fields">'+m.questions.map(q=>field(q)).join('')+'</div>';
  }
  // A session may supply its own playable surface while retaining the common
  // access, assessment, persistence, feedback and export lifecycle.
  const activity = window.NCRSessionActivity || window.NCRFeuille || window.NCRAna || window.NCRMaisonBois || window.NCRCash || window.NCRStock || window.NCREnquete || window.NCRTerritory || window.NCRShop || window.NCRStudio;
  function activityContext(){
    return {game,m:current(),index,state,work,drafts,notes,hints,pins,evidence,openDocument,
      message,e,button,valueOf,marker,nav,field,documents};
  }
  function writtenTrace(m){
    return notes[m.id]?.trim() || activity?.writtenTrace?.(work,m.id) || '';
  }
  function missionPanel(){
    if(activity)return activity.render(activityContext());
    const m=current(),done=core.missionDone(m,state);
    const completed=game.missions.filter(x=>core.missionDone(x,state)).length;
    return '<div class="session-toolbar"><span>'+e(game.subject+' · '+year+' · '+game.code+' / '+game.title)+'</span><progress max="6" value="'+(completed+Number(state.reportReady))+'" aria-label="Missions terminées"></progress><b>'+(completed+Number(state.reportReady))+' / 6</b></div>'+
      nav()+missionHead(game.company+' · '+m.minutes+' min indicatives',m.title,m.brief,missionTrail(m))+
      '<section class="session-stage" aria-label="'+e(panelNames[game.theme])+'"'+(done?' data-complete="true"':'')+'><div class="stage-label">'+e(panelNames[game.theme])+
      '<span>'+(done?'Contrôles validés':'Espace de travail')+'</span></div><div id="working-scene" tabindex="-1">'+scene.render(game,m,state,work)+'</div></section>'+
      '<div class="session-layout">'+documents(m)+'<form id="mission-form" class="session-sheet" tabindex="-1"><h2>Ton dossier de travail</h2>'+worksheet(m)+
      '<div class="mission-note"><label for="mission-note">Trace de raisonnement</label><p>'+e(m.action)+' Explique ton choix en t’appuyant sur une pièce ou un calcul.</p><textarea id="mission-note" maxlength="650" rows="3" '+(done?'readonly':'')+'>'+e(notes[m.id]||'')+'</textarea></div><p class="form-message" id="mission-message" role="status">'+e(message)+'</p><div class="session-actions">'+(done?
        button(index+1<game.missions.length?'next':'report',index+1<game.missions.length?'Mission suivante':'Rédiger le rapport'):
        '<button class="btn" type="submit">Valider le travail</button>')+'</div></form></div>';
  }
  function assessment(){return activity?.assessment?.(game,state,work)||{game,state};}
  function learning(){
    const assessed=assessment();
    NCRLearning.advice[game.id]=Object.fromEntries(game.missions.map(m=>[m.id,{skill:m.skill,action:m.action}]));
    const displayGame={...assessed.game,missions:assessed.game.missions.map(m=>({...m,questions:m.questions.map(q=>{
      if(!q.items)return q;
      return {...q,options:[q.answer,assessed.state.answers[q.id]?.firstValue].filter(v=>v!=null).map(v=>({id:v,label:pretty(q,v)}))};
    })}))};
    const result=NCRLearning.build(displayGame,assessed.state,core);
    for(const group of result.groups){
      const mission=displayGame.missions[group.index];
      group.observation=mission.observation;
      group.records.forEach((record,i)=>{
        if(mission.questions[i].expectedLabel)record.expected=mission.questions[i].expectedLabel;
      });
    }
    return result;
  }
  function feedback(){
    const result=learning();
    return '<section class="session-feedback"><p class="session-meta">Bilan individuel</p><h2 id="feedback-heading" tabindex="-1">Ce que je retiens, ce que je retravaille</h2>'+
      '<p>'+result.strengths.length+' mission(s) réussie(s) sans aide enregistrée · '+result.priorities.length+' notion(s) à consolider ou retravailler</p>'+
      '<h3>Mon plan de travail</h3><ol>'+result.summary.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol>'+
      result.groups.map(g=>'<details'+(feedbackExpanded.has(g.id)?' open':'')+' data-feedback="'+g.id+'"><summary>'+e(g.title+' · '+NCRLearning.labels[g.level])+'</summary>'+
        (g.observation?'<p>'+e(g.observation)+'</p>':'')+
        g.records.filter(r=>r.level!=='success').map(r=>'<div class="feedback-record"><strong>'+e(r.label)+'</strong><p>Première réponse : '+e(r.first)+' · Attendu : '+e(r.expected)+'</p><p>'+r.attempts+' essai(s) · Indice : '+(r.hint?'oui':'non')+' · Correction consultée : '+(r.guided?'oui':'non')+'</p><p>'+e(r.explanation)+'</p></div>').join('')+
        '<p>'+e(g.action)+'</p></details>').join('')+
      '<p>Ta rédaction est à relire avec le formateur.</p>'+(activity?.afterFeedback?.(activityContext())||'')+
      '<div class="session-actions">'+button('pdf','Télécharger le bilan PDF')+button('text','Export texte détaillé','','ghost')+'</div><p id="export-status" role="status"></p></section>';
  }
  function reportPanel(){
    return nav()+missionHead(game.company+' · '+(game.report.minutes||8)+' min indicatives',game.report.title,
      'Rédige une recommandation fondée sur les pièces et sur tes résultats. Fais apparaître ton raisonnement et ses limites.')+
      '<form class="session-sheet report-sheet" id="report-form"><h2>Un rapport en trois parties</h2><ol>'+game.report.prompts.map(p=>'<li>'+e(p)+'</li>').join('')+'</ol>'+casebook()+
      '<label for="report-text">Ton message au responsable</label><textarea id="report-text" maxlength="6000" rows="9">'+e(state.report)+'</textarea><p id="count">'+state.report.trim().length+' caractères · minimum '+game.report.minLength+'</p>'+
      '<fieldset class="report-review"><legend>Ma relecture</legend>'+game.report.checklist.map((x,i)=>'<label><input type="checkbox" data-review="'+i+'" '+(state.criteria.includes(i)?'checked':'')+'>'+e(x)+'</label>').join('')+'</fieldset>'+
      '<button class="btn" type="submit" '+(!core.canReport(game,state)?'disabled':'')+'>Préparer mon bilan à rendre</button></form><div id="feedback-content">'+(state.reportReady?feedback():'')+'</div>'+
      '<div class="session-actions">'+button('reset','Nouvelle session','','ghost')+'</div>';
  }
  function render(){
    const pseudo=document.querySelector('#session-profile');
    pseudo.textContent=granted&&state.started?state.pseudo||'Session individuelle':'';
    referenceButton.hidden=!granted||!reference;
    main.innerHTML=view==='mission'?missionPanel():view==='report'?(activity?activity.report(activityContext(),reportPanel()):reportPanel()):activity?activity.entry(startPanel(),granted):startPanel();
    if(window.NCRShop){
      const divider=main.querySelector('#ml-divider');
      if(divider)activity.moveDivider(divider);
    }
    status.textContent=saveMessage;
  }
  function reportChanged(){
    state.reportReady=false;save();
    main.querySelector('#feedback-content').innerHTML='';
    main.querySelector('#count').textContent=state.report.trim().length+' caractères · minimum '+game.report.minLength;
    main.querySelector('#report-form button[type=submit]').disabled=!core.canReport(game,state);
  }
  function fullText(){
    const out=[game.title,game.subject+' · '+year+' · '+game.code,game.company,'Apprenant : '+(state.pseudo||'Non renseigné'),'',
      game.report.title,state.report,'','Relecture déclarée',...game.report.checklist,'','Relevé complet'];
    for(const m of game.missions){
      out.push('',m.title,'Trace de raisonnement : '+(writtenTrace(m)||'Non renseignée'));
      const pinned=pinnedDocuments(m);
      if(pinned.length)out.push('Pièces épinglées : '+pinned.map(([title])=>title).join(' · '));
      for(const q of m.questions){
        const a=state.answers[q.id];
        out.push(q.label,'Première réponse : '+pretty(q,a.firstValue),'Réponse finale : '+pretty(q,a.value),
          'Attendu : '+(q.expectedLabel||pretty(q,q.answer)),a.attempts+' essai(s) · Indice : '+(a.hintUsed?'oui':'non')+' · Correction : '+(a.solutionUsed?'oui':'non'),q.explanation);
      }
    }
    if(activity?.detailText)out.push('',activity.detailLabel||'Mes essais en boutique',...activity.detailText(activityContext()));
    return out.concat(['',NCRLearning.toText(learning())]).join('\n');
  }
  function pdfBlocks(){
    const assessed=assessment(), stats=core.stats(assessed.game,assessed.state);
    const blocks=[
      {text:game.title,heading:true},
      {text:game.subject+' · BTS MCO '+year+' · '+game.code+' | '+(state.pseudo||'Apprenant non renseigné')},
      {text:'Parcours principal',heading:true},
      {text:'Contrôles terminés : '+stats.completed+'/'+stats.total+' | Premier essai sans indice : '+stats.first+'/'+stats.total+' | Avec indice : '+stats.hints+' | Corrections : '+stats.guided},
      {text:game.company+' · '+new Date().toLocaleDateString('fr-FR')},
      {text:game.report.title,heading:true},{text:state.report},
      {text:'Relecture déclarée par l’apprenant',heading:true},
      ...game.report.checklist.map(x=>({text:'☑ '+x})),
      {text:'Détail des contrôles',heading:true},
      {text:'Relevé intégral joint : Bilan_detaille.txt. Également disponible dans « Export texte détaillé ».'}
    ];
    for(const m of assessed.game.missions){
      const answers=m.questions.map(q=>assessed.state.answers[q.id]);
      const completed=answers.filter(a=>core.done(a)).length;
      blocks.push({text:m.title,heading:true},{text:completed+' contrôles terminés · '+answers.reduce((t,a)=>t+a.attempts,0)+' essais\n'+answers.filter(a=>a.hintUsed).length+' indice(s) · '+answers.filter(a=>a.solutionUsed).length+' correction(s)'+(m.observation?'\n'+m.observation:'')});
    }
    blocks.push({text:'Bilan individuel d’entraînement. La rédaction est appréciée par le formateur.'});
    return blocks;
  }
  function download(blob,extension){
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;
    const pseudo=state.pseudo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,40);
    a.download='Bilan_NCR_'+game.id+(pseudo?'_'+pseudo:'')+'.'+extension;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function pdf(trigger){
    if(!vault||!state.reportReady)return;
    const token=stage;
    const feedback=main.querySelector('#export-status');
    trigger.disabled=true; feedback.textContent='Préparation du PDF…';
    try{
      const result=await NCRPDF.create({blocks:pdfBlocks(),logo,title:game.title,fullText:fullText(),
        learning:learning().summary,discipline:subjects[game.subject]});
      if(token!==stage||!vault)return;
      download(result.blob,'pdf');
      feedback.textContent='Bilan téléchargé · '+result.pages+' page(s) A4';
    }catch{
      feedback.textContent='Le PDF n’a pas pu être créé. Réessaie ou utilise l’export texte pour conserver le dossier.';
    }finally{trigger.disabled=false;}
  }
  function validateMission(){
    const m=current(), requirement=activity?activity.requirement(activityContext()):scene.requirements(game,m,work);
    const missingDoc=activity?.integratedDocuments?-1:m.docs.findIndex((_,i)=>!evidence.has(m.id+'-'+i));
    if(missingDoc>=0||requirement){
      message=missingDoc>=0?'Ouvre la pièce « '+m.docs[missingDoc][0]+' » avant de valider.':requirement;
      main.querySelector('#mission-message').textContent=message;return;
    }
    if(!writtenTrace(m)){
      message='Consigne ta trace de raisonnement avant de valider.';
      main.querySelector('#mission-message').textContent=message;
      main.querySelector('#mission-note').focus();
      return;
    }
    let missing=false;
    for(const q of m.questions){
      if(core.done(state.answers[q.id]))continue;
      const value=valueOf(q);
      if(core.empty(value)){missing=true;continue;}
      state.answers[q.id]=core.attempt(q,state.answers[q.id],value);
    }
    const done=core.missionDone(m,state);
    message=done?'Mission validée. Tu peux continuer.':missing?'Renseigne les éléments manquants. Les réponses validées restent acquises.':'Quelques éléments sont à revoir. Tu peux réessayer.';
    const pending=done?null:m.questions.find(q=>!core.done(state.answers[q.id]));
    const reviewSelector=pending&&activity?.reviewTarget?.(activityContext(),pending);
    save();render();
    if(done){
      main.querySelector('#working-scene').dataset.effect='validated';
      focus('.session-actions button');
    }
    else if(reviewSelector && main.querySelector(reviewSelector)){
      const review=main.querySelector(reviewSelector);
      review.focus({preventScroll:true});review.scrollIntoView({block:'center'});return;
    }else{
      focus('[data-field="'+pending.id+'"] input:not([disabled]), [data-field="'+pending.id+'"] select, [data-field="'+pending.id+'"] .move:not([disabled])');
    }
    main.querySelector('#mission-message').scrollIntoView({block:'nearest'});
  }
  main.addEventListener('submit',async event=>{
    if(event.target.id!=='access-form'&&(!vault||!state))return;
    event.preventDefault();
    if(event.target.id==='ml-search'&&window.NCRShop&&granted&&view==='mission'){
      const next=activity.act(activityContext(),{shop:'search',value:main.querySelector('#ml-query').value});
      save();render();focus(next);return;
    }
    if(event.target.id==='access-form'){
      const token=stage, input=main.querySelector('#code'), feedback=main.querySelector('#code-error'), submit=event.submitter;
      if(submit)submit.disabled=true;
      try{
        const bytes=new TextEncoder().encode(access.salt+':'+input.value);
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
        if(token!==stage||!input.isConnected)return;
        if(hash!==access.hashes[game.year]){feedback.textContent='Ce code ne correspond pas à la '+year+'.';input.focus();return;}
        try{sessionStorage.setItem('ncr.class.access',JSON.stringify({year:game.year,hash}));}catch{classVerifiedInMemory=true;}
        enter();return;
      }catch{feedback.textContent='La vérification nécessite HTTPS ou une ouverture locale dans un navigateur récent.';}
      finally{if(submit)submit.disabled=false;}
    }
    if(event.target.id==='start-form'){
      state.pseudo=main.querySelector('#pseudo').value.trim();state.started=true;save();
      navigate(resumeView());
    }
    if(event.target.id==='mission-form')validateMission();
    if(event.target.id==='report-form'&&core.canReport(game,state)){
      state.reportReady=true;state.completedAt=state.completedAt||new Date().toISOString();save();main.querySelector('#feedback-content').innerHTML=feedback();
      const heading=main.querySelector('#feedback-heading');heading.focus();heading.scrollIntoView({block:'start'});
    }
  });
  main.addEventListener('input',event=>{
    if(!vault||!state)return;
    const target=event.target, id=target.dataset.question;
    if(target.id==='pseudo'){state.pseudo=target.value;save();return;}
    if(view==='mission' && activity?.recordInput?.(activityContext(),target)){save();return;}
    if(target.id==='ml-divider'&&window.NCRShop){
      work.proofPosition=target.value;activity.moveDivider(target);save();return;
    }
    if(id&&questions[id]){
      drafts[id]=questions[id].type==='evidence'?Array.from(main.querySelectorAll('[data-question="'+id+'"]:checked'),x=>x.value).join(','):target.value;
      save();
    }
    if(target.id==='mission-note'){notes[current().id]=target.value;save();}
    if(target.id==='report-text'){state.report=target.value;reportChanged();}
    if(target.dataset.review!==undefined){
      const i=Number(target.dataset.review);
      state.criteria=target.checked?[...new Set([...state.criteria,i])]:state.criteria.filter(x=>x!==i);
      reportChanged();
    }
  });
  main.addEventListener('change',event=>{
    if(window.NCRShop&&event.target.id==='ml-divider')save();
  });
  main.addEventListener('toggle',event=>{
    const id=event.target.dataset?.feedback;if(!id)return;
    if(event.target.open)feedbackExpanded.add(id);else feedbackExpanded.delete(id);
  },true);
  main.addEventListener('click',event=>{
    const target=event.target.closest('button');
    if(!target||!vault||!state||target.disabled)return;
    if(activity && view==='mission' && (target.dataset.master || target.dataset.fc || target.dataset.ana || target.dataset.bois || target.dataset.atelier || target.dataset.shop || target.dataset.territory || target.dataset.enquete || target.dataset.stock || target.dataset.cash)){
      const next=activity.act(activityContext(),target.dataset);
      if(!next)return;
      message='';if(!target.dataset.master)openDocument=null;save();render();
      const repairedArea=next==='#ml-fee-area'||next==='#ml-case-area';
      focus(next,Boolean(target.dataset.master || target.dataset.fc || target.dataset.ana || target.dataset.bois || target.dataset.enquete || target.dataset.stock || target.dataset.cash || repairedArea));return;
    }
    if(target.dataset.scene){
      const {scene:kind,value}=target.dataset;
      scene.act(work,kind,value);save();
      const surface=main.querySelector('#working-scene');
      surface.innerHTML=scene.render(game,current(),state,work);
      surface.dataset.effect=kind;
      const next=Array.from(main.querySelectorAll('[data-scene]')).find(b=>b.dataset.scene===kind&&b.dataset.value===value);
      (next||main.querySelector('[data-scene]'))?.focus({preventScroll:true});return;
    }
    const {action,id,index:position}=target.dataset;
    if(action==='document'){
      const i=Number(position);
      openDocument=openDocument===i?null:i;
      if(openDocument!==null)evidence.add(current().id+'-'+i);
      save();render();
      focus(window.NCRStudio && openDocument!==null?'#object-sheet':'[data-action="document"][data-index="'+i+'"]');return;
    }
    if(action==='pin-document'&&openDocument!==null){
      const id=current().id+'-'+openDocument;
      if(pins.has(id))pins.delete(id);else pins.add(id);
      save();render();focus('[data-action="pin-document"]');return;
    }
    if(action==='mission'||action==='next'){
      const next=action==='next'?index+1:Number(position);
      if(core.unlocked(game,state,next)){
        if(window.NCRStudio){work.atelierPanel='room';work.atelierNotice='';}
        if(window.NCRShop)activity.startMission(work,next);
        state.mission=index=next;save();navigate('mission');
      }
      return;
    }
    if(action==='report'){if(core.coreDone(game,state))navigate('report');return;}
    if(action==='pdf'){pdf(target);return;}
    if(action==='text'&&state.reportReady){download(new Blob(['\ufeff'+fullText()],{type:'text/plain;charset=utf-8'}),'txt');return;}
    if(action==='reset'&&window.confirm('Effacer ta progression pour cette séance sur ce navigateur ?')){
      window.NCRShop?.prepareSaved?.();
      state=core.fresh(game);work={};drafts={};hints={};notes={};evidence.clear();pins.clear();feedbackExpanded.clear();index=0;save();navigate('entry');return;
    }
    const q=questions[id];
    if(!q||core.done(state.answers[id]))return;
    if(action==='move'){
      const slot=Number(position), next=slot+Number(target.dataset.delta), list=valueOf(q).split(',');
      if(next<0||next>=list.length)return;
      [list[slot],list[next]]=[list[next],list[slot]];
      drafts[id]=list.join(',');save();render();
      focus('[data-id="'+id+'"][data-index="'+next+'"]:not([disabled])');
    }
    if(action==='hint'){
      hints[id]=Math.min(q.hints.length,(hints[id]||0)+1);
      state.answers[id].hintUsed=true;save();render();
      focus('[data-field="'+id+'"] input, [data-field="'+id+'"] select, [data-field="'+id+'"] .move:not([disabled]), [data-field="'+id+'"] [tabindex="-1"]');
    }
    if(action==='solution'&&state.answers[id].attempts>=2){
      state.answers[id]=core.solve(q,state.answers[id]);
      save();render();focus('.session-actions button');
    }
  });
  document.addEventListener('click',event=>{
    const anchor=event.target.closest('a[href]');
    if(!anchor||(!vault&&!releaseGate&&view!=='locked')||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||anchor.download||anchor.target==='_blank')return;
    const target=new URL(anchor.href,location.href);
    if(target.origin!==location.origin||target.pathname===location.pathname&&target.search===location.search)return;
    event.preventDefault();clearPrivate();closing.then(()=>location.assign(target.href));
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)enter();});
  enter();
})();
