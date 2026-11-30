/* Question and workbench definitions for the six NCR sessions. */
(function (root) {
  'use strict';
  const option = (label, i) => ({id: String(i), label});
  function choice(id, label, labels, correctIndex, hints, explanation) {
    return {id, label, type: 'choice', options: labels.map(option), answer: String(correctIndex), hints, explanation};
  }
  function number(id, label, answer, unit, hints, explanation) {
    return {id, label, type: 'numeric', answer, unit, hints, explanation};
  }
  function order(id, label, items, sequence, hints, explanation) {
    return {id, label, type: 'order', items, initial: items.map((_, i) => i).join(','), answer: sequence.join(','), hints, explanation};
  }
  function evidence(id, label, options, correctIndices, hints, explanation) {
    return {id, label, type: 'evidence', items: options, answer: [...correctIndices].sort((a,b)=>a-b).join(','), hints, explanation};
  }
  function mission(id, title, minutes, scene, brief, docs, questions, extra = {}) {
    return {id, title, minutes, scene, brief, docs, questions, ...extra};
  }
  function define(game) {
    game.coreCount = game.missions.length;
    return game;
  }
  root.NCRWorkbench = {choice, number, order, evidence, mission, define};
})(window);
