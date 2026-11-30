/* Each room has its own working surface. All controls are operable by keyboard. */
(function (root) {
  'use strict';
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(value);
  const control = (name,value,label,active) => '<button type="button" data-scene="'+name+'" data-value="'+e(value)+'" aria-pressed="'+Boolean(active)+'">'+e(label)+'</button>';
  const valid = (state,id) => NCRCore.done(state.answers[id]);
  const doneValue = (state,id) => valid(state,id)?state.answers[id].value:null;
  const visited = (work,key,value) => work[key+'History']?.includes(value);
  function studio(game,m,state,work) {
    const label = '<div class="tea-label"><span>Studio Thé</span><strong>Feuille<br>Claire</strong><small>Les thés expliqués</small></div>';
    if(m.scene==='mirror') return '<div class="split-image"><div><small>BRIEF DE L’AGENCE</small><strong>Spécialiste</strong></div><div><small>RETOURS CLIENTS</small><strong>Promotions</strong></div></div>';
    if(m.scene==='vault') return '<div class="vault"><div class="vault-wheel" aria-hidden="true">✳</div><div><strong>Vérifications du nom</strong><p>Disponibilité non établie dans le dossier de simulation</p></div></div>';
    if(m.scene==='press'){
      const step=work.pressStep||'preparer';
      return '<div class="press">'+label+'<div><small>IMPRIMERIE</small><strong>'+
        (valid(state,'appui')?'Circuit de validation préparé':'Bon à tirer en attente')+'</strong>'+
        '<div class="scene-controls">'+control('pressStep','preparer','Préparer',step==='preparer')+
        control('pressStep','engager','Engager la dépense',step==='engager')+'</div>'+
        '<p class="scene-result">'+(step==='preparer'?'Les conseils de préparation et la présentation des origines peuvent être travaillés.':'L’impression engage la dépense. Le dossier ne contient encore aucune recherche de disponibilité du nom.')+'</p></div></div>';
    }
    return '<div class="studio-desk"><div class="studio-note"><small>STUDIO THÉ</small><strong>Plan de gamme</strong><span>Maquettes d’agence</span></div>'+label+(m.scene==='studio'?label:'')+'<div class="studio-swatch" aria-hidden="true"></div></div>';
  }
  function shop(game,m,state,work) {
    const page=work.shop||'catalogue', changed=valid(state,'correctifs'), after=changed&&work.preview!=='avant';
    const cart=work.cart==='yes', modelId=work.model||'base';
    const modelLabel=id=>id==='plus'?'Mobile Plus':'Mobile Local';
    const model=modelLabel(modelId), cartModel=work.cartModel||'base';
    const chosenCase=work.accessory===modelId;
    const steps=['Panier','Compte','Livraison','Validation','Paiement'];
    const ordered=doneValue(state,'etapes');
    let body;
    if(page==='catalogue')body='<div class="shop-tiles"><div><span class="device"></span><b>Téléphone Mobile Local</b>'+control('shop','fiche','Voir la fiche')+'</div><div><span class="device plus"></span><b>Téléphone de gamme supérieure</b>'+control('shop','comparateur','Comparer')+'</div></div>';
    if(page==='fiche'||page==='comparateur'){
      const showRule=after||valid(state,'filtre')&&page==='comparateur';
      body='<div class="shop-product"><span class="device '+(work.model==='plus'?'plus':'')+'"></span><div><small>FICHE PRODUIT</small><h3>'+e(model)+'</h3><div class="scene-controls">'+control('model','base','Modèle de base',work.model!=='plus')+control('model','plus','Gamme supérieure',work.model==='plus')+'</div><p>'+ (showRule?'Compatibilité : coque du modèle '+e(model)+' uniquement.':'Coque proposée · compatibilité non renseignée.') +'</p>'+
        '<div class="scene-controls">'+control('cart','yes',cart&&cartModel===modelId?'Voir le panier':'Ajouter le téléphone au panier',cart&&cartModel===modelId)+
        (showRule?control('accessory',work.model||'base',chosenCase?'Coque compatible ajoutée':'Ajouter la coque compatible',chosenCase):'')+'</div>'+'</div></div>';
    }
    if(page==='magasin')body='<div class="shop-message"><small>POINT DE VENTE</small><h3>Essai en magasin</h3><p>La cliente a comparé le modèle sur le site avant de l’essayer et de l’acheter chez Mobile Local.</p></div>';
    if(page==='panier'){
      const stage=Number(work.checkout||0);
      const showDelivery=after||stage>=2;
      body='<div class="shop-message"><h3>'+e(steps[stage])+'</h3><p>'+(cart?e(modelLabel(cartModel))+' · 1 téléphone'+(work.accessory===cartModel?' · 1 coque compatible':''):'Le panier est vide. Ajoute un téléphone depuis la fiche.')+'</p>'+
        (showDelivery?'<p class="scene-result">Livraison · Le jeu affiche l’emplacement des frais et délais. Le dossier ne fournit pas de montant ni de délai chiffré.</p>':'<p>Les modalités apparaissent après l’écran de compte.</p>')+
        (ordered?'<ol class="shop-steps">'+steps.map((s,i)=>'<li '+(i===stage?'aria-current="step"':'')+'>'+s+'</li>').join('')+'</ol>':'')+
        '<div class="scene-controls">'+(stage>0?control('checkout',String(stage-1),'Étape précédente'):'')+(cart&&stage<4?control('checkout',String(stage+1),'Continuer vers '+steps[stage+1]):'')+'</div>'+
        (stage===1?'<p>Compte de test simulé. Aucune coordonnée n’est demandée.</p>':'')+(stage===4?'<p>Fin de la recette. Aucun paiement.</p>':'')+'</div>';
    }
    return '<div class="shop-window"><div class="shop-bar"><strong>mobile<span>local</span></strong><div class="scene-controls">'+
      [['catalogue','Catalogue'],['fiche','Fiche'],['comparateur','Comparateur'],['magasin','Magasin'],['panier','Panier'+(cart?' · 1':'')]].map(([id,label])=>control('shop',id,label,page===id)).join('')+
      '</div></div>'+(changed?'<div class="preview-switch scene-controls">'+control('preview','avant','Avant correction',!after)+control('preview','apres','Après correction',after)+'</div>':'')+body+'</div>';
  }
  const coords=[[168,124],[468,124],[544,274]];
  function map(game,m,state,work) {
    const mode=work.layer||'temps', active=work.pin||'A';
    const selected=game.territory.find(p=>p.name===active)||game.territory[0];
    const legend=mode==='temps'?'Temps d’accès et zones selon la convention':mode==='distance'?'Distance · contours schématiques':'Tickets anonymes · origine observée';
    const contours=mode==='temps'?'<path d="M86 146 Q109 29 314 55 Q498 33 592 156 Q665 313 492 374 Q233 391 97 283Z" fill="#294662"/><path d="M123 150 Q173 62 331 102 Q485 129 581 264 Q540 344 326 337 Q113 315 123 150Z" fill="#285779"/><path d="M151 139 Q219 84 321 134 Q405 171 351 248 Q280 302 185 229Z" fill="#1c7395"/>':mode==='distance'?'<ellipse cx="318" cy="184" rx="285" ry="145" fill="none" stroke="#91b1c9" stroke-dasharray="8 6"/><ellipse cx="318" cy="184" rx="190" ry="97" fill="none" stroke="#d6e7f3" stroke-dasharray="8 6"/>':'';
    const buildings=coords.map(([x,y])=>'<g transform="translate('+(x-35)+' '+(y-47)+')"><path d="M0 16L21 5 42 16 21 27Z" fill="#cbdcec"/><path d="M0 16V38L21 50V27Z" fill="#537792"/><path d="M21 27V50L42 38V16Z" fill="#7197ac"/></g>').join('');
    const roads=coords.map(([x,y],i)=>'<path d="M318 184 '+(i===1?'L410 211 L451 148 ':'')+'L'+x+' '+y+'" stroke="#ffd48a" stroke-width="4" fill="none"/>').join('');
    const pins=coords.map(([x,y],i)=>{
      const p=game.territory[i], zone=doneValue(state,'zone'+p.name);
      const value=mode==='temps'?p.time+' min':mode==='distance'?p.km+' km':p.tickets+' tickets';
      const fill=mode==='temps'&&zone!==null?['#57d1b6','#75bbff','#ffcb75'][Number(zone)]:'#d9edff';
      const circle=mode==='tickets'?20+Math.sqrt(p.tickets)*3:19;
      return '<g><circle cx="'+x+'" cy="'+y+'" r="'+circle+'" fill="'+fill+'" opacity="'+(mode==='tickets'?'.22':'.94')+'"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="'+(mode==='tickets'?'#fff':'#13263d')+'" font-weight="700">'+p.name+'</text><text x="'+x+'" y="'+(y+38)+'" text-anchor="middle" fill="#fff">'+value+'</text></g>';
    }).join('');
    const description='Commune '+selected.name+' · '+selected.km+' km · '+selected.time+' min · '+selected.tickets+' tickets'+(selected.name==='B'?' · accès par le pont':'');
    const compare=game.territory.find(p=>p.name===work.compare&&p.name!==active);
    const comparison=compare?'<p class="scene-result">Comparatif · '+e(
      selected.name+' : '+selected.km+' km / '+selected.time+' min · '+compare.name+' : '+compare.km+' km / '+compare.time+' min')+'</p>':'';
    return '<div class="map-room" data-layer="'+e(mode)+'"><div class="scene-controls map-toolbar">'+[['temps','Temps'],['distance','Distance'],['tickets','Tickets']].map(([k,v])=>control('layer',k,v,k===mode)).join('')+'</div>'+
      '<svg viewBox="0 0 660 405" aria-hidden="true"><defs><pattern id="gridMap" width="44" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M44 0H0V28" fill="none" stroke="#426a86" opacity=".55"/></pattern></defs><rect width="660" height="405" fill="#142c42"/><path d="M0 135L280 0 660 70V310L405 405 0 319Z" fill="#20465a"/><rect width="660" height="405" fill="url(#gridMap)"/>'+contours+'<path d="M380 0Q340 121 451 151T484 405" fill="none" stroke="#1aa1e2" stroke-width="13"/>'+roads+buildings+'<path d="M430 174L473 126" stroke="#fff" stroke-width="5"/><text x="515" y="183" fill="#fff">Pont</text><rect x="307" y="173" width="22" height="22" rx="3" fill="#2997ff"/><text x="318" y="222" text-anchor="middle" fill="#fff">Optique Locale</text>'+pins+'</svg>'+
      '<div class="scene-controls map-pins">'+game.territory.map(p=>control('pin',p.name,'Commune '+p.name,p.name===active)).join('')+'</div><p>'+e(legend)+' · '+e(description)+'</p>'+
      (m.id==='acces'?'<div class="scene-controls compare-controls"><span>Comparer avec</span>'+
        game.territory.filter(t=>t.name!==active).map(p=>control('compare',p.name,'Comparer avec '+p.name,compare?.name===p.name)).join('')+'</div>'+comparison:'')+'</div>';
  }
  function investigation(game,m,state,work) {
    let info='<div class="evidence-sheet"><small>PIÈCE 01 · DÉPOUILLEMENT</small><strong>Maison Lecture</strong><p>Âge × satisfaction</p><span>100 répondants</span></div><div class="evidence-sheet"><small>PIÈCE 03 · NOTE À VÉRIFIER</small><q>36 contre 30</q><span>Comparaison des effectifs</span></div>';
    if(['taux','preuve'].includes(m.id)){
      const lens=work.lens||'effectifs';
      const ratesReady=valid(state,'tauxJeunes')&&valid(state,'tauxAines');
      const data=lens==='taux'?
        [['Moins de 30 ans',doneValue(state,'tauxJeunes'),'%'],['30 ans et plus',doneValue(state,'tauxAines'),'%']]:
        [['Moins de 30 ans',30,'satisfaits'],['30 ans et plus',36,'satisfaits']];
      const compare=lens==='effectifs'||ratesReady;
      info='<div class="evidence-chart"><div class="scene-controls">'+control('lens','effectifs','Effectifs',lens==='effectifs')+
        control('lens','taux','Taux par groupe',lens==='taux')+'</div>'+
        (compare?data.map(([label,value,unit])=>'<b>'+e(label)+'</b><meter min="0" max="'+(lens==='taux'?100:40)+
          '" value="'+e(value)+'" aria-label="'+e(label+' : '+value+' '+unit)+'"></meter><span>'+e(value+' '+unit)+'</span>').join(''):
          '<p>Valide les deux taux pour comparer les groupes sur leur propre base.</p>')+'</div>'+
        '<div class="evidence-sheet"><small>NOTE INITIALE</small><q>36 contre 30</q><span>Effectifs, avant comparaison des taux</span></div>';
    }
    return '<div class="investigation-board">'+info+(valid(state,'verdict')?'<div class="case-verdict">Commentaire rectifié · Les dénominateurs changent la lecture</div>':'')+'</div>';
  }
  function pareto(game,state) {
    const points=game.stock.flatMap((item,i)=>{
      const value=doneValue(state,'cumul'+item.id);
      return value===null?[]:[[58+i*93,182-Number(value)*1.54,item.id,value]];
    });
    if(!points.length)return '<p class="scene-result">Valide un cumul pour fixer le premier point de la courbe.</p>';
    const all=points.length===game.stock.length;
    return '<div class="pareto"><svg viewBox="0 0 478 215" role="img" aria-label="'+e('Cumuls validés : '+points.map(([, ,id,v])=>id+' '+v+' %').join(', '))+'"><path d="M30 30V182H468 M30 59H468" fill="none" stroke="#7893b1" stroke-dasharray="4 3"/><text x="30" y="23" fill="#d5e9fa">100 %</text><text x="35" y="55" fill="#fbd08b">80 %</text>'+
      (all?'<polyline class="pareto-line" pathLength="1" points="'+points.map(([x,y])=>x+','+y).join(' ')+'" fill="none" stroke="#5fb3ff" stroke-width="4"/>':'')+
      points.map(([x,y,id,v])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#fff"/><text x="'+x+'" y="'+(y+24)+'" fill="#d5e9fa" text-anchor="middle">'+v+' %</text><text x="'+x+'" y="204" fill="#fff" text-anchor="middle">'+id+'</text>').join('')+'</svg></div>';
  }
  function warehouse(game,m,state,work) {
    if(m.id==='abc')return '<div class="abc-board">'+[['A',10,60],['B',40,30],['C',50,10]].map(([name,q,ca])=>'<article><strong>Classe '+name+'</strong><span>'+q+' % des produits</span><meter min="0" max="100" value="'+ca+'" aria-label="Part de CA de la classe '+name+'"></meter><span>'+ca+' % du CA</span></article>').join('')+'</div>';
    if(m.id==='parts'||m.id==='pareto')return '<div class="warehouse-room">'+pareto(game,state)+'</div>';
    const active=work.shelf||'D';
    const picked=game.stock.find(s=>s.id===active)||game.stock[0];
    const measure=work.stockView||'ca';
    const instrument=m.id==='ordre'?'<div class="scene-controls stock-view">'+control('stockView','ca','Comparer le CA',measure==='ca')+
      control('stockView','units','Comparer les unités',measure==='units')+'</div>':'';
    const shelves=['D','B','E','A','C'].map(id=>{
      const ref=game.stock.find(s=>s.id===id);
      const value=measure==='ca'?ref.ca:ref.q;
      return '<div>'+control('shelf',id,'Casiers '+id,id===active)+
        (m.id==='ordre'?'<meter min="0" max="'+(measure==='ca'?8000:100)+'" value="'+value+
          '" aria-label="'+e(id+' · '+(measure==='ca'?money(value):value+' unités'))+'"></meter>':'')+'</div>';
    }).join('');
    return '<div class="warehouse-room">'+instrument+'<div class="racks">'+shelves+'</div><p class="scene-result">Référence '+picked.id+' · '+picked.q+' unités vendues · CA '+money(picked.ca)+(m.id==='suivi'?(doneValue(state,'creneau')===null?' · contrôle de base':' · '+(picked.id==='A'?'contrôle renforcé':'contrôle de base')):'')+'</p></div>';
  }
  function finance(game,m,state,work) {
    const month=work.month||'Janvier';
    const assigned=game.allocation.filter(([id])=>doneValue(state,id)!==null&&game.periods[Number(doneValue(state,id))]===month);
    const amounts={Janvier:'finJan',Février:'finFev'};
    const slot=amounts[month], balance=slot&&doneValue(state,slot);
    const feb=doneValue(state,'finFev');
    const delay=['0','500','1000'].includes(work.delay)?Number(work.delay):0;
    const sensitivity=m.id==='alerte'&&valid(state,'diagnostic')&&feb!==null?
      '<section class="finance-lab"><h3>Tester un retard d’encaissement</h3><p>Choisis un montant prévu en février qui serait encaissé plus tard. Le budget de référence reste celui du dossier.</p>'+
      '<div class="scene-controls">'+[0,500,1000].map(d=>control('delay',String(d),d?money(d)+' reportés':'Aucun retard',d===delay)).join('')+'</div>'+
      '<p class="scene-result">Hypothèse · '+e(money(Number(feb))+' − '+money(delay)+' = '+money(Number(feb)-delay))+' en fin de février</p></section>':'';
    return '<div class="finance-room"><div class="scene-controls">'+game.periods.map(p=>control('month',p,p,p===month)).join('')+'</div>'+
      '<div class="finance-ledger"><div><small>ÉCHÉANCES ENREGISTRÉES</small><h3>'+e(month)+'</h3>'+
      (assigned.length?'<ul>'+assigned.map(([,name])=>'<li>'+e(name)+'</li>').join('')+'</ul>':'<p>Affecte les pièces à un mois pour alimenter la chronologie.</p>')+
      '</div><div><small>SOLDE PRÉVISIONNEL</small><strong>'+(balance?money(Number(balance)):'—')+'</strong><p>'+(month==='Mars'?'Suivi des reports. Budget mensuel hors périmètre.':'Solde affiché après validation du budget.')+'</p></div></div>'+
      (m.id==='alerte'?'<p class="scene-result">'+(valid(state,'diagnostic')?'Alerte rectifiée · Soldes prévisionnels positifs':'Alerte direction · Déficit de février à vérifier')+'</p>':'')+sensitivity+'</div>';
  }
  const makers={studio,label:studio,mirror:studio,vault:studio,press:studio,shop,map,investigation,warehouse,finance};
  function render(game,m,state,work){return makers[m.scene]?.(game,m,state,work)||'';}
  function act(work,name,value) {
    work[name]=value;
    const history=name+'History';
    work[history]=[...new Set([...(work[history]||[]),value])].slice(0,18);
    if(name==='accessory'){work.cart='yes';work.cartModel=value;}
    if(name==='cart'){work.cartModel=work.model||'base';work.shop='panier';work.checkout='0';work.shopHistory=[...new Set([...(work.shopHistory||[]),'panier'])];}
  }
  function requirements(game,m,work){
    const need = (key,values) => values.every(v=>visited(work,key,v));
    if(m.id==='canaux'&&!need('shop',['fiche','magasin']))return 'Ouvre la fiche et l’écran Magasin dans la boutique.';
    if(m.id==='offre'&&!need('shop',['fiche','comparateur']))return 'Ouvre la fiche et le comparateur.';
    if(m.id==='tunnel'&&(!need('shop',['panier'])||!need('checkout',['2'])))return 'Ajoute le téléphone et avance jusqu’à l’écran Livraison.';
    if(game.theme==='commerce'&&m.id==='mesure'&&!need('preview',['avant','apres']))return 'Affiche la boutique avant et après correction.';
    if(game.theme==='map'&&m.id==='zones'&&!need('pin',['A','B','C']))return 'Inspecte les trois communes sur la carte.';
    if(game.theme==='map'&&m.id==='acces'&&!need('layer',['temps','distance']))return 'Affiche les couches Temps et Distance.';
    if(game.theme==='map'&&m.id==='parts'&&!need('layer',['tickets']))return 'Ouvre la couche Tickets.';
    if(game.theme==='warehouse'&&m.id==='ordre'&&!need('shelf',['A','B','C','D','E']))return 'Inspecte les cinq casiers de l’entrepôt.';
    if(game.theme==='finance'&&m.id==='dates'&&!need('month',game.periods))return 'Ouvre Janvier, Février et Mars dans la chronologie.';
    return '';
  }
  root.NCRScenes={render,act,requirements};
})(window);
