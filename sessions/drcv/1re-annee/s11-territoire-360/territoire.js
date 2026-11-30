/* Optique Locale — station cartographique. Les mesures proviennent de la fiche S11. */
(function () {
  'use strict';
  const places = ['A', 'B', 'C'];
  const zoneNames = ['Primaire', 'Secondaire', 'Tertiaire'];
  const missions = [
    {
      title:'Classer les communes',
      brief:'Place A, B et C dans leur zone selon le temps nécessaire pour rejoindre le magasin.',
      layers:['temps'], note:'Comment as-tu classé les communes situées exactement aux deux seuils ?'
    },
    {
      title:'Comparer les trajets',
      brief:'A et B sont à 3 km du magasin. Prévois leur ordre d’arrivée, puis compare B et C.',
      layers:['distance','temps'], note:'Compare A et B en kilomètres et en minutes. Que t’apprend ensuite le trajet depuis C ?'
    },
    {
      title:'Croiser les trajets et les tickets',
      brief:'B est en zone tertiaire. Relève son temps de trajet et son nombre de tickets pour vérifier sa fréquentation.',
      layers:['temps','tickets'], note:'Que montre la carte des trajets ? Que peux-tu établir avec le relevé de caisse ?'
    },
    {
      title:'Calculer la part des tickets',
      brief:'Ouvre les trois lots de caisse. Calcule la part de chaque commune dans les 200 tickets.',
      layers:['tickets'], note:'Interprète un pourcentage en précisant sa base et une limite de cette observation.'
    },
    {
      title:'Choisir où communiquer',
      brief:'Sélectionne les communes à cibler. Tu peux conserver un premier périmètre pour le comparer à un autre.',
      layers:['tickets','temps','distance'], note:'Pourquoi retiens-tu ce périmètre ? Cite un fait d’accès, un fait de caisse et une information à vérifier.'
    }
  ];

  const done = (c,id) => NCRCore.done(c.state.answers[id]);
  const finished = c => NCRCore.missionDone(c.m,c.state);
  const findPlace = (c,name) => c.game.territory.find(p=>p.name===name);
  const total = c => c.game.territory.reduce((sum,p)=>sum+p.tickets,0);
  const question = (c,id) => c.game.missions.flatMap(m=>m.questions).find(q=>q.id===id);
  const value = (c,id) => c.valueOf(question(c,id));
  const zoneOf = (c,name) => zoneNames[value(c,'zone'+name)] || '';
  const list = (w,key) => Array.isArray(w[key]) ? w[key] : [];
  function add(w,key,item) { w[key]=[...new Set([...list(w,key),item])]; }
  const targets = c => places.filter(name=>list(c.work,'planPlaces').includes(name));
  function planSummary(c){
    const chosen=targets(c);
    if(!chosen.length)return '';
    const base=total(c);
    const tickets=chosen.reduce((sum,name)=>sum+findPlace(c,name).tickets,0);
    const share=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(tickets*100/base);
    return 'Périmètre proposé · '+chosen.join(' + ')+'. Sur les '+base+' tickets étudiés, '+tickets+' viennent de ce périmètre ('+share+' %).';
  }
  // The original map kept one global marker and layer. Carry them into the
  // mission that was open when the learner saved, and only if it has no draft.
  function prepareSaved(saved,game){
    const work=saved.work, mission=game.missions[saved.state?.mission ?? 0];
    if(!mission || !work || typeof work!=='object')return;
    const markerKey='place'+mission.id, layerKey='view'+mission.id;
    if(work[markerKey]===undefined && places.includes(work.pin))work[markerKey]=work.pin;
    if(work[layerKey]===undefined && ['temps','tickets','distance'].includes(work.layer))work[layerKey]=work.layer;
    for(const name of places){
      const id='part'+name, legacy=work['lot'+name];
      if(typeof legacy!=='string')continue;
      saved.drafts ||= {};
      if(saved.drafts[id]===undefined && !NCRCore.done(saved.state?.answers?.[id]))saved.drafts[id]=legacy;
      delete work['lot'+name];
    }
    delete work.pin;
    delete work.layer;
  }
  const key = (c,kind) => kind+c.m.id;
  const active = c => {
    const name=c.work[key(c,'place')];
    return places.includes(name)?name:'';
  };
  const layer = c => {
    const allowed=missions[c.index].layers;
    const requested=c.work[key(c,'view')];
    return allowed.includes(requested)?requested:allowed[0];
  };
  const compared = c => places.includes(c.work.territoryCompare)&&c.work.territoryCompare!==active(c)?c.work.territoryCompare:'';
  const isConcluding = c => c.work.territoryPage===c.m.id || (finished(c) && c.work.reviewMap!==c.m.id);
  const button=(action,v,label,cls='tt-choice',extra='')=>'<button type="button" class="'+cls+'" data-territory="'+action+'" data-value="'+v+'" '+extra+'>'+label+'</button>';
  const pressed=on=>'aria-pressed="'+Boolean(on)+'"';

  function requirement(c){
    if(finished(c))return '';
    const w=c.work;
    switch(c.index){
      case 0: {
        const selected=active(c);
        if(selected&&!zoneOf(c,selected))return 'Choisis la zone de la commune '+selected+' à partir de son temps de trajet.';
        const missing=places.find(n=>!zoneOf(c,n));
        return missing?'Sélectionne la commune '+missing+' et affecte-la à une zone.':'';
      }
      case 1: {
        const pairs=list(w,'routePairs'), views=list(w,'routeViews');
        if(!pairs.includes('AB'))return 'Compare les communes A et B.';
        if(!pairs.includes('BC'))return 'Compare maintenant B et C.';
        if(!views.includes('distance'))return 'Observe les distances en kilomètres.';
        if(!views.includes('temps'))return 'Affiche les temps de trajet pour comparer.';
        return '';
      }
      case 2:
        if(!list(w,'observedB').includes('temps'))return 'Relève le temps de trajet de B.';
        if(!list(w,'observedB').includes('tickets'))return 'Relève le nombre de tickets provenant de B.';
        return '';
      case 3: {
        const missing=places.find(n=>!Number.isFinite(NCRCore.numeric(value(c,'part'+n))));
        return missing?'Inscris une part numérique pour le lot '+missing+'.':'';
      }
      default: return targets(c).length?'':'Choisis au moins une commune pour ta proposition.';
    }
  }
  function header(c){
    return '<header class="tt-head"><span class="tt-brand">Territoire 360</span><details class="tt-nav"><summary>Étapes de l’étude</summary>'+c.nav()+'</details></header>';
  }
  function notebook(c){
    return '<details class="tt-docs" '+(c.openDocument!==null?'open':'')+'><summary>Pièces de cette étape</summary>'+c.documents(c.m)+'</details>'+window.NCRTerritory.sourcebook(c);
  }
  function excerpts(c){
    return '<div class="tt-doc-excerpts">'+c.m.docs.map(([title,body])=>'<article><h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p></article>').join('')+'</div>';
  }
  function badge(label,measurement){
    return '<div class="tt-readout"><span>'+label+'</span><strong>'+measurement+'</strong></div>';
  }
  function compareTable(c,p,b){
    const a=findPlace(c,b),inTime=layer(c)==='temps';
    return '<table class="tt-ledger"><caption>Ton comparatif</caption><thead><tr><th>Commune</th><th>'+(inTime?'Temps d’accès':'Distance au magasin')+'</th></tr></thead><tbody>'+
      [p,a].map(x=>'<tr><th scope="row">'+x.name+'</th><td>'+(inTime?x.time+' min':x.km+' km')+'</td></tr>').join('')+'</tbody></table>';
  }
  function ticketRegister(c){
    return '<section class="tt-ticket-register"><h3>Registre de caisse</h3><p class="tt-legend-note">Un symbole représente 10 tickets anonymes. Sélectionne un lot pour le dépouiller.</p><div class="tt-ticket-lots">'+c.game.territory.map(p=>
      button('pin',p.name,'<strong>Commune '+p.name+'</strong><span class="tt-stamps" aria-hidden="true">'+'<i></i>'.repeat(p.tickets/10)+'</span><small>'+p.tickets+' tickets</small>','tt-ticket-lot',pressed(active(c)===p.name))).join('')+'</div></section>';
  }
  function areaTable(c){
    return '<table class="tt-ledger"><caption>Relevés de terrain et de caisse</caption><thead><tr><th>Commune</th><th>Accès</th><th>Tickets</th><th>Part</th></tr></thead><tbody>'+
      c.game.territory.map(p=>'<tr><th scope="row">'+p.name+'</th><td>'+p.time+' min</td><td>'+p.tickets+'</td><td>'+c.e(value(c,'part'+p.name))+' %</td></tr>').join('')+
      '</tbody></table>';
  }
  function controls(c){
    const w=c.work,p=findPlace(c,active(c)),unit=layer(c),name=p?.name;
    switch(c.index){
      case 0:
        return NCRPriseEnMain.render(c,{selected:name || '',finished:finished(c)});
      case 1: {
        if(!p)return '<h2>Trajets à comparer</h2><p>Sélectionne A sur la carte, puis compare avec B. Utilise les deux vues pour passer des kilomètres aux minutes.</p>';
        const other=compared(c);
        return '<h2>Comparer le trajet de '+name+'</h2>'+badge(unit==='temps'?'Temps jusqu’au magasin':'Distance au magasin',unit==='temps'?p.time+' min':p.km+' km')+
          '<div class="tt-choices" role="group" aria-label="Second trajet">'+places.filter(n=>n!==name).map(n=>button('compare',n,'Comparer avec '+n,'tt-choice',pressed(other===n))).join('')+'</div>'+
          (other?NCRTrajets.render(c,{selected:name,compare:other})+compareTable(c,p,other):'')+
          ((name==='B'||other==='B')?'<p>Le relevé de terrain signale un pont sur le trajet de B.</p>':'');
      }
      case 2: {
        const log=list(w,'observedB');
        return '<h2>Relevés de la commune B</h2>'+
          (name==='B'?badge(unit==='temps'?'Trajet depuis B':'Origines relevées en caisse',unit==='temps'?p.time+' min':p.tickets+' tickets')+
            (log.includes(unit)?'<p>Ce relevé figure dans ton carnet.</p>':button('record','',unit==='temps'?'Relever ce temps':'Relever ces tickets','tt-primary')):
            '<p>Sélectionne B sur la carte pour ouvrir sa fiche.</p>')+
          '<ul class="tt-progress-list"><li><span>Accès à B</span><strong>'+(log.includes('temps')?findPlace(c,'B').time+' min':'À relever')+'</strong></li><li><span>Tickets de B</span><strong>'+(log.includes('tickets')?findPlace(c,'B').tickets+' sur '+total(c):'À relever')+'</strong></li></ul>'+crossCheck(c,log);
      }
      case 3:
        if(!p)return '<h2>Lots de caisse</h2><p>Choisis une commune dans le registre ou sur la carte. Utilise le total de la caisse pour calculer sa part.</p>'+lotSummary(c);
        return '<h2>Lot de la commune '+name+'</h2><p class="tt-fraction"><b>'+p.tickets+' tickets de '+name+'</b> sur '+total(c)+' tickets observés</p>'+
          c.field(question(c,'part'+name))+'<p class="tt-legend-note">Le registre reprend ta saisie automatiquement.</p>'+
          button('record-part','','Enregistrer mon calcul','tt-secondary',done(c,'part'+name)?'disabled':'')+lotSummary(c);
      default:
        return '<h2>Communes ciblées</h2>'+
          '<div class="tt-choices" role="group" aria-label="Périmètre proposé">'+places.map(n=>button('target',n,'Commune '+n,'tt-choice',pressed(targets(c).includes(n))+' aria-describedby="tt-plan-coverage"'+(finished(c)?' disabled':''))).join('')+'</div>'+
          NCRPerimetres.render(c);
    }
  }
  function crossCheck(c,log){
    if(!log.includes('temps') || !log.includes('tickets'))return '';
    const b=findPlace(c,'B'), other=findPlace(c,'C');
    const open=c.work.crossChecked==='yes';
    const result='<table class="tt-ledger"><caption>B et C dans les deux relevés</caption><thead><tr><th>Commune</th><th>Trajet</th><th>Tickets</th></tr></thead><tbody>'+
      [b,other].map(p=>'<tr><th scope="row">'+p.name+'</th><td>'+p.time+' min</td><td>'+p.tickets+'</td></tr>').join('')+'</tbody></table>'+
      '<p>C est plus rapide d’accès. Pourtant, le relevé compte davantage de tickets de B. Quelle information chercherais-tu pour comprendre cet écart ?</p>';
    return '<section class="tt-cross" tabindex="-1"><h3>Le pont explique-t-il tout ?</h3>'+
      (open?result:'<p>C est plus rapide d’accès que B. La caisse classe-t-elle les deux communes dans le même ordre ?</p>'+
      button('cross-check','','Confronter B à C','tt-secondary'))+'</section>';
  }
  function lotSummary(c){
    const recorded=places.map(n=>value(c,'part'+n));
    const rows=places.map((n,i)=>'<li><span>Lot '+n+'</span><strong>'+
      (NCRCore.empty(recorded[i])?'À inscrire':Number.isFinite(NCRCore.numeric(recorded[i]))?c.e(recorded[i])+' %':'Valeur à préciser')+'</strong></li>');
    const values=recorded.filter(v=>v!=='' && Number.isFinite(NCRCore.numeric(v)));
    const register='<ul class="tt-progress-list" aria-label="Parts inscrites">'+rows.join('')+'</ul>';
    if(!values.length)return '<div id="tt-share-register">'+register+'</div>';
    const sum=values.reduce((acc,v)=>acc+NCRCore.numeric(v),0);
    const display=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(sum);
    const complete=values.length===places.length;
    const tip=complete?(Math.abs(sum-100)<0.00001?'Le total atteint 100 %. Vérifie aussi la part de chaque lot.':'Les trois lots couvrent toute la caisse. Retrouves-tu 100 % en additionnant tes parts ?'):'Somme provisoire de '+values.length+' lot'+(values.length>1?'s':'')+' sur 3.';
    return '<div id="tt-share-register">'+register+'<section class="tt-lot-total" aria-live="polite"><h3>Total de tes parts</h3><strong>'+display+' %</strong><p>'+tip+'</p></section></div>';
  }
  function nextPlace(c){
    const name=active(c);
    if(!name)return '';
    if(c.index===1&&name==='A'&&list(c.work,'routePairs').includes('AB')&&!list(c.work,'routePairs').includes('BC'))return 'B';
    if(c.index===3&&list(c.work,'recordedLots').includes(name))return places.find(n=>!list(c.work,'recordedLots').includes(n)&&!done(c,'part'+n))||'';
    return '';
  }
  function focusConsole(){
    if(window.matchMedia?.('(max-width:720px)').matches){
      window.requestAnimationFrame(()=>document.querySelector('#tt-console')?.scrollIntoView({block:'start',behavior:'instant'}));
    }
    return '#tt-console';
  }
  function nextActions(c){
    const missing=requirement(c),next=nextPlace(c);
    const actions=['Justifier mon classement','Expliquer l’écart de trajet','Interpréter les relevés','Vérifier mes calculs','Justifier mon périmètre'];
    return missing?(c.index===0?'':'<p class="tt-next">'+c.e(missing)+'</p>')+(next?button('pin',next,'Ouvrir la commune '+next,'tt-secondary'):''):'<section class="tt-ready"><h2>Pièces à utiliser</h2>'+excerpts(c)+button('conclude','',actions[c.index],'tt-primary')+'</section>';
  }
  function recordInput(c,target){
    const id=target.dataset.question;
    if(c.index!==3 || !places.some(name=>id==='part'+name) || done(c,id))return false;
    const station=target.closest('#tt-console');
    if(!station)return false;
    c.drafts[id]=target.value;
    station.querySelector('#tt-share-register').outerHTML=lotSummary(c);
    station.querySelector('#tt-next-actions').innerHTML=nextActions(c);
    c.work[key(c,'notice')]='';
    station.querySelector('.tt-status').textContent='';
    return true;
  }
  function mapPanel(c){
    const assignment=Object.fromEntries(places.map(n=>[n,value(c,'zone'+n)]));
    const map=NCRTerritoryMap.render(c,{layer:layer(c),selected:active(c),zones:assignment,compare:c.index===1?compared(c):'',layers:missions[c.index].layers});
    return '<section class="tt-workspace" id="working-scene" tabindex="-1"><div class="tt-map-area" id="tt-plan" tabindex="-1">'+map+'<a class="tt-jump" href="#tt-console">Aller au poste de travail</a>'+
      (c.index===3?ticketRegister(c):c.index===4?areaTable(c):'')+'</div><aside id="tt-console" class="tt-console" tabindex="-1">'+controls(c)+
      (c.index!==0?'<p class="tt-status" role="status">'+c.e(c.work[key(c,'notice')]||'')+'</p>':'')+
      '<div id="tt-next-actions">'+nextActions(c)+'</div>'+
      '<a class="tt-jump" href="#tt-plan">Revenir à la carte</a>'+
      '</aside></section>'+notebook(c);
  }
  function conclusion(c){
    const complete=finished(c),m=c.m;
    const fields=m.questions.map(q=>{
      if(c.index!==0)return c.field(q);
      const name=q.id.slice(-1);
      return '<div class="session-field tt-zone-result" data-field="'+q.id+'"><h3>'+q.label+' · '+(zoneOf(c,name)||'À classer')+'</h3>'+c.marker(q)+
        (!done(c,q.id)?button('edit-zone',name,'Reclasser '+name,'tt-secondary'):'')+'</div>';
    }).join('');
    return '<div id="working-scene"><section class="tt-summary">'+button('resume','','Revoir ma carte','tt-secondary')+'</section>'+
      '<form id="mission-form" class="tt-sheet"><h2>'+(complete?'Mission validée':'Note de terrain')+'</h2>'+ 
      (c.index===4&&targets(c).length?'<p id="tt-plan-coverage">'+planSummary(c)+'</p>':'')+
      '<div class="session-fields">'+fields+'</div><label for="mission-note">'+missions[c.index].note+'</label>'+
      '<textarea id="mission-note" maxlength="650" rows="3" '+(complete?'readonly':'')+'>'+c.e(c.notes[m.id]||'')+'</textarea>'+
      '<p id="mission-message" role="status">'+c.e(c.message)+'</p><div class="session-actions">'+(complete?c.button(c.index===4?'report':'next',c.index===4?'Rédiger ma recommandation':'Mission suivante'):'<button class="btn tt-primary" type="submit">Vérifier mon travail</button>')+'</div></form>'+notebook(c)+'</div>';
  }
  function render(c){
    const conf=missions[c.index],conclude=isConcluding(c);
    return '<div class="tt-shell">'+header(c)+'<div class="tt-objective"><small>Étape '+(c.index+1)+' sur 5 · '+(conclude?'Note de terrain':'Terrain')+'</small>'+
      '<h1 id="session-heading" tabindex="-1">'+conf.title+'</h1><p>'+conf.brief+'</p></div>'+(conclude?conclusion(c):mapPanel(c))+'</div>';
  }
  function act(c,d){
    const w=c.work,a=d.territory,v=d.value,pk=key(c,'place'),lk=key(c,'view'),nk=key(c,'notice'),name=active(c);
    if(a.startsWith('race-') && c.index===1)return NCRTrajets.act(c,d);
    if(a.startsWith('scenario-') && c.index===4)return NCRPerimetres.act(c,d);
    if(a==='cross-check' && c.index===2 && list(w,'observedB').includes('temps') && list(w,'observedB').includes('tickets')){
      w.crossChecked='yes';
      return '.tt-cross';
    }
    if(a==='pin'&&places.includes(v)){
      w[pk]=v;w[nk]='';
      if(w.territoryCompare===v)w.territoryCompare='';
      return focusConsole();
    }
    if(a==='layer'&&missions[c.index].layers.includes(v)){
      w[lk]=v;w[nk]='';
      if(c.index===1)add(w,'routeViews',v);
      return '[data-territory="layer"][data-value="'+v+'"]';
    }
    if(a==='threshold'&&c.index===1&&['all','5','12','15'].includes(v)){
      w.timeLimit=v;
      return '[data-territory="threshold"][data-value="'+v+'"]';
    }
    if(a==='zone'&&c.index===0&&name&&['0','1','2'].includes(v)&&!done(c,'zone'+name)){
      c.drafts['zone'+name]=v;w[nk]='Commune '+name+' placée en zone '+zoneNames[v].toLowerCase()+'.';
      return '[data-territory="zone"][data-value="'+v+'"]';
    }
    if(a==='compare'&&c.index===1&&name&&places.includes(v)&&v!==name){
      w.territoryCompare=v;add(w,'routePairs',[name,v].sort().join(''));add(w,'routeViews',layer(c));w[nk]='';
      return '[data-territory="compare"][data-value="'+v+'"]';
    }
    if(a==='record'&&c.index===2&&name==='B'){
      add(w,'observedB',layer(c));w[nk]='Observation conservée dans le carnet.';
      return '#tt-console';
    }
    if(a==='record-part'&&c.index===3&&name){
      const raw=String(value(c,'part'+name)).trim();
      if(!raw||!Number.isFinite(NCRCore.numeric(raw))){w[nk]='Inscris une valeur numérique pour ce lot.';return '#q-part'+name;}
      add(w,'recordedLots',name);w[nk]='Lot '+name+' · calcul enregistré.';
      return '#tt-console';
    }
    if(a==='target'&&c.index===4&&places.includes(v)&&!finished(c)){
      const chosen=targets(c);
      w.planPlaces=chosen.includes(v)?chosen.filter(n=>n!==v):[...chosen,v];w[pk]=v;
      return (d.from==='map'?'.tt-map-pin':'.tt-choices button')+'[data-territory="target"][data-value="'+v+'"]';
    }
    if(a==='conclude'&&!requirement(c)){
      c.m.docs.forEach((_,i)=>c.evidence.add(c.m.id+'-'+i));
      w.territoryPage=c.m.id;w.reviewMap='';
      window.scrollTo(0,0);return '#session-heading';
    }
    if(a==='resume'||(a==='edit-zone'&&c.index===0&&places.includes(v))){
      w.territoryPage='';w.reviewMap=c.m.id;
      if(a==='edit-zone'){
        w[pk]=v;
        if(window.matchMedia?.('(max-width:720px)').matches)return focusConsole();
      }
      window.scrollTo(0,0);return '#session-heading';
    }
  }
  function detailText(c){
    const lines=['Classement selon la convention de temps · '+places.map(n=>n+' : '+(zoneOf(c,n)||'non renseignée')).join(' / '),
      'Registre · '+total(c)+' tickets anonymes. '+c.game.territory.map(p=>p.name+' : '+p.tickets+' tickets').join(' / ')+'.'];
    if(targets(c).length)lines.push(planSummary(c));
    return lines.concat(NCRTrajets.detail(c),NCRPerimetres.detail(c));
  }
  window.NCRTerritory={render,act,recordInput,requirement,detailText,planSummary,prepareSaved};
})();
