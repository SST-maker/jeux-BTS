const {choice,number,evidence,mission,define} = NCRWorkbench;
const totals = [
  ['Moins de 30 ans',30,10,'totalJeunes',40],
  ['30 ans et plus',36,24,'totalAines',60],
  ['Total','satisfaits','insatisfaits','total',100]
];
window.NCRSession = define({
  id:'drcv-2-s11',year:2,subject:'DRCV',code:'S11',company:'Maison Lecture',theme:'investigation',
  title:'Le dossier falsifié',role:'Chargé d’études',
  intro:'Maison Lecture prépare son compte rendu sur le retrait des commandes. Le responsable te confie le commentaire d’un collègue et le relevé de 100 répondants. À toi de décider ce qui peut être publié.',
  missions:[
    mission('table','Reconstituer le tri croisé',7,'investigation','Classe les relevés par âge et par satisfaction, puis vérifie les totaux.',[
      ['Dépouillement brut','Moins de 30 ans : 30 satisfaits et 10 insatisfaits. 30 ans et plus : 36 satisfaits et 24 insatisfaits.'],
      ['Protocole','La question et la période sont identiques pour les groupes. Étude de 100 répondants.']
    ],[
      ...totals.map(([label,a,b,id,answer])=>number(id,'Effectif total · '+label,answer,'répondants',[
        'Additionne des effectifs, pas des taux.','Somme les deux cellules de la ligne.'
      ],'Le total de cette ligne est '+answer+' répondants.')),
      number('satisfaits','Total satisfaits',66,'répondants',['Lis la colonne des satisfaits.','Additionne 30 et 36.'],'30 + 36 = 66.'),
      number('insatisfaits','Total insatisfaits',34,'répondants',['Lis la colonne des insatisfaits.','Additionne 10 et 24.'],'10 + 24 = 34.')
    ],{rows:totals.map(([label,a,b,id])=>[label,a,b,id]),headers:['Groupe','Satisfaits','Insatisfaits','Total'],skill:'Construire le tri croisé',action:'Croise l’âge et l’avis pour classer chaque lot, puis vérifie séparément les totaux des lignes et des colonnes.'}),
    mission('bases','Choisir la base de comparaison',8,'investigation','Pour chaque groupe, choisis le nombre de personnes auquel rapporter les satisfaits.',[
      ['Commentaire du collègue','« Les 30 ans et plus sont plus satisfaits, puisqu’ils comptent 36 satisfaits contre 30. »'],
      ['Commande de vérification','On compare le taux au sein de chaque groupe. Un taux global répond à une autre question.']
    ],[
      choice('baseJeunes','Dénominateur du taux des moins de 30 ans',['30','40','60','100','66'],1,['Cherche l’effectif complet de ce groupe.','30 satisfaits et 10 insatisfaits composent la base.'],'La base du groupe est 30 + 10 = 40.'),
      choice('baseAines','Dénominateur du taux des 30 ans et plus',['36','40','60','100','66'],2,['Prends la marge de la ligne étudiée.','36 + 24 donne le groupe.'],'La base du groupe est 60.'),
      choice('sensBase','Que représente 36 ÷ 100 ?',['Taux de satisfaction des 30 ans et plus','Part des 30 ans et plus satisfaits dans l’ensemble','Taux global de satisfaction'],1,['Vérifie ce qui figure au dénominateur.','100 correspond à tous les répondants.'],'36 ÷ 100 mesure une contribution au total et ne donne pas le taux du groupe.')
    ],{skill:'Bases et pourcentages',action:'Écris le numérateur et le groupe de référence avant de calculer.'}),
    mission('taux','Mettre le commentaire à l’épreuve',8,'investigation','Calcule les taux. Compare ce que montrent les effectifs et les pourcentages.',[
      ['Fiches de calcul','Un taux de groupe rapporte les satisfaits à tous les répondants de ce groupe. Le taux global utilise tous les répondants.']
    ],[
      number('tauxJeunes','Moins de 30 ans',75,'%',['Reprends la marge de la ligne.','Calcule 30 ÷ 40 × 100.'],'30 ÷ 40 × 100 = 75 %.'),
      number('tauxAines','30 ans et plus',60,'%',['Reprends la marge de la ligne.','Calcule 36 ÷ 60 × 100.'],'36 ÷ 60 × 100 = 60 %.'),
      number('tauxTotal','Ensemble',66,'%',['Additionne les satisfaits.','66 satisfaits sur 100 répondants.'],'66 ÷ 100 × 100 = 66 %.'),
      number('points','Écart moins de 30 ans moins 30 ans et plus',15,'points',['Soustrais les taux.','Utilise les valeurs 75 et 60.'],'75 − 60 = 15 points de pourcentage.')
    ],{skill:'Taux et écart en points',action:'Refais les deux divisions sur leurs bases et exprime la soustraction en points.'}),
    mission('preuve','Examiner les affirmations',7,'investigation','Décide quelles affirmations les résultats permettent de soutenir.',[
      ['Limites de l’enquête','Aucun test de significativité n’est prévu. L’étude ne contrôle pas l’ensemble des facteurs pouvant influencer la satisfaction.']
    ],[
      evidence('verdict','Affirmations à retenir pour le rapport',['Les 30 ans et plus comptent plus de satisfaits en effectif','Les moins de 30 ans ont le taux de satisfaction le plus élevé dans ces réponses','L’âge a causé la différence','L’écart est statistiquement significatif selon un test','Un écart descriptif justifie une recherche complémentaire'],[0,1,4],['Sépare effectif, taux et explication.','Garde les constats observés, sans conclusion causale ni test inventé.'],'Les 36 contre 30 sont exacts en effectif. Les taux s’inversent. Il n’y a ni causalité établie ni test de significativité.')
    ],{skill:'Association et causalité',action:'Sépare la différence observée de l’hypothèse sur sa cause.'}),
    mission('suite','Préparer deux questions d’entretien',7,'investigation','Prépare un entretien avec une personne qui a retiré sa commande.',[
      ['Demande du responsable','Explorer les attentes et ce qui a aidé ou gêné lors du retrait, sans suggérer que l’âge explique seul l’écart.']
    ],[
      evidence('entretien','Éléments à explorer',['Moment ou étape appréciée ou gênante lors du retrait','Preuve recherchée que l’âge cause forcément l’insatisfaction','Attentes non satisfaites et améliorations souhaitées'],[0,2],['Les questions doivent éclairer l’expérience.','Laisse la personne expliquer librement son vécu et ses attentes.'],'Des questions ouvertes sur l’expérience et les attentes apportent des pistes sans imposer une cause.')
    ],{skill:'Approfondissement de l’étude',action:'Écris deux questions ouvertes qui ne contiennent pas la réponse attendue.'})
  ],
  report:{title:'Rapport rectificatif à Maison Lecture',minLength:140,
    prompts:['Commentaire initial, bases et taux corrigés','Écart observé et limites de l’interprétation','Deux questions ouvertes d’approfondissement'],
    checklist:['Je compare deux taux sur leurs bases respectives.','Je distingue association et causalité.','Je formule deux questions ouvertes.']}
});
