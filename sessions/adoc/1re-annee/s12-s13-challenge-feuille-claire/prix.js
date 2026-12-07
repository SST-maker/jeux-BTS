/* Dossier B · Feuille Claire, ADOC 1re année. Les deux montants du relevé
   et le montant HT du projet sont trois informations distinctes. */
(function (root) {
  'use strict';
  const {mission, number, choice} = root.NCRWorkbench;
  const missions = [
    mission('offres','Enquêter sur l’écart de prix',7,'feuille',
      'Le comptoir envisage de s’aligner sur le concurrent. Examine ce que les clients achètent de chaque côté.',
      [
        ['Relevé commercial','Feuille Claire vend son coffret cadeau 24 € TTC avec un conseil. Le coffret concurrent est relevé à 19 €, sans conseil. Le dossier ne précise pas la base fiscale de ce relevé concurrent.'],
        ['Observations au comptoir','Deux clients disent avoir besoin d’aide pour choisir un cadeau. Le coût du coffret Feuille Claire n’a pas été communiqué. Aucune baisse de prix n’a été validée.']
      ],
      [number('fc-ecart','Quel écart lis-tu entre les deux montants relevés ?',5,'€',
        ['Relis les deux prix sur les fiches commerciales.','Soustrais le montant du concurrent au prix actuel de Feuille Claire.'],
        '24 − 19 = 5 € d’écart entre les montants relevés. Les prestations diffèrent et la base du relevé concurrent reste à vérifier. Cet écart ne mesure ni la marge ni le montant que les clients paieraient pour le conseil.')],
      {skill:'Comparer prix et valeur perçue',action:'Relier l’écart de prix aux services et aux preuves à réunir.'}),
    mission('affiche','Reprendre l’affiche avant le tirage',8,'feuille',
      'La vitrine attend un bon à tirer. Examine le projet comme le verrait un client, puis prépare ta décision pour l’équipe.',
      [
        ['Note de préparation du tirage','Le projet prévu pour la vitrine porte « 20 € ». Dans le document de préparation, ce montant est hors taxes. Le taux applicable au coffret n’est pas fourni.'],
        ['Transmission aux vendeurs','Les vendeurs ignorent les conditions de l’offre. L’offre actuelle documentée est le coffret à 24 € TTC, conseil inclus. Aucune nouvelle offre ni baisse n’a été approuvée.']
      ],
      [choice('fc-diffusion','La direction envisage encore de baisser le prix. Quelle suite lui proposes-tu ?',[
        'Lancer la baisse dès que l’affiche est plus claire.',
        'Chiffrer le coût et la marge, examiner la demande et comparer des offres équivalentes avant de trancher.',
        'Déduire le taux de TVA du rapport entre 20 € et 24 € pour calculer un nouveau prix.'
      ],1,['Sépare la correction de l’information en vitrine de la décision sur le tarif.','Identifie ce qui relève de la rentabilité, des clients et des alternatives.'],
      'L’affiche peut être retirée ou repréparée immédiatement. Pour décider un nouveau tarif, il faut le coût du coffret, la sensibilité de la cible et des offres comparables. Les 24 € TTC décrivent l’offre actuelle ; ils ne sont pas la conversion fiscale établie des 20 € HT.')],
      {skill:'Rectifier l’information client',action:'Préparer un BAT et formaliser les vérifications avant diffusion.'})
  ];

  const offers = [
    {id:'maison',label:'Feuille Claire',type:'Fiche de vente',price:'24 € TTC',service:'Conseil inclus',note:'Le client peut être accompagné pour choisir son cadeau.'},
    {id:'concurrent',label:'Coffret concurrent',type:'Relevé concurrent',price:'19 €',service:'Sans conseil',note:'Le relevé indique un prix et le service absent. Il ne précise pas la base fiscale.'}
  ];
  const axes = {marge:'Coûts et marge',demande:'Demande',concurrence:'Concurrence'};
  const slips = [
    {id:'clients',title:'Retours du comptoir',fact:'Deux clients souhaitent être aidés pour choisir un cadeau.',axis:'demande',
      feedback:'Ces deux retours justifient d’étudier la valeur du conseil et la sensibilité au prix de la cible. Ils ne mesurent pas toute la demande.'},
    {id:'releve',title:'Relevé concurrent',fact:'Le coffret relevé à 19 € est vendu sans conseil.',axis:'concurrence',
      feedback:'Vérifie la base du prix et compare les prestations et les conditions à périmètre équivalent.'},
    {id:'cout',title:'Dossier de gestion',fact:'Le coût du coffret n’a pas été communiqué.',axis:'marge',
      feedback:'Demande le coût avant de chiffrer une marge. À coût inchangé, une baisse réduit la marge unitaire.'}
  ];
  const amounts = [
    {id:'actuel',label:'Reprendre l’offre actuelle à 24 € TTC',display:'24 € TTC',ok:true,feedback:'Tu reprends le prix TTC du coffret actuel, déjà documenté. Les conditions doivent encore être vérifiées avant le tirage.'},
    {id:'net',label:'Préciser « 20 € HT »',display:'20 € HT',ok:false,feedback:'Préciser « HT » révèle la base interne, mais ne donne pas au particulier le montant total qu’il doit payer. Le taux du dossier est inconnu.'},
    {id:'aligner',label:'S’aligner sur les 19 € du concurrent',display:'19 €',ok:false,feedback:'Le montant du concurrent ne valide pas une baisse chez Feuille Claire. Son offre n’inclut pas de conseil et le coût de ton coffret manque.'},
    {id:'attente',label:'Retirer le projet de la vitrine',display:'',ok:true,feedback:'Le projet est retiré. Fais vérifier le total TTC et les conditions avant de préparer une nouvelle affiche.'}
  ];
  const services = [
    {id:'conseil',label:'Indiquer « Conseil inclus pour choisir votre cadeau »',display:'Conseil inclus pour choisir votre cadeau',ok:true,feedback:'Cette mention explique ce que le client reçoit avec l’offre actuelle à 24 € TTC.'},
    {id:'omettre',label:'Garder uniquement le prix',display:'',ok:false,feedback:'Un prix seul masque la différence de prestation. Pour le projet d’offre actuelle, rends le conseil inclus lisible.'}
  ];
  const task = (c,action,key,label,options={}) =>
    '<button type="button" class="fp-'+(options.kind||'button')+'" data-fc="'+action+'" data-key="'+key+'"'+
    (options.pressed===undefined?'':' aria-pressed="'+options.pressed+'"')+(options.disabled?' disabled':'')+
    (options.id?' id="'+options.id+'"':'')+(options.controls?' aria-controls="'+options.controls+'"':'')+
    (options.aria?' aria-label="'+c.e(options.aria)+'"':'')+'>'+label+'</button>';
  const selector=(action,key)=>'[data-fc="'+action+'"][data-key="'+key+'"]';
  const member=(rows,id)=>rows.find(row=>row.id===id);
  const unique=(list,value)=>Array.from(new Set([...(Array.isArray(list)?list:[]),value]));
  const has=(array,value)=>Array.isArray(array)&&array.includes(value);
  const textValue=(work,key)=>typeof work[key]==='string'?work[key].trim():'';
  const validAngle=(key)=>Object.hasOwn(axes,key);
  const ticketPosition=(work,id)=>validAngle(work['pricePlace'+id])?work['pricePlace'+id]:'';
  const isDone=c=>root.NCRCore?.missionDone(c.m,c.state)===true;
  function capture(work,key,error){
    const count='priceCount'+key;
    if(!Number(work[count]))work['priceFirst'+key]=error?'non':'oui';
    work[count]=String((Number(work[count])||0)+1);
    if(error&&!work['priceError'+key])work['priceError'+key]=error;
  }
  function editor(c,id,key,title,help,done){
    return '<div class="fp-writing"><label for="'+id+'">'+title+'</label><p id="'+id+'-help">'+help+'</p><textarea rows="3" maxlength="500" id="'+id+'" aria-describedby="'+id+'-help"'+(done?' readonly':'')+'>'+c.e(c.work[key]||'')+'</textarea></div>';
  }
  function compare(c,done){
    const w=c.work;
    const cards=offers.map(offer=>{
      const open=has(w.priceRead,offer.id);
      return '<article class="fp-offer fp-offer-'+offer.id+'"><span class="fp-folio">'+offer.type+'</span><h3>'+offer.label+'</h3><div class="fp-ticket"><span>Prix relevé</span><strong>'+offer.price+'</strong></div>'+
        (open?'<div class="fp-open-offer" id="fp-offer-'+offer.id+'" tabindex="-1"><b>'+offer.service+'</b><p>'+offer.note+'</p></div>':
          task(c,'offre',offer.id,'Ouvrir la fiche <span aria-hidden="true">↗</span>',{aria:'Ouvrir la fiche '+offer.label,kind:'open'}))+'</article>';
    }).join('');
    const both=offers.every(o=>has(w.priceRead,o.id));
    let board='';
    if(both){
      const selected=member(slips,w.priceSelected);
      const pieces=slips.map(s=>{
        const position=ticketPosition(w,s.id);
        return task(c,'piece',s.id,'<span class="fp-evidence-title">'+s.title+'</span><span class="fp-fact">'+s.fact+'</span><small>'+ (position?'Classé · '+axes[position]:'À classer')+'</small>',
          {kind:'slip',pressed:selected===s,disabled:done});
      }).join('');
      const pockets=Object.entries(axes).map(([id,label])=>{
        const assigned=slips.filter(s=>ticketPosition(w,s.id)===id);
        return task(c,'classer',id,'<b>'+label+'</b><span>'+ (assigned.length?assigned.map(s=>s.title).join(' · '):'Dossier vide')+'</span>',
          {kind:'pocket',disabled:done,aria:(selected?'Classer « '+selected.title+' » dans ':'Dossier ')+label});
      }).join('');
      board='<section class="fp-sorting"><h3>Préparer la réunion tarifaire</h3><p>Prends une pièce de travail, puis range-la dans le dossier qu’elle éclaire.</p><div class="fp-slips">'+pieces+'</div>'+
        '<p class="fp-armed" id="fp-destination" tabindex="-1">'+(selected?'Pièce en main · '+selected.title+'. Choisis son dossier.':'Choisis une pièce à classer.')+'</p><div class="fp-pockets">'+pockets+'</div>'+
        (w.priceCompareMessage?'<p class="fp-result" id="fp-compare-note" tabindex="-1" role="status">'+c.e(w.priceCompareMessage)+'</p>':'')+'</section>'+
        editor(c,'fc-valeur','priceValue','Quelle valeur le conseil peut-il avoir pour la cible cadeau ?','Appuie ton interprétation sur un fait du comptoir et précise ce que ce fait ne permet pas de conclure.',done);
    }
    return '<section class="fp-desk" aria-label="Comparateur du coffret cadeau"><div class="fp-comptoir"><div><span class="fp-folio">Dossier B · Commerce</span><h3>Le comptoir cadeau</h3><p>Ouvre les deux fiches pour comparer le service associé à chaque prix.</p></div></div><div class="fp-offers">'+cards+'</div>'+board+'</section>';
  }

  const pen='<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m4 12-1 5 5-1L17 7l-4-4Z"/><path d="m11 5 4 4"/></svg>';

  function editableLine(c,key,label,value,done){
    const active=c.work.priceZone===key;
    const tools='<span class="fp-edit-handle">'+pen+(done?'Relire':active?'En édition':'Modifier')+'</span>';
    return task(c,'zone',key,'<span class="fp-line-label">'+label+'</span>'+tools+'<span class="fp-line-value">'+value+'</span>',{
      id:'fp-zone-'+key, kind:key==='montant'?'price-zone':'service-zone',pressed:active,controls:'fp-inspector',
      aria:(done?'Relire':'Modifier')+' le '+label.toLowerCase()+' · '+value
    });
  }

  function proofSheet(c,amount,service,customer,done){
    const withdrawn=amount?.id==='attente';
    const previous=member(amounts,c.work.priceDraftAmount);
    const amountValue=(withdrawn?previous:amount)?.display||'20 €';
    const serviceValue=service?.display||'';
    let paper;
    if(customer && withdrawn){
      paper='<div class="fp-empty-window"><span>Vitrine</span><b>Aucune affiche présentée</b><p>Cette épreuve reste à l’atelier.</p></div>';
    }else{
      const lines=customer?'<strong class="fp-visible-price">'+amountValue+'</strong>'+(serviceValue?'<span class="fp-visible-service">'+serviceValue+'</span>':''):
        editableLine(c,'montant','Prix',amountValue,done)+editableLine(c,'service','Service',serviceValue||'Ligne vide',done);
      paper='<div class="fp-poster'+(customer?' fp-clean-sheet':'')+(withdrawn?' fp-withdrawn':'')+'">'+
        '<div class="fp-rules" aria-hidden="true"><i></i><i></i><i></i></div><span class="fp-imprint">Feuille Claire</span><p class="fp-product">Le coffret<br><i>cadeau</i></p>'+
        '<div class="fp-lines">'+lines+'</div></div>';
    }
    const status=withdrawn?'Projet retiré · non diffusé':amount||service?'Épreuve modifiée · en attente de visa':'Projet initial · avant tirage';
    const toggle=task(c,'epreuve',customer?'atelier':'client',customer?'Revenir au montage':'Voir côté client',{kind:'proof-switch',pressed:customer});
    return '<figure class="fp-proof"><figcaption><strong>'+ (customer?'Vue client':withdrawn?'Brouillon retiré':'Épreuve de travail')+'</strong>'+toggle+'</figcaption><div class="fp-mat">'+paper+'</div><div class="fp-stamp">'+status+'</div></figure>';
  }

  function layerEditor(c,amount,service,customer,done){
    const w=c.work, active=w.priceZone, withdrawn=amount?.id==='attente';
    let box;
    if(customer){
      box='<h4>Regarde la vitrine en client</h4><p>'+(withdrawn?'Le support a été retiré. Tu peux revenir au montage pour reprendre ton projet.':'Quel montant comprends-tu ? Que reçoit-on pour ce prix ?')+'</p>';
    }else if(active!=='montant'&&active!=='service'){
      box='<h4>À toi de prendre le crayon</h4><p>Sur l’affiche, ouvre le cadre <b>Prix</b> ou le cadre <b>Service</b>. Les versions à essayer apparaîtront ici.</p>';
    }else{
      const price=active==='montant', current=price?(withdrawn?member(amounts,w.priceDraftAmount):amount):service, options=price?amounts.filter(a=>a.id!=='attente'):services;
      const value=price?(withdrawn?member(amounts,w.priceDraftAmount)?.display:current?.display)||'20 €':current?.display||'Ligne vide';
      box='<h4>'+ (price?'Modifier le prix':'Modifier le service')+'</h4><p>'+
        (price?'Compare le prix imprimé à la note de préparation du tirage, puis essaie une version.':
        'Relis la transmission aux vendeurs. Choisis ce que le client pourra lire sous le prix.')+'</p>'+
        '<div class="fp-swatch" id="fp-line-result" tabindex="-1" role="status"><small>'+ (withdrawn?'Sur le brouillon retiré':'Sur l’affiche')+'</small><b>'+value+'</b>'+
        (w.pricePosterMessage?'<span>'+c.e(w.pricePosterMessage)+'</span>':'')+'</div>'+
        '<div class="fp-tools" role="group" aria-label="Versions de la ligne '+(price?'prix':'service')+'">'+
        options.map(o=>task(c,active,o.id,o.label,{pressed:o===current,disabled:done})).join('')+'</div>'+
        '<div class="fp-edit-links"><a href="#fp-zone-'+(price?'service':'montant')+'">Retrouver '+(price?'le service':'le prix')+' sur l’affiche</a>'+
        (has(w.priceZones,'montant')&&has(w.priceZones,'service')?'<a href="#fp-transmission">Passer à la décision de tirage</a>':'')+'</div>';
    }
    return '<aside class="fp-inspector" id="fp-inspector" aria-label="'+(customer?'Lecture de la vitrine':'Réglages de l’affiche')+'" tabindex="-1">'+
      '<span class="fp-folio">'+(customer?'Depuis le trottoir':'Pupitre de correction')+'</span>'+box+'</aside>';
  }

  function poster(c,done){
    const w=c.work,amount=member(amounts,w.priceAmount), service=member(services,w.priceService);
    const customer=w.pricePreview==='oui',withdrawn=amount?.id==='attente',seenPrice=has(w.priceZones,'montant');
    const inspected=Number(seenPrice)+Number(has(w.priceZones,'service'));
    const visa=w.priceDestination==='visa';
    const reopen=task(c,'tirage','reprendre','Reprendre le brouillon',{kind:'decision-button',disabled:done});
    const requestVisa=task(c,'tirage','visa','Préparer la demande de visa',{kind:'decision-button',disabled:done||!seenPrice,pressed:visa});
    const withdraw=task(c,'montant','attente','Retirer le projet de la vitrine',{kind:'decision-button',disabled:done||!seenPrice});
    const decision=withdrawn?'<strong>Projet écarté du tirage</strong><span>La vitrine reste sans affiche.</span>':visa?
      '<strong>Demande de visa en préparation</strong><span>Le bon ci-dessous accompagne ton épreuve. La direction doit encore la vérifier.</span>':
      '<strong>'+ (amount||service?'Épreuve en préparation':'Projet initial')+'</strong><span>'+ (seenPrice?'Quel sort donnes-tu au projet ?':'Examine la zone Prix sur l’affiche pour décider.')+'</span>';
    return '<section class="fp-bat" aria-label="Atelier du bon à tirer"><header><div><span class="fp-folio">Atelier vitrine · Bon à tirer</span><h3>La table de montage</h3></div><span>'+inspected+' / 2 zones examinées</span></header>'+
      '<div class="fp-montage">'+proofSheet(c,amount,service,customer,done)+layerEditor(c,amount,service,customer,done)+'</div>'+
      '<section class="fp-destination" aria-labelledby="fp-transmission"><h4 id="fp-transmission" tabindex="-1">Décision de tirage</h4><div class="fp-decision-row"'+(withdrawn?' data-withdrawn':'')+'><p id="fp-decision-result" tabindex="-1" role="status">'+decision+'</p><div class="fp-decisions">'+ (withdrawn?reopen:requestVisa+withdraw)+'</div></div></section>'+
      '<fieldset class="fp-handoff"><legend id="fp-handoff-title" tabindex="-1">Bon de transmission avant diffusion</legend><p>Indique les actions à engager auprès de la direction et de l’équipe.</p><div>'+
      [['verifier','Demander le visa sur le total TTC et les conditions applicables'],['equipe','Transmettre les conditions confirmées aux vendeurs']].map(([id,label])=>task(c,'visa',id,(has(w.priceVisas,id)?'✓ ':'')+label,{pressed:has(w.priceVisas,id),disabled:done})).join('')+'</div></fieldset>'+
      editor(c,'fc-consigne','priceMemo','Ta consigne pour le rayon',withdrawn?'Explique le motif du retrait et ce que l’équipe doit obtenir pour préparer la prochaine affiche.':'Dis à l’équipe quel support utiliser, quand et sous quelles conditions.',done)+
      (done?'<details class="fp-correction"><summary>Relire la correction du BAT</summary><p>Le « 20 € » du projet vient d’une base HT. Le taux propre au coffret manque. Garde le projet hors diffusion, ou prépare une maquette pour l’offre connue à 24 € TTC avec conseil. La direction doit vérifier le total et les conditions. Les vendeurs doivent pouvoir les expliquer avant la mise en vitrine.</p></details>':'')+'</section>';
  }
  function act(c,data){
    const w=c.work,key=data.key,kind=data.fc;
    if(c.m.id==='offres'){
      if(kind==='offre'&&member(offers,key)){
        w.priceRead=unique(w.priceRead,key);
        return '#fp-offer-'+key;
      }
      if(isDone(c)||!offers.every(o=>has(w.priceRead,o.id)))return null;
      if(kind==='piece'&&member(slips,key)){
        w.priceSelected=key; w.priceCompareMessage='';
        return '#fp-destination';
      }
      if(kind==='classer'&&validAngle(key)){
        const slip=member(slips,w.priceSelected);
        if(!slip){w.priceCompareMessage='Prends d’abord une pièce sur la table.';return '#fp-compare-note';}
        const correct=key===slip.axis;
        const guided=!correct && Number(w['priceCount'+slip.id])>=1;
        const msg=correct?slip.feedback:guided?
          'Repère de classement · '+slip.feedback+' Reprends cette pièce et dépose-la dans « '+axes[slip.axis]+' ».':
          'Ce dossier porte sur « '+axes[key]+' ». Relis le fait « '+slip.fact+' » et cherche ce qu’il permet d’étudier.';
        if(guided)w['priceHelp'+slip.id]='oui';
        capture(w,slip.id,correct?'':msg);
        w['pricePlace'+slip.id]=key;
        w.priceCompareMessage=msg;
        w.priceSelected=correct?'':slip.id;
        return '#fp-compare-note';
      }
    }
    if(c.m.id!=='affiche')return null;
    if(kind==='epreuve'&&['client','atelier'].includes(key)){
      w.pricePreview=key==='client'?'oui':'non';
      return selector('epreuve',key==='client'?'atelier':'client');
    }
    if(kind==='zone'&&w.pricePreview!=='oui'&&['montant','service'].includes(key)){
      w.priceZones=unique(w.priceZones,key);w.priceZone=key;w.pricePosterMessage='';
      return '#fp-inspector';
    }
    if(isDone(c))return null;
    if(kind==='tirage' && key==='visa' && w.priceAmount!=='attente' && has(w.priceZones,'montant')){
      w.priceDestination='visa';
      return '#fp-handoff-title';
    }
    if(kind==='montant' && key==='attente'){
      if(!has(w.priceZones,'montant')||w.priceAmount==='attente')return null;
      w.priceDraftAmount=member(amounts,w.priceAmount)?.id||'';
      w.priceAmount='attente';w.priceDestination='';w.pricePosterMessage='';
      capture(w,kind,'');
      return '#fp-decision-result';
    }
    if(kind==='tirage' && key==='reprendre' && w.priceAmount==='attente'){
      const draft=member(amounts,w.priceDraftAmount);
      w.priceAmount=draft&&draft.id!=='attente'?draft.id:'';
      w.pricePreview='non';w.priceZone='montant';w.priceDestination='';w.pricePosterMessage='';
      return '#fp-inspector';
    }
    if(kind==='montant'||kind==='service'){
      const amount=kind==='montant', option=member(amount?amounts:services,key);
      if(!option||w.pricePreview==='oui'||w.priceZone!==kind)return null;
      const suspended=w.priceAmount==='attente';
      const stateKey=amount?(suspended?'priceDraftAmount':'priceAmount'):'priceService';
      if(!suspended && w[stateKey]!==key)capture(w,kind,option.ok?'':option.feedback);
      w[stateKey]=key;
      w.pricePosterMessage=suspended?'Le brouillon est modifié. Le projet reste retiré de la vitrine.':option.feedback;
      return '#fp-line-result';
    }
    if(kind==='visa'&&['verifier','equipe'].includes(key)){
      w.priceVisas=has(w.priceVisas,key)?w.priceVisas.filter(id=>id!==key):unique(w.priceVisas,key);
      return selector(kind,key);
    }
    return null;
  }
  function recordInput(c,element){
    if(isDone(c))return false;
    const valid=c.m.id==='offres'&&element.id==='fc-valeur'?'priceValue':c.m.id==='affiche'&&element.id==='fc-consigne'?'priceMemo':'';
    if(!valid)return false;
    c.work[valid]=element.value.slice(0,500);return true;
  }
  function requirement(c){
    const w=c.work;
    if(c.m.id==='offres'){
      if(!offers.every(o=>has(w.priceRead,o.id)))return 'Ouvre les deux fiches commerciales pour examiner les services.';
      const missing=slips.find(s=>ticketPosition(w,s.id)!==s.axis);
      if(missing)return 'Reprends la pièce « '+missing.title+' » et classe-la dans le dossier qu’elle éclaire.';
      return textValue(w,'priceValue')?'':'Écris ce que le conseil peut apporter et la limite de ton observation.';
    }
    if(c.m.id!=='affiche')return '';
    const amount=member(amounts,w.priceAmount);
    if(!amount)return 'Examine la zone du prix puis décide du sort du « 20 € ».';
    if(!amount.ok)return amount.feedback;
    if(!has(w.priceZones,'service'))return 'Examine aussi la zone du service sur l’affiche.';
    if(w.priceService!=='conseil'&&amount.id!=='attente')return 'Sur la maquette de l’offre actuelle, rends visible le conseil inclus.';
    if(!['verifier','equipe'].every(id=>has(w.priceVisas,id)))return 'Complète la transmission : demande le visa sur le total et les conditions, puis prépare l’information des vendeurs.';
    return textValue(w,'priceMemo')?'':'Rédige une consigne de diffusion ou de retrait pour ton équipe.';
  }
  function records(w,id){
    const list=id==='offres'?slips.map(s=>[s.id,'Classer la pièce « '+s.title+' »',s.feedback]):
      id==='affiche'?[['montant','Rectifier le montant de la vitrine','Retirer le projet HT ou reprendre le prix de l’offre documentée, sous réserve du visa.'],['service','Rendre le service inclus visible','Sur le BAT de l’offre actuelle, le conseil inclus doit être visible.']]:[];
    return list.filter(([key])=>Number(w['priceCount'+key])>0).map(([key,label,explanation])=>({
      id:'fc-act-'+key,label,attempts:Number(w['priceCount'+key]),firstError:w['priceError'+key]||'',firstCorrect:w['priceFirst'+key]?w['priceFirst'+key]==='oui':undefined,explanation,guided:false,hintUsed:w['priceHelp'+key]==='oui'
    }));
  }
  function trace(w,id){
    if(id==='offres'){
      const lines=[];
      for(const o of offers)if(has(w.priceRead,o.id))lines.push(o.label+' — '+o.price+', '+o.service.toLowerCase()+'.');
      for(const s of slips){const axis=ticketPosition(w,s.id);if(axis)lines.push(s.title+' → '+axes[axis]);}
      if(textValue(w,'priceValue'))lines.push('Valeur perçue et limite des observations — '+w.priceValue);
      return lines.join('\n');
    }
    if(id!=='affiche')return '';
    const a=member(amounts,w.priceAmount),s=member(services,w.priceService),lines=[];
    if(a)lines.push('BAT — '+a.label+(a.id==='attente'?' ; projet retiré.':' ; maquette non diffusée.'));
    if(s)lines.push((a?.id==='attente'?'Mention étudiée pour une future maquette':'Mention de service')+' — '+s.label+'.');
    if(has(w.priceVisas,'verifier'))lines.push('À faire vérifier — total TTC et conditions applicables.');
    if(has(w.priceVisas,'equipe'))lines.push('Équipe — transmettre les conditions confirmées aux vendeurs.');
    if(textValue(w,'priceMemo'))lines.push('Consigne au rayon — '+w.priceMemo);
    return lines.join('\n');
  }
  root.FCPrix={missions,act,recordInput,requirement,trace,records,render:(c,done)=>c.m.id==='offres'?compare(c,done):poster(c,done)};
})(window);
