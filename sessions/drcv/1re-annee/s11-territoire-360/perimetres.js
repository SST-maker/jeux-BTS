/* Comparing communication areas uses only the observed ticket register. */
(function () {
  'use strict';

  const number = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});

  function selection(c, key) {
    const places = Array.isArray(c.work[key]) ? c.work[key] : [];
    const rows = c.game.territory.filter(row => places.includes(row.name));
    const total = c.game.territory.reduce((sum, row) => sum + row.tickets, 0);
    const count = rows.reduce((sum, row) => sum + row.tickets, 0);
    return {
      names: rows.map(row => row.name),
      label: rows.map(row => row.name).join(' + '),
      trips: rows.map(row => row.name + ' · ' + row.time + ' min'),
      count, total, percent: 100 * count / total
    };
  }

  function difference(current, other) {
    const gap = current.percent - other.percent;
    if (gap === 0) return 'Les deux périmètres représentent la même part des tickets observés.';
    const magnitude = Math.abs(gap);
    return 'Ta proposition représente ' + number.format(magnitude) + (magnitude > 1 ? ' points' : ' point') +
      ' de ' + (gap > 0 ? 'plus' : 'moins') + ' que l’autre option dans le relevé.';
  }

  function summary(plan) {
    return plan.label + ' · ' + plan.count + ' tickets sur ' + plan.total + ' (' + number.format(plan.percent) + ' %)';
  }

  function detail(c) {
    const other = selection(c, 'scenarioPlaces');
    const current = selection(c, 'planPlaces');
    if (!other.names.length || !current.names.length || other.label === current.label) return [];
    return ['Autre périmètre étudié · ' + summary(other), difference(current, other)];
  }

  function comparison(c, current, reference) {
    const row = (name, first, second) => '<tr><th scope="row">' + name + '</th><td>' + first + '</td><td>' + second + '</td></tr>';
    const percent = plan => number.format(plan.percent) + ' %';
    const trips = plan => plan.trips.map(trip => '<span class="tt-scenario-trip">' + c.e(trip) + '</span>').join(' ');
    const gap = current.percent - reference.percent;
    const signed = (gap > 0 ? '+' : gap < 0 ? '−' : '') + number.format(Math.abs(gap));
    return '<table class="tt-scenario-table"><caption>Comparaison sur ' + current.total + ' tickets</caption>' +
      '<thead><tr><th scope="col">Périmètre</th><th scope="col" class="tt-scenario-card">Référence</th><th scope="col" class="tt-scenario-card">Sélection</th></tr></thead><tbody>' +
      row('Communes', c.e(reference.label), c.e(current.label)) +
      row('Tickets', reference.count, current.count) +
      row('Part du relevé', percent(reference), percent(current)) +
      row('Trajets', trips(reference), trips(current)) +
      '</tbody></table><p id="tt-scenario-result" role="status" tabindex="-1">' +
      '<span aria-hidden="true">Écart de part <strong>' + signed + (Math.abs(gap) > 1 ? ' points' : ' point') + '</strong></span>' +
      '<span class="tt-scenario-sr">' + difference(current,reference) + '</span></p>';
  }

  function command(id, label, quiet = false) {
    return '<button type="button" class="' + (quiet ? 'tt-scenario-link' : 'tt-secondary') +
      '" data-territory="scenario-' + id + '">' + label + '</button>';
  }

  function render(c) {
    const current = selection(c, 'planPlaces');
    const other = selection(c, 'scenarioPlaces');
    if (!current.names.length && !other.names.length) return '';
    const locked = NCRCore.missionDone(c.m, c.state);
    if (locked && !other.names.length) return '';
    const start = '<section id="tt-scenarios" class="tt-scenarios" aria-label="Comparaison des périmètres">';
    if (!other.names.length) {
      return start + command('save', 'Conserver comme référence') + '</section>';
    }
    const changed = current.label !== other.label;
    const both = changed && current.names.length > 0;
    const reading = both ? comparison(c, current, other) :
      '<p id="tt-scenario-result" role="status" tabindex="-1"><b>Référence · ' + c.e(summary(other)) + '</b>' +
      (locked ? '' : '<br>Change les communes sélectionnées pour comparer.') + '</p>';
    const controls = [];
    if (!locked) {
      if (changed) controls.push(command('swap', 'Retenir ' + c.e(other.label)));
      if (both) controls.push(command('save', 'Remplacer la référence', true));
      controls.push(command('clear', 'Effacer la référence', true));
    }
    return start + reading + (controls.length ? '<div class="tt-scenario-actions">' + controls.join('') + '</div>' : '') + '</section>';
  }

  function act(c, d) {
    if (c.index !== 4 || NCRCore.missionDone(c.m, c.state)) return;
    const current = selection(c, 'planPlaces');
    const other = selection(c, 'scenarioPlaces');
    switch (d.territory) {
      case 'scenario-save':
        if (!current.names.length) return;
        c.work.scenarioPlaces = current.names;
        return '#tt-scenario-result';
      case 'scenario-swap':
        if (!other.names.length || other.label === current.label) return;
        c.work.planPlaces = other.names;
        c.work.scenarioPlaces = current.names.length ? current.names : other.names.slice();
        return '#tt-scenario-result';
      case 'scenario-clear':
        if (!other.names.length) return;
        delete c.work.scenarioPlaces;
        return current.names.length ? '[data-territory="scenario-save"]' : '#tt-console';
    }
  }

  window.NCRPerimetres = {render, act, detail};
})();
