/* Le classeur associe chaque origine du relevé à ses paiements effectifs. */
(function () {
  'use strict';
  const core = window.NCRCore;
  const euros = new Intl.NumberFormat('fr-FR', {style:'currency',currency:'EUR',maximumFractionDigits:2,minimumFractionDigits:0});
  const pieces = [
    {id:'decembre',titre:'Dette de décembre',origine:'Décembre',nature:'Dette antérieure',montant:'detteDecembre',talons:['dette']},
    {id:'janvier',titre:'Achats de janvier',origine:'Janvier',nature:'Relevé des achats',montant:'achatsJanvier',talons:['jan1','jan2'],demi:'moitieJan'},
    {id:'fevrier',titre:'Achats de février',origine:'Février',nature:'Relevé des achats',montant:'achatsFevrier',talons:['fev1','fev2'],demi:'moitieFev'}
  ];
  const libelles = {dette:'Dette antérieure',jan1:'Part comptant',jan2:'Part différée',fev1:'Part comptant',fev2:'Part différée'};
  const sourceDe = id => pieces.find(p => p.talons.includes(id));
  const question = (c,id) => c.game.missions.flatMap(m => m.questions).find(q => q.id===id);
  const attribut = (action,valeur) => 'data-cash="'+action+'" data-value="'+valeur+'"';
  const cible = (action,valeur) => '[data-cash="'+action+'"][data-value="'+valeur+'"]';
  const valide = (c,id) => core.done(c.state.answers[id]);
  let mouvement = null;
  let pieceOuverte = null;

  function echeance(c,id) {
    const val = String(c.valueOf(question(c,id))??'');
    return /^[012]$/.test(val)?Number(val):null;
  }
  function courant(c) {
    const piece = pieces.find(p => p.id===c.work.cashPiece) || pieces[0];
    const id = piece.talons.includes(c.work.cashTalon)?c.work.cashTalon:
      piece.talons.find(id => echeance(c,id)===null) || piece.talons[0];
    return {piece,id};
  }
  function nomComplet(id) {
    const p=sourceDe(id);
    return p.demi?p.titre+' · '+libelles[id].toLowerCase():p.titre;
  }
  function etatTalon(c,id) {
    const a = c.state.answers[id];
    if (valide(c,id)) return a.solutionUsed?'Correction consultée':'Vérifié';
    if (a.status==='invalid' && String(a.value)===String(echeance(c,id))) return 'À revoir';
    return '';
  }
  function aPrendre(c,id) {
    const ids=c.game.allocation.map(([t])=>t);
    return ids.find(t=>echeance(c,t)===null) || ids.find(t=>t!==id && etatTalon(c,t)==='À revoir');
  }
  function chemise(c,selection) {
    const {piece,id} = selection, montant = c.game.releve[piece.montant];
    const tauxComptant=c.game.releve.partComptant*100, tauxReporte=100-tauxComptant;
    const onglets=pieces.map(p => {
      const active=p===piece;
      const n=p.talons.filter(t=>echeance(c,t)!==null).length;
      return '<button type="button" class="ec-file-tab" '+attribut('piece',p.id)+
        ' aria-pressed="'+active+'" aria-controls="ec-piece" aria-label="Consulter la pièce '+p.titre.toLowerCase()+', '+n+' talon'+(n>1?'s datés':' daté')+' sur '+p.talons.length+'">'+
        '<span>'+p.origine+'</span><small aria-hidden="true">'+n+' / '+p.talons.length+'</small></button>';
    }).join('');
    const conditions=piece.demi?
      '<div class="ec-terms"><div><b>'+tauxComptant+' %</b><span>au comptant</span></div><div><b>'+tauxReporte+' %</b><span>le mois suivant</span></div></div>':
      '<p class="ec-clause">La dette d’achats de décembre est à régler en janvier.</p>';
    const talons=piece.talons.map(t=>{
      const date=echeance(c,t), active=t===id;
      return '<button class="ec-slip" type="button" '+attribut('talon',t)+' aria-pressed="'+active+'" aria-label="Sélectionner le talon '+nomComplet(t)+'">'+
        '<span>'+libelles[t]+'</span><small>'+(date===null?'À dater':c.game.periods[date])+'</small></button>';
    }).join('');
    return '<section class="ec-binder" aria-labelledby="ec-binder-title"><h2 id="ec-binder-title">Pièces fournisseurs</h2>'+
      '<div class="ec-file-tabs" role="group" aria-label="Pièces par mois d’origine">'+onglets+'</div>'+
      '<div id="ec-piece" class="ec-paper'+(pieceOuverte===piece.id?' ec-opened':'')+'"><p class="ec-paper-type">'+piece.nature+'</p><h3>'+piece.titre+'</h3>'+
      '<dl><dt>'+(piece.demi?'Montant TTC des achats':'Montant restant à payer')+'</dt><dd>'+euros.format(montant)+'</dd></dl>'+
      conditions+'</div><div class="ec-coupons"><p>'+(piece.talons.length===1?'Talon de la pièce':'Choisis le talon à dater')+'</p><div>'+talons+'</div></div></section>';
  }
  function calendrier(c,selection,animation) {
    const {id} = selection, date=echeance(c,id), bloque=valide(c,id);
    const n=c.game.allocation.filter(([t])=>echeance(c,t)!==null).length;
    const colonnes=c.game.periods.map((mois,i)=>{
      const regles=c.game.allocation.filter(([t])=>echeance(c,t)===i).map(([t])=>{
        const p=sourceDe(t), etat=etatTalon(c,t);
        return '<button type="button" '+attribut('revoir',t)+' class="ec-registered'+(animation===t?' ec-added':'')+(etat==='À revoir'?' ec-retry':'')+'"'+
          ' aria-label="Relire '+nomComplet(t)+' placé en '+mois.toLowerCase()+(etat?' · '+etat:'')+'">'+
          '<strong>'+p.titre+'</strong><span>'+libelles[t]+(etat?' · '+etat:'')+'</span></button>';
      }).join('');
      return '<section class="ec-period" aria-label="Paiements de '+mois.toLowerCase()+'"><div class="ec-month">'+
        '<span class="ec-month-dot" aria-hidden="true"></span><h3>'+mois+'</h3></div>'+
        '<button type="button" '+attribut('dater',i)+' class="ec-place"'+(bloque||date===i?' disabled':'')+
        ' aria-label="Placer '+nomComplet(id)+' en '+mois.toLowerCase()+'">'+(date===i?'Talon placé':bloque?'—':date===null?'Placer ici':'Déplacer ici')+'</button>'+
        '<div class="ec-lane">'+(regles||'<span class="ec-empty">Aucun talon</span>')+'</div></section>';
    }).join('');
    const aRevoir=c.game.allocation.filter(([t])=>etatTalon(c,t)==='À revoir').length;
    const prochain=aPrendre(c,id);
    let bouton='';
    if(date!==null && prochain){
      bouton='<button type="button" class="ec-next" '+attribut('prochain-talon',prochain)+'>'+
        (echeance(c,prochain)===null?'Prendre le talon suivant':'Ouvrir le talon à revoir')+' <span aria-hidden="true">→</span></button>';
    }else if(!aRevoir && n===c.game.allocation.length && !core.missionDone(c.m,c.state)){
      bouton='<button type="button" class="ec-next" data-cash="justifier-dates">Écrire ma justification <span aria-hidden="true">→</span></button>';
    }
    const avis=aRevoir?'Un talon marqué « À revoir » peut être déplacé après relecture de sa pièce.':
      n===c.game.allocation.length?'Tu peux relire chaque talon dans son mois de règlement.':
      date===null?'Choisis le mois où l’argent doit sortir.':'Pour modifier la date de ce talon, choisis un autre mois.';
    return '<section class="ec-calendar" aria-labelledby="ec-calendar-title"><header><div><p class="ec-small">Mois de règlement</p>'+
      '<h2 id="ec-calendar-title" tabindex="-1">Échéancier fournisseurs</h2></div><span class="ec-count">'+n+' / '+c.game.allocation.length+' datés</span></header>'+
      '<div class="ec-picked" role="status"><span>Talon sélectionné</span><strong>'+nomComplet(id)+'</strong>'+
      (date!==null?'<small>Placé en '+c.game.periods[date].toLowerCase()+'</small>':'')+'</div>'+
      '<div class="ec-timeline">'+colonnes+'</div><div class="ec-guide"><p>'+avis+'</p>'+bouton+'</div>'+
      '<div class="ec-support" data-field="'+id+'"><div id="ec-active-hint" tabindex="-1">'+c.marker(question(c,id))+'</div></div></section>';
  }
  function panelDates(c) {
    const selection=courant(c), animation=mouvement;
    mouvement=null;
    const html='<div class="ec-dates"><div class="ec-desk">'+chemise(c,selection)+calendrier(c,selection,animation)+'</div></div>';
    pieceOuverte=null;
    return html;
  }

  function montrerMontant(v) {
    const nombre=core.numeric(v);
    return nombre===null?'À calculer':euros.format(nombre);
  }
  function matrice(c) {
    const colonne=Number(c.work.cashColonneFournisseur);
    const active=Number.isInteger(colonne)&&colonne>=0&&colonne<c.game.periods.length?colonne:0;
    const contributions=[];
    const lignes=pieces.map(p=>{
      const cells=c.game.periods.map((_,i)=>{
        const id=p.talons.find(t=>echeance(c,t)===i);
        const highlight=i===active?' class="ec-current-column"':'';
        if(!id)return '<td'+highlight+'><span aria-label="Aucun règlement">—</span></td>';
        if(i===active)contributions.push(nomComplet(id));
        if(!p.demi)return '<td'+highlight+'>'+euros.format(c.game.releve.detteDecembre)+'</td>';
        return '<td'+highlight+' data-ec-demi="'+p.demi+'">'+montrerMontant(c.valueOf(question(c,p.demi)))+'</td>';
      }).join('');
      return '<tr><th scope="row">'+p.titre+'</th>'+cells+'</tr>';
    }).join('');
    return '<section class="ec-matrix" aria-labelledby="ec-register-title"><h3 id="ec-register-title">Ton échéancier en euros</h3>'+
      '<p>Choisis un mois pour repérer les paiements à totaliser.</p><table aria-labelledby="ec-register-title"><thead><tr><th scope="col">Origine</th>'+
      c.game.periods.map((m,i)=>'<th scope="col"><button type="button" '+attribut('lire-colonne',i)+' aria-label="Lire la colonne de '+m.toLowerCase()+'" aria-pressed="'+(i===active)+'">'+m+'</button></th>').join('')+'</tr></thead><tbody>'+lignes+'</tbody></table>'+
      '<div class="ec-reading" role="status"><b>'+c.game.periods[active]+'</b><span>'+contributions.join(' + ')+'</span></div></section>';
  }
  function panelMontants(c) {
    const factures=pieces.filter(p=>p.demi).map(p=>
      '<section class="ec-invoice"><p>'+p.titre+' TTC</p><strong>'+euros.format(c.game.releve[p.montant])+'</strong>'+
      c.field(question(c,p.demi))+'</section>').join('');
    const qids=['regJan','regFev','mars'];
    const paiements=c.game.periods.map((period,i)=>
      '<section><header><span class="ec-month-dot" aria-hidden="true"></span><h4>'+period+'</h4></header>'+c.field(question(c,qids[i]))+'</section>').join('');
    return '<div class="ec-supplier"><section class="ec-cuts"><h2>Ventiler les deux factures</h2>'+
      '<p>Chaque achat est réglé en deux moitiés égales. Calcule une moitié de chaque facture pour alimenter ton échéancier.</p>'+
      '<div class="ec-invoices">'+factures+'</div></section>'+matrice(c)+
      '<section class="ec-totals"><h3>Bordereau des règlements</h3><p>Totalise les montants de chaque colonne.</p><div>'+paiements+'</div></section></div>';
  }
  if(typeof document!=='undefined'){
    document.addEventListener('input',event=>{
      const champ=event.target,id=champ.dataset?.question;
      if(id!=='moitieJan'&&id!=='moitieFev')return;
      const panneau=champ.closest('.ec-supplier');
      if(!panneau)return;
      const valeur=montrerMontant(champ.value);
      for(const cell of panneau.querySelectorAll('[data-ec-demi="'+id+'"]'))cell.textContent=valeur;
    });
  }
  function act(c,data) {
    const action=data.cash, valeur=String(data.value);
    if(action==='lire-colonne' && c.m.id==='fournisseurs' && /^[012]$/.test(valeur)){
      c.work.cashColonneFournisseur=valeur;
      return cible(action,valeur);
    }
    if(c.m.id!=='dates')return null;
    const {piece,id}=courant(c);
    if(action==='justifier-dates' && !requirement(c))return '#mission-note';
    if(action==='prochain-talon' && valeur===aPrendre(c,id)){
      const origine=sourceDe(valeur);
      if(origine!==piece)pieceOuverte=origine.id;
      c.work.cashPiece=origine.id;
      c.work.cashTalon=valeur;
      return cible('talon',valeur);
    }
    if(action==='piece'){
      const prochaine=pieces.find(p=>p.id===valeur);
      if(!prochaine)return null;
      if(prochaine!==piece)pieceOuverte=prochaine.id;
      c.work.cashPiece=prochaine.id;
      if(!prochaine.talons.includes(c.work.cashTalon))c.work.cashTalon=prochaine.talons.find(t=>echeance(c,t)===null)||prochaine.talons[0];
      return cible('piece',valeur);
    }
    if(action==='talon'||action==='revoir'){
      const origine=sourceDe(valeur);
      if(!origine || (action==='talon' && origine!==piece) || (action==='revoir' && echeance(c,valeur)===null))return null;
      if(origine!==piece)pieceOuverte=origine.id;
      c.work.cashPiece=origine.id;
      c.work.cashTalon=valeur;
      return action==='talon'?'#ec-calendar-title':cible('talon',valeur);
    }
    if(action==='dater' && /^[012]$/.test(valeur) && !valide(c,id) && echeance(c,id)!==Number(valeur)){
      c.drafts[id]=valeur;
      mouvement=id;
      return cible('revoir',id);
    }
    return null;
  }
  function requirement(c) {
    if(c.m.id!=='dates' || core.missionDone(c.m,c.state))return '';
    const missing=c.game.allocation.find(([id])=>echeance(c,id)===null);
    return missing?'Place le talon « '+nomComplet(missing[0])+' » dans un mois de règlement.':'';
  }
  function detailText(c) {
    return c.game.allocation.flatMap(([id])=>{
      const mois=echeance(c,id);
      return mois===null?[]:[nomComplet(id)+' → '+c.game.periods[mois]];
    });
  }
  window.NCREcheances={render:c=>c.m.id==='dates'?panelDates(c):panelMontants(c),act,requirement,detailText};
})();
