/* CEJM 1re année · Chapitre 9. Dossier MaisonBois et exemples distincts du manuel. */
(function () {
  'use strict';
  const {choice, number, order, evidence, mission, define} = window.NCRWorkbench;
  const familles = ['Travail', 'Capital productif', 'Ressource naturelle', 'Connaissances', 'Données'];
  const facteurs = [
    ['travail', 'Heures de menuiserie', 0, 'Qui réalise l’activité ?', 'Les heures mesurent le travail mobilisé par les personnes.'],
    ['capital', 'Équipement d’usinage', 1, 'Quel moyen durable peut servir pour plusieurs portes ?', 'Une machine utilisée sur plusieurs cycles de production constitue du capital productif.'],
    ['ressource', 'Bois à transformer', 2, 'Quelle matière provient du milieu naturel ?', 'Le bois provient d’une ressource naturelle. Le bois acheté et incorporé est aussi une consommation intermédiaire quand on calcule la valeur ajoutée.'],
    ['savoir', 'Savoir régler la machine', 3, 'Quelle compétence se transmet par la formation ou l’expérience ?', 'Le réglage mobilise une connaissance technique. Elle peut être décisive pour la qualité des portes.'],
    ['donnees', 'Relevé des défauts', 4, 'Quelle trace peut servir à prendre une décision ?', 'Les observations enregistrées sont des données. Les interpréter pour adapter le réglage mobilise un savoir-faire.']
  ];
  window.NCRSession = define({
    id: 'cejm-1-ch09', year: 1, subject: 'CEJM', code: 'Chapitre 9', theme: 'bois',
    title: 'Mission MaisonBois', company: 'MaisonBois', role: 'Conseiller économique',
    durationLabel: '30 à 40 min indicatives',
    intro: 'MaisonBois hésite entre fabriquer ses portes et les acheter à un sous-traitant étranger annoncé moins cher. Tu conseilles la direction. Enquête dans l’atelier, éprouve les calculs et prépare ta décision.',
    missions: [
      mission('atelier','Lire l’atelier',5,'bois','Associe chaque élément de la visite à son rôle dans la production d’une porte.',[
        ['Demande de la direction','MaisonBois hésite entre fabriquer ses portes et les acheter à un sous-traitant moins cher situé à l’étranger. La direction souhaite savoir ce qu’elle gagnerait et ce qu’elle devrait encore maîtriser.'],
        ['Visite illustrée','L’atelier illustre comment on fabrique une porte. La personne travaille le bois, règle un équipement d’usinage et peut consigner des défauts. Ces repères servent à identifier les facteurs. Aucun relevé chiffré de MaisonBois n’est fourni.']
      ], facteurs.map(([id,label,answer,hint,why])=>choice(id,label,familles,answer,[hint,'Cherche ce qui distingue la personne, l’équipement durable, la matière, la compétence et la trace écrite.'],why)),
      {skill:'Combinaison des facteurs de production', action:'Choisis deux facteurs de l’atelier et explique comment ils se complètent pour fabriquer une porte.'}),
      mission('rendement','Éprouver une cadence',5,'bois','Compare les temps d’usinage. Choisis ensuite tes propres mesures pour calculer une productivité du travail.',[
        ['Essai machine du manuel','Dans cet exemple distinct du cas MaisonBois, une machine réduit de moitié le temps d’usinage pour une même quantité traitée. Pendant trois mois, les rebuts augmentent. Un technicien spécialisé est nécessaire.'],
        ['Demande de mesure','La direction voudrait connaître la production conforme par heure de travail. Le dossier ne fournit ni quantité conforme ni relevé des heures travaillées. Tu peux tester la méthode avec des valeurs de ton choix.']
      ],[
        choice('formule','Pour suivre la productivité horaire en pièces conformes, quel rapport utiliser ?', ['Heures travaillées ÷ pièces conformes','Pièces conformes ÷ heures travaillées','Prix de vente ÷ heures travaillées'],1,['Lis l’unité recherchée dans le bon sens.','« Par heure » place les heures au dénominateur.'],'Divise le nombre de pièces conformes par les heures travaillées sur la même période. Le résultat s’exprime en pièces conformes par heure de travail.'),
        number('cadence','À quantité usinée identique, par combien la cadence théorique est-elle multipliée ?',2,'fois',['Compare le temps d’un cycle avant et après.','Combien de demi-cycles de durée initiale tiennent dans la durée d’un cycle initial ?'],'La cadence passe de Q / t à Q / (t / 2), soit deux fois la cadence initiale. Les rebuts et le temps du technicien comptent pour mesurer la productivité réelle du travail.'),
        evidence('mesures','Quelles mesures réclamer pour calculer la productivité horaire réelle ?', ['Prix annoncé par le fournisseur','Quantité de pièces conformes sur la période','Durée du trajet du transporteur','Heures de travail mobilisées sur cette même période'],[1,3],['Quelle production est réellement utilisable ?','Les deux mesures doivent porter sur la même période.'],'Il faut la quantité conforme et les heures travaillées, y compris les interventions pertinentes du technicien. Le temps d’usinage seul ne donne pas ce résultat.')
      ],{skill:'Productivité et qualité',action:'Indique l’unité de ton calcul et explique pourquoi l’accélération de la machine ne suffit pas à conclure sur les portes conformes.'}),
      mission('richesse','Reconstituer la valeur créée',5,'bois','La direction te demande d’expliquer la richesse créée. Utilise les deux pièces du traiteur pour préparer ton explication.',[
        ['Prestation du traiteur','Exemple du manuel, indépendant de MaisonBois. Le traiteur facture 100 € pour le repas collectif considéré. Cette prestation représente ici sa production.'],
        ['Achats pour le repas','Le traiteur consomme pour ce repas 45 € d’ingrédients et de prestations externes. La valeur des autres charges et produits nécessaires pour calculer le bénéfice n’est pas communiquée.']
      ],[
        number('production','Valeur de la production',100,'€',['Lis la prestation vendue.','Reporte le montant facturé pour le repas collectif.'],'La prestation facturée vaut 100 €. Dans cet exemple, elle représente la valeur de la production.'),
        number('intermediaires','Consommations intermédiaires',45,'€',['Quels éléments ont été achetés à l’extérieur et consommés pour ce repas ?','Relis la pièce relative aux achats.'],'Les ingrédients et les prestations externes représentent ensemble 45 € de consommations intermédiaires.'),
        number('va','Valeur ajoutée',55,'€',['Quelle valeur le traiteur a-t-il créée lui-même ?','Retranche de la production les achats consommés pour le repas.'],'Valeur ajoutée = 100 € − 45 € = 55 €. C’est la richesse créée par le traiteur pour ce repas.'),
        choice('partage','Que représentent les euros obtenus ?', ['Le bénéfice net à distribuer','Les liquidités disponibles','La richesse créée avant sa répartition'],2,['Qui faut-il encore rémunérer ?','Les deux pièces ne donnent ni toutes les charges ni les encaissements.'],'Les 55 € servent notamment à rémunérer le travail. Les autres charges et produits manquent pour déterminer le bénéfice. Retirer à nouveau les salaires comme consommations intermédiaires serait une erreur.')
      ],{skill:'Valeur ajoutée et répartition',action:'Explique à la direction ce que mesure ton résultat et quelle information manque pour parler de bénéfice.'}),
      mission('couts','Instruire la comparaison',7,'bois','Ouvre le carnet des coûts. Qualifie les postes, puis prépare les vérifications qui manquent pour comparer les deux options.',[
        ['Fiche méthode · deux postes types','Exemples de classement pour une porte. À court terme, le loyer d’un atelier partagé entre plusieurs produits reste identique dans la capacité étudiée. Le bois est mesuré porte par porte et sa consommation augmente avec le nombre de portes. Ces exemples ne chiffrent pas le cas.'],
        ['Note d’arbitrage','Le responsable peut chercher le coût par porte, la dépense occasionnée par une porte de plus ou l’avantage auquel il renonce en utilisant l’atelier. Pour l’offre étrangère, seul un prix inférieur est annoncé. Les conditions logistiques, la qualité, les délais et la possibilité de changer de fournisseur restent à examiner.']
      ],[
        choice('loyer','Loyer de l’atelier partagé, pour une porte',['Variable et direct','Fixe et indirect','Fixe et direct','Variable et indirect'],1,['Variation avec le volume et rattachement à une porte sont deux questions distinctes.','Le loyer est stable ici et doit être réparti.'],'Dans les conditions de l’exercice, le loyer est fixe à court terme. Il est indirect pour une porte car il faut répartir la charge partagée.'),
        choice('bois','Bois mesuré et incorporé à chaque porte',['Fixe et direct','Variable et indirect','Variable et direct','Fixe et indirect'],2,['Que se passe-t-il si l’on produit davantage de portes ?','On peut mesurer la matière pour chaque porte.'],'Le coût varie avec la production et peut être rattaché directement à la porte concernée.'),
        ...[
          ['moyen','Quel coût pour connaître le coût total par porte produite ?',1,'Répartis le coût total sur la quantité.','Coût moyen = coût total ÷ quantité produite sur la période.'],
          ['marginal','Quel coût pour décider de fabriquer une porte supplémentaire ?',0,'Compare le coût total avant et après cette unité.','Le coût marginal est la variation du coût total entraînée par l’unité supplémentaire.'],
          ['opportunite','L’atelier occupé doit renoncer à une autre commande. Quel coût examiner ?',2,'Quel avantage procure la meilleure autre utilisation possible ?','Le coût d’opportunité est l’avantage de la meilleure option à laquelle l’entreprise renonce.']
        ].map(([id,label,a,hint,why])=>choice(id,label,['Coût marginal','Coût moyen','Coût d’opportunité'],a,[hint,'Distingue une moyenne, une unité en plus et un avantage abandonné.'],why)),
        evidence('risques','Quelles pistes inscrire au dossier fournisseur comme points à vérifier ?', ['Dépendance envers le prestataire','Économie nette déjà garantie','Reprises possibles en cas de défaut','Coûts éventuels d’un retard'],[0,2,3],['Quelles conséquences dépendent encore des conditions réelles ?','Un prix annoncé inférieur ne tient pas encore compte de la coordination, du transport ou des reprises.'],'La dépendance, les reprises et les retards peuvent occasionner des coûts. Demander les conditions de transport, de stockage, de contrôle et de retour. Vérifier l’exposition au change si la devise du contrat le justifie.')
      ],{skill:'Coûts et risques dans une décision',action:'Choisis un risque. Décris l’événement possible, le coût qui pourrait en découler et la pièce que tu demanderais.'}),
      mission('chaine','Reconstruire la chaîne de valeur',6,'bois','Suis le trajet d’une porte, repère ce qui soutient sa fabrication et prépare les quatre colonnes de ton avis.',[
        ['Trajet d’une porte · schéma de travail','Dans le trajet étudié, on réceptionne les éléments avant d’usiner et d’assembler la porte. La porte terminée est ensuite commercialisée. Après sa vente, l’entreprise peut accompagner le client.'],
        ['Activités de soutien','La politique d’achats organise les relations fournisseurs. Les ressources humaines entretiennent les compétences. La technologie apporte les outils et les procédés. Les infrastructures soutiennent le fonctionnement de l’entreprise.'],
        ['Retour au mandat','Un sous-traitant étranger est annoncé moins cher. La direction souhaite comparer les coûts complets et savoir si garder en interne la capacité à adapter les portes ou à en contrôler la qualité constitue un avantage. Son importance pour les clients reste à vérifier.']
      ],[
        order('flux','Reconstitue le trajet décrit dans le dossier',['Service après-vente','Fabrication et assemblage','Réception des éléments','Commercialisation'],[2,1,3,0],['Commence par ce qui entre dans l’atelier.','Après la fabrication viennent la mise en vente puis l’accompagnement du client.'],'Dans ce trajet, la logistique amont alimente la fabrication, puis la commercialisation et le service après-vente délivrent la valeur au client.'),
        evidence('appuis','Quelles activités soutiennent plusieurs maillons de cette chaîne ?', ['Achats','Assemblage des portes','Ressources humaines','Technologie','Service après-vente','Infrastructures'],[0,2,3,5],['Repère les fonctions utilisées par plusieurs équipes.','Les achats organisent la relation fournisseur. Réceptionner des éléments est une opération de logistique.'],'Achats, ressources humaines, technologie et infrastructures soutiennent l’ensemble. Externaliser la fabrication appelle toujours une organisation des contrôles et de la relation fournisseur.')
      ],{skill:'Chaîne de valeur et choix de périmètre',action:'Pars d’un fait fourni, demande une information, explique son effet possible et indique comment elle pèserait sur ta décision.'})
    ],
    report:{title:'Conseiller la direction', minutes:7, minLength:120, prompts:[
      'Annonce ton choix pour les portes et cite un fait du mandat.',
      'Compare les coûts complets et explique quelle compétence pourrait peser dans la décision.',
      'Précise une vérification, la condition qui ferait évoluer ton choix et comment garder la maîtrise de la qualité.'
    ], checklist:['Je distingue les faits des effets possibles.','Je justifie le choix par les coûts et les compétences.','Je précise une condition et une vérification réalisable.']}
  });
})();
