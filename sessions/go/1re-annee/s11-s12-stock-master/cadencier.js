/* Fixed weekly arrivals in the Matériaux Local case. The annual Wilson lot is independent. */
(function (root) {
  'use strict';

  const {number, choice, mission} = root.NCRWorkbench;
  const initial = 150;
  const sales = [120, 140, 100];
  const safetyPercent = 10;

  function quantity(id, label, answer, hints, explanation) {
    return {...number(id, label, answer, 'u.', hints, explanation), tolerance:0};
  }

  const first = mission('cadSemaineUne', 'Préparer la première réception', 6, 'cadencier',
    'Le camion passe en fin de semaine. Utilise le relevé de réserve et les prévisions pour préparer sa première livraison.', [
      ['Relevé de réserve', 'Le comptage d’ouverture de S1 indique 150 unités. Les sorties prévues sont de 120 unités en S1, 140 en S2 et 100 en S3.'],
      ['Accord de livraison', 'Le fournisseur livre en fin de semaine, après les ventes. Le stock de clôture doit couvrir les ventes prévues de la semaine suivante avec une marge de sécurité de 10 %. La quantité livrée peut varier à chaque passage.']
    ], [
      quantity('cadAvantUn', 'Stock S1 avant le camion', 30,
        ['À quel moment les ventes de S1 sortent-elles de la réserve ?', 'Pars du comptage initial et retire les ventes prévues en S1.'],
        'En fin de S1, il reste 150 − 120 = 30 unités juste avant la réception.'),
      quantity('cadCibleUn', 'Cible de clôture S1', 154,
        ['Le camion de fin de S1 prépare la semaine suivante.', 'Multiplie les ventes prévues en S2 par 1,10 pour constituer la réserve demandée.'],
        'La cible de S1 repose sur les ventes de S2 et leur sécurité : 140 × 1,10 = 154 unités.'),
      quantity('cadRecuUn', 'Livraison à recevoir en S1', 124,
        ['Une partie des unités nécessaires se trouve encore dans la réserve.', 'Retire le stock avant le camion de la cible de clôture.'],
        'Le fournisseur complète la réserve : 154 − 30 = 124 unités à recevoir. La clôture de S1 est de 30 + 124 = 154 unités.')
    ], {skill:'Dimensionner la réception de fin de semaine',action:'Distingue le stock cible du complément à recevoir.'});

  const second = mission('cadSemaineDeux', 'Assurer le relais de la deuxième semaine', 8, 'cadencier',
    'Reporte la clôture de S1, ajuste la deuxième livraison, puis indique au fournisseur ce que tu peux engager pour S3.', [
      ['Bulletin des ventes', 'Les prévisions restent de 140 unités pour S2 et 100 pour S3. Aucune prévision de ventes n’a été communiquée pour S4.'],
      ['Consigne du responsable', 'Les passages du fournisseur restent fixés en fin de semaine. À chaque clôture, contrôler les ventes réalisées et les dernières prévisions avant de confirmer la quantité à recevoir.']
    ], [
      quantity('cadInitialDeux', 'Stock initial S2', 154,
        ['Retrouve la première ligne du cadencier.', 'Le stock de départ réunit le reliquat de S1 et la livraison effectivement reçue en fin de S1.'],
        'Le stock initial S2 reprend la clôture S1 : 30 + 124 = 154 unités.'),
      quantity('cadAvantDeux', 'Stock S2 avant le camion', 14,
        ['Le camion de fin de S2 arrive après les ventes de S2.', 'Pars de la clôture S1 et retire les sorties prévues en S2.'],
        'Avant la deuxième réception, il reste 154 − 140 = 14 unités.'),
      quantity('cadCibleDeux', 'Cible de clôture S2', 110,
        ['Identifie la semaine que la livraison doit préparer.', 'Ajoute à la prévision de S3 une sécurité de 10 % de cette même prévision.'],
        'Les ventes prévues en S3 sont de 100 unités. La cible de S2 est 100 × 1,10 = 110 unités.'),
      quantity('cadRecuDeux', 'Livraison à recevoir en S2', 96,
        ['Les unités présentes avant le camion comptent déjà dans la cible.', 'Cherche le complément qui porte le disponible de fin de S2 jusqu’à sa cible.'],
        'La livraison S2 est de 110 − 14 = 96 unités. Le contrôle sur les deux semaines donne 150 − 120 + 124 − 140 + 96 = 110 unités.'),
      choice('cadSuite', 'Consigne pour la livraison de fin de S3', [
        'Confirmer la même quantité qu’en fin de S2',
        'Demander la prévision S4 avant de chiffrer la livraison',
        'Confirmer les ventes prévues de S3 comme quantité à recevoir'
      ], 1, ['Quel besoin doit couvrir un camion qui arrive après les ventes de S3 ?', 'Pour fixer la cible, il faut connaître la prévision de la période qui suit sa réception.'],
      'Le passage a une date fixe, la quantité varie. La livraison de fin de S3 dépend de la prévision S4, qui manque. Si les ventes réelles évoluent, recalcule le disponible, vérifie la cible et ajuste la livraison avec le fournisseur.')
    ], {skill:'Reporter le stock et piloter le calendrier de livraison',action:'Nomme la méthode et explique comment une variation des ventes modifierait ton prochain bon de livraison.'});

  const missions = [first, second];
  const rowIds = [
    [null,'cadAvantUn','cadCibleUn','cadRecuUn'],
    ['cadInitialDeux','cadAvantDeux','cadCibleDeux','cadRecuDeux']
  ];
  const snapshotKeys = ['cadEssaiUn','cadEssaiDeux'];
  const errorKeys = ['cadSaisieUn','cadSaisieDeux'];
  const fmt = value => value.toLocaleString('fr-FR');

  function weekNumber(id) { return id === first.id ? 0 : id === second.id ? 1 : -1; }
  function whole(value) {
    const n = root.NCRCore.numeric(value);
    return Number.isSafeInteger(n) && n >= 0 ? n : null;
  }
  function values(c, week) {
    return rowIds[week].map(id => id === null ? initial : whole(c.valueOf(missions[week].questions.find(q=>q.id===id))));
  }
  function validRow(row, week) {
    if (!Array.isArray(row) || row.length !== 4 || row.some(v=>!Number.isSafeInteger(v) || v<0)) return false;
    return Number.isSafeInteger(Math.max(0,row[0]-sales[week])+row[3]);
  }
  function outcome(week, row) {
    if (!(week===0 || week===1) || !validRow(row,week)) return null;
    const [opening, statedBefore, statedTarget, delivery] = row;
    const remaining = Math.max(0,opening-sales[week]);
    const shortToday = Math.max(0,sales[week]-opening);
    const closing = remaining+delivery;
    const nextSales = sales[week+1];
    const reserve = nextSales*safetyPercent/100;
    return {opening, remaining, delivery, closing, shortToday, shortNext:Math.max(0,nextSales-closing),
      cushion:Math.max(0,closing-nextSales), reserve, gap:closing-(nextSales+reserve),
      beforeMatches:statedBefore===remaining, targetMatches:statedTarget===nextSales+reserve};
  }
  function savedRow(work, week) {
    const saved=work[snapshotKeys[week]];
    return validRow(saved,week) ? saved : null;
  }
  function sameRow(firstRow, secondRow) {
    return firstRow && secondRow && firstRow.every((v,i)=>v===secondRow[i]);
  }

  function previousClose(c, week) {
    return week === 1 ? outcome(0, values(c, 0))?.closing ?? null : null;
  }
  function units(value) {
    return value === null ? '—' : fmt(value) + ' <small>u.</small>';
  }
  function register(c, week, done, levels) {
    const w = week + 1;
    const steps = [
      'Reporte la clôture de S1.',
      'Retire les ventes de la semaine du stock initial.',
      'Prévois les ventes de S' + (w + 1) + ' et leur marge de sécurité.',
      'Indique le complément à recevoir en fin de semaine.'
    ];
    const opening = week === 0 ? initial : previousClose(c, week);
    const facts = [[week === 0 ? 'Ouverture S1' : 'Clôture S1', units(opening)],
      ['Ventes S' + w, units(sales[week])], ['Ventes S' + (w + 1), units(sales[week + 1])],
      ['Sécurité', safetyPercent + ' <small>%</small>']];
    return '<div class="cad-ledger"><header class="cad-head"><h3>Cadencier de réception · S' + w + '</h3>' +
      '<p>Le camion arrive après les ventes de la semaine.</p></header>' +
      '<div class="cad-facts"><h4>Données du dossier</h4><dl>' +
      facts.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>').join('') + '</dl></div>' +
      '<div class="cad-worksheet"><h4>' + (done ? 'Ligne clôturée' : 'À saisir en unités') + '</h4>' +
      '<ol>' + rowIds[week].map((id, index) => {
        if (!id) return '';
        const field = c.field(c.m.questions.find(q => q.id === id));
        const hint = 'cad-help-' + id;
        return '<li><div class="cad-entry"><p id="' + hint + '">' + steps[index] + '</p>' +
          field.replace('data-question="' + id + '"', 'data-question="' + id + '" aria-describedby="' + hint + '"') +
          (index === 3 ? '<output class="cad-inline" data-cad-inline aria-live="polite" aria-atomic="true" for="q-' + id + '">' + inlineReceipt(levels.after) + '</output>' : '') + '</div></li>';
      }).join('') + '</ol></div></div>';
  }

  function stockCurve(opening, before, after) {
    const levels = [opening, before, after];
    const top = Math.max(1, ...levels.filter(v => v !== null));
    const y = n => Math.round(68 - 55 * n / top);
    const salesLine = opening !== null && before !== null
      ? '<path class="cad-sales" d="M12 ' + y(opening) + 'L175 ' + y(before) + 'H211"/>' : '';
    const arrival = before !== null && after !== null
      ? '<path class="cad-arrival" d="M211 ' + y(before) + 'V' + y(after) + 'H368"/>' : '';
    return '<svg class="cad-curve" aria-hidden="true" focusable="false" viewBox="0 0 380 80" preserveAspectRatio="none">' +
      '<path class="cad-grid" d="M12 13H368M12 40H368M12 68H368"/>' + salesLine + arrival +
      levels.map((v,i) => v === null ? '' : '<circle cx="' + [12,175,368][i] + '" cy="' + y(v) + '" r="3.5"/>').join('') + '</svg>';
  }

  function stockSignal(week, o, reportMismatch) {
    const targetWeek = 'S' + (week + 2);
    const coverage = o.shortToday ? 'Rupture en S' + (week + 1) + ' avant le camion' :
      o.shortNext ? 'Rupture prévisible en ' + targetWeek : o.gap < 0 ? 'Réserve de sécurité incomplète' :
      o.gap > 0 ? 'Stock au-dessus de la cible' : reportMismatch ? 'Report de S1 à vérifier' :
      !o.beforeMatches ? 'Stock avant le camion à vérifier' : !o.targetMatches ? 'Cible saisie à vérifier' : 'Couverture et sécurité assurées';
    const description = o.shortNext ? 'Il manquerait ' + fmt(o.shortNext) + ' unités pour servir les ventes prévues en ' + targetWeek + ' avant le prochain camion.' :
      o.gap < 0 ? 'Les ventes prévues sont couvertes. La marge restante est de ' + fmt(o.cushion) + ' unités pour une sécurité demandée de ' + fmt(o.reserve) + '.' :
      o.gap > 0 ? 'Les ventes et la sécurité sont couvertes. Tu conserverais ' + fmt(o.gap) + ' unités au-delà de la cible.' :
      'Les ventes prévues en ' + targetWeek + ' sont couvertes, avec ' + fmt(o.reserve) + ' unités de sécurité.';
    let warnings = '';
    if (o.shortToday) warnings += '<p><b>Avant le camion, ' + fmt(o.shortToday) + ' ventes ne pourraient pas être servies.</b> Une réception ultérieure ne peut pas les couvrir rétroactivement.</p>';
    if (!o.beforeMatches) warnings += '<p>Ton stock avant réception diffère du disponible après les ventes. Reprends le stock initial et retranche les ventes de la semaine.</p>';
    if (!o.targetMatches) warnings += '<p>Vérifie ta cible avec les ventes prévues de ' + targetWeek + ' et la sécurité demandée.</p>';
    return '<div class="cad-signal ' + (o.gap === 0 && !o.shortToday && o.beforeMatches && o.targetMatches && !reportMismatch ? 'cad-balanced' : 'cad-review') + '"><strong>' +
      coverage + '</strong><p>' + description + '</p>' + warnings + '</div>';
  }

  function stockLevels(c, week, row, done) {
    const tested = done || sameRow(row, savedRow(c.work, week));
    const actual = outcome(week, row);
    // Show the student's own intermediate result until they test the movements against the dossier.
    const [opening, statedBefore, , delivery] = row;
    const before = tested && actual ? actual.remaining : statedBefore;
    const sum = before !== null && delivery !== null ? before + delivery : null;
    const after = Number.isSafeInteger(sum) ? sum : null;
    return {tested, actual, opening, statedBefore, before, delivery, after};
  }

  function inlineReceipt(after) {
    if (after === null) return '';
    return 'Après cette réception : ' + fmt(after) + (after > 1 ? ' unités' : ' unité');
  }

  function movement(c, week, levels, done) {
    const w = week + 1;
    const {tested, actual, opening, statedBefore, before, delivery, after} = levels;
    const points = [['opening','Ouverture',opening],['before','Avant le camion',before],['after','Après réception',after]];
    const phase = done ? 'Semaine clôturée' : tested ? 'Livraison testée' : 'Saisie en cours';
    const prev = previousClose(c, week);
    const reportMismatch = week === 1 && opening !== null && prev !== null && opening !== prev;
    let signal = '';
    if (actual && (tested || actual.beforeMatches)) signal = stockSignal(week, actual, reportMismatch);
    else if (after !== null) signal = '<p class="cad-caption">Ce total reprend ton stock avant le camion. Teste la livraison pour le confronter aux ventes du dossier.</p>';
    else signal = '<p class="cad-caption">Saisis le stock avant le camion puis la quantité à recevoir pour voir la clôture évoluer.</p>';
    const carry = after === null ? 'En attente de la réception' : units(after);
    return '<div class="cad-preview" ' + (tested && actual ? 'id="cad-result" tabindex="-1"' : '') + '>' +
      '<div class="cad-preview-head"><h4>Mouvements de stock · S' + w + '</h4><span data-cad-phase>' + phase + '</span></div>' +
      '<p class="cad-caption">' + (tested ? 'Mouvements calculés avec les ventes du dossier.' : 'Aperçu à partir de tes saisies.') + '</p>' +
      stockCurve(opening, before, after) + '<dl class="cad-points">' +
      points.map(([key, label, value]) => '<div><dt>' + label + '</dt><dd data-cad-level="' + key + '">' + units(value) + '</dd></div>').join('') + '</dl>' +
      '<div class="cad-flows"><span>Ventes S' + w + ' <b>− ' + units(sales[week]) + '</b></span><span>Livraison S' + w + ' <b>' +
      (delivery === null ? 'À saisir' : '+ ' + units(delivery)) + '</b></span></div>' +
      '<div class="cad-carry" data-cad-history>' + (week === 1 ? '<div><span>Clôture S1 validée</span><b>' + units(prev) + '</b></div>' +
      (reportMismatch ? '<p class="cad-discrepancy">Ton ouverture S2 diffère de la clôture S1. Tu as reporté ' + units(opening) + ' pour le début de S2.</p>' : '') : '') +
      '<div><span>Clôture S' + w + ' → ouverture S' + (w + 1) + '</span><b>' + carry + '</b></div></div>' +
      (tested && actual && !actual.beforeMatches ? '<p class="cad-discrepancy">Tu avais saisi ' + units(statedBefore) + ' avant le camion. Après les ventes, il reste ' + units(actual.remaining) + ' en réserve.</p>' : '') + signal + '</div>';
  }

  function registerBody(c, week, row, done) {
    const prior = week === 1 ? values(c, 0) : null;
    const rows = [week === 0 ? row : prior, week === 1 ? row : null];
    const columns = [
      ['Stock initial', 0], ['Ventes prévues', 'sales'], ['Avant réception', 1],
      ['Cible de clôture', 2], ['À recevoir', 3], ['Après réception', 'close']
    ];
    function value(w, column) {
      const line = rows[w];
      if (column === 'sales') return sales[w];
      if (!line) return null;
      if (column === 'close') {
        return stockLevels(c, w, line, w < week || done).after;
      }
      return line[column];
    }
    return columns.map(([label, column]) => '<tr><th scope="row">' + label + '</th>' +
      [0, 1].map(w => '<td>' + units(value(w, column)) + '</td>').join('') + '</tr>').join('');
  }

  function render(c, done) {
    const week = weekNumber(c.m.id);
    if (week < 0) return '';
    const row = values(c, week);
    const levels = stockLevels(c, week, row, done);
    const error = c.work[errorKeys[week]];
    const choiceField = week === 1 ? '<section class="cad-dispatch"><h3>Répondre au fournisseur</h3><p>Il souhaite aussi préparer le passage de fin de S3.</p>' + c.field(second.questions[4]) + '</section>' : '';
    return '<section class="cad-desk" aria-label="Planification des livraisons"><div class="cad-station">' + register(c, week, done, levels) +
      '<section class="cad-simulator" aria-label="Simulation de réception"><div data-cad-live>' + movement(c, week, levels, done) + '</div>' +
      (!done ? '<button type="button" data-master="simuler-livraison" class="cad-test">Tester ma livraison</button>' : '') +
      '<p id="cad-error" class="cad-error" role="status"' + (error ? '' : ' hidden') + '>' + c.e(error || '') + '</p></section></div>' +
      '<details class="cad-log"><summary>Relire mon cadencier S1 et S2</summary><table class="cad-register"><caption>Quantités en unités · La semaine en cours reprend tes saisies</caption>' +
      '<thead><tr><th scope="col">Mouvement</th><th scope="col">S1</th><th scope="col">S2</th></tr></thead>' +
      '<tbody data-cad-register>' + registerBody(c, week, row, done) + '</tbody></table></details>' + choiceField + '</section>';
  }
  function act(c, dataset) {
    const week=weekNumber(c.m.id);
    if(week<0 || dataset.master!=='simuler-livraison' || root.NCRCore.missionDone(c.m,c.state))return null;
    const row=values(c,week);
    const invalid=row.findIndex(v=>v===null);
    if(invalid!==-1 || !validRow(row,week)){
      const id=rowIds[week][invalid];
      const question=c.m.questions.find(q=>q.id===id);
      c.work[errorKeys[week]]=question?'Pour tester ta livraison, indique une quantité entière positive ou nulle dans « '+question.label+' ».':'La projection dépasse la précision permise. Vérifie tes quantités.';
      return invalid===-1?'#cad-error':'#q-'+id;
    }
    c.work[errorKeys[week]]='';
    c.work[snapshotKeys[week]]=row;
    return '#cad-result';
  }
  function recordInput(c,target) {
    const week=weekNumber(c.m.id);
    if(week<0 || !rowIds[week].includes(target.dataset.question))return false;
    c.work[errorKeys[week]]='';
    const notice=root.document?.querySelector('#cad-error');
    if(notice)notice.hidden=true;
    const preview = root.document?.querySelector('[data-cad-live]');
    if (preview) {
      const row = values(c, week);
      row[rowIds[week].indexOf(target.dataset.question)] = whole(target.value);
      const levels = stockLevels(c, week, row, false);
      preview.innerHTML = movement(c, week, levels, false);
      const inline = root.document.querySelector('[data-cad-inline]');
      const message = inlineReceipt(levels.after);
      if (inline && inline.textContent !== message) inline.textContent = message;
      const register = root.document.querySelector('[data-cad-register]');
      if (register) register.innerHTML = registerBody(c, week, row, false);
    }
    // The common runner records the editable cell and tracks attempts.
    return false;
  }
  function requirement(c) {
    const week=weekNumber(c.m.id);
    if(week<0)return '';
    const row=values(c,week);
    if(validRow(row,week) && !sameRow(row,savedRow(c.work,week)))return 'Teste ta proposition de livraison pour observer son effet sur la réserve avant de valider.';
    return '';
  }
  function trace(work,id) {
    const week=weekNumber(id);
    if(week<0)return '';
    const row=savedRow(work,week);
    if(!row)return '';
    const o=outcome(week,row);
    return 'Dernier essai de livraison S'+(week+1)+' : ouverture '+fmt(o.opening)+' u., disponible après les ventes '+fmt(o.remaining)+' u., réception '+fmt(o.delivery)+' u., clôture '+fmt(o.closing)+' u.';
  }

  root.SMCadencier={missions,render,act,recordInput,requirement,trace,outcome};
})(window);
