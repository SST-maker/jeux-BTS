/* Local storefront, repair bench and buyer journeys for ADOC 2A S07. */
(function () {
  'use strict';
  const indicator=window.NCRSession.missions.flatMap(m=>m.questions).find(q=>q.id==='indicateurs');
  const currentIndicator={...indicator};
  function prepareSaved(raw){
    // Keep the exact former question alongside a completed historical response.
    const previous=raw?.answers?.indicateurs;
    Object.assign(indicator,currentIndicator);
    if(NCRCore.done(previous)&&previous.value==='0,2,3'){
      Object.assign(indicator,{label:'Indicateurs · réponse archivée',answer:'0,2,3',
        items:['Abandons au passage du panier vers le compte',...currentIndicator.items.slice(1,4)],
        explanation:'Réponse conservée selon l’ancien corrigé. Pour suivre le départ décrit dans le dossier, observe les abandons à la livraison, après le compte.'});
    }
  }
  const names={base:'Mobile Essentiel',plus:'Mobile Plus'};
  function referencePhone(w){
    if(Object.hasOwn(names,w.customerPhone))return w.customerPhone;
    return Object.keys(names).find(id=>names[id]===w.adviceModel)||null;
  }
  const modelName=id=>id==='plus'?names.plus:names.base;
  // These two shop cards are fictional props. The S07 dossier specifies only the range relationship.
  const profiles={
    base:{screen:'6,1 pouces',storage:'128 Go',use:'Format compact à essayer d’une main.'},
    plus:{screen:'6,7 pouces',storage:'256 Go',use:'Grand écran pour lire un itinéraire, avec plus de place pour les photos.'}
  };
  const customer='« À pied, je dois pouvoir lire mon itinéraire et tenir mon téléphone d’une main. Quel modèle pourrais-je essayer en magasin ? »';
  function phoneDetails(id){
    const p=profiles[id==='plus'?'plus':'base'];
    return '<div class="ml-spec"><small>Modèle fictif</small><dl><div><dt>Écran</dt><dd>'+p.screen+'</dd></div><div><dt>Stockage</dt><dd>'+p.storage+'</dd></div></dl><p>'+p.use+'</p></div>';
  }
  function fitting(id){
    return id==='plus'?'Le plan est plus grand sur cet écran. Propose-lui de vérifier si elle peut aussi le tenir d’une main.':'Ce format privilégie la prise en main. Propose-lui d’ouvrir le plan pour vérifier si elle le lit confortablement.';
  }
  function caseResult(labelled,phone,cover){
    if(!labelled)return 'La fiche indique « Coque de protection », sans préciser pour quel téléphone. Pour le '+modelName(phone)+', la cliente ne peut donc pas savoir si elle convient.';
    if(phone===cover)return 'La fiche indique « Coque pour '+modelName(cover)+' ». Le modèle correspond à son téléphone : cette coque est compatible.';
    return 'Cette coque est prévue pour le '+modelName(cover)+'. La cliente a un '+modelName(phone)+' : cette coque est écartée.';
  }
  const photo=id=>id==='plus'?'plus.webp':'essentiel.webp';
  const steps=['Panier','Compte','Livraison','Validation','Paiement'];
  const chapters=['Du site au comptoir','Deux façons de conseiller','Enquête sur la livraison','Réparer les deux écrans','Rejouer la visite'];
  const objectives=[
    customer,
    'Pour ce nouvel essai, pars du Mobile Essentiel. Essaie sa coque et le modèle supérieur. Observe ce qui change dans le panier.',
    'Une cliente veut connaître ses frais avant de laisser ses coordonnées. Fais le trajet avec un compte fictif.',
    'Choisis où afficher les informations manquantes. Applique tes réglages, puis teste la fiche et le panier.',
    'Compare la boutique initiale et ta version corrigée. Vérifie aussi la continuité avec le comptoir.'
  ];
  const notePrompts=['Quel canal prépare l’achat, et où se conclut-il ?','Qu’est-ce qui change dans le panier pour chaque suggestion ?','Sur quel écran as-tu trouvé les conditions pour la première fois ? Donne un élément vu pendant ta visite.','Qu’as-tu changé sur la fiche et dans le panier ? Justifie chaque intervention.','À quelle étape la cliente du dossier est-elle partie ? Que suivrais-tu pour savoir si d’autres visites s’arrêtent à cet endroit ?'];
  const original={compat:'absent',fees:'delivery',store:'shown'};
  const expected={compat:'product',fees:'basket',store:'shown'};
  const btn=(action,label,cls='ml-btn',value='',extra='')=>'<button type="button" class="'+cls+'" data-shop="'+action+'" data-value="'+value+'" '+extra+'>'+label+'</button>';
  const selected=on=>'aria-pressed="'+Boolean(on)+'"';
  const valid=(c,id)=>NCRCore.done(c.state.answers[id]);
  const seen=(w,id)=>Array.isArray(w.testTrail)&&w.testTrail.includes(id);
  function log(w,id){if(!seen(w,id))w.testTrail=[...(w.testTrail||[]),id];}
  // Restore the previous edition's shopping bag and last open storefront screen.
  function restoreShop(c){
    const w=c.work;
    if(w.inquiryEdition!=='yes'){
      if(w.guideMission==='tunnel'){
        const old=Number(w.guideStep)||0;
        w.guideStep=String(old>=4?old-2:Math.min(1,old));
        w.guideResult='';
      }
      w.inquiryEdition='yes';
    }
    if(w.shopMigrated==='yes')return;
    if(w.shop&&!w.screen){
      const pages={catalogue:'catalog',fiche:'product',comparateur:'compare',magasin:'store',panier:'basket'};
      w.screen=pages[w.shop]||'catalog';
      if(w.accessory&&w.cart==='yes'&&w.cartModel===w.accessory)w.caseLine=w.accessory;
      if(c.index>=3)w.viewMode=w.preview==='avant'?'initial':'edited';
    }
    w.shopMigrated='yes';
  }
  function observation(c,kind,value){
    const key=(c.work.viewMode==='initial'||c.index<3?'initial':'edited')+kind;
    c.work[key]=value;
  }
  const clueCount=w=>w.inquiryHint==='second'?2:w.inquiryHint==='first'?1:0;
  function assessInquiry(game,state,w){
    const first=w.inquiryFirst||null, tries=Number(w.inquiryTries)||0, clues=clueCount(w);
    const found=w.inquiryDone==='yes'||(w.guideMission==='tunnel'&&Number(w.guideStep)>=2&&tries>0);
    const recorded=found||Boolean(first);
    const question={id:'releveLivraison',type:'choice',label:'Repérer le premier écran qui donne accès aux modalités',answer:'livraison',
      options:[['panier','Panier'],['compte','Compte'],['livraison','Livraison, modalités ouvertes'],['ferme','Livraison, rubrique encore fermée'],['validation','Validation'],['paiement','Paiement']].map(([id,label])=>({id,label})),
      explanation:'Le premier accès aux modalités se trouve à la livraison, après le compte. Ouvre la rubrique pour vérifier son contenu.'};
    const answer={status:found?'valid':recorded?'invalid':'pending',value:found?'livraison':first,firstValue:first,firstCorrect:first==='livraison',attempts:recorded?tries:0,hintUsed:recorded&&clues>0,solutionUsed:false};
    const ordering=state.answers.etapes;
    const observation=(found?'Repérage des frais : '+tries+' essai(s), '+clues+' indice(s).':recorded?'Repérage des frais en cours.':'Repérage des frais non documenté'+(tries||clues?' jusqu’à sa conclusion. '+tries+' relevé(s), '+clues+' indice(s) enregistré(s).':'.'))+
      ' Ordre des écrans : '+ordering.attempts+' essai(s)'+(ordering.solutionUsed?', correction consultée.':ordering.hintUsed?', avec indice.':'.');
    return {game:{...game,missions:game.missions.map(m=>m.id==='tunnel'?{...m,questions:[question,...m.questions],observation}:m)},
      state:{...state,answers:{...state.answers,releveLivraison:answer}}};
  }
  function inquiryTools(c,step){
    const w=c.work,found=w.inquiryDone==='yes'&&w.learningMode==='free';
    return '<div class="mlg-evidence" tabindex="-1" id="inquiry-clues">'+(w.cart==='yes'&&!found?btn('guide','Relever cet écran · '+step,'ml-action','identify'):'')+
      (!found&&clueCount(w)<2?btn('guide',clueCount(w)?'Un deuxième indice':'Un indice pour enquêter','ml-btn','clue'):'')+
      (clueCount(w)>0?'<p>Cherche une rubrique que la cliente peut ouvrir pour lire les conditions.</p>':'')+
      (clueCount(w)===2?'<p>Compare ce que tu trouves juste avant et juste après la création du compte fictif.</p>':'')+
      '<p id="inquiry-status" role="status" tabindex="-1">'+c.e(found?'Relevé consigné · Écran Livraison, après le compte.':w.inquiryFeedback||'')+'</p></div>';
  }
  function recordInquiry(w){
    const point=Number(w.checkout)||0;
    const id=point===2?(seen(w,'late')&&w.detailsOpen==='fees'?'livraison':'ferme'):['panier','compte','','validation','paiement'][point];
    if(w.inquiryDone==='yes'){
      if(id!=='livraison')w.inquiryFeedback='Retourne au premier écran où tu avais ouvert les conditions pour revoir ton relevé.';
      return id==='livraison';
    }
    // Earlier releases kept attempt counts without keeping the first proposed screen.
    if(!(Number(w.inquiryTries)>0))w.inquiryFirst=id;
    w.inquiryTries=String((Number(w.inquiryTries)||0)+1);
    if(id==='livraison'){w.inquiryDone='yes';w.inquiryFeedback='Relevé consigné · Écran Livraison, après le compte.';return true;}
    w.inquiryFeedback=point<2?'Tu peux avancer dans la commande. Sur cet écran, quelle rubrique peux-tu réellement ouvrir pour lire les conditions ?':
      point>2?'Les conditions sont visibles ici. Reviens en arrière pour vérifier si elles étaient déjà accessibles.':'Ouvre la rubrique de cet écran pour vérifier ce qu’elle contient, puis relève ton observation.';
    return false;
  }
  function detailText(c){
    const w=c.work;
    const observations=[['Modèle de la coque','Case'],['Modalités au panier','Fees']].filter(([,k])=>w['initial'+k]||w['edited'+k]).map(([label,k])=>
      label+' · Version initiale : '+(w['initial'+k]||'À tester')+' · Ma version : '+(w['edited'+k]||'À tester'));
    if(w.inquiryTries)observations.push('Enquête sur la livraison · '+w.inquiryTries+' relevé(s) proposé(s) · '+(w.inquiryHint==='second'?2:w.inquiryHint?1:0)+' indice(s) consulté(s).');
    if(w.recheckPhone)observations.push('Nouvel essai web-to-store sur dossier repris · '+modelName(w.recheckPhone));
    if(w.adviceTest&&w.adviceModel)observations.unshift('Essai au comptoir · '+w.adviceModel+' · '+w.adviceTest);
    return observations;
  }
  function journal(c){
    const w=c.work, labels={Case:'Modèle de la coque',Fees:'Modalités avant le compte'};
    const rows=Object.entries(labels).filter(([k])=>w['initial'+k]||w['edited'+k]);
    if(!rows.length)return '';
    return '<details class="ml-book"><summary>Mes essais en boutique</summary><dl class="ml-journal">'+rows.map(([k,label])=>
      '<dt>'+label+'</dt><dd><b>Version initiale</b> '+c.e(w['initial'+k]||'À tester')+'</dd><dd><b>Ma version</b> '+c.e(w['edited'+k]||'À tester')+'</dd>').join('')+'</dl></details>';
  }
  const page=c=>c.work.screen||(['catalog','product','product','editor','product'][c.index]);
  function startMission(w,i){
    // This separate sales exercise compares adding and replacing the same reference phone.
    if(i===1)w.model='base';
    w.screen=['catalog','product','product','editor','product'][i];w.shopPanel='shop';w.checkout='0';
    w.shopNotice='';w.detailsOpen='';w.viewMode=i===3?'edited':'initial';
  }
  function settings(c){
    if(c.index<3||c.work.viewMode==='initial')return original;
    if(valid(c,'correctifs'))return expected;
    return {compat:c.work.liveCompat||original.compat,fees:c.work.liveFees||original.fees,store:c.work.liveStore||original.store};
  }
  function editValues(w){
    return {compat:w.editCompat||w.liveCompat||original.compat,fees:w.editFees||w.liveFees||original.fees,store:w.editStore||w.liveStore||original.store};
  }
  function configAnswer(s){
    const flags=[];
    if(s.compat==='product')flags.push('0');
    if(s.fees==='payment')flags.push('1');
    if(s.fees==='basket')flags.push('2');
    if(s.store==='hidden')flags.push('3');
    return flags.join(',')||'aucune';
  }
  const requirements=[
    [['compare','Compare les modèles sur le site.'],['sale','Suis la cliente au magasin et termine son essai au comptoir.']],
    [['caseTest','Essaie d’abord la coque suggérée sur la fiche.'],['upgrade','Essaie ensuite le modèle supérieur depuis la suggestion.']],
    [['late','Explore la commande et ouvre les conditions dès que tu les trouves.']],
    [['applied','Applique tes réglages dans l’atelier.'],['patchCase','Dans ta version, teste la compatibilité sur la fiche.'],['patchFees','Dans ta version, cherche les modalités dès le panier.']],
    [['initialCase','Version initiale : teste la coque sur la fiche.'],['initialFees','Version initiale : cherche les modalités au panier.'],['editedCase','Ta version : refais le test de la coque.'],['editedFees','Ta version : refais le test des modalités au panier.'],['storeCheck','Dans ta version, vérifie le modèle au comptoir.']]
  ];
  function requirement(c){
    if(NCRCore.missionDone(c.m,c.state))return '';
    if(c.index===2&&c.work.inquiryDone!=='yes'&&!((Number(c.work.guideStep)>=2)&&c.work.guideMission==='tunnel'&&Number(c.work.inquiryTries)>0))return 'Ouvre les conditions dans la commande et relève le premier écran où elles sont accessibles.';
    return requirements[c.index].find(([id])=>!seen(c.work,id))?.[1]||'';
  }
  function entry(html){
    return html.replace('session-entry illustrated','session-entry illustrated ml-entry').replace('ADOC · 2e année · S07','ADOC · 2e année · S07 · Corriger le parcours du site marchand')
      .replace('Ouvrir mon dossier','Accompagner la cliente').replace('Reprendre mon dossier','Reprendre ma visite').replace('Prévois un brouillon et une calculatrice. Ta progression reste dans ce navigateur.','Les achats, le compte et les réglages sont simulés. Ta partie se sauvegarde sur cet appareil.');
  }
  function sourceBook(c){
    return '<details class="ml-book"><summary>Dossier Mobile Local · les trois documents</summary>'+c.game.dossier.map(([title,body],i)=>'<h3>Doc. '+(i+1)+' · '+c.e(title)+'</h3><p>'+c.e(body)+'</p>').join('')+'</details>';
  }
  function report(c,html){
    const notes=c.game.missions.filter(m=>c.notes[m.id]).map(m=>'<h3>'+c.e(m.skill)+'</h3><p>'+c.e(c.notes[m.id])+'</p>').join('');
    return '<section class="ml-report">'+html.replace('<h2>Un rapport en trois parties</h2>','<h2>À la personne responsable du site</h2>'+sourceBook(c)+journal(c)+(notes?'<details class="ml-book"><summary>Relire mes observations</summary>'+notes+'</details>':''))+'</section>';
  }
  function nav(c){
    return '<header class="ml-missionbar"><span>Opération Conversion</span><details><summary>Mes missions</summary>'+c.nav()+'</details></header>';
  }
  function menu(c){
    const w=c.work, cartCount=w.cart==='yes'?1+Number(Boolean(w.caseLine)):0;
    const actions=[['catalog','Collection'],['compare','Comparer']];
    if(settings(c).store==='shown')actions.push(['store','Magasin']);
    actions.push(['basket','Panier · '+cartCount]);
    return '<nav class="ml-storebar" aria-label="Boutique Mobile Local"><b>mobile<span>local</span></b><div>'+actions.map(([k,label])=>btn(k,label,'ml-nav','',page(c)===k?'aria-current="page"':'')).join('')+'</div></nav>';
  }
  const productList=[
    {id:'base',type:'phones',name:'Mobile Essentiel'},
    {id:'plus',type:'phones',name:'Mobile Plus'},
    {id:'case',type:'cases',name:'Coque de protection'}
  ];
  const normalize=text=>text.toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function catalog(c){
    const w=c.work,term=typeof w.searchTerm==='string'?w.searchTerm:'',filter=w.category||'all';
    const matches=productList.filter(p=>(filter==='all'||p.type===filter)&&normalize(p.name+' '+(p.type==='phones'?'téléphone':'accessoire')).includes(normalize(term.trim())));
    const finder='<section class="ml-finder" id="ml-finder"><h3>Trouver un article</h3><form id="ml-search"><label for="ml-query">Recherche dans la boutique</label><div><input id="ml-query" type="search" maxlength="64" value="'+c.e(term)+'"><button class="ml-btn" type="submit">Rechercher</button></div></form><div class="ml-commands">'+
      [['all','Tout'],['phones','Téléphones'],['cases','Coques']].map(([v,label])=>btn('filter',label,'ml-option',v,selected(filter===v))).join('')+'</div><div class="ml-results" tabindex="-1" id="ml-results"><p>'+matches.length+' article(s)</p>'+
      matches.map(p=>btn(p.id==='case'?'accessoryPage':'product',p.name+' →','ml-btn',p.id)).join('')+
      (!matches.length?btn('clear','Effacer la recherche et les filtres','ml-link'):'')+'</div></section>';
    return '<section class="ml-hero"><div><small>La collection Mobile Local</small><h2>Le mobile,<br>en main</h2><p>Deux modèles à découvrir en ligne et à essayer au comptoir.</p>'+btn('product','Découvrir le téléphone →','ml-light','base')+'</div></section>'+finder;
  }
  function compare(c){
    return '<section class="ml-body"><small>Le comparateur</small><h2>Quel téléphone lui faire essayer ?</h2><p>'+customer+'</p><div class="ml-grid">'+['base','plus'].map(id=>'<article class="ml-card"><img src="'+photo(id)+'" alt=""><div><small>'+(id==='base'?'Modèle de référence':'Gamme supérieure')+'</small><h3>'+modelName(id)+'</h3>'+phoneDetails(id)+btn('product','Ouvrir la fiche','ml-btn',id)+'</div></article>').join('')+'</div>'+(settings(c).store==='shown'?btn('store','Poursuivre l’essai en magasin →','ml-action'):'')+'</section>';
  }
  function caseProbe(c,labelled,id){
    const w=c.work;
    if(w.detailsOpen!=='case')return '';
    const pick=w.probeCase;
    const outcome=pick?caseResult(labelled,id,pick):'';
    return '<div class="ml-probe" id="ml-probe" tabindex="-1"><small>Essai de la recommandation</small><p>« Est-ce que cette coque ira sur mon '+modelName(id)+' ? » Consulte la fiche pour pouvoir lui répondre.</p><div class="ml-commands">'+
      ['base','plus'].map((k,i)=>btn('probe',labelled?'Coque '+modelName(k):'Coque '+(i===0?'A':'B'),'ml-option',k,selected(k===pick))).join('')+'</div>'+
      '<p class="ml-response" role="status">'+outcome+'</p></div>';
  }
  function product(c){
    const w=c.work,id=w.model==='plus'?'plus':'base';
    const rules=settings(c), labelled=rules.compat==='product';
    const match=w.caseLine===id&&w.cartModel===id;
    return '<section class="ml-product"><img src="'+photo(id)+'" alt="Téléphone et coque de démonstration"><div><small>Fiche produit · '+(id==='plus'?'gamme supérieure':'modèle de référence')+'</small><h2>'+modelName(id)+'</h2>'+
      phoneDetails(id)+btn('add','Mettre ce téléphone au panier','ml-action')+
      '<div class="ml-accessory" tabindex="-1" id="ml-case-area"><small>Avec ce téléphone</small><h3>'+(labelled?'Coque pour '+modelName(id):'Coque de protection')+'</h3>'+
      (labelled?'<p class="ml-tag">Compatible uniquement avec '+modelName(id)+'</p>':'<p>Une coque est proposée avec le téléphone.</p>')+
      btn('inspectCase','Vérifier la compatibilité','ml-btn')+
      caseProbe(c,labelled,id)+
      btn('case',match||(!labelled&&w.caseLine==='unknown'&&w.cartModel===id)?'Retirer la coque':'Ajouter avec la coque','ml-link','',
        labelled&&w.detailsOpen==='case'&&w.probeCase&&w.probeCase!==id?'disabled':'')+'</div>'+
      (id==='base'?'<div class="ml-alternative"><span>Envie de monter en gamme ?</span>'+btn('upgrade','Essayer Mobile Plus →','ml-link')+'</div>':btn('product','Revoir Mobile Essentiel','ml-link','base'))+'</div></section>';
  }
  function store(c){
    if(c.index===4&&!referencePhone(c.work)&&!c.work.recheckPhone)return '<section id="ml-reference-compare" class="ml-store-scene"><div><h2>Reprendre la comparaison</h2><p>Le modèle de la première visite ne figure pas dans ce dossier. Choisis un téléphone pour un nouvel essai entre le site et le comptoir.</p>'+
      Object.keys(names).map(id=>btn('reference',modelName(id),'ml-light',id)).join('')+'</div></section>';
    return '<section class="ml-store-scene"><div><small>Le comptoir Mobile Local</small><h2>Essayer en magasin</h2><p>Le vendeur retrouve le modèle comparé sur le site : <b>'+modelName(c.work.model)+'</b>. '+(c.index===0?fitting(c.work.model):'')+'</p>'+
      btn('counter',c.index===0?'Essayer puis acheter au comptoir':'Vérifier le modèle avec le vendeur','ml-light')+'</div></section>';
  }
  function cart(c,inquiry=false){
    const w=c.work,rules=settings(c),step=Math.max(0,Math.min(4,Number(w.checkout)||0)),has=w.cart==='yes';
    if(!has)return '<section class="ml-body"><small>Panier de test</small><h2>Ton panier est vide</h2>'+btn('product','Choisir un téléphone','ml-action',w.model==='plus'?'plus':'base')+'</section>';
    const visible=rules.fees==='basket'||(rules.fees==='delivery'&&step>=2)||(rules.fees==='payment'&&step===4&&w.paid==='yes');
    const disclosure=visible?'Emplacements prévus pour les frais et le délai. Le marchand devra y renseigner ses conditions réelles : le dossier ne fournit ni tarif ni délai.':
      step===0?'Aucune modalité consultable au panier.':'Les modalités sont encore masquées à cette étape.';
    return '<section class="ml-checkout"><div class="ml-order"><img src="'+photo(w.cartModel)+'" alt=""><div><small>Commande de test</small><h3>'+modelName(w.cartModel)+'</h3><p>'+(w.caseLine?(w.caseLine==='unknown'?'Avec coque · modèle non précisé':'Avec coque pour '+modelName(w.caseLine)):'Téléphone seul')+'</p>'+(inquiry?'':btn('remove','Vider le panier','ml-link'))+'</div></div><div class="ml-pay" tabindex="-1" id="ml-fee-area"><small>Étape '+(step+1)+' / 5</small><h2>'+steps[step]+'</h2>'+
      '<p>'+['Vérifie les articles avant de continuer.','Le site impose un compte pour continuer. Utilise le compte fictif de la séance.','Vérifie les conditions de livraison de la commande.','Relis la commande avant le paiement simulé.','Tu as atteint le dernier écran. Aucune transaction n’est effectuée.'][step]+'</p>'+
      (visible?'<div class="ml-tag">Frais et délais de livraison</div>':'')+btn('fees',visible?'Consulter les modalités':'Chercher les frais et délais','ml-btn')+
      (w.detailsOpen==='fees'?'<p class="ml-response" role="status">'+disclosure+'</p>':'')+
      '<div class="ml-commands">'+(step?btn('back','← Revenir','ml-link'):'')+(step<4?btn('forward',['Passer au compte','Utiliser le compte de test','Valider la livraison','Passer au paiement'][step],'ml-action'):w.paid==='yes'?btn('restart','Rejouer depuis le panier','ml-action'):btn('pay','Terminer la commande fictive','ml-action'))+
      (!inquiry&&step===2?btn('leave','Quitter cette commande','ml-link'):'')+'</div></div></section>';
  }
  function abandoned(){
    return '<section class="ml-body"><small>Parcours interrompu</small><h2>La cliente quitte le site</h2><p>Dans le document 3, une cliente abandonne lorsqu’elle découvre les frais après le compte. À quel écran aurait-elle pu être informée ?</p>'+btn('restart','Reprendre au panier','ml-action')+'</section>';
  }
  const cases=[
    {id:'case',subject:'La coque convient-elle ?',request:'Une cliente hésite à ajouter la coque. Peut-elle identifier son modèle sur la fiche ?',location:'Fiche produit'},
    {id:'fees',subject:'Quand voit-on les frais ?',request:'Une cliente abandonne après avoir créé son compte. Que pouvait-elle savoir dès le panier ?',location:'Panier avant le compte'}
  ];
  function visualBench(c,draft=false){
    const w=c.work,which=w.proofTarget==='fees'?1:0,info=cases[which];
    const s=draft?editValues(w):settings({...c,work:{...w,viewMode:'edited'}});
    const position=Math.min(100,Math.max(0,Number(w.proofPosition??50)||0));
    const id=w.model==='plus'?'plus':'base';
    function layer(corrected){
      const applied=corrected?s:original;
      const visible=which===0?applied.compat==='product':applied.fees==='basket';
      const title=which===0?(visible?'Coque pour '+modelName(id):'Coque de protection'):'Votre panier';
      const copy=which===0?(visible?'Modèle compatible · '+modelName(id):'Accessoire suggéré avec le téléphone'):
        (visible?'Frais et délais · consulter les modalités':'Prochaine étape · créer un compte');
      return '<div class="ml-proof-layer '+(corrected?'proposal':'baseline')+'"><div class="ml-proof-content"><small>'+info.location+'</small><strong>'+title+'</strong><span>'+copy+'</span></div></div>';
    }
    return '<section class="ml-lab"><div class="ml-lab-head"><div><small>Service clients · document 3</small><h2>Banc d’essai visuel</h2></div><div class="ml-lab-tabs">'+
      cases.map((x,i)=>btn('proofTarget',x.location,'ml-lab-tab',x.id,selected(i===which))).join('')+'</div></div>'+
      '<p class="ml-client-brief">'+info.request+'</p><div class="ml-proof" data-model="'+id+'" data-screen="'+info.id+'">'+layer(false)+layer(true)+
      '<i class="ml-split-line" aria-hidden="true">↔</i><input id="ml-divider" type="range" min="0" max="100" value="'+position+'" aria-label="Comparer la version initiale et les réglages" aria-describedby="ml-range-help"></div>'+
      '<div class="ml-lab-caption"><b>Version initiale</b><span id="ml-range-help">Fais glisser le volet ou utilise les flèches</span><b>'+(draft?'Réglages en cours':'Ma version')+'</b></div>'+
      (!draft?btn('openProof','Faire le test dans la boutique →','ml-light',info.id):'')+'</section>';
  }
  function moveDivider(input){
    const box=input.closest('.ml-proof');
    if(!box)return;
    box.style.setProperty('--division',Number(input.value)+'%');
    input.setAttribute('aria-valuetext',input.value+' % de la version initiale');
  }
  const options={
    compat:[['absent','Sans mention du modèle'],['product','Sur la fiche, à côté de la coque']],
    fees:[['delivery','À la livraison, après le compte'],['basket','Dès le panier'],['payment','Après le paiement simulé']],
    store:[['shown','Garder le renvoi au magasin'],['hidden','Masquer le renvoi']]
  };
  function editor(c,guided=false){
    const values=editValues(c.work),locked=valid(c,'correctifs');
    if(locked)return '<section class="ml-body"><h2>Réglages validés</h2>'+btn('product','Tester la fiche corrigée','ml-action','base')+'</section>';
    return '<section class="ml-editor" id="ml-settings" tabindex="-1">'+(guided?'':'<small>Atelier de modification</small><h2>Régler la boutique</h2><p>Choisis l’écran où chaque information doit apparaître, puis essaie la version obtenue.</p>')+
      Object.entries(options).map(([key,list],i)=>'<fieldset><legend>'+['Compatibilité de la coque','Frais et délais','Lien vers la boutique physique'][i]+'</legend><div>'+list.map(([v,label])=>btn('setting',label,'ml-option',v,'data-setting="'+key+'" '+selected(values[key]===v))).join('')+'</div></fieldset>').join('')+btn(guided?'guide':'apply','Appliquer et essayer ma version →','ml-action',guided?'next':'')+'</section>'+(guided?'':visualBench(c,true));
  }
  function versions(c){
    if(c.index<3)return '';
    const initial=c.work.viewMode==='initial';
    return '<div class="ml-versions" aria-label="Version de la simulation">'+btn('version','Version initiale','ml-option','initial',selected(initial))+
      btn('version','Ma version','ml-option','edited',selected(!initial))+btn('lab','Banc d’essai visuel','ml-link')+(c.index===3?btn('editor','Modifier les réglages','ml-link'):'')+'</div>';
  }
  function defaultTask(c){
    const w=c.work, id=requirements[c.index].find(([key])=>!seen(w,key))?.[0];
    const current=page(c);
    if(id==='storeCheck'&&current==='store'&&!referencePhone(w)&&!w.recheckPhone)return '<a href="#ml-reference-compare">Choisir un modèle pour le nouvel essai ↓</a>';
    if((id==='sale'||id==='storeCheck')&&current==='store')return btn('counter',id==='sale'?'Essayer et acheter au comptoir →':'Vérifier au comptoir →','ml-action');
    if(id==='caseTest'&&current==='product')return btn('case','Essayer le téléphone avec sa coque →','ml-action');
    if(id==='upgrade'&&current==='product'&&w.model!=='plus')return btn('upgrade','Essayer le modèle supérieur →','ml-action');
    if(id==='applied'&&current==='editor')return '<a href="#ml-settings">Choisir mes réglages ↓</a>';
    if(id&&id.endsWith('Case')&&current==='product'&&(w.viewMode==='initial')===id.startsWith('initial')){
      if(w.detailsOpen==='case')return '<a href="#ml-probe">Choisir la coque à essayer ↓</a>';
      return btn('inspectCase','Essayer une coque →','ml-action');
    }
    if(id&&id.endsWith('Fees')&&current==='basket'&&w.cart==='yes'&&Number(w.checkout||0)===0&&(w.viewMode==='initial')===id.startsWith('initial'))return btn('fees','Chercher les modalités →','ml-action');
    // A shortcut takes the learner to the right surface; the customer still performs the test.
    switch(id){
      case 'compare':return btn('compare','Comparer en ligne →','ml-action');
      case 'sale':case 'storeCheck':return btn('store','Aller au comptoir →','ml-action');
      case 'caseTest':case 'upgrade':return btn('product','Ouvrir la fiche Essentiel →','ml-action','base');
      case 'late':return w.cart==='yes'?btn('basket','Retrouver mon panier →','ml-action'):btn('product','Choisir le téléphone →','ml-action','base');
      case 'applied':return btn('editor','Ouvrir les réglages →','ml-action');
      case 'initialCase':case 'initialFees':case 'editedCase':case 'editedFees':case 'patchCase':case 'patchFees':
        return btn('retest','Ouvrir l’écran à tester →','ml-action',id);
      default:return btn('record','Consigner mon diagnostic →','ml-action');
    }
  }
  function evidenceBook(c){
    const done=NCRCore.missionDone(c.m,c.state);
    const fields=c.m.questions.map(q=>q.id==='correctifs'?
      '<div class="session-field" data-field="correctifs"><h3 tabindex="-1">Réglages essayés</h3><p>'+c.e(describeSettings(settings({...c,work:{...c.work,viewMode:'edited'}})))+'</p>'+c.marker(q)+btn('editor','Revoir les réglages','ml-link')+'</div>':c.field(q)).join('');
    return '<div class="ml-body ml-record"><div class="ml-record-head">'+btn('resume','← Retrouver la boutique','ml-link')+'<h2>Mon diagnostic</h2></div>'+c.documents(c.m)+journal(c)+sourceBook(c)+
      '<form id="mission-form"><div class="session-fields">'+fields+'</div><label for="mission-note">'+notePrompts[c.index]+'</label><textarea id="mission-note" maxlength="650" rows="3" '+(done?'readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea><p id="mission-message" role="status">'+c.e(c.message)+'</p><div class="session-actions">'+(done?c.button(c.index===4?'report':'next',c.index===4?'Rédiger la demande de modification':'Mission suivante'):'<button class="btn" type="submit">Valider mon diagnostic</button>')+'</div></form></div>';
  }
  function describeSettings(s){
    return Object.keys(options).map(k=>options[k].find(([id])=>id===s[k])?.[1]).filter(Boolean).join(' · ');
  }
  const guideAPI={act,steps,cart,inquiryTools,recordInquiry,referencePhone,modelName,customer,phoneDetails,fitting,settings,editor,nav,describeSettings,notePrompts};
  function render(c){
    restoreShop(c);
    if(c.work.learningMode!=='free')return NCRBuyerGuide.render(c,guideAPI);
    const w=c.work,rec=w.shopPanel==='record',screen=page(c);
    const views={catalog,product,compare,store,basket:cart,abandoned,editor,lab:visualBench};
    const shop=Object.hasOwn(views,screen)?views[screen]:catalog;
    const pending=requirement(c);
    return '<div class="ml-shell" data-effect="'+c.e(w.shopEffect||'')+'">'+nav(c)+btn('guide','Revenir au parcours guidé','ml-link','guided')+'<div class="ml-brief"><div><small>Mission '+(c.index+1)+' · ADOC S07</small><h1 id="session-heading" tabindex="-1">'+chapters[c.index]+'</h1><p>'+objectives[c.index]+'</p></div></div><div id="working-scene" tabindex="-1">'+(rec?evidenceBook(c):
      '<div class="ml-guide"><span>'+c.e(pending||'Tes essais sont terminés. Explique ce que tu as observé.')+'</span>'+(c.index===2&&pending?'':defaultTask(c))+'</div>'+versions(c)+menu(c)+'<div class="ml-screen" id="shop-screen" tabindex="-1">'+shop(c)+(c.index===2&&screen==='basket'?inquiryTools(c,steps[Number(w.checkout)||0]):'')+'</div>'+
      '<div class="ml-foot"><span role="status" id="shop-status" tabindex="-1">'+c.e(w.shopNotice||'Boutique de simulation · achats fictifs')+'</span>'+btn('record','Carnet de mission','ml-link')+'</div>')+'</div></div>';
  }
  function act(c,data){
    const w=c.work,a=data.shop,v=data.value,edited=w.viewMode!=='initial',r=settings(c);
    if(a==='guide')return NCRBuyerGuide.act(c,data,guideAPI);
    const currentModel=w.model==='plus'?'plus':'base';
    const surface='#shop-screen';
    function go(screen){w.screen=screen;w.shopPanel='shop';w.detailsOpen='';return surface;}
    function addPhone(id){
      if(w.cartModel!==id)w.caseLine='';
      w.cart='yes';w.cartModel=id;w.checkout='0';w.paid='';
    }
    w.shopNotice='';w.shopEffect='';w.inquiryFeedback='';
    if(a==='lab')return go('lab');
    if(a==='proofTarget'){w.proofTarget=v==='fees'?'fees':'case';return '[data-shop="proofTarget"][data-value="'+w.proofTarget+'"]';}
    if(a==='openProof'){
      w.viewMode='edited';
      if(v==='fees'){addPhone(currentModel);return go('basket');}
      return go('product');
    }
    if(a==='record'){w.shopPanel='record';return '#session-heading';}
    if(a==='resume'){w.shopPanel='shop';return surface;}
    if(a==='version'){
      w.viewMode=v==='edited'?'edited':'initial';w.detailsOpen='';w.shopPanel='shop';
      if(page(c)==='editor'||(page(c)==='store'&&settings(c).store==='hidden'))w.screen='product';
      if(page(c)==='basket')w.checkout='0';
      return surface;
    }
    if(a==='retest'){
      const target=requirements[c.index].find(([key])=>key===v);
      if(!target)return;
      w.viewMode=v.startsWith('initial')?'initial':'edited';
      if(v.endsWith('Fees')){addPhone(currentModel);return go('basket');}
      return go('product');
    }
    if(a==='setting'){
      if(valid(c,'correctifs')||!options[data.setting]?.some(([id])=>id===v))return;
      w[{compat:'editCompat',fees:'editFees',store:'editStore'}[data.setting]]=v;
      return '[data-setting="'+data.setting+'"][data-value="'+v+'"]';
    }
    if(a==='apply'){
      const s=editValues(w);
      const feeOnly=s.fees!==(w.liveFees||original.fees)&&s.compat===(w.liveCompat||original.compat);
      w.repairTarget=feeOnly?'fees':'case';
      w.editedCase='';w.editedFees='';
      w.liveCompat=s.compat;w.liveFees=s.fees;w.liveStore=s.store;w.viewMode='edited';
      w.testTrail=(w.testTrail||[]).filter(id=>id!=='patchCase'&&id!=='patchFees');
      c.drafts.correctifs=configAnswer(s);log(w,'applied');w.shopNotice='Réglages appliqués à ta boutique de test.';
      if(feeOnly){addPhone(currentModel);go('basket');return '#ml-fee-area';}
      go('product');return '#ml-case-area';
    }
    if(a==='editor')return go('editor');
    if(a==='search'||a==='filter'||a==='clear'){
      if(a==='filter')w.category=['cases','phones'].includes(v)?v:'all';
      else if(a==='clear'){w.category='all';w.searchTerm='';}
      else w.searchTerm=String(v||'').trim().slice(0,64);
      return '#ml-results';
    }
    if(a==='accessoryPage'){go('product');w.detailsOpen='case';w.probeCase='';return '.ml-probe';}
    if(a==='catalog')return go('catalog');
    if(a==='product'){w.model=v==='plus'?'plus':'base';return go('product');}
    if(a==='compare'){if(c.index===0)log(w,'compare');return go('compare');}
    if(a==='reference'&&c.index===4&&!referencePhone(w)&&Object.hasOwn(names,v)){
      w.recheckPhone=v;w.model=v;return go('store');
    }
    if(a==='store'){
      if(c.index===4&&seen(w,'editedFees'))w.viewMode='edited';
      if(settings(c).store==='hidden'){w.shopNotice='Le lien magasin est masqué dans cette version.';return '#shop-status';}
      if(c.index===4)w.model=referencePhone(w)||w.recheckPhone||'';
      return go('store');
    }
    if(a==='counter'){
      if(c.index===0&&seen(w,'compare')){
        log(w,'sale');
        if(!NCRCore.missionDone(c.m,c.state)){
          w.customerPhone=currentModel;w.adviceModel=modelName(currentModel);w.adviceTest='Essai en magasin';
        }
      }
      if(c.index===4&&!referencePhone(w)&&!w.recheckPhone)return go('store');
      if(c.index===4&&edited)log(w,'storeCheck');
      w.shopNotice='Le vendeur a retrouvé '+modelName(w.model)+'. '+(c.index===0?'Achat simulé au comptoir.':'Modèle vérifié en magasin.');
      return '#shop-status';
    }
    if(a==='inspectCase'){w.detailsOpen='case';w.probeCase='';return '[data-shop="probe"]';}
    if(a==='probe'){
      w.probeCase=v==='plus'?'plus':'base';w.shopEffect=r.compat==='product'&&w.probeCase!==currentModel?'mismatch':'inspect';
      observation(c,'Case',caseResult(r.compat==='product',currentModel,w.probeCase));
      if(c.index===3&&edited&&seen(w,'applied'))log(w,'patchCase');
      if(c.index===4)log(w,edited?'editedCase':'initialCase');
      return '[data-shop="probe"][data-value="'+w.probeCase+'"]';
    }
    if(a==='case'){
      const line=r.compat==='product'?currentModel:'unknown';
      const remove=w.cart==='yes'&&w.cartModel===currentModel&&w.caseLine===line;
      addPhone(currentModel);w.caseLine=remove?'':line;w.shopEffect='bag';
      if(c.index===1&&!remove)log(w,'caseTest');
      w.shopNotice=remove?'Coque retirée du panier.':'Panier : un téléphone et une coque. '+(line==='unknown'?'Compatibilité à confirmer.':'Modèle compatible identifié.');
      return '#shop-status';
    }
    if(a==='upgrade'){
      w.model='plus';if(w.cart==='yes')addPhone('plus');
      if(c.index===1)log(w,'upgrade');
      w.shopNotice='Le modèle supérieur remplace le téléphone de référence. La coque du premier modèle ne suit pas.';return go('product');
    }
    if(a==='add'){w.shopEffect='bag';addPhone(currentModel);return go('basket');}
    if(a==='basket')return go('basket');
    if(a==='remove'){w.cart='';w.caseLine='';w.checkout='0';return go('basket');}
    if(a==='leave')return go('abandoned');
    if(a==='pay'){w.paid='yes';w.shopNotice='Commande de test terminée.';return go('basket');}
    if(a==='forward'||a==='back'||a==='restart'){
      w.shopEffect='step';w.paid='';w.checkout=String(a==='restart'?0:Math.max(0,Math.min(4,Number(w.checkout||0)+(a==='forward'?1:-1))));
      return go('basket');
    }
    if(a==='fees'){
      w.detailsOpen='fees';
      const step=Number(w.checkout||0);
      if(step===0)observation(c,'Fees',r.fees==='basket'?'Accès aux modalités dès le panier.':'Aucune modalité accessible au panier.');
      if(c.index===2){log(w,'checked'+steps[step]);if(step===2)log(w,'late');}
      if(step===0&&c.index===3&&edited&&seen(w,'applied'))log(w,'patchFees');
      if(step===0&&c.index===4)log(w,edited?'editedFees':'initialFees');
      return '[data-shop="fees"]';
    }
  }
  window.NCRShop={prepareSaved,entry,render,report,act,requirement,startMission,detailText,assessment:assessInquiry,moveDivider};
})();
