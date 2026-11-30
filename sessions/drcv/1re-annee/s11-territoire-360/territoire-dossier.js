/* The source documents and the learner's field notes also remain available at handover. */
(function () {
  'use strict';
  const labels=['Primaire','Secondaire','Tertiaire'];
  function entry(html){
    return html.replace('session-entry illustrated','session-entry illustrated t360-entry')
      .replace('Ouvrir mon dossier','Ouvrir ma carte').replace('Reprendre mon dossier','Reprendre mon étude')
      .replace('Prévois un brouillon et une calculatrice. Ta progression reste dans ce navigateur.',
        'Ta progression est enregistrée sur cet appareil.');
  }
  function sourcebook(c){
    return '<details class="t360-sourcebook"><summary>Lire le dossier Optique Locale</summary>'+c.game.dossier.map(([title,body])=>'<h3>'+c.e(title)+'</h3><p>'+c.e(body)+'</p>').join('')+'</details>';
  }
  function report(c,html){
    const notes=c.game.missions.filter(m=>c.notes[m.id]).map(m=>'<h3>'+c.e(m.title)+'</h3><p data-fieldnote="'+c.e(m.id)+'">'+c.e(c.notes[m.id])+'</p>').join('');
    const lines=c.game.territory.map(row=>{
      const zone=c.state.answers['zone'+row.name], share=c.state.answers['part'+row.name];
      return '<tr><th scope="row">'+row.name+'</th><td>'+row.km+' km</td><td>'+row.time+' min</td><td>'+c.e(labels[zone.value]||'À établir')+'</td><td>'+row.tickets+'</td><td>'+c.e(share.value)+' %</td></tr>';
    }).join('');
    const perimeter=window.NCRTerritory.planSummary(c);
    const decision=(perimeter?'<p>'+c.e(perimeter)+'</p>':'')+NCRTrajets.detail(c).concat(NCRPerimetres.detail(c)).map(line=>'<p>'+c.e(line)+'</p>').join('');
    const atlas='<details class="t360-report-atlas"><summary>Consulter ma carte et mes calculs</summary><div class="session-table" role="region" tabindex="0" aria-label="Relevé des trois communes"><table><caption>Origine des 200 tickets anonymes</caption><thead><tr>'+['Commune','Distance','Trajet','Zone','Tickets','Part'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+lines+'</tbody></table></div>'+decision+notes+'</details>';
    if(c.notes.strategie?.trim()){
      const reuse='<div class="tt-writing-tools"><button type="button" class="tt-secondary" data-reuse-note'+(c.state.report.trim()?' disabled':'')+'>Reprendre ma note de décision</button></div>';
      html=html.replace('<label for="report-text">',reuse+'<label for="report-text">');
    }
    return '<section class="t360-report">'+html.replace('<h2>Un rapport en trois parties</h2>','<h2>Où proposer une communication locale ?</h2>'+atlas+sourcebook(c))+'</section>';
  }
  if(typeof document!=='undefined'){
    document.addEventListener('click',event=>{
      const button=event.target.closest('[data-reuse-note]');
      if(!button)return;
      const form=button.closest('#report-form'), field=form.querySelector('#report-text');
      const note=form.querySelector('[data-fieldnote="strategie"]')?.textContent;
      if(field.value.trim() || !note?.trim())return;
      field.value=note;
      field.dispatchEvent(new Event('input',{bubbles:true}));
      field.focus();
      field.setSelectionRange(field.value.length,field.value.length);
    });
    document.addEventListener('input',event=>{
      if(event.target.id!=='report-text')return;
      const button=event.target.form?.querySelector('[data-reuse-note]');
      if(button)button.disabled=Boolean(event.target.value.trim());
    });
  }
  Object.assign(window.NCRTerritory,{entry,report,sourcebook,detailLabel:'Mon étude de zone'});
})();
