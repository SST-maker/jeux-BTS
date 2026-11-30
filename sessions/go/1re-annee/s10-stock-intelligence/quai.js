/* Sales records, Pareto construction and sampling for the Matériaux Local study. */
(function () {
  'use strict';
  const labels = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 2});
  const money = value => labels.format(value) + ' €';
  const core = window.NCRCore;
  const slots = [
    {id:'D', x:35, y:73}, {id:'B', x:135, y:53}, {id:'E', x:239, y:45},
    {id:'A', x:57, y:227}, {id:'C', x:190, y:209}
  ];
  const selector = (action, id) => '[data-stock="' + action + '"]' + (id ? '[data-value="' + id + '"]' : '');
  const known = (c, id) => c.game.stock.some(row => row.id === id);
  function knownList(c, values) {
    return Array.isArray(values) ? [...new Set(values.filter(id => known(c,id)))] : [];
  }
  function inspected(c) {
    if (core.done(c.state.answers.ordreCA)) return c.game.stock.map(row => row.id);
    return knownList(c,c.work.shelfHistory);
  }
  function ranking(c) {
    const question = c.game.missions[0].questions.find(q => q.id === 'ordreCA');
    const answer = c.state.answers.ordreCA;
    const value = core.done(answer) ? answer.value : (c.drafts.ordreCA ?? answer.value);
    if (!value) return [];
    return knownList(c,String(value).split(',').filter(n => /^[0-4]$/.test(n)).map(n => question.items[Number(n)]));
  }

  // All bays use the same drawing. Only their actual sales records inform the ranking.
  let pendingMotion = null;
  function point(x,y,z=0){
    return [((x-y)*1.08).toFixed(2),((x+y)*.49-z).toFixed(2)].join(',');
  }
  function face(corners,fill,extra=''){
    return '<polygon points="'+corners.map(corner=>point(...corner)).join(' ')+'" fill="'+fill+'" '+extra+'/>';
  }
  function stroke(points,color,width=1,extra=''){
    return '<polyline points="'+points.map(corner=>point(...corner)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>';
  }
  function solid(x,y,z,w,d,h,[top,front,side]){
    const a=x+w,b=y+d,t=z+h;
    return face([[x,y,t],[a,y,t],[a,b,t],[x,b,t]],top)+
      face([[x,b,t],[a,b,t],[a,b,z],[x,b,z]],front)+
      face([[a,y,t],[a,b,t],[a,b,z],[a,y,z]],side);
  }
  function footprint(x,y,w,d,fill,extra=''){
    return face([[x,y,1],[x+w,y,1],[x+w,y+d,1],[x,y+d,1]],fill,extra);
  }
  const steel=['#aec7d4','#527988','#33525f'];
  const wood=['#e0c89f','#ab8560','#96704e'];
  function rack(){
    let art=footprint(-24,-19,65,42,'#101c26','opacity=".6"');
    for(const z of [6,30]){
      art+=solid(-24,-15,z,48,30,2.5,steel);
      for(let n=0;n<3;n++){
        const x=-22+n*15;
        art+=solid(x,-12,z+3,14,23,11,wood)+footprintBand(x,-12,z+14,14,23);
      }
      art+=stroke([[-24,15,z],[24,15,z],[24,-15,z]],'#f3b85b',2.7);
    }
    for(const [x,y] of [[-24,-15],[-24,15],[24,15],[24,-15]])art+=solid(x-.8,y-.8,0,1.8,2,50,steel);
    art+=stroke([[-24,15,49],[24,15,49],[24,-15,49]],'#b5d3de',1.3)+stroke([[24,-15,7],[24,15,29],[24,-15,47]],'#7693a3',1.15);
    return art;
  }
  function footprintBand(x,y,z,w,d){
    const offset=w*.33;
    return face([[x+offset,y,z],[x+offset+1.8,y,z],[x+offset+1.8,y+d,z],[x+offset,y+d,z]],'#f3e5c6')+
      face([[x+offset,y+d,z],[x+offset+1.8,y+d,z],[x+offset+1.8,y+d,z-10],[x+offset,y+d,z-10]],'#d5be99');
  }
  function building(){
    const scene=[];
    // Steel deck and perimeter walls, with the open façade facing the operator.
    scene.push(solid(-7,-7,-9,300,300,9,['url(#quai-concrete)','#415864','#293d4b']));
    scene.push(face([[-6,-6,0],[-6,293,0],[-6,293,48],[-6,-6,48]],'#38596a'),
      face([[-6,-6,0],[293,-6,0],[293,-6,48],[-6,-6,48]],'#314b5b'));
    for(let p=0;p<=280;p+=14){
      scene.push(stroke([[-5,p,1],[-5,p,46]],'#496a7a',.6),stroke([[p,-5,1],[p,-5,46]],'#465d6b',.6));
    }
    for(let p=0;p<280;p+=56){
      scene.push(solid(-5,p,0,3.5,3.5,48,steel),solid(p,-5,0,3.5,3.5,48,steel));
      scene.push(stroke([[p+7,-3,43],[p+46,-3,43]],'#a8e4f4',1.8),
        stroke([[-3,p+5,42],[-3,p+48,42]],'#a5cddc',1.7));
    }
    scene.push(stroke([[-6,293,49],[-6,-6,49],[293,-6,49]],'#a0bac7',2.4));
    // Loading shutter, tracks and a recessed service door in the rear wall.
    scene.push(face([[-3,158,0],[-3,198,0],[-3,198,36],[-3,158,36]],'#1d303d','stroke="#75909d" stroke-width="2"'));
    for(let z=4;z<35;z+=5)scene.push(stroke([[-2.8,159,z],[-2.8,197,z]],'#526b78',1));
    scene.push(face([[214,-3,0],[236,-3,0],[236,-3,30],[214,-3,30]],'#203441','stroke="#708b99" stroke-width="1.5"'),
      face([[217,-2.8,15],[232,-2.8,15],[232,-2.8,25],[217,-2.8,25]],'#6590a0'));
    for(let t=0;t<=286;t+=22)scene.push(stroke([[t,0],[t,286]],'#7b929c',.48,'opacity=".46"'),stroke([[0,t],[286,t]],'#78909a',.48,'opacity=".46"'));
    scene.push(footprint(0,124,286,37,'#82949d','opacity=".18"'));
    for(const y of [124,161])scene.push(stroke([[0,y,1],[286,y,1]],'#e4ba71',1.3));
    for(let x=0;x<=276;x+=18)scene.push(stroke([[x,143,1],[x+8,143,1]],'#d4bd8e',1.4));
    for(let y=126;y<158;y+=6)scene.push(footprint(14,y,13,3,'#d3dcda','opacity=".85"'));
    for(let x=23;x<265;x+=18)scene.push(footprint(x,279,7,3,'#d2a660'));
    return scene.join('');
  }
  let planStructure;
  function warehousePlan(seen,active,motion,records) {
    if(!planStructure)planStructure={rack:rack(),floor:building()};
    const drawing=slots.map(place=>{
      const current=place.id===active;
      return '<g transform="translate('+point(place.x,place.y)+')" class="quai-bay'+(current?' is-current':'')+'">'+
        footprint(-35,-25,70,49,'none','class="quai-site"')+
        (motion?.kind==='scan'&&current?footprint(-35,-25,70,49,'none','class="quai-scan-ring"'):'')+
        '<use href="#quai-rack" /></g>';
    }).join('');
    const buttons=slots.map(({id})=>{
      const read=seen.includes(id),selected=id===active;
      const row=selected&&read?records.find(r=>r.id===id):null;
      const description='Ouvrir la fiche de la référence '+id+(read?' · déjà relevée':'')+
        (row?' · '+row.q+' unités vendues et '+money(row.ca)+' de chiffre d’affaires':'');
      return '<button type="button" class="quai-pin quai-pin-'+id+'" data-stock="casier" data-value="'+id+
        '" aria-label="'+description+'" aria-pressed="'+selected+'" data-seen="'+read+'"><span class="quai-tag">'+id+
        '<sup aria-hidden="true">'+(read?'✓':'+')+'</sup></span></button>';
    }).join('');
    return '<div class="quai-map"><svg viewBox="0 0 720 405" aria-hidden="true" focusable="false"><defs>'+
      '<linearGradient id="quai-concrete" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#637d89"/><stop offset="1" stop-color="#3a5362"/></linearGradient>'+
      '<g id="quai-rack">'+planStructure.rack+'</g></defs><g transform="translate(360 94)">'+planStructure.floor+drawing+'</g></svg>'+
      '<div class="quai-pins" role="group" aria-label="Cinq casiers du quai">'+buttons+'</div></div>';
  }
  function inspectPanel(c,seen,motion){
    const active=c.work.shelf;
    const row=c.game.stock.find(r=>r.id===active && seen.includes(r.id));
    const ticket=row?'<div class="quai-ticket-head"><span class="quai-ticket-label">Fiche de vente</span><h3>Référence '+row.id+'</h3></div><dl>'+
      '<div><dt>Quantité vendue</dt><dd>'+row.q+' <small>unités</small></dd></div><div><dt>Chiffre d’affaires</dt><dd>'+money(row.ca)+'</dd></div></dl>':
      '<div class="quai-ticket-head"><span class="quai-ticket-label">Fiche de vente</span><h3>En attente de lecture</h3></div><p>Ouvre un casier sur le plan. Tu trouveras ici sa quantité vendue et son chiffre d’affaires.</p>';
    const rows=seen.map(id=>{
      const record=c.game.stock.find(r=>r.id===id);
      return '<tr'+(id===active?' class="quai-current-line"':'')+'><th scope="row">'+record.id+'</th><td>'+record.q+'</td><td>'+money(record.ca)+'</td></tr>';
    }).join('');
    const lights=slots.map(({id})=>'<i'+(seen.includes(id)?' class="is-read"':'')+'></i>').join('');
    return '<div class="quai-inspection"><section class="quai-floor"><header><h3>Plan du quai</h3><span class="quai-scan-count"><span aria-hidden="true">'+lights+'</span>'+seen.length+' / 5 casiers ouverts</span></header>'+
      warehousePlan(seen,active,motion,c.game.stock)+'<p class="quai-map-note">'+(seen.length===5?'Relevé complet. Ouvre le registre pour classer tes fiches.':
        seen.length?'Ouvre un casier marqué +. La coche indique une fiche déjà lue.':'Choisis un casier marqué + pour ouvrir sa fiche de vente.')+'</p></section>'+
      '<section class="quai-station" aria-label="Lecture des fiches de vente"><div class="quai-ticket'+(motion?.kind==='scan'?' is-new':'')+'" id="quai-ticket" tabindex="-1" aria-live="polite" aria-atomic="true">'+ticket+'</div>'+
      (rows?'<table class="quai-scanned"><caption>Mon relevé</caption><thead><tr><th>Réf.</th><th>Unités</th><th>CA</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+
      (seen.length===5?'<button class="quai-control" type="button" data-stock="classement">Construire mon classement <span aria-hidden="true">→</span></button>':'')+'</section></div>';
  }

  function register(c,motion){
    const seen=inspected(c);
    if(seen.length<5 || c.work.vueQuai==='plan')return inspectPanel(c,seen,motion);
    const q=c.m.questions.find(item=>item.id==='ordreCA'), done=core.done(c.state.answers.ordreCA), ordered=ranking(c);
    const records=q.items.map(id=>{
      const row=c.game.stock.find(r=>r.id===id);
      const used=ordered.includes(id);
      return '<button class="quai-record" type="button" data-stock="ranger" data-value="'+id+'"'+(used||done?' disabled':'')+' aria-label="Ajouter '+id+' · '+money(row.ca)+' · '+row.q+' unités">'+
        '<b>'+id+'</b><span>'+row.q+' unités</span><strong>'+money(row.ca)+'</strong><span aria-hidden="true">'+(used?'✓':'+')+'</span></button>';
    }).join('');
    const lines=c.game.stock.map((_,i)=>{
      const id=ordered[i], row=c.game.stock.find(r=>r.id===id);
      const controls=id&&!done?'<span class="quai-row-actions"><button class="move" type="button" data-stock="monter" data-value="'+id+'" aria-label="Monter '+id+' dans le classement"'+(i===0?' disabled':'')+'>↑</button>'+
        '<button type="button" class="move" data-stock="descendre" data-value="'+id+'" aria-label="Descendre '+id+' dans le classement"'+(i===ordered.length-1?' disabled':'')+'>↓</button>'+
        '<button type="button" data-stock="retirer" data-value="'+id+'" aria-label="Retirer '+id+' du classement">×</button></span>':'';
      return '<li data-rank="'+(i+1)+'"'+(id && motion?.kind==='rang' && motion.id===id?' class="quai-rang-change"':'')+'><span class="quai-rank-index">'+(i+1)+'</span>'+(id?'<strong>'+id+'</strong><span>'+money(row.ca)+'</span>'+controls:'<span class="quai-free">Emplacement libre</span>')+'</li>';
    }).join('');
    return '<div class="quai-head"><h3>Registre de classement</h3><button class="quai-link" type="button" data-stock="plan">Revoir le quai</button></div>'+
      '<p>Sélectionne les fiches dans l’ordre du chiffre d’affaires, du plus élevé au plus faible. Les flèches permettent de déplacer une fiche déjà classée.</p>'+
      '<div class="quai-register"><section><h4>Fiches relevées</h4><div class="quai-records">'+records+'</div></section>'+
      '<section data-field="ordreCA"><h4>Mon classement</h4><ol class="quai-rank" aria-label="Mon classement par CA décroissant">'+lines+'</ol>'+
      (ordered.length===5?c.marker(q):'')+'</section></div>'+
      (ordered.length===5?'<div class="quai-totals">'+c.m.questions.filter(item=>item.id!=='ordreCA').map(item=>c.field(item)).join('')+'</div>':'');
  }

  function actRegister(c,data){
    const {stock:action,value:id}=data;
    const seen=inspected(c);
    if(action==='casier' && known(c,id)){
      const wasComplete=seen.length===5;
      if(c.work.shelf!==id)pendingMotion={kind:'scan',id};
      c.work.shelf=id;
      c.work.shelfHistory=knownList(c,[...seen,id]);
      if(!wasComplete && c.work.shelfHistory.length===5){
        c.work.vueQuai='plan';
        return '#quai-ticket';
      }
      return selector('casier',id);
    }
    if(action==='plan' || action==='classement'){
      if(seen.length!==5)return null;
      c.work.vueQuai=action==='plan'?'plan':'classement';
      return action==='plan'?selector('casier',c.work.shelf||'A'):selector('plan');
    }
    if(seen.length!==5 || !known(c,id) || core.done(c.state.answers.ordreCA))return null;
    const list=ranking(c),index=list.indexOf(id);
    if(action==='ranger' && index<0)list.push(id);
    else if(action==='retirer' && index>=0)list.splice(index,1);
    else if(action==='monter' && index>0)[list[index-1],list[index]]=[id,list[index-1]];
    else if(action==='descendre' && index>=0 && index<list.length-1)[list[index+1],list[index]]=[id,list[index+1]];
    else return null;
    pendingMotion={kind:'rang',id};
    const q=c.m.questions.find(item=>item.id==='ordreCA');
    c.drafts.ordreCA=list.map(ref=>q.items.indexOf(ref)).join(',');
    if(action==='retirer')return selector('ranger',id);
    if(action==='monter'||action==='descendre'){
      const next=list.indexOf(id);
      if(action==='monter' && next===0)return selector('descendre',id);
      if(action==='descendre' && next===list.length-1)return selector('monter',id);
      return selector(action,id);
    }
    const next=q.items.find(ref=>!list.includes(ref));
    return next?selector('ranger',next):'#q-totalCA';
  }

  function valueFor(c,id){
    const answer=c.state.answers[id];
    return core.done(answer)?answer.value:(c.drafts[id]??answer.value);
  }
  function reading(value){
    const n=core.numeric(value);
    return n!==null&&n>=0&&n<=100?n:null;
  }
  function plotRows(ids,read){
    return ids.map(id=>({id,part:reading(read('part'+id)),cumul:reading(read('cumul'+id)),rawPart:String(read('part'+id)??''),rawCumul:String(read('cumul'+id)??'')}));
  }
  function graphCaption(rows){
    const outside=rows.find(row=>(row.rawCumul.trim()&&row.cumul===null)||(row.rawPart.trim()&&row.part===null));
    if(outside)return 'Ligne '+outside.id+' : vérifie ta saisie. Pour la tracer, il faut un nombre sur l’échelle de 0 à 100 %.';
    const decreasing=rows.find((row,i)=>i>0 && row.cumul!==null && rows[i-1].cumul!==null && row.cumul<rows[i-1].cumul);
    if(decreasing)return 'À la ligne '+decreasing.id+', ta courbe redescend. Vérifie le cumul de cette ligne avec celui de la précédente.';
    const inconsistent=rows.find((row,i)=>{
      const previous=i===0?0:rows[i-1].cumul;
      return row.part!==null&&row.cumul!==null&&previous!==null&&Math.abs(row.cumul-previous-row.part)>.02;
    });
    if(inconsistent)return 'Ligne '+inconsistent.id+' : l’augmentation du cumul diffère de ta part de CA. Reprends les deux nombres.';
    const n=rows.filter(row=>row.cumul!==null).length;
    if(n===rows.length&&rows.at(-1).cumul!==100)return 'Les cinq références sont incluses. Vérifie le dernier cumul par rapport au CA total.';
    return n?n+' cumul'+(n===1?' tracé':'s tracés')+' sur '+rows.length:'Saisis une part pour tracer sa barre et un cumul pour placer son point.';
  }
  function graph(rows,validated=false,edited=''){
    const x=i=>45+i*71,y=value=>163-1.23*value;
    let line='',join=true;
    const bars=[];
    const marks=rows.map((row,i)=>{
      const cx=x(i+1);
      const bar=row.part===null?'':'<rect class="quai-bar'+(edited==='part'+row.id?' quai-new-bar':'')+'" x="'+(cx-10)+'" y="'+y(row.part)+'" width="20" height="'+(163-y(row.part))+'" rx="2"><title>'+row.id+' · part '+labels.format(row.part)+' %</title></rect>';
      bars.push(bar);
      if(row.cumul===null){join=false;return '';}
      if(!i)line='M45 163';
      line+=(join?' L':' M')+cx+' '+y(row.cumul);
      join=true;
      const ring=edited==='cumul'+row.id?'<circle class="quai-point-ring" cx="'+cx+'" cy="'+y(row.cumul)+'" r="7"/>':'';
      return '<circle data-ref="'+row.id+'" data-cumul="'+row.cumul+'" cx="'+cx+'" cy="'+y(row.cumul)+'" r="3.6"><title>'+row.id+' · cumul '+labels.format(row.cumul)+' %</title></circle>'+ring;
    }).join('');
    const ticks=[0,20,40,60,80,100].map((n,i)=>'<path d="M45 '+y(n)+'H400" class="quai-guide"/>'+
      '<text x="37" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text><text x="'+x(i)+'" y="182" text-anchor="middle">'+n+'</text>'+
      (i?'<text class="quai-axis-ref" x="'+x(i)+'" y="199" text-anchor="middle">'+rows[i-1].id+'</text>':'')).join('');
    const alt=rows.filter(row=>row.part!==null||row.cumul!==null).map(row=>{
      const measures=[];
      if(row.part!==null)measures.push('part '+labels.format(row.part)+' %');
      if(row.cumul!==null)measures.push('cumul '+labels.format(row.cumul)+' %');
      return row.id+', '+measures.join(' et ');
    }).join('. ');
    return '<svg class="quai-plot" data-pareto viewBox="0 0 426 227" role="img" aria-label="Diagramme de Pareto. '+(alt||'Calculs en attente')+'">'+
      '<text class="quai-axis-title" x="10" y="18">% du chiffre d’affaires</text>'+ticks+
      '<path d="M45 38V163H401" class="quai-axis"/>'+bars.join('')+'<path class="quai-line" d="'+line+'"/>'+marks+
      '<text class="quai-axis-title" x="401" y="221" text-anchor="end">% cumulé des références</text></svg>'+
      '<p id="quai-lecture" class="quai-graph-note">'+(alt&&!validated?'Tracé provisoire · ':'')+graphCaption(rows)+'</p>';
  }
  function chart(c,ledgerLink=false){
    const rows=plotRows(c.game.stock.map(row=>row.id),id=>valueFor(c,id));
    return '<figure class="quai-chart" id="quai-courbe" tabindex="-1"><figcaption>Diagramme de Pareto</figcaption><p class="quai-legend"><span>Part de CA</span><span>Cumul de CA</span></p>'+
      '<div class="quai-graph">'+graph(rows,core.missionDone(c.game.missions.find(m=>m.id==='parts'),c.state))+'</div>'+
      (ledgerLink?'<a class="quai-graph-nav" href="#quai-registre">Revenir aux calculs ↑</a>':'')+'</figure>';
  }
  function registerParts(c){
    const byId=Object.fromEntries(c.m.questions.map(q=>[q.id,q]));
    const rows=c.game.stock.map(r=>'<tr><th scope="row">'+r.id+'</th><td>'+money(r.ca)+'</td>'+
      '<td>'+c.field(byId['part'+r.id],true)+'</td><td>'+c.field(byId['cumul'+r.id],true)+'</td></tr>').join('');
    return '<div class="quai-calculs"><section class="quai-ledger" id="quai-registre" tabindex="-1"><p class="quai-base-total">CA total de la période <strong>'+money(Number(core.numeric(c.state.answers.totalCA.value)))+'</strong></p><a href="#quai-courbe" class="quai-graph-nav">Voir ma courbe ↓</a>'+
      '<table class="quai-figures"><caption>Registre des ventes classées par CA</caption><thead><tr><th>Réf.</th><th>CA</th><th>Part de CA</th><th>Cumul de CA</th></tr></thead><tbody>'+
      rows+'</tbody></table></section>'+chart(c,true)+'</div>';
  }
  if(typeof document!=='undefined')document.addEventListener('input',event=>{
    const target=event.target;
    if(!/^(?:part|cumul)[A-E]$/.test(target.dataset?.question||''))return;
    const pane=target.closest('.quai-calculs');if(!pane)return;
    const ids=window.NCRSession.stock.map(row=>row.id);
    const values=Object.fromEntries(Array.from(pane.querySelectorAll('[data-question]'),field=>[field.dataset.question,field.value]));
    pane.querySelector('.quai-graph').innerHTML=graph(plotRows(ids,id=>values[id]),false,target.dataset.question);
  });

  function selection(c){return knownList(c,c.work.quaiSelection).sort();}
  function measurements(c){
    if(!Array.isArray(c.work.quaiMesures))return [];
    return [...new Set(c.work.quaiMesures.filter(key=>typeof key==='string' && /^[A-E]{1,5}$/.test(key) && knownList(c,key.split('')).sort().join('')===key))].slice(-31);
  }
  function sum(rows,field){return rows.reduce((total,row)=>total+row[field],0);}
  function measurement(c,key){
    const all=c.game.stock, set=all.filter(row=>key.includes(row.id)), ca=sum(set,'ca');
    return {refs:set.length,units:sum(set,'q'),ca,part:100*ca/sum(all,'ca')};
  }
  function priorityId(c){
    const question=c.game.missions.find(m=>m.id==='pareto').questions.find(q=>q.id==='priorite');
    const ref=question.options.find(option=>option.id===String(valueFor(c,question.id)))?.label;
    return known(c,ref)?ref:'';
  }
  function priorityEvidence(c){
    const ref=priorityId(c);
    if(!ref||!measurements(c).includes(ref))return '';
    const measure=measurement(c,ref), totalRefs=c.game.stock.length;
    return 'Référence '+ref+' · '+measure.refs+' référence sur '+totalRefs+' · '+money(measure.ca)+' sur '+money(sum(c.game.stock,'ca'))+', soit '+labels.format(measure.part)+' % du CA.';
  }
  function pendingPriority(c){
    return c.work.quaiSuiviPriorite==='oui'&&core.missionDone(c.game.missions.find(m=>m.id==='pareto'),c.state)&&
      Boolean(priorityId(c))&&!priorityEvidence(c);
  }
  function priorityProof(c){
    const id=priorityId(c);
    if(!id)return '';
    const text=priorityEvidence(c);
    if(text)return '<strong>Mesure jointe à ma décision</strong><p>'+c.e(text)+'</p>';
    if(core.missionDone(c.m,c.state)&&!pendingPriority(c))return '<p>Aucune mesure individuelle enregistrée pour la référence '+id+'.</p>';
    return '<p>Tu proposes la référence '+id+'. Mesure-la seule pour vérifier et citer sa contribution.</p>'+
      '<button type="button" class="quai-control" data-stock="mesurer-priorite">Mesurer ma priorité · '+id+'</button>';
  }
  function recordPriority(c,target){
    c.drafts.priorite=target.value;
    const box=target.closest('.quai-conclusion');
    box.querySelector('.quai-fractions').hidden=!priorityId(c);
    box.querySelector('#quai-preuve-priorite').innerHTML=priorityProof(c);
  }
  function compare(c,motion){
    const picked=selection(c), history=measurements(c), editable=!core.missionDone(c.m,c.state);
    const current=picked.join(''), last=history.at(-1), same=last===current;
    const labelsFor=id=>'<button type="button" data-stock="inclure" data-value="'+id+'" aria-label="Référence '+id+'" aria-pressed="'+picked.includes(id)+'"'+(editable?'':' disabled')+'><span aria-hidden="true">'+(picked.includes(id)?'✓':'+')+'</span> '+id+'</button>';
    const cue=history.length===0?'Choisis une ou plusieurs références, puis mesure le groupe.':
      history.length===1?'La première mesure est enregistrée. Modifie le groupe ou repars de zéro pour en mesurer un deuxième.':
      'Tes deux dernières mesures sont affichées. Tu peux encore tester une autre combinaison.';
    const test='<div class="quai-composer"><h3>Composer un groupe</h3><p>'+cue+'</p>'+
      '<div class="quai-picks" role="group" aria-label="Références à inclure">'+c.game.stock.map(row=>labelsFor(row.id)).join('')+'</div>'+
      '<p class="quai-picked">Sélection en préparation <strong>'+(picked.length?picked.join(' + '):'Aucune référence')+'</strong></p>'+
      '<div class="quai-compose-actions"><button type="button" class="quai-control" data-stock="mesurer"'+(!editable||!picked.length||same?' disabled':'')+'>'+
      (same?'Groupe mesuré':'Mesurer la sélection')+'</button>'+
      (editable && picked.length?'<button type="button" class="quai-link" data-stock="nouveau-groupe">Vider la sélection</button>':'')+'</div></div>';
    const compared=history.slice(-2).map(key=>{
      const measure=measurement(c,key);
      return '<tr'+(key===last && motion?.kind==='mesure'?' class="quai-mesure-change"':'')+'><th scope="row">'+key.split('').join(' + ')+'</th><td>'+measure.refs+' / '+c.game.stock.length+'</td><td>'+measure.units+' / '+sum(c.game.stock,'q')+'</td><td>'+money(measure.ca)+'</td><td><strong>'+labels.format(measure.part)+' %</strong>'+
        '<svg class="quai-share" viewBox="0 0 100 5" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="5" rx="2"/><rect width="'+measure.part+'" height="5" rx="2"/></svg></td></tr>';
    }).join('');
    const readings=compared?'<table class="quai-readings"><caption>Dernières sélections mesurées</caption><thead><tr><th>Groupe</th><th>Réf.</th><th>Unités</th><th>CA</th><th>Part de CA</th></tr></thead><tbody>'+compared+'</tbody></table>':
      '<div class="quai-empty"><h4>Mesures du quai</h4><p>Ta première mesure apparaîtra ici.</p></div>';
    const priority=c.m.questions.find(q=>q.id==='priorite');
    const showDecision=history.length>=2 || !editable || c.m.questions.some(q=>!core.empty(valueFor(c,q.id)));
    const decision=showDecision?'<div class="quai-conclusion">'+c.field(priority)+
      '<div class="quai-proof" id="quai-preuve-priorite" tabindex="-1" aria-live="polite">'+priorityProof(c)+'</div>'+
      '<div class="quai-fractions"'+(core.empty(valueFor(c,priority.id))?' hidden':'')+'>'+
      c.m.questions.filter(q=>q!==priority).map(q=>c.field(q)).join('')+'</div></div>':'';
    return '<div class="quai-test">'+test+'<div class="quai-results" id="quai-resultats" tabindex="-1">'+readings+'</div></div>'+decision+
      '<details class="quai-recall"><summary>Revoir ma courbe de Pareto</summary>'+chart(c)+'</details>';
  }
  function act(c,data){
    if(c.m.id==='ordre')return actRegister(c,data);
    if(c.m.id!=='pareto'||(core.missionDone(c.m,c.state)&&!(data.stock==='mesurer-priorite'&&pendingPriority(c))))return null;
    const ids=selection(c);
    if(data.stock==='inclure'&&known(c,data.value)){
      c.work.quaiSelection=ids.includes(data.value)?ids.filter(id=>id!==data.value):[...ids,data.value].sort();
      return selector('inclure',data.value);
    }
    if(data.stock==='nouveau-groupe'&&ids.length){
      c.work.quaiSelection=[];
      return selector('inclure',c.game.stock[0].id);
    }
    const priorityAction=data.stock==='mesurer-priorite';
    if(priorityAction||data.stock==='mesurer'){
      const history=measurements(c);
      const key=priorityAction?priorityId(c):ids.join('');
      if(!key || (priorityAction && (history.length<2||history.includes(key))))return null;
      if(history.at(-1)===key)return null;
      c.work.quaiMesures=[...history.filter(previous=>previous!==key),key];
      c.work.quaiSuiviPriorite='oui';
      pendingMotion={kind:'mesure'};
      if(priorityAction){
        c.work.quaiSelection=[key];
        return '#quai-preuve-priorite';
      }
      return '#quai-resultats';
    }
    return null;
  }
  function requirement(c){
    if(core.missionDone(c.m,c.state))return '';
    if(c.m.id==='ordre'){
      if(inspected(c).length<c.game.stock.length)return 'Ouvre les cinq fiches de vente sur le quai.';
      if(ranking(c).length<c.game.stock.length)return 'Place les cinq références dans ton classement.';
    }
    if(c.m.id==='pareto'&&measurements(c).length<2)return 'Mesure deux sélections différentes pour comparer leur poids dans les ventes.';
    if(c.m.id==='pareto'&&priorityId(c)&&!priorityEvidence(c))return 'Mesure la référence que tu proposes afin de joindre sa contribution à ta décision.';
    return '';
  }
  function detailText(c){
    const history=measurements(c);
    const lines=history.map(key=>{
      const m=measurement(c,key);
      return 'Sélection '+key.split('').join(' + ')+' · '+m.refs+' référence(s), '+m.units+' unités, '+money(m.ca)+' de CA ('+labels.format(m.part)+' % du CA de la période).';
    });
    const evidence=priorityEvidence(c);
    if(evidence)lines.push('Mesure jointe à ma décision : '+evidence);
    return lines;
  }
  function render(c){
    const motion=pendingMotion;
    pendingMotion=null;
    if(c.m.id==='ordre')return register(c,motion);
    if(c.m.id==='parts')return registerParts(c);
    return compare(c,motion);
  }
  window.NCRQuai={render,act,requirement,detailText,chart,measurements,priorityEvidence,recordPriority,pendingPriority};
})();
