const {choice,number,order,evidence,mission,define} = NCRWorkbench;
const stock = [
  {id:'A',q:100,ca:8000,part:80,cumul:80},
  {id:'B',q:100,ca:1000,part:10,cumul:90},
  {id:'C',q:100,ca:500,part:5,cumul:95},
  {id:'D',q:100,ca:300,part:3,cumul:98},
  {id:'E',q:100,ca:200,part:2,cumul:100}
];
window.NCRSession = define({
  id:'go-1-s10',year:1,subject:'GO',code:'S10',company:'Matériaux Local',theme:'warehouse',
  title:'Stock Intelligence',role:'Responsable du suivi des stocks',
  intro:'Un seul créneau de contrôle peut être renforcé. Examine les ventes du quai et le rapport ABC avant de remettre ton plan au responsable.',
  stock,
  rapportABC:[{id:'A',produits:10,ca:60},{id:'B',produits:40,ca:30},{id:'C',produits:50,ca:10}],
  hypotheseStock:'La classe A représente 60 % du chiffre d’affaires. La référence A du quai doit donc représenter 60 % de nos ventes.',
  missions:[
    mission('ordre','Inspecter les cinq références',7,'warehouse','Relève les ventes dans chaque casier, puis classe les références par chiffre d’affaires décroissant.',[
      ['Relevé de la période','Chaque référence a vendu 100 unités. Pour hiérarchiser par chiffre d’affaires, utilise la valeur en euros de chaque emplacement.'],
      ['Consigne du responsable','Concentrer le temps de contrôle sur les enjeux. Chaque référence conserve un suivi de base.']
    ],[
      order('ordreCA','Ordre décroissant de CA',['D','B','E','A','C'],[3,1,4,0,2],['En volume, les références sont à égalité.','Classe de 8 000 € à 200 €.'],'Ordre décroissant : A, B, C, D, E.'),
      number('totalCA','CA total de la série',10000,'€',['N’additionne que les CA.','Additionne 8 000, 1 000, 500, 300 et 200.'],'Le CA total est de 10 000 €.'),
      number('totalQ','Quantité totale vendue',500,'unités',['Le dossier comporte cinq références.','Multiplie 100 par 5.'],'Cinq références à 100 unités donnent 500 unités.')
    ],{skill:'Classement et base de calcul',action:'Trie par CA décroissant et conserve les quantités dans une colonne distincte.'}),
    mission('parts','Tracer la courbe de Pareto',8,'warehouse','Calcule la part de chaque référence, puis le cumul. Observe où se place chaque point sur la courbe.',[
      ['Méthode','Part de CA = CA de la référence ÷ CA total × 100. Cumule dans l’ordre décroissant, sans utiliser les quantités comme base.']
    ],stock.flatMap(r=>[
      number('part'+r.id,'Part de CA de '+r.id,r.part,'%',[
        'Utilise le total de CA.','Calcule '+r.ca+' ÷ 10 000 × 100.'
      ],r.ca+' ÷ 10 000 × 100 = '+r.part+' %.'),
      number('cumul'+r.id,'Cumul de CA jusqu’à '+r.id,r.cumul,'%',[
        'Ajoute la part au cumul précédent.','Pour la première ligne, part et cumul coïncident.'
      ],'Le cumul atteint '+r.cumul+' % après '+r.id+'.')
    ]),{skill:'Parts de CA et cumuls', action:'Utilise les euros au dénominateur et vérifie que le dernier cumul atteint 100 %.'}),
    mission('pareto','Comparer deux sélections',8,'warehouse','Compare ce que pèsent deux sélections en références, en unités vendues et en chiffre d’affaires.',[
      ['Aide à la lecture','Le 20/80 est un repère de concentration. Les quantités égales dans ce dossier font coïncider certaines proportions.']
    ],[
      choice('priorite','Référence à contrôler en premier',['E','A','C','B','D'],1,['Observe le premier point de la courbe.','La référence de tête porte 80 % du CA.'],'A concentre 80 % du CA de la série.'),
      number('ref','Part des références que représente le premier casier du classement',20,'%', ['Le dénominateur est le nombre de références.','1 ÷ 5 × 100.'],'A représente une référence sur cinq, soit 20 %.'),
      number('unites','Part des unités vendues correspondant au premier casier du classement',20,'%', ['Utilise les quantités.','100 ÷ 500 × 100.'],'A représente 100 unités sur 500, soit 20 % ici, parce que les quantités sont égales.')
    ],{skill:'Lecture 20/80',action:'Explique le 20 % sur les références et le 80 % sur le CA. Le repère dépend de la série.'}),
    mission('abc','Vérifier la lecture du rapport ABC',7,'warehouse','Confronte l’annotation aux deux relevés et décide si elle peut être retenue.',[
      ['Autre ensemble de produits','Classe A : 10 % des produits et 60 % du CA. Classe B : 40 % et 30 %. Classe C : 50 % et 10 %.'],
      ['En-têtes des deux relevés','Relevé des ventes du quai : cinq références identifiées de A à E. Rapport ABC : répartition des produits d’un autre assortiment en trois classes.']
    ],[
      order('classes','Ordre de vigilance décroissante',['Classe C','Classe A','Classe B'],[1,2,0],['Compare la concentration du CA.','La classe A porte 60 % du CA pour 10 % des produits.'],'Priorité renforcée A, intermédiaire B, simplifiée C. Le rapport a trois classes et son propre périmètre.'),
      choice('perimetre','Utilisation du rapport ABC',['Attribuer ses classes aux casiers du même nom','Comparer la logique des priorités sans fusionner les séries'],1,['Vérifie quel ensemble est étudié.','Les lettres identiques ont ici des sens distincts.'],'Les cinq références du Pareto et les catégories du rapport ABC appartiennent à deux ensembles distincts.')
    ],{skill:'Différence Pareto et ABC',action:'Distingue un repère de concentration et trois classes de priorité sur un autre périmètre.'}),
    mission('suivi','Organiser la tournée de contrôle',7,'warehouse','Choisis le créneau renforcé selon le chiffre d’affaires. Après vérification, propose des fréquences de contrôle adaptées au terrain.',[
      ['Retour terrain','A est fréquente sur les chantiers planifiés. E complète parfois une commande importante. Le dossier ne fournit ni marge ni criticité technique.'],
      ['Contrainte de simulation','Tu disposes d’un seul créneau renforcé à affecter. Les cinq références gardent un contrôle de base.']
    ],[
      choice('creneau','Créneau renforcé',['Référence D','Référence E','Référence A','Référence B','Référence C'],2,['Commence par l’enjeu chiffré et le retour terrain.','A concentre la contribution au CA.'],'A reçoit le suivi renforcé. E garde son suivi de base et peut rester utile à une autre vente.'),
      evidence('informations','Informations utiles pour revoir l’arbitrage',['Marge','Suppression automatique des faibles CA','Risque de rupture et délai','Rôle complémentaire ou criticité'],[0,2,3],['Un CA faible n’établit ni la marge ni l’utilité.','Repère les indicateurs qui manquent au dossier.'],'Marge, délai, risque de rupture et rôle dans l’offre peuvent changer la priorité.')
    ],{skill:'Organisation du suivi',action:'Compare les parts de CA pour attribuer le créneau renforcé. Justifie ensuite ton rythme de contrôle et le suivi de base de toute la gamme.'})
  ],
  report:{title:'Plan de contrôle à Matériaux Local',minLength:140,
    prompts:['Concentration du CA et priorité chiffrée','Fréquences pour A et pour les autres références','Apport du rapport ABC et données à rechercher'],
    checklist:['Je distingue références, unités et CA.','Je maintiens un suivi de base pour les cinq références.','Je précise les limites des deux périmètres.']}
});
