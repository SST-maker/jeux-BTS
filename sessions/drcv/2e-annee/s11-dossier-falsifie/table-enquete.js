(function () {
  'use strict';

  const slots = ['js', 'ji', 'as', 'ai'];
  const trayOrder = ['ai', 'js', 'as', 'ji'];
  const baseIds = ['baseJeunes', 'baseAines'];
  const tableMission = c => c.game.missions.find(m => m.id === 'table');
  const baseMission = c => c.game.missions.find(m => m.id === 'bases');
  const completed = (c, id) => window.NCRCore.done(c.state.answers[id]);
  const selectButton = (action, value) => '[data-enquete="' + action + '"][data-value="' + value + '"]';

  // The four source lots are aggregates from the pupil's case, not individual survey slips.
  function numbers(c) {
    const m = tableMission(c);
    return slots.map((id, i) => {
      const row = Math.floor(i / 2), column = i % 2;
      return {id, age: m.rows[row][0], opinion: m.headers[column + 1], count: m.rows[row][column + 1]};
    });
  }

  function positions(c) {
    const m = tableMission(c);
    // The previous edition gave the four central cells in print. Keep its partly filled margins.
    if (!Array.isArray(c.work.triCases) && m.questions.some(q => c.state.answers[q.id]?.attempts || c.drafts[q.id])) {
      return {cells: [...slots], locked: [...slots]};
    }
    const seen = new Set();
    const cells = slots.map((id, i) => {
      const value = c.work.triCases?.[i];
      if (!slots.includes(value) || seen.has(value)) return '';
      seen.add(value);
      return value;
    });
    const locked = slots.filter((id, i) => cells[i] === id && Array.isArray(c.work.triValides) && c.work.triValides.includes(id));
    return {cells, locked};
  }

  function tableHead() {
    return '<thead><tr><th scope="col">Âge</th><th scope="col">Satisfaits</th><th scope="col">Insatisfaits</th><th scope="col">Total</th></tr></thead>';
  }

  function lotTray(c, lots, cells, locked) {
    const allDone = locked.length === slots.length;
    if (allDone) return '';
    const selected = c.work.triLot;
    const pieces = trayOrder.map(id => {
      const lot = lots[slots.indexOf(id)], fixed = locked.includes(id), placed = cells.includes(id);
      let status = '';
      if (fixed) status = ' · vérifié';
      else if (placed) status = ' · placé';
      return '<button type="button" class="tri-lot" data-enquete="lot" data-value="' + id +
        '" aria-pressed="' + (selected === id && !fixed) + '"' + (fixed ? ' disabled' : '') + '>' +
        '<span class="tri-lot-count">' + lot.count + '</span><span class="tri-lot-label"><b>' +
        c.e(lot.age) + '</b><span>' + c.e(lot.opinion) + status + '</span></span></button>';
    }).join('');
    return '<section class="tri-tray" aria-labelledby="tri-source"><h3 id="tri-source">Relevé de satisfaction</h3>' +
      '<p>Choisis un lot, puis sa case dans le tableau.</p><div class="tri-lots">' + pieces + '</div></section>';
  }

  function assignmentCell(c, lots, cells, locked, index) {
    const id = slots[index], source = lots[slots.indexOf(cells[index])], target = lots[index];
    const label = c.e(target.age + ' × ' + target.opinion);
    if (locked.includes(id)) {
      return '<span class="tri-fixed" aria-label="' + label + ' : ' + source.count + ' répondants vérifiés">' + source.count +
        '<span class="tri-check" aria-hidden="true">✓</span></span>';
    }
    const active = slots.includes(c.work.triLot);
    const content = source ? String(source.count) : '<span aria-hidden="true">+</span>';
    const disabled = !active && !source;
    return '<button type="button" class="tri-cell" data-enquete="classer" data-value="' + id +
      '" aria-label="' + label + (source ? ' · ' + source.count + ' répondants' : ' · case vide') + '"' +
      (disabled ? ' disabled' : '') + '>' + content + '</button>';
  }

  function calculation(c, questions, id, ready) {
    if (!ready) return '<span aria-label="Total à compléter après le classement" class="tri-dash">—</span>';
    return c.field(questions.find(q => q.id === id), true);
  }

  function instructions(c, lots, cells, locked) {
    if (locked.length === 4) return 'Complète les totaux au bout de chaque ligne et au pied de chaque colonne.';
    const active = lots.find(x => x.id === c.work.triLot);
    if (active) {
      return 'Lot de ' + active.count + ' · ' + active.age + ' · ' + active.opinion + '. Choisis la case correspondante.';
    }
    if (cells.every(Boolean)) return 'Les quatre lots sont placés. Contrôle leur classement.';
    if (Array.isArray(c.work.triReprises) && c.work.triReprises.length) {
      const n = c.work.triReprises.length;
      return n + (n === 1 ? ' lot à replacer. ' : ' lots à replacer. ') + 'Croise la tranche d’âge (ligne) et l’avis (colonne).';
    }
    if (cells.some(Boolean)) return 'Choisis un autre lot dans le relevé. Pour déplacer un lot déjà posé, sélectionne-le de nouveau.';
    return 'Chaque case correspond à une tranche d’âge et à un avis.';
  }

  function classTable(c) {
    const lots = numbers(c), {cells, locked} = positions(c), ready = locked.length === 4;
    const m = tableMission(c), questions = m.questions;
    const margin = id => calculation(c, questions, id, ready);
    const dataRows = m.rows.slice(0, 2).map(([age, a, b, totalId], row) =>
      '<tr><th scope="row">' + c.e(age) + '</th><td>' + assignmentCell(c, lots, cells, locked, row * 2) +
      '</td><td>' + assignmentCell(c, lots, cells, locked, row * 2 + 1) +
      '</td><td class="tri-margin">' + margin(totalId) + '</td></tr>'
    ).join('');
    const checkButton = !ready && cells.every(Boolean) ?
      '<button class="tri-verify" type="button" data-enquete="verifier-lots">Contrôler le classement</button>' : '';
    return '<div class="tri-surface"><div class="tri-workspace' + (ready ? ' tri-ready' : '') + '">' +
      lotTray(c, lots, cells, locked) +
      '<section class="tri-sheet" aria-label="Tri croisé"><h3>Tableau de dépouillement</h3>' +
      '<p id="tri-guidance" tabindex="-1" role="status">' + c.e(instructions(c, lots, cells, locked)) + '</p>' +
      '<table class="tri-grid"><caption>Nombre de répondants</caption>' + tableHead() +
      '<tbody>' + dataRows + '</tbody><tfoot><tr><th scope="row">Total</th><td>' + margin('satisfaits') +
      '</td><td>' + margin('insatisfaits') + '</td><td>' + margin('total') +
      '</td></tr></tfoot></table><div class="tri-controls">' +
      (ready ? '' : '<span>' + cells.filter(Boolean).length + ' lots placés sur 4</span>') + checkButton +
      '</div></section></div></div>';
  }

  function denominator(c, q) {
    return q.options.find(opt => opt.id === String(c.valueOf(q)))?.label;
  }

  function activeBase(c, qs) {
    if (baseIds.includes(c.work.triGroupe) && !completed(c, c.work.triGroupe)) return c.work.triGroupe;
    const next = qs.find(q => !completed(c, q.id) && !denominator(c, q)) || qs.find(q => !completed(c, q.id));
    return next?.id || '';
  }

  function fractions(c, lots, qs, active) {
    return '<div class="tri-fractions" aria-label="Fractions des deux groupes">' + qs.map((q, i) => {
      const lot = lots[i * 2], choice = denominator(c, q), done = completed(c, q.id);
      const fraction = lot.count + ' <span aria-label="divisé par">÷</span> ' + (choice || '?');
      const content = '<b>' + c.e(lot.age) + '</b><span class="tri-fraction">' + fraction + '</span>';
      return '<div data-field="' + q.id + '" class="tri-base-field">' +
        (done ? '<div class="tri-base filled">' + content + '</div>' :
          '<button type="button" class="tri-base move" data-enquete="groupe" data-value="' + q.id +
          '" aria-pressed="' + (active === q.id) + '" aria-label="Choisir la base des ' + c.e(lot.age.toLowerCase()) +
          ' : ' + lot.count + ' divisé par ' + (choice || 'une base à choisir') + '">' + content + '</button>') +
        '<div class="tri-base-feedback" tabindex="-1">' + c.marker(q) + '</div></div>';
    }).join('') + '</div>';
  }

  function readFraction(c, qs, lots) {
    const index = baseIds.indexOf(c.work.triLecture);
    if (index < 0) return null;
    const lot = lots[index * 2], chosen = denominator(c, qs[index]);
    if (!chosen) return null;
    const age = lot.age.toLowerCase();
    const other = lots[(1-index)*2].age.toLowerCase();
    const rows = [Number(lots[0].count) + Number(lots[1].count), Number(lots[2].count) + Number(lots[3].count)];
    const satisfied = Number(lots[0].count) + Number(lots[2].count);
    const count = Number(chosen);
    let population, meaning, contains;
    if (count === satisfied) {
      population = 'tous les répondants satisfaits';
      meaning = 'Parmi les répondants satisfaits, quelle part a '+age+' ?';
      contains = (r, k) => k === 0;
    } else if (count === rows[0] + rows[1]) {
      population = 'tous les répondants';
      meaning = 'Sur l’ensemble des répondants, quelle part a '+age+' et se dit satisfaite ?';
      contains = () => true;
    } else if (rows.includes(count)) {
      const row = rows.indexOf(count);
      population = 'tous les répondants de la ligne « '+lots[row*2].age+' »';
      meaning = row === index ? 'Parmi les '+age+', quelle part se dit satisfaite ?' :
        'Les répondants de '+age+' au numérateur appartiennent à une autre tranche d’âge que les '+other+' choisis comme base. Cette division ne donne pas une proportion au sein de ce groupe.';
      contains = r => r === row;
    } else {
      population = 'les répondants satisfaits de la ligne « '+lot.age+' »';
      meaning = 'Tu as pris le même lot en haut et en bas de la fraction. Quelle information cette division donne-t-elle sur le reste du groupe ?';
      contains = (r,k) => r === index && k === 0;
    }
    const html='<aside class="tri-reading" id="tri-reading" aria-label="Lecture de la fraction">'+
      '<p><b>'+lot.count+' ÷ '+chosen+'</b> · Base choisie : '+c.e(population)+'.</p>'+
      '<details><summary>Quelle question cette fraction permet-elle de poser ?</summary><p>'+c.e(meaning)+'</p></details></aside>';
    return {contains,html};
  }

  function baseTable(c) {
    const lots = numbers(c), qs = c.m.questions.filter(q => baseIds.includes(q.id));
    const active = activeBase(c, qs), question = qs.find(q => q.id === active), chosen = question && denominator(c, question);
    const [jYes,jNo,aYes,aNo] = lots.map(lot => lot.count);
    const rows = [
      [lots[0].age, jYes, jNo, jYes + jNo],
      [lots[2].age, aYes, aNo, aYes + aNo],
      ['Ensemble', jYes + aYes, jNo + aNo, jYes + jNo + aYes + aNo]
    ];
    const headers = ['Satisfaits', 'Insatisfaits', 'Total'];
    const reading=readFraction(c,qs,lots);
    const body = rows.map(([label, ...counts],row) => '<tr><th scope="row">' + c.e(label) + '</th>' +
      counts.map((n, i) => {
        const option = question?.options.find(opt => opt.label === String(n));
        const marked=reading && row<2 && i<2 && reading.contains(row,i);
        return '<td'+(marked?' class="tri-population"':'')+'>' + (option ? '<button class="tri-base-cell" type="button" data-enquete="denominateur" data-value="' + n +
          '" aria-pressed="' + (chosen === String(n)) + '" aria-label="' + n + ' · ' + c.e(label) + ' · ' + headers[i] + '">' + n + '</button>' :
          '<span class="tri-value">' + n + '</span>') + '</td>';
      }).join('') + '</tr>').join('');
    const currentLot = lots[active === baseIds[1] ? 2 : 0];
    const guidance = question ? 'Pour les ' + currentLot.age.toLowerCase() + ', quel nombre du tableau doit figurer sous ' + currentLot.count + ' ?' :
      'Les deux fractions sont vérifiées.';
    return '<div class="tri-surface"><section class="tri-sheet tri-bases"><h3>Construire les deux fractions</h3>' +
      '<p>Choisis une fraction, puis son dénominateur dans le tableau.</p>' + fractions(c, lots, qs, active) +
      '<p class="tri-guidance" id="tri-guidance" role="status" tabindex="-1">' + c.e(guidance) + '</p>' +
      '<table class="tri-grid tri-base-table"><caption>Nombre de répondants</caption>' + tableHead() +
      '<tbody>' + body + '</tbody></table>' + (reading?reading.html:'') +
      '<div class="tri-sens">' + c.field(c.m.questions.find(q => q.id === 'sensBase')) + '</div></section></div>';
  }

  function act(c, data) {
    const id = data.value;
    if (c.m.id === 'table') {
      const {cells, locked} = positions(c);
      if (locked.length === 4) return null;
      if (data.enquete === 'lot' && slots.includes(id) && !locked.includes(id)) {
        c.work.triLot = id;
        return '#tri-guidance';
      }
      if (data.enquete === 'classer' && slots.includes(id) && !locked.includes(id)) {
        const selected = c.work.triLot, target = slots.indexOf(id);
        if (!slots.includes(selected) || locked.includes(selected)) {
          if (!cells[target]) return null;
          c.work.triLot = cells[target];
          return '#tri-guidance';
        }
        const previous = cells.indexOf(selected);
        if (previous !== -1) cells[previous] = '';
        cells[target] = selected;
        c.work.triCases = cells;
        c.work.triLot = '';
        c.work.triReprises = [];
        const next = trayOrder.find(lot => !cells.includes(lot));
        return next ? selectButton('lot', next) : '[data-enquete="verifier-lots"]';
      }
      if (data.enquete === 'verifier-lots' && cells.every(Boolean)) {
        const count=Number.parseInt(c.work.triControles,10);
        c.work.triControles=String(Number.isFinite(count)?Math.min(9999,count+1):1);
        c.work.triValides = slots.filter((slot, i) => cells[i] === slot);
        c.work.triReprises = cells.filter((lot, i) => slots[i] !== lot);
        c.work.triCases = cells.map((lot, i) => slots[i] === lot ? lot : '');
        c.work.triLot = '';
        return c.work.triValides.length === 4 ? '#q-totalJeunes' : '#tri-guidance';
      }
    }
    if (c.m.id === 'bases') {
      if (data.enquete === 'groupe' && baseIds.includes(id) && !completed(c, id)) {
        c.work.triGroupe = id;
        c.work.triLecture = id;
        return '#tri-guidance';
      }
      if (data.enquete === 'denominateur') {
        const qs = c.m.questions.filter(q => baseIds.includes(q.id));
        const active = activeBase(c, qs), q = qs.find(x => x.id === active);
        const selected = q?.options.find(opt => opt.label === id);
        if (!selected) return null;
        c.drafts[q.id] = selected.id;
        c.work.triLecture = q.id;
        const next = qs.find(x => x !== q && !completed(c, x.id) && !denominator(c, x));
        c.work.triGroupe = next?.id || q.id;
        return next ? selectButton('groupe', next.id) : selectButton('denominateur', id);
      }
    }
    return null;
  }

  function requirement(c) {
    if (c.m.id === 'table' && positions(c).locked.length !== 4) return 'Place les quatre lots puis contrôle leur classement.';
    if (c.m.id === 'bases' && c.m.questions.some(q => baseIds.includes(q.id) && !denominator(c, q))) {
      return 'Choisis un dénominateur dans le tableau pour chacune des deux fractions.';
    }
    return '';
  }

  function detailText(c) {
    const lines = [];
    if (c.work.triControles)lines.push('Vérifications du classement des lots : '+c.work.triControles);
    if (Array.isArray(c.work.triValides) && positions(c).locked.length === 4) {
      const [jy, jn, ay, an] = numbers(c);
      lines.push('Relevé classé · ' + jy.age + ' : ' + jy.count + ' satisfaits et ' + jn.count + ' insatisfaits ; ' +
        ay.age + ' : ' + ay.count + ' satisfaits et ' + an.count + ' insatisfaits.');
    }
    for (const [i, id] of baseIds.entries()) {
      const q = baseMission(c).questions.find(x => x.id === id), value = denominator(c, q);
      if (value) {
        const lot = numbers(c)[i * 2];
        lines.push('Fraction retenue · ' + lot.age + ' : ' + lot.count + ' ÷ ' + value + '.');
      }
    }
    return lines;
  }

  function assessment(game,state,work){
    const attempts=Number(work.triControles);
    if(!Number.isInteger(attempts)||attempts<1||!slots.every(slot=>work.triValides?.includes(slot)))return {game,state};
    const firstCorrect=attempts===1;
    const control={id:'classementLots',type:'choice',label:'Croiser âge et avis pour classer les quatre lots',answer:'exact',
      options:[{id:'exact',label:'Quatre lots dans les bonnes cases'},{id:'ecart',label:'Au moins un lot dans une autre case'}],
      explanation:'Pour chaque lot, suis la ligne de sa tranche d’âge et la colonne de son avis.'};
    const record={status:'valid',value:'exact',firstValue:firstCorrect?'exact':'ecart',firstCorrect,attempts,hintUsed:false,solutionUsed:false};
    const observation='Classement des quatre lots en '+attempts+' contrôle'+(attempts>1?'s':'')+'. Les cinq totaux sont évalués séparément.';
    return {game:{...game,missions:game.missions.map(m=>m.id==='table'?{...m,questions:[control,...m.questions],observation}:m)},
      state:{...state,answers:{...state.answers,classementLots:record}}};
  }

  window.NCRTri = {render: c => c.m.id === 'table' ? classTable(c) : baseTable(c), act, requirement, detailText, assessment};
})();
