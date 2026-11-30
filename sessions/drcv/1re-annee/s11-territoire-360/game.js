const {choice,number,evidence,mission,define} = NCRWorkbench;
const territory = [
  {name:'A',km:3,time:5,tickets:100,zone:0},
  {name:'B',km:3,time:15,tickets:60,zone:2},
  {name:'C',km:8,time:12,tickets:40,zone:1}
];
window.NCRSession = define({
  id:'drcv-1-s11',year:1,subject:'DRCV',code:'S11',company:'Optique Locale',theme:'map',
  title:'Territoire 360',role:'Chargé d’étude',
  intro:'Optique Locale prépare une campagne de communication. Étudie les trajets et les 200 tickets de caisse pour proposer les communes à cibler.',
  territory,
  dossier:[
    [
        "Note de mission · Optique Locale",
        "Optique Locale souhaite comprendre d’où viennent ses visites. Vous comparez accessibilité théorique et origine des tickets. Le responsable prépare une communication locale et veut éviter de choisir un territoire uniquement selon sa distance à vol d’oiseau. Recommandez une lecture de zone utile à la communication et ses limites."
    ],
    [
        "Relevé commercial · données de travail",
        "Cas fictif Optique Locale. Hameau A : 3 km et 5 minutes ; B : 3 km et 15 minutes à cause d’un pont ; C : 8 km et 12 minutes. Convention du cas : primaire jusqu’à 5 minutes, secondaire au-delà de 5 et jusqu’à 12, tertiaire au-delà. Les codes postaux des clients sont relevés en caisse. Origine observée sur 200 tickets : commune A 100, commune B 60, commune C 40.\nIl s’agit de tickets anonymes, pas de 200 personnes distinctes garanties."
    ],
    [
        "Observation des accès",
        "Le pont allonge le trajet depuis B. La commune C, plus éloignée, reste accessible en douze minutes. Le relevé de caisse compte des tickets, et certains habitués peuvent y apparaître plusieurs fois. La période doit être indiquée avant toute comparaison future. Aucun nombre d’habitants ni dépense par commune n’est fourni pour estimer un potentiel économique."
    ]
],
  missions:[
    mission('zones','Classer les communes',8,'map','Ouvre la couche Temps et inspecte les trois marqueurs. Affecte chaque commune à la bonne zone selon la convention du dossier.',[
      ['Convention de temps','Primaire : jusqu’à 5 min inclus. Secondaire : plus de 5 à 12 min inclus. Tertiaire : au-delà de 12 min.'],
      ['Observations des trajets','A : 5 min. B : 15 min. C : 12 min. La carte représente les relations du dossier, avec une géométrie schématique.']
    ],territory.map(({name,time,zone})=>choice('zone'+name,'Zone de la commune '+name,['Primaire','Secondaire','Tertiaire'],zone,
      ['Lis le temps du marqueur.','Le seuil supérieur est inclus pour les deux premières zones.'],name+' est à '+time+' min. Sa zone est '+['primaire','secondaire','tertiaire'][zone]+'.')),
    {skill:'Zones de chalandise par temps',action:'Compare chaque temps aux deux seuils et vérifie les valeurs limites.'}),
    mission('acces','Comparer les trajets',8,'map','Passe de Distance à Temps. Compare A et B, puis B et C. Identifie ce que mesure chaque type de courbe.',[
      ['Relevé des distances','A et B sont à 3 km. C est à 8 km.'],
      ['Observation du pont','Le pont allonge le trajet de B. C est plus éloignée mais son trajet est plus rapide que celui de B.']
    ],[
      choice('isochrone','Couche isochrone',['Distance','Temps de trajet','Tickets'],1,['Change de couche pour revoir la légende.','Chronos renvoie au temps.'],'Une courbe isochrone relie des points à même temps d’accès.'),
      choice('isometrique','Couche isométrique',['Distance','Temps de trajet','Tickets'],0,['Cherche la mesure en km.','A et B y ont la même valeur.'],'Une courbe isométrique relie des points à même distance.'),
      number('ecart','Temps supplémentaire pour B par rapport à A',10,'min',['A et B sont à la même distance.','Soustrais le temps de A au temps de B.'],'15 − 5 = 10 min. La distance ne reflète pas toujours l’accessibilité.'),
      choice('comparaison','Trajet plus rapide entre B et C',['B','C'],1,['Compare 12 et 15, plutôt que 3 et 8.','C prend 12 minutes.'],'C est plus loin en km mais atteint le magasin en 12 minutes contre 15 pour B.')
    ],{skill:'Isochrones et isométriques',action:'Compare les deux unités, puis décris l’effet du pont à distance égale.'}),
    mission('mesure','Croiser les trajets et les tickets',7,'map','Superpose tes zones et l’origine des tickets. Associe chaque source au type de zone qu’elle décrit.',[
      ['Accès théorique','Le découpage d’accessibilité repose ici sur la durée. Une carte par distance donnerait une autre lecture.'],
      ['Registre de caisse','Le code postal est recueilli en caisse. Certains habitués peuvent apparaître plusieurs fois. La période n’est pas renseignée.']
    ],[
      choice('theorie','Temps ou distances d’accès',['Zone réelle observée','Zone théorique'],1,['Ces données décrivent un accès.','Elles ne proviennent pas du relevé de caisse.'],'La zone théorique est construite ici sur l’accessibilité.'),
      choice('reelle','Origine des tickets en caisse',['Zone réelle observée','Zone théorique'],0,['Ces données proviennent d’une observation.','Elles montrent les origines des tickets.'],'Les origines observées éclairent la zone réelle, avec les limites du relevé.'),
      choice('unite','Unité observée sur le registre',['200 habitants','200 clients uniques garantis','200 tickets anonymes'],2,['Relis le support de comptage.','Un habitué peut apparaître plus d’une fois.'],'Le dossier compte des tickets, pas des personnes distinctes garanties.')
    ],{skill:'Zone réelle et zone théorique',action:'Associe l’accès théorique aux routes et la fréquentation observée aux tickets.'}),
    mission('parts','Calculer la part des tickets',7,'map','Ouvre la couche Tickets. Calcule chaque contribution sur le même total, puis vérifie la répartition.',[
      ['Comptage anonyme','A : 100 tickets. B : 60. C : 40. Base du dossier : 200 tickets.']
    ],territory.map(({name,tickets})=>number('part'+name,'Part des tickets de '+name,tickets/2,'%',[
      'Le dénominateur est le total de tickets observés.','Divise les tickets de '+name+' par 200 puis multiplie par 100.'
    ],tickets+' ÷ 200 × 100 = '+tickets/2+' % des tickets.')),
    {skill:'Contribution à la fréquentation',action:'Divise chaque effectif de tickets par 200 et vérifie un total de 100 %.'}),
    mission('strategie','Choisir où communiquer',7,'map','Choisis les informations à relever avant d’étendre l’étude. Prépare une recommandation qui croise accès et fréquentation.',[
      ['Informations disponibles','Le pont est un obstacle connu. Un même client peut générer plusieurs tickets. Le nombre d’habitants et les dépenses ne sont pas fournis.'],
      ['Facteurs à étudier','Accessibilité, attractivité de l’offre et concurrence peuvent modifier la zone observée. Ce dossier ne chiffre aucun potentiel économique.']
    ],[
      evidence('limites','Pièces utiles à ajouter au dossier',['Période de collecte et base de comptage','Potentiel annoncé à partir des tickets seuls','Données d’accès et de concurrence','Données de population et de dépenses pour une étude de potentiel'],[0,2,3],['Distingue prolongement de l’étude et conclusion actuelle.','Les tickets ne suffisent pas à estimer le potentiel.'],'Documente la collecte et l’accès. Une étude de potentiel nécessite notamment population et dépenses.')
    ],{skill:'Recommandation de zone',action:'Croise les temps et les tickets et indique ce qu’il faut mesurer avant de conclure.'})
  ],
  report:{title:'Recommandation à Optique Locale',minLength:140,
    prompts:['Quels trajets as-tu comparés et que change le pont pour B ?', 'Où proposes-tu de communiquer ? Justifie ton choix avec les temps et la part des tickets.', 'Quelle limite présente le relevé et quelle information voudrais-tu vérifier ensuite ?'],
    checklist:['Je compare accès et données observées.','Je parle de tickets, avec leur base.','Je distingue communication et potentiel économique.']}
});
