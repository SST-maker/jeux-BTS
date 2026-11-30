/* Travel times come from the case. Positions between the endpoints are illustrative. */
(function () {
  'use strict';

  const secondsPerCaseMinute = 0.24;
  let nextPlayback = '';
  let mapRevision = 0;

  function pair(c, selected, compare) {
    if (c.index !== 1 || selected === compare) return null;
    const points = c.game.territory.filter(p => p.name === selected || p.name === compare);
    if (points.length !== 2) return null;
    const times = points.map(p => p.time).sort((a,b) => a-b);
    return {points, id:points.map(p => p.name).join(''), times:[0,...new Set(times)], end:times[1]};
  }

  function button(action, value, label, options='') {
    return '<button type="button" data-territory="' + action + '" data-value="' + value + '" ' + options + '>' + label + '</button>';
  }

  function result(c, trip) {
    const [first, last] = [...trip.points].sort((a,b) => a.time-b.time);
    const expected = c.work['racePrediction'+trip.id];
    const hypothesis = expected==='tie' ? 'les deux en même temps' : 'le départ depuis '+expected;
    const why = trip.id==='AB' ? 'A et B sont toutes deux à 3 km du magasin. Depuis B, il faut passer par le pont.' :
      trip.id==='BC' ? 'C est à 8 km du magasin, B à 3 km. Le détour par le pont allonge le trajet de B.' :
      'A est à 3 km du magasin, C à 8 km.';
    return '<div class="tt-race-result"><h4 tabindex="-1">Depuis '+first.name+', on arrive '+(last.time-first.time)+' min plus tôt</h4>'+
      '<p>Tu avais choisi '+hypothesis+'. On met '+first.time+' min depuis '+first.name+' et '+last.time+' min depuis '+last.name+'.</p><p>'+why+'</p></div>';
  }

  function render(c,{selected,compare}) {
    const trip = pair(c,selected,compare);
    if (!trip) return '';
    const saved = c.work['racePrediction'+trip.id];
    const options = [...trip.points.map(p => p.name),'tie'];
    const prediction = options.includes(saved) ? saved : '';
    const seen = c.work['raceResult'+trip.id]==='seen' && prediction;
    const question = 'Deux clients partent en même temps. Lequel arrive le premier au magasin ?';
    return '<section class="tt-race-card" aria-label="Simulation des trajets"><h3>Comparer les arrivées</h3>'+
      '<fieldset><legend>'+question+'</legend><div class="tt-race-bets">'+options.map(n => button('race-predict',n,
        n==='tie'?'En même temps':'Depuis '+n,'aria-pressed="'+(n===prediction)+'"')).join('')+'</div></fieldset>'+
      (prediction?'<div class="tt-race-start">'+button('race-run','',seen?'Rejouer les trajets':'Lancer les deux trajets','class="tt-race-play"')+
        (seen?'':button('race-result','','Voir le résultat immédiatement','class="tt-race-skip"'))+'</div>':'')+
      (seen?result(c,trip):'')+'</section>';
  }

  function act(c, d) {
    const trip = pair(c,c.work['place'+c.m.id],c.work.territoryCompare);
    if (!trip) return '';
    const predictionKey='racePrediction'+trip.id, resultKey='raceResult'+trip.id, momentKey='raceMoment'+trip.id;
    if (d.territory==='race-predict' && (trip.points.some(p => p.name===d.value) || d.value==='tie')) {
      if (c.work[predictionKey]!==d.value) {
        c.work[predictionKey]=d.value;
        delete c.work[resultKey];
        delete c.work[momentKey];
      }
      return '[data-territory="race-predict"][data-value="'+d.value+'"]';
    }
    if (!(trip.points.some(p => p.name===c.work[predictionKey]) || c.work[predictionKey]==='tie')) return '';
    if (d.territory==='race-time' && c.work[resultKey]==='seen' && trip.times.some(n=>String(n)===d.value)) {
      c.work[momentKey]=d.value;
      return '[data-territory="race-time"][data-value="'+d.value+'"]';
    }
    if (d.territory!=='race-run' && d.territory!=='race-result') return '';
    c.work[resultKey]='seen';
    c.work[momentKey]=String(trip.end);
    if (d.territory==='race-result') return '.tt-race-result h4';
    nextPlayback=trip.id;
    return '#tt-race-reader';
  }

  function moment(c, trip) {
    const n = Number(c.work['raceMoment'+trip.id]);
    return trip.times.includes(n) ? n : trip.end;
  }

  function readout(trip,elapsed) {
    return trip.points.map(p => 'Depuis '+p.name+' · '+(elapsed===0?'au départ':elapsed>=p.time?'au magasin':'en route')).join(' / ');
  }

  function mapPanel(c,options) {
    const trip=pair(c,options.selected,options.compare);
    if (!trip || c.work['raceResult'+trip.id]!=='seen') return '';
    const elapsed=moment(c,trip);
    return '<section class="tt-race-reader" id="tt-race-reader" tabindex="-1" aria-label="Lecture des deux trajets" aria-describedby="tt-race-position">'+
      '<div class="tt-race-watch"><span>Temps écoulé</span><b id="tt-race-clock">'+elapsed+' min</b></div>'+
      '<div class="tt-race-stops"><span>Arrêt sur image</span><div role="group" aria-label="Choisir un instant sur la carte">'+
      trip.times.map(n=>button('race-time',n,n===0?'Départ':n+' min','aria-pressed="'+(n===elapsed)+'"')).join('')+'</div></div>'+
      '<p class="tt-race-readout" id="tt-race-position">'+readout(trip,elapsed)+'</p>'+
      '<small>Lecture accélérée des durées du dossier. Les positions intermédiaires sont illustratives.</small></section>';
  }

  // Attach motion to this single render. Switching layers or missions detaches the
  // SVG and stops its clock. Only the chosen moment and conclusions are saved.
  function mapOverlay(c,options,geometry,origin) {
    const trip=pair(c,options.selected,options.compare);
    if (!trip || c.work['raceResult'+trip.id]!=='seen') return '';
    const elapsed=moment(c,trip);
    const revision=++mapRevision;
    const start=nextPlayback===trip.id;
    nextPlayback='';
    const animate=start && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (typeof window.requestAnimationFrame==='function') {
      window.requestAnimationFrame(() => draw(trip,elapsed,animate,start,revision));
    }
    const markers=trip.points.map((p,i)=>{
      const atShop=!animate && elapsed>=p.time;
      const initial=atShop?origin:geometry[p.name];
      const shape=i===0?'<circle r="11.5" fill="#d0f4ff"/>':'<rect x="-10" y="-10" width="20" height="20" rx="3" fill="#ffda92"/>';
      return '<g class="tt-race-vehicle" data-vehicle="'+p.name+'" transform="translate('+initial.x+' '+initial.y+')">'+
        '<g class="tt-race-scale"><g transform="translate('+(i===0?-12:12)+' -8)" stroke="#142b35" stroke-width="2">'+shape+
        '<text y="4.2" text-anchor="middle" stroke="none" fill="#122b32" font-size="12" font-weight="800">'+p.name+'</text></g></g></g>';
    }).join('');
    return '<g id="tt-race-markers" data-pair="'+trip.id+'">'+markers+'</g>';
  }

  function draw(trip,elapsed,animate,start,revision) {
    if (revision!==mapRevision) return;
    const markers=document.getElementById('tt-race-markers');
    if (!markers || markers.dataset.pair!==trip.id) return;
    const reader=document.getElementById('tt-race-reader');
    const clock=document.getElementById('tt-race-clock'), status=document.getElementById('tt-race-position');
    const svg=markers.ownerSVGElement;
    const vehicles=trip.points.map(p=>{
      const path=svg.querySelector('[data-race-road="'+p.name+'"]');
      return {route:path,length:path.getTotalLength(),marker:markers.querySelector('[data-vehicle="'+p.name+'"]'),time:p.time};
    });
    const controls=reader.querySelectorAll('[data-territory="race-time"]');
    let lastMinute=-1;
    function position(t) {
      for (const v of vehicles) {
        const point=v.route.getPointAtLength(v.length*(1-Math.min(t/v.time,1)));
        v.marker.setAttribute('transform','translate('+point.x+' '+point.y+')');
      }
      const minute=Math.floor(t);
      if (minute===lastMinute) return;
      lastMinute=minute;
      clock.textContent=minute+' min';
      status.textContent=readout(trip,minute);
      for (const control of controls) control.setAttribute('aria-pressed',String(Number(control.dataset.value)===minute));
    }
    if (start && window.matchMedia?.('(max-width:720px)').matches) {
      svg.closest('.tt-map-frame').scrollIntoView({block:'start',behavior:'instant'});
    }
    if (!animate) { position(elapsed); return; }
    const began=performance.now();
    position(0);
    function tick(now) {
      if (!markers.isConnected) return;
      const t=Math.min(trip.end,(now-began)/(secondsPerCaseMinute*1000));
      position(t);
      if (t<trip.end) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function detail(c) {
    const observations=[];
    for (const id of ['AB','AC','BC']) {
      const prediction=c.work['racePrediction'+id];
      if (c.work['raceResult'+id]!=='seen' || ![id[0],id[1],'tie'].includes(prediction))continue;
      const times=c.game.territory.filter(p=>id.includes(p.name)).map(p=>p.name+' · '+p.time+' min');
      const idea=prediction==='tie'?'arrivée simultanée':'arrivée depuis '+prediction+' en premier';
      observations.push('Trajets '+id[0]+' et '+id[1]+' — hypothèse : '+idea+'. Relevé : '+times.join(' / ')+'.');
    }
    return observations;
  }

  window.NCRTrajets={render,act,mapPanel,mapOverlay,detail};
})();
