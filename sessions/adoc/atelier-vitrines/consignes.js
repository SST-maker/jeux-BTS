(() => {
  'use strict';
  const slogans = {
    handover: 'Les élèves de 2e année ont créé les vitrines. Votre classe en choisit une. Chaque binôme y ajoute son slogan.',
    duration: '1re année · 30 min de vote puis 1 h 30 en binôme',
    actions: [
      'Votez pour la vitrine qui attire votre regard, qu’elle présente 3, 4, 5 ou 6 produits.',
      'Ouvrez le PNG remis par le formateur et écrivez deux slogans.',
      'Testez-les avec quatre camarades. Rendez la vitrine avec le slogan choisi.'
    ],
    details: [
      ['0 à 30','Votez sur papier',
       'Le formateur vous montre les vitrines des élèves de 2e année, une par une pendant cinq secondes, puis toutes ensemble.',
       'Ajouter des produits ne donne aucun point en plus. Sans discuter, écrivez un seul numéro et ce que vous avez vu en premier. Donnez votre papier au formateur.',
       'En cas d’égalité, revotez entre les finalistes. Le formateur vous donne le PNG gagnant.'],
      ['30 à 40','Pensez au client',
       'Pourquoi pourrait-il hésiter ? Notez sur votre fiche ce que votre slogan doit lui faire comprendre.'],
      ['40 à 55','Écrivez six slogans de sept mots maximum',
       'Chacun propose trois phrases sur la fiche. Une pour faire sourire, une pour rassurer et une sur le petit budget.',
       'Lisez-les à voix haute. Utilisez les produits et les prix visibles sur la vitrine élue. N’inventez ni réduction ni avantage.'],
      ['55 à 65','Gardez deux idées différentes',
       'Entourez deux phrases faciles à lire en trois secondes. Expliquez sur la fiche pourquoi elles vont bien avec la vitrine.'],
      ['65 à 85','Ajoutez vos slogans',
       'Cliquez sur <strong>Importer la vitrine PNG</strong> et ouvrez le fichier du formateur. La vitrine reste intacte. Vous ajoutez uniquement votre slogan.',
       'Remplissez <strong>Slogan A</strong> et <strong>Slogan B</strong>. Cliquez sur <strong>Comparer</strong>. Vérifiez de loin que le texte et les prix se lisent bien.'],
      ['85 à 100','Faites choisir quatre camarades',
       'Regroupez trois binômes. Chaque binôme a cinq minutes pour son test.',
       'Cliquez sur <strong>Tester 10 s</strong>, puis sur <strong>Voir 10 s</strong> quand les quatre autres sont prêts.',
       'Demandez « A ou B, lequel vous donne envie d’entrer ? » Puis « Quels mots avez-vous retenus ? » Notez les réponses dans <strong>Votes</strong> et sur la fiche.'],
      ['100 à 115','Choisissez le slogan final',
       'En cas d’égalité, aidez-vous des mots retenus. Vous pouvez améliorer la phrase choisie.',
       'Justifiez votre choix avec le résultat du test et un détail de la vitrine.'],
      ['115 à 120','Rendez une seule image',
       'Expliquez votre choix en 30 secondes aux deux autres binômes.',
       'Cliquez sur <strong>Slogan A</strong> ou <strong>Slogan B</strong> pour afficher votre choix, puis sur <strong>Exporter ma vitrine</strong>.',
       'Renommez le PNG avec votre code, par exemple <strong>S07.png</strong>. Rendez le fichier et la fiche au formateur.']
    ]
  };
  const vitrine = {
    handover: 'Vous créez les vitrines. Les élèves de 1re année voteront pour celle qui attire le plus leur regard, puis y ajouteront leur slogan.',
    duration: '2e année · 2 h en binôme',
    actions: [
      'Gardez les 3 cadeaux. Vous pouvez ajouter jusqu’à 3 produits par vitrine, du catalogue ou importés.',
      'Faites sourire avec A et rassurez avec B. Les décors sont libres.',
      'Testez les deux et remettez au formateur un seul PNG sans slogan.'
    ],
    details: [
      ['0 à 10','Gardez les trois cadeaux de départ',
       'Gardez le mug à 12 €, la chaussette à 5 € et la boîte à 3 €. Laissez les prix et le nom Maison Minuit visibles.',
       'Le budget de 15 € s’applique à <strong>chaque article</strong>. Le client n’en achète qu’un. Laissez le cadre pointillé vide pour le slogan des élèves de 1re année. Ce repère disparaît sur l’image finale.',
       'Sur un ancien projet, masquez les anciens slogans avec l’œil dans <strong>Calques</strong>.'],
      ['10 à 25','Choisissez le produit à montrer en premier',
       'Pourquoi le client hésite-t-il ? Sur votre fiche, expliquez quel cadeau vous mettrez en avant et pourquoi. Notez ce que le client doit voir ensuite. Expliquez pourquoi vous gardez les trois cadeaux seuls ou pourquoi vous complétez votre offre.'],
      ['25 à 40','Faites deux croquis',
       'Sur A, surprenez le passant pour le faire sourire. Sur B, rangez les cadeaux pour faciliter son choix.',
       'Sur chaque dessin, placez les 3 à 6 produits et le cadre vide. Ajoutez deux flèches pour montrer où va le regard. Précisez la couleur et la lumière.'],
      ['40 à 75','Créez A puis B',
       '<strong>Prise en main</strong> · Faites glisser les cadeaux dans la vitrine. Tirez sur un coin pour changer la taille. Cliquez sur le fond pour régler les couleurs et la lumière.',
       'Dans <strong>Produits</strong>, cliquez sur un article du catalogue ou sur <strong>Importer un produit</strong>. Pour une image importée, donnez un nom, fixez un prix de 0,01 € à 15 € et cliquez sur <strong>Ajouter</strong>.',
       'Le compteur regroupe les ajouts du catalogue et les imports. Vous avez droit à trois ajouts dans A et trois dans B. À 3 sur 3, retirez un ajout avec la croix pour le remplacer.',
       'Pour une image sans prix, ouvrez <strong>Décors</strong> puis <strong>Importer un décor</strong>. Les décors ne comptent pas parmi les produits.',
       'Changez de rôle à mi-parcours. Vérifiez que chaque prix est lisible.'],
      ['75 à 90','Montrez chaque vitrine cinq secondes',
       'Choisissez deux camarades. Montrez A puis B au premier, B puis A au second.',
       'Sélectionnez la vitrine. Cliquez sur <strong>Présenter</strong>, puis sur <strong>Tester la vitrine</strong> et <strong>Voir 5 s</strong>.',
       'Demandez « Qu’as-tu vu en premier ? Quel prix as-tu retenu ? » Notez les réponses sur votre fiche.'],
      ['90 à 110','Améliorez la meilleure vitrine',
       'Choisissez A ou B en vous appuyant sur une réponse. Corrigez un détail et expliquez pourquoi sur votre fiche.',
       'Vérifiez que le cadre reste vide et que vos noms ne figurent pas sur l’image.'],
      ['110 à 120','Rendez une seule image',
       'Affichez votre choix et cliquez sur <strong>Exporter ma vitrine</strong>. Ouvrez le PNG et vérifiez les prix.',
       'Renommez-le avec votre code, par exemple <strong>V07.png</strong>. Remettez-le au formateur pour le vote des élèves de 1re année. Gardez vos croquis et expliquez votre choix en 30 secondes.']
    ]
  };
  window.NCRConsignesVitrines = year => {
    const brief = year === 1 ? slogans : vitrine;
    return `<div class="nv-brief">
      <div class="nv-order">
        <p class="nv-format">Projet commun aux deux promotions</p>
        <p>${brief.handover}</p>
        <p>Un client cherche un cadeau pour un collègue qu’il connaît à peine. Il a <strong>15 €</strong> pour un seul article.</p>
      </div>
      <p class="nv-start"><strong>${brief.duration}</strong></p>
      <ol class="nv-quick">${brief.actions.map(t=>`<li>${t}</li>`).join('')}</ol>
      <details class="nv-more"><summary>Voir les étapes et les horaires</summary>
        <div class="nv-steps">${brief.details.map(([time,title,...notes])=>`
          <details>
            <summary><span>${time} min</span><strong>${title}</strong></summary>
            <div>${notes.map(t=>`<p>${t}</p>`).join('')}</div>
          </details>`).join('')}
        </div>
      </details>
      <button type="button" class="btn primary" data-act="close">Retour à l’atelier</button>
    </div>`;
  };
})();
