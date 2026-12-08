/* Inspection des deux consultations fournisseur · Équipement Local, GO S15 */
(function (root) {
  'use strict';

  const stage = root.NCRSession.missions.find(m => m.id === 'instruction');
  const sheets = new Map(stage.documentsMeta.filter(p => p.rows).map(p => [p.project,p]));
  const minimum = 2;

  // The common session runner restores alphabetic keys with array or string values.
  const key = (project,field) => 'investDevis' + project + field;
  const count = (work,project,field) => Math.max(0,parseInt(work[key(project,field)],10) || 0);
  const sheetAt = i => stage.documentsMeta[i]?.rows ? stage.documentsMeta[i] : null;
  const completed = c => root.NCRCore.missionDone(stage,c.state);
  const issueCount = rows => rows.filter(r => r.issue).length;
  const acceptable = rows => rows.length >= minimum && rows.every(r => r.issue);

  function rowsFrom(work,paper,field) {
    const ids = work[key(paper.project,field)];
    return Array.isArray(ids) ? paper.rows.filter(row => ids.includes(row.id)) : [];
  }

  function accepted(work,paper) {
    const marked = rowsFrom(work,paper,'Selection');
    const saved = rowsFrom(work,paper,'Releve');
    return acceptable(marked) && saved.length === marked.length && saved.every((row,i)=>row===marked[i]);
  }

  function confirmed(work,project) {
    const paper = sheets.get(project);
    if (!paper || !accepted(work,paper)) return [];
    return rowsFrom(work,paper,'Releve').map(row => row.issue);
  }

  function requirement(c,project) {
    if (completed(c) || !sheets.has(project) || confirmed(c.work,project).length) return '';
    return 'Sur le devis '+project+', relève au moins deux rubriques à éclaircir et vérifie ton relevé.';
  }

  function trace(work,project) {
    if (!sheets.has(project)) return '';
    const names = confirmed(work,project);
    const tries = count(work,project,'Essais'), hints = count(work,project,'Indices');
    if (!tries && !hints && !names.length) return '';
    return 'Inspection du devis '+project+' · '+(names.length ? names.join(' ; ') : 'relevé en cours')+
      '. Vérifications : '+tries+'. Indices consultés : '+hints+'.'+
      (work[key(project,'Guide')]==='oui'?' Repérage accompagné consulté.':'');
  }

  function reply(c,paper,rows,done) {
    const {work:w,e}=c, project=paper.project;
    if (accepted(w,paper)) {
      const details = rows.map(r=>'<li><strong>'+e(r.issue)+'</strong> · '+e(r.explanation)+'</li>').join('');
      return '<strong>Relevé prêt · '+rows.length+' rubriques à éclaircir</strong><details><summary>Relire les raisons</summary><ul>'+details+'</ul></details>';
    }
    if (done) return 'Dossier déjà transmis. Cette partie ne contient pas de relevé vérifié pour ce devis.';
    switch (w[key(project,'Retour')]) {
      case 'court':
        return rows.length===0?'Sélectionne d’abord deux rubriques du devis que tu voudrais faire préciser.':
          'Tu as retenu une seule rubrique. Cherche un deuxième renseignement qui pourrait modifier la décision.';
      case 'etabli': {
        const supplied = rows.find(row=>!row.issue);
        return supplied ? '<strong>Reprends la rubrique « '+e(supplied.label)+' »</strong><p>'+e(supplied.explanation)+' Clique à nouveau sur cette ligne pour la retirer de ton relevé.</p>':'';
      }
      case 'guide':
        return '<strong>Exemple commenté · Deux rubriques sont marquées</strong><p>'+
          e(paper.rows.find(r=>r.id==='montant').explanation)+' '+e(paper.rows.find(r=>r.id==='performance').explanation)+
          ' Tu peux ajuster ce choix, puis vérifier ton relevé.</p>';
      default:
        return '';
    }
  }

  function controls(c,paper,rows,done) {
    const p=paper.project, w=c.work, verified=accepted(w,paper), n=count(w,p,'Indices');
    const attempts=count(w,p,'Essais');
    const mayGuide=attempts>=2 || (attempts>=1 && n>=2);
    const btn=(action,label,extra='')=>'<button type="button" data-master="'+action+'" '+extra+'>'+label+'</button>';
    const messages=[
      'Pour chaque rubrique, demande-toi quelle décision tu peux déjà prendre avec le renseignement inscrit.',
      'Compare une dépense indiquée par un seuil à un montant que tu pourrais réellement inscrire au budget. Puis cherche un autre renseignement utile à vérifier.'
    ];
    const feedback=reply(c,paper,rows,done);
    return '<div class="iq-inspection"><div class="iq-statusline"><span id="invest-quote-count">'+rows.length+
      (rows.length===1?' rubrique marquée':' rubriques marquées')+'</span>'+
      (!done && !verified ? btn('quote-check','Vérifier mon relevé','class="iq-verify"'):'')+'</div>'+
      '<div id="invest-quote-feedback" class="iq-feedback" data-state="'+(verified?'ok':'revise')+'" tabindex="-1" role="status">'+feedback+'</div>'+
      (!done && !verified ? '<div class="iq-helpcontrols">'+
        (n<2 ? btn('quote-hint',n?'Autre indice':'Un indice','aria-controls="invest-quote-help"') : '')+
        (mayGuide && !w[key(p,'Guide')] ? btn('quote-guide','Voir un repérage expliqué','aria-controls="invest-quote-feedback"') : '')+'</div>':'')+
      (n ? '<div id="invest-quote-help" class="iq-help" tabindex="-1"><strong>Indice'+(n>1?'s':'')+' de lecture</strong><ol>'+
        messages.slice(0,n).map(text=>'<li>'+text+'</li>').join('')+'</ol></div>' : '')+'</div>';
  }

  function render(c,i) {
    const paper=sheetAt(i);
    if (c.m.id!=='instruction' || !paper) return '';
    const p=paper.project, done=completed(c), rows=rowsFrom(c.work,paper,'Selection'), e=c.e;
    return '<div class="iq-sheet" data-quote="'+p+'"><header class="iq-letterhead"><strong>Équipement Local</strong><span>Service achats</span></header>'+
      '<div class="iq-body"><p class="iq-type">Consultation fournisseur · Projet '+p+'</p>'+
      '<h2 id="invest-doc-title" tabindex="-1">'+e(paper.title)+'</h2>'+
      '<p class="iq-subject">'+e(paper.text)+'</p>'+
      (!done?'<p class="iq-instruction" id="invest-quote-instruction" tabindex="-1"><strong>Quelles lignes ferais-tu préciser ?</strong> Pour instruire ce projet, clique sur au moins deux rubriques à faire préciser, puis vérifie ton relevé.</p>':'')+
      '<div class="iq-grid" role="group" aria-label="Rubriques du devis '+p+'">'+
      '<div class="iq-tablehead" aria-hidden="true"><span>Rubrique</span><span>Indication du dossier</span></div>'+
      paper.rows.map(row=>{
        const marked=rows.includes(row);
        const value=row.value==='—' ? '<span aria-hidden="true">—</span><span class="iq-sr">Aucune indication</span>' : e(row.value);
        return '<button type="button" class="iq-line" data-master="quote-toggle" data-row="'+row.id+'" aria-pressed="'+marked+'"'+(done?' disabled':'')+'>'+
          '<span class="iq-cell"><span class="iq-check" aria-hidden="true">'+(marked?'✓':'')+'</span><b>'+e(row.label)+'</b></span>'+
          '<span class="iq-value">'+value+'</span></button>';
      }).join('')+'</div>'+
      '<p class="iq-origin">Cadre de consultation interne. '+e(paper.pending)+'</p>'+
      controls(c,paper,rows,done)+'</div></div>';
  }

  function act(c,data,i) {
    const paper=sheetAt(i);
    if (c.m.id!=='instruction' || !paper || completed(c) || !c.evidence.has('instruction-'+i)) return null;
    const p=paper.project, w=c.work, rows=rowsFrom(w,paper,'Selection');
    const store=(field,value)=>{w[key(p,field)]=value;};
    switch (data.master) {
      case 'quote-toggle': {
        const row=paper.rows.find(r=>r.id===data.row);
        if(!row) return null;
        store('Selection', rows.includes(row)?rows.filter(r=>r!==row).map(r=>r.id):[...rows.map(r=>r.id),row.id]);
        store('Releve',[]);store('Retour','');
        return '[data-master="quote-toggle"][data-row="'+row.id+'"]';
      }
      case 'quote-check': {
        if(accepted(w,paper)) return null;
        const signature=rows.map(r=>r.id).join('|');
        if(signature && w[key(p,'DernierEssai')]!==signature) {
          store('Essais',String(count(w,p,'Essais')+1));
          store('DernierEssai',signature);
        }
        if(rows.some(row=>!row.issue)) store('Retour','etabli');
        else if(issueCount(rows)<minimum) store('Retour','court');
        else {store('Releve',rows.map(row=>row.id));store('Retour','valide');}
        return '#invest-quote-feedback';
      }
      case 'quote-hint':
        if(accepted(w,paper) || count(w,p,'Indices')>=2) return null;
        store('Indices',String(count(w,p,'Indices')+1));
        return '#invest-quote-help';
      case 'quote-guide':
        if(accepted(w,paper) || !(count(w,p,'Essais')>=2 || (count(w,p,'Essais')>=1 && count(w,p,'Indices')>=2))) return null;
        store('Selection',['montant','performance']);store('Releve',[]);store('Guide','oui');store('Retour','guide');
        return '#invest-quote-feedback';
      default:return null;
    }
  }
  root.NCRInvestDevis={render,act,confirmed,requirement,trace};
})(window);
