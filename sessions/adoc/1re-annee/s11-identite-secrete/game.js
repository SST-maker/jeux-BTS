const {choice, evidence, order, mission, define} = NCRWorkbench;
window.NCRSession = define({
  id:'adoc-1-s11', year:1, subject:'ADOC', code:'S11', company:'Studio Thé', theme:'studio',
  title:'L’identité secrète', role:'Consultant en stratégie de marque',
  intro:'Le lancement de Feuille Claire attend ton feu vert. Ouvre les dossiers du studio, rapproche les preuves et décide si les emballages peuvent partir en impression.',
  lessonTitle:'Construire une marque distinctive',
  dossier:[
  [
    "Note de mission · Studio Thé",
    "Le dirigeant de Studio Thé souhaite regrouper ses thés sous une identité commune. Il vous demande de relire le projet de marque avant les dépenses d’impression. Votre travail doit distinguer qualités commerciales du nom, perception du public et vérifications encore nécessaires. Une image de spécialiste doit se traduire par l’offre et le service, pas uniquement par un nouveau signe graphique.\nPréparer une note de lancement séparant les éléments prêts, les points à vérifier et les preuves de positionnement à renforcer."
  ],
  [
    "Relevé commercial · données de travail",
    "Cas fictif Studio Thé. Une marque unique « Feuille Claire » signerait tous les thés. Le nom est court et évoque l’univers végétal. Des clients perçoivent actuellement la boutique comme bon marché alors que le dirigeant vise une image de spécialiste. Aucune recherche de disponibilité du nom n’a été effectuée."
  ],
  [
    "Maquette verbale et retours de clientèle",
    "La future étiquette affiche « Feuille Claire — les thés expliqués ». Dans les échanges d’accueil, certains clients associent encore la boutique aux promotions fréquentes. L’équipe propose de mettre en avant les origines et les conseils de préparation. Un collègue affirme qu’un nom court est automatiquement disponible.\nLe dirigeant n’a engagé ni vérification de disponibilité ni démarche de protection ; il attend votre avis avant de commander les emballages."
  ]
],
  missions:[
    mission('signature','Ouvrir le dossier de gamme',7,'studio','Examine le plan de gamme, puis fais correspondre son organisation à une stratégie de marque.',[
      ['Note du dirigeant','Une seule identité, Feuille Claire, doit signer tous les thés de Studio Thé. La commande d’emballages attend ton avis.'],
      ['Plan de gamme','Les emballages des différents thés utilisent tous la signature Feuille Claire. Les créations de l’agence ci-contre sont des maquettes de simulation.']
    ],[
      choice('marque','Stratégie qui correspond au plan',['Marque produit','Marque unique','Marque caution','Marque distributeur'],1,
        ['Compte les signatures différentes prévues.','La même marque signe tous les thés.'],'Une seule marque signe tous les produits visés. C’est la marque unique.')
    ],{skill:'Stratégie de marque',action:'Justifie la stratégie par le nombre de signatures et les produits qu’elles couvrent.'}),
    mission('nom','Passer le nom au banc d’essai',8,'label','Retiens les observations soutenues par la maquette et le relevé. Écarte les promesses qu’ils ne permettent pas de faire.',[
      ['Maquette d’étiquette','Feuille Claire — les thés expliqués'],
      ['Relevé commercial','Le nom est court et évoque l’univers végétal. Aucune recherche de disponibilité n’a été faite.']
    ],[
      evidence('qualites','Arguments à glisser dans le dossier de création',[
        'Nom court, donc potentiellement mémorisable','Disponibilité garantie par sa brièveté','Évocation végétale cohérente avec les thés','Image de spécialiste garantie par le slogan'
      ],[0,2],['Sépare l’effet commercial possible et les garanties.','Appuie-toi sur la longueur et sur ce que le nom évoque.'],'Deux qualités sont étayées : la brièveté et l’évocation du végétal. Ni succès d’image ni disponibilité ne sont établis.')
    ],{skill:'Qualités commerciales du nom',action:'Relie chaque qualité à un élément du nom sans en faire une garantie.'}),
    mission('image','Comparer la promesse et le terrain',8,'mirror','Range chaque pièce du dossier du bon côté de la table, puis sélectionne des preuves de positionnement.',[
      ['Brief de positionnement','Le dirigeant veut que la boutique soit perçue comme spécialiste.'],
      ['Retours recueillis','Certains clients associent la boutique aux promotions fréquentes et aux prix bas. L’équipe envisage de mieux présenter les origines et les conseils de préparation.']
    ],[
      choice('dirigeant','Intention « spécialiste »',['Image perçue','Image voulue'],1,['Qui exprime cette image ?','Le dirigeant décrit son objectif.'],'L’image voulue est le positionnement que l’entreprise cherche à transmettre.'),
      choice('clients','Association « promotions et bas prix »',['Image perçue','Image voulue'],0,['Qui établit cette association ?','Elle ressort de certains retours clients.'],'C’est une perception observée chez certains clients. Elle ne représente pas nécessairement tout le public.'),
      evidence('preuves','Preuves à inclure dans le dossier de lancement',['Conseils de préparation','Remplacer tous les éléments de service par un slogan','Présentation des origines'],[0,2],['Cherche une preuve d’expertise dans le service et dans l’offre.','Le dossier propose les origines et les conseils.'],'Origines et conseils matérialisent l’expertise. Un slogan seul ne suffit pas.')
    ],{skill:'Image voulue et image perçue',action:'Attribue chaque affirmation à sa source et propose une preuve concrète d’expertise.'}),
    mission('juridique','Ouvrir le coffre des vérifications',7,'vault','Prépare la liste de contrôle avant utilisation du nom. Le coffre contient un état de dossier pédagogique.',[
      ['État du dossier','Aucune vérification de disponibilité, aucune démarche de protection. Le collègue prétend qu’un nom court est automatiquement disponible.'],
      ['Mandat','Distinguer les contrôles à effectuer et la démarche de protection à envisager pour les produits et services concernés.']
    ],[
      evidence('verifications','Contrôles préalables à retenir',['Disponibilité et droits antérieurs','Longueur comme preuve de disponibilité','Caractère distinctif','Absence de tromperie','Licéité, dont conformité à l’ordre public'],[0,2,3,4],['Concentre-toi sur les conditions juridiques.','Retire l’affirmation du collègue et conserve les quatre contrôles de fond.'],'Disponibilité, distinctivité, absence de tromperie et licéité sont des vérifications distinctes. Le dossier ne prouve aucune disponibilité.'),
      choice('depot','Statut de la protection',['Dépôt déjà réalisé','Démarche à étudier auprès de l’INPI','Protection garantie par la maquette'],1,['Relis l’état du dossier.','Aucune démarche n’a encore été engagée.'],'Un dépôt peut être envisagé pour les produits et services choisis. Cette simulation ne fait aucune recherche INPI.')
    ],{skill:'Vérifications avant usage',action:'Sépare la disponibilité, les qualités juridiques et la démarche de protection.'}),
    mission('arbitrage','Décider du bon à tirer',7,'press','Classe les actions entre travail préparatoire, contrôle préalable et dépense irréversible. Explique ensuite ton arbitrage dans la note de lancement.',[
      ['Calendrier de production','L’équipe peut préparer les origines et les conseils. Le dirigeant attend l’avis avant la commande d’emballages.'],
      ['Étape irréversible','Un bon à tirer validé engage l’impression. La validation du nom est encore en attente.']
    ],[
      {...order('appui','Circuit proposé pour autoriser l’impression',['Engager l’impression','Préparer les preuves de spécialisation','Vérifier le nom et statuer sur la protection'],[1,2,0],['L’impression arrive après les contrôles.','Les deux travaux préparatoires peuvent être menés en parallèle.'],'Préparer les preuves et vérifier le nom peuvent avancer en parallèle. Les contrôles et l’arbitrage précèdent l’impression.'), acceptedAnswers:['1,2,0','2,1,0'], expectedLabel:'Préparer les preuves et vérifier le nom, dans l’un ou l’autre ordre, puis engager l’impression après validation.'}
    ],{skill:'Décision de lancement',action:'Explique les actions qui peuvent avancer et ce qui doit attendre la validation du nom.'})
  ],
  report:{title:'Note de lancement à Studio Thé', minLength:140,
    prompts:['Ce qui est prêt : nomme la stratégie et justifie deux qualités de Feuille Claire.','Ce qui reste à vérifier : précise les contrôles à faire et ta décision sur l’impression.','Les preuves à renforcer : compare l’image voulue et l’image perçue, puis propose une action concrète.'],
    checklist:['Je justifie la stratégie avec le plan de gamme.','Je distingue image voulue et retours observés.','Je précise ce qui reste à vérifier avant la dépense.']}
});
