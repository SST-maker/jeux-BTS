/* Bespoke interaction for the Studio Thé case. The shared runner owns progress and exports. */
(function () {
  'use strict';
  // Keep the original sequence in the student's paper trail, including on reload.
  const baseCore=window.NCRCore;
  const admissible=(q,value)=>q.acceptedAnswers?.includes(String(value))?{...q,answer:String(value)}:q;
  const core={...baseCore,
    correct(q,value){return baseCore.correct(admissible(q,value),value);},
    attempt(q,previous,value){return baseCore.attempt(admissible(q,value),previous,value);},
    restore(game,raw){
      const restored=baseCore.restore(game,raw);
      const saved=raw?.answers?.appui;
      if(raw?.game!==game.id||raw.version!==baseCore.VERSION||!saved||!(restored.answers.appui.attempts>0))return restored;
      const q=game.missions.find(m=>m.id==='arbitrage').questions[0];
      const a=restored.answers.appui;
      if(this.correct(q,a.value)&&['valid','invalid','guided'].includes(saved.status)){
        a.status=saved.status==='guided'?'guided':'valid';
      }
      a.firstCorrect=this.correct(q,a.firstValue);
      restored.reportReady=raw.reportReady===true&&baseCore.canReport(game,restored);
      return restored;
    }
  };
  const chapters = [
    ['La signature', 'La table des épreuves', 'Une commande d’emballages attend. Comment signer toute la gamme ?', 'Composer les emballages', 'Observe les trois maquettes avant de choisir une signature.', 'Les maquettes de gamme sont prêtes pour la revue.'],
    ['Le nom', 'Le cabinet des mots', 'Que peux-tu vraiment défendre au sujet du nom Feuille Claire ?', 'Trier les arguments', 'Relis les arguments du studio et décide lesquels transmettre.', 'Les arguments commerciaux retenus rejoignent le dossier.'],
    ['Le regard', 'La table des regards', 'Le dirigeant et les clients voient-ils la même boutique ?', 'Comparer les deux points de vue', 'Attribue les témoignages puis compose une réponse concrète.', 'Le diptyque distingue la promesse des perceptions recueillies.'],
    ['Les droits', 'Les archives du nom', 'Un collègue veut donner le feu vert. Quelles pièces manquent au dossier ?', 'Préparer la demande de vérification', 'Rédige le mandat de vérification à partir des pièces manquantes.', 'Les vérifications à mener sont consignées. La disponibilité reste à établir.'],
    ['Le tirage', 'Le pupitre de presse', 'L’imprimeur attend le bon à tirer. Qu’autorises-tu maintenant ?', 'Organiser le tirage', 'Construis le circuit de décision avant de transmettre ta note.', 'Le bon à tirer reste en attente des vérifications. La préparation peut avancer.']
  ];
  const tools = ['Nom propre à chaque thé','Feuille Claire sur la gamme','Nom propre + marque caution','Marque de l’enseigne'];
  const reasons = [
    'Quelle stratégie de marque as-tu choisie ? Justifie-la avec le plan de gamme.',
    'Quelles sont les deux qualités commerciales de Feuille Claire ? Appuie-toi sur le nom.',
    'Que montrerais-tu à un client pour rendre l’expertise du studio visible ?',
    'Avant d’utiliser ce nom, que reste-t-il à vérifier ?',
    'Que dirais-tu à l’imprimeur aujourd’hui, et pourquoi ?'
  ];
  const documentRefs = [['1 et 2','2'],['3','2'],['1 et 2','2 et 3'],['2 et 3','1 et 3'],['1 et 3','1 et 3']];
  function sourceBook(c){
    return '<details class="casebook"><summary>Relire les trois documents de Studio Thé</summary>'+
      c.game.dossier.map(([title,body],i)=>'<h3>Document '+(i+1)+' · '+c.e(title)+'</h3><p>'+c.e(body)+'</p>').join('')+'</details>';
  }
  const stamps = ['Nom propre','Feuille Claire','Nom + caution','Enseigne'];
  const svg = (paths) => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
  const icon = {
    sheet:svg('<path d="M6 3h9l3 3v15H6zM14 3v5h4M9 12h6m-6 4h5"/>'),
    lens:svg('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>'),
    tool:svg('<path d="m4 18 2 2 14-14-2-2zM5 15l4 4"/>'),
    arrow:svg('<path d="M4 12h15m-5-5 5 5-5 5"/>'),
    sprig:svg('<path d="M6 21C8 15 14 8 20 3M8 16C4 9 9 5 20 3c1 11-4 16-12 13Z"/>')
  };
  function ctl(name,label,attrs='',className='tool-btn'){
    return '<button class="'+className+'" type="button" data-atelier="'+name+'" '+attrs+'>'+label+'</button>';
  }
  const heading='#session-heading';
  const fixed=(c,q)=>NCRCore.done(c.state.answers[q.id]);
  const docsSeen=c=>c.m.docs.every((_,i)=>c.evidence.has(c.m.id+'-'+i));
  const val=c=>c.work['sort'+c.m.id]||[];
  const getOrder=c=>Array.isArray(c.work.pressOrder)?c.work.pressOrder:[];
  const getPacks=c=>Array.isArray(c.work.packMarks)?c.work.packMarks:[];
  function entry(original){
    return original.replace('session-entry illustrated','session-entry illustrated studio-entry')
      .replace('<div class="entry-copy">','<div class="entry-copy"><div class="atelier-monogram" aria-hidden="true">'+icon.sprig+'</div>')
      .replace('ADOC · 1re année · S11','ADOC · 1re année · S11 · Construire une marque distinctive')
      .replace('Ouvrir mon dossier','Entrer dans l’atelier').replace('Reprendre mon dossier','Retrouver mon atelier')
      .replace('Prévois un brouillon et une calculatrice. Ta progression reste dans ce navigateur.','Chaque pièce et chaque épreuve se manipulent au clic ou au clavier. Ta progression est enregistrée ici.');
  }
  function navRoom(c){
    return '<details class="chapters"><summary>Parcours · '+(c.index+1)+' / 5</summary>'+c.nav()+'</details>';
  }
  function room(c){
    const {m,index,e,openDocument}=c, info=chapters[index];
    const active=m.docs[openDocument];
    const unread=m.docs.findIndex((_,i)=>!c.evidence.has(m.id+'-'+i));
    const ready=unread===-1;
    const nextLabel=ready?info[3]:'Lire · '+m.docs[unread][0];
    const nextControl=ready?ctl('bench',nextLabel+' '+icon.arrow,'','primary'):
      c.button('document',e(nextLabel)+' '+icon.arrow,'data-index="'+unread+'"','primary');
    const pins=m.docs.map(([title],i)=>{
      const seen=c.evidence.has(m.id+'-'+i);
      return c.button('document','<i>'+ (seen?'✓':i===0?icon.sheet:icon.lens)+'</i><span>'+e(title)+'</span>',
        'data-index="'+i+'" aria-controls="object-sheet" aria-expanded="'+(openDocument===i)+'"','hotspot spot-'+i+(i===unread?' next-object':''));
    }).join('');
    let sheet='';
    if(active){
      const pinned=c.pins.has(m.id+'-'+openDocument);
      sheet='<article class="object-sheet" id="object-sheet" tabindex="-1" aria-label="'+e(active[0])+'"><small>Dossier Studio Thé · doc. '+documentRefs[index][openDocument]+'</small><h2>'+e(active[0])+'</h2><p>'+e(active[1])+'</p><div class="sheet-commands">'+nextControl+c.button('pin-document',pinned?'◆ Épinglée au carnet':'Épingler au carnet','aria-pressed="'+pinned+'"','small-btn')+c.button('document','Refermer','data-index="'+openDocument+'"','small-btn')+'</div></article>';
    }
    return '<section class="atelier-room"><div class="room-photo" aria-hidden="true"></div><div class="room-caption"><small>Studio Thé / Atelier '+String(index+1).padStart(2,'0')+'</small><h1 tabindex="-1" id="session-heading">'+info[1]+'</h1><p>'+info[2]+'</p></div><div class="objects">'+pins+ctl('bench','<i>'+icon.tool+'</i><span>'+info[3]+'</span>','','hotspot spot-tool')+'</div>'+sheet+'</section><div class="room-foot"><span>'+icon.lens+' '+(active?'Lis le message puis suis la flèche.':ready?'À toi de jouer.':unread===0?'Commence par la pièce éclairée.':'Une deuxième pièce t’attend.')+'</span><b>'+m.docs.filter((_,i)=>c.evidence.has(m.id+'-'+i)).length+' / 2 pièces</b>'+(!active?nextControl:'')+'</div>';
  }
  function dieBench(c){
    const q=c.m.questions[0], done=fixed(c,q);
    const packs=done?[q.answer,q.answer,q.answer]:getPacks(c);
    const tool=c.work.stampTool;
    const selected=Number(c.work.selectedPack);
    const readout=Number.isInteger(selected)&&selected>=0&&selected<3?
      'Épreuve '+(selected+1)+' · '+shelfLabel(packs[selected],selected):'Touche une épreuve pour lire son étiquette ici.';
    return '<div class="stamp-layout"><div class="sample-board"><div class="sample-photo" aria-label="Trois emballages de démonstration">'+[0,1,2].map(i=>{
      const mark=packs[i], printed=stamps[mark]?shelfLabel(mark,i):null;
      return ctl('stamp','<span>'+ (printed?icon.sprig:'＋')+'</span><b>'+(printed||'Signer')+'</b><small>Épreuve '+(i+1)+'</small>','data-slot="'+i+'" aria-label="Signer l’emballage '+(i+1)+(printed?' · '+printed:'')+'" '+(done?'disabled':''),'package pack-'+i+(printed?' printed':''));
    }).join('')+'</div><p class="label-reader"><strong>Étiquette en lecture</strong><span>'+c.e(readout)+'</span></p></div><aside class="tool-tray"><small>Tampons de l’atelier</small><h2>Choisis une signature</h2><p>Choisis un tampon. Touche ensuite une boîte pour voir son étiquette. Tu peux changer de tampon aussi souvent que tu veux.</p>'+tools.map((t,i)=>ctl('die',t,'data-item="'+i+'" aria-pressed="'+(tool===String(i))+'" '+(done?'disabled':''),'die')).join('')+'</aside></div>';
  }
  // The shelf contains the three player's prototypes and two display samples.
  // All names below are workshop labels, never customer research.
  const shelfOrder=[2,3,0,4,1];
  const sampleBrands=['Brume','Sillage','Aube'];
  function shelfLabel(mark,i){
    if(mark==='0')return sampleBrands[i];
    if(mark==='2')return sampleBrands[i]+' · caution Atelier';
    return mark==='1'?'Feuille Claire':mark==='3'?'Marque de l’enseigne':'Sans signature';
  }
  function shelf(c){
    const done=fixed(c,c.m.questions[0]);
    const packs=done?Array(3).fill('1'):getPacks(c);
    if(![0,1,2].every(i=>stamps[packs[i]]))return '';
    if(c.work.shelfView!=='open'){
      return '<div class="shelf-launch">'+ctl('shelf','Essayer mes boîtes en rayon '+icon.arrow,'','primary')+'<small>Reconnaître une marque · essais libres</small></div>';
    }
    const marked=Array.isArray(c.work.shelfBag)?c.work.shelfBag:[];
    const checked=c.work.shelfChecked==='yes';
    const wanted=shelfOrder.filter(i=>i<3&&packs[i]==='1');
    const hits=marked.filter(i=>wanted.includes(Number(i))).length;
    const exact=hits===wanted.length&&hits===marked.length;
    let result='';
    if(checked){
      if(!exact)result='Regarde les signatures une par une. Relis la commande et modifie ton panier.';
      else if(!wanted.length)result='Bien observé. Aucune de tes boîtes ne porte cette signature. Tu peux retourner à la table pour essayer un autre tampon.';
      else if(hits===3)result='Commande complète ! Les trois thés se retrouvent sous la même signature.';
      else result='Bien repéré ! Tu as trouvé '+hits+' boîte'+(hits>1?'s':'')+' sur les trois thés de la gamme. Observe les signatures des autres boîtes.';
    }
    return '<section class="shelf-game" aria-labelledby="shelf-title"><small>Défi en rayon · échantillons fictifs</small><h2 id="shelf-title" tabindex="-1">Prépare la commande</h2><p>« Je cherche toutes les boîtes qui portent le nom Feuille Claire. »</p><p>Touche les boîtes à mettre au panier. Deux échantillons se sont glissés parmi tes trois créations. Tu peux aussi le laisser vide.</p><div class="shelf-row">'+shelfOrder.map(i=>{
      const label=i<3?shelfLabel(packs[i],i):['Atelier Nacre','Verveine Atelier'][i-3];
      const inBag=marked.includes(String(i));
      return ctl('bag','<span class="shelf-brand">'+label+'</span><small>'+(inBag?'✓ Au panier':'Ajouter')+'</small>',
        'data-slot="'+i+'" aria-pressed="'+inBag+'" aria-label="'+(inBag?'Retirer':'Ajouter')+' la boîte '+(shelfOrder.indexOf(i)+1)+' · '+label+'"','shelf-pack');
    }).join('')+'</div><div class="shelf-commands">'+ctl('checkbag','Vérifier mon panier ('+marked.length+')','','primary')+ctl('closeShelf','Retour aux emballages','','quiet')+'</div><p class="shelf-result" role="status" tabindex="-1">'+result+'</p></section>';
  }
  const routes={
    qualites:['Arguments de création','À transmettre','À écarter'],
    preuves:['Preuves d’expertise','Mettre en vitrine','Écarter']
  };
  function sorting(c,q){
    const done=fixed(c,q), routesFor=routes[q.id], marks=val(c);
    const selected=c.work['card'+q.id];
    let pos=Number(selected);
    if(selected==null || !q.items[pos])pos=0;
    const slots=done?q.items.map((_, i)=>q.answer.split(',').includes(String(i))?'in':'out'):marks;
    return '<div class="sorting" data-field="'+q.id+'"><div class="file-stack"><small>'+routesFor[0]+'</small><h3 tabindex="-1">Feuillet '+(pos+1)+' sur '+q.items.length+'</h3><blockquote>'+c.e(q.items[pos])+'</blockquote><div class="file-dots">'+q.items.map((_,i)=>ctl('card',String(i+1)+(slots[i]?' ✓':''),'data-item="'+i+'" data-q="'+q.id+'" aria-label="Examiner le feuillet '+(i+1)+'" aria-pressed="'+(i===pos)+'"','folio')).join('')+'</div></div><div class="routing"><p>Où ranges-tu ce feuillet ?</p>'+['in','out'].map((r,i)=>ctl('route',routesFor[i+1]+' <span>'+slots.filter(x=>x===r).length+'</span>','data-route="'+r+'" data-q="'+q.id+'" data-slot="'+pos+'" aria-pressed="'+(slots[pos]===r)+'" '+(done?'disabled':''),'tray')).join('')+'<small>Pour déplacer un feuillet déjà rangé, sélectionne son numéro.</small></div></div>';
  }
  function legalRequest(c,q){
    const done=fixed(c,q);
    const items=[
      'Demander une recherche de disponibilité et de droits antérieurs',
      'Joindre la brièveté du nom comme preuve de disponibilité',
      'Faire examiner le caractère distinctif du nom',
      'Faire vérifier que le nom ne trompe pas le public',
      'Faire contrôler la licéité, notamment le respect de l’ordre public'
    ];
    const selected=c.valueOf(q).split(',').filter(id=>/^\d$/.test(id));
    const count=selected.length+' contrôle'+(selected.length>1?'s joints':' joint')+' au mandat';
    return '<section class="legal-request" data-field="verifications"><div class="legal-cover"><small>Studio Thé · avant impression</small><h2>Mandat de vérification</h2><p>Le dossier contient une maquette et le témoignage d’un collègue. Aucun contrôle du nom n’y figure.</p></div>'+
      '<div class="legal-attachments"><h3>Quelles pièces demandes-tu ?</h3><p>Ajoute à la demande les contrôles à effectuer. Touche une ligne une seconde fois pour la retirer.</p>'+
      items.map((label,i)=>ctl('attach',c.e(label)+'<span aria-hidden="true">'+(selected.includes(String(i))?'✓':'+')+'</span>',
        'data-q="verifications" data-item="'+i+'" aria-pressed="'+selected.includes(String(i))+'" '+(done?'disabled':''),'attachment')).join('')+
      '<p class="attachment-count" role="status">'+count+'</p></div></section>';
  }
  function pick(c,q,label){
    const done=fixed(c,q),value=c.valueOf(q);
    return '<div class="pick" data-field="'+q.id+'"><strong tabindex="-1">'+label+'</strong><div>'+q.options.map(o=>ctl('pick',c.e(o.label),'data-q="'+q.id+'" data-item="'+o.id+'" aria-pressed="'+(value===o.id)+'" '+(done?'disabled':''),'pick-btn')).join('')+'</div></div>';
  }
  function printing(c){
    const q=c.m.questions[0], done=fixed(c,q), seq=done?c.valueOf(q).split(','):getOrder(c);
    return '<div class="press-stage"><div class="letterhead"><small>Studio Thé · Imprimerie</small><h2>Bon à tirer</h2><span class="ink-seal">'+(done?'TIRAGE SUSPENDU':'EN ARBITRAGE')+'</span></div><div class="queue"><p>Que fais-tu en premier ? Choisis les actions dans l’ordre. Tu peux retirer la dernière.</p><ol>'+[0,1,2].map((_,i)=>'<li><span>0'+(i+1)+'</span>'+c.e(q.items[seq[i]]||'En attente d’un ordre')+'</li>').join('')+'</ol><div class="press-keys">'+q.items.map((s,i)=>ctl('enqueue',c.e(s),'data-item="'+i+'" '+(done||seq.includes(String(i))?'disabled':''))).join('')+'</div>'+(!done&&seq.length?ctl('undo','Retirer le dernier ordre','','quiet'):'')+'</div></div>';
  }
  function surface(c){
    const qs=c.m.questions;
    switch(c.index){
      case 0:return dieBench(c)+shelf(c);
      case 1:return sorting(c,qs[0]);
      case 2:return '<div class="diptych">'+pick(c,qs[0],'« Être reconnu comme spécialiste » · Dirigeant')+pick(c,qs[1],'« Des promotions et des prix bas » · Retours clients reformulés')+'</div>'+sorting(c,qs[2]);
      case 3:return legalRequest(c,qs[0])+pick(c,qs[1],'Quel statut de protection indiques-tu dans le mandat ?');
      default:return printing(c);
    }
  }
  function requirement(c){
    const {index,m}=c;
    if(index===0 && !fixed(c,m.questions[0]) && ![0,1,2].every(i=>stamps[getPacks(c)[i]]))return 'Appose une signature sur chacun des trois emballages.';
    const q=m.questions.find(q=>q.type==='evidence');
    if(q?.id==='verifications'&&!fixed(c,q)&&!/^\d/.test(c.drafts[q.id]||''))return 'Joins au mandat les contrôles qu’il reste à réaliser.';
    if(q&&q.id!=='verifications'&&!fixed(c,q)&&!q.items.every((_,i)=>['in','out'].includes(val(c)[i])))return 'Range chaque feuillet dans l’une des deux destinations.';
    if(index===4&&!fixed(c,m.questions[0])&&getOrder(c).length!==3)return 'Place les trois ordres de travail sur le bon à tirer.';
    if(m.questions.some(q=>!fixed(c,q)&&NCRCore.empty(c.drafts[q.id])))return 'Complète chaque décision du poste de travail.';
    return '';
  }
  function bench(c){
    const info=chapters[c.index], done=NCRCore.missionDone(c.m,c.state);
    let cue=info[4];
    if(c.index===0 && !done){
      const count=getPacks(c).filter(mark=>stamps[mark]).length;
      cue=count===3?'Trois boîtes signées. Essaie-les en rayon ou explique ton choix.':
        c.work.stampTool?'Touche une boîte pour poser ton tampon · '+count+' / 3 signées':'Choisis d’abord un tampon dans l’atelier.';
    }
    return '<div class="bench-head">'+ctl('room','← Revenir à la table','','quiet')+'<small>'+info[0]+' / Studio Thé</small></div><h1 tabindex="-1" id="session-heading" class="bench-title">'+info[3]+'</h1><div id="working-scene">'+surface(c)+'</div><div class="bench-bottom"><span>'+ (done?info[5]:cue)+'</span>'+ctl('seal',done?'Consulter la décision '+icon.arrow:'Expliquer mon choix '+icon.arrow,'','primary')+'</div>';
  }
  function consequence(c,q){
    if(c.state.answers[q.id].status!=='invalid')return '';
    const value=c.state.answers[q.id].value.split(',');
    const response={
      marque:'Regarde les trois boîtes comme un client devant le rayon. Pourrait-il reconnaître la même signature sur toute la gamme ?',
      qualites:'Le studio peut défendre un effet possible du nom. Quelle pièce permettrait de promettre sa disponibilité ou une image de spécialiste ?',
      dirigeant:'Le brief exprime une intention du dirigeant. Qui aurait dû parler pour que ce soit une perception du public ?',
      clients:'Relis l’origine du témoignage. La boutique a-t-elle choisi cette association aux promotions ?',
      preuves:'Imagine un client devant la vitrine. Quel élément lui permet de constater une expertise par lui-même ?',
      verifications:'Avant de toucher au tirage, distingue une qualité du nom et une vérification à effectuer.',
      depot:'Aucune procédure de protection engagée ne figure au dossier. Quelle mention respecte cet état ?',
      appui:value[0]==='0'?'Ton premier ordre enverrait les emballages en impression avant le contrôle du nom. Le tirage est suspendu.':'Repère ce qui peut avancer dès maintenant et ce qui engagerait une dépense irréversible.'
    };
    return '<p class="studio-reply">'+c.e(response[q.id]||'Relis le dossier avant de modifier ton épreuve.')+'</p>';
  }
  function migrateDraft(c){
    const {work,drafts,m}=c;
    if(c.index===0 && !Array.isArray(work.packMarks) && /^[0-3]$/.test(drafts.marque||'')){
      work.packMarks=Array(3).fill(drafts.marque);
    }
    const q=m.questions.find(x=>x.type==='evidence');
    if(q && !Array.isArray(work['sort'+m.id]) && /^\d(,\d)*$/.test(drafts[q.id]||'')){
      const items=drafts[q.id].split(',');
      work['sort'+m.id]=q.items.map((_,i)=>items.includes(String(i))?'in':'out');
    }
    if(c.index===4 && !Array.isArray(work.pressOrder) && /^[012](,[012]){2}$/.test(drafts.appui||'')){
      work.pressOrder=drafts.appui.split(',');
    }
  }
  function report(c,html){
    const records=c.game.missions.filter(m=>c.notes[m.id]).map(m=>'<li><b>'+c.e(m.skill)+'</b><p>'+c.e(c.notes[m.id])+'</p></li>').join('');
    const notes=records?'<details class="casebook"><summary>Relire mes décisions d’atelier</summary><ol>'+records+'</ol></details>':'';
    return '<section class="studio-dispatch">'+html.replace('<h2>Un rapport en trois parties</h2>','<h2>À la direction de Studio Thé</h2>'+notes+sourceBook(c))+'</section>';
  }
  function seal(c){
    const {m,e,index}=c,done=NCRCore.missionDone(m,c.state);
    const decisions=m.questions.map(q=>{
      const v=c.valueOf(q);
      const text=q.options?q.options.find(o=>o.id===v)?.label:q.items&&v.split(',').filter(x=>q.items[x]).map(x=>q.items[x]).join(q.type==='order'?' → ':' · ');
      return '<div class="decision" data-field="'+q.id+'"><h3 tabindex="-1">'+e(q.label)+'</h3><p>'+e(text||(v==='mixte'?'Signatures différentes selon les boîtes':'Aucun élément retenu'))+'</p>'+c.marker(q)+consequence(c,q)+(c.state.answers[q.id].status==='invalid'?ctl('bench','Modifier mon choix','','small-btn'):'')+'</div>';
    }).join('');
    return '<div class="bench-head">'+ctl('bench','← Retrouver mon épreuve','','quiet')+'<small>Revue d’atelier</small></div><form id="mission-form" class="proof-review"><div id="working-scene"><small>Studio Thé · Épreuve '+(index+1)+'</small><h1 tabindex="-1" id="session-heading">'+(done?'Épreuve validée':'Signer ma décision')+'</h1><p>'+ (done?chapters[index][5]:e(reasons[index]))+'</p></div>'+decisions+'<label for="mission-note">Explique ton choix en une phrase</label><textarea rows="3" maxlength="650" id="mission-note" '+(done?'readonly':'')+'>'+e(c.notes[m.id]||'')+'</textarea><div class="session-actions">'+(done?c.button(index===4?'report':'next',index===4?'Rédiger ma note de lancement':'Rejoindre le poste suivant'):'<button class="btn" type="submit">Signer cette épreuve</button>')+'</div><p id="mission-message" role="status">'+e(c.message)+'</p></form>';
  }
  function render(c){
    migrateDraft(c);
    const mode=c.work.atelierPanel;
    return '<div class="atelier-shell" data-poste="'+c.index+'"><div class="atelier-bar"><span class="studio-sign">'+icon.sprig+' Studio Thé</span><span class="edition-name">L’identité secrète</span>'+navRoom(c)+'</div>'+(mode==='bench'?bench(c):mode==='seal'?seal(c):room(c))+'<div id="atelier-status" role="status" tabindex="-1">'+c.e(c.work.atelierNotice||'')+'</div></div>';
  }
  function act(c,data){
    const {work,drafts,m}=c, action=data.atelier;
    let q=m.questions.find(x=>x.id===data.q);
    work.atelierNotice='';
    if(['bench','seal','room'].includes(action)){
      if(action==='bench'&&!docsSeen(c)){
        work.atelierNotice='Consulte les deux pièces de la table avant d’ouvrir ce poste.';
        return '[data-action="document"][data-index="'+m.docs.findIndex((_,i)=>!c.evidence.has(m.id+'-'+i))+'"]';
      }
      const missing=action==='seal'?requirement(c):'';
      if(missing){work.atelierNotice=missing;return '#atelier-status';}
      work.atelierPanel=action;return heading;
    }
    if(q&&fixed(c,q))return;
    if(action==='shelf'){
      work.shelfView='open';return '#shelf-title';
    }
    if(action==='closeShelf'){
      work.shelfView='closed';return '[data-atelier="shelf"]';
    }
    if(action==='bag'){
      const bag=new Set(Array.isArray(work.shelfBag)?work.shelfBag:[]);
      if(bag.has(data.slot))bag.delete(data.slot);else bag.add(data.slot);
      work.shelfBag=[...bag];work.shelfChecked='';return '[data-atelier="bag"][data-slot="'+data.slot+'"]';
    }
    if(action==='checkbag'){work.shelfChecked='yes';return '.shelf-result';}
    if(action==='die'){work.stampTool=data.item;return '[data-atelier="die"][data-item="'+data.item+'"]';}
    if(action==='stamp'){
      work.selectedPack=data.slot;
      if(!stamps[work.stampTool]){work.atelierNotice='Choisis d’abord une matrice d’impression.';return '[data-atelier="die"]';}
      const marks=getPacks(c).slice();
      if(marks[Number(data.slot)]!==work.stampTool){work.shelfBag=[];work.shelfChecked='';}
      marks[Number(data.slot)]=work.stampTool;work.packMarks=marks;
      if([0,1,2].every(i=>stamps[marks[i]]))drafts.marque=marks.every(n=>n===marks[0])?marks[0]:'mixte';
      work.atelierNotice='Épreuve '+(Number(data.slot)+1)+' signée · '+stamps[work.stampTool];
      return '[data-atelier="stamp"][data-slot="'+data.slot+'"]';
    }
    if(action==='pick'){drafts[q.id]=data.item;return '[data-q="'+q.id+'"][data-item="'+data.item+'"]';}
    if(action==='attach'&&q?.id==='verifications'){
      const chosen=new Set((drafts[q.id]||'').split(',').filter(v=>/^\d$/.test(v)));
      if(chosen.has(data.item))chosen.delete(data.item);else chosen.add(data.item);
      drafts[q.id]=[...chosen].sort().join(',');
      return '[data-atelier="attach"][data-item="'+data.item+'"]';
    }
    if(action==='card'){work['card'+q.id]=data.item;return '[data-atelier="card"][data-item="'+data.item+'"]';}
    if(action==='route'){
      const i=Number(data.slot), marks=val(c).slice();marks[i]=data.route;work['sort'+m.id]=marks;
      const selected=q.items.map((_,j)=>marks[j]==='in'?j:null).filter(j=>j!==null);
      drafts[q.id]=selected.join(',')||'aucun';
      const next=q.items.findIndex((_,j)=>!marks[j]);
      if(next>=0)work['card'+q.id]=String(next);
      work.atelierNotice=next<0?'Tous les feuillets sont rangés. Tu peux les relire.':'Feuillet rangé. Le feuillet '+(next+1)+' est sur la table.';
      return '.file-stack h3';
    }
    if(action==='enqueue'||action==='undo'){
      let seq=getOrder(c).slice();
      if(action==='undo')seq.pop();else if(!seq.includes(data.item))seq.push(data.item);
      work.pressOrder=seq;drafts.appui=seq.join(',');
      return seq.length===3?'[data-atelier="seal"]':'[data-atelier="enqueue"]:not([disabled])';
    }
  }
  function reviewTarget(c,q){return '[data-field="'+q.id+'"] h3';}
  window.NCRStudio={core,entry,render,report,requirement,act,reviewTarget};
})();
