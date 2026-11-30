const {choice,number,evidence,mission,define} = NCRWorkbench;
const periods = ['Janvier','Février','Mars'];
const allocation = [
  ['dette','Dette de décembre · 1 500 €',0],
  ['jan1','Achats de janvier · 50 % comptant',0],
  ['jan2','Achats de janvier · 50 % reporté',1],
  ['fev1','Achats de février · 50 % comptant',1],
  ['fev2','Achats de février · 50 % reporté',2]
];
window.NCRSession = define({
  id:'go-2-s13',year:2,subject:'GO',code:'S13',company:'Équipement Local',theme:'finance',
  title:'Cash Control',role:'Assistant de gestion',
  intro:'La direction te demande une solution pour février. À ton bureau, tu disposes des pièces fournisseurs et des prévisions de règlement. Quel diagnostic peux-tu défendre ?',
  allocation, periods,
  releve:{
    detteDecembre:1500,achatsJanvier:3600,achatsFevrier:4320,partComptant:0.5,
    tvaJanvier:300,tvaFevrier:400,chargesJanvier:1000,chargesFevrier:1000,
    encaissementsJanvier:4800,encaissementsFevrier:6000,ouvertureJanvier:500
  },
  missions:[
    mission('dates','Dater les règlements',7,'finance','Ouvre une pièce, sélectionne un talon, puis place-le dans le mois où l’argent doit sortir.',[
      ['Conditions fournisseurs','Achats TTC janvier 3 600 €, février 4 320 €. Pour chaque facture, 50 % comptant et 50 % le mois suivant.'],
      ['Dette antérieure','1 500 € d’achats de décembre sont à régler en janvier.']
    ],allocation.map(([id,label,month])=>choice(id,label,periods,month,['Distingue mois de la facture et mois du paiement.','La dette antérieure est due en janvier. Une moitié comptant reste dans le mois d’achat.'],'Ce montant est à régler en '+periods[month].toLowerCase()+'.')),
    {skill:'Échéances fournisseurs',action:'Place chaque moitié et la dette antérieure sur une chronologie de règlements.'}),
    mission('fournisseurs','Reconstituer les paiements fournisseurs',8,'finance','Montants TTC et conditions de règlement sont sur les pièces. Reconstitue les versements de janvier et février et le report après février.',[
      ['Pièces d’achat','Achats TTC de 3 600 € et 4 320 €. Le règlement est partagé en deux moitiés égales. La dette de décembre est distincte.']
    ],[
      number('moitieJan','Montant d’une moitié de janvier',1800,'€',['Calcule 50 % du TTC de janvier.','3 600 ÷ 2.'],'Une moitié de 3 600 € fait 1 800 €.'),
      number('moitieFev','Montant d’une moitié de février',2160,'€',['Calcule 50 % du TTC de février.','4 320 ÷ 2.'],'Une moitié de 4 320 € fait 2 160 €.'),
      number('regJan','Règlements fournisseurs de janvier',3300,'€',['Janvier inclut une dette antérieure.','Additionne 1 500 € et la moitié de janvier.'],'1 500 + 1 800 = 3 300 €.'),
      number('regFev','Règlements fournisseurs de février',3960,'€',['Février reprend une moitié de janvier.','Additionne 1 800 € et la moitié de février.'],'1 800 + 2 160 = 3 960 €.'),
      number('mars','Engagement fournisseurs à suivre en mars',2160,'€',['Le budget s’arrête en février, pas les dettes.','Il reste une moitié de février.'],'2 160 € restent à payer en mars.')
    ],{skill:'Règlements et reports',action:'Somme les montants à payer dans le mois et maintiens le report de mars.'}),
    mission('sorties','Pointer les décaissements',8,'finance','Effectue les sorties mois par mois. Garde les fournisseurs, la TVA et les autres charges sur des lignes séparées.',[
      ['Autres sorties','TVA à payer : 300 € en janvier et 400 € en février. Autres charges payées : 1 000 € par mois. Ne les compte pas une seconde fois dans les règlements fournisseurs.']
    ],[
      number('sortJan','Décaissements de janvier',4600,'€',['Trois postes sont payés en janvier.','3 300 + 300 + 1 000.'],'Décaissements de janvier : 4 600 €.'),
      number('sortFev','Décaissements de février',5360,'€',['Trois postes sont payés en février.','3 960 + 400 + 1 000.'],'Décaissements de février : 5 360 €.')
    ],{headers:['Poste','Janvier','Février'], rows:[['Règlements fournisseurs','3 300 €','3 960 €'],['TVA payée','300 €','400 €'],['Autres charges','1 000 €','1 000 €'],['Total payé','sortJan','sortFev']],skill:'Budget des décaissements',action:'Vérifie que chaque sortie figure une seule fois dans le bon mois.'}),
    mission('soldes','Boucler les deux mois',7,'finance','Complète le tableau de pilotage. Vérifie le report de janvier vers février et compare les soldes au diagnostic de la direction.',[
      ['Banque et encaissements','Trésorerie initiale de janvier : 500 €. Encaissements prévus : 4 800 € en janvier et 6 000 € en février.'],
      ['Relation utile','Solde de fin = solde de début + encaissements − décaissements. Le solde de fin d’un mois est le solde de début du mois suivant.']
    ],[
      number('finJan','Trésorerie de fin janvier',700,'€',['Démarre avec 500 €.','500 + 4 800 − 4 600.'],'Janvier se termine avec un solde prévisionnel positif de 700 €.'),
      number('debutFev','Trésorerie de début février',700,'€',['Ce solde vient de janvier.','Reporte intégralement la fin de janvier.'],'La fin de janvier devient le début de février : 700 €.'),
      number('finFev','Trésorerie de fin février',1340,'€',['Additionne l’encaissement au solde reporté, puis retire les paiements.','700 + 6 000 − 5 360.'],'Février se termine avec un solde prévisionnel positif de 1 340 €.')
    ],{headers:['Poste','Janvier','Février'],rows:[['Début','500 €','debutFev'],['Encaissements','4 800 €','6 000 €'],['Décaissements','4 600 €','5 360 €'],['Fin','finJan','finFev']],skill:'Trésorerie et solde reporté',action:'Reporte le solde de fin de janvier, puis recalcule la fin de février.'}),
    mission('alerte','Statuer sur l’alerte de février',7,'finance','Rapproche le message de la direction de tes deux soldes de clôture. Rends ton avis et choisis les échéances à surveiller.',[
      ['Message de direction','La direction suppose un déficit en février avant vérification. Aucun investissement ni prélèvement supplémentaire n’est prévu dans la simulation.'],
      ['Nature des données','Les encaissements sont prévisionnels. Des écarts de dates ou de montant font partie des risques à suivre.']
    ],[
      choice('diagnostic','Diagnostic selon le budget calculé',['Déficit en février','Solde positif les deux mois','Déficit à créer pour équilibrer le rapport','Solde négatif les deux mois'],1,['Vérifie le signe, mois par mois.','700 € et 1 340 € sont positifs.'],'Aucun déficit n’apparaît dans les données. Le résultat ne justifie pas de dépense supplémentaire ni de financement immédiat.'),
      evidence('surveillance','Suivi à transmettre',['Échéances réelles des clients et fournisseurs','Écarts entre prévisions et règlements','Nouvelle charge non documentée','Report fournisseurs de mars'],[0,1,3],['Choisis ce qui peut modifier la prévision.','Garde les engagements connus et écarte la charge inventée.'],'Surveiller les dates et les écarts, puis préparer le report de 2 160 € en mars.')
    ],{skill:'Diagnostic et suivi de trésorerie',action:'Justifie la décision par les soldes et distingue prévision et constat bancaire.'})
  ],
  report:{title:'Recommandation à Équipement Local',minLength:140,
    prompts:['Règlements et décaissements par mois','Soldes, report et diagnostic sur l’alerte','Échéances à suivre et conduite si l’hypothèse change'],
    checklist:['Je présente les deux soldes et le report.','Je réponds à l’alerte avec les données du dossier.','Je précise le suivi à maintenir.']}
});
