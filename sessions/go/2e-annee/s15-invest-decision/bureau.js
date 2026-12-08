/* Équipement Local · bureau d’instruction des investissements */
(function (root) {
  'use strict';
  const core = root.NCRCore;
  const quotes = root.NCRInvestDevis;
  const committeeStatus = 'Rentabilité non établie — décision d’engagement en attente';
  const filing = new Set(['usage', 'nature', 'objectif']);
  const folderTitles = {
    usage:'Courrier à orienter', nature:'Dossiers d’actifs', objectif:'Mandats de la direction',
    instruction:'Pièces à consulter', comite:'Pièces du comité'
  };
  const fieldLabels = {usage:'Affecte la dépense', nature:'Classe l’investissement', objectif:'Enregistre l’objectif principal'};
  const receiptLabels = {usage:'Destination', nature:'Nature', objectif:'Objectif'};
  const pick = (c, q) => q.options.find(o => o.id === String(c.valueOf(q)));
  const primary = m => m.questions.filter(q => !q.proofFor);
  const proofOf = (m,q) => m.questions.find(p => p.proofFor === q.id);
  const complete = (c,q) => core.done(c.state.answers[q.id]);
  const completedMission = c => core.missionDone(c.m,c.state);
  const keyOf = (id, i) => id + '-' + i;
  const button = (action, attrs, label, style='') =>
    '<button type="button" data-master="'+action+'" '+attrs+' class="'+style+'">'+label+'</button>';
  const openKey = m => 'investPiece'+m.id;
  function openIndex(c) {
    const v = c.work[openKey(c.m)];
    if (typeof v !== 'string' || !/^\d+$/.test(v)) return -1;
    const i = Number(v);
    return c.m.docs[i] && c.evidence.has(keyOf(c.m.id,i)) ? i : -1;
  }
  function pair(c,index) {
    const q = primary(c.m).find(q => q.piece === index);
    return q ? [q,proofOf(c.m,q)] : [];
  }
  function filed(c,index) {
    const questions=pair(c,index);
    return questions.length === 2 && questions.every(q => q && complete(c,q));
  }
  function pendingIndex(c) {
    return c.m.docs.findIndex((_,i) => !filed(c,i));
  }
  function references(c) {
    const {m,e} = c, i = openIndex(c);
    const files = m.docs.map(([title],n) => {
      const seen = c.evidence.has(keyOf(m.id,n)), ready = filing.has(m.id) && filed(c,n);
      const meta = m.documentsMeta?.[n], ref = meta?.reference || String(n+1).padStart(2,'0');
      const attrs = 'data-index="'+n+'" aria-pressed="'+(n===i)+'" aria-controls="invest-file"';
      return button('open-piece',attrs,'<span class="iv-ref">'+e(ref)+'</span><span><strong>'+e(title)+'</strong><small>'+
        (ready?'Classée':seen?'Consultée':'À ouvrir')+'</small></span>','iv-file'+(ready?' is-filed':''));
    }).join('');
    return '<nav class="iv-inbox" aria-label="'+e(folderTitles[m.id])+'"><h2>'+e(folderTitles[m.id])+
      '</h2><div class="iv-files">'+files+'</div></nav>';
  }
  function keepDocument(c,n) {
    const pinned=c.pins.has(keyOf(c.m.id,n));
    return button('pin-piece','aria-pressed="'+pinned+'" id="invest-pin"',pinned?'Retirer le document du carnet':'Conserver le document au carnet','iv-pin');
  }
  function firstUnread(c) { return c.m.docs.findIndex((_,i)=>!c.evidence.has(keyOf(c.m.id,i))); }
  function openingCard(c) {
    const board=filing.has(c.m.id), pending=board?pendingIndex(c):firstUnread(c);
    const index=pending<0?0:pending;
    const steps=board?['Lis la pièce','Cite un fait','Classe la pièce']:
      c.m.id==='instruction'?['Compare les deux devis','Relève les manques du projet choisi','Prépare deux demandes']:
      ['Lis la proposition','Examine les preuves','Rédige ta réserve'];
    return '<section class="iv-launch" id="invest-file" aria-labelledby="invest-start-title"><div class="iv-launch-copy"><p class="iv-light-label">'+c.e(folderTitles[c.m.id])+
      '</p><h2 id="invest-start-title">'+(board?'Commence par cette pièce':c.m.id==='instruction'?'Examine les consultations fournisseurs':'Prépare la réunion du comité')+'</h2>'+
      '<ol class="iv-route">'+steps.map(label=>'<li>'+c.e(label)+'</li>').join('')+'</ol>'+
      button('start-piece','data-index="'+index+'"','Ouvrir « '+c.e(c.m.docs[index][0])+' »','btn iv-launch-btn')+
      '<p class="iv-free-order">Tu peux aussi ouvrir une autre pièce du dossier.</p></div></section>';
  }
  function documentPaper(c,n) {
    const {m,e} = c, [title,text] = m.docs[n];
    const meta=m.documentsMeta?.[n] || {};
    const lines = Array.isArray(meta.lines) ? meta.lines.filter(row=>Array.isArray(row)&&row.length===2) : [];
    if(m.id==='instruction' && n<2) return quotes.render(c,n)+'<div class="iv-keep">'+keepDocument(c,n)+'</div>';
    const illustrated=(m.id==='nature'||m.id==='objectif') && /^[ABCD]$/.test(meta.reference);
    const sketch=illustrated?'<img class="iv-sketch" src="./piece-'+meta.reference.toLowerCase()+'.svg" alt="" width="128" height="80">':'';
    return '<header class="iv-letterhead"><span>Équipement Local</span><span>'+e(meta.reference || 'Pièce '+(n+1))+'</span></header>'+
      '<div class="iv-paper-body">'+sketch+'<p class="iv-type">'+e(meta.kind || 'Document de travail')+'</p>'+
      '<h2 id="invest-doc-title" tabindex="-1">'+e(title)+'</h2><p class="iv-doc-text">'+e(text)+'</p>'+
      (lines.length ? '<dl class="iv-lines">'+lines.map(([l,v])=>'<div><dt>'+e(l)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>' : '')+
      (meta.pending ? '<p class="iv-pending">'+e(meta.pending)+'</p>' : '')+
      keepDocument(c,n)+'</div>';
  }
  function decisions(c,q,proof) {
    const current=pick(c,q), locked=complete(c,q), {e}=c;
    return '<fieldset class="'+(proof?'iv-extracts':'iv-trays')+'" data-field="'+q.id+'"><legend>'+
      (proof?'1 · Cite le fait qui justifie ton classement':'2 · '+fieldLabels[c.m.id])+'</legend>'+
      '<div class="iv-options">'+q.options.map(o=>button('answer','data-id="'+q.id+'" data-value="'+o.id+'" aria-pressed="'+
        (current?.id===o.id)+'" '+(locked?'disabled':''),'<span class="iv-choice-mark" aria-hidden="true">'+
        (current?.id===o.id?'✓':proof?'“':'↳')+'</span><span>'+e(o.label)+'</span>',proof?'iv-extract':'iv-tray')).join('')+'</div>'+
      '<div tabindex="-1" class="iv-mark">'+c.marker(q)+'</div></fieldset>';
  }
  function caseDesk(c) {
    const {m,e}=c, index=openIndex(c);
    if(index<0)return openingCard(c);
    const [q,p]=pair(c,index), ok=filed(c,index), last=completedMission(c);
    const nature = m.id==='objectif' && c.game.missions.find(stage=>stage.id==='nature');
    const previous = nature && primary(nature).find(item=>item.project===q.project);
    const classed = previous && complete(c,previous) ? pick(c,previous) : null;
    const parentEntry=classed ? '<p class="iv-prior">Registre des actifs · Projet '+e(q.project)+' · <b>'+e(classed.label)+'</b></p>' : '';
    const notice=c.work.investNoticeFor===keyOf(m.id,index)?c.work.investNotice:'';
    const hasFact=Boolean(pick(c,p)), hasCategory=Boolean(pick(c,q));
    const nextLabel=ok?'Pièce classée':!hasFact?'Cite un fait dans la pièce':!hasCategory?fieldLabels[m.id]:'Vérifie et classe la pièce';
    const nextIndex=pendingIndex(c);
    return '<section id="invest-file" class="iv-case" aria-label="Pièce ouverte"><div class="iv-taskline" aria-live="polite"><span>'+e(m.documentsMeta[index].reference)+'</span><b>'+e(nextLabel)+'</b></div><article class="iv-paper">'+
      documentPaper(c,index)+parentEntry+decisions(c,p,true)+'</article><div class="iv-file-action">'+decisions(c,q,false)+
      '<div class="iv-file-footer"><div class="iv-ticket"><span>'+receiptLabels[m.id]+'</span><strong>'+e(pick(c,q)?.label || 'À attribuer')+'</strong></div>'+
      '<p role="status" tabindex="-1" id="invest-piece-status">'+e(ok?'Pièce classée · Le fait et le classement sont enregistrés.':notice || '')+'</p>'+
      (ok ? (last?'':button('next-piece','','Ouvrir « '+e(m.docs[nextIndex][0])+' »','btn')) :
        button('file-piece','','Classer cette pièce','btn'))+'</div></div></section>';
  }
  function docShelf(c) {
    const i=openIndex(c);
    if(i<0)return openingCard(c);
    const missing=firstUnread(c), instruction=c.m.id==='instruction', chosen=checkProject(c.work.investProject);
    let onward='';
    if(!completedMission(c)){
      if(missing>=0){
        const label=instruction && i<2 && missing<2?'Comparer avec « ':'Ouvrir « ';
        onward=button('continue-doc','data-index="'+missing+'"',label+c.e(c.m.docs[missing][0])+' »','iv-continue');
      }else if(instruction && chosen && quotes.requirement(c,c.work.investProject)){
        const quoteIndex=c.work.investProject==='B'?0:1;
        if(i!==quoteIndex)onward=button('continue-doc','data-index="'+quoteIndex+'"','Annoter le devis '+c.work.investProject,'iv-continue');
      }else{
        const anchor=instruction?(chosen?'#invest-request-0':'#invest-requests'):'#invest-opinion';
        const label=instruction?(chosen?'Rédiger mes demandes':'Choisir le projet à instruire'):'Préparer ma position';
        onward='<a data-iv-request-start class="iv-continue" href="'+anchor+'">'+label+'</a>';
      }
    }
    return '<div id="invest-file"><article class="iv-paper">'+documentPaper(c,i)+'</article>'+
      (onward?'<div class="iv-onward">'+onward+'</div>':'')+'</div>';
  }
  function requestKey(project,slot,type='Question') {
    return 'invest'+project+(slot===0?'Premiere':'Seconde')+type;
  }
  function topicFor(m,w,project,slot) {
    return m.requestBank[project]?.find(t=>t.id===w[requestKey(project,slot,'Piste')]);
  }
  function checkProject(project) { return project==='B'||project==='C'; }
  function requestSupport(w,project,slot) {
    const confirmed=quotes.confirmed(w,project);
    const stored=w[requestKey(project,slot,'Appui')];
    // Never silently reassign a drafted request if the student edits the quotation afterwards.
    if(typeof stored==='string')return confirmed.includes(stored)?stored:'';
    if(w[requestKey(project,slot)])return '';
    return confirmed[slot] || '';
  }
  function requests(m,w) {
    const project=w.investProject;
    if(!checkProject(project))return [];
    return [0,1].map(i=>({text:String(w[requestKey(project,i)] || '').trim(),topic:topicFor(m,w,project,i),support:requestSupport(w,project,i)}));
  }
  const normalize=t=>t.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function requestPanel(c) {
    const {e,m,work:w}=c, project=w.investProject, chosen=checkProject(project), done=completedMission(c);
    let blocks='';
    if(chosen)blocks=[0,1].map(i=>{
      const selected=topicFor(m,w,project,i), label='Demande '+(i+1);
      const issues=quotes.confirmed(w,project), support=requestSupport(w,project,i);
      const source=issues.length?'<label class="iv-support-label" for="invest-support-'+i+'">Point de départ</label><select class="iv-support" id="invest-support-'+i+'" data-support-slot="'+i+'"'+(done?' disabled':'')+'>'+
        '<option value="">Autre vérification du projet</option>'+issues.map((name)=>'<option value="'+e(name)+'"'+(support===name?' selected':'')+'>'+e(name)+'</option>').join('')+'</select>':'';
      return '<section class="iv-request"><h4>'+label+'</h4>'+source+'<label for="invest-request-'+i+'">Que veux-tu vérifier, comment et pour décider de quoi ?</label>'+
        '<textarea id="invest-request-'+i+'" data-request-slot="'+i+'" rows="2" maxlength="450"'+(done?' readonly':'')+'>'+e(w[requestKey(project,i)]||'')+'</textarea>'+
        (selected?'<p class="iv-to">Piste retenue · '+e(selected.label)+(selected.source?' · '+e(selected.source):'')+'</p>':'')+
        (!done?'<details class="iv-help"><summary>Explorer les pistes du dossier '+project+'</summary><div class="iv-topics">'+m.requestBank[project].map(t=>
          button('select-topic','data-slot="'+i+'" data-topic="'+e(t.id)+'" aria-pressed="'+(t.id===selected?.id)+'"',e(t.label),'iv-topic')).join('')+'</div></details>':'')+'</section>';
    }).join('');
    const confirmed=chosen?quotes.confirmed(w,project):[];
    const evidence=chosen && confirmed.length ? '<div class="iv-evidence"><h4>Mes repères sur le devis '+project+'</h4><ul>'+confirmed.map(item=>'<li>'+e(item)+'</li>').join('')+'</ul></div>':'';
    const needed=chosen && !done && Boolean(quotes.requirement(c,project));
    const openQuote=needed?'<p class="iv-quote-link">'+button('continue-doc','data-index="'+(project==='B'?0:1)+'"','Relever deux informations manquantes sur le devis '+project,'iv-continue')+'</p>':'';
    return '<section class="iv-request-box" aria-labelledby="invest-requests"><div class="iv-panel-head"><p>Instruction du projet</p><h2 id="invest-requests" tabindex="-1">Choisis le projet à instruire</h2></div>'+
      '<div class="iv-panel-body"><p>Choisis le dossier que tu veux approfondir. Formule deux demandes différentes. Pour chacune, indique l’information recherchée, comment la vérifier et ce que sa réponse changerait pour ta décision.</p>'+
      '<div class="iv-projects" role="group" aria-label="Dossier à instruire">'+['B','C'].map(p=>button('choose-project','data-project="'+p+'" aria-pressed="'+
        (p===project)+'" '+(done?'disabled':''),'<b>'+p+'</b> '+e(c.game.projects[p].name),'iv-project')).join('')+'</div>'+
      (chosen?'<div id="invest-order" tabindex="-1">'+openQuote+evidence+
        '<h3>Mes demandes sur le dossier '+e(project)+'</h3><div class="iv-requests">'+blocks+'</div></div>':'')+'</div></section>';
  }
  function journalRows(c) {
    const {game,e}=c;
    const nature=game.missions.find(m=>m.id==='nature'), objectif=game.missions.find(m=>m.id==='objectif');
    return '<div class="iv-scroll" tabindex="0" role="region" aria-label="Registre des quatre projets"><table><thead><tr><th scope="col">Opération</th><th scope="col">Nature et justification</th><th scope="col">Objectif et fait retenu</th></tr></thead><tbody>'+
      ['A','B','C','D'].map(p=>{
        const row=[nature,objectif].map(m=>{
          const q=primary(m).find(q=>q.project===p), fact=proofOf(m,q);
          return '<td><b>'+e(complete(c,q)?pick(c,q)?.label:'À instruire')+'</b><small>'+e(complete(c,fact)?pick(c,fact)?.label:'')+'</small></td>';
        }).join('');
        return '<tr><th scope="row">'+p+' · '+e(game.projects[p].name)+'</th>'+row+'</tr>';
      }).join('')+'</tbody></table></div>';
  }
  function reportEvidence(c) {
    const m=c.game.missions.find(m=>m.id==='instruction'), w=c.work;
    return '<h3>Registre des opérations</h3>'+journalRows(c)+
      (checkProject(w.investProject)?'<h3>Mes demandes sur le projet '+w.investProject+'</h3><ol>'+
        requests(m,w).map(r=>'<li>'+(r.support?'<small>Repère du devis · '+c.e(r.support)+'</small>':'')+c.e(r.text)+'</li>').join('')+'</ol>'+
      (quotes.confirmed(w,w.investProject).length?'<p>Repères vérifiés sur le devis · '+c.e(quotes.confirmed(w,w.investProject).join(' · '))+'</p>':''):'');
  }
  function correctionBlocker(c) {
    if(completedMission(c))return '';
    const unread=firstUnread(c);
    if(unread>=0)return 'Consulte « '+c.m.docs[unread][0]+' » avant de corriger le contrôle.';
    return requirement(c);
  }
  function coachFields(c) {
    const blocker=correctionBlocker(c);
    let hasSolution=false;
    const fields=c.m.questions.map(q=>{
      const field=c.field(q);
      if(!field.includes('data-action="solution"'))return field;
      hasSolution=true;
      return field.replace('data-action="solution"','data-action="solution" data-master="guide-check"'+(blocker?' disabled':''));
    });
    return '<section class="iv-office-controls"><h2 id="invest-opinion" tabindex="-1">'+(c.m.id==='instruction'?'Vérifications avant engagement':'Répondre à la direction')+
      '</h2><div class="iv-questions">'+fields.join('')+'</div>'+
      (hasSolution?'<p class="iv-correction-note" role="status" id="invest-correction-note">'+c.e(blocker)+'</p>':'')+'</section>';
  }
  function updateGuidanceControls(c,target) {
    const scope=target.closest?.('#mission-form');
    if(!scope)return;
    const controls=scope.querySelectorAll('[data-master="guide-check"]');
    if(!controls.length)return;
    const blocker=correctionBlocker(c);
    for(const control of controls)control.disabled=Boolean(blocker);
    const note=scope.querySelector('#invest-correction-note');
    if(note && note.textContent!==blocker)note.textContent=blocker;
  }
  function notePanel(c) {
    return '<div class="iv-note"><label for="mission-note">Ta réserve à porter au comité</label><p id="iv-note-guide">'+c.e(c.m.notePrompt ||
      'Quel fait manquant empêche de confirmer le gain annoncé ?')+'</p><textarea id="mission-note" rows="3" maxlength="650" aria-describedby="iv-note-guide"'+
      (completedMission(c)?' readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea></div>';
  }
  function render(c) {
    const {m,e,index,game}=c, board=filing.has(m.id), done=completedMission(c);
    const count=m.docs.filter((_,i)=>board?filed(c,i):c.evidence.has(keyOf(m.id,i))).length;
    const fresh=openIndex(c)<0;
    const desk=board?caseDesk(c):docShelf(c);
    const shelf='<section class="iv-shelf" id="invest-shelf" tabindex="-1">'+references(c)+
      '<div class="iv-shelf-count"><span>'+count+' / '+m.docs.length+' pièces '+(board?'classées':'consultées')+'</span><progress aria-label="'+(board?'Pièces classées':'Pièces consultées')+'" max="'+m.docs.length+'" value="'+count+'"></progress></div></section>';
    const action=done?c.button(index===game.missions.length-1?'report':'next',index===game.missions.length-1?'Rédiger mon avis':'Passer au poste suivant'):
      (board?'':'<button type="submit" class="btn">'+(m.id==='instruction'?'Transmettre mes demandes':'Valider ma position')+'</button>');
    const backToFiles='<a href="#invest-shelf">Revenir aux pièces</a>';
    return '<article class="iv-work"><div class="iv-top"><details><summary>Mon parcours</summary>'+c.nav()+'</details><span>Poste '+(index+1)+' sur '+game.missions.length+' · '+m.minutes+' min</span></div>'+
      '<header class="iv-heading"><p>Équipement Local · Direction des investissements</p><h1 id="session-heading" tabindex="-1">'+e(m.title)+'</h1><p>'+e(m.brief)+'</p></header>'+
      '<form id="mission-form" tabindex="-1"><div id="working-scene" tabindex="-1"><div class="iv-desk'+(fresh?' iv-first':'')+'">'+
      (fresh?desk+shelf:shelf+desk)+'</div>'+
      (['nature','objectif'].includes(m.id)?'<details class="iv-registry"><summary>Relire mon tableau d’investissement</summary>'+journalRows(c)+'</details>':'')+
      (!board && (!fresh || c.work.investProject || c.notes[m.id] || done)?(m.id==='instruction'?requestPanel(c):'<details class="iv-registry"><summary>Consulter mon dossier préparatoire</summary>'+reportEvidence(c)+'</details>')+
        coachFields(c)+(m.id==='comite'?notePanel(c):''):'')+'</div>'+
      '<p role="status" id="mission-message" class="form-message">'+e(c.message)+'</p><div class="session-actions iv-actions">'+action+
      (!board && count<m.docs.length?backToFiles:'')+'</div></form></article>';
  }
  function requirement(c) {
    if(completedMission(c))return '';
    if(filing.has(c.m.id))return 'Ouvre et classe chaque pièce avec son fait déterminant.';
    if(c.m.id==='instruction'){
      if(!checkProject(c.work.investProject))return 'Choisis le dossier B ou C que tu souhaites approfondir.';
      const missing=quotes.requirement(c,c.work.investProject);
      if(missing)return missing;
      const [a,b]=requests(c.m,c.work);
      if(!normalize(a.text)||!normalize(b.text))return 'Formule deux demandes précises pour le dossier choisi.';
      if(normalize(a.text)===normalize(b.text))return 'Tes demandes sont identiques. La deuxième doit rechercher une autre information.';
    }
    if(c.m.id==='comite' && !c.notes.comite?.trim())return 'Ajoute ta réserve écrite avant de transmettre ta position.';
    return '';
  }
  function act(c,d) {
    const {m,work:w}=c;
    if(['open-piece','start-piece','continue-doc','next-piece'].includes(d.master)){
      const i=d.master==='next-piece'?pendingIndex(c):Number(d.index);
      if(!Number.isInteger(i)||i<0||!m.docs[i])return null;
      w[openKey(m)]=String(i);c.evidence.add(keyOf(m.id,i));
      return '#invest-doc-title';
    }
    const index=openIndex(c);
    if(typeof d.master==='string' && d.master.startsWith('quote-'))return quotes.act(c,d,index);
    if(d.master==='pin-piece'&&index!==-1){
      const id=keyOf(m.id,index);
      if(c.pins.has(id))c.pins.delete(id);else c.pins.add(id);
      return '#invest-pin';
    }
    if(completedMission(c))return null;
    if(filing.has(m.id)&&index>=0) {
      const [q,proof]=pair(c,index);
      if(d.master==='answer'){
        const edited=[q,proof].find(x=>x.id===d.id);
        if(!edited||complete(c,edited)||!edited.options.some(o=>o.id===d.value))return null;
        c.drafts[edited.id]=d.value;
        w.investNotice='';w.investNoticeFor='';
        return '[data-master="answer"][data-id="'+edited.id+'"][data-value="'+d.value+'"]';
      }
      if(d.master==='file-piece'){
        if(filed(c,index))return null;
        const missing=[proof,q].find(item=>!pick(c,item));
        w.investNoticeFor=keyOf(m.id,index);
        if(missing){
          w.investNotice=missing===proof?'Cite d’abord le fait qui justifie ton classement.':'Choisis le classement de cette pièce.';
          return '#invest-piece-status';
        }
        for(const item of [proof,q]){
          if(!complete(c,item))c.state.answers[item.id]=core.attempt(item,c.state.answers[item.id],c.valueOf(item));
        }
        w.investNotice=filed(c,index)?'Pièce classée.':complete(c,q)?'Le classement est juste. Reprends l’extrait qui le justifie.':
          complete(c,proof)?'Le fait est juste. Reprends le classement à partir de ce fait.':'Relis la pièce pour revoir le fait et le classement. Les indices sont disponibles.';
        return '#invest-piece-status';
      }
    }
    if((m.id==='instruction' || m.id==='comite') && d.master==='guide-check'){
      const q=m.questions.find(q=>q.id===d.id);
      if(!q || complete(c,q) || c.state.answers[q.id].attempts<2 || correctionBlocker(c))return null;
      c.state.answers[q.id]=core.solve(q,c.state.answers[q.id]);
      return '#invest-opinion';
    }
    if(m.id!=='instruction')return null;
    if(d.master==='choose-project' && checkProject(d.project)){
      w.investProject=d.project;
      if(quotes.requirement(c,d.project)){
        const n=d.project==='B'?0:1;
        w[openKey(m)]=String(n);c.evidence.add(keyOf(m.id,n));
        return '#invest-quote-instruction';
      }
      return '#invest-request-0';
    }
    if(d.master==='select-topic' && checkProject(w.investProject)){
      const slot=Number(d.slot);
      if(![0,1].includes(slot)||!m.requestBank[w.investProject].some(t=>t.id===d.topic))return null;
      w[requestKey(w.investProject,slot,'Piste')]=d.topic;return '#invest-request-'+slot;
    }
    return null;
  }
  function recordInput(c,target) {
    if(completedMission(c))return false;
    if(c.m.id==='comite' && target.id==='mission-note'){
      c.notes.comite=target.value;
      updateGuidanceControls(c,target);
      return true;
    }
    if(c.m.id!=='instruction'||!checkProject(c.work.investProject))return false;
    const project=c.work.investProject, supportSlot=target.dataset.supportSlot;
    if(supportSlot==='0'||supportSlot==='1'){
      if(target.value==='' || quotes.confirmed(c.work,project).includes(target.value))
        c.work[requestKey(project,Number(supportSlot),'Appui')]=target.value;
      return true;
    }
    const slot=target.dataset.requestSlot;
    if(slot!=='0'&&slot!=='1')return false;
    const key=requestKey(project,Number(slot),'Appui');
    if(c.work[key]===undefined)c.work[key]=requestSupport(c.work,project,Number(slot));
    c.work[requestKey(project,Number(slot))]=String(target.value).slice(0,450);
    updateGuidanceControls(c,target);
    return true;
  }
  function detailText(c) {
    const instruction=c.game.missions.find(m=>m.id==='instruction'),w=c.work;
    const lines=core.coreDone(c.game,c.state)?['État du dossier au terme de l’instruction : '+committeeStatus]:[];
    for(const m of c.game.missions.filter(m=>filing.has(m.id))){
      for(const q of primary(m)){
        const proof=proofOf(m,q);
        lines.push(m.docs[q.piece][0]+' — '+receiptLabels[m.id]+' : '+(pick(c,q)?.label||'À instruire')+'. Fait cité : '+(pick(c,proof)?.label||'Aucun')+'.');
      }
    }
    if(checkProject(w.investProject)){
      lines.push('Dossier instruit : '+w.investProject+' · '+c.game.projects[w.investProject].name);
      for(const project of ['B','C']){
        const inspection=quotes.trace(w,project);
        if(inspection)lines.push(inspection);
      }
      requests(instruction,w).forEach((r,i)=>lines.push('Demande '+(i+1)+' : '+r.text+(r.support?' — Repère du devis : '+r.support:'')+(r.topic?' — Piste : '+r.topic.label:'')));
    }
    return lines;
  }
  function writtenTrace(w,id) {
    if(id==='instruction' && checkProject(w.investProject))return 'Projet '+w.investProject+' — '+[0,1].map(i=>w[requestKey(w.investProject,i)]||'').join(' / ');
    return filing.has(id)?'Classement des pièces et faits retenus dans le registre.':'';
  }
  function report(c,base) {
    const status=core.coreDone(c.game,c.state)?'<section class="iv-status"><h3>État du dossier au terme de l’instruction</h3><p>'+committeeStatus+'</p></section>':'';
    const summary=status+'<details class="iv-registry"><summary>Relire mon registre et mes demandes</summary>'+reportEvidence(c)+
      (c.notes.comite?'<h3>Ma réserve au comité</h3><p>'+c.e(c.notes.comite)+'</p>':'')+'</details>';
    return '<div class="iv-report">'+base.replace('Un rapport en trois parties','Mon avis au comité en quatre phrases').replace('<label for="report-text">',summary+'<label for="report-text">')+'</div>';
  }
  root.NCRSessionActivity={
    entry:base=>'<div class="iv-entry">'+base.replace('Prévois un brouillon et une calculatrice.','Tu peux prendre des notes pendant l’étude.')+'</div>',
    render,act,recordInput,requirement,report,writtenTrace,detailText,detailLabel:'Registre des opérations et demandes du manageur',
    rememberView(w,view){if(view!=='report'&&view!=='mission')return false;w.investView=view;return true;},
    resumeView:c=>c.work.investView==='report'&&core.coreDone(c.game,c.state)?'report':(c.state.reportReady?'report':'mission'),
    afterFeedback:()=>'<details class="iv-registry"><summary>Relire deux recommandations possibles</summary><h3>Si la priorité est le volume</h3>'+
      '<p>J’instruirais la deuxième ligne si les volumes actuels limitent les commandes que nous pouvons servir. Je vérifierais la demande supplémentaire et la capacité des autres postes à suivre. Je demanderais un devis installé et les charges de personnel et de maintenance. La capacité technique annoncée ne suffit pas à garantir des ventes ni un résultat financier.</p>'+
      '<h3>Si la priorité est la préparation</h3><p>J’étudierais le logiciel si la préparation mobilise trop de temps. Je mesurerais le temps actuel sur un volume connu, puis je testerais les mêmes opérations avec le logiciel. Je vérifierais sa compatibilité et son coût complet, formation comprise. Tant que ces éléments manquent, je ne peux pas confirmer sa rentabilité.</p></details>'
  };
})(window);
