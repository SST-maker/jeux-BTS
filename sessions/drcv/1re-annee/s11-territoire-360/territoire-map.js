/* Map geometry is a schematic illustration. All travel and till data come from S11. */
(function () {
  'use strict';

  const origin = {x:324, y:265};
  const places = {
    A:{x:218, y:201, route:'M324 265 L304 252 Q298 248 287 249 L266 250 Q256 250 247 242 L218 216 Q214 212 218 201'},
    B:{x:430, y:329, route:'M324 265 L352 264 Q362 264 375 260 L438 238 Q449 235 461 233 L504 228 Q512 228 518 235 L533 254 Q539 263 529 271 L502 290 Q495 294 484 297 L461 303 Q451 306 443 316 L430 329'},
    C:{x:593, y:74, route:'M324 265 L350 240 Q356 234 367 231 L405 218 Q414 215 424 201 L452 161 Q456 155 468 149 L514 127 Q520 124 528 114 L548 91 Q552 86 564 83 L593 74'}
  };
  const lenses = {
    temps:{label:'Temps',title:'Temps de trajet',field:'time',unit:'min'},
    distance:{label:'Distance',title:'Distance au magasin',field:'km',unit:'km'},
    tickets:{label:'Tickets',title:'Origine des tickets',field:'tickets',unit:'tickets'}
  };
  // Positions for direction signs, on the same illustrated routes used by the journey reader.
  const directionSigns = {A:[280,249,0], B:[405,250,162], C:[449,166,125]};
  const zones = [
    {name:'Primaire',color:'#7dd8cc',dash:''},
    {name:'Secondaire',color:'#94bfff',dash:'8 3'},
    {name:'Tertiaire',color:'#dfbcf4',dash:'2 3'}
  ];
  const ground = 'M-64 225L213 13 289 27 361 -28 828 52 824 370 631 513 414 487 340 526 -50 405Z';
  const bank = 'M-35 364C70 337 157 377 239 345S333 314 365 303 411 290 441 264 502 237 560 242 654 261 778 201';
  const blocks = [
    // Footprint and height are illustrative and carry no quantitative meaning.
    [157,200,16,10,13],[174,189,11,9,12],[188,182,13,10,15],[201,175,12,10,12],
    [161,217,12,10,11],[184,212,14,9,16],[203,219,11,8,9],[213,183,12,8,12],
    [413,336,16,10,13],[435,345,13,8,14],[453,334,11,10,10],[444,315,12,8,12],
    [464,317,14,9,12],[468,343,13,10,11],[451,356,12,8,11],
    [545,79,13,9,13],[563,69,12,8,16],[581,60,13,9,10],[603,53,10,7,13],
    [609,82,12,9,12],[619,72,15,8,12],[588,93,11,8,11],[573,99,10,7,10],
    [282,271,14,8,14],[296,280,15,9,16],[310,293,10,7,10],[341,244,11,7,10],
    [354,251,9,7,9],[272,260,10,7,10]
  ];
  const trees = [
    [53,220],[63,225],[70,216],[76,226],[82,213],[93,220],[94,208],[105,209],
    [188,132],[197,138],[203,126],[212,132],[220,120],[231,126],
    [465,113],[475,119],[484,107],[492,114],[500,102],
    [499,305],[508,310],[519,300],[533,306],[542,296],[554,296],
    [605,369],[616,364],[622,375],[633,366],[642,372],[652,360],
    [270,386],[281,391],[291,381],[304,390],[315,375]
  ];

  function escape(value){
    return String(value).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  }
  function zoneOf(raw){
    return raw!=='' && raw!=null && /^[012]$/.test(String(raw)) ? Number(raw) : null;
  }
  function cardBlock([x,y,w,d,h],i){
    const roof=['#b3c6c8','#809caa','#9bb1bd','#c1c8b9'][i%4];
    const roofDetail=i%4===1?
      '<path d="M'+(-d*.48)+' '+(-h+d*.24)+'l'+w+' '+(w/2)+' '+(-d*.52)+' '+(d*.26)+' '+(-w)+' '+(-w/2)+'Z" fill="#9cafb6"/>':
      '<path d="M0 '+(-h)+'L'+(-d/2)+' '+(-h+d/4-3.8)+'l'+w+' '+(w/2)+' '+(d/2)+' '+(3.8-d/4)+'Z" fill="'+roof+'"/>'+
      '<path d="M'+(-d/2)+' '+(-h+d/4-3.8)+'l'+(-d/2)+' '+(d/4+3.8)+' '+w+' '+(w/2)+' '+(d/2)+' '+(-3.8-d/4)+'Z" fill="#7d969c"/>';
    const windows=[.22,.68].map(pos=>'<path d="M'+(-d+pos*w)+' '+(d/2+pos*w/2-h+3.6)+'l2 1v2l-2-1Z" fill="#d5e7df" stroke="none"/>').join('');
    return '<g transform="translate('+x+' '+y+')" stroke="#354956" stroke-width=".75" stroke-linejoin="round">'+
      '<path d="M0 0l'+w+' '+(w/2)+' '+(-d)+' '+(d/2)+' '+(-w)+' '+(-w/2)+'Z" fill="#243c43" opacity=".48" transform="translate(4 3)"/>'+
      '<path d="M0 '+(-h)+'l'+w+' '+(w/2)+' '+(-d)+' '+(d/2)+' '+(-w)+' '+(-w/2)+'Z" fill="'+roof+'"/>'+
      '<path d="M'+(-d)+' '+(d/2-h)+'l'+w+' '+(w/2)+'v'+h+'l'+(-w)+' '+(-w/2)+'Z" fill="#687f8c"/>'+
      '<path d="M'+(w-d)+' '+((d+w)/2-h)+'l'+d+' '+(-d/2)+'v'+h+'l'+(-d)+' '+(d/2)+'Z" fill="#405a69"/>'+roofDetail+windows+'</g>';
  }
  function atlasGround(){
    return '<defs>'+
      '<linearGradient id="tt-terrain" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#405852"/><stop offset=".57" stop-color="#435e61"/><stop offset="1" stop-color="#35474c"/></linearGradient>'+
      '<linearGradient id="tt-water" x2="0" y2="1"><stop stop-color="#568da6"/><stop offset="1" stop-color="#356a88"/></linearGradient>'+
      '<pattern id="tt-grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#6e8f9c" stroke-width=".55" opacity=".34"/></pattern>'+
      '<pattern id="tt-survey" width="43" height="43" patternUnits="userSpaceOnUse"><path d="M20 21h4m-2-2v4" stroke="#c0d1c6" stroke-width=".7" opacity=".3"/></pattern>'+
      '<clipPath id="tt-plot"><path d="'+ground+'"/></clipPath>'+
      '<g id="tt-tree"><path d="M-1 1L4 -1 9 2 4 5Z" fill="#253e43" opacity=".48"/><path d="M0 1v-10" stroke="#735d50" stroke-width="1.4"/><path d="M0 -16l-5 10 5 4 5-4Z" fill="#71968b"/><path d="M0 -16v14l5-4Z" fill="#537b70"/></g>'+
      '</defs><rect width="760" height="480" fill="#172632"/><rect width="760" height="480" fill="url(#tt-grid)"/>'+
      '<path d="'+ground+'" fill="#20323b" transform="translate(0 13)"/><path d="'+ground+'" fill="#30444a" transform="translate(0 6)"/>'+
      '<g clip-path="url(#tt-plot)"><path d="'+ground+'" fill="url(#tt-terrain)"/>'+
      '<g fill="none" stroke="#829c8e" stroke-width="1" opacity=".32">'+
      ['M-80 174C5 187 16 103 89 102S188 48 271 64 343 12 397 -16',
       'M-80 239C-9 250 39 171 104 163S214 106 248 122 342 73 371 95 444 64 484 39',
       'M342 448C410 430 453 474 507 443S602 387 658 399 754 355 803 364',
       'M556 138C598 135 619 155 663 119S739 104 780 84'].map((line,i)=>
        [0,7,14,22].map(d=>'<path transform="translate(0 '+(i%2?-d:d)+')" d="'+line+'"/>').join('')).join('')+'</g>'+
      '<g stroke="#a3b6a6" stroke-width="1.2" fill="#60786b" fill-opacity=".3" opacity=".65">'+
      '<path d="M45 255l48-34 35 17-49 36Z M85 277l53-39 24 14-53 38Z M113 293l54-39 27 15-53 39Z"/>'+
      '<path d="M465 51l41-29 42 20-45 28Z M509 74l42-28 33 17-39 28Z"/>'+
      '<path d="M577 334l41-30 54 24-46 33Z M633 366l48-35 31 14-48 35Z"/></g>'+
      '<path d="'+bank+'" fill="none" stroke="#7d9289" stroke-width="24"/><path d="'+bank+'" fill="none" stroke="url(#tt-water)" stroke-width="17"/>'+
      '<path d="M117 360q5 2 12 0m33-1q6-1 12 1m133-36q7 1 14-2m60-29q4 1 9-1m177-48q7 3 13 1m63 1q6 2 13-1" fill="none" stroke="#a0c9d8" stroke-width="1.2" opacity=".8"/>'+
      '<path d="'+ground+'" fill="url(#tt-survey)"/>'+
      '<g fill="none" stroke="#70858a" stroke-width="5"><path d="M-20 191L151 245 253 179 296 189 M408 372l69-48 43 16 M516 65l61 28 67-42 M259 289l63-41 53 23"/></g>'+
      trees.map(([x,y],i)=>'<use href="#tt-tree" transform="translate('+x+' '+y+') scale('+(i%3===0?1:.83)+')"/>').join('')+
      '</g>';
  }
  const basemap=atlasGround();
  const districtNames=Object.keys(places);
  const labels=['primaire','secondaire','tertiaire'];
  function territoryPatch(name,raw){
    const z=zoneOf(raw);
    if(z===null)return '';
    const {x,y}=places[name], color=zones[z].color;
    // Only the assigned origin is tinted; the case gives no geographic boundaries.
    return '<g data-zone-commune="'+name+'" data-zone="'+z+'" transform="translate('+x+' '+y+')" fill="'+color+'" stroke="'+color+'" stroke-width="2.3" stroke-dasharray="'+zones[z].dash+'">'+
      '<path fill-opacity=".26" d="M-65 4Q-74 -8 -60 -22L-24 -46Q-12 -51 6 -47L51 -34Q65 -28 66 -14L66 13Q65 24 51 31L15 47Q3 51 -14 47L-55 32Q-69 27 -65 4Z"/></g>';
  }
  function distanceRings(){
    const a=Math.hypot(places.A.x-origin.x,places.A.y-origin.y);
    return '<g fill="none" stroke="#d2dbb7" stroke-width="1.7" stroke-dasharray="5 5" opacity=".9">'+
      [a,a*8/3].map(radius=>'<circle cx="'+origin.x+'" cy="'+origin.y+'" r="'+radius.toFixed(2)+'"/>').join('')+'</g>';
  }
  function bridge(){
    return '<g transform="translate(524 243) rotate(52)">'+
      '<path d="M-15 4h32v5h-32Z" fill="#253848" opacity=".8"/><rect x="-15" y="-5.5" width="32" height="11" rx="1" fill="#aa9071"/>'+
      '<path d="M-17 -6h36m-36 12h36" fill="none" stroke="#f3bc78" stroke-width="2"/>'+
      '<path d="M-13 -8v4m9-4v4m9-4v4m9-4v4M-13 4v4m9-4v4m9-4v4m9-4v4" stroke="#d9a76c" stroke-width="2"/></g>'+
      '<g class="tt-bridge-label"><path d="M535 246l23 12h11" fill="none" stroke="#ffdab2" stroke-width="1.4"/><rect x="568" y="247" width="43" height="21" rx="4" fill="#3e3025"/><text x="590" y="262" text-anchor="middle" font-weight="700" font-size="12" fill="#ffdcad">Pont</text></g>';
  }
  function storeDrawing(){
    // Distinctive shop and sign mark the common destination of the three journeys.
    return '<g transform="translate(325 268)" stroke-linejoin="round">'+
      '<path d="M-33 8l34 17 30-18-30-14Z" fill="#213641" opacity=".6"/>'+
      '<path d="M-29 -18L-4 -32 24 -18 0 -3Z" fill="#d9e8e8" stroke="#445c66"/>'+
      '<path d="M-29 -18L0 -3V14L-29 -1Z" fill="#7aa8ba"/><path d="M0 -3l24-15v17L0 14Z" fill="#547585"/>'+
      '<path d="M-27 -15l25 13v4l-25-13Z" fill="#b1dcde"/><path d="M-25 -9l10 5v8l-10-5Z M-12 -2l8 4v8l-8-4Z" fill="#20455d"/>'+
      '<g class="tt-local-label" transform="translate(-23 0)"><rect x="-53" y="22" width="106" height="23" rx="5" fill="#102c40"/><text x="0" y="38" fill="white" font-size="12" font-weight="700" text-anchor="middle">Optique Locale</text></g></g>';
  }
  const architecture=blocks.sort((a,b)=>a[1]-b[1]).map(cardBlock).join('');
  function routes(focus,compare,layer,reachable){
    return districtNames.map(name=>{
      const d=places[name].route,selected=name===focus||name===compare;
      const withinLimit=reachable?.has(name);
      const color=withinLimit===true?'#a5f0df':withinLimit===false?'#a4b3b5':selected?'#89d5ff':layer==='temps'?'#f0ddab':'#d2c9ad';
      const [x,y,angle]=directionSigns[name];
      const sign=layer==='temps' && withinLimit!==false?'<g aria-hidden="true" transform="translate('+x+' '+y+') rotate('+angle+')" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
        '<path d="M-6 -4l6 4-6 4" stroke="#203440" stroke-width="5"/><path d="M-6 -4l6 4-6 4" stroke="'+color+'" stroke-width="2.4"/></g>':'';
      return '<path data-race-road="'+name+'" d="'+d+'" stroke="#34434b" stroke-width="'+(selected?9:7)+'" fill="none"/>'+
        '<path d="'+d+'" stroke="'+color+'" stroke-width="'+(withinLimit||selected?4.5:3)+'"'+(withinLimit===false?' stroke-dasharray="4 6"':'')+' fill="none"/>'+sign;
    }).join('');
  }
  function pin(place,options,reachable,planned,editPlan){
    const name=place.name,z=zoneOf(options.zones?.[name]);
    const lens=lenses[options.layer], reading=place[lens.field]+' '+lens.unit;
    const inPlan=planned?.has(name);
    const inRange=reachable?.has(name);
    const description=['Commune '+name,reading];
    if(z!==null)description.push('zone '+labels[z]+' proposée');
    if(inRange!==undefined)description.push(inRange?'dans le temps choisi':'hors du temps choisi');
    if(planned)description.push(inPlan?'retenue pour la communication':'hors de ton périmètre de communication');
    const action=editPlan?'target':'pin';
    const label=editPlan?(inPlan?'Retirer ':'Ajouter ')+'la commune '+name+' · '+reading:description.join(' · ');
    return '<button type="button" data-territory="'+action+'"'+(editPlan?' data-from="map"':'')+' data-value="'+name+'" class="tt-map-pin tt-pin-'+name+'" data-zone="'+(z??'')+'" data-compared="'+(options.compare===name)+'"'+
      (inRange!==undefined?' data-reachable="'+inRange+'"':'')+(planned?' data-planned="'+inPlan+'"':'')+' aria-pressed="'+(editPlan?inPlan:options.selected===name)+'" aria-label="'+escape(label)+'"><b>'+name+
      (inPlan?'<span class="tt-plan-mark" aria-hidden="true">✓</span>':'')+'</b><span>'+escape(reading)+'</span></button>';
  }
  function timeControls(limits,limit,reachable){
    const names=reachable?[...reachable]:[];
    const displayNames=new Intl.ListFormat('fr').format(names);
    const status=reachable?'Communes accessibles en '+limit+' min au plus dans le dossier : '+displayNames+'.'+
      (names.length<districtNames.length?' Les trajets plus longs apparaissent en pointillés.':''):
      'Choisis une durée pour repérer les communes du dossier qui atteignent le magasin dans ce délai.';
    const choices=[...limits,'all'].map(n=>'<button type="button" class="tt-chip tt-time-chip" data-territory="threshold" data-value="'+n+'"'+
      ' aria-pressed="'+(n===(limit??'all'))+'" aria-describedby="tt-time-result">'+(n==='all'?'Tous les trajets':n+' min')+'</button>').join('');
    return '<section class="tt-time-lab" aria-label="Tester un temps de trajet maximal"><strong>Temps maximal pour rejoindre le magasin</strong>'+
      '<div class="tt-time-buttons" role="group" aria-label="Temps maximal">'+choices+'</div><p class="tt-time-result" id="tt-time-result" role="status">'+status+'</p></section>';
  }
  function mapLegend(layer,hasZones,planned,editPlan){
    const thematic=layer==='distance'?'<span class="tt-distance-key">Même distance · 3 et 8 km</span>':
      layer==='tickets'?'<span class="tt-ticket-key">Surface des disques proportionnelle aux tickets</span>':'<span class="tt-route-key">Sens du trajet vers le magasin</span>';
    const bridgeKey=layer==='tickets'?'':'<span class="tt-bridge-key">Pont de B</span>';
    const planKey=planned?'<span class="tt-plan-key"><b aria-hidden="true">✓</b> Périmètre choisi</span>':'';
    const areaKey=hasZones?'<div class="tt-map-zones"><b>Mes zones</b>'+zones.map((z,i)=>
      '<span><i class="tt-zone-'+i+'" aria-hidden="true"></i>'+z.name+'</span>').join('')+'</div>':'';
    return '<div class="tt-map-key" role="group" aria-label="Légende de la carte"><div class="tt-map-symbols">'+thematic+bridgeKey+planKey+'</div>'+areaKey+
      (editPlan?'<span class="tt-plan-instruction">Sélectionne une commune pour l’ajouter ou la retirer.</span>':'')+'</div>';
  }

  // Zoom is a view preference for the current mission, independent of saved answers.
  let zoom = null;
  function centerOn(view,x,y){
    view.scrollLeft=x*view.scrollWidth-view.clientWidth/2;
    view.scrollTop=y*view.scrollHeight-view.clientHeight/2;
  }
  function keepZoom(c){
    if(!zoom)return false;
    if(zoom.mission!==c.m.id){zoom=null;return false;}
    const previous=document.getElementById('tt-map-viewport');
    if(previous && previous.clientWidth && previous.scrollWidth && previous.scrollHeight){
      zoom.x=(previous.scrollLeft+previous.clientWidth/2)/previous.scrollWidth;
      zoom.y=(previous.scrollTop+previous.clientHeight/2)/previous.scrollHeight;
    }
    window.requestAnimationFrame(()=>{
      const view=document.getElementById('tt-map-viewport');
      if(view && zoom?.mission===c.m.id)centerOn(view,zoom.x,zoom.y);
    });
    return true;
  }
  function toggleZoom(control,fromKeyboard=false){
    const atlas=control.closest('.tt-atlas'), view=atlas.querySelector('.tt-map-viewport');
    const expand=atlas.dataset.zoom!=='2';
    atlas.dataset.zoom=expand?'2':'1';
    control.setAttribute('aria-pressed',String(expand));
    control.setAttribute('aria-label',expand?'Revenir à la carte entière':'Agrandir la carte deux fois');
    control.querySelector('span').textContent=expand?'Réduire':'Agrandir';
    if(expand){
      const selected=atlas.querySelector('.tt-map-pin[data-territory="pin"][aria-pressed="true"]');
      const focal=places[selected?.dataset.value] || origin;
      zoom={mission:atlas.dataset.mission,x:focal.x/760,y:focal.y/480};
      view.tabIndex=0;
      view.setAttribute('aria-describedby','tt-zoom-help');
      centerOn(view,zoom.x,zoom.y);
      view.focus({preventScroll:true});
    }else{
      zoom=null;
      view.removeAttribute('tabindex');
      view.removeAttribute('aria-describedby');
      view.scrollTo(0,0);
      if(fromKeyboard)control.focus({preventScroll:true});
    }
  }
  function enableMapTools(doc){
    let pan;
    doc.addEventListener('click',event=>{
      const control=event.target.closest('[data-map-zoom]');
      if(control)toggleZoom(control);
    });
    doc.addEventListener('keydown',event=>{
      const atlas=doc.querySelector('.tt-atlas[data-zoom="2"]');
      if(!atlas)return;
      if(event.key==='Escape'){
        event.preventDefault();
        toggleZoom(atlas.querySelector('[data-map-zoom]'),true);
        return;
      }
      const view=atlas.querySelector('.tt-map-viewport');
      if(event.target!==view || event.altKey || event.ctrlKey || event.metaKey)return;
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const direction=directions[event.key];
      if(!direction)return;
      event.preventDefault();
      view.scrollBy(direction[0]*view.clientWidth/5,direction[1]*view.clientHeight/5);
    });
    doc.addEventListener('pointerdown',event=>{
      if(event.pointerType!=='mouse'||event.button!==0||event.target.closest('button'))return;
      const view=event.target.closest('.tt-atlas[data-zoom="2"] .tt-map-viewport');
      if(!view)return;
      event.preventDefault();
      pan={view,id:event.pointerId,x:event.clientX,y:event.clientY,left:view.scrollLeft,top:view.scrollTop};
      view.setPointerCapture(event.pointerId);
      view.focus({preventScroll:true});
      view.classList.add('tt-panning');
    });
    doc.addEventListener('pointermove',event=>{
      if(!pan || pan.id!==event.pointerId)return;
      pan.view.scrollLeft=pan.left+pan.x-event.clientX;
      pan.view.scrollTop=pan.top+pan.y-event.clientY;
    });
    function endPan(event){
      if(pan?.id!==event.pointerId)return;
      pan.view.classList.remove('tt-panning');
      pan=null;
    }
    doc.addEventListener('lostpointercapture',endPan);
    doc.addEventListener('pointercancel',endPan);
    doc.addEventListener('pointerup',endPan);
  }
  if(typeof document!=='undefined' && document.addEventListener)enableMapTools(document);

  function render(c,options={}){
    const districts=c.game.territory.filter(d=>Object.hasOwn(places,d.name));
    const modes=(options.layers||Object.keys(lenses)).filter(mode=>Object.hasOwn(lenses,mode));
    const layer=modes.includes(options.layer)?options.layer:modes[0]||'temps';
    const title=lenses[layer].title;
    const hasZones=districts.some(p=>zoneOf(options.zones?.[p.name])!==null);
    const testTime=c.index===1 && layer==='temps';
    const limits=[...new Set(districts.map(p=>p.time))].sort((a,b)=>a-b);
    const candidate=Number(c.work?.timeLimit);
    const limit=testTime && limits.includes(candidate)?candidate:null;
    const reachable=limit===null?null:new Set(districts.filter(p=>p.time<=limit).map(p=>p.name));
    const planned=c.index===4?new Set(Array.isArray(c.work?.planPlaces)?c.work.planPlaces:[]):null;
    const editPlan=Boolean(planned) && layer==='tickets' && !NCRCore.missionDone(c.m,c.state);
    const enlarged=keepZoom(c);
    const toolbarLayers=modes.length>1?'<div class="tt-layers" role="group" aria-label="Données sur la carte">'+modes.map(mode=>'<button type="button" class="tt-chip" data-territory="layer" data-value="'+mode+'" aria-pressed="'+(mode===layer)+'">'+lenses[mode].label+'</button>').join('')+'</div>':'';
    const zoomControl='<button type="button" class="tt-map-zoom" data-map-zoom aria-controls="tt-map-viewport" aria-pressed="'+enlarged+'" aria-label="'+(enlarged?'Revenir à la carte entière':'Agrandir la carte deux fois')+'">'+
      '<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="5.5"/><path d="m12 12 5 5M5.5 8h5"/><path class="tt-zoom-plus" d="M8 5.5v5"/></svg><span>'+(enlarged?'Réduire':'Agrandir')+'</span></button>';
    const tools='<div class="tt-map-tools"><span class="tt-map-title">'+title+(layer==='tickets'?'':' <small>'+lenses[layer].unit+'</small>')+'</span>'+toolbarLayers+zoomControl+'</div>';
    const coverage=planned?'<p class="tt-map-coverage" id="tt-plan-coverage" role="status">'+
      (NCRTerritory.planSummary(c)||(editPlan?'Touche une commune pour connaître sa part des tickets étudiés.':'Aucun périmètre enregistré.'))+'</p>':'';
    const drawing='<svg class="tt-map-svg" viewBox="0 0 760 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" font-family="system-ui, sans-serif">'+basemap+
      districts.map(p=>territoryPatch(p.name,options.zones?.[p.name])).join('')+
      (layer==='distance'?distanceRings():'')+routes(options.selected,options.compare,layer,reachable)+bridge()+architecture+storeDrawing()+
      districts.map(p=>{
        const {x,y}=places[p.name];
        return (layer==='tickets'?'<circle cx="'+x+'" cy="'+y+'" r="'+(Math.sqrt(p.tickets)*3.5).toFixed(2)+'" fill="#81dcdf" fill-opacity=".32" stroke="#c2fbf6" stroke-width="2"/>':'')+
          '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#e5f8ff" stroke="#144663" stroke-width="2"/>';
      }).join('')+(window.NCRTrajets?.mapOverlay(c,options,places,origin)||'')+'</svg>';
    const caption=testTime?'Les repères indiquent les communes observées. Le dossier donne trois temps de trajet, insuffisants pour tracer une courbe isochrone continue.':
      'Plan schématique des trois communes'+(hasZones?' · Contours selon ton classement':'');
    return '<section class="tt-atlas" data-layer="'+layer+'" data-zoom="'+(enlarged?'2':'1')+'" data-mission="'+c.m.id+'" aria-label="Carte interactive d’Optique Locale">'+tools+(testTime?timeControls(limits,limit,reachable):'')+
      '<div class="tt-map-viewport" id="tt-map-viewport" role="region" aria-label="Plan des communes" '+(enlarged?'tabindex="0" aria-describedby="tt-zoom-help"':'')+'><div class="tt-map-frame">'+drawing+'<span class="tt-mobile-store" aria-hidden="true">Optique Locale</span><span class="tt-mobile-bridge" aria-hidden="true">Pont</span>'+districts.map(p=>pin(p,{...options,layer},reachable,planned,editPlan)).join('')+'</div></div><p id="tt-zoom-help" class="tt-zoom-help">Zoom ×2 · Déplace la carte en la faisant glisser ou avec les flèches du clavier.</p>'+coverage+(window.NCRTrajets?.mapPanel(c,options)||'')+mapLegend(layer,hasZones,planned,editPlan)+
      '<p class="tt-map-caption">'+caption+'</p></section>';
  }
  window.NCRTerritoryMap={render};
})();
