const {choice,evidence,order,mission,define} = NCRWorkbench;
window.NCRSession = define({
  id:'adoc-2-s07', year:2, subject:'ADOC', code:'S07', company:'Mobile Local', theme:'commerce',
  title:'Opération Conversion', role:'Équipe Mobile Local',
  intro:'Tu rejoins l’équipe de Mobile Local. Ta première cliente cherche un téléphone pour se guider à pied. Accompagne-la du site au comptoir, puis passe côté marchand pour réparer la boutique.',
  dossier:[
  [
    "Note de mission · Mobile Local",
    "Mobile Local veut améliorer la continuité entre son site et sa boutique. Le responsable a repéré des obstacles qui peuvent gêner le choix avant même le paiement. Vous préparez une revue du parcours en distinguant modèle commercial, chemin du client et techniques de suggestion d’offre. Proposer deux corrections prioritaires et expliquer leur effet attendu."
  ],
  [
    "Relevé commercial · données de travail",
    "Cas fictif Mobile Local possède un magasin et un site. Le site impose un compte avant d’afficher les frais de livraison ; les fiches n’indiquent pas la compatibilité. Une cliente compare en ligne puis achète en magasin. Le site propose une coque avec le téléphone et un téléphone de gamme supérieure."
  ],
  [
    "Message du service clients",
    "Une cliente demande si la coque proposée convient à son téléphone. Une autre abandonne lorsqu’elle découvre les frais après avoir créé un compte. Le vendeur reçoit aussi des personnes venues essayer un modèle déjà comparé en ligne. Le manager souhaite que les frais et les compatibilités soient connus assez tôt.\nIl ne demande pas de supprimer les propositions complémentaires, mais de les rendre pertinentes et compréhensibles."
  ]
],
  missions:[
    mission('canaux','Rejouer le trajet de la cliente',7,'shop','Passe de la fiche en ligne au comptoir. Qualifie le modèle du commerçant et le parcours observé.',[
      ['Circuit client','Une cliente compare un modèle en ligne, vient l’essayer et achète dans le magasin Mobile Local.'],
      ['Réseau de vente','Mobile Local vend sur son site et dans son magasin.']
    ],[
      choice('modele','Modèle commercial',['Pure player','Click and mortar','Commerce physique seul'],1,['Compte les canaux de vente.','L’enseigne combine commerce physique et numérique.'],'Click and mortar désigne la présence commerciale en ligne et en magasin.'),
      order('trajet','Trajet observé',['Achat en magasin','Comparaison sur le site','Essai en boutique'],[1,2,0],['Cherche le premier contact.','Le parcours démarre sur le web et finit en magasin.'],'La comparaison en ligne suivie d’un achat physique relève du web-to-store.'),
      choice('sens','Nom du parcours',['Showrooming','Web-to-store','Achat exclusivement en ligne'],1,['Regarde le sens du trajet.','La cliente part du site vers le magasin.'],'Web-to-store : recherche ou comparaison sur le web, puis visite ou achat en magasin.')
    ],{skill:'Modèle et parcours omnicanal',action:'Distingue les canaux de l’enseigne du trajet d’une cliente.'}),
    mission('offre','Recomposer les suggestions',8,'shop','Ouvre la fiche et le comparateur. Attribue le bon rôle à chaque suggestion et initialise la règle de compatibilité.',[
      ['Fiche produit','La boutique suggère une coque pour accompagner le téléphone et un téléphone de gamme supérieure.'],
      ['Ticket support','Une cliente demande si la coque convient à son modèle. La fiche actuelle ne le précise pas.']
    ],[
      choice('coque','Rôle de la coque',['Montée en gamme','Vente complémentaire','Réduction du prix'],1,['La coque s’ajoute au téléphone.','Le terme est cross-selling.'],'Un accessoire ajouté relève du cross-selling, sous réserve de compatibilité.'),
      choice('premium','Rôle du modèle supérieur',['Vente complémentaire','Montée en gamme'],1,['Ce modèle remplace-t-il ou complète-t-il le premier ?','Le terme est up-selling.'],'Le téléphone supérieur est une alternative de montée en gamme.'),
      choice('filtre','Règle de recommandation à enregistrer',['Afficher toute coque sans vérifier','Afficher les coques compatibles avec le modèle','Supprimer aussi les téléphones supérieurs'],1,['Préserve les recommandations prévues dans le dossier.','La compatibilité détermine la pertinence du complément.'],'Le filtre de compatibilité protège le choix tout en conservant le cross-selling.')
    ],{skill:'Cross-selling et up-selling',action:'Vérifie si la proposition complète le produit ou remplace le modèle.'}),
    mission('tunnel','Enquêter sur la livraison',8,'shop','Ajoute le téléphone au panier et parcours les écrans. Réorganise les cinq étapes du parcours de référence.',[
      ['Audit du site','L’ancienne version impose le compte avant d’afficher les frais. Une cliente découvre les frais après avoir créé son compte et abandonne.'],
      ['Recette à livrer','Le tunnel de référence distingue panier, compte, livraison, validation et paiement. Les conditions doivent être visibles assez tôt.']
    ],[
      order('etapes','Reconstitue le parcours de référence de Mobile Local',['Paiement','Livraison','Panier','Validation','Compte'],[2,4,1,3,0],['Le panier ouvre le tunnel et le paiement le clôt.','Le compte et la livraison précèdent la validation finale.'],'Parcours de référence : panier, compte, livraison, validation, paiement. L’annonce des conditions peut être affichée dès le panier.')
    ],{skill:'Tunnel et transparence',action:'Sépare l’ordre des écrans du moment où le client reçoit les informations.'}),
    mission('patch','Modifier la boutique et retester',7,'shop','Repère les deux irritants, dépose tes modifications, puis vérifie la fiche et le panier en mode corrigé.',[
      ['Demande du manager','Rendre les compatibilités et les conditions de livraison visibles tôt. Ne pas supprimer les suggestions utiles.'],
      ['Protocole de recette','Contrôler la compatibilité avant ajout de la coque. Vérifier que les modalités de livraison sont accessibles avant le compte. Le dossier ne fixe ni tarif ni délai chiffré.']
    ],[
      evidence('correctifs','Modifications à appliquer',['Afficher compatibilité et modèle sur la fiche','Reporter les frais après le paiement','Rendre les frais ou leurs modalités et les délais visibles dès le panier','Supprimer tout renvoi vers le magasin'],[0,2],['Observe où naît chaque incertitude.','La fiche et le panier sont les deux surfaces à corriger.'],'La fiche aide à choisir. Les modalités de livraison visibles avant le compte évitent la surprise tardive.')
    ],{skill:'Corrections d’e-marchandisage',action:'Place chaque information sur l’écran où le client doit prendre sa décision.'}),
    mission('mesure','Préparer la recette de livraison',7,'shop','Compare avant et après. Sélectionne les observations à suivre et classe les leviers de visibilité.',[
      ['Contrôle après modification','Relire la fiche, tester l’accès aux modalités depuis le panier et vérifier la continuité avec les informations en magasin.'],
      ['Mesure','Aucun gain de conversion n’a été mesuré dans ce dossier. Le site peut suivre les abandons par étape et les demandes de compatibilité.']
    ],[
      evidence('indicateurs','Indicateurs à suivre',['Abandons entre le panier et le compte pour mesurer le départ décrit par la cliente','Gain de conversion garanti','Demandes de compatibilité','Comparaison par étape avant et après, à périmètre comparable','Abandons à l’écran de livraison, rapportés aux visites ayant atteint cet écran'],[2,3,4],['Choisis des observations mesurables.','Le dossier ne garantit aucune hausse.'],'La cliente du dossier quitte le site à la livraison, après le compte. Suis les abandons parmi les visites ayant atteint cet écran et les demandes de compatibilité. Un témoignage explique ce départ individuel. Les autres causes restent à vérifier.'),
      choice('visibilite','Moteur et filtres internes',['Aident à trouver dans la boutique','Attirent depuis les moteurs externes'],0,['Où ces outils sont-ils utilisés ?','SEO et SEA traitent l’accès depuis les moteurs externes.'],'Navigation, recherche et filtres facilitent le choix sur le site. SEO et SEA relèvent de l’acquisition depuis les moteurs.')
    ],{skill:'Recette et mesure des effets',action:'Décris l’effet attendu, puis propose un indicateur qui permet de le vérifier.'})
  ],
  report:{title:'Demande de modification à Mobile Local',minLength:140,
    prompts:['Où la cliente a-t-elle hésité ou abandonné ? Appuie-toi sur tes essais.','Qu’as-tu changé sur la fiche et dans le panier ? Si tu proposes un autre ordre des étapes, décris-le et justifie-le. Ta proposition sera discutée avec le formateur.','Que suivrais-tu après ces changements ? Comment le magasin complète-t-il le site ?'],
    checklist:['Je localise les deux irritants dans le parcours.','Je distingue complément et montée en gamme.','Je propose une mesure sans promettre un gain.']}
});
