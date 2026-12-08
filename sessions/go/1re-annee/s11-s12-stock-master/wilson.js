/* Stock Master · registre annuel, feuille de Wilson et essais de réception */
(function (root) {
  'use strict';
  const {mission,number} = root.NCRWorkbench;
  const data = Object.freeze({annual:4800, price:10, rate:0.20, order:48, pack:120, capacity:600});
  const missions = [
    mission('releves','Ouvrir le dossier d’approvisionnement',5,'wilson',
      'Range les quatre relevés au bon endroit. La direction attend le montant des marchandises consommées sur un an et le taux à saisir dans sa feuille de calcul.',[
        ['Prévision d’activité','On prévoit de consommer 4 800 unités sur l’année de façon régulière. Le tarif fournisseur est de 10 € par unité ; il reste le même quelle que soit la quantité commandée.'],
        ['Frais du service','Traiter un bon de commande coûte 48 €. Détenir le stock pendant un an coûte 20 % de sa valeur moyenne. Ces deux dépenses évoluent avec le rythme des commandes.']
      ],[
        {...number('swRate','Taux à saisir pour appliquer la possession annuelle',0.2,'en décimal',
          ['Un pourcentage se lit « pour cent ».','Écris le pourcentage sous la forme d’une division par cent.'],
          'Le taux annuel se saisit en divisant 20 par 100, soit 0,20. Il s’applique à la valeur du stock moyen.'), tolerance:0.000001},
        number('swBuy','Valeur annuelle des marchandises',48000,'€/an',
          ['Combien d’unités faut-il acheter sur douze mois ?','Multiplie la consommation annuelle par le prix d’une unité.'],
          '4 800 × 10 = 48 000 € d’achats sur un an. À prix unitaire constant, changer le rythme des réceptions conserve cette valeur.')
      ],{skill:'Paramètres et coûts du stock',action:'Rattache chaque montant à sa base : une unité, une commande, une année ou la valeur moyenne du stock.'}),
    mission('cadence','Dimensionner les commandes',7,'wilson',
      'Utilise les relevés du dépôt pour monter la formule de Wilson. Calcule le rythme qui équilibre les coûts, puis le nombre d’unités à faire entrer à chaque réception.',[
        ['Convention de calcul','N désigne le nombre de commandes sur une année. Q désigne la quantité reçue à chaque commande. La consommation annuelle C se répartit entre ces commandes.'],
        ['Conditions de l’étude','La prévision annuelle est régulière, le prix et les frais restent stables. Pour cette étude, la réserve descend jusqu’à zéro juste avant la prochaine réception. Aucun stock de sécurité supplémentaire n’est prévu.']
      ],[
        number('swTop','Produit C × Pu × T',9600,'',
          ['Commence par la valeur annuelle des marchandises.','Applique à cette valeur le taux annuel écrit en décimal.'],
          'Le numérateur vaut 4 800 × 10 × 0,20 = 9 600. Ce produit intermédiaire ne représente pas le coût annuel de possession du stock.'),
        number('swBottom','Produit 2 × P',96,'',
          ['P porte sur le traitement d’une commande.','Multiplie ce coût unitaire de passation par deux.'],
          'Le dénominateur vaut 2 × 48 = 96. Les deux facteurs doivent être sous la barre de fraction.'),
        number('swN','Cadence optimale N',10,'commandes/an',
          ['Divise le numérateur par le dénominateur, puis prends la racine carrée du quotient.','La racine carrée positive est le nombre qui, multiplié par lui-même, redonne le quotient.'],
          'N = √[(4 800 × 10 × 0,20) ÷ (2 × 48)] = √(9 600 ÷ 96) = √100 = 10 commandes par an.'),
        number('swQ','Quantité économique Q',480,'unités/commande',
          ['La demande annuelle est répartie en N commandes égales.','Divise C par N. Vérifie ensuite que N × Q couvre toute l’année.'],
          'Q = C ÷ N = 4 800 ÷ 10 = 480 unités par commande. Dix réceptions de 480 unités couvrent les 4 800 unités annuelles.')
      ],{skill:'Cadence optimale et quantité économique',action:'Reprends le numérateur, le dénominateur puis la racine de la fraction entière. Termine par le contrôle N × Q = C.'}),
    mission('arbitrage','Décider de la cadence du dépôt',7,'wilson',
      'Compare ton résultat à une autre cadence. Vérifie ce qui arrive dans la réserve, chiffre les deux coûts à l’optimum et motive ta décision pour l’équipe.',[
        ['Accord fournisseur','Les livraisons se font par lots entiers de 120 unités. Pour un essai de cadence, conserve la demande annuelle de 4 800 unités et des livraisons égales.'],
        ['Plan de réserve','Au maximum, 600 unités peuvent tenir dans la réserve. Entre deux arrivages, le stock décroît régulièrement du lot reçu jusqu’à zéro.']
      ],[
        number('swAverage','Stock moyen au rythme retenu',240,'unités',
          ['Observe les deux extrémités d’un cycle : juste après le camion, puis juste avant le suivant.','Avec une consommation régulière entre Q et zéro, prends la moyenne de ces deux niveaux.'],
          'Le stock moyen vaut (480 + 0) ÷ 2 = 240 unités. La capacité s’apprécie au maximum de 480 unités, au moment de la réception.'),
        number('swOrderCost','Coût annuel de passation',480,'€/an',
          ['Chaque commande mobilise une fois le service achats.','Multiplie la cadence N par les frais P d’un bon de commande.'],
          '10 commandes × 48 € de frais par commande = 480 € de passation dans l’année.'),
        number('swHoldCost','Coût annuel de possession',480,'€/an',
          ['Passe des unités détenues en moyenne à leur valeur en euros.','Multiplie le stock moyen par le prix unitaire puis par le taux annuel en décimal.'],
          'La valeur moyenne s’élève à 240 × 10 = 2 400 €. La possession annuelle coûte 2 400 × 0,20 = 480 €.'),
        number('swTotal','Coût annuel de gestion',960,'€/an',
          ['Repère les deux dépenses qui changent avec la cadence.','Additionne les frais annuels de passation et de possession. Les marchandises ont leur propre budget.'],
          '480 + 480 = 960 € de gestion par an. Les deux composantes ont la même valeur à cet optimum théorique. Les achats annuels s’élèvent séparément à 48 000 €.'),
        number('swLots','Lots fournisseur par réception',4,'lots',
          ['Un lot fournisseur contient 120 unités.','Divise la quantité économique par 120 et vérifie que le résultat est entier.'],
          '480 ÷ 120 = 4 lots entiers ; 480 unités restent dans la limite de 600. La cadence théorique respecte les deux contraintes.')
      ],{skill:'Arbitrage coût de gestion et faisabilité',action:'Teste séparément les lots et la place disponible, puis compare passation et possession à demande annuelle constante.'})
  ];
  const pieces = {
    dossier:{label:'Traitement d’un bon',value:'48 € par bon',letter:'P',help:'Une commande supplémentaire déclenche ces frais, quelle que soit la taille de la livraison.'},
    usage:{label:'Prévision des sorties',value:'4 800 unités sur 12 mois',letter:'C',help:'Cette quantité doit couvrir l’année entière. Elle se répartira entre toutes les livraisons.'},
    detention:{label:'Détention en réserve',value:'20 % par an',letter:'T',help:'Ce taux annuel porte sur la valeur moyenne des marchandises immobilisées.'},
    tarif:{label:'Tarif des marchandises',value:'10 € la pièce',letter:'Pu',help:'Cette valeur sert à convertir des unités de marchandise en euros.'}
  };
  const slots = {
    C:{label:'Consommation annuelle',unit:'unités/an',piece:'usage'},
    Pu:{label:'Prix d’achat unitaire',unit:'€/unité',piece:'tarif'},
    T:{label:'Taux annuel de possession',unit:'% par an',piece:'detention'},
    P:{label:'Frais de passation',unit:'€/commande',piece:'dossier'}
  };
  const letters=Object.keys(slots);
  const owns=(object,key)=>Object.hasOwn(object,key);
  const formatter=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
  const fmt=n=>formatter.format(n);
  const unitWord=n=>n<2?'unité':'unités';
  const units=n=>fmt(n)+' '+unitWord(n);
  let movingReserve=null;
  const active=(c,id)=>c.m.id===id && !root.NCRCore.missionDone(c.m,c.state);
  const findQ=(c,id)=>c.m.questions.find(q=>q.id===id);
  const input=(c,id)=>c.field(findQ(c,id));
  const pressed=v=>v?' aria-pressed="true"':' aria-pressed="false"';
  const btn=(action,key,label,attrs='')=>'<button type="button" data-master="'+action+'" data-key="'+key+'" '+attrs+'>'+label+'</button>';
  const select=(action,key)=>'[data-master="'+action+'"][data-key="'+key+'"]';
  function assigned(w,letter){
    const value=w['swSlot'+letter];
    return owns(pieces,value)?value:'';
  }
  function registerComplete(w){return letters.every(letter=>assigned(w,letter)===slots[letter].piece);}
  function approved(w){return w.swRegistered==='yes' && registerComplete(w);}
  function registeredPieces(c,done){
    const w=c.work, selected=owns(pieces,w.swSelected)?w.swSelected:'', readonly=done||approved(w);
    return '<section class="sw-register" aria-labelledby="sw-register-heading"><div class="sw-reg-head"><h2 id="sw-register-heading" tabindex="-1">Registre des approvisionnements</h2><span>Exercice annuel</span></div>'+
      '<p>Choisis un relevé, puis la ligne du registre où tu souhaites l’inscrire.</p><div class="sw-sources">'+
      Object.entries(pieces).map(([key,p])=>btn('pick',key,'<span>'+p.label+'</span><strong>'+p.value+'</strong>',
        'class="sw-piece"'+pressed(selected===key)+(readonly?' disabled':''))).join('')+'</div>'+
      '<div class="sw-slots" id="sw-targets" tabindex="-1" role="group" aria-label="Lignes du registre">'+(selected?'<p class="sw-to-place">À placer : <strong>'+pieces[selected].value+'</strong></p>':'')+letters.map(letter=>{
        const p=pieces[assigned(w,letter)];
        return btn('place',letter,'<b>'+letter+'</b><span>'+slots[letter].label+'<small>'+slots[letter].unit+'</small></span><strong>'+(p?p.value:'À affecter')+'</strong>',
          'class="sw-slot"'+(readonly||!selected?' disabled':''));
      }).join('')+'</div><div class="sw-reg-control">'+(readonly?'<strong class="sw-ok">Registre contrôlé</strong>':
        btn('register','', 'Contrôler les affectations','class="sw-action"')+
        (Number(w.swRegisterTries)>=2?btn('align','','Voir les affectations expliquées','class="sw-link"'):''))+
      '</div><p class="sw-feedback" id="sw-reg-feedback" tabindex="-1" role="status">'+c.e(w.swRegisterFeedback||'')+'</p></section>'+
      '<section class="sw-paper"><h2>Préparer la feuille de calcul</h2><div class="sw-fields">'+input(c,'swRate')+input(c,'swBuy')+'</div></section>';
  }

  function showFormula(c,done){
    const loaded=c.work.swTransferred==='yes'||done;
    return '<section class="sw-formula" aria-labelledby="sw-formula-title"><div class="sw-formula-main">'+
      '<h2 id="sw-formula-title" tabindex="-1">Feuille de Wilson</h2>'+
      '<div class="sw-math" role="img" aria-label="N optimal égale la racine carrée de la fraction C fois Pu fois T sur deux fois P">'+
      '<span>N* =</span><span class="sw-root" aria-hidden="true">√</span><span class="sw-fraction"><span>C × Pu × T</span><span>2 × P</span></span></div>'+
      '<p>Reporte les quatre données du registre, puis garde cette formule sous les yeux pour remplir ta feuille.</p>'+
      (loaded?'<div class="sw-substitution" id="sw-substitution" tabindex="-1"><span>Substitution avec tes relevés</span><strong>√[(4 800 × 10 × 0,20) ÷ (2 × 48)]</strong></div>':
          btn('transfer','','Reporter mes relevés contrôlés','class="sw-action"'))+'</div>'+
      '<details class="sw-legend"><summary>Relire les symboles et leurs unités</summary><dl>'+letters.map(l=>'<div><dt>'+l+'</dt><dd>'+slots[l].label+' · '+slots[l].unit+'</dd></div>').join('')+
      '<div><dt>N*</dt><dd>Cadence optimale théorique · commandes/an</dd></div><div><dt>Q</dt><dd>Quantité à recevoir · unités/commande</dd></div></dl></details></section>'+
      '<section class="sw-paper sw-calculations"><h2>Calculer la cadence et le lot</h2>'+
      '<section class="sw-calc-step"><h3><b>1</b> Prépare la fraction</h3><p>Saisis le résultat de la multiplication du haut, puis celui de la multiplication du bas.</p><div class="sw-fields">'+input(c,'swTop')+input(c,'swBottom')+'</div></section>'+
      '<section class="sw-calc-step"><h3><b>2</b> Dimensionne les commandes</h3><p>Pour N, divise le haut par le bas puis prends la racine carrée. Pour Q, répartis les 4 800 unités entre tes N commandes.</p><div class="sw-fields">'+input(c,'swN')+input(c,'swQ')+'</div></section>'+
      '<p class="sw-crosscheck">Contrôle de cohérence : en multipliant tes deux derniers résultats, retrouves-tu les 4 800 unités de l’année ?</p></section>';
  }

  function plan(frequency){
    if(!Number.isSafeInteger(frequency)||frequency<=0||frequency>data.annual)return null;
    const quantity=data.annual/frequency, mean=quantity/2, orderCost=frequency*data.order;
    const holdCost=mean*data.price*data.rate;
    return {frequency,quantity,mean,orderCost,holdCost,total:orderCost+holdCost,
      capacityOK:quantity<=data.capacity,packOK:data.annual%(data.pack*frequency)===0};
  }
  const optimal=Math.sqrt(data.annual*data.price*data.rate/(2*data.order));
  const getTrial=(w)=>plan(root.NCRCore.numeric(w.swTrial));
  // Even steps are an empty reserve, odd steps show a just-received lot.
  // The final even step closes the year without adding a fictitious delivery.
  function deliveryState(p,saved){
    const n=Number(saved), end=2*p.frequency;
    const step=Number.isSafeInteger(n)?Math.max(0,Math.min(n,end)):0;
    const received=step%2===1, finished=step===end, count=Math.ceil(step/2);
    return {step,end,received,finished,count,stock:received?p.quantity:0};
  }
  function stockDisplay(p,s,animate){
    const count=fmt(s.count), next=fmt(s.count+1);
    const title=s.finished?'Fin de la consommation annuelle':s.received?'Après la livraison '+count:'Avant la livraison '+next;
    const change=s.received?'Le camion apporte '+units(p.quantity)+' à une réserve vide.':
      s.step===0?'La réserve est vide. Fais entrer le premier lot.':
      'Le lot de '+units(p.quantity)+' a été consommé progressivement.';
    const remaining=data.capacity-s.stock;
    const space=remaining<0?'Dépassement théorique de '+units(-remaining):
      remaining===0?'Réserve pleine':units(remaining)+' de place disponible';
    const fill=100*Math.min(p.quantity/data.capacity,1);
    const nextAction=s.received?'Écouler le lot '+count:'Recevoir la livraison '+next;
    const jump=p.frequency>1
      ?(s.step<s.end-2?btn('delivery-last','','Aller avant la dernière livraison','class="sw-jump"'):
        btn('delivery-first','','Revenir au début de l’année','class="sw-jump"'))
      :'';
    return '<div class="sw-dock"><div class="sw-dock-head"><h4>Suivre les livraisons</h4><span>'+count+' / '+fmt(p.frequency)+(p.frequency===1?' réception':' réceptions')+'</span></div>'+
      '<div id="sw-delivery-state" tabindex="-1" role="status" data-step="'+s.step+'" data-stock="'+s.stock+'">'+
      '<p class="sw-event">'+title+'</p><p class="sw-measure"><strong>'+fmt(s.stock)+'</strong> '+unitWord(s.stock)+' en stock</p><p>'+change+'</p>'+
      '<div class="sw-meter" aria-hidden="true"><svg viewBox="0 0 100 8" preserveAspectRatio="none" focusable="false">'+
      (s.received||animate?'<rect class="'+(s.received?'sw-inbound':'sw-outbound')+(animate?' sw-moving':'')+'" width="'+fill+'" height="8"/>':'')+
      '</svg></div><div class="sw-gauge-label"><span>'+space+'</span><span>Capacité <b>600 unités</b></span></div></div>'+
      '<div class="sw-playback">'+btn('delivery-next','',s.finished?'Année terminée':nextAction+' →','class="sw-next" aria-describedby="sw-delivery-state"'+(s.finished?' disabled':''))+
      btn('delivery-prev','','‹ Revenir d’une étape','class="sw-prev" aria-describedby="sw-delivery-state"'+(s.step===0?' disabled':''))+jump+'</div></div>';
  }
  function cycleProfile(p){
    return '<details class="sw-cycle"><summary>Lire le profil d’un lot</summary><figure>'+
      '<svg viewBox="0 0 200 64" aria-hidden="true" focusable="false"><path d="M5 58 V6 L194 58Z" class="sw-cycle-area"/>'+
      '<path d="M5 32 H194" class="sw-cycle-mean"/><path d="M5 58 V6 L194 58" class="sw-cycle-stock"/></svg>'+
      '<figcaption>La réception fait passer le stock de 0 à '+units(p.quantity)+'. La pente représente la consommation régulière jusqu’à 0. Le pointillé marque le stock moyen du cycle.</figcaption></figure></details>';
  }
  function trialView(p,done,step,animate){
    const hideBudget=p.frequency===optimal&&!done;
    return '<div class="sw-trial"><h3>Essai de '+fmt(p.frequency)+' commande'+(p.frequency>1?'s':'')+' par an</h3>'+
      '<p>4 800 unités réparties en '+fmt(p.frequency)+' livraison'+(p.frequency>1?'s':'')+' de <strong>'+units(p.quantity)+'</strong>'+(!Number.isInteger(p.quantity)?' environ (lot théorique non entier)':'')+'.</p>'+
      '<ul class="sw-constraints"><li class="'+(p.capacityOK?'sw-ok':'sw-stop')+'">'+(p.capacityOK?'Réserve suffisante':'Réserve dépassée de '+units(p.quantity-data.capacity))+'</li>'+
      '<li class="'+(p.packOK?'sw-ok':'sw-stop')+'">'+(p.packOK?'Conditionnement respecté':'Quantité incompatible avec les lots de 120')+'</li></ul>'+
      (!p.capacityOK||!p.packOK?'<p class="sw-hypothesis">Cet essai illustre un lot théorique. Le dépôt ne peut pas retenir cette livraison.</p>':'')+
      stockDisplay(p,deliveryState(p,step),animate)+cycleProfile(p)+
      (hideBudget?'<p class="sw-trial-foot">À toi de chiffrer les frais de cette cadence sur le bordereau.</p>':
      '<dl class="sw-costs"><div><dt>Passation sur un an</dt><dd>'+fmt(p.orderCost)+' €</dd></div><div><dt>Possession sur un an</dt><dd>'+fmt(p.holdCost)+' €</dd></div><div><dt>Gestion annuelle</dt><dd>'+fmt(p.total)+' €</dd></div></dl>')+'</div>';
  }
  function history(w){
    if(!Array.isArray(w.swHistory))return [];
    return [...new Set(w.swHistory.map(v=>root.NCRCore.numeric(v)).filter(n=>plan(n)))].slice(-8);
  }
  function otherTrial(w){return history(w).some(n=>n!==optimal);}
  function compareTrials(w){
    const compared=history(w).filter(n=>n!==optimal);
    if(!compared.length)return '';
    return '<details class="sw-comparison"><summary>Relire mes autres cadences ('+compared.length+')</summary><ul>'+compared.map(n=>{
      const p=plan(n);
      return '<li><strong>'+n+' commandes/an</strong> · '+fmt(p.quantity)+' u./commande · '+fmt(p.orderCost)+' € de passation + '+fmt(p.holdCost)+' € de possession = '+fmt(p.total)+' €/an. '+(p.packOK&&p.capacityOK?'Livraison réalisable.':'Contraintes à revoir.')+'</li>';
    }).join('')+'</ul></details>';
  }
  function draftStatus(p,candidate){
    if(!p)return 'Saisis un nombre entier, puis sélectionne « Tester la cadence ».';
    if(root.NCRCore.numeric(candidate)!==p.frequency)return 'Choisis « Tester la cadence » pour mettre à jour le résultat affiché.';
    return '';
  }
  function dispatch(c,done){
    const w=c.work, p=getTrial(w);
    const animate=movingReserve===w;
    movingReserve=null;
    return '<section class="sw-dispatch" aria-labelledby="sw-dispatch-heading"><div class="sw-dispatch-title"><h2 id="sw-dispatch-heading" tabindex="-1">Simulateur de la réserve</h2><p>Teste un autre rythme de commande, puis celui de ta feuille de Wilson. Le dépôt doit toujours approvisionner 4 800 unités sur l’année.</p></div>'+
      '<div class="sw-hypothesis-input"><label for="sw-cadence">Combien de commandes veux-tu passer en un an ?</label><div class="sw-controls">'+
      '<div class="sw-unit-input"><input id="sw-cadence" type="text" inputmode="numeric" enterkeyhint="go" maxlength="4" placeholder="Ex. 8" aria-describedby="sw-cadence-unit sw-draft-status" autocomplete="off" value="'+c.e(w.swCandidate||'')+'"'+(done?' readonly':'')+'><span id="sw-cadence-unit">commandes/an</span></div>'+
      btn('simulate','','Tester la cadence','class="sw-action"'+(done?' disabled':''))+'</div><p id="sw-draft-status" role="status">'+draftStatus(p,w.swCandidate)+'</p></div>'+
      '<div id="sw-result" tabindex="-1"><p class="sw-feedback" role="status">'+c.e(w.swTrialFeedback||'')+'</p>'+
      (p?trialView(p,done,w.swDeliveryStep,animate):'')+'</div>'+
      compareTrials(w)+(p&&!done?btn('adopt','','Retenir cette cadence','class="sw-action"'):'')+
      (w.swDecisionN?'<p class="sw-signed">Proposition enregistrée : '+c.e(w.swDecisionN)+' commandes par an</p>':'')+'</section>'+
      '<section class="sw-paper"><h2>Bordereau de la proposition</h2><p>Utilise ici la cadence optimale que tu as retenue. Conserve ton autre essai pour expliquer ton choix.</p>'+
      '<div class="sw-fields">'+c.m.questions.map(q=>c.field(q)).join('')+'</div>'+
      '<label class="sw-note-label" for="sw-decision">Ta consigne au service achats</label><p id="sw-note-prompt">Explique le compromis entre les deux frais, puis indique comment tu as vérifié les lots et la place en réserve.</p>'+
      '<textarea id="sw-decision" rows="3" maxlength="650" aria-describedby="sw-note-prompt"'+(done?' readonly':'')+'>'+c.e(w.swReason||'')+'</textarea></section>';
  }
  function render(c,done){
    const surfaces={releves:registeredPieces,cadence:showFormula,arbitrage:dispatch};
    return '<div class="sw-workshop">'+surfaces[c.m.id](c,done)+'</div>';
  }
  function checkRegister(w,guided){
    w.swRegisterTries=String(Math.min(9999,(Number(w.swRegisterTries)||0)+1));
    const mismatch=letters.find(l=>assigned(w,l)!==slots[l].piece);
    if(!w.swRegisterFirst)w.swRegisterFirst=mismatch?'à revoir':'validé';
    if(guided){
      for(const l of letters)w['swSlot'+l]=slots[l].piece;
      w.swRegisterGuided='oui';
    }
    if(guided||!mismatch){
      w.swRegistered='yes';w.swSelected='';
      w.swRegisterFeedback=guided?'C reprend les sorties annuelles, Pu le tarif d’une pièce, T le taux appliqué au stock moyen et P le traitement d’un bon.':'Les quatre relevés sont correctement affectés. Tu peux saisir le taux et la valeur des marchandises.';
    }else{
      w.swRegisterFeedback='Vérifie la ligne '+mismatch+' ('+slots[mismatch].label.toLowerCase()+'). '+pieces[slots[mismatch].piece].help;
    }
  }
  function act(c,d){
    const w=c.work, action=d.master, key=d.key;
    if(active(c,'releves')){
      if(approved(w))return null;
      if(action==='pick'&&owns(pieces,key)){
        w.swSelected=key;w.swRegisterFeedback=pieces[key].help+' Choisis sa ligne dans le registre.';
        return '#sw-targets';
      }
      if(action==='place'&&owns(slots,key)&&owns(pieces,w.swSelected)){
        const selected=w.swSelected;
        for(const l of letters)if(assigned(w,l)===selected)delete w['swSlot'+l];
        w['swSlot'+key]=selected;w.swSelected='';w.swRegisterFeedback='Relevé enregistré sur la ligne '+key+'.';
        const next=Object.keys(pieces).find(piece=>!letters.some(l=>assigned(w,l)===piece));
        return next?select('pick',next):select('register','');
      }
      if(action==='register'||(action==='align'&&Number(w.swRegisterTries)>=2)){
        checkRegister(w,action==='align');return '#sw-reg-feedback';
      }
    }
    if(active(c,'cadence')&&action==='transfer'){w.swTransferred='yes';return '#sw-substitution';}
    if(c.m.id==='arbitrage'&&['delivery-prev','delivery-next','delivery-first','delivery-last'].includes(action)){
      const p=getTrial(w);
      if(!p)return null;
      const s=deliveryState(p,w.swDeliveryStep);
      const steps={'delivery-next':s.step+1,'delivery-prev':s.step-1,'delivery-first':0,'delivery-last':s.end-2};
      const next=steps[action];
      if(next<0||next>s.end)return null;
      w.swDeliveryStep=String(next);
      movingReserve=action==='delivery-next'?w:null;
      if(next===s.end)return select('delivery-prev','');
      return select(action==='delivery-prev'&&next>0?'delivery-prev':'delivery-next','');
    }
    if(active(c,'arbitrage')){
      if(action==='simulate'){
        const p=plan(root.NCRCore.numeric(w.swCandidate));
        w.swDeliveryStep='0';
        if(!p){w.swTrialFeedback='Saisis une cadence entière, de 1 commande par an à 1 commande par unité consommée (4 800).';w.swTrial='';return '#sw-result';}
        w.swTrial=String(p.frequency);
        const previous=history(w).filter(v=>v!==p.frequency);
        w.swHistory=[...previous,p.frequency].slice(-8).map(String);
        w.swTrialFeedback='';return '#sw-result';
      }
      if(action==='adopt'){
        const p=getTrial(w);
        if(!p||p.frequency!==root.NCRCore.numeric(w.swCandidate)){w.swTrialFeedback='Teste la cadence que tu viens de saisir avant de la retenir.';return '#sw-result';}
        if(!p.capacityOK||!p.packOK)w.swTrialFeedback='Le fournisseur et la réserve doivent tous deux accepter la quantité. Essaie une autre cadence.';
        else if(p.frequency!==optimal)w.swTrialFeedback='Ce plan est réalisable. Compare son coût au rythme optimal établi sur ta feuille de Wilson.';
        else if(!otherTrial(w))w.swTrialFeedback='Teste aussi un autre rythme, compare les coûts, puis reviens retenir ta proposition.';
        else{w.swDecisionN=String(p.frequency);w.swTrialFeedback='Cadence retenue pour le bordereau du service achats.';}
        return '#sw-result';
      }
    }
    return null;
  }
  function recordInput(c,el){
    if(el.dataset?.question||!active(c,'arbitrage'))return false;
    if(el.id==='sw-cadence'){
      c.work.swCandidate=String(el.value).slice(0,4);
      const status=el.ownerDocument?.getElementById('sw-draft-status');
      if(status)status.textContent=draftStatus(getTrial(c.work),c.work.swCandidate);
      return true;
    }
    if(el.id==='sw-decision'){c.work.swReason=String(el.value).slice(0,650);return true;}
    return false;
  }
  function requirement(c){
    const w=c.work;
    if(c.m.id==='releves'&&!approved(w))return 'Affecte les quatre relevés, puis contrôle ton registre.';
    if(c.m.id==='cadence'&&w.swTransferred!=='yes')return 'Reporte tes relevés contrôlés sur la feuille de Wilson.';
    if(c.m.id==='arbitrage'){
      if(!otherTrial(w)||Number(w.swDecisionN)!==optimal)return 'Teste deux cadences, compare leurs conséquences puis retiens la cadence adaptée.';
      if(!String(w.swReason||'').trim())return 'Rédige ta consigne au service achats à partir de tes essais.';
    }
    return '';
  }
  function trace(w,id){
    if(id==='releves'&&approved(w))return letters.map(l=>l+' — '+slots[l].label+' : '+pieces[slots[l].piece].value).join(' ; ')+'. Contrôles du registre : '+w.swRegisterTries+(w.swRegisterGuided?' (correction expliquée consultée).':'.');
    if(id==='cadence'&&w.swTransferred==='yes')return 'Feuille de calcul montée avec les relevés de l’année : N* = √[(4 800 × 10 × 0,20) ÷ (2 × 48)] ; Q = 4 800 ÷ N.';
    if(id==='arbitrage'&&w.swDecisionN){
      const tested=history(w).map(n=>{const p=plan(n);return n+' commandes/an : '+fmt(p.quantity)+' unités/commande, '+fmt(p.total)+' €/an de gestion'+(!p.capacityOK?' (capacité dépassée)':'')+(!p.packOK?' (lot incompatible)':'');});
      return 'Cadence retenue : '+w.swDecisionN+' commandes/an. Essais : '+tested.join(' ; ')+'.\n'+String(w.swReason||'');
    }
    return '';
  }
  // Enter in this what-if input runs its simulation before the containing form
  // can submit the student's assessed calculations.
  root.document?.addEventListener('keydown',event=>{
    const target=event.target;
    if(event.key!=='Enter'||event.isComposing||target.id!=='sw-cadence'||target.readOnly)return;
    event.preventDefault();
    target.form?.querySelector('[data-master="simulate"]')?.click();
  });
  root.SMWilson={missions,render,act,recordInput,requirement,trace,plan};
})(window);
