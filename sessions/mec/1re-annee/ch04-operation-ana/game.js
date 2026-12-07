/* Application 1, Lumen. Les observations de suivi sont une mise en situation pédagogique. */
(function () {
  'use strict';
  const {choice, evidence, mission, define} = window.NCRWorkbench;
  const actors = ['Ana', 'Le tuteur', 'Le manageur', 'Les RH'];
  const responsibilities = [
    ['couverture','Prévoir qui tient le comptoir pendant une démonstration',2,'Qui peut répartir le travail dans l’équipe ?', 'Le manageur organise le service et réserve du temps. Sans couverture, le tuteur doit interrompre son explication dès qu’un client attend.'],
    ['demo','Montrer un retrait puis observer Ana en train de le refaire',1,'Qui est chargé de l’apprentissage quotidien ?', 'Le tuteur décompose le geste, fait pratiquer Ana, observe puis formule un retour précis.'],
    ['cadre','Sécuriser le dossier administratif et contractuel',3,'Qui suit le cadre administratif du recrutement ?', 'Les RH sécurisent le cadre administratif et contractuel. Le manageur organise pour sa part les accès opérationnels et le parcours.'],
    ['signaler','Essayer la saisie et signaler le point sur lequel on hésite',0,'Qui apprend à utiliser le nouveau logiciel ?', 'Ana pratique avec son accès individuel et signale ses difficultés. Son expérience en vente peut l’aider dans la relation client.']
  ];
  window.NCRSession = define({
    id:'mec-1-ch04', subject:'MEC', year:1, code:'Chapitre 4', theme:'ana',
    company:'Lumen', title:'Opération Ana', role:'Manageur de l’unité', durationLabel:'35 min indicatives',
    intro:'Mardi, Ana rejoint le comptoir retrait de Lumen. Elle connaît la vente et découvre le retrait ainsi que le logiciel. Tu disposes de deux semaines pour l’accompagner et décider des tâches qu’elle pourra assurer.',
    missions:[
      mission('equipe','Répartir les responsabilités',4,'ana','Distribue les quatre actions à la personne qui en porte la responsabilité principale.',[
        ['Profil d’Ana','Ana est expérimentée en vente. Elle débute en retrait et le logiciel est nouveau pour elle. Elle commence mardi.'],
        ['Mandat du manageur','Lumen doit accueillir Ana tout en assurant le service aux clients. Tu organises les moyens, le tuteur accompagne les gestes professionnels, les RH sécurisent le cadre administratif et Ana participe à son apprentissage.']
      ],responsibilities.map(([id,label,idx,hint,why])=>choice(id,label,actors,idx,[hint,'Relis la répartition des missions dans le mandat du manageur.'],why)),
      {skill:'Rôle des acteurs',action:'Explique ce que tu dois préparer pour que le tuteur puisse se consacrer à Ana.'}),
      mission('planning','Composer les deux semaines',12,'ana','Place les étapes sur le planning. Vérifie ensuite qui tient le comptoir et ce qu’Ana peut faire pendant les absences du tuteur.',[
        ['Disponibilités du tuteur','Le tuteur est présent le mardi, le jeudi et le samedi. Le lundi est réservé à la réception. Ana commence le mardi de la première semaine. Le manuel ne précise pas d’horaires individuels.'],
        ['Message du comptoir','Le samedi après-midi, les clients sont nombreux. Pendant une séquence accompagnée, le manageur organise la couverture du service. Pour un jour sans tuteur, toute personne ressource doit être identifiée et sa disponibilité confirmée.']
      ],[choice('relais','Un relais a été proposé pour un jour sans tuteur. Que vérifies-tu avant de confier un retrait à Ana ?',[
        'La disponibilité et la compétence du relais ainsi que le périmètre déjà autorisé pour Ana','La seule présence de son nom dans le planning','L’ancienneté d’Ana dans la vente'
      ],0,['Qui peut effectivement intervenir sur le retrait ?','Un nom proposé ne prouve ni la disponibilité ni l’autorisation sur la tâche.'],'Le manageur vérifie le périmètre d’autonomie et confirme l’aide accessible. À défaut, il ajuste l’affectation ou reporte l’activité accompagnée.')],
      {skill:'Organisation du tutorat et continuité du service',action:'Confronte chaque créneau à la présence du tuteur, aux preuves attendues et à la couverture du comptoir.'}),
      mission('suivi','Ouvrir le suivi des compétences',6,'ana','Examine deux observations. Décide séparément des tâches autorisées et de l’entraînement à prévoir.',[
        ['Observation simulée · retrait simple','Pour cet exercice de suivi, le tuteur a observé Ana sur trois remises simples différentes. Sans aide, elle a contrôlé la référence et la quantité, effectué la saisie et informé le client.'],
        ['Observation simulée · article manquant','Lors d’une simulation, Ana repère qu’un article manque. Elle hésite sur l’étape suivante et demande de l’aide avant de valider. Ces deux observations servent à travailler ta décision, elles ne sont pas données dans le cas initial.']
      ],[
        choice('simple','Retraits simples observés',['Autoriser Ana dans le périmètre observé','Lui confier tous les incidents','Suspendre tous les retraits'],0,['Qu’a montré Ana sans aide ?','Limite la décision au type de situation observé.'],'Les trois observations étayent l’autonomie sur les retraits simples concernés. Le manageur précise cette affectation et conserve un moyen d’alerte.'),
        choice('incident','Article manquant',['Laisser Ana valider seule en situation réelle','Lui retirer toute activité de retrait','Prévoir simulation accompagnée puis nouvelle observation'],2,['Ana a repéré l’écart et demandé de l’aide. Quelle étape reste à travailler ?','Choisis une situation où elle peut essayer, recevoir un retour puis être observée.'],'Ana a eu le bon réflexe d’alerter. Il reste à pratiquer la procédure adaptée. La décision sur les retraits simples peut être maintenue.'),
        evidence('preuve','Quels faits consigner dans le suivi ?', ['Ana contrôle seule référence et quantité sur les remises simples observées','Ana manque de motivation','Devant un article manquant, elle alerte avant validation','Ana maîtrisera tous les incidents samedi'],[0,2],['Que pourrait constater une autre personne présente ?','Distingue ce qui s’est passé d’une intention ou d’une prédiction.'],'Une trace exploitable décrit l’action, le contexte et le niveau d’aide. Elle sert à préparer le prochain essai et à expliquer la décision à Ana.')
      ],{skill:'Critères observables et ajustement',action:'Adresse à Ana un retour sur un geste observé et indique ce que tu veux observer lors du prochain essai.'}),
      mission('livret','Éditer le livret d’accueil',5,'ana','Rédige les six rubriques qu’Ana pourra consulter au comptoir. Utilise des phrases qui lui permettent d’agir.',[
        ['Brief éditorial','Ana doit pouvoir se repérer dans l’unité, retrouver ses interlocuteurs, lire son planning, réaliser un retrait dans son périmètre, donner l’alerte et suivre ses progrès.'],
        ['Informations à confirmer','Le cas ne donne ni noms de renfort, ni horaires individuels, ni numéro d’urgence interne, ni procédure détaillée propre au logiciel. Indique à qui demander ces informations et où prévoir de les retrouver.']
      ],[choice('acces','Que publier au sujet de l’accès au logiciel ?', ['Le compte d’un collègue pour gagner du temps','La marche à suivre pour obtenir un accès individuel auprès de la personne désignée','Un mot de passe d’équipe'],1,['Comment attribuer une saisie à son auteur ?','Choisis une instruction qu’Ana peut suivre sans emprunter un compte.'],'Le livret indique le circuit de demande d’un accès individuel et le contact à confirmer en cas de difficulté. Un identifiant partagé rend le suivi des opérations peu fiable.')],
      {skill:'Livret d’accueil utilisable',action:'Vérifie que chaque rubrique indique à Ana une action, un repère ou une information à demander.'}),
      mission('entretien','Préparer l’entretien de bilan',4,'ana','Prépare trois questions à poser à Ana. Tu dois pouvoir partir de son expérience pour décider de la suite avec elle.',[
        ['Invitation au bilan','Trois sujets à traiter avec Ana : ce qu’elle sait réaliser et les preuves, les situations où elle a encore besoin d’aide, puis l’entraînement ou les moyens utiles pour la suite.'],
        ['Note de posture','Pars d’une situation précise, laisse Ana décrire son geste et reformule ce que tu as compris. Termine par une action, un responsable et une nouvelle observation.']
      ],[choice('conclusion','Quelle trace emporter à la fin de l’entretien ?', ['Une impression générale sur sa motivation','La liste des jours où elle était présente','Les tâches autorisées, l’appui prévu et le prochain critère d’observation'],2,['Que pourra utiliser la personne qui organise le service suivant ?','La trace doit permettre d’agir et de réexaminer la décision.'],'Précise le périmètre autorisé, les situations à accompagner et la prochaine preuve à observer. Le suivi d’intégration porte sur les compétences et leur progression.')],
      {skill:'Entretien et suite du parcours',action:'Pose une question ouverte sur un acquis, une difficulté et un prochain entraînement.'})
    ],
    report:{title:'Décider de la prochaine affectation',minutes:4,minLength:100,
      prompts:['Indique quelle tâche tu confies à Ana et sur quelle preuve tu t’appuies.',
        'Précise la situation qui demande encore un appui et comment le comptoir sera couvert.',
        'Fixe le prochain entraînement, qui l’observe et le critère qui fera évoluer ta décision.'],
      checklist:['Je justifie l’affectation par un comportement observable.','J’identifie l’appui et les moyens à organiser.','Je précise comment la décision sera réexaminée.']}
  });
})();
