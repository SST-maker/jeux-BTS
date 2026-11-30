/* Evidence-based feedback. No grade, no inference about unrecorded attempts. */
(function(root){
'use strict';
const advice={
 go1:{
  alerte:{skill:'Seuils de stock et décision',action:'Recalcule minimum, sécurité et alerte, puis distingue le seuil de la quantité à commander.',exercise:'On vend 20 unités par jour. Le délai est de 3 jours et la sécurité de 2 jours. Calcule les trois niveaux. Peut-on en déduire la quantité exacte à commander ?',solution:'Minimum : 20 × 3 = 60 unités. Sécurité : 20 × 2 = 40 unités. Alerte : 60 + 40 = 100 unités. La quantité à commander exige notamment une cible de reconstitution et la prise en compte des commandes en cours.'},
  rotation:{skill:'Stock moyen et rotation',action:'Repars du bilan annuel : stock moyen = (initial + final) / 2 ; rotation = ventes / stock moyen.',exercise:'Stock initial : 80 unités ; stock final : 120 ; ventes annuelles : 1 000. Calcule le stock moyen et la rotation, avec leurs unités.',solution:'Stock moyen : (80 + 120) / 2 = 100 unités. Rotation : 1 000 / 100 = 10 renouvellements par an.'},
  duree:{skill:'Durée de stockage',action:'Retrouve la durée par les deux méthodes et vérifie que le résultat est exprimé en jours.',exercise:'Un stock moyen de 100 unités correspond à 1 000 ventes annuelles. Calcule la durée de stockage avec une année de 360 jours, par deux méthodes.',solution:'Rotation : 1 000 / 100 = 10. Durée : 360 / 10 = 36 jours ; ou (100 × 360) / 1 000 = 36 jours.'},
  valorisation:{skill:'Évolution et valorisation du stock',action:'Vérifie le sens de l’évolution et refais CUMP/PEPS sans arrondir le coût intermédiaire.',exercise:'La durée passe de 50 à 35 jours. Puis valorise une sortie de 30 unités d’un lot de 40 unités à 8 € et 20 à 11 €, en CUMP et en PEPS.',solution:'Évolution : 35 − 50 = −15 jours. CUMP : (40 × 8 + 20 × 11) / 60 = 9 €. Sortie CUMP : 270 € ; reste : 270 €. Sortie PEPS : 30 × 8 = 240 € ; reste : 10 × 8 + 20 × 11 = 300 €.'},
  inventaire:{skill:'Écart d’inventaire et contrôle',action:'Pose physique moins théorique, puis sépare le constat de l’hypothèse sur la cause.',exercise:'Le stock théorique est de 75 unités ; le comptage en donne 72. Calcule l’écart et indique le premier contrôle à effectuer.',solution:'Écart : 72 − 75 = −3 unités. Recompter, puis rapprocher mouvements et justificatifs. Le manque ne prouve pas une cause précise.'}
 },
 go2:{
  ventes:{skill:'Ventes HT, TVA et TTC',action:'Refais quantité × prix HT, puis ajoute la TVA ; garde le mois de paiement séparé.',exercise:'80 unités sont vendues à 25 € HT, avec une TVA de 20 %. Calcule le CA HT, la TVA collectée et le TTC.',solution:'CA HT : 80 × 25 = 2 000 €. TVA : 2 000 × 20 % = 400 €. TTC : 2 400 €. Le mois de paiement doit être précisé séparément.'},
  achats:{skill:'Achats et encaissements',action:'Sépare approvisionnement prévu et paiement client ; ne déduis pas une échéance fournisseur.',exercise:'Achats prévus : 2 000 € HT, TVA 20 %. Une créance client de 900 € TTC doit être encaissée. Calcule les achats TTC et classe la créance.',solution:'Achats TTC : 2 000 × 1,20 = 2 400 €. Les 900 € relèvent des encaissements clients, sans ajouter une seconde TVA. La date de paiement des achats n’est pas donnée.'},
  tva:{skill:'TVA collectée, déductible et nette',action:'Distingue TVA sur les ventes et sur les achats, puis soustrais déductible à collectée.',exercise:'Ventes : 4 000 € HT ; achats : 2 500 € HT ; TVA : 20 %. Calcule les trois montants de TVA.',solution:'Collectée : 800 €. Déductible : 500 €. Nette : 800 − 500 = 300 €. La date de paiement dépend ensuite de la convention donnée dans l’exercice.'},
  calendrier:{skill:'Calendrier des encaissements',action:'Pour chaque flux, écris le mois d’origine puis le mois de règlement ; conserve les reports.',exercise:'Dans ce nouvel exercice, les clients paient le mois suivant. Des ventes de mars de 3 600 € TTC sont réalisées. Quand sont-elles encaissées ? Faut-il les supprimer si le tableau s’arrête en mars ?',solution:'Encaissement de 3 600 € en avril. Il faut conserver ce report : la fin du tableau ne fait pas disparaître la créance.'},
  audit:{skill:'Interprétation et limites du dossier',action:'Distingue ventes, encaissements et solde bancaire ; cite les données manquantes.',exercise:'Une entreprise prévoit 5 000 € TTC de ventes en mars, encaissées en avril. Elle reçoit 4 000 € en mars pour février. Peut-on annoncer son solde bancaire final ?',solution:'Mars comporte 4 000 € d’encaissements clients connus ; les 5 000 € seront encaissés en avril. Le solde final exige le solde initial et l’ensemble des autres entrées et sorties.'}
 }
};
const labels={revisit:'À retravailler',consolidate:'À consolider',success:'Réussi sans aide enregistrée',unknown:'Données insuffisantes'};
function answerText(q,value){if(value===null||value===undefined||String(value).trim()==='')return 'Non renseignée';if(q.options)return q.options.find(o=>String(o.id)===String(value))?.label||String(value);return String(value)+(q.unit?' '+q.unit:'');}
function build(game,state,C){
 const groups=game.missions.map((m,index)=>{
  const records=m.questions.map(q=>{const a=state.answers[q.id]||{},firstKnown=a.firstValue!==null&&a.firstValue!==undefined&&String(a.firstValue).trim()!=='';
   const observed=!!(a.attempts||a.hintUsed||a.solutionUsed||C.done(a));const firstWrong=firstKnown&&!C.correct(q,a.firstValue);
   const finalValid=a.status==='valid'&&C.correct(q,a.value),guided=a.solutionUsed||a.status==='guided';
   const level=guided||(observed&&!C.done(a))?'revisit':firstWrong||a.attempts>1||a.hintUsed?'consolidate':finalValid&&firstKnown&&a.attempts===1&&!a.hintUsed?'success':'unknown';
   return {id:q.id,label:q.label,observed,level,firstWrong,firstKnown,first:answerText(q,a.firstValue),expected:answerText(q,q.answer),attempts:a.attempts||0,hint:!!a.hintUsed,guided:!!guided,explanation:q.explanation};
  });
  const active=records.filter(r=>r.observed),priority=active.some(r=>r.level==='revisit')?3:active.some(r=>r.level==='consolidate')?2:active.length===records.length&&active.every(r=>r.level==='success')?0:1;
  const level=priority===3?'revisit':priority===2?'consolidate':priority===0?'success':'unknown';
  const rule=advice[game.id]?.[m.id]||{skill:m.title,action:'Relis la méthode et refais un exemple avec de nouvelles données.'};
  return {id:m.id,index,title:m.title,optional:!!m.optional,records,active:active.length,level,priority,...rule};
 });
 const main=groups.filter(g=>!g.optional),bonus=groups.filter(g=>g.optional&&g.active),worked=[...main,...bonus];
 const priorities=worked.filter(g=>g.priority>=2).sort((a,b)=>Number(a.optional)-Number(b.optional)||b.priority-a.priority||a.index-b.index);
 const strengths=worked.filter(g=>g.level==='success');
 const errors=worked.flatMap(g=>g.records.filter(r=>r.firstWrong).map(r=>({...r,mission:g.title,optional:g.optional})));
 return {groups:worked,priorities,strengths,errors,unattemptedBonus:groups.filter(g=>g.optional&&!g.active).length,summary:priorities.length?priorities.slice(0,3).map(g=>(g.optional?'Bonus · ':'')+g.skill+' : '+g.action):['Aucune difficulté repérée dans les réponses enregistrées. Vérifie ce résultat avec un nouvel exemple, sans aide.']};
}
function toText(result){const out=['MON RETOUR PERSONNALISÉ','Repères issus des réponses enregistrées ; pas une note ni une certification de maîtrise.','','Priorités de travail :',...result.summary,'','Réussites sans aide enregistrée :',...(result.strengths.length?result.strengths.map(g=>g.skill):['Aucune mission entière dans cette catégorie.'])];for(const g of result.groups){out.push('',g.title+(g.optional?' (bonus facultatif)':''),'Repère : '+labels[g.level]);for(const r of g.records.filter(r=>r.observed&&r.level!=='success')){out.push(r.label,'Première réponse enregistrée : '+r.first,'Réponse attendue : '+r.expected,'Essais : '+r.attempts+' ; indice : '+(r.hint?'oui':'non')+' ; correction consultée : '+(r.guided?'oui':'non'),r.explanation);}if(g.priority>=2&&g.exercise)out.push('Pour retravailler : '+g.action,'Nouvel exemple : '+g.exercise,'Correction de cet exemple : '+g.solution);}if(result.unattemptedBonus)out.push('',result.unattemptedBonus+' bonus non commencés : exclus des difficultés.');out.push('','Les essais intermédiaires ne sont pas conservés. La rédaction et les fiches de méthode consultées ne sont pas évaluées par ce retour.');return out.join('\n');}
const api={advice,labels,build,toText};if(typeof module==='object'&&module.exports)module.exports=api;else root.NCRLearning=api;
})(typeof window!=='undefined'?window:globalThis);
