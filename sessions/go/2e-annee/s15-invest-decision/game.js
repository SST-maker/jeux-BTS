/* Équipement Local · GO 2e année · étude qualitative d'investissement, séance S15 */
(function (root) {
  'use strict';
  const {choice, mission, define} = root.NCRWorkbench;

  const projects = {
    A:{name:'La machine de l’atelier', subject:'Machine de remplacement', fact:'La machine actuelle est usée et perturbe l’activité. Le projet prévoit son remplacement.'},
    B:{name:'La deuxième ligne', subject:'Seconde ligne de production', fact:'Équipement Local envisage une deuxième ligne pour augmenter les volumes qu’il sera possible de traiter.'},
    C:{name:'Le logiciel de préparation', subject:'Acquisition d’un logiciel durable', fact:'Le logiciel doit réduire le temps de préparation. L’ampleur du gain reste à mesurer.'},
    D:{name:'Les titres à conserver', subject:'Acquisition de titres', fact:'L’entreprise envisage une acquisition de titres et prévoit de les conserver sur plusieurs exercices.'}
  };
  const condition = 'Chaque projet A à D dépasse 2 000 €. L’usage est prévu sur au moins trois ans. Ces repères appartiennent au dossier Équipement Local.';
  function document(reference, kind, title, text, lines, pending) {
    return {reference, kind, title, text, lines, pending};
  }
  const operations = [
    document('RAYON', 'Fiche d’affectation', 'Ordinateur en rayon',
      'Un ordinateur est placé en rayon pour être vendu à un client. Examine sa destination au moment où le magasin le détient.',
      [['Article','Ordinateur'],['Destination','Vente à un client'],['Emplacement','Rayon']]),
    document('ÉNERGIE', 'Pièce de dépense', 'Électricité du magasin',
      'Le magasin doit régler l’électricité consommée pour son activité courante. Il ne revend pas cette électricité.',
      [['Dépense','Électricité'],['Utilisation','Consommation de la période'],['Service concerné','Magasin']]),
    document('BUREAU', 'Fiche d’affectation', 'Ordinateur du bureau',
      'Le magasin utilise un autre exemplaire du même ordinateur pour traiter ses commandes pendant plusieurs années.',
      [['Article','Même modèle d’ordinateur'],['Utilisateur','Personnel du bureau'],['Destination','Traitement des commandes pendant plusieurs années']])
  ];
  const projectDocs = [
    document('A', 'Fiche technique', projects.A.name, projects.A.fact,
      [['Objet','Une machine physique destinée à l’atelier'],['Situation','Usure de la machine en place'],['Effet observé','L’usure perturbe l’activité']]),
    document('B', 'Fiche équipement', projects.B.name, projects.B.fact,
      [['Objet','Une deuxième ligne physique en complément de la première'],['Finalité annoncée','Traiter davantage de volume'],['Demande commerciale','À vérifier']]),
    document('C', 'Fiche produit', projects.C.name, projects.C.fact,
      [['Objet','Un logiciel acquis pour une utilisation durable'],['Opération concernée','Préparation des commandes'],['Effet attendu','Moins de temps par préparation']]),
    document('D', 'Note de placement', projects.D.name, projects.D.fact,
      [['Objet','Des titres destinés à être conservés'],['Horizon','Détention durable'],['Prix précis','À obtenir']])
  ];
  const objectiveDocs = [
    document('A', 'Note de l’atelier', 'Maintenir l’atelier en état', projects.A.fact,
      [['Équipement actuel','Machine usée'],['Effet constaté','L’usure perturbe l’atelier'],['Demande','Substituer une machine à celle qui est usée']]),
    document('B', 'Demande de production', 'Traiter les volumes à venir', projects.B.fact,
      [['Configuration demandée','Une ligne supplémentaire'],['Effet technique visé','Augmenter le volume traitable'],['Ventes supplémentaires','Aucune prévision établie dans le relevé']]),
    document('C', 'Note de préparation', 'Revoir la préparation des commandes', projects.C.fact,
      [['Projet','Logiciel acquis pour l’activité'],['Travail concerné','Préparer les commandes'],['Effet recherché','Consacrer moins de temps à une préparation']]),
    document('D', 'Bordereau d’acquisition', 'Pièce jointe du projet D',
      'Le bordereau recense l’élément que l’entreprise envisage d’acquérir et indique sa destination. Examine les lignes avant de te prononcer sur l’atelier.',
      [['Élément inscrit','Titres'],['Affectation prévue','Conservation sur plusieurs années'],['Machines ou lignes inscrites sur ce bordereau','Aucune']])
  ];
  const usageOptions = ['Stock de marchandises','Charge courante','Immobilisation'];
  const natureOptions = ['Matériel','Immatériel','Financier'];
  const goalOptions = ['Remplacement','Capacité','Productivité','Aucun effet direct établi sur la capacité de fabrication'];

  // The supporting fact is a separate native question so hints, retries and the
  // final review distinguish identifying a category from justifying it.
  function caseQuestion(id, piece, label, options, answer, hints, explanation, proofs, proofIndex, proofFeedback, project) {
    const q = choice(id, label, options, answer, hints, explanation);
    Object.assign(q, {piece, proofs, proofIndex, proofFeedback});
    const proofId = 'preuve' + id[0].toUpperCase() + id.slice(1);
    const proof = choice(proofId, 'Quel fait de la pièce justifie ton classement ?', proofs, proofIndex,
      ['Relis la pièce et compare les trois extraits.', hints[1]], proofFeedback);
    Object.assign(proof,{piece, proofFor:id});
    if (project) { q.project = project; proof.project = project; }
    return [q,proof];
  }
  const usages = [
    ...caseQuestion('usageRevente',0,'Où ranger l’ordinateur mis en rayon ?',usageOptions,0,
      ['Repère le prochain utilisateur prévu.','Le magasin va-t-il utiliser cet exemplaire ou le céder à son client ?'],
      'Cet ordinateur est détenu pour être vendu. Il figure donc parmi les marchandises en stock jusqu’à la vente.',
      ['C’est un ordinateur.','Il est destiné à la vente à un client.','Il se trouve dans un magasin.'],1,
      'La destination commerciale de cet exemplaire justifie le classement en stock. Un autre ordinateur identique peut servir à un autre usage.'),
    ...caseQuestion('usageElectricite',1,'Où ranger l’électricité consommée ?',usageOptions,1,
      ['Cherche ce que le magasin conserve après la période.','L’énergie consommée aujourd’hui rendra-t-elle encore un service au cours des prochains exercices ?'],
      'L’électricité déjà consommée correspond au fonctionnement courant du magasin. Elle constitue une charge de la période.',
      ['Il s’agit d’une pièce de dépense.','La dépense concerne le magasin.','L’électricité est consommée pendant la période.'],2,
      'La consommation de la période explique la charge. Un montant éventuellement élevé ne transforme pas une consommation en équipement durable.'),
    ...caseQuestion('usageBureau',2,'Où ranger l’ordinateur du bureau ?',usageOptions,2,
      ['Compare sa destination avec celle du modèle en rayon.','Qui s’en servira et pendant combien de temps ?'],
      'L’entreprise utilise cet ordinateur pendant plusieurs années pour gérer ses commandes. Cet exemplaire sert durablement son activité et constitue une immobilisation.',
      ['Le personnel s’en servira plusieurs années pour traiter les commandes.','Il s’agit du même modèle que celui en rayon.','C’est un ordinateur.'],0,
      'L’utilisation durable par l’entreprise est déterminante. La forme ou le modèle de l’objet ne suffisent pas à décider de son classement.')
  ];
  const natureHints = ['Identifie ce que l’entreprise obtiendra en échange de la dépense.','Cherche l’actif acquis dans la pièce. Le prix, la durée et le mode de paiement ne précisent pas à eux seuls sa nature.'];
  const goalsHints = ['Recherche le changement attendu dans l’activité.','La pièce propose-t-elle de maintenir l’outil, d’accroître son volume ou de mobiliser moins de ressources pour le même travail ?'];
  const natureCases = [
    ['A',0,'La machine physique sera utilisée durablement dans l’atelier. Son renouvellement est un investissement matériel, quel que soit son financement.',
      ['La machine en place est usée.','L’acquisition porte sur une machine physique.','L’usure perturbe l’activité.'],1,'La pièce désigne une machine physique. Son usure explique pourquoi la renouveler, mais ne définit pas la nature du bien acheté.'],
    ['B',0,'L’entreprise acquiert une ligne de production physique. Le volume qu’elle souhaite traiter explique la finalité du projet.',
      ['La demande commerciale reste à vérifier.','Le comité veut traiter plus de volumes.','Une deuxième ligne physique complétera la première.'],2,'Le mot « ligne » désigne ici un équipement physique de production. Le volume supplémentaire relève de l’objectif.'],
    ['C',1,'L’objet acheté est un logiciel utilisé durablement dans l’activité. Il s’agit d’un investissement immatériel. Le dossier parle d’une acquisition durable, pas d’un simple service ponctuel.',
      ['L’entreprise acquiert un logiciel pour l’utiliser durablement.','Il doit faire gagner du temps.','L’ampleur du gain reste à mesurer.'],0,'Le droit d’utiliser durablement le logiciel constitue l’actif acquis. Les minutes potentiellement économisées décrivent un avantage attendu.'],
    ['D',2,'Des titres conservés durablement constituent une immobilisation financière. Le terme financier décrit ici la nature de l’actif.',
      ['Le comité instruit un dossier.','L’opération est l’acquisition de titres destinés à être conservés.','L’usage s’inscrit dans la durée.'],1,'La pièce identifie des titres détenus durablement. La seule durée ne permettrait pas de choisir entre une machine, un logiciel ou des titres.']
  ];
  const goalCases = [
    ['A',0,'La machine usée doit céder la place à une autre pour maintenir l’activité. Le motif documenté est le remplacement. Aucun gain de vitesse chiffré ne figure au dossier.',
      ['La machine sera utilisée dans l’atelier.','Une dépense durable est envisagée.','La nouvelle machine doit se substituer à celle qui est usée.'],2,'Le lien entre l’usure observée et la substitution demandée établit l’objectif de remplacement.'],
    ['B',1,'La deuxième ligne doit accroître le volume traitable. C’est un projet de capacité. Des ventes supplémentaires supposent aussi une demande et des moyens disponibles en aval.',
      ['La seconde ligne doit permettre de traiter davantage de volume.','L’entreprise examine une dépense durable.','L’opération porte sur un bien physique.'],0,'Le volume traitable est le changement technique visé. Un volume réellement vendu reste à établir.'],
    ['C',2,'Réduire le temps nécessaire à une préparation améliore la relation entre le travail fourni et les ressources consommées. Le but est la productivité. Son ampleur et sa traduction économique restent à démontrer.',
      ['Le logiciel est acquis durablement.','Le projet vise moins de temps pour préparer une commande.','Le produit est un logiciel.'],1,'Le temps mobilisé par préparation relie le projet à la productivité. Le dossier ne fournit aucune durée mesurée.'],
    ['D',3,'Le projet porte sur la détention de titres. Aucun équipement ni volume de fabrication supplémentaire n’est documenté. Les données ne permettent pas de lui attribuer une hausse directe de capacité.',
      ['Le comité examine le projet D.','La dépense doit s’inscrire dans la durée.','L’opération ne fournit directement aucun outil de fabrication.'],2,'Le placement ne crée directement ni machine ni ligne. Aucune hausse de production ne peut être attribuée à l’opération décrite.']
  ];
  const natures = natureCases.flatMap(([key,answer,explanation,proofs,i,feedback],piece)=>
    caseQuestion('nature'+key,piece,'Quelle est la nature du projet '+key+' ?',natureOptions,answer,natureHints,explanation,proofs,i,feedback,key));
  const objectives = goalCases.flatMap(([key,answer,explanation,proofs,i,feedback],piece)=>
    caseQuestion('objectif'+key,piece,key==='D'?'Que peut-on affirmer sur la fabrication pour D ?':'Quel est l’objectif principal du projet '+key+' ?',goalOptions,answer,goalsHints,explanation,proofs,i,feedback,key));

  function workstage(id,title,minutes,brief,documents,questions,extra) {
    const docs = documents.map(d => [d.title,d.text]);
    return mission(id,title,minutes,'invest',brief,docs,questions,{documentsMeta:documents,...extra});
  }
  const requestBank = {
    B:[
      {id:'demande',label:'Demande à servir',source:'Service commercial'},
      {id:'aval',label:'Capacité des autres postes',source:'Responsable de l’atelier'},
      {id:'installation',label:'Coût installé et entretien',source:'Fournisseur de la ligne'},
      {id:'personnel',label:'Disponibilité du personnel',source:'Responsable de l’atelier'},
      {id:'tresorerie',label:'Échéances et trésorerie',source:'Gestion financière'}
    ],
    C:[
      {id:'reference',label:'Temps et volumes actuels',source:'Équipe de préparation'},
      {id:'essai',label:'Gain en situation de travail',source:'Équipe de préparation'},
      {id:'compatibilite',label:'Compatibilité et qualité',source:'Référent des outils de gestion'},
      {id:'deploiement',label:'Coût de mise en service et de suivi',source:'Fournisseur du logiciel'},
      {id:'tresorerie',label:'Échéances et trésorerie',source:'Gestion financière'}
    ]
  };
  // The face of a quotation only contains information supplied in the classroom case.
  // A missing detail and the explanation for it appear separately, after the student's inspection.
  function quoteRow(id,label,value,issue,explanation) {
    return {id,label,value,issue,explanation};
  }
  function quotation(project,title,subject,rows) {
    const paper=document('DEVIS '+project,'Consultation fournisseur',title,subject,
      rows.map(r=>[r.label,r.value]),'Aucune offre chiffrée du fournisseur n’a été remise.');
    return {...paper,project,rows};
  }
  const studyDocs = [
    quotation('B','Devis à compléter · ligne B','Équipement pour l’atelier',[
      quoteRow('objet','Type d’équipement demandé','Une deuxième ligne de production',null,
        'La pièce désigne déjà le matériel demandé : une ligne supplémentaire.'),
      quoteRow('montant','Prix avec installation','Dépense envisagée supérieure à 2 000 €','Prix de la ligne installée',
        'Le dossier donne une borne. Demande le prix de la ligne et le montant de son installation pour connaître la dépense de mise en service.'),
      quoteRow('entretien','Maintenance','—','Conditions et coût de la maintenance',
        'Aucune prestation d’entretien ni aucun coût de maintenance ne figure dans le cadre. Leur montant pèsera sur les dépenses pendant l’utilisation.'),
      quoteRow('duree','Durée minimale d’utilisation prévue','Au moins trois ans',null,
        'L’horizon minimal prévu pour cette étude est déjà indiqué. Il ne s’agit pas d’une garantie de durée de vie.'),
      quoteRow('performance','Capacité en situation de travail','Augmenter le volume traité','Capacité réellement utilisable',
        'Augmenter les volumes est le but. Il reste à vérifier le débit réalisable avec les postes en aval et la demande que l’entreprise pourrait servir.'),
      quoteRow('paiement','Conditions de paiement','Échéancier à renseigner','Dates et montants des paiements',
        'Sans échéancier, la gestion financière ne peut pas situer les sorties de trésorerie. Demande les dates et les montants à payer.')
    ]),
    quotation('C','Devis à compléter · logiciel C','Logiciel pour la préparation',[
      quoteRow('objet','Type d’acquisition demandée','Un logiciel durable de préparation',null,
        'La pièce désigne déjà l’acquisition demandée : un logiciel utilisé durablement pour préparer les commandes.'),
      quoteRow('duree','Durée minimale d’utilisation prévue','Au moins trois ans',null,
        'Le cadre donne déjà l’horizon minimal d’utilisation prévu dans l’étude.'),
      quoteRow('montant','Acquisition et déploiement','Dépense envisagée supérieure à 2 000 €','Coût d’acquisition et de déploiement',
        'Le repère de 2 000 € ne donne ni le prix exact du logiciel ni le coût de son déploiement. Demande un chiffrage détaillé.'),
      quoteRow('formation','Formation et accompagnement','—','Prestations et coût de la formation',
        'Le cadre ne précise ni la formation incluse ni son coût. Ces informations aideront à évaluer la mise en service.'),
      quoteRow('performance','Temps de préparation par dossier','Réduire le temps de préparation','Gain de temps mesuré en situation',
        'La réduction du temps est l’objectif. Mesure le temps actuel et compare-le à celui d’un essai sur des préparations comparables.'),
      quoteRow('paiement','Conditions de paiement','Échéancier à renseigner','Dates et montants des paiements',
        'La pièce ne situe pas les règlements dans le temps. Un échéancier permettrait d’examiner leur effet sur la trésorerie.')
    ]),
    document('EXPLOITATION','Note de la direction','Faire préciser le besoin',
      'Le comité doit décider quelle étude poursuivre. Présente les faits dont tu disposes et les questions auxquelles l’entreprise doit encore répondre.',
      [['Mandat','Instruire la deuxième ligne ou le logiciel'],['Destinataire','Comité de décision'],['Retour attendu','Deux demandes précises. Indique pour chacune comment tu obtiendrais la réponse et ce qu’elle changerait dans ta décision.']])
  ];
  const committeeDocs = [
    document('DIRECTION', 'Note de séance', 'La proposition de la direction',
      '« C fait gagner du temps, donc C est forcément le meilleur choix. » La direction te demande d’examiner cette affirmation avant toute autorisation.',
      [['Projet évoqué','C · logiciel de préparation'],['Effet annoncé','Réduire le temps de préparation'],['Mesure du gain','Non fournie']]),
    document('MANDAT', 'Ordre du jour', 'Portée de la décision',
      'L’atelier signale l’usure de sa machine, une deuxième ligne viserait plus de volume, un logiciel viserait des préparations plus rapides et des titres seraient conservés. Le comité attend un avis proportionné aux preuves réunies.',
      [['Besoins','Maintenir l’outil, augmenter le volume, améliorer l’efficacité ou détenir des titres'],['Priorité commune à tous les projets','Non établie'],['Étape attendue','Distinguer ce qui est acquis de ce qui doit être instruit']])
  ];
  const missions = [
    workstage('usage','Trier les pièces du magasin',4,
      'Le magasin reçoit trois pièces. Ouvre chacune, repère ce que devient la dépense et classe-la avant de la transmettre.',operations,usages,
      {skill:'Distinguer consommation, revente et usage durable',action:'Retrouve la destination de la ressource et le temps pendant lequel elle sert.',notePrompt:'Quel indice t’aidera à départager deux objets identiques ?'}),
    workstage('nature','Qualifier les quatre investissements',7,
      'Ouvre les dossiers A à D. Pour chacun, relève ce que l’entreprise prévoit d’acquérir puis rattache l’opération à la bonne nature. '+condition,projectDocs,natures,
      {skill:'Qualifier la nature d’un investissement',action:'Nomme l’actif acquis avant de choisir entre matériel, immatériel ou financier.',notePrompt:'Quel fait du dossier indique ce qui est acquis ?'}),
    workstage('objectif','Relier chaque projet au besoin',6,
      'Relis les demandes de l’atelier. Indique l’effet recherché pour A, B et C. Pour D, précise ce que la pièce permet de dire sur la fabrication.',objectiveDocs,objectives,
      {skill:'Relier un objectif à un besoin documenté',action:'Recherche le changement visé et distingue volume possible, efficacité et maintien de l’outil.',notePrompt:'Quelle différence observes-tu entre la ligne B et le logiciel C ?'}),
    workstage('instruction','Instruire le dossier de ton choix',8,
      'Examine les pièces. Sur le devis du projet que tu choisis, relève deux rubriques à éclaircir avant de formuler tes demandes.',studyDocs,[
        choice('infoCout','Quelle demande permet de préparer un coût complet ?',
          ['Obtenir le prix d’achat et prendre ce montant comme coût total.','Demander le prix, la mise en service et les dépenses d’utilisation sur la durée prévue.','Utiliser le montant de 2 000 € comme prix de chaque projet.'],1,
          ['Lis les rubriques encore vides du devis.','Quelles dépenses peuvent continuer après la livraison ou la mise en service ?'],
          'Le seuil du cas ne donne pas un prix. Pour B, documente achat, installation, entretien et énergie ; pour C, acquisition, intégration, formation et frais récurrents utiles. Compare les dépenses sur une durée cohérente.'),
        choice('infoFinancement','Quel contrôle doit faire la gestion financière avant un engagement ?',
          ['Établir les ressources disponibles et les sorties de trésorerie aux dates prévues.','Conclure que le projet rapporte dès qu’un crédit est possible.','Classer le bien parmi les investissements financiers si le prix est emprunté.'],0,
          ['Repère quand l’argent sortirait et quelles ressources seraient disponibles.','Obtenir des fonds et tirer des avantages du projet répondent à deux questions différentes.'],
          'Des échéances compatibles avec la trésorerie aident à financer le projet. Elles ne démontrent aucun gain économique et ne changent pas la nature de l’actif acquis.')
      ],{requestBank,skill:'Formuler deux demandes exploitables',action:'Précise à qui demander une mesure ou un devis et ce que sa réponse permettrait de vérifier.',notePrompt:'Quel risque ta demande permet-elle d’évaluer ?'}),
    workstage('comite','Examiner l’affirmation de la direction',4,
      'Le comité te remet sa conclusion provisoire sur C. Relis les faits et précise jusqu’où la direction peut aller avec les pièces disponibles.',committeeDocs,[
        choice('comitePreuve','Qu’établit le dossier sur le temps de préparation ?',
          ['Le temps gagné couvre déjà le prix du logiciel.','Le logiciel libère assez de temps pour traiter toutes les commandes à venir.','Un gain de temps est visé ; sa mesure et sa valeur économique restent à établir.'],2,
          ['Distingue l’objectif annoncé d’une mesure réalisée.','As-tu un temps de référence, une mesure comparable et le volume concerné ?'],
          'Pour C, mesure d’abord le temps actuel et le volume concerné, puis teste le logiciel sur des préparations comparables. La qualité, les coûts et l’utilisation réelle peuvent changer l’avantage obtenu.'),
        choice('comiteMandat','Quelle décision le comité peut-il défendre aujourd’hui ?',
          ['Autoriser C, puisque sa rentabilité est acquise.','Conditionner la suite au besoin prioritaire et aux preuves à réunir, sans prononcer de rentabilité.','Déclarer tous les projets non rentables tant que le coût exact manque.'],1,
          ['Les quatre dossiers répondent-ils tous au même besoin ?','Un manque de preuve permet-il de conclure avec certitude dans un sens ou dans l’autre ?'],
          'Le comité peut demander une étude ou un essai ciblé, ou différer son engagement. Les besoins sont différents et les flux, coûts et avantages utiles restent à documenter. L’absence de preuve ne démontre pas non plus une perte.')
      ],{skill:'Proportionner la décision aux preuves',action:'Distingue le fait constaté, l’avantage attendu et la condition à lever avant d’engager l’achat.',notePrompt:'Pourquoi l’annonce de la direction ne suffit-elle pas pour choisir C ?'})
  ];
  root.NCRSession = define({
    id:'go-2-s15',subject:'GO',year:2,code:'S15',theme:'invest',title:'Invest Decision',company:'Équipement Local',
    role:'Manageur chargé des investissements',durationLabel:'30 à 40 min indicatives',
    intro:'La direction prépare son comité d’investissement. Tu tiens le dossier de décision : examiner les pièces, questionner les gains annoncés et préciser ce que l’entreprise peut décider aujourd’hui.',
    projects,missions,
    report:{title:'Transmettre l’avis du manageur',minutes:6,minLength:100,
      prompts:[
        'En quatre phrases, formule ton avis. Ouvre par le projet que tu proposes d’étudier ou de différer et le besoin qui justifierait cette priorité.',
        'Appuie-toi sur un fait du dossier et précise deux informations utiles à obtenir, avec la manière de les recueillir.',
        'Réponds à l’affirmation sur C. Termine par la limite de ta recommandation et l’étape à engager avant d’autoriser la dépense.'
      ],
      checklist:['J’ai relié mon avis à un besoin et à un fait du dossier.','J’ai indiqué deux informations précises à obtenir et leur utilité.','Je transmets le dossier avec la mention « Rentabilité non établie · décision d’engagement en attente ».']}
  });
})(window);
