(function (root) {
  'use strict';
  root.NCRSession = root.NCRWorkbench.define({
    id:'go-1-s11-s12', subject:'GO', year:1, theme:'master', code:'S11–S12',
    title:'Stock Master', company:'Matériaux Local', role:'Responsable des approvisionnements',
    durationLabel:'30 à 40 min indicatives',
    intro:'Tu prends la responsabilité de la réserve. La direction te confie deux dossiers : choisir une cadence de commande soutenable sur l’année, puis programmer les deux prochaines réceptions.',
    missions:[...root.SMWilson.missions, ...root.SMCadencier.missions],
    report:{
      title:'Transmettre les consignes à la réserve', minutes:5, minLength:100,
      prompts:[
        'Donne le rythme annuel et la quantité à commander. Justifie ton choix par les coûts de gestion, le lot fournisseur et la capacité de la réserve.',
        'Indique les quantités à recevoir en fin de S1 et de S2. Explique à l’équipe comment mettre à jour le cadencier si les ventes diffèrent des prévisions.',
        'Avant d’annoncer la livraison de S3, précise l’information à demander et son utilité.'
      ],
      checklist:[
        'J’ai donné les unités et distingué les achats des coûts de gestion.',
        'J’ai vérifié le calendrier des ventes et des réceptions.',
        'Mon équipe sait quelle prévision demander pour la suite.'
      ]
    }
  });
})(window);
