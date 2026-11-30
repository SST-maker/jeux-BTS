/* Interpreting the Maison Lecture survey after the student has reconstructed it. */
(function () {
  'use strict';

  const rateIds=['tauxJeunes','tauxAines','tauxTotal'];
  const rowTotalIds=['totalJeunes','totalAines','total'];
  const interview=[
    {id:'experience',label:'L’expérience du retrait',prompt:'Invite le répondant à raconter un moment de son retrait.'},
    {id:'attentes',label:'Les attentes du répondant',prompt:'Laisse le répondant exprimer ce qu’il attend du service.'}
  ];

  function survey(c){
    const answers=c.state.answers;
    return c.game.missions[0].rows.map(([label,yes,no],index)=>({
      label:index===2?'Ensemble':label,
      yes:index===2?answers.satisfaits.value:yes,
      no:index===2?answers.insatisfaits.value:no,
      total:answers[rowTotalIds[index]].value,
      rate:rateIds[index]
    }));
  }

  function projectQuote(c){
    const [title,excerpt]=c.game.missions[1].docs[0];
    return '<figure class="ce-quote"><figcaption>Projet de commentaire · Maison Lecture</figcaption>'+
      '<blockquote aria-label="'+c.e(title)+'">'+c.e(excerpt)+'</blockquote></figure>';
  }

  function percentage(value){
    const number=window.NCRCore.numeric(value);
    if(number===null||number<0||number>100)return null;
    return number;
  }

  function formatRate(value){
    return value.toLocaleString('fr-FR',{maximumFractionDigits:3})+' %';
  }

  function graph(c){
    const rows=survey(c).slice(0,2);
    return '<section class="ce-comparison" aria-labelledby="ce-comparison-title"><h3 id="ce-comparison-title">Que montrent les deux mesures ?</h3>'+
      '<table><thead><tr><th scope="col">Groupe</th><th scope="col">Satisfaits (personnes)</th><th scope="col">Mon taux de satisfaction</th></tr></thead><tbody>'+
      rows.map(row=>{
        const question=c.m.questions.find(q=>q.id===row.rate);
        const raw=c.valueOf(question), measured=percentage(raw);
        const message=measured!==null?formatRate(measured):raw?'Entre 0 et 100 %':'À calculer';
        return '<tr><th scope="row">'+c.e(row.label)+'</th><td><b>'+c.e(row.yes)+'</b>'+
          '<progress aria-hidden="true" value="'+c.e(row.yes)+'" max="'+c.e(c.state.answers.total.value)+'"></progress></td>'+
          '<td data-rate-chart="'+row.rate+'"><b>'+c.e(message)+'</b><progress aria-hidden="true" max="100" value="'+(measured??0)+'"'+(measured===null?' hidden':'')+'></progress></td></tr>';
      }).join('')+'</tbody></table></section>';
  }

  function rates(c){
    const rows=survey(c);
    const fields=c.m.questions.map((q,index)=>{
      const formula=index<rows.length?'<p class="ce-calculation"><span>'+c.e(rows[index].yes)+'</span> ÷ <span>'+c.e(rows[index].total)+'</span> × 100</p>':'';
      return '<div class="ce-worksheet-row">'+formula+c.field(q)+'</div>';
    }).join('');
    return '<div class="ce-rates">'+projectQuote(c)+'<div class="ce-calculations" aria-label="Mes calculs">'+fields+'</div>'+graph(c)+'</div>';
  }

  // On a restored pre-investigation save, keep selected statements. An empty
  // checkbox in an unsubmitted older draft doesn't tell us the student's intent.
  function verdicts(c){
    const q=c.m.questions[0],a=c.state.answers[q.id],oldValue=c.valueOf(q);
    const marked=String(oldValue).split(',');
    const held=c.work.classement;
    return q.items.map((_,i)=>{
      if(!window.NCRCore.done(a) && Array.isArray(held)){
        return ['retenir','ecarter'].includes(held[i])?held[i]:'';
      }
      if(marked.includes(String(i)))return 'retenir';
      if(window.NCRCore.done(a)||(a.attempts>0 && oldValue===a.value))return 'ecarter';
      return '';
    });
  }

  function filing(c){
    const q=c.m.questions[0],choices=verdicts(c),done=window.NCRCore.done(c.state.answers[q.id]);
    const pending=choices.indexOf('');
    const editing=c.work.affichee;
    const active=!done&&/^[0-4]$/.test(editing)?Number(editing):done?-1:pending;
    const table=survey(c).slice(0,2).map(row=>
      '<li><strong>'+c.e(row.label)+'</strong> '+c.e(row.yes)+' satisfaits sur '+c.e(row.total)+' · <b>'+c.e(c.state.answers[row.rate].value)+' %</b></li>'
    ).join('');
    const slip=active<0?'':'<div class="ce-slip"><span>Affirmation '+(active+1)+' sur '+q.items.length+'</span>'+
      '<p id="ce-assertion" tabindex="-1">'+c.e(q.items[active])+'</p>'+
      '<div class="ce-actions" role="group" aria-label="Décision sur cette affirmation">'+
      decision(active,'retenir','Étayée par le dossier',choices[active])+
      decision(active,'ecarter','Non établie',choices[active])+'</div></div>';
    function decision(i,value,label,current){
      return '<button type="button" data-enquete="classer" data-value="'+i+':'+value+'" aria-pressed="'+(current===value)+'">'+label+'</button>';
    }
    const folders=[['retenir','Étayées par le dossier'],['ecarter','Non établies']].map(([code,title])=>{
      const statements=q.items.flatMap((item,i)=>{
        if(choices[i]!==code)return [];
        const revise=done?'':' <button type="button" class="ce-revise" data-enquete="relire" data-value="'+i+'" aria-label="Reclasser l’affirmation '+(i+1)+'">Reclasser</button>';
        return ['<li>'+c.e(item)+revise+'</li>'];
      });
      return '<section class="ce-folder"><h4>'+title+' <span>'+statements.length+'</span></h4>'+
        (statements.length?'<ul>'+statements.join('')+'</ul>':'<p>Aucune affirmation classée</p>')+'</section>';
    }).join('');
    return '<div class="ce-proof">'+
      '<details class="ce-protocol"><summary>Consulter mes taux et le protocole</summary><ul>'+table+'</ul>'+
      '<p>La question et la période sont identiques pour les deux groupes. Aucun test de significativité n’est prévu.</p></details>'+
      '<div class="session-field" data-field="verdict" role="group" aria-label="Classement des affirmations">'+slip+
      '<h3 class="ce-filing-title" id="ce-classification" tabindex="-1">Mon classement</h3>'+
      '<div class="ce-files">'+folders+'</div>'+c.marker(q)+'</div></div>';
  }

  function questionsText(c){
    return interview.map(item=>typeof c.work[item.id]==='string'?c.work[item.id].trim().slice(0,500):'');
  }

  function interviews(c){
    const complete=window.NCRCore.missionDone(c.m,c.state),values=questionsText(c);
    if(complete && !values.some(Boolean)){
      const oldNote=c.notes.suite;
      return '<div class="ce-audition">'+c.field(c.m.questions[0])+
        '<section class="ce-guide"><h3>Mon entretien</h3><p>Cette étape a été validée dans la version précédente. Tu peux relire et ajuster tes questions dans ton rapport final.</p>'+
        (oldNote?'<blockquote>'+c.e(oldNote)+'</blockquote>':'')+'</section></div>';
    }
    const prompts=interview.map(({id,label,prompt},i)=>
      '<div class="ce-interview"><label for="ce-'+id+'">'+label+'</label><p id="ce-tip-'+id+'">'+prompt+'</p>'+
      '<textarea id="ce-'+id+'" data-enquete-note="'+id+'" maxlength="500" rows="3" aria-describedby="ce-tip-'+id+'"'+(complete?' readonly':'')+'>'+c.e(values[i])+'</textarea></div>'
    ).join('');
    return '<div class="ce-audition">'+c.field(c.m.questions[0])+
      '<section class="ce-guide"><h3>Mon guide d’entretien</h3>'+prompts+'</section></div>';
  }

  function render(c){
    if(c.m.id==='taux')return rates(c);
    if(c.m.id==='preuve')return filing(c);
    return interviews(c);
  }

  function act(c,d){
    if(c.m.id!=='preuve'||window.NCRCore.done(c.state.answers.verdict))return null;
    if(d.enquete==='relire'&&/^[0-4]$/.test(d.value)){
      c.work.affichee=d.value;
      return '#ce-assertion';
    }
    const match=d.enquete==='classer' && /^([0-4]):(retenir|ecarter)$/.exec(d.value);
    if(!match)return null;
    const choices=verdicts(c);
    choices[Number(match[1])]=match[2];
    c.work.classement=choices;
    delete c.work.affichee;
    const selected=choices.flatMap((value,i)=>value==='retenir'?[String(i)]:[]);
    c.drafts.verdict=selected.length?selected.join(','):choices.includes('')?'':'Aucune';
    return choices.includes('')?'#ce-assertion':'#ce-classification';
  }

  function requirement(c){
    if(window.NCRCore.missionDone(c.m,c.state))return '';
    if(c.m.id==='preuve'&&verdicts(c).includes(''))return 'Classe chaque affirmation avant de vérifier ton dossier.';
    if(c.m.id==='suite'){
      const [experience,attentes]=questionsText(c);
      if(!experience || !attentes)return 'Prépare une question sur l’expérience de retrait et une sur les attentes.';
      const normalize=value=>value.toLocaleLowerCase('fr').replace(/[\s?!.,;:«»"’'-]+/g,' ').trim();
      const first=normalize(experience),second=normalize(attentes);
      if(!first||!second)return 'Écris le texte de chaque question pour préparer ton entretien.';
      if(first===second)return 'Tes deux questions sont identiques. Adapte chacune à son sujet.';
    }
    return '';
  }

  function detailText(c){
    const result=[];
    const values=questionsText(c);
    for(const [i,item] of interview.entries())if(values[i])result.push(item.label+' — '+values[i]);
    return result;
  }

  function report(c,html){
    const rows=survey(c).map(row=>'<tr><th scope="row">'+c.e(row.label)+'</th><td>'+c.e(row.yes)+'</td><td>'+c.e(row.no)+'</td>'+
      '<td>'+c.e(row.total)+'</td><td>'+c.e(c.state.answers[row.rate].value)+' %</td></tr>').join('');
    const annex='<details class="ce-report-data"><summary>Relire le commentaire et le tableau vérifié</summary>'+projectQuote(c)+
      '<div class="ce-overflow" role="region" aria-label="Relevé de Maison Lecture" tabindex="0"><table><caption>Relevé de Maison Lecture</caption><thead><tr>'+
      ['Groupe','Satisfaits','Insatisfaits','Répondants','Taux'].map(t=>'<th scope="col">'+t+'</th>').join('')+
      '</tr></thead><tbody>'+rows+'</tbody></table></div></details>';
    const values=questionsText(c);
    const notes=values.some(Boolean)?'<section class="ce-report-interviews"><h3>Mes questions d’entretien</h3><dl>'+
      values.map((text,i)=>text?'<dt>'+interview[i].label+'</dt><dd data-ce-saved-question>'+c.e(text)+'</dd>':'').join('')+'</dl>'+
      '<button type="button" class="ce-insert" data-ce-insert>Insérer mes questions dans le rapport</button><p class="ce-insert-message" role="status"></p></section>':'';
    return '<div class="ce-report">'+html.replace('<h2>Un rapport en trois parties</h2>','<h2>Rectificatif du commentaire</h2>'+annex+notes)+'</div>';
  }

  if(typeof document!=='undefined'){
    document.addEventListener('focusin',event=>{
      const target=event.target;
      if(target.id!=='ce-assertion'&&target.id!=='ce-classification')return;
      requestAnimationFrame(()=>{
        if(document.activeElement===target)target.scrollIntoView({block:'nearest',behavior:'instant'});
      });
    });
    document.addEventListener('input',event=>{
      const input=event.target;
      if(!rateIds.slice(0,2).includes(input.dataset?.question))return;
      const chart=document.querySelector('[data-rate-chart="'+input.dataset.question+'"]');
      if(!chart)return;
      const value=percentage(input.value), bar=chart.querySelector('progress');
      chart.querySelector('b').textContent=value!==null?formatRate(value):input.value.trim()?'Entre 0 et 100 %':'À calculer';
      bar.value=value??0;
      bar.hidden=value===null;
    });
    document.addEventListener('click',event=>{
      const button=event.target.closest('[data-ce-insert]');
      if(!button)return;
      const sheet=button.closest('.ce-report-interviews'),field=button.form?.querySelector('#report-text');
      if(!field)return;
      const missing=Array.from(sheet.querySelectorAll('[data-ce-saved-question]'),el=>el.textContent.trim())
        .filter(value=>value&&!field.value.includes(value));
      const notice=sheet.querySelector('.ce-insert-message');
      if(!missing.length){notice.textContent='Ces questions figurent déjà dans ton texte.';return;}
      const appendix=(field.value.trim()?'\n\n':'')+missing.join('\n');
      if(field.value.length+appendix.length>field.maxLength){
        notice.textContent='La place restante est insuffisante. Tes questions sont conservées dans le relevé détaillé.';
        return;
      }
      field.value+=appendix;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      notice.textContent='Questions ajoutées à ton texte.';
      field.focus();
      field.setSelectionRange(field.value.length,field.value.length);
    });
  }

  window.NCRContreEnquete={render,act,requirement,detailText,report};
})();
