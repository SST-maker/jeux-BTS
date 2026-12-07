/* Dossier A – examen du spécimen puis essai d'une nouvelle présentation. */
(function () {
  'use strict';
  const {mission,evidence,choice}=window.NCRWorkbench;
  const missions=[
    mission('objet','Examiner le coffret',7,'feuille',
      'Ouvre le spécimen, examine son étiquette puis pose une légende sur chacune des deux enveloppes du thé.',[
        ['Ordre de travail','Avant une nouvelle fabrication, le responsable te confie un exemplaire. Repère ce qui protège le thé, ce qui en facilite l’usage et ce qui aide à choisir le produit.'],
        ['Fiche du produit','Les feuilles de thé sont dans un sachet étanche placé dans une boîte cartonnée. Le couvercle facilite l’ouverture. L’étiquette présente la composition et les conseils d’usage.']
      ],[
        evidence('fcTech','Quels services techniques rends-tu en conservant ces deux enveloppes ?',[
          'Préserver les feuilles grâce au sachet étanche','Certifier la qualité du thé','Protéger le sachet pendant les manipulations et le transport','Aider le client à reconnaître la marque en rayon'
        ],[0,2],['Suis le thé du stockage jusqu’au transport.','Distingue la protection physique de ce que voit le client.'],
        'La fermeture du sachet contribue à la conservation. Le carton enveloppe et protège le sachet lors des manipulations. Aucune durée de conservation précise ni résistance chiffrée ne figure au dossier.'),
        evidence('fcCommerce','Quels effets de présentation peux-tu défendre auprès du responsable ?',[
          'Le décor et la présentation cadeau aident à distinguer le coffret','Le graphisme prouve une certification','Le couvercle garantit un prix supérieur','L’étiquette informe sur la composition et l’usage'
        ],[0,3],['Observe ce qui attire l’œil, puis ce qui permet à la cliente de choisir.','Une information et une promesse contrôlée ne jouent pas le même rôle.'],
        'L’aspect de la boîte différencie l’offre et peut servir le choix d’un cadeau. L’étiquette informe et peut rassurer. Le couvercle facilite aussi l’ouverture, ce qui relève de l’ergonomie.')
      ],{skill:'Fonctions du conditionnement et de l’emballage',action:'Appuie ton diagnostic sur ce que tu as manipulé.'}),
    mission('qualite','Mettre l’étiquette à l’épreuve',8,'feuille',
      'Prépare un exemplaire à soumettre au responsable. Choisis ce que tu gardes ou modifies, vérifie l’usage après ouverture et motive tes trois décisions.',[
        ['Retours des clientes','Une cliente trouve la boîte pratique pour offrir. Une autre ne retrouve pas facilement les conseils après avoir ouvert le coffret.'],
        ['Dossier de la mention','Le magasin a créé le logo « Qualité suprême ». Le fournisseur confirme uniquement la fonction de fermeture du sachet. Aucun rapport de certification du logo n’est fourni. Le responsable autorise un déplacement de texte et refuse toute fausse garantie indépendante.']
      ],[choice('fcCertification','Quelle conclusion peux-tu signer au sujet de « Qualité suprême » ?',[
        'La confirmation du fournisseur certifie le thé','Une appréciation du magasin ; toute certification annoncée exigerait un référentiel, un contrôle et un périmètre établis','Une garantie indépendante, car le signe ressemble à un label'
      ],1,['Qui a créé la mention ? Que couvre exactement la confirmation du fournisseur ?','Cherche dans le dossier les exigences évaluées et l’identité d’un organisme de contrôle.'],
      'La fermeture est le seul point confirmé par le fournisseur. Un graphisme de label et une appréciation interne n’attestent aucun contrôle indépendant. Pour soutenir une certification, il faudrait identifier le référentiel, l’organisme, le contrôle et le produit couvert.')],
      {skill:'Usage, qualité et loyauté des arguments',action:'Justifie la protection, la lisibilité et la mention de ton exemplaire par des faits du dossier.'})
  ];
  const pieces={
    boite:{name:'Boîte cartonnée',action:'Ouvrir la boîte',detail:'Sous le couvercle, le sachet est logé dans la boîte. Le couvercle se soulève facilement.'},
    sachet:{name:'Sachet de thé',action:'Examiner le sachet',detail:'Le sachet entoure directement les feuilles. Observe sa fermeture, puis compare son rôle à celui du carton.'},
    etiquette:{name:'Étiquette',action:'Retourner l’étiquette',detail:'Au verso figurent la composition et les conseils d’usage. Observe aussi la mention apposée sur la face avant.'}
  };
  const tags={condition:'Conditionnement',vente:'Emballage de vente'};
  const axes={
    protection:{title:'Protection du thé',instruction:'Choisis la construction du coffret.',options:{
      sachet:'Garder le sachet étanche et la boîte',ouverture:'Garder le sachet et le couvercle pratique',vrac:'Verser le thé directement dans le carton'
    },prompt:'Quel élément protèges-tu et pourquoi ?'},
    usage:{title:'Accès aux conseils',instruction:'Place les conseils là où la cliente pourra les retrouver.',options:{
      origine:'Garder l’emplacement initial',boite:'Imprimer sur une face conservée de la boîte',sachet:'Reporter les conseils sur le sachet conservé'
    },prompt:'À quel retour de cliente répond ton choix ?'},
    mention:{title:'Mention de qualité',instruction:'Choisis le texte de la prochaine étiquette.',options:{
      retire:'Retirer la mention',maison:'Préciser « Appréciation du magasin »',certifie:'Ajouter « Certifié par un organisme indépendant »'
    },prompt:'Quelle preuve as-tu et quelle affirmation permet-elle ?'}
  };
  const views={rayon:'En rayon',ouvert:'Après ouverture'};
  const keys=Object.keys;
  const has=(obj,key)=>Object.hasOwn(obj,key);
  function btn(action,key,body,attrs=''){return '<button type="button" data-fc="'+action+'" data-key="'+key+'" '+attrs+'>'+body+'</button>';}
  function selector(action,key){return '[data-fc="'+action+'"][data-key="'+key+'"]';}
  const readonly=c=>window.NCRCore?.missionDone(c.m,c.state)===true;
  const checkFields={
    objet:{stem:'fcCarte',id:'fcCartographie',label:'Légender le sachet et la boîte',explanation:'La première enveloppe est le sachet. Le carton qui l’entoure est l’emballage de vente.'},
    qualite:{stem:'fcBanc',id:'fcEpreuve',label:'Vérifier le prototype après ouverture',explanation:'Conserve la protection, place le conseil sur un support retrouvé après ouverture et rattache toute allégation à sa véritable preuve.'}
  };
  function checks(w){
    return Object.entries(checkFields).map(([mission,s])=>({
      mission,id:s.id,label:s.label,explanation:s.explanation,attempts:Number(w[s.stem+'Essais'])||0,
      firstCorrect:w[s.stem+'Premier']?w[s.stem+'Premier']==='oui':undefined,
      firstError:w[s.stem+'Erreur']||'',guided:w[s.stem+'Aide']==='oui',valid:w[s.stem+'Valide']==='oui'
    }));
  }
  function checkResult(w,id,error,guided=false){
    const s=checkFields[id].stem;
    if(!guided && !Number(w[s+'Essais']))w[s+'Premier']=error?'non':'oui';
    if(!guided)w[s+'Essais']=String((Number(w[s+'Essais'])||0)+1);
    if(error && !w[s+'Erreur'])w[s+'Erreur']=error;
    if(guided)w[s+'Aide']='oui';
    w[s+'Valide']=error?'':'oui';
    w[s+'Message']=error||checkFields[id].explanation;
  }
  function reset(w,id){const s=checkFields[id].stem;w[s+'Valide']='';w[s+'Message']='';}
  const cardKey=piece=>'fcTag'+piece;
  function tagIssue(w){
    if(w.fcTagboite!=='vente')return 'Reprends la boîte. Quand tu la retires, une enveloppe entoure encore le thé. Vérifie quelle légende tu lui as donnée.';
    if(w.fcTagsachet!=='condition')return 'Reprends le sachet. C’est sa fermeture que le thé rencontre en premier. Compare ta légende avec celle du carton.';
    return '';
  }
  function prototypeIssue(w){
    if(w.fcPickprotection==='vrac')return 'Au déballage, la protection apportée par le sachet a disparu. Le fournisseur n’a confirmé que sa fermeture. Revois la construction du coffret.';
    if(w.fcPickusage==='origine')return 'Une cliente signale déjà qu’elle perd l’accès aux conseils. Vérifie leur emplacement après ouverture et essaie un support conservé.';
    if(w.fcPickmention==='certifie')return 'Le magasin signerait une certification que le dossier ne documente pas. Confronte ta mention à l’objet exact de la confirmation du fournisseur.';
    return '';
  }
  function progressNote(w,id,done,e) {
    const s=checkFields[id].stem;
    const guide=!done&&w[s+'Valide']!=='oui'&&Number(w[s+'Essais'])>=2;
    return '<div class="fcp-check"><div role="status" tabindex="-1" id="fcp-check"'+(w[s+'Message']?' class="has-note"':'')+'>'+e(w[s+'Message']||'')+'</div>'+
      (guide?btn('pack-guide',id,'Appliquer un exemple expliqué','class="fcp-link"'):'')+'</div>';
  }
  function sticker(e,w,part){
    const name=w[cardKey(part)];
    return has(tags,name)?'<small class="fcp-sticker">'+e(tags[name])+'</small>':'';
  }
  function openBox(protection='',usage=''){
    const pouch=protection!=='vrac';
    // Coupe pédagogique de l'assemblage. Les données visuelles reprennent le spécimen.
    const label=(x,y)=>'<g transform="translate('+x+' '+y+') rotate(8)"><rect width="58" height="23" rx="2" fill="#fff9e8" stroke="#a89872"/><text x="29" y="15" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#304b38">Conseils</text></g>';
    return '<svg class="fcp-cutaway" viewBox="0 0 440 276" role="img" aria-label="'+
      (pouch?'Coffret ouvert avec le sachet à l’intérieur':'Projet de coffret ouvert sans sachet')+
      (usage==='boite'?', conseils sur la boîte':usage==='sachet'&&pouch?', conseils sur le sachet':'')+'">'+
      '<defs><linearGradient id="fcp-kraft" x2=".8" y2="1"><stop stop-color="#fff0c9"/><stop offset=".66" stop-color="#ddc99a"/><stop offset="1" stop-color="#b5a074"/></linearGradient>'+
      '<linearGradient id="fcp-vert"><stop stop-color="#334e3b"/><stop offset=".6" stop-color="#526c46"/><stop offset="1" stop-color="#203b2c"/></linearGradient>'+
      '<radialGradient id="fcp-light"><stop stop-color="#f8f5e8"/><stop offset="1" stop-color="#dcded0"/></radialGradient></defs>'+
      '<rect width="440" height="276" fill="url(#fcp-light)"/><ellipse cx="220" cy="238" rx="136" ry="14" fill="#263c2d" opacity=".13"/>'+
      '<path d="m168 107-6-58 141 19 8 62Z" fill="#d4bf96" stroke="#a79670"/><path d="m162 49 5-11 140 18-4 12Z" fill="#efe0b9"/>'+
      '<path d="m88 154 81-51 148 21-80 59Z" fill="#897955" stroke="#6d654a"/><path d="m95 153 76-44 130 17-66 48Z" fill="#b8a781"/>'+
      (pouch?'<g><path d="m154 160 3-87 7-14 82 9 5 11-8 96-49 4Z" fill="url(#fcp-kraft)" stroke="#ab9877"/><path d="m161 67 81 10m-82-6 85 10" stroke="#ab9973" fill="none"/><path d="m154 144 90 9-2 22-48 4-40-19Z" fill="url(#fcp-vert)"/><path d="m200 145 13-39m-8 22c-9-3-13-8-13-15 9 2 14 8 13 15Zm4-6c8-2 14-9 15-16-9 3-13 8-15 16Z" stroke="#869165" fill="#9d9f77"/>'+
        (usage==='sachet'?label(169,91):'')+'</g>':'<path d="m164 155 16-11 21 3 15-8 26 12-23 11Z" fill="#4b563a"/>')+
      '<path d="m88 154 149 25-1 70-148-27Z" fill="url(#fcp-kraft)" stroke="#ab9974"/><path d="m237 179 80-55-2 68-79 57Z" fill="#b6ac86" stroke="#998963"/>'+
      '<path d="m88 199 148 24v26l-148-27Z" fill="url(#fcp-vert)"/><path d="m236 223 79-55v24l-79 57Z" fill="#354f3c"/>'+
      (usage==='boite'?label(134,169):'<text x="111" y="180" transform="rotate(9 111 180)" fill="#3f563c" font-family="Georgia,serif" font-size="14">Feuille Claire</text>')+'</svg>';
  }
  function physicalObject(c,done){
    const w=c.work,e=c.e,selected=has(pieces,w.fcInspect)?w.fcInspect:'',picked=has(tags,w.fcTagPicked)?w.fcTagPicked:'';
    const seen=Object.keys(pieces).filter(k=>w['fcVued'+k]==='oui');
    const readyToCheck=!completeSpecimen(w);
    const allSeen=seen.length===3,valid=w.fcCarteValide==='oui';
    const nextPiece=keys(pieces).find(k=>!seen.includes(k));
    const stage=allSeen?'Légender le coffret':'Examiner les trois pièces';
    const feedback=picked?'Pose « '+tags[picked]+' » en choisissant la boîte ou le sachet sur la photo.':
      valid?'Ton classement est vérifié. Tu peux consigner tes conclusions.':
      readyToCheck?'Compare les deux légendes sur la photo, puis vérifie ton classement.':
      allSeen?'Prends une légende sous la photo, puis sélectionne sa place sur le coffret.':
      !seen.length?'Commence par ouvrir la boîte sur la photo. Tu peux aussi examiner les pièces dans l’ordre de ton choix.':
      'Examine les autres pièces sur la photo pour pouvoir légender le coffret.';
    const markers=keys(pieces).map((k,i)=>{
      const piece=pieces[k],target=picked&&k!=='etiquette',label=target?'Poser la légende sur '+piece.name.toLowerCase():piece.action;
      const icon=target?'＋':seen.includes(k)?'✓':String(i+1);
      const numbering='<span class="fcp-marker-icon" aria-hidden="true">'+icon+'</span>';
      const name={boite:'la boîte',sachet:'le sachet',etiquette:'l’étiquette'}[k];
      const compact=target?'Poser ici':{boite:'Ouvrir',sachet:'Examiner',etiquette:'Retourner'}[k];
      return btn('pack-piece',k,numbering+'<span class="fcp-marker-long">'+e(target?'Poser sur '+name:piece.action)+'</span><span class="fcp-marker-short" aria-hidden="true">'+compact+'<small>'+name+'</small></span>'+sticker(e,w,k),
        'id="fcp-piece-'+k+'" class="fcp-marker fcp-'+k+'" data-offer="'+(target?'target':nextPiece===k?'next':'')+'" aria-label="'+e(label)+'" aria-pressed="'+(selected===k)+'" '+(picked&&k==='etiquette'?'disabled':''));
    }).join('');
    const copy=selected?pieces[selected].detail:'Repère ce que chaque pièce permet à la cliente de faire avec le coffret.';
    let specimen='';
    if(selected==='etiquette')specimen='<div class="fcp-print-sample"><div class="fcp-sample-face"><i>Feuille Claire</i><strong>Qualité suprême</strong></div><div><small>Verso de l’étiquette</small><strong>Composition</strong><strong>Conseils d’usage</strong></div></div>';
    else if(selected==='boite')specimen=openBox();
    else if(selected)specimen='<div class="fcp-detail-photo detail-'+selected+'" role="img" aria-label="'+(selected==='boite'?'Détail du couvercle plié du carton':'Détail de la fermeture du sachet')+'"></div>';
    const labels=keys(tags).map(key=>btn('pack-tag',key,'<span aria-hidden="true">▤</span> '+e(tags[key]),'class="fcp-tag" aria-pressed="'+(picked===key)+'" '+(done||!allSeen?'disabled':''))).join('');
    const placed=['boite','sachet'].filter(k=>has(tags,w[cardKey(k)])).length;
    const tray='<div class="fcp-tray" id="fcp-legendes" tabindex="-1"'+(allSeen?'':' hidden')+'><div><strong>'+(picked?'Légende en main':'Légendes à poser')+'</strong><small>'+(picked?e(tags[picked]):placed+' / 2 posées')+'</small></div><div class="fcp-tags">'+labels+'</div></div>';
    const ledger=selected?'':'<ul class="fcp-ledger"><li><b>Boîte</b><span>Comment s’ouvre-t-elle ?</span></li><li><b>Sachet</b><span>Que remarques-tu à sa fermeture ?</span></li><li><b>Étiquette</b><span>Que lit-on sur chaque face ?</span></li></ul>';
    const goOn=nextPiece?'<a class="fcp-return" href="#fcp-piece-'+nextPiece+'">Repérer '+({boite:'la boîte',sachet:'le sachet',etiquette:'l’étiquette'}[nextPiece])+' sur la photo ↗</a>':
      readyToCheck?'':'<a class="fcp-return" href="#fcp-legendes">Choisir une légende ↓</a>';
    return '<section class="fcp fcp-exam" aria-label="Table d’examen du coffret"><div class="fcp-board"><header><span class="fcp-kicker">Table d’examen · Feuille Claire</span><h3>'+stage+'</h3><p>'+e(feedback)+'</p></header>'+
      '<div class="fcp-photo" id="fcp-specimen-photo" tabindex="-1" role="group" aria-label="Boîte, sachet et étiquette à manipuler"><img src="./coffret.webp" alt="Un sachet fermé et une boîte cartonnée à couvercle vert sur le comptoir de thé"><span class="fcp-printed-tag" aria-hidden="true">Feuille Claire</span>'+markers+'</div>'+tray+'</div>'+
      '<aside class="fcp-specimen" aria-label="Fiche d’observation"><div class="fcp-kicker">Carnet d’examen <span class="fcp-count">'+seen.length+' / 3</span></div><h3 id="fcp-detail" tabindex="-1">'+e(selected?pieces[selected].name:'Tes observations')+'</h3>'+specimen+'<p>'+e(copy)+'</p>'+ledger+
      (selected&&!done&&!valid?goOn:'')+
      (!done&&readyToCheck&&!valid?btn('pack-test','objet','Vérifier mes légendes','class="fcp-primary"'):'')+progressNote(w,'objet',done,e)+
      (valid?'<a class="fcp-return" href="#fc-conclusions">Consigner mes conclusions ↓</a>':'')+'</aside></section>';
  }
  function editZone(key,active,body){
    const title=axes[key].title;
    const pencil='<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"><path d="m3 13.5-.7 4.2 4.2-.8L16.8 6.6l-3.4-3.4Z"/><path d="m11.7 4.9 3.4 3.4"/></svg>';
    return btn('pack-axis',key,'<span class="fcp-tool-name">'+pencil+' '+title+'</span>'+body,
      'id="fcp-zone-'+key+'" class="fcp-edit fcp-edit-'+key+'" aria-controls="fcp-editor" aria-label="Modifier · '+title+'" aria-pressed="'+(key===active)+'"');
  }
  function preview(w,e,active){
    const open=w.fcView==='ouvert', seal=w.fcPickmention,usage=w.fcPickusage,protect=w.fcPickprotection;
    const stamp=seal==='retire'?'<span class="fcp-removed">Mention retirée</span>':seal==='maison'?'<span class="fcp-house">Appréciation du magasin</span>':
      '<span class="fcp-seal">'+(seal==='certifie'?'Certifié par un organisme indépendant':'Qualité suprême')+'</span>';
    const tip=usage==='boite'?'Sur la boîte conservée':usage==='sachet'?'Sur le sachet conservé':'Sur l’étiquette d’origine';
    const visible=!open||usage==='boite'||(usage==='sachet' && protect!=='vrac');
    const insert='<span class="fcp-insert'+(visible?'':' unavailable')+'"><b>'+ (visible?'Conseils d’usage':'Conseils à retrouver')+'</b><span>'+e(visible?tip:usage==='sachet'?'Le sachet choisi comme support a été retiré.':'Une cliente peine à les retrouver.')+'</span></span>';
    const state=protect==='vrac'?'Projet · sachet retiré':protect==='ouverture'?'Projet · sachet conservé et ouverture facile':protect==='sachet'?'Projet · sachet fermé dans sa boîte':'Sachet fermé dans sa boîte';
    const closedPhoto='<div class="fcp-shelf-photo'+(protect==='vrac'?' without-pouch':'')+'" role="img" aria-label="'+(protect==='vrac'?'Vue de la boîte de présentation':'Sachet et boîte présentés en rayon')+'"></div>';
    return '<figure class="fcp-proof" id="fcp-prototype" tabindex="-1" data-view="'+(open?'open':'closed')+'">'+
      '<div class="fcp-assembly">'+(open?openBox(protect,usage):closedPhoto)+editZone('protection',active,'')+'</div>'+
      '<div class="fcp-paper"><span class="fcp-proof-mode">'+(open?'Après ouverture':'Face de vente')+'</span><h4>Feuille Claire</h4><small>Coffret de thé</small>'+
      editZone('mention',active,stamp)+editZone('usage',active,insert)+'</div><figcaption>'+state+'</figcaption></figure>';
  }
  function quality(c,done){
    const w=c.work,e=c.e,active=has(axes,w.fcAxis)?w.fcAxis:'protection',axis=axes[active],current=w['fcPick'+active];
    const choices=keys(axes),open=w.fcView==='ouvert';
    const modes=keys(views).map(key=>btn('pack-view',key,key==='rayon'?'En rayon':open?'Après ouverture':'Ouvrir le coffret',
      'id="fcp-view-'+key+'" class="fcp-mode" aria-pressed="'+((w.fcView||'rayon')===key)+'"')).join('');
    const options=Object.entries(axis.options).map(([key,name])=>btn('pack-option',key,'<span class="fcp-option-radio" aria-hidden="true"></span>'+e(name),'class="fcp-opt" aria-pressed="'+(key===current)+'" '+(done?'disabled':''))).join('');
    const n=choices.filter(k=>w['fcPick'+k] && (w['fcWrite'+k]||'').trim()).length;
    const nextAxis=choices.find(k=>k!==active&&(!w['fcPick'+k]||!(w['fcWrite'+k]||'').trim()));
    const ready=completePrototype(w)==='',valid=w.fcBancValide==='oui';
    let next='';
    if(!done){
      if(nextAxis)next=btn('pack-next',nextAxis,'Continuer · '+axes[nextAxis].title+' →','class="fcp-next"');
      else if(current&&!ready)next='<a class="fcp-return" href="#fcp-view-ouvert">Tester le coffret après ouverture ↑</a>';
      if(ready&&!valid)next+=btn('pack-test','qualite','Contrôler le prototype','class="fcp-primary"');
    }
    return '<section class="fcp fcp-layout-quality" aria-label="Épreuve d’emballage"><div class="fcp-board"><header><span class="fcp-kicker">Atelier de fabrication · Feuille Claire</span><h3>Modifier le prototype</h3><p>Choisis une zone au crayon sur le coffret ou son étiquette. Essaie une modification, puis ouvre le coffret pour observer son effet.</p></header>'+
      '<div class="fcp-modes" role="group" aria-label="Situation d’usage">'+modes+'</div>'+preview(w,e,active)+'</div>'+
      '<section id="fcp-editor" class="fcp-specimen fcp-compose"><span class="fcp-kicker">Réglage du prototype</span><h3 id="fcp-axis-title" tabindex="-1">'+axis.title+'</h3>'+
      '<fieldset class="fcp-options"><legend>'+e(axis.instruction)+'</legend>'+options+'</fieldset><label for="fcp-reason">'+e(axis.prompt)+'</label><textarea id="fcp-reason" data-pack-write="'+active+'" rows="3" maxlength="420" '+(done?'readonly':'')+'>'+e(w['fcWrite'+active]||'')+'</textarea>'+
      '<div class="fcp-edit-footer"><small id="fcp-drafts">'+n+' / 3 décisions motivées</small><a class="fcp-return" href="#fcp-zone-'+active+'">Revoir sur le coffret ↑</a></div>'+
      next+progressNote(w,'qualite',done,e)+(valid?'<a id="fcp-to-findings" class="fcp-return" href="#fc-conclusions"'+(n===3?'':' hidden')+'>Consigner mes conclusions ↓</a>':'')+'</section></section>';
  }
  function completeSpecimen(w){
    const notSeen=keys(pieces).find(k=>w['fcVued'+k]!=='oui');
    if(notSeen)return 'Commence par examiner cette pièce du spécimen · '+pieces[notSeen].name.toLowerCase()+'.';
    if(!has(tags,w.fcTagboite)||!has(tags,w.fcTagsachet))return 'Prends les deux légendes, une à la fois, et pose-les sur les objets que tu as examinés.';
    return '';
  }
  function completePrototype(w){
    const missing=keys(axes).find(k=>!has(axes[k].options,w['fcPick'+k]));
    if(missing)return 'Choisis une intervention pour « '+axes[missing].title+' ».';
    return w.fcOpenSeen==='oui'?'':'Passe à la vue « Après ouverture » pour tester ta dernière version.';
  }
  function testWork(c,id,guided){
    const w=c.work,stem=checkFields[id].stem;
    if(guided){
      if(Number(w[stem+'Essais'])<2 || w[stem+'Valide']==='oui')return;
      if(id==='objet'){w.fcTagboite='vente';w.fcTagsachet='condition';w.fcTagPicked='';}
      else {w.fcPickprotection='sachet';w.fcPickusage='boite';w.fcPickmention='retire';w.fcView='ouvert';w.fcOpenSeen='oui';}
    } else {
      const needed=id==='objet'?completeSpecimen(w):completePrototype(w);
      if(needed){w[stem+'Message']=needed;return;}
      if(w[stem+'Valide']==='oui')return;
    }
    checkResult(w,id,id==='objet'?tagIssue(w):prototypeIssue(w),guided);
  }
  function act(c,data){
    const w=c.work,key=data.key,action=data.fc,done=readonly(c);
    if(c.m.id==='objet'){
      if(action==='pack-piece' && has(pieces,key)){
        w.fcInspect=key;w['fcVued'+key]='oui';
        if(!done && has(tags,w.fcTagPicked) && key!=='etiquette'){
          const other=key==='boite'?'sachet':'boite';
          if(w[cardKey(other)]===w.fcTagPicked)delete w[cardKey(other)];
          w[cardKey(key)]=w.fcTagPicked;w.fcTagPicked='';reset(w,'objet');
          return completeSpecimen(w)?'#fcp-legendes':selector('pack-test','objet');
        }
        return '#fcp-detail';
      }
      if(action==='pack-tag'&&!done && has(tags,key)){
        w.fcTagPicked=w.fcTagPicked===key?'':key;
        return w.fcTagPicked?'#fcp-specimen-photo':selector('pack-tag',key);
      }
    }
    if(c.m.id==='qualite'){
      if((action==='pack-axis'||action==='pack-next')&&has(axes,key)){w.fcAxis=key;return '#fcp-axis-title';}
      if(action==='pack-view'&&has(views,key)){
        w.fcView=key;if(key==='ouvert')w.fcOpenSeen='oui';
        return selector(action,key);
      }
      if(action==='pack-option'&&!done){
        const axis=has(axes,w.fcAxis)?w.fcAxis:'protection';
        if(!has(axes[axis].options,key))return null;
        if(w['fcPick'+axis]!==key){reset(w,'qualite');w.fcOpenSeen=w.fcView==='ouvert'?'oui':'';}
        w['fcPick'+axis]=key;
        return selector(action,key);
      }
    }
    if(!done && (action==='pack-test'||action==='pack-guide') && has(checkFields,key) && c.m.id===key){
      testWork(c,key,action==='pack-guide');return '#fcp-check';
    }
    return null;
  }
  function requirement(c){
    const w=c.work,id=c.m.id;
    if(!has(checkFields,id))return '';
    const needed=id==='objet'?completeSpecimen(w):completePrototype(w);
    if(needed)return needed;
    if(w[checkFields[id].stem+'Valide']!=='oui')return id==='objet'?'Vérifie tes légendes sur la table d’examen.':'Contrôle ton prototype et ajuste les points signalés.';
    if(id==='qualite'){
      const missing=keys(axes).find(k=>!(w['fcWrite'+k]||'').trim());
      if(missing)return 'Motive ta décision pour « '+axes[missing].title+' ».';
    }
    return '';
  }
  function recordInput(c,el){
    const key=el.dataset?.packWrite;
    if(c.m.id!=='qualite'||readonly(c)||!has(axes,key))return false;
    c.work['fcWrite'+key]=String(el.value).slice(0,420);
    const count=keys(axes).filter(k=>c.work['fcPick'+k] && (c.work['fcWrite'+k]||'').trim()).length;
    const counter=window.document?.getElementById('fcp-drafts');
    if(counter)counter.textContent=count+' / 3 décisions motivées';
    const next=window.document?.getElementById('fcp-to-findings');
    if(next)next.hidden=count!==3;
    return true;
  }
  function trace(w,id){
    if(!has(checkFields,id))return '';
    const lines=[];
    if(id==='objet'){
      for(const part of ['sachet','boite'])if(has(tags,w[cardKey(part)]))lines.push(pieces[part].name+' — '+tags[w[cardKey(part)]]);
    }else{
      for(const [key,axis] of Object.entries(axes)){
        const option=w['fcPick'+key],note=(w['fcWrite'+key]||'').trim();
        if(has(axis.options,option)||note)lines.push(axis.title+' — '+(axis.options[option]||'Choix à préciser')+(note?'\nJustification : '+note:''));
      }
    }
    const row=checks(w).find(x=>x.mission===id);
    if(row.attempts){lines.push('Contrôles du poste : '+row.attempts+(row.guided?' · exemple expliqué consulté':''));if(row.firstError)lines.push('Première difficulté : '+row.firstError);}
    return lines.join('\n');
  }
  window.FCPaquet={
    missions,act,requirement,recordInput,trace,
    records:(w,id)=>checks(w).filter(r=>r.mission===id),
    render:(c,done)=>c.m.id==='objet'?physicalObject(c,done):quality(c,done)
  };
})();
