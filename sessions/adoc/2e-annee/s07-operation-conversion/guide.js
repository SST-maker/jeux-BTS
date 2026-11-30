/* Guided visits use the same basket, settings, observations and assessment as free exploration. */
(function () {
  'use strict';
  const titles=['Accompagner une cliente','Conseiller au rayon téléphones','Trouver les frais de livraison','Réparer la boutique','Vérifier les réparations'];
  const stems=['Elle commence par… puis elle…','Avec la coque, le panier contient… Avec le modèle supérieur…','La cliente voulait savoir… Elle l’apprend seulement…','Sur la fiche, j’ai choisi de… Dans le panier…','Pour savoir si la correction aide les clients, je suivrais…'];
  const questions={
    modele:'Mobile Local vend en ligne et en magasin. Comment appelle-t-on ce modèle commercial ?',
    trajet:'Remets les trois actions de la cliente dans l’ordre, avec les flèches',
    sens:'Comment appelle-t-on le trajet de cette cliente ?',
    coque:'Quel type de vente réalises-tu en ajoutant la coque au téléphone ?',
    premium:'Quel type de vente réalises-tu en remplaçant le téléphone par le modèle supérieur ?',
    filtre:'Quelle règle rendrait la suggestion de coque utile ?',
    etapes:'Avec les flèches, reconstitue le parcours de référence de Mobile Local',
    indicateurs:'Quelles mesures correspondent aux difficultés du dossier et permettent un suivi avant et après ?',
    visibilite:'À quoi servent la recherche et les filtres du site ?'
  };
  const button=(label,value='next',secondary=false)=>'<button type="button" class="'+(secondary?'ml-btn':'ml-action')+'" data-shop="guide" data-value="'+value+'">'+label+'</button>';
  const scene=(title,copy,image,buttons,action,values=['next'])=>({title,copy,image,buttons,action,values});
  const image=id=>id==='welcome'?'cliente.webp':id==='plus'?'plus.webp':id==='store'?'magasin.webp':'essentiel.webp';
  function visit(c,api){
    const w=c.work,selected=w.guideSelection||w.model,model=api.modelName(selected);
    const perform=(name,value)=>api.act(c,{shop:name,value});
    function testCase(version){
      perform('version',version);perform('product','base');perform('inspectCase');
    }
    function testFees(version){
      perform('version',version);perform('product','base');perform('add');perform('fees');
    }
    function probe(version,label){
      const rules=api.settings({...c,work:{...w,viewMode:version}});
      const labelled=rules.compat==='product';
      const names=labelled?['Coque pour Mobile Essentiel','Coque pour Mobile Plus']:['Coque A','Coque B'];
      const tiles=names.map((name,i)=>'<div class="ml-suggestion"><h3>'+name+'</h3><p>'+
        (labelled?'Modèle compatible · '+api.modelName(i?'plus':'base'):'Coque de protection')+'</p>'+
        button('Essayer '+(labelled?'la coque '+api.modelName(i?'plus':'base'):'la coque '+(i?'B':'A')),i?'plus':'base',i===1)+'</div>').join('');
      return {...scene(label,'« J’ai un Mobile Essentiel. Est-ce que cette coque ira sur mon téléphone ? » Choisis une coque sur la fiche pour vérifier ce que tu peux répondre.', 'base','',v=>{
        testCase(version);perform('probe',v);
        return w[version+'Case'];
      },['base','plus']),panel:'<section class="ml-consult-display"><img class="ml-case-photo" src="essentiel.webp" alt="Mobile Essentiel présenté avec sa coque"><div class="ml-suggestion-cards">'+tiles+'</div></section>'};
    }
    function fees(version,label){
      const visible=api.settings({...c,work:{...w,viewMode:version}}).fees==='basket';
      return scene(label,'La cliente est encore au panier. Essaie d’obtenir les conditions sans lui demander ses coordonnées.',visible?'clearBasket':'basket',
        button(visible?'Ouvrir les conditions de livraison':'Chercher les conditions de livraison'),()=>{testFees(version);return w[version+'Fees'];});
    }
    function tryOffer(higher){
      perform('product','base');perform('remove');perform('add');
      perform(higher?'upgrade':'case');
      return higher?'Dans le panier : un Mobile Plus seul. Le modèle supérieur a remplacé le Mobile Essentiel.':
        'Dans le panier : un Mobile Essentiel + une coque. Le modèle auquel la coque convient reste à vérifier.';
    }
    function suggestion(higher,action){
      const title=higher?'Mobile Plus':'Coque de protection';
      return '<article class="ml-suggestion"><img src="'+image(higher?'plus':'base')+'" alt=""><h3>'+title+'</h3><p>'+
        (higher?'Un écran plus grand, 6,7 pouces.':'L’accessoire proposé sur la fiche du Mobile Essentiel.')+'</p>'+
        button(higher?'Essayer le Mobile Plus':'Essayer la coque',action,higher)+'</article>';
    }
    function bagTicket(firstWasUpgrade){
      // Keep the receipt from this trial if the learner explores the free shop in between.
      const lines=firstWasUpgrade?[api.modelName('plus')]:[api.modelName('base'),'Coque de protection'];
      return '<section class="ml-bag-ticket"><h3>Panier après ton essai</h3><dl>'+lines.map(line=>'<div><dt>'+line+'</dt><dd>× 1</dd></div>').join('')+'</dl></section>';
    }
    function offers(){
      const firstWasUpgrade=w.firstOffer==='higher';
      const first={...scene('Que lui proposes-tu en premier ?','« Je voudrais protéger mon Mobile Essentiel. On me propose aussi un autre téléphone. Que donnerait chaque suggestion dans mon panier ? »','base','',v=>{
        const higher=v==='higher';
        w.firstOffer=higher?'higher':'case';
        return tryOffer(higher);
      },['next','higher']),panel:'<div class="ml-consult-display"><div class="ml-suggestion-cards">'+suggestion(false,'next')+suggestion(true,'higher')+'</div></div>'};
      const second={...scene('Compare avec l’autre suggestion','Tu repars du même Mobile Essentiel. Essaie la seconde suggestion et observe quels articles composent maintenant le panier.','plus','',()=>tryOffer(!firstWasUpgrade)),
        panel:'<div class="ml-consult-display">'+bagTicket(firstWasUpgrade)+suggestion(!firstWasUpgrade,'next')+'</div>'};
      return [first,second];
    }
    function repairPreview(){
      const labelled=(w.editCompat||w.liveCompat)==='product';
      const fees=(w.editFees||w.liveFees)==='basket';
      const store=(w.editStore||w.liveStore)!=='hidden';
      return '<section class="ml-repair-preview" aria-label="Aperçu des réglages"><h2>Ce que verra la cliente</h2>'+
        '<article><h3>Sur la fiche du Mobile Essentiel</h3><p>'+(labelled?'Coque pour Mobile Essentiel':'Coque de protection')+'</p></article>'+
        '<article><h3>Dans le panier</h3><p>'+(fees?'Consulter les frais et délais de livraison':'Continuer vers le compte')+'</p></article>'+
        '<article><h3>Vers le magasin</h3><p>'+(store?'Essayer ce modèle au comptoir':'Aucun lien vers le comptoir')+'</p></article></section>';
    }
    function auditComparison(){
      const columns=['initial','edited'];
      const rows=[['Coque','Case'],['Livraison au panier','Fees']];
      return '<div class="ml-counter-review"><img class="ml-counter-photo" src="magasin.webp" alt="Comptoir Mobile Local">'+
        '<table class="ml-audit-comparison"><caption>Ce que tu as constaté</caption><thead><tr><th scope="col">Essai</th><th scope="col">Avant</th><th scope="col">Après</th></tr></thead><tbody>'+
        rows.map(([label,key])=>'<tr><th scope="row">'+label+'</th>'+columns.map(col=>'<td>'+c.e(w[col+key]||'Essai à effectuer')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    }
    const counter=scene('Quel essai lui proposes-tu ?', 'Au comptoir, la cliente retrouve le '+model+' repéré sur le site. Choisis un essai en lien avec sa demande.', 'store',
      button('Essayer la prise en main')+button('Ouvrir un plan à l’écran','map',true),v=>{
        perform('product',selected);perform('store');perform('counter');
        w.adviceTest=v==='map'?'Lecture du plan':'Prise en main';
        return (v==='map'?'Elle ouvre son itinéraire et vérifie si les noms de rues sont lisibles.':'Elle prend le téléphone d’une main et essaie de déplacer le plan avec le pouce.')+
          ' Après l’essai, elle achète le '+model+' en magasin.';
      },['next','map']);
    switch(c.index){
      case 0:return [
        scene('Aide-moi à choisir mon téléphone',api.customer,'welcome',button('Comparer les deux téléphones'),()=>{perform('compare');return '';}),
        scene('Lequel veux-tu lui faire essayer ?','La cliente hésite entre lire son plan sur un grand écran et tenir le téléphone d’une main. Compare les formats et choisis celui que tu lui feras essayer en premier.','models','',v=>{w.guideSelection=v;perform('product',v);perform('store');return 'Tu as choisi le '+api.modelName(v)+' sur le site.';},['base','plus']),
        counter
      ];
      case 1:return offers();
      case 2:return [
        scene('Enquête sur la livraison','« Je voudrais connaître les conditions de livraison avant de créer un compte. Peux-tu regarder pour moi ? » Fais une commande fictive et relève le premier écran où tu trouves cette information.','base',button('Ouvrir le panier de la cliente'),()=>{
          perform('product','base');perform('add');w.inquiryFeedback='';return '';
        }),
        scene('Où peut-elle se renseigner ?','Explore les écrans dans l’ordre de ton choix à partir du panier. Tu peux revenir en arrière pour comparer.','inquiry','',null,[])
      ];
      case 3:{
        const checkCase=probe('edited','Teste ta nouvelle fiche produit'), checkFees=fees('edited','Teste ton nouveau panier');
        return [
        scene('Répare la fiche et le panier','Choisis où placer les informations qui ont manqué aux clientes. Regarde l’aperçu, puis applique tes réglages pour les essayer.','settings',repairPreview(),()=>{
          perform('apply');return 'Ta version est prête. Mets-toi à la place des clientes pour la tester.';
        }),
        ...(w.repairTarget==='fees'?[checkFees,checkCase]:[checkCase,checkFees])
      ];}
      default:return [
        probe('initial','Avant réparation · la coque'),fees('initial','Avant réparation · le panier'),
        probe('edited','Après réparation · la coque'),fees('edited','Après réparation · le panier'),
        (()=>{const known=api.referencePhone(w), id=known||w.recheckPhone, name=api.modelName(id);
          return {...scene('Le comptoir retrouve-t-il le même modèle ?',known?
            'Retrouve le téléphone comparé en ligne par la cliente de ta première mission.':
            'Le modèle de la première visite ne figure pas dans cette sauvegarde. Choisis un téléphone pour refaire le trajet du site au magasin.',
            'store',id?button('Vérifier le '+name+' au comptoir'):
              button('Comparer le Mobile Essentiel','base')+button('Comparer le Mobile Plus','plus',true),v=>{
              perform('version','edited');
              if(!id)perform('reference',v);
              perform('product',id||v);perform('store');perform('counter');
              return 'Le vendeur retrouve le '+api.modelName(id||v)+'. Tu peux t’appuyer sur tes essais pour expliquer ce qui a changé.';
            },id?['next']:['base','plus']),panel:auditComparison()};
        })()
      ];
    }
  }
  const receipts={basket:['Panier','Mobile Essentiel','Prochaine étape · créer un compte'],clearBasket:['Panier','Mobile Essentiel','Frais et délais · modalités accessibles ici'],account:['Compte','Compte de démonstration','Accès fictif fourni pour la séance'],delivery:['Livraison','Frais et délais','Conditions accessibles après le compte']};
  function illustration(s,api){
    if(s.image==='models')return '<div class="mlg-models">'+['base','plus'].map((id,i)=>'<div><img alt="" src="'+image(id)+'"><strong>Mobile '+(i?'Plus':'Essentiel')+'</strong><span>'+(i?'Gamme supérieure':'Modèle de référence')+'</span>'+api.phoneDetails(id)+button('Essayer le '+(i?'Plus':'Mobile Essentiel'),id,i===1)+'</div>').join('')+'</div>';
    if(receipts[s.image]){
      const [label,item,sub]=receipts[s.image];
      return '<div class="mlg-receipt"><small>mobile local ／ commande</small><h2>'+label+'</h2><div><b>'+item+'</b><p>'+sub+'</p></div></div>';
    }
    return '<img class="mlg-photo" src="'+image(s.image)+'" alt="">';
  }
  function inquiry(c,api){
    const w=c.work,step=api.steps[Number(w.checkout)||0];
    const checkout=w.cart==='yes'?api.cart(c,true):button('Remettre le téléphone au panier','refill');
    return '<section class="mlg-investigation"><h1 id="session-heading" tabindex="-1">À quel écran les frais apparaissent-ils ?</h1><p>Essaie la commande comme une cliente. Dès que tu peux lire les conditions de livraison, utilise le bouton « Relever cet écran ».</p>'+
      '<div id="shop-screen" tabindex="-1">'+checkout+'</div>'+
      api.inquiryTools(c,step)+'</section>';
  }
  const stage=(c,total)=>NCRCore.missionDone(c.m,c.state)?total+1:c.work.guideMission===c.m.id?Math.min(total+1,Math.max(0,Number(c.work.guideStep)||0)):0;
  function advance(c,number,result){
    c.work.guideMission=c.m.id;c.work.guideStep=String(number);c.work.guideResult=result||'';
  }
  function review(c,api){
    const done=NCRCore.missionDone(c.m,c.state);
    const fields=c.m.questions.map(q=>q.id==='correctifs'?'<div class="session-field" data-field="correctifs"><h3>Mes réglages</h3><p>'+c.e(api.describeSettings(api.settings({...c,work:{...c.work,viewMode:'edited'}})))+'</p>'+c.marker(q)+(done?'':button('Modifier et réessayer','again',true))+'</div>':c.field({...q,label:q.id==='indicateurs'&&q.answer==='0,2,3'?q.label:questions[q.id]||q.label})).join('');
    return '<form id="mission-form" class="mlg-sheet"><h1 id="session-heading" tabindex="-1">'+(done?'Mission validée':['Explique le trajet de la cliente','Distingue les deux suggestions','Reconstitue la commande','Justifie tes réglages','Prépare le suivi des corrections'][c.index])+'</h1><details><summary>Relire les observations du dossier</summary>'+excerpts(c)+'</details>'+fields+
      '<label for="mission-note">'+api.notePrompts[c.index]+'</label><p>Tu peux commencer par « '+stems[c.index]+' »</p><textarea id="mission-note" maxlength="650" rows="3" '+(done?'readonly':'')+'>'+c.e(c.notes[c.m.id]||'')+'</textarea><p role="status" id="mission-message">'+c.e(c.message)+'</p><div class="session-actions">'+(done?c.button(c.index===4?'report':'next',c.index===4?'Écrire au responsable':'Passer à la mission suivante'):'<button class="btn" type="submit">Vérifier mes réponses</button>')+'</div></form>';
  }
  const excerpts=c=>c.m.docs.map(([title,body])=>'<article><h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p></article>').join('');
  function route(c,phase){
    const phases=['Boutique','Dossier','Conclusion'];
    return '<div class="mlg-route"><span class="mlg-route-title">Mission '+(c.index+1)+' sur 5 · '+titles[c.index]+'</span>'+
      '<ol aria-label="Déroulement de cette mission">'+phases.map((name,i)=>'<li'+(i===phase?' aria-current="step"':'')+'>'+name+'</li>').join('')+'</ol></div>';
  }
  const fieldNotes=[
    'Où a-t-elle comparé les modèles ? Où a-t-elle acheté son téléphone ?',
    'Qu’est devenu le premier téléphone dans chacun de tes deux essais ?',
    'À quel moment as-tu obtenu les conditions de livraison ?',
    'Quelles informations sont visibles sur les deux écrans que tu viens de régler ?',
    'Quels changements as-tu réellement pu constater ?'
  ];
  function render(c,api){
    const sequence=visit(c,api),n=stage(c,sequence.length),s=sequence[n],w=c.work;
    const result=w.guideMission===c.m.id&&w.guideResult?'<p class="mlg-result"><strong>Résultat de ton essai</strong>'+c.e(w.guideResult)+'</p>':'';
    let body;
    if(s?.image==='inquiry'){body=inquiry(c,api);}else if(s){
      const edit=s.image==='settings';
      const speaker=s.image==='welcome'?'Message de la cliente':s.image==='models'?'Comparateur Mobile Local':edit?'Atelier du site':s.image==='store'?'Comptoir Mobile Local':s.panel?'Fiche en boutique':'Boutique Mobile Local';
      body='<section class="mlg-stage" data-scene="'+s.image+'"><div class="mlg-copy">'+result+
        '<span class="mlg-speaker">'+speaker+'</span><h1 tabindex="-1" id="session-heading">'+s.title+'</h1><p>'+s.copy+'</p>'+s.buttons+'</div>'+
        (s.panel||(edit?api.editor(c,true):illustration(s,api)))+'</section>';
    }else if(n===sequence.length){
      body='<section class="mlg-sheet">'+result+'<h1 tabindex="-1" id="session-heading">'+fieldNotes[c.index]+'</h1><p>Rapproche ton essai des deux pièces du dossier.</p>'+excerpts(c)+button('Expliquer mon observation')+(c.index===3?button('Revoir mes réglages','again',true):'')+'</section>';
    }else body=review(c,api);
    return '<div class="ml-shell mlg">'+api.nav(c)+route(c,s?0:n===sequence.length?1:2)+'<div id="working-scene" tabindex="-1">'+body+'</div><div class="mlg-foot">'+button('Explorer librement la boutique','free',true)+(n>0&&!NCRCore.missionDone(c.m,c.state)?button('Rejouer cet essai depuis le début','again',true):'')+'</div></div>';
  }
  function act(c,data,api){
    const seq=visit(c,api),n=stage(c,seq.length),s=seq[n],v=data.value;
    if(v==='guided'){c.work.learningMode='guided';}
    else if(v==='free'){c.work.learningMode='free';}
    else if(v==='again'){advance(c,0,'');}
    else if(s?.image==='inquiry'&&v==='refill'){
      api.act(c,{shop:'product',value:'base'});api.act(c,{shop:'add'});return '#shop-screen';
    }
    else if(c.index===2&&(s?.image==='inquiry'||c.work.learningMode==='free')&&v==='clue'){
      c.work.inquiryHint=c.work.inquiryHint?'second':'first';
      return '#inquiry-clues';
    }
    else if(c.index===2&&(s?.image==='inquiry'||c.work.learningMode==='free')&&v==='identify'){
      const correct=api.recordInquiry(c.work);
      if(!correct||c.work.learningMode==='free')return '#inquiry-status';
      advance(c,n+1,'Tu as ouvert les conditions à l’écran Livraison. Compare maintenant ton essai avec le témoignage de la cliente.');
    }
    else if(c.index===4&&s?.image==='store'&&['base','plus'].includes(v)&&!api.referencePhone(c.work)&&!c.work.recheckPhone){
      api.act(c,{shop:'reference',value:v});
      return '#session-heading';
    }
    else if(s&&s.values.includes(v)){advance(c,n+1,s.action(v));}
    else if(n===seq.length&&v==='next'){c.m.docs.forEach((_,i)=>c.evidence.add(c.m.id+'-'+i));advance(c,n+1,'');}
    else return;
    window.scrollTo(0,0);return '#session-heading';
  }
  window.NCRBuyerGuide={render,act};
})();
