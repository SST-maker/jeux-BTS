window.NCRReflexes[window.NCRSession.id] = {
  title:'Préparer une commande et une réception',
  sections:[
    {title:'Lire une donnée avec son unité',items:[
      'C mesure la consommation annuelle en unités. Pu est le prix d’achat d’une unité. P est le coût de traitement d’une commande. T est le taux de possession annuel. Pour passer du pourcentage au taux décimal, divise par 100.',
      'La valeur des marchandises achetées est C × Pu. Pour comparer deux rythmes de commande à prix constant, suis les frais qui varient avec ce rythme.'
    ]},
    {title:'Retrouver N et Q',items:[
      'N = √[(C × Pu × T) ÷ (2 × P)]. Écris séparément le numérateur et le dénominateur, divise, puis prends la racine carrée du quotient entier. N se lit en commandes par an.',
      'Q = C ÷ N, en unités par commande. Pour vérifier tes unités, multiplie ton nombre de commandes par ta quantité par commande.'
    ]},
    {title:'Décider si la cadence est applicable',items:[
      'Sur l’année, la passation coûte N × P. Sous les hypothèses du modèle, le stock moyen est Q ÷ 2 et la possession coûte (Q ÷ 2) × Pu × T. Compare la somme des deux coûts.',
      'Vérifie que la quantité par commande est un multiple du lot fournisseur et tient dans la réserve. Si une cadence théorique est fractionnaire, compare les cadences entières voisines et contrôle leurs contraintes.'
    ]},
    {title:'Suivre une semaine au quai',items:[
      'Avant le camion, retranche les ventes prévues du stock initial. Si les ventes dépassent le disponible, la réception de fin de semaine arrive trop tard pour ces ventes.',
      'La cible de fin est fondée sur les ventes de la semaine suivante, augmentées de la sécurité prévue. Quantité à recevoir = cible − disponible avant réception lorsque ce besoin est positif.',
      'Le stock réellement obtenu après réception devient le stock initial suivant. Si les ventes changent, actualise le disponible puis le besoin. Si la prévision suivante manque, demande-la avant de fixer la livraison.'
    ]}
  ]
};
