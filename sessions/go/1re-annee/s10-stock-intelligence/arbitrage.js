/* Audit du rapport ABC et organisation des rondes de Matériaux Local. */
(function () {
  'use strict';

  const niveaux = ['Renforcé', 'Intermédiaire', 'De base'];
  const frequences = [
    {cle:'frequenceA',libelle:'Suivi de la référence A'},
    {cle:'frequenceAutres',libelle:'Suivi de base pour B à E'}
  ];
  const euros = new Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR', maximumFractionDigits:0});
  const valide = (c,id) => window.NCRCore.done(c.state.answers[id]);
  const question = (c,id) => c.m.questions.find(q => q.id === id);
  const selecteur = (action,valeur) => '[data-stock="'+action+'"][data-value="'+valeur+'"]';

  const pictogrammes = {
    registre:'<path d="M4 3.5h16v17H4zM8 4v16M4 9h16m-12 5h11"/>',
    abc:'<path d="M5 20.5h14m-12-4v-5m5 5v-10m5 10v-7"/>',
    equipe:'<path d="M4 18v-1.2a4.3 4.3 0 0 1 4.3-4.3h2.4a4.3 4.3 0 0 1 4.3 4.3V18m1-5c2.6 0 4 1.6 4 4v1"/><circle cx="9.5" cy="7.5" r="3"/><path d="M15 5a2.7 2.7 0 1 1 0 5.2"/>',
    annotation:'<path d="M5 16.5V20h3.5L20 8.5 16.5 5zM14.5 7l3.5 3.5"/>'
  };
  function icone(nom) {
    return '<svg class="sa-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">'+pictogrammes[nom]+'</svg>';
  }
  function signaler(selector) {
    if(typeof requestAnimationFrame!=='function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    requestAnimationFrame(()=>{
      const el=document.querySelector(selector);
      el?.animate?.([{opacity:.56,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
    });
  }
  function commande(c,action,valeur,texte,{actif,ferme=false,classe='',nom=''}={}) {
    return '<button type="button" class="sa-command '+classe+'" data-stock="'+action+'" data-value="'+c.e(valeur)+'"'+
      (actif===undefined?'':' aria-pressed="'+actif+'"')+(ferme?' disabled':'')+(nom?' aria-label="'+c.e(nom)+'"':'')+'>'+texte+'</button>';
  }

  function ligneQuai(c,id) {
    return c.game.stock.find(r => r.id===id);
  }
  function ligneRapport(c,id) {
    return c.game.rapportABC.find(r => r.id===id);
  }
  function partQuai(c,r) {
    return c.e(c.state.answers['part'+r.id].value)+' %';
  }
  function valeursFrequences(c) {
    return frequences.map(item => typeof c.work[item.cle]==='string'?c.work[item.cle].trim().slice(0,500):'');
  }
  function preuves(c) {
    return {quai:ligneQuai(c,c.work.preuveQuai), abc:ligneRapport(c,c.work.preuveABC)};
  }

  function documentSource(c,source) {
    const quai=source==='quai', choix=quai?c.work.preuveQuai:c.work.preuveABC;
    const lignes=quai?c.game.stock:c.game.rapportABC;
    const fermee=window.NCRCore.missionDone(c.m,c.state);
    const titre=quai?'Registre du quai':'Rapport ABC';
    const colonnes=quai?['Référence','CA période','Part du CA']:['Classe','Part des produits','Part du CA'];
    const contenu=lignes.map(r=>{
      const libelle=(quai?'Référence ':'Classe ')+r.id;
      const selection=commande(c,'preuve-'+source,r.id,'<b>'+r.id+'</b>',{
        actif:r.id===choix,ferme:fermee,classe:'sa-row-pick',nom:'Citer la ligne '+libelle+' du '+titre.toLowerCase()
      });
      return '<tr'+(r.id===choix?' class="sa-selected"':'')+'><th scope="row">'+selection+'</th><td>'+
        (quai?euros.format(r.ca):r.produits+' %')+'</td><td>'+(quai?partQuai(c,r):r.ca+' %')+'</td></tr>';
    }).join('');
    return '<section class="sa-document sa-source-'+source+'" aria-label="'+titre+'">'+
      '<header class="sa-doc-head">'+icone(quai?'registre':'abc')+'<div><h3>'+titre+'</h3><p>'+(quai?'Les cinq références inspectées':'Un autre assortiment de produits')+'</p></div></header>'+
      '<table><thead><tr>'+colonnes.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+contenu+'</tbody></table></section>';
  }

  function confrontation(c) {
    const p=preuves(c);
    const elements=[
      p.quai?'Référence '+p.quai.id+' · '+partQuai(c,p.quai)+' du CA du quai':'À sélectionner dans le registre',
      p.abc?'Classe '+p.abc.id+' · '+p.abc.ca+' % du CA du rapport':'À sélectionner dans le rapport'
    ];
    return '<section class="sa-audit" aria-labelledby="sa-audit-title"><div class="sa-annotation">'+
      '<div class="sa-doc-caption">'+icone('annotation')+'<h3 id="sa-audit-title">Annotation à vérifier · simulation</h3></div><blockquote>« '+c.e(c.game.hypotheseStock)+' »</blockquote></div>'+
      '<p class="sa-instruction">Dans chaque tableau, sélectionne la lettre de la ligne que tu veux citer. Tu peux changer ton choix.</p>'+
      '<div class="sa-documents">'+documentSource(c,'quai')+documentSource(c,'abc')+'</div>'+
      '<div class="sa-evidence" id="sa-preuves" data-stock-preuves aria-live="polite" tabindex="-1"><strong>Extraits retenus</strong>'+
      '<ul>'+elements.map((s,i)=>'<li data-sa-extrait="'+(i?'abc':'quai')+'" class="'+((i?p.abc:p.quai)?'sa-taken':'sa-pending')+'">'+s+'</li>').join('')+'</ul></div></section>';
  }

  function peutInterpreter(c) {
    const p=preuves(c);
    return Boolean((p.abc&&p.quai)||valide(c,'classes')||valide(c,'perimetre')||c.drafts.classes||c.drafts.perimetre||c.work.postesABC?.some(Boolean)||c.notes.abc);
  }
  function peutRediger(c) {
    if(c.m.id!=='abc')return true;
    return Boolean(c.notes.abc || c.valueOf(question(c,'perimetre')) ||
      window.NCRCore.missionDone(c.m,c.state));
  }

  function rangs(c) {
    const q=question(c,'classes'), actuel=c.work.postesABC;
    if(!valide(c,q.id)&&Array.isArray(actuel)){
      const vus=new Set();
      return niveaux.map((_,i)=>{
        const id=actuel[i];
        if(!ligneRapport(c,id)||vus.has(id))return '';
        vus.add(id);return id;
      });
    }
    const lecture=valide(c,q.id)?c.state.answers[q.id].value:(c.drafts[q.id]||c.state.answers[q.id].value);
    const indices=String(lecture||'').split(',');
    if(indices.length!==niveaux.length || new Set(indices).size!==niveaux.length || indices.some(i=>!/^\d$/.test(i)||!q.items[+i]))return niveaux.map(()=>'');
    return indices.map(i=>q.items[+i].slice(-1));
  }
  function rangActif(c,r) {
    if(/^[012]$/.test(c.work.rangABC))return Number(c.work.rangABC);
    return r.indexOf('');
  }
  function surveillance(c) {
    const q=question(c,'classes'),ferme=valide(c,q.id),r=rangs(c),actif=rangActif(c,r);
    const postes=niveaux.map((nom,i)=>commande(c,'rang',String(i),'<span>'+nom+'</span><strong>'+(r[i]?'Classe '+r[i]:'À affecter')+'</strong>',{
      actif:!ferme&&i===actif,ferme,classe:'sa-level',nom:nom+' · '+(r[i]?'classe '+r[i]:'à affecter')
    }));
    const message=ferme?'Niveaux de surveillance vérifiés.':actif<0?'Les trois niveaux sont affectés. Pour changer une classe, sélectionne son niveau puis la classe voulue.':
      'Quel groupe du rapport demande un suivi '+niveaux[actif].toLowerCase()+' ? Choisis sa classe.';
    const commandes=ferme?'':'<div class="sa-classes">'+['C','A','B'].map(id=>commande(c,'classe',id,'Classe '+id,{ferme:actif<0})).join('')+
      (r.some(Boolean)?commande(c,'repartir-classes','', 'Recommencer les affectations',{classe:'sa-text-button'}):'')+'</div>';
    return '<section class="sa-task" aria-labelledby="sa-ranks-title" data-field="classes"><h3 id="sa-ranks-title">Surveillance des trois classes</h3>'+
      '<p class="sa-instruction">Dans le rapport ABC, répartis les classes selon l’intensité du suivi.</p><div class="sa-levels">'+postes.join('')+'</div><p id="sa-rang-consigne" class="sa-instruction" aria-live="polite" tabindex="-1">'+message+'</p>'+
      commandes+c.marker(q)+'</section>';
  }
  function conclusion(c) {
    const q=question(c,'perimetre'),choix=c.valueOf(q);
    return '<section class="sa-task" aria-labelledby="sa-verdict-title" data-field="perimetre"><h3 id="sa-verdict-title" tabindex="-1">Que faire de l’annotation ?</h3>'+
      '<div class="sa-choice">'+['Conserver l’annotation','Rectifier l’annotation'].map((titre,i)=>
        commande(c,'lecture',String(i),titre,{actif:choix===String(i),ferme:valide(c,q.id)})).join('')+'</div>'+c.marker(q)+'</section>';
  }

  function attribution(c) {
    const q=question(c,'creneau');
    const option=q.options.find(o=>o.id===c.valueOf(q));
    return option?.label.slice(-1)||'';
  }
  function peutOrganiser(c) {
    return c.m.id!=='suivi' || valide(c,'creneau') || valeursFrequences(c).some(Boolean) ||
      Boolean(c.notes.suivi) || c.state.answers.informations.attempts>0;
  }
  function dispatch(c) {
    const q=question(c,'creneau'),choix=attribution(c);
    const dejaVerifie=valide(c,'creneau');
    const tentative=c.state.answers.creneau;
    const reessai=tentative.status==='invalid' && tentative.value===c.valueOf(q);
    const action=choix && !dejaVerifie?commande(c,'verifier-creneau','','Vérifier cette affectation',{classe:'sa-verify-slot'}):'';
    return '<section class="sa-dispatch" aria-labelledby="sa-dispatch-title" data-field="creneau"><h3 id="sa-dispatch-title">Tableau des rondes</h3>'+
      '<p>Pour cette première tournée, réserve le créneau renforcé à la référence qui pèse le plus dans le CA de la période. Les cinq gardent leur suivi de base.</p>'+
      '<div class="sa-bays" role="group" aria-labelledby="sa-dispatch-title">'+c.game.stock.map(r=>{
        const affecte=choix===r.id;
        return commande(c,'creneau',r.id,'<span>Référence <b>'+r.id+'</b></span><span>'+partQuai(c,r)+' du CA</span><em>'+
          (affecte?'Base + renforcé':'Suivi de base')+'</em>',{actif:affecte,ferme:valide(c,q.id),classe:'sa-bay',
          nom:(affecte?'Créneau renforcé affecté à la référence ':'Affecter le créneau renforcé à la référence ')+r.id});
      }).join('')+'</div><p class="sa-dispatch-result" id="sa-creneau" tabindex="-1" aria-live="polite">'+
      (choix?'Créneau renforcé affecté à '+choix+(dejaVerifie?' · Affectation vérifiée.':' · Proposition à vérifier.'):'Sélectionne un casier pour y affecter le créneau.')+'</p>'+
      (reessai?'<p class="sa-slot-review" id="sa-reessai" tabindex="-1">La référence '+choix+' représente '+partQuai(c,ligneQuai(c,choix))+' du CA de la période. Compare sa part à celles des autres casiers avant ton nouvel essai.</p>':'')+
      action+c.marker(q)+'</section>';
  }
  function ronde(c) {
    const valeurs=valeursFrequences(c),terminee=window.NCRCore.missionDone(c.m,c.state);
    if(terminee && !valeurs.some(Boolean))return c.notes.suivi?'<section class="sa-task"><h3>Ma proposition de suivi</h3><p>'+c.e(c.notes.suivi)+'</p></section>':'';
    return '<section class="sa-task"><h3>Préparer le calendrier de suivi</h3><p>Indique une fréquence ou un moment concret pour chaque groupe. Tu pourras reprendre ces deux propositions dans ta note.</p>'+
      '<div class="sa-schedule">'+frequences.map((champ,i)=>'<div><label for="sa-'+champ.cle+'">'+champ.libelle+'</label>'+
        '<textarea id="sa-'+champ.cle+'" data-stock-note="'+champ.cle+'" maxlength="500" rows="2"'+(terminee?' readonly':'')+'>'+c.e(valeurs[i])+'</textarea></div>'
      ).join('')+'</div></section>';
  }
  function affectations(c) {
    const plan=peutOrganiser(c)?'<div id="sa-organisation" tabindex="-1">'+ronde(c)+'<section class="sa-task">'+c.field(question(c,'informations'))+'</section></div>':'';
    return '<aside class="sa-handover"><div class="sa-doc-caption">'+icone('equipe')+'<h3>Transmission de l’équipe</h3></div><p>'+c.e(c.m.docs[0][1])+'</p></aside>'+
      dispatch(c)+plan;
  }
  function render(c) {
    const pieces=c.m.id==='abc'?confrontation(c)+(peutInterpreter(c)?conclusion(c)+surveillance(c):''):affectations(c);
    return '<div class="sa-work">'+pieces+'</div>';
  }

  function act(c,data) {
    const action=data.stock,id=data.value;
    if(window.NCRCore.missionDone(c.m,c.state))return null;
    if(c.m.id==='abc'){
      if(action==='preuve-quai'&&ligneQuai(c,id)){
        if(c.work.preuveQuai!==id)signaler('[data-sa-extrait="quai"]');
        c.work.preuveQuai=id;return selecteur(action,id);
      }
      if(action==='preuve-abc'&&ligneRapport(c,id)){
        if(c.work.preuveABC!==id)signaler('[data-sa-extrait="abc"]');
        c.work.preuveABC=id;return selecteur(action,id);
      }
      if(action==='lecture'&&['0','1'].includes(id)&&!valide(c,'perimetre')){
        c.drafts.perimetre=id;return selecteur(action,id);
      }
      if(valide(c,'classes'))return null;
      if(action==='rang'&&/^[012]$/.test(id)){
        c.work.rangABC=id;return '#sa-rang-consigne';
      }
      if(action==='repartir-classes'){
        c.work.postesABC=['','',''];c.work.rangABC='0';delete c.drafts.classes;
        return '#sa-rang-consigne';
      }
      if(action==='classe'&&ligneRapport(c,id)){
        const liste=rangs(c),rang=rangActif(c,liste),q=question(c,'classes');
        if(rang<0)return null;
        const ancien=liste.indexOf(id);
        if(ancien!==-1 && ancien!==rang)liste[ancien]=liste[rang];
        liste[rang]=id;
        c.work.postesABC=liste;delete c.work.rangABC;
        signaler(selecteur('rang',String(rang)));
        if(liste.every(Boolean))c.drafts.classes=liste.map(r=>q.items.indexOf('Classe '+r)).join(',');
        else delete c.drafts.classes;
        return '#sa-rang-consigne';
      }
    }
    if(c.m.id==='suivi'&&action==='creneau'&&!valide(c,'creneau')&&ligneQuai(c,id)){
      const option=question(c,'creneau').options.find(o=>o.label==='Référence '+id);
      if(!option)return null;
      if(c.valueOf(question(c,'creneau'))!==option.id)signaler(selecteur(action,id)+' em');
      c.drafts.creneau=option.id;
      return selecteur(action,id);
    }
    if(c.m.id==='suivi'&&action==='verifier-creneau'&&!valide(c,'creneau')){
      const q=question(c,'creneau'),valeur=c.valueOf(q);
      if(!q.options.some(option=>option.id===valeur))return null;
      c.state.answers.creneau=window.NCRCore.attempt(q,c.state.answers.creneau,valeur);
      const next=valide(c,'creneau')?'#sa-organisation':'#sa-reessai';
      signaler(next);
      return next;
    }
    return null;
  }
  function requirement(c) {
    if(window.NCRCore.missionDone(c.m,c.state))return '';
    if(c.m.id==='abc'){
      const p=preuves(c);
      if(!p.quai||!p.abc)return 'Choisis une ligne du registre et une ligne du rapport pour vérifier l’annotation.';
      if(p.quai.id!=='A'||p.abc.id!=='A')return 'Ton extrait doit permettre de vérifier les deux mentions de A dans l’annotation. Reprends la ligne concernée dans chaque pièce.';
      if(window.NCRCore.empty(c.valueOf(question(c,'perimetre'))))return 'Choisis si tu conserves ou rectifies l’annotation avant de justifier ton avis.';
      if(rangs(c).some(x=>!x))return 'Affecte une classe à chacun des trois niveaux de surveillance.';
    }
    if(c.m.id==='suivi' && valeursFrequences(c).some(v=>!v))return 'Précise un rythme pour A et un rythme de base pour B à E.';
    return '';
  }

  function detailText(c) {
    const texte=[],p=preuves(c);
    if(p.quai&&p.abc)texte.push('Pièces citées : référence '+p.quai.id+' · '+c.state.answers['part'+p.quai.id].value+
      ' % du CA du quai ; classe '+p.abc.id+' · '+p.abc.produits+' % des produits et '+p.abc.ca+' % du CA de l’autre assortiment.');
    if(valide(c,'creneau')){
      const q=c.game.missions.find(m=>m.id==='suivi').questions.find(q=>q.id==='creneau');
      const option=q.options.find(o=>o.id===c.state.answers.creneau.value);
      if(option)texte.push('Créneau renforcé : '+option.label+'. Suivi de base des cinq références.');
    }
    valeursFrequences(c).forEach((v,i)=>{if(v)texte.push(frequences[i].libelle+' : '+v);});
    return texte;
  }
  function report(c,html) {
    const lignes=c.game.stock.map(r=>'<tr><th scope="row">'+r.id+'</th><td>'+r.q+'</td><td>'+euros.format(r.ca)+'</td><td>'+partQuai(c,r)+
      '</td><td>'+c.e(c.state.answers['cumul'+r.id].value)+' %</td></tr>').join('');
    const colonnes=['Réf.','Unités','CA','Part','Cumul'];
    const pieces=preuves(c);
    const extraits=pieces.quai&&pieces.abc?'<div class="sa-evidence" data-stock-preuves><strong>Mes extraits retenus</strong><ul>'+
      '<li>Référence '+pieces.quai.id+' · '+partQuai(c,pieces.quai)+' du CA du quai</li>'+
      '<li>Classe '+pieces.abc.id+' · '+pieces.abc.ca+' % du CA du rapport</li></ul>'+
      (c.notes.abc?'<p class="sa-own-reading">'+c.e(c.notes.abc)+'</p>':'')+'</div>':'';
    const registre='<details class="sa-report-log" data-stock-registre><summary>Consulter mes preuves et mes calculs</summary>'+
      extraits+
      '<section class="sa-document"><h3>Registre du quai</h3><table><thead><tr>'+colonnes.map(t=>'<th scope="col">'+t+'</th>').join('')+
      '</tr></thead><tbody>'+lignes+'</tbody></table></section>'+window.NCRQuai.chart(c)+
      '<section class="sa-document"><h3>Rapport ABC · autre assortiment</h3><table><thead><tr><th scope="col">Classe</th><th scope="col">Produits</th>'+
      '<th scope="col">Part du CA</th></tr></thead><tbody>'+c.game.rapportABC.map(r=>'<tr><th scope="row">'+r.id+'</th><td>'+r.produits+
      ' %</td><td>'+r.ca+' %</td></tr>').join('')+'</tbody></table></section></details>';
    const valeurs=valeursFrequences(c);
    const plan=valeurs.some(Boolean)?'<section class="sa-report-plan" data-stock-plan><h3>Mes fréquences proposées</h3><dl>'+
      valeurs.map((v,i)=>v?'<dt>'+frequences[i].libelle+'</dt><dd data-sa-frequence="'+i+'">'+c.e(v)+'</dd>':'').join('')+
      '</dl><button class="sa-command" type="button" data-stock-inserer-frequences>Insérer ces fréquences dans mon brouillon</button>'+
      '<p class="sa-report-status" role="status"></p></section>':'';
    const consignes='<ol>'+c.game.report.prompts.map(t=>'<li>'+c.e(t)+'</li>').join('')+'</ol>';
    const note='<h2>Note au responsable du stock</h2><p class="sa-report-brief">Recommande une tournée applicable à Matériaux Local. Justifie le créneau avec ton relevé, distingue les deux assortiments et indique quelle information pourrait te faire changer de priorité.</p>';
    const creerNote=html.replace(/^(<nav class="session-nav"[\s\S]*?<\/nav>)/,
        '<details class="sa-report-nav"><summary>Revoir les étapes du dossier</summary>$1</details>')
      .replace('class="mission-head illustrated"','class="mission-head illustrated sa-report-cover"')
      .replace('<h2>Un rapport en trois parties</h2>'+consignes,note)
      .replace('<h2>Un rapport en trois parties</h2>',note);
    const label='<label for="report-text">';
    const mesure=window.NCRQuai.priorityEvidence(c);
    const priorite=mesure?'<section class="sa-report-plan" data-stock-priorite><h3>Ma priorité mesurée</h3><p data-sa-mesure>'+c.e(mesure)+'</p>'+
      '<button class="sa-command" type="button" data-stock-inserer-mesure>Insérer cette mesure dans mon brouillon</button>'+
      '<p class="sa-report-status" role="status"></p></section>':'';
    const aides=priorite+registre+plan;
    return '<div class="sa-report">'+(creerNote.includes(label)?creerNote.replace(label,aides+label):creerNote.replace(note,note+aides))+'</div>';
  }

  if(typeof document!=='undefined'){
    document.addEventListener('click',event=>{
      const button=event.target.closest('[data-stock-inserer-frequences],[data-stock-inserer-mesure]');
      if(!button)return;
      const isMeasure=button.hasAttribute('data-stock-inserer-mesure');
      const plan=button.closest(isMeasure?'[data-stock-priorite]':'[data-stock-plan]'),field=button.form?.querySelector('#report-text');
      if(!field)return;
      const avis=plan.querySelector('.sa-report-status');
      const lignes=isMeasure?[plan.querySelector('[data-sa-mesure]').textContent.trim()]:Array.from(plan.querySelectorAll('[data-sa-frequence]'),el=>frequences[Number(el.dataset.saFrequence)].libelle+' : '+el.textContent.trim());
      const absentes=lignes.filter(ligne=>!field.value.includes(ligne));
      if(!absentes.length){avis.textContent=isMeasure?'Cette mesure figure déjà dans la note.':'Ces fréquences figurent déjà dans la note.';return;}
      const ajout=(field.value.trim()?'\n\n':'')+absentes.join('\n');
      if(field.value.length+ajout.length>field.maxLength){avis.textContent='La place restante est insuffisante. Ces éléments restent joints au relevé détaillé.';return;}
      field.value+=ajout;field.dispatchEvent(new Event('input',{bubbles:true}));
      avis.textContent=isMeasure?'Mesure ajoutée à la note.':'Fréquences ajoutées à la note.';field.focus();field.setSelectionRange(field.value.length,field.value.length);
    });
  }
  window.NCRArbitrageStock={render,act,requirement,detailText,report,peutRediger,peutOrganiser};
})();
