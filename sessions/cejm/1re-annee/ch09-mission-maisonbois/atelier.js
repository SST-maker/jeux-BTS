/* The shared session runner owns all answers, attempts, notes and exports. */
(function () {
  'use strict';

  const stations = {
    atelier: ['Visite de l’atelier', 'Repérer les ressources'],
    rendement: ['Poste d’usinage', 'Comparer deux cadences'],
    richesse: ['Bureau des comptes', 'Rapprocher les pièces'],
    couts: ['Bureau des méthodes', 'Instruire la comparaison'],
    chaine: ['Table de décision', 'Suivre la commande']
  };
  const spots = [
    ['travail', 'Équipe', 'Observe la personne qui intervient sur le poste.'],
    ['capital', 'Scie', 'Repère l’équipement qui sert à usiner plusieurs pièces successives.'],
    ['ressource', 'Bois', 'Observe ce qui entre dans l’atelier et sera transformé.'],
    ['savoir', 'Geste', 'Regarde ce que l’artisan doit savoir faire pour ajuster la pièce.'],
    ['donnees', 'Relevé', 'Sur un relevé de suivi, quelles informations peut-on consigner ?']
  ];
  const memo = [
    ['fait', 'Fait fourni', 'Quelle information donne la direction ?'],
    ['manque', 'Information à rechercher', 'Que demanderais-tu au sous-traitant ou à l’atelier ?'],
    ['effet', 'Effet possible', 'Quelle conséquence aurait le résultat de cette vérification ?'],
    ['condition', 'Conséquence pour ta décision', 'Dans quel cas garderais-tu ou confierais-tu la fabrication ?']
  ];
  const memoKey = key => 'memo' + key;

  function entry(base) {
    return '<div class="mb-entry">' + base.replace('45 min indicatives', '30 à 40 min indicatives') + '</div>';
  }

  function route(c) {
    return '<details class="mb-route"><summary><span>Parcours du conseiller</span><b>Étape ' +
      (c.index + 1) + ' sur 6</b></summary>' + c.nav() + '</details>';
  }

  function documents(c) {
    const {m, e} = c;
    const read = m.docs.filter((item, i) => c.evidence.has(m.id + '-' + i)).length;
    const tabs = m.docs.map(([label], i) => {
      const seen = c.evidence.has(m.id + '-' + i);
      return c.button('document', '<span class="mb-index">' + String(i + 1).padStart(2,'0') +
        '</span><b>' + e(label) + '</b><span class="mb-doc-state">' +
        (seen ? 'Lu' : 'Ouvrir') + '</span>',
        'data-index="' + i + '" aria-controls="document-text" aria-expanded="' + (c.openDocument === i) + '"',
        'mb-doc-button');
    }).join('');
    const doc = m.docs[c.openDocument];
    const pinned = c.pins.has(m.id + '-' + c.openDocument);
    const detail = doc
      ? '<div class="mb-paper" id="document-text"><h3>' + e(doc[0]) + '</h3><p>' + e(doc[1]) +
        '</p>' + c.button('pin-document', pinned ? 'Retirer du carnet' : 'Épingler au carnet',
          'aria-pressed="' + pinned + '"', 'mb-pin') + '</div>'
      : '<div id="document-text"></div>';
    return '<aside class="mb-docs" id="mission-evidence" aria-label="Dossier documentaire">' +
      '<div class="mb-doc-title"><h2>Pièces à examiner</h2><span>' + read + ' / ' + m.docs.length + '</span></div>' +
      '<div class="mb-doc-list">' + tabs + '</div>' + detail + '</aside>';
  }

  function spotBoard(c) {
    const id = c.work.spot;
    const selected = spots.find(s => s[0] === id);
    const markers = spots.map(([key, label], i) =>
      '<button type="button" class="mb-spot mb-spot-' + key + '" data-bois="spot" data-key="' + key +
      '" aria-label="Observer le repère ' + (i + 1) + ' · ' + label + '" aria-pressed="' + (key === id) +
      '"><span>' + (i + 1) + '</span><b>' + label + '</b></button>').join('');
    return '<figure class="mb-figure"><div class="mb-plan"><img src="./atelier.webp" alt="Atelier de menuiserie en coupe avec le bois, la machine et le poste de travail de l’artisan">' +
      markers + '</div><figcaption id="mb-spot-caption" tabindex="-1">' + (selected
        ? '<b>' + selected[1] + '</b> ' + selected[2] + ' <a href="#q-' + selected[0] + '">Classer cet élément</a>'
        : 'Explore les cinq repères de la vue d’atelier, puis attribue à chaque élément son rôle dans la production.') +
      '</figcaption></figure>';
  }

  function speedBench(c) {
    const after = c.work.machine === 'apres';
    const toggles = [['avant', 'Avant'], ['apres', 'Avec la machine']].map(([id, label]) =>
      '<button type="button" data-bois="machine" data-key="' + id + '" aria-pressed="' +
      ((after ? 'apres' : 'avant') === id) + '">' + label + '</button>').join('');
    return '<section class="mb-machine" aria-label="Comparaison du temps d’usinage"><div class="mb-machine-top">' +
      '<h3>Une même opération</h3><div class="mb-switch" aria-label="Configuration du poste">' + toggles +
      '</div></div><div class="mb-duration' + (after ? ' mb-half' : '') +
      '" role="img" aria-label="' + (after ? 'La durée représente la moitié de la durée initiale.' : 'La durée initiale sert de référence.') +
      '"><div></div></div><p><strong>' + (after ? 'Durée divisée par deux' : 'Durée de référence') +
      '</strong> · temps pour usiner une même pièce</p></section>';
  }

  function parseValue(value) {
    return window.NCRCore.numeric(value);
  }

  function simulationResult(work) {
    const pieces = parseValue(work.simPieces);
    const hours = parseValue(work.simHours);
    if (!Number.isSafeInteger(pieces) || pieces < 0 || hours === null || hours <= 0) return null;
    const quotient = pieces / hours;
    if (!Number.isFinite(quotient) || quotient > Number.MAX_SAFE_INTEGER / 100) return null;
    return Math.round((quotient + Number.EPSILON) * 100) / 100;
  }

  const decimal = n => n.toLocaleString('fr-FR',{maximumFractionDigits:2});

  function verifySimulation(c, solution) {
    const w = c.work, expected = simulationResult(w);
    if (expected === null) {
      w.simNotice = 'Le nombre de pièces conformes doit être un entier, éventuellement zéro. La durée en heures doit être supérieure à zéro. Utilise des valeurs que tu peux comparer au centième.';
      return '#mb-sim-notice';
    }
    if (w.simValid === 'oui') return '#mb-sim-notice';
    const guess = parseValue(w.simValue);
    if (solution) {
      if (Number(w.simTries || 0) < 2) return null;
      w.simValue = decimal(expected);
      w.simGuided = 'oui';
    } else {
      if (guess === null || guess < 0) {
        w.simNotice = 'Saisis ton résultat en pièces conformes par heure, arrondi au centième.';
        return '#mb-sim-notice';
      }
      w.simTries = String(Number(w.simTries || 0) + 1);
      if (!w.simFirst) {
        w.simFirst = w.simValue;
        w.simFirstTerms = w.simPieces + ' pièces en ' + w.simHours + ' h';
        w.simFirstExpected = decimal(expected);
        w.simFirstCorrect = Math.abs(guess - expected) < 0.005 ? 'oui' : 'non';
      }
      if (Math.abs(guess - expected) >= 0.005) {
        w.simNotice = 'Reprends ta division et vérifie l’arrondi au centième. Tes deux données sont conservées.';
        return '#mb-sim-notice';
      }
    }
    w.simValid = 'oui';
    w.simNotice = (solution ? 'Correction consultée. ' : 'Calcul vérifié. ') + w.simPieces + ' pièces conformes ÷ ' +
      w.simHours + ' h ≈ ' + decimal(expected) + ' pièces conformes/h. Ce résultat vaut pour ton essai.';
    return '#mb-sim-notice';
  }

  function simulation(c, done) {
    const w = c.work;
    const config = [
      ['mb-pieces','simPieces','Pièces conformes','numeric'],
      ['mb-heures','simHours','Heures travaillées','decimal'],
      ['mb-productivite','simValue','Pièces conformes/h','decimal']
    ];
    const hints = [
      'Mets au numérateur la quantité que tu as choisie. Au dénominateur, utilise les heures de ton essai.',
      'Divise le nombre de pièces conformes par les heures travaillées. Arrondis au centième uniquement à la fin.'
    ];
    const count = Number(w.simHints || 0);
    return '<section class="mb-sandbox" aria-labelledby="mb-sim-title"><h3 id="mb-sim-title">Essai sur tes propres valeurs</h3>' +
      '<p>Choisis un nombre de pièces conformes et une durée de travail. Calcule la productivité horaire au centième avec ces hypothèses personnelles. Les relevés de MaisonBois restent à demander.</p>' +
      '<div class="mb-sandbox-fields">' + config.map(([id,key,label,mode]) =>
        '<label for="' + id + '">' + label + '<input type="text" inputmode="' + mode + '" id="' + id +
        '" data-simulation="' + key + '" maxlength="16" autocomplete="off" value="' + c.e(w[key] || '') + '"' + (done ? ' readonly' : '') + '></label>').join('') +
      '</div><div class="mb-sim-actions">' + (done ? '' :
        '<button class="ghost" type="button" data-bois="calculate">Vérifier mon calcul</button>' +
        (count < hints.length && w.simValid !== 'oui' ? '<button type="button" class="text-link" data-bois="mathHint">Indice de calcul ' + (count + 1) + '</button>' : '') +
        (Number(w.simTries || 0) >= 2 && w.simValid !== 'oui' ? '<button type="button" class="text-link" data-bois="mathSolution">Voir la division corrigée</button>' : '')) +
      '</div>' + (count ? '<ol class="hint-list">' + hints.slice(0,count).map(h => '<li>' + h + '</li>').join('') + '</ol>' : '') +
      '<p role="status" id="mb-sim-notice" tabindex="-1">' + c.e(w.simNotice || '') + '</p></section>';
  }

  function assessment(game,state,work) {
    const practice = {id:'essaiPratique',type:'numeric',label:'Calculer une productivité sur mes propres hypothèses',
      answer:simulationResult(work), unit:'pièces conformes/h',
      expectedLabel:work.simFirstExpected ? work.simFirstExpected + ' pièces conformes/h pour ' + work.simFirstTerms : undefined,
      explanation:work.simNotice ||
      'Divise la quantité conforme par les heures travaillées et indique ton unité.'};
    const missions = game.missions.map(m => m.id === 'rendement' ? {...m, questions:[...m.questions,practice]} : m);
    const a = {value:work.simValue || '', firstValue:work.simFirst || '', firstCorrect:work.simFirstCorrect === 'oui',
      attempts:Number(work.simTries || 0), hintUsed:Number(work.simHints || 0) > 0, solutionUsed:work.simGuided === 'oui',
      status:work.simValid === 'oui' ? (work.simGuided === 'oui' ? 'guided' : 'valid') : 'pending'};
    return {game:{...game,missions},state:{...state,answers:{...state.answers,essaiPratique:a}}};
  }

  function detailText(c) {
    const w = c.work;
    return ['Hypothèses posées par l’élève : ' + w.simPieces + ' pièces conformes en ' + w.simHours + ' h.',
      'Première réponse : ' + w.simFirst + ' pièces conformes/h (' + w.simFirstTerms + ').',
      w.simNotice, (w.simTries || 0) + ' essai(s) · ' + (w.simHints || 0) + ' indice(s) · correction consultée : ' + (w.simGuided || 'non')];
  }

  function accounts(c) {
    const fields = c.m.questions.filter(q => ['production','intermediaires','va'].includes(q.id));
    const equation = fields.map((q, i) => (i ? '<span class="mb-operator" aria-hidden="true">' +
      (i === 1 ? '−' : '=') + '</span>' : '') + c.field(q)).join('');
    return '<div class="mb-equation">' + equation + '</div>' +
      c.m.questions.filter(q => !fields.includes(q)).map(q => c.field(q)).join('');
  }

  function memoFields(c, done) {
    return '<fieldset class="mb-memo"><legend>Ta grille de décision</legend><p>Choisis un enjeu pour MaisonBois. Suis-le du fait de départ jusqu’à ta décision.</p>' +
      '<div>' + memo.map(([key,label,help]) =>
        '<label for="memo-' + key + '"><b>' + label + '</b><span>' + help +
        '</span><textarea id="memo-' + key + '" data-memo="' + key + '" rows="3" maxlength="240"' +
        (done ? ' readonly' : '') + '>' + c.e(c.work[memoKey(key)] || '') + '</textarea></label>').join('') +
      '</div></fieldset>';
  }

  function costMatrix(c, changed) {
    const axes = ['Fixe et direct','Fixe et indirect','Variable et direct','Variable et indirect'];
    const placed = new Map(axes.map(label => [label, []]));
    for (const q of c.m.questions.filter(item => ['loyer','bois'].includes(item.id))) {
      const value = changed && changed.dataset.question === q.id ? changed.value : c.valueOf(q);
      const label = q.options.find(option => option.id === value)?.label;
      if (placed.has(label)) placed.get(label).push(q.id === 'loyer' ? 'Loyer' : 'Bois');
    }
    return axes.map(label => {
      const costs = placed.get(label);
      return '<div><b>' + label + '</b><span>' + (costs.length ? costs.join(' · ') : '—') + '</span></div>';
    }).join('');
  }

  function board(c, done) {
    const id = c.m.id;
    const fields = c.m.questions.map(q => c.field(q)).join('');
    if (id === 'atelier') return spotBoard(c) + '<div class="mb-ledger">' + fields + '</div>';
    if (id === 'rendement') return speedBench(c) + '<div class="mb-calc-sheet">' + fields + '</div>' + simulation(c, done);
    if (id === 'richesse') return '<div class="mb-account-sheet">' + accounts(c) + '</div>';
    if (id === 'couts') {
      const [rent, material, ...remaining] = c.m.questions;
      return '<div class="mb-cost-sheet">' + c.field(rent) + c.field(material) +
        '<section class="mb-cross"><h3>Ton classement des deux postes</h3><div id="mb-matrix" aria-live="polite">' +
        costMatrix(c) + '</div></section>' + remaining.map(q => c.field(q)).join('') + '</div>';
    }
    return '<div class="mb-flow">' + fields + '</div>' + memoFields(c, done);
  }

  function render(c) {
    const {game, m, e} = c;
    const done = window.NCRCore.missionDone(m, c.state);
    const station = stations[m.id];
    const viewed = m.docs.every((_, i) => c.evidence.has(m.id + '-' + i));
    const next = c.index < game.missions.length - 1;
    const action = done
      ? c.button(next ? 'next' : 'report', next ? 'Passer au poste suivant' : 'Rédiger ma recommandation')
      : '<button type="submit" class="btn">Vérifier mon travail</button>';
    const note = m.id === 'chaine' ? '' :
      '<div class="mb-note"><label for="mission-note">Ta note de conseiller</label><p>' + e(m.action) +
      '</p><textarea id="mission-note" maxlength="650" rows="3"' + (done ? ' readonly' : '') + '>' +
      e(c.notes[m.id] || '') + '</textarea></div>';
    return '<article class="mb-work mb-' + m.id + '">' + route(c) +
      '<header class="mb-head"><p class="mb-eyebrow">MaisonBois <span> / </span> ' + e(station[0]) +
      '</p><h1 id="session-heading" tabindex="-1">' + e(m.title) + '</h1><p>' + e(m.brief) +
      '</p></header><div class="mb-bench">' + documents(c) +
      '<form id="mission-form" class="mb-sheet" tabindex="-1"><div id="working-scene" tabindex="-1">' +
      '<div class="mb-sheet-title"><h2>' + e(station[1]) + '</h2><span>' + e(m.minutes) + ' min</span></div>' +
      (viewed ? board(c, done) + note : '<div class="mb-wait"><b>Ouvre les pièces du dossier</b><p>Tu y trouveras les éléments pour travailler à ce poste.</p></div>') +
      '</div><p id="mission-message" class="form-message" role="status">' + e(c.message) +
      '</p><div class="session-actions">' + (viewed ? action : '') + '</div></form></div></article>';
  }

  function act(c, data) {
    if (c.m.id === 'rendement' && !window.NCRCore.missionDone(c.m, c.state)) {
      if (data.bois === 'calculate' || data.bois === 'mathSolution') return verifySimulation(c, data.bois === 'mathSolution');
      if (data.bois === 'mathHint') {
        c.work.simHints = String(Math.min(2, Number(c.work.simHints || 0) + 1));
        return '#mb-productivite';
      }
    }
    if (data.bois === 'spot' && spots.some(s => s[0] === data.key)) {
      c.work.spot = data.key;
      return '[data-bois="spot"][data-key="' + data.key + '"]';
    }
    if (data.bois === 'machine' && ['avant','apres'].includes(data.key)) {
      c.work.machine = data.key;
      return '[data-bois="machine"][data-key="' + data.key + '"]';
    }
    return null;
  }

  function recordInput(c, target) {
    if (c.m.id === 'couts' && ['loyer','bois'].includes(target.dataset.question)) {
      const matrix = document.getElementById('mb-matrix');
      if (matrix) matrix.innerHTML = costMatrix(c,target);
      return false;
    }
    const metric = target.dataset.simulation;
    if (c.m.id === 'rendement' && ['simPieces','simHours','simValue'].includes(metric)) {
      c.work[metric] = target.value.slice(0,16);
      c.work.simValid = '';
      c.work.simNotice = '';
      const notice = document.getElementById('mb-sim-notice');
      if (notice) notice.textContent = '';
      return true;
    }
    const key = target.dataset.memo;
    if (c.m.id !== 'chaine' || !memo.some(item => item[0] === key)) return false;
    c.work[memoKey(key)] = target.value.slice(0,240);
    return true;
  }

  function requirement(c) {
    if (c.m.id === 'rendement' && c.work.simValid !== 'oui') {
      document.getElementById('mb-pieces')?.focus();
      return 'Dans l’essai sur tes propres valeurs, saisis tes deux hypothèses et vérifie ta productivité.';
    }
    if (c.m.id !== 'chaine') return '';
    const missing = memo.find(([key]) => !c.work[memoKey(key)]?.trim());
    if (missing) {
      document.getElementById('memo-' + missing[0])?.focus();
      return 'Complète la case « ' + missing[1] + ' » dans ta grille de décision.';
    }
    return '';
  }

  function writtenTrace(work, id) {
    if (id !== 'chaine') return '';
    return memo.filter(([key]) => work[memoKey(key)]?.trim()).map(([key,label]) => label + ' — ' + work[memoKey(key)]).join('\n');
  }

  function report(c, base) {
    const journal = '<details class="mb-journal"><summary>Relire mes notes et ma grille de décision</summary>' +
      c.game.missions.map(m => '<section><h3>' + c.e(m.title) + '</h3><p>' +
        c.e(c.notes[m.id] || writtenTrace(c.work,m.id)) + '</p></section>').join('') + '</details>';
    return '<div class="mb-report">' + base.replace('<label for="report-text">', journal + '<label for="report-text">') + '</div>';
  }

  function afterFeedback() {
    return '<details class="mb-review"><summary>Comparer mon avis avec un exemple argumenté</summary>' +
      '<p>Le prix proposé est inférieur. Avant de confier les portes au prestataire, je demanderais un coût complet livré et des essais de qualité et de délai. Je vérifierais aussi si nos clients tiennent aux adaptations réalisées en atelier.</p>' +
      '<p>Si cette compétence fait la différence, je conserverais sa maîtrise. Si le produit peut être standardisé et que les essais et le coût complet sont favorables, je proposerais un essai encadré, avec des critères de réception et une possibilité de retour en interne.</p>' +
      '<p>Une autre recommandation peut se défendre. Relis les preuves que tu as mobilisées, les hypothèses que tu as posées et les conditions qui te feraient changer d’avis.</p></details>';
  }

  window.NCRMaisonBois = {entry, render, act, recordInput, requirement, writtenTrace, report, afterFeedback, assessment, detailText, detailLabel:'Mon essai de productivité'};
})();
