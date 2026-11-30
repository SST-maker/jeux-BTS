/* Première mission de l'atlas : appliquer la convention du dossier sur la carte. */
(function () {
  'use strict';

  const zones = [
    {name:'Primaire', interval:'Jusqu’à 5 min inclus'},
    {name:'Secondaire', interval:'Plus de 5 à 12 min inclus'},
    {name:'Tertiaire', interval:'Au-delà de 12 min'}
  ];

  function scale(places, selected) {
    const last = Math.max(12, ...places.map(place => place.time));
    const x = minutes => 10 + 260 * minutes / last;
    const marker = selected
      ? '<path d="M-4 0h8l-4 5Z" fill="#113647" transform="translate('+x(selected.time)+' 2)"/>'+
        '<circle cx="'+x(selected.time)+'" cy="13" r="4.5" fill="#fff" stroke="#113647" stroke-width="2.5"/>'
      : '';
    return '<svg class="tt-first-scale" viewBox="0 0 299 34" aria-hidden="true" focusable="false">'+
      '<path d="M10 13H'+x(5)+'" stroke="#3b8a7c" stroke-width="4"/>'+
      '<path d="M'+x(5)+' 13H'+x(12)+'" stroke="#517da9" stroke-width="4"/>'+
      '<path d="M'+x(12)+' 13H290m-5-4 5 4-5 4" stroke="#8b6997" stroke-width="3" fill="none"/>'+
      [0,5,12].map(time => '<path d="M'+x(time)+' 10v7" stroke="#304d59"/><text x="'+x(time)+'" y="31" text-anchor="'+(time?'middle':'start')+'">'+time+' min</text>').join('')+
      marker+'</svg>';
  }

  function feedback(place, assigned) {
    if (!place || !assigned) return '';
    const correct = assigned === zones[place.zone];
    let message;
    if (correct) {
      message = 'Sur ta carte, '+place.name+' est en zone '+assigned.name.toLowerCase()+' ('+place.time+' min).';
    } else if (place.time === 5) {
      message = 'Le trajet dure exactement 5 min. Quelle plage contient la cinquième minute ?';
    } else if (place.time === 12 && assigned === zones[2]) {
      message = 'Le trajet dure exactement 12 min. Que signifie « au-delà de 12 min » pour cette borne ?';
    } else {
      message = 'Le trajet dure '+place.time+' min. Compare cette durée aux bornes de la zone '+assigned.name.toLowerCase()+'.';
    }
    return '<p class="tt-first-feedback" data-review="'+!correct+'" role="status">'+message+'</p>';
  }

  function render(c, {selected,finished}) {
    const rows = c.game.territory.map(place => {
      const q = c.m.questions.find(q => q.id === 'zone'+place.name);
      const assigned = zones[c.valueOf(q)];
      return {place, assigned, locked: Boolean(NCRCore.done(c.state.answers[q.id]))};
    });
    const current = rows.find(row => row.place.name === selected);
    const place = current?.place;
    const placed = rows.filter(row => row.assigned).length;
    const locked = Boolean(finished || current?.locked);
    const title = place ? 'Commune '+place.name : 'Ouvre une commune';
    const choices = zones.map((zone,i) => {
      const checked = current?.assigned === zone;
      return '<div class="tt-first-drop" data-drop-zone="'+i+'"><button type="button" class="tt-first-zone" data-territory="zone" data-value="'+i+'" aria-pressed="'+checked+'"'+
        (!place || locked?' disabled':'')+'><span class="tt-first-swatch" aria-hidden="true">'+(checked?'✓':'')+'</span><strong>'+zone.name+'</strong><span class="tt-first-interval">'+zone.interval+'</span></button></div>';
    }).join('');
    const ledger = rows.map(({place,assigned,locked}) =>
      '<li><button type="button" data-territory="pin" data-value="'+place.name+'" data-locked="'+locked+'" aria-pressed="'+(place.name===selected)+'" aria-label="Commune '+place.name+' · '+(assigned?assigned.name:'À classer')+'"><b>'+place.name+'</b><span>'+(assigned?assigned.name:'À classer')+'</span></button></li>'
    ).join('');
    const instruction = !place?'Choisis un repère sur la carte.':locked?'Le classement de cette commune est validé.':'Choisis la zone qui contient ce temps de trajet.';
    return '<section class="tt-first-sheet" data-active="'+Boolean(place)+'" aria-label="Classement par temps de trajet"><div class="tt-first-heading"><h2>'+title+'</h2>'+
      (place?'<span class="tt-first-duration">'+place.time+' <small>min</small></span>':'')+'</div><p class="tt-first-instruction">'+instruction+'</p>'+
      '<div class="tt-first-palette" role="group" aria-label="Zones selon le temps de trajet">'+scale(c.game.territory,place)+choices+'</div>'+
      (finished?'':feedback(place,current?.assigned))+
      '<div class="tt-first-count"><span>Communes placées</span><strong>'+placed+' / '+rows.length+'</strong></div>'+
      '<ul class="tt-progress-list tt-first-ledger" aria-label="Ouvrir une commune et revoir son classement">'+ledger+'</ul>'+
      (!placed&&!finished?'<p class="tt-first-drag-tip">À la souris, tu peux aussi déposer un repère directement sur sa zone.</p>':'')+'</section>';
  }

  // A drop takes exactly the same path as selecting the commune, then its zone.
  // Touch and keyboard use those two buttons directly.
  if (typeof document !== 'undefined') {
    let drag=null;
    let skipClick=false;
    function release() {
      if (!drag)return;
      drag.sheet.classList.remove('is-dragging');
      drag.over?.classList.remove('is-over');
      drag.badge?.remove();
      drag=null;
    }
    document.addEventListener('pointerdown', event => {
      release();
      skipClick=false;
      if(event.button!==0 || event.pointerType!=='mouse' || !window.matchMedia('(min-width:721px)').matches)return;
      const pin=event.target.closest('[data-territory="pin"]');
      const workspace=pin?.closest('.tt-workspace');
      const sheet=workspace?.querySelector('.tt-first-sheet');
      if(!sheet)return;
      const entry=sheet.querySelector('.tt-first-ledger [data-value="'+pin.dataset.value+'"]');
      if(entry?.dataset.locked!=='false')return;
      drag={pin,entry,sheet,id:event.pointerId,x:event.clientX,y:event.clientY,badge:null,over:null};
      if(event.isTrusted)pin.setPointerCapture(event.pointerId);
    },true);
    const targetAt=event=>document.elementFromPoint(event.clientX,event.clientY)?.closest('.tt-first-drop');
    document.addEventListener('pointermove', event => {
      if(!drag || drag.id!==event.pointerId)return;
      if(!drag.badge) {
        if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<6)return;
        drag.sheet.classList.add('is-dragging');
        drag.badge=document.createElement('span');
        drag.badge.className='tt-first-ghost';
        drag.badge.setAttribute('aria-hidden','true');
        drag.badge.textContent='Commune '+drag.pin.dataset.value;
        document.body.append(drag.badge);
      }
      drag.badge.style.transform='translate('+Math.round(event.clientX+12)+'px,'+Math.round(event.clientY+12)+'px)';
      const target=targetAt(event);
      if(target!==drag.over){
        drag.over?.classList.remove('is-over');
        drag.over=target;
        drag.over?.classList.add('is-over');
      }
    },true);
    document.addEventListener('pointerup', event => {
      if(!drag || drag.id!==event.pointerId)return;
      const entry=drag.entry, target=targetAt(event);
      const drop=Boolean(drag.badge && target && drag.sheet.contains(target));
      skipClick=Boolean(drag.badge);
      release();
      if(!drop)return;
      const zone=target.dataset.dropZone;
      entry.click();
      document.querySelector('.tt-first-zone[data-value="'+zone+'"]')?.click();
    },true);
    document.addEventListener('click', event => {
      if(skipClick && event.detail>0) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
      if(event.detail>0)skipClick=false;
    },true);
    document.addEventListener('pointercancel',release,true);
    window.addEventListener('blur',release);
  }

  window.NCRPriseEnMain = {render};
})();
