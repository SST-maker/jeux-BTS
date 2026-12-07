(function (root) {
  'use strict';
  root.NCRSession = root.NCRWorkbench.define({
    id:'adoc-1-s12-s13', subject:'ADOC', year:1, theme:'feuille', code:'S12–S13',
    title:'Challenge Feuille Claire', company:'Feuille Claire', role:'Responsable commercial',
    durationLabel:'35 min indicatives',
    intro:'Le magasin prépare sa prochaine mise en avant. Tu as deux décisions à prendre : que changer sur le coffret de thé, et que peut annoncer l’équipe en rayon ?',
    missions:[...root.FCPaquet.missions,...root.FCPrix.missions],
    report:{
      title:'Transmettre ta recommandation commerciale',minutes:5,minLength:120,
      prompts:[
        'Pour la prochaine fabrication, indique ce que tu gardes ou modifies sur le coffret et sur quelle observation tu t’appuies.',
        'Pour la mise en rayon, distingue l’affiche envisagée de l’offre en cours. Donne une consigne que les vendeurs peuvent appliquer.',
        'Défends ta stratégie de prix. Indique les informations à obtenir sur les coûts, les clients et les offres concurrentes avant de décider une baisse.'
      ],
      checklist:['J’appuie mon avis sur des faits tirés de chacun des deux dossiers.',
        'Je distingue ce qui peut être corrigé dès maintenant de ce qui attend une confirmation.',
        'Je justifie ma position sur le prix et je précise les limites des données.']
    }
  });
})(window);
