/* Dossier Maison Lecture. The shared runner owns assessment, storage and export. */
(function () {
  'use strict';
  const opinions={
    publier:'Je le publierais',
    verifier:'Je demanderais une modification',
    reserve:'Je réserve mon avis'
  };
  const prompts={
    table:'Comment as-tu vérifié le total de ton tableau ?',
    bases:'Quand tu divises, qui comptes-tu au dénominateur ?',
    taux:'Après tes calculs, que réponds-tu au collègue qui compare 36 à 30 ?',
    preuve:'Quel constat peux-tu défendre ? Quelle explication reste à vérifier ?'
  };
  function opinion(work){
    return Object.hasOwn(opinions,work.avisInitial)?opinions[work.avisInitial]:'';
  }
  function remark(c){
    return c.e(c.game.missions[1].docs[0][1]);
  }
  function opening(c){
    return '<section class="eq-opening">'+
      '<div class="eq-file-photo"><span>Service études</span><b>Maison Lecture</b></div>'+
      '<div class="eq-incoming"><div class="eq-letterhead"><b>Maison Lecture</b><span>Projet de compte rendu</span></div>'+
      '<p class="eq-subject">Objet · Satisfaction lors du retrait des commandes</p>'+
      '<h1 id="session-heading" tabindex="-1">Peut-on publier ce commentaire ?</h1>'+
      '<blockquote>'+remark(c)+'</blockquote><p class="eq-signature">Extrait du rapport d’un collègue</p>'+
      '<p>Le responsable te confie le relevé de 100 répondants. Enregistre ton premier avis, puis ouvre le relevé pour le vérifier.</p>'+
      '<fieldset class="eq-opinions"><legend>Ta première impression</legend>'+
      Object.entries(opinions).map(([key,label])=>'<button type="button" data-enquete="avis" data-value="'+key+'">'+label+'</button>').join('')+
      '</fieldset></div></section>';
  }
  function needsOpening(c){
    if(c.m.id!=='table'||opinion(c.work))return false;
    // Leave an earlier investigation at the actual point reached by its author.
    return !c.m.questions.some(q=>c.state.answers[q.id].attempts||c.drafts[q.id])&&!c.notes.table&&!c.evidence.size;
  }
  function deskNav(c){
    return '<header class="eq-deskbar"><span><b>Maison Lecture</b><span class="eq-desk-divider"> / </span>Service études</span>'+
      '<details class="eq-nav"><summary>Étapes de l’enquête</summary>'+c.nav()+'</details></header>';
  }
  function moduleFor(c){return c.index<2?window.NCRTri:window.NCRContreEnquete;}
  function reviewNote(c,done){
    if(!prompts[c.m.id])return '';
    return '<div class="eq-note"><label for="mission-note">'+c.e(prompts[c.m.id])+'</label>'+
      '<textarea id="mission-note" rows="2" maxlength="650"'+(done?' readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea></div>';
  }
  function pieces(c){
    const open=c.work.piecesOuvertes===c.m.id;
    const items=c.m.docs.map(([title,body],i)=>{
      const key=c.m.id+'-'+i;
      return '<article><h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p>'+
        '<button type="button" data-enquete="epingler" data-value="'+i+'" aria-pressed="'+c.pins.has(key)+'">'+
        (c.pins.has(key)?'Retirer du carnet':'Épingler au carnet')+'</button></article>';
    }).join('');
    return '<section class="eq-pieces"><button class="eq-pieces-toggle" type="button" data-enquete="pieces" aria-expanded="'+open+
      '" aria-controls="eq-documents">Consulter les pièces de cette étape</button><div id="eq-documents"'+(open?'':' hidden')+'>'+items+'</div></section>';
  }
  function render(c){
    if(needsOpening(c))return deskNav(c)+opening(c);
    const done=window.NCRCore.missionDone(c.m,c.state);
    const next=c.index===c.game.missions.length-1;
    const filing=c.m.id==='table'&&!done&&Boolean(moduleFor(c).requirement(c));
    return '<div class="eq-desk">'+deskNav(c)+
      '<header class="eq-step"><div><p class="eq-step-count">Enquête · Étape '+(c.index+1)+' sur '+c.game.missions.length+'</p>'+
      '<h1 id="session-heading" tabindex="-1">'+c.e(c.m.title)+'</h1></div><p>'+c.e(c.m.brief)+'</p></header>'+
      '<form id="mission-form" class="eq-work" novalidate><div id="working-scene" tabindex="-1">'+moduleFor(c).render(c)+'</div>'+
      pieces(c)+(filing?'':reviewNote(c,done))+'<p class="form-message" id="mission-message" role="status">'+c.e(c.message)+'</p>'+
      '<div class="session-actions eq-actions"'+(filing?' hidden':'')+'>'+(done?c.button(next?'report':'next',next?'Rédiger le rapport rectificatif':'Passer à l’étape suivante'):
        '<button type="submit" class="btn">Vérifier mon travail</button>')+'</div></form></div>';
  }
  function act(c,data){
    if(data.enquete==='avis' && c.m.id==='table' && Object.hasOwn(opinions,data.value) && !opinion(c.work)){
      c.work.avisInitial=data.value;
      return '#session-heading';
    }
    if(data.enquete==='pieces'){
      const open=c.work.piecesOuvertes!==c.m.id;
      c.work.piecesOuvertes=open?c.m.id:'';
      if(open)c.m.docs.forEach((_,i)=>c.evidence.add(c.m.id+'-'+i));
      return '[data-enquete="pieces"]';
    }
    if(data.enquete==='epingler'){
      const i=Number(data.value);
      if(!Number.isInteger(i)||!c.m.docs[i])return null;
      const id=c.m.id+'-'+i;
      c.work.piecesOuvertes=c.m.id;c.evidence.add(id);
      if(c.pins.has(id))c.pins.delete(id);else c.pins.add(id);
      return '[data-enquete="epingler"][data-value="'+i+'"]';
    }
    return moduleFor(c).act(c,data);
  }
  function recordInput(c,target){
    const key=target.dataset.enqueteNote;
    if(c.m.id!=='suite'||!['experience','attentes'].includes(key)||window.NCRCore.missionDone(c.m,c.state))return false;
    c.work[key]=target.value.slice(0,500);
    return true;
  }
  function writtenTrace(work,missionId){
    if(missionId!=='suite'||typeof work.experience!=='string'||typeof work.attentes!=='string')return '';
    return [work.experience.trim(),work.attentes.trim()].filter(Boolean).join('\n');
  }
  function entry(html){
    return html.replace('session-entry illustrated','session-entry illustrated eq-entry')
      .replace('Ouvrir mon dossier','Examiner le rapport').replace('Reprendre mon dossier','Reprendre mon enquête')
      .replace('Prévois un brouillon et une calculatrice. Ta progression reste dans ce navigateur.','Tu peux quitter le dossier et le reprendre sur cet appareil.');
  }
  function report(c,html){
    const initial=opinion(c.work);
    if(initial){
      const filing=Number(c.work.triControles)>1?'<p>Tu as repris le classement de certains lots. Pour le refaire, lis d’abord la ligne d’âge, puis la colonne de satisfaction.</p>':'';
      const reminder='<aside class="eq-first-read"><strong>Ta première impression</strong><p>« '+c.e(initial)+' »</p>'+
        '<p>Quelle pièce a confirmé ou changé ton avis ? Qu’est-ce que le relevé permet de corriger ? Permet-il de connaître l’intention de l’auteur ?</p>'+filing+'</aside>';
      html=html.replace('<form class="session-sheet report-sheet" id="report-form">','<form class="session-sheet report-sheet" id="report-form">'+reminder);
    }
    return window.NCRContreEnquete.report(c,html);
  }
  function detailText(c){
    const start=opinion(c.work);
    return (start?['Première impression sur le rapport : '+start]:[])
      .concat(window.NCRTri.detailText(c),window.NCRContreEnquete.detailText(c));
  }
  window.NCREnquete={entry,render,act,recordInput,writtenTrace,report,detailText,
    assessment:window.NCRTri.assessment,
    detailLabel:'Carnet d’enquête de Maison Lecture',integratedDocuments:true,
    requirement:c=>moduleFor(c).requirement(c)};
})();
