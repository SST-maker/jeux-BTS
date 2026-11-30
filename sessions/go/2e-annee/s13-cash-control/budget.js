/* Équipement Local : rapprochement des sorties, clôture mensuelle et avis à la direction. */
(function () {
  'use strict';
  const core=window.NCRCore;
  const currency=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
  const months=['jan','fev'];
  const monthNames=['Janvier','Février'];
  const types=['f','t','c'];
  const typeNames=['Fournisseurs','TVA payée','Autres charges'];
  const ids=['fj','tj','cj','ff','tf','cf'];
  const tray=['tf','fj','cf','tj','cj','ff'];
  const chartIds=['finJan','debutFev','finFev'];
  const citedIds=['debut','entrees','sorties','fin'];
  const readingLabels=['Ouverture','Encaissements','Décaissements','Clôture'];
  let motion='';
  const amount=n=>Number.isFinite(n)?currency.format(n):'—';
  const validated=(c,id)=>core.done(c.state.answers[id]);
  const numberFrom=(c,id)=>core.numeric(c.state.answers[id]?.value);
  const question=(c,id)=>c.m.questions.find(q=>q.id===id);
  const control=(action,id)=>'[data-cash="'+action+'"][data-value="'+id+'"]';
  function command(action,id,text,attrs=''){
    return '<button type="button" data-cash="'+action+'" data-value="'+id+'" '+attrs+'>'+text+'</button>';
  }
  function currentValue(c,id){
    return validated(c,id)?c.state.answers[id].value:c.drafts[id]??c.state.answers[id]?.value??'';
  }
  function caseName(id){
    return typeNames[types.indexOf(id[0])]+' · '+monthNames[id[1]==='j'?0:1];
  }
  function receipt(c,id){
    const r=c.game.releve,jan=id[1]==='j';
    if(id[0]==='f')return {title:'Échéancier validé',value:numberFrom(c,jan?'regJan':'regFev')};
    if(id[0]==='t')return {title:'TVA à payer',value:jan?r.tvaJanvier:r.tvaFevrier};
    return {title:'Autres charges payées',value:jan?r.chargesJanvier:r.chargesFevrier};
  }
  function legacy(c,fields,initialKey){
    return c.work[initialKey]===undefined&&fields.some(id=>c.state.answers[id]?.attempts>0||!core.empty(c.drafts[id]));
  }
  function isPosted(c){
    return c.work.sortiesPointees==='oui'||legacy(c,['sortJan','sortFev'],'sortiesCases')||
      (validated(c,'sortJan')&&validated(c,'sortFev'));
  }
  function postings(c){
    if(isPosted(c))return [...ids];
    const raw=Array.isArray(c.work.sortiesCases)?c.work.sortiesCases:[];
    const seen=new Set();
    return ids.map((_,i)=>{
      const cell=raw[i];
      if(!ids.includes(cell)||seen.has(cell))return '';
      seen.add(cell);return cell;
    });
  }
  function workTray(c,pos){
    const selected=c.work.sortiePiece;
    return '<section class="cb-tray" aria-labelledby="cb-tray-heading"><h3 id="cb-tray-heading">Pièces à rapprocher</h3>'+
      '<p>Choisis un justificatif, puis son poste et son mois de paiement.</p><div class="cb-tickets">'+tray.map(id=>{
        const slip=receipt(c,id),placed=pos[ids.indexOf(id)],month=monthNames[id[1]==='j'?0:1];
        return command('piece-sortie',id,'<small class="cb-ticket-date">'+month+'</small><span>'+slip.title+'</span><b>'+amount(slip.value)+'</b>'+
          '<small class="cb-ticket-state">'+(placed?'Au journal':'À classer')+'</small>',
          'class="cb-ticket" data-placed="'+Boolean(placed)+'" aria-pressed="'+(selected===id)+'" aria-label="'+slip.title+' de '+month.toLowerCase()+' · '+amount(slip.value)+(placed?' · classée':'')+'"');
      }).join('')+'</div></section>';
  }
  function errors(c){
    return Array.isArray(c.work.sortiesErreurs)?c.work.sortiesErreurs.filter(id=>ids.includes(id)):[];
  }
  function payments(c){
    const pos=postings(c),posted=isPosted(c),count=pos.filter(Boolean).length;
    const selected=ids.includes(c.work.sortiePiece)?c.work.sortiePiece:'',failures=errors(c);
    const table=types.map((type,i)=>'<tr><th scope="row">'+typeNames[i]+'</th>'+['j','f'].map(suffix=>{
      const cell=type+suffix,index=pos.indexOf(cell),item=ids[index],wrong=failures.includes(item);
      const slip=item?receipt(c,item):null, total=slip?amount(slip.value):(selected?'Déposer ici':'Case vide');
      if(posted)return '<td>'+total+'</td>';
      const pick=slip&&!selected,action=pick?'piece-sortie':'case-sortie',target=pick?item:cell;
      const actionLabel=pick?'Reprendre la pièce':selected?'Déposer la pièce ici':'Case vide';
      return '<td>'+command(action,target,'<b>'+total+'</b>'+(slip?'<small>'+slip.title+' · '+monthNames[item[1]==='j'?0:1]+'</small>':''),
        'class="cb-cell'+(slip?' is-filed':'')+(wrong?' is-error':'')+(motion===cell?' just-posted':'')+'" aria-label="'+actionLabel+' · '+caseName(cell)+(slip?' · '+total:'')+'"'+(!selected&&!slip?' disabled':''))+'</td>';
    }).join('')+'</tr>').join('');
    const chosen=selected?receipt(c,selected):null;
    const displaced=ids.includes(c.work.pieceRendue)?c.work.pieceRendue:'';
    const status=posted?'Pièces pointées':count+' / 6 pièces classées';
    const message=chosen?'À placer · '+chosen.title+' de '+monthNames[selected[1]==='j'?0:1].toLowerCase()+' · '+amount(chosen.value):
      count===6?'Les six pièces sont classées. Pointe le journal pour contrôler les affectations.':
      count?'Choisis une autre pièce. Pour un déplacement, tu peux aussi reprendre un montant dans le journal.':'Le journal attend sa première pièce.';
    const problems=failures.map(id=>receipt(c,id).title+' de '+monthNames[id[1]==='j'?0:1].toLowerCase()).join(' · ');
    const warning=failures.length?'<div class="cb-callout" tabindex="-1" id="cb-pointage" role="status"><strong>'+failures.length+' affectation'+(failures.length>1?'s':'')+' à revoir</strong><span>'+
      problems+'. Compare le mois et la nature du paiement aux en-têtes du journal.</span>'+
      (Number(c.work.sortiesEssais)>=2?command('guider-sortie',failures[0],'Replacer une pièce avec une explication','class="cb-help"'):'')+'</div>':'';
    return '<div class="cb-work '+(posted?'cb-settled':'cb-sorting')+'">'+(posted?'':workTray(c,pos))+
      '<section class="cb-ledger" aria-labelledby="cb-ledger-heading"><header><h3 id="cb-ledger-heading">Journal des décaissements</h3><span>'+status+'</span></header>'+
      (posted?'<p>Les justificatifs concordent. Additionne chaque colonne pour obtenir le total payé du mois.</p>':'<p id="cb-piece-active" class="cb-active'+(chosen?' has-slip':'')+'" tabindex="-1" aria-live="polite">'+message+
        (displaced?' La case était occupée. '+receipt(c,displaced).title+' de '+monthNames[displaced[1]==='j'?0:1].toLowerCase()+' retourne dans les pièces à classer.':'')+'</p>')+
      '<table class="cb-grid"><caption class="cb-sr">Paiements prévisionnels par poste et par mois, en euros</caption><thead><tr><th scope="col">Poste payé</th><th scope="col">Janvier</th><th scope="col">Février</th></tr></thead><tbody>'+table+
      (posted?'<tr class="cb-sum"><th scope="row">Total des sorties</th>'+['sortJan','sortFev'].map(id=>'<td>'+c.field(question(c,id),true)+'</td>').join('')+'</tr>':'')+
      '</tbody></table>'+(c.work.sortieExplication?'<p class="cb-explained" role="status">'+c.e(c.work.sortieExplication)+'</p>':'')+warning+(posted?'':'<button class="cb-primary" data-cash="pointer-sorties" type="button"'+(count!==6?' disabled':'')+'>Pointer les six pièces</button>')+
      '</section></div>';
  }
  function changePayment(c,data){
    if(isPosted(c))return null;
    const id=data.value,pos=postings(c);
    if(data.cash==='piece-sortie'&&ids.includes(id)){
      c.work.sortiePiece=id;c.work.pieceRendue='';
      return '#cb-piece-active';
    }
    const guide=data.cash==='guider-sortie'&&Number(c.work.sortiesEssais)>=2&&errors(c).includes(id);
    if((data.cash==='case-sortie'&&ids.includes(id)&&ids.includes(c.work.sortiePiece))||guide){
      const source=guide?id:c.work.sortiePiece,origin=ids.indexOf(source),destination=pos.indexOf(id),prior=pos[origin];
      const displaced=destination>=0&&origin!==destination;
      if(displaced)pos[destination]=prior||'';
      c.work.pieceRendue=displaced&&!prior?ids[destination]:'';
      pos[origin]=id;
      c.work.sortiesCases=pos;c.work.sortiePiece='';motion=id;
      c.work.sortiesErreurs=errors(c).filter(item=>pos[ids.indexOf(item)]&&pos[ids.indexOf(item)]!==item);
      c.work.sortieExplication=guide?receipt(c,source).title+' de '+monthNames[id[1]==='j'?0:1].toLowerCase()+' correspond au poste « '+typeNames[types.indexOf(id[0])]+' » de ce mois.':'';
      if(guide){
        c.work.sortiesAidees=Array.from(new Set([...(Array.isArray(c.work.sortiesAidees)?c.work.sortiesAidees:[]),source]));
      }else if(displaced&&prior){
        c.work.sortieExplication='Les deux pièces classées ont échangé leur place.';
      }
      const empty=tray.find(item=>!pos[ids.indexOf(item)]);
      return empty?control('piece-sortie',empty):'[data-cash="pointer-sorties"]';
    }
    if(data.cash==='pointer-sorties'&&pos.every(Boolean)){
      c.work.sortiesEssais=String(Math.min(9999,(Number(c.work.sortiesEssais)||0)+1));
      c.work.sortiesErreurs=ids.filter((item,i)=>pos[i]!==item);
      if(c.work.sortiesErreurs.length)return '#cb-pointage';
      c.work.sortiesPointees='oui';return '#q-sortJan';
    }
    return null;
  }

  function graphValues(c){return [c.game.releve.ouvertureJanvier,...chartIds.map(id=>core.numeric(currentValue(c,id)))];}
  function graph(values){
    const names=['Début jan.','Fin jan.','Début fév.','Fin fév.'];
    const min=Math.min(0,...values.filter(Number.isFinite)),max=Math.max(0,...values.filter(Number.isFinite));
    const y=n=>Math.round(104-76*(n-min)/(max-min||1)),zero=y(0);
    const bars=values.map((n,i)=>{
      const x=56+i*104, id=i?chartIds[i-1]:'debutJan',hasValue=Number.isFinite(n);
      const numeric=hasValue&&Math.abs(n)>=1000000?new Intl.NumberFormat('fr-FR',{notation:'compact',maximumFractionDigits:1}).format(n)+' €':amount(n);
      const labelY=hasValue?Math.max(15,Math.min(122,y(n)+(n<0?16:-12))):Math.max(16,zero-12);
      const color=i%2?'cb-closing-bar':'cb-opening-bar';
      return '<g><text class="cb-amount" x="'+x+'" y="'+labelY+'">'+numeric+'</text>'+
        (hasValue?'<path class="cb-measure '+color+'" d="M'+x+' '+zero+'V'+y(n)+'"/>'+
          '<circle class="'+color+'" data-cash-point="'+id+'" data-amount="'+n+'" cx="'+x+'" cy="'+y(n)+'" r="5"/>':'')+
        '<text class="cb-axis-label" x="'+x+'" y="145">'+names[i]+'</text></g>';
    }).join('');
    // Only join a closing balance and its actual identical carry-forward.
    const carry=Number.isFinite(values[1])&&values[1]===values[2]?'<path class="cb-carry-line" d="M160 '+y(values[1])+'h104"/>':'';
    const desc=values.map((n,i)=>names[i]+' '+(Number.isFinite(n)?amount(n):'à renseigner')).join(', ');
    return '<svg data-cash-graph role="img" aria-label="Soldes de ton tableau. '+desc+'" viewBox="0 0 425 154">'+
      '<path class="cb-zone" d="M210 12v119"/><path class="cb-zero" d="M20 '+zero+'H409"/>'+carry+bars+'</svg>';
  }
  function carrySummary(values){
    const jan=values[1],feb=values[2];
    const value=n=>Number.isFinite(n)?amount(n):'À renseigner';
    const status=!Number.isFinite(jan)||!Number.isFinite(feb)?'À compléter':
      jan===feb?'Même montant reporté':'Écart entre les deux soldes';
    return '<span><b>Clôture de janvier</b> '+value(jan)+'</span><span aria-hidden="true">→</span>'+
      '<span><b>Ouverture de février</b> '+value(feb)+'</span><strong>'+status+'</strong>';
  }
  function balances(c){
    const r=c.game.releve,vals=graphValues(c);
    const bridge=command('reporter-solde','', '<span aria-hidden="true">↳</span> Reporter ma fin de janvier',
      'class="cb-bridge"'+(vals[1]===null?' disabled':''));
    const pages=months.map((month,i)=>{
      const name=monthNames[i],close=chartIds[i===0?0:2];
      const opening=i?(validated(c,'debutFev')?'':bridge)+c.field(question(c,'debutFev'),true):amount(r.ouvertureJanvier);
      return '<section class="cb-month-page" aria-labelledby="cb-mois-'+month+'"><h4 id="cb-mois-'+month+'">'+name+'</h4>'+
        '<table class="cb-grid" role="table"><caption class="cb-sr">Budget prévisionnel de '+name.toLowerCase()+' en euros</caption><tbody role="rowgroup">'+
        '<tr role="row" class="cb-start'+(i&&motion==='report'?' just-carried':'')+'"><th role="rowheader" scope="row">Solde d’ouverture</th><td role="cell">'+opening+'</td></tr>'+
        '<tr role="row"><th role="rowheader" scope="row">Encaissements</th><td role="cell"><span class="cb-operator" aria-hidden="true">+</span>'+amount(i?r.encaissementsFevrier:r.encaissementsJanvier)+'</td></tr>'+
        '<tr role="row"><th role="rowheader" scope="row">Décaissements</th><td role="cell"><span class="cb-operator" aria-hidden="true">−</span>'+amount(numberFrom(c,i?'sortFev':'sortJan'))+'</td></tr>'+
        '<tr role="row" class="cb-sum"><th role="rowheader" scope="row">Solde de clôture</th><td role="cell">'+c.field(question(c,close),true)+'</td></tr></tbody></table></section>';
    }).join('');
    return '<section class="cb-work cb-close" data-cash-ledger><div class="cb-ledger"><header><h3>Budget prévisionnel de trésorerie</h3></header>'+
      '<p>Calcule le solde de clôture de janvier. Il te servira de solde d’ouverture pour février.</p><div class="cb-months">'+pages+'</div><div class="cb-carry-summary" role="group" aria-label="Report entre les deux mois">'+carrySummary(vals)+'</div></div>'+
      '<figure class="cb-figure"><div class="cb-scope"><figcaption>Soldes saisis</figcaption>'+
      '<p>Les repères montrent les soldes à l’ouverture et à la clôture. Entre ces dates, le montant disponible reste inconnu.</p></div>'+
      '<div id="cb-plot" data-opening="'+r.ouvertureJanvier+'">'+graph(vals)+'</div></figure></section>';
  }
  function updateChart(target){
    if(!chartIds.includes(target.dataset?.question))return;
    const box=target.closest('[data-cash-ledger]');
    if(!box)return;
    const plot=box.querySelector('#cb-plot');
    const vals=[Number(plot.dataset.opening),...chartIds.map(id=>core.numeric(box.querySelector('#q-'+id)?.value))];
    plot.innerHTML=graph(vals);
    box.querySelector('.cb-carry-summary').innerHTML=carrySummary(vals);
    const bridge=box.querySelector('.cb-bridge');
    if(bridge)bridge.disabled=vals[1]===null;
  }

  function monthRows(c,i){
    const r=c.game.releve;
    return [i?numberFrom(c,'debutFev'):r.ouvertureJanvier,
      i?r.encaissementsFevrier:r.encaissementsJanvier,numberFrom(c,i?'sortFev':'sortJan'),numberFrom(c,i?'finFev':'finJan')];
  }
  function proofReading(c,month){
    if(Array.isArray(c.work.soldesCites)&&c.work.soldesCites.includes(month))return 'fin';
    return ['debut','entrees','sorties'].includes(c.work['lecture'+month])?c.work['lecture'+month]:'';
  }
  function canDecide(c){
    return months.every(m=>proofReading(c,m)==='fin')||
      legacy(c,['diagnostic','surveillance'],'soldesCites');
  }
  function proof(c,i){
    const month=months[i], picked=proofReading(c,month),locked=validated(c,'diagnostic');
    const hint={debut:'L’ouverture est connue avant les mouvements du mois.',entrees:'Les encaissements seuls laissent de côté le solde de départ et les paiements.',sorties:'Les décaissements seuls laissent de côté le solde de départ et les encaissements.'}[picked];
    return '<section class="cb-statement"><h4 id="cb-releve-'+month+'" tabindex="-1">'+monthNames[i]+'</h4>'+
      (hint?'<p class="cb-proof-hint" id="cb-lecture-'+month+'" tabindex="-1">'+hint+' Quelle ligne tient compte de tous ces éléments ?</p>':'')+'<ul>'+monthRows(c,i).map((n,j)=>{
      const key=citedIds[j],value=j===3?month:month+'-'+key;
      return '<li>'+command('citer-solde',value,'<span>'+readingLabels[j]+'</span><strong>'+amount(n)+'</strong><span class="cb-tick" aria-hidden="true">'+(picked===key?'✓':'+')+'</span>',
        'class="cb-proof" aria-label="Citer '+readingLabels[j].toLowerCase()+' de '+monthNames[i].toLowerCase()+' · '+amount(n)+'" aria-pressed="'+(picked===key)+'"'+(locked?' disabled':''))+'</li>';
    }).join('')+'</ul></section>';
  }
  function changeProof(c,value){
    if(validated(c,'diagnostic'))return null;
    const [month,selected]=String(value).split('-');
    if(!months.includes(month)||!citedIds.includes(selected||'fin'))return null;
    const previous=proofReading(c,month);
    if(previous&&previous!=='fin'&&previous!==(selected||'fin')){
      const observed=Array.isArray(c.work.preuvesRevisees)?c.work.preuvesRevisees:[];
      c.work.preuvesRevisees=Array.from(new Set([...observed,month+'-'+previous]));
    }
    c.work['lecture'+month]=selected||'fin';
    const cites=months.filter(m=>m===month?(selected||'fin')==='fin':proofReading(c,m)==='fin');
    c.work.soldesCites=cites;
    // A revised piece must be paired with a new verdict; keep the student's written work.
    if(cites.length!==2)c.drafts.diagnostic='';
    motion=month;
    if((selected||'fin')!=='fin')return '#cb-lecture-'+month;
    return cites.length===2?'#cb-verdict-heading':'#cb-releve-'+months.find(m=>!cites.includes(m));
  }
  function evidenceShelf(c){
    const readOnly=validated(c,'diagnostic');
    return '<div class="cb-proof-shelf" id="cb-evidence" tabindex="-1" aria-label="Pièces jointes à ton avis" role="group">'+months.map((m,i)=>{
      const sel=proofReading(c,m),value=sel?monthRows(c,i)[citedIds.indexOf(sel)]:null;
      return '<div class="cb-citation'+(motion===m?' just-cited':'')+'" data-cited="'+Boolean(sel)+'"><strong>'+monthNames[i]+'</strong><span>'+
        (sel?readingLabels[citedIds.indexOf(sel)]+' · '+amount(value):readOnly?'Aucune citation enregistrée':'Preuve à choisir')+'</span></div>';
    }).join('')+'</div>';
  }
  function verdict(c){
    const q=question(c,'diagnostic'),value=currentValue(c,'diagnostic');
    const wasLegacy=String(c.state.answers.diagnostic.firstValue)==='2'||value==='2';
    const options=q.options.filter(o=>o.id!=='2'||wasLegacy);
    return '<section class="cb-verdict" data-field="diagnostic"><h3 id="cb-verdict-heading" tabindex="-1">Ton verdict</h3><p>Quelle conclusion peux-tu défendre avec tes deux clôtures ?</p>'+
      '<div class="cb-verdicts">'+options.map(o=>command('statuer',o.id,c.e(o.label),'aria-pressed="'+(o.id===value)+'"'+(validated(c,q.id)?' disabled':''))).join('')+
      '</div>'+c.marker(q)+'</section>';
  }
  function audit(c){
    const cited=canDecide(c)||validated(c,'diagnostic');
    return '<div class="cb-work cb-audit"><blockquote class="cb-letter"><span>Demande de la direction · document 3</span>'+
      '<p>« Une solution au déficit de février »</p></blockquote>'+
      '<section class="cb-reading"><h3>Quelles lignes établissent la situation de fin de mois ?</h3>'+
      (validated(c,'diagnostic')?'<p>Ton avis est validé. Tu peux relire les deux relevés.</p>':'<p>Dans chacun des deux relevés, choisis la ligne qui te permet de répondre à la direction.</p>')+
      '<div class="cb-statement-pair">'+months.map((_,i)=>proof(c,i)).join('')+'</div>'+evidenceShelf(c)+'</section>'+
      (cited?verdict(c):'')+
      (cited&&!core.empty(currentValue(c,'diagnostic'))?'<section class="cb-monitor">'+c.field(question(c,'surveillance'))+'</section>':'')+'</div>';
  }
  function ready(c){
    if(core.missionDone(c.m,c.state))return true;
    if(c.m.id==='sorties')return isPosted(c);
    if(c.m.id==='alerte')return (canDecide(c)||validated(c,'diagnostic'))&&!core.empty(currentValue(c,'diagnostic'));
    return true;
  }
  function requirement(c){
    if(ready(c))return '';
    if(c.m.id==='sorties')return 'Classe les six pièces et pointe le journal avant de calculer les sorties.';
    return canDecide(c)?'Prends position sur la demande avant de justifier ton avis.':'Réunis les deux soldes de clôture pour examiner la demande.';
  }
  function render(c){
    const html=c.m.id==='sorties'?payments(c):c.m.id==='soldes'?balances(c):audit(c);
    motion='';
    return html;
  }
  function act(c,data){
    if(core.missionDone(c.m,c.state))return null;
    if(c.m.id==='sorties')return changePayment(c,data);
    if(c.m.id==='soldes'&&data.cash==='reporter-solde'&&!validated(c,'debutFev')){
      const jan=currentValue(c,'finJan');
      if(core.numeric(jan)===null)return null;
      c.drafts.debutFev=String(jan);motion='report';return '#q-debutFev';
    }
    if(c.m.id!=='alerte')return null;
    if(data.cash==='citer-solde')return changeProof(c,data.value);
    const q=question(c,'diagnostic');
    if(data.cash==='statuer'&&canDecide(c)&&!validated(c,q.id)&&q.options.some(o=>o.id===data.value)){
      c.drafts.diagnostic=data.value;return control('statuer',data.value);
    }
    return null;
  }
  function proofRevisions(work){
    if(!Array.isArray(work.preuvesRevisees)||!Array.isArray(work.soldesCites))return [];
    return months.flatMap((month,i)=>{
      if(!work.soldesCites.includes(month))return [];
      const previous=citedIds.slice(0,-1).filter(key=>work.preuvesRevisees.includes(month+'-'+key));
      if(!previous.length)return [];
      const labels=previous.map(key=>readingLabels[citedIds.indexOf(key)].toLowerCase());
      return [monthNames[i]+' · preuve révisée. Ligne'+(labels.length>1?'s explorées':' explorée')+' : '+labels.join(', ')+'. Preuve retenue : clôture.'];
    });
  }
  function detailText(c){
    const lines=[];
    if(c.work.sortiesPointees==='oui')lines.push('Journal rapproché : six pièces affectées, '+c.work.sortiesEssais+' pointage(s).');
    if(Array.isArray(c.work.sortiesAidees)&&c.work.sortiesAidees.length)lines.push('Pointage guidé : '+c.work.sortiesAidees.filter(id=>ids.includes(id)).map(caseName).join(', ')+'.');
    months.forEach((month,i)=>{if(proofReading(c,month)==='fin')lines.push('Preuve citée : clôture prévisionnelle de '+monthNames[i].toLowerCase()+' · '+amount(numberFrom(c,i?'finFev':'finJan'))+'.');});
    return lines.concat(proofRevisions(c.work));
  }
  function report(c,html){
    const rows=['Solde initial','Encaissements prévus','Règlements fournisseurs','TVA payée','Autres charges','Total des décaissements','Solde final'];
    const numbers=months.map((_,i)=>{
      const values=monthRows(c,i);
      return [values[0],values[1],receipt(c,i?'ff':'fj').value,receipt(c,i?'tf':'tj').value,receipt(c,i?'cf':'cj').value,values[2],values[3]];
    });
    const summary='<details class="cb-report-register"><summary>Revoir mon budget vérifié</summary><table class="cb-grid"><thead><tr><th scope="col">Poste</th><th scope="col">Janvier</th><th scope="col">Février</th></tr></thead><tbody>'+
      rows.map((name,i)=>'<tr><th scope="row">'+name+'</th><td>'+amount(numbers[0][i])+'</td><td>'+amount(numbers[1][i])+'</td></tr>').join('')+
      '</tbody></table><p class="cb-march">Échéance fournisseur à suivre en mars <b>'+amount(numberFrom(c,'mars'))+'</b></p></details>';
    const revisions=proofRevisions(c.work);
    const observation=revisions.length?'<div class="cb-proof-review"><strong>Comment j’ai choisi mes preuves</strong>'+
      revisions.map(line=>'<p>'+c.e(line)+'</p>').join('')+'</div>':'';
    const text=c.notes.alerte?.trim();
    const own=text?'<details class="cb-own"><summary>Reprendre mon avis sur l’alerte</summary><p data-cash-own-note>'+c.e(text)+'</p><button type="button" data-cash-inserer-note>Insérer mon avis dans le brouillon</button><p class="cb-report-status" role="status"></p></details>':'';
    return '<div class="cb-report">'+html.replace('<h2>Un rapport en trois parties</h2>','<h2>Note à la direction</h2><dl class="cb-memo"><div><dt>Destinataire</dt><dd>Direction d’Équipement Local</dd></div><div><dt>Objet</dt><dd>Situation prévisionnelle à fin février</dd></div></dl>')
      .replace('<label for="report-text">',summary+observation+own+'<label for="report-text">')+'</div>';
  }
  if(typeof document!=='undefined'){
    document.addEventListener('input',event=>updateChart(event.target));
    document.addEventListener('click',event=>{
      const btn=event.target.closest('[data-cash-inserer-note]');
      if(!btn)return;
      const box=btn.closest('.cb-own'),field=btn.form?.querySelector('#report-text');
      if(!box||!field)return;
      const draft=box.querySelector('[data-cash-own-note]').textContent.trim(),status=box.querySelector('.cb-report-status');
      if(field.value.includes(draft)){status.textContent='Cet avis figure déjà dans ton brouillon.';return;}
      const addition=(field.value.trim()?'\n\n':'')+draft;
      if(field.value.length+addition.length>field.maxLength){status.textContent='La place restante est insuffisante. Ton avis reste conservé dans le dossier.';return;}
      field.value+=addition;field.dispatchEvent(new Event('input',{bubbles:true}));
      status.textContent='Avis ajouté à ton brouillon.';field.focus();field.setSelectionRange(field.value.length,field.value.length);
    });
  }
  window.NCRBudgetCash={render,act,requirement,detailText,report,ready,proofRevisions};
})();
