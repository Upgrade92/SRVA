(() => {
  'use strict';
  // srva7-data.results.rows.factor & srva8-data.results.rows, complete cells only.
  // Twelve tasks per cell. Totals [exact hits, confidence, Brier] in arm order.
  const arms = ['00','10','01','11'];
  const totals = [
    [7,'sol','1',[[12,11.63,.0139],[12,11.69,.0101],[12,11.65,.0145],[11,11.72,.968]]],
    [7,'luna','1',[[11,12,1],[5,12,7],[10,12,2],[11,12,1]]],
    [8,'sol','A',[[12,11.982,.000036],[12,11.88,.0012],[12,11.88,.0012],[12,11.985,.000021]]],
    [8,'sol','B',[[12,11.907,.000903],[11,11.985,.996021],[12,11.988,.000012],[12,11.988,.000012]]],
    [8,'luna','A',[[0,11.86,11.7218],[0,11.66,11.3366],[1,9.38,6.9202],[0,11.87,11.7415]]],
    [8,'luna','B',[[4,7.59,3.2337],[2,11.86,9.762],[1,4.2,1.36],[3,6.09,2.8701]]]
  ];
  // Published bootstrap endpoints as fractions of 48 (V7) and 96 (V8).
  const limits = {7:[[-10,-3],[0,8],[4,20]],8:[[-6,2],[-4,4],[-2,20]]};
  const weights = [[-.5,.5,-.5,.5],[-.5,-.5,.5,.5],[1,-1,-1,1],[-1,0,0,1]];
  const formulas = ['½ × [(10 − 00) + (11 − 01)]','½ × [(01 − 00) + (11 − 10)]','(11 − 01) − (10 − 00)','11 − 00'];
  const links = {H01:[8,1],H02:[8,0],H03:[7,0],H04:[7,1]};
  const state = {study:8,model:'all',block:'all',contrast:0};
  let previousLink, openGuide = false;
  function analyse(study,model,block,contrast) {
    const groups = totals.filter(([v,m,b]) => v===study && (model==='all'||model===m) && (block==='all'||b===block));
    const n = 12 * groups.length;
    const values = arms.map((_,i) => [0,1,2].map(j=>groups.reduce((sum,g)=>sum+g[3][i][j],0)/n));
    const delta = [0,1,2].map(j=>values.reduce((sum,a,i)=>sum+a[j]*weights[contrast][i],0));
    return {n,values,delta};
  }

  window.historyView = (root,optionalId) => {
    const {t,fmt,esc,download} = window.S;
    if (Object.hasOwn(links,optionalId) && previousLink!==optionalId) {
      [state.study,state.contrast] = links[optionalId];
      state.block = state.model = 'all';
    }
    previousLink = optionalId;
    const words = {
      8:[t('Deduktiv','Deductive'),t('Skeptisch','Skeptical')],
      7:[t('Systematisch','Systematic'),t('Konsistent','Consistent')]
    };
    const pair = v => words[v].join(' × ');
    const num = (x,d=2)=>fmt(Math.abs(x)<.5*10**-d ? 0 : x,d);
    const signed = (x,d=2)=>(x>=.5*10**-d?'+':'')+num(x,d);
    const pp = x=>signed(x*100)+t(' PP',' pp');
    const pct = x=>num(x*100,1)+' %';
    const models = {all:t('Beide gleich gewichtet','Equally weighted'), sol:'GPT-6.2 Sol',luna:'GPT-6 Luna'};
    function pick(name,title,options,disabled=false) {
      return `<label>${title}<select data-hpick="${name}" ${disabled?'disabled':''}>${Object.entries(options).map(([id,label])=>`<option value="${id}" ${String(state[name])===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
    }
    function render() {
      const {study:v,model,block,contrast:c} = state;
      const is8 = v===8, b = is8 ? block : '1';
      const choices = [...words[v],t('Interaktion','Interaction'),t('Beide gegenüber Kontrolle','Both vs control')];
      const {n,values,delta} = analyse(v,model,b,c);
      const full = model==='all' && (!is8 || b==='all');
      const band = full && c<3 ? limits[v][c].map(x=>pp(x/(is8?96:48))).join(t(' bis ',' to ')) : '';
      const interval = band
        ? t(`Bedingtes ${is8?'98,33':'95'}-%-Bootstrapband von ${band}. Es erfasst die Aufgabenstreuung in den beobachteten Kontexten.`,
            `Conditional ${is8?'98.33':'95'}% bootstrap interval from ${band}. It captures task variation within the observed contexts.`)
        : t('Für diese Auswahl wird kein Unsicherheitsband ausgewiesen.','No uncertainty interval is reported for this selection.');
      const notes = [
        t('Wie ändert sich die Trefferquote beim ersten Wortwechsel, gemittelt über beide Varianten des zweiten Worts?','How does the first substitution change accuracy, averaged across both versions of the second word?'),
        t('Wie ändert sich die Trefferquote beim zweiten Wortwechsel, gemittelt über beide Varianten des ersten Worts?','How does the second substitution change accuracy, averaged across both versions of the first word?'),
        t('Wie stark ändert der zweite Wortwechsel den Effekt des ersten? Auch bei positiver Interaktion kann die Kombination hinter der Kontrolle liegen.','How much does the second substitution change the effect of the first? A positive interaction can still leave the combination below control.'),
        t('Wie schneidet die Kombination im direkten Vergleich mit beiden Kontrollwörtern ab?','How does the combination perform against the two control words together?')
      ];
      const labels = is8
        ? [[t('geordnet','methodically'),t('deduktiv','deductively')],[t('bedächtig','deliberately'),t('skeptisch','skeptically')]]
        : [[t('nacheinander','in sequence'),t('systematisch','systematically')],[t('unabhängig','independently'),t('konsistent','consistently')]];
      const armName = a=>labels[0][a[0]]+' · '+labels[1][a[1]];
      const compare = is8 ? ['A','B'].map(k=>['Block '+k,analyse(v,model,k,c).delta[0]])
                          : ['sol','luna'].map(m=>[models[m],analyse(v,m,b,c).delta[0]]);
      const unit = t('Prozentpunkte','percentage points');
      const rows = values.map(([hits,confidence,brier],i)=>`<tr>
        <th scope="row"><span class="hist-code">${arms[i]}</span> ${armName(arms[i])}</th>
        <td>${Math.round(n*hits)}/${n}</td><td><span class="hist-pct"><svg width="84" height="8" viewBox="0 0 100 8" aria-hidden="true"><rect width="100" height="8" rx="3" fill="var(--line)"/><rect width="${100*hits}" height="8" rx="3" fill="var(--teal)"/></svg>${pct(hits)}</span></td>
        <td>${pct(confidence)}</td><td>${num(brier,4)}</td></tr>`).join('');
      root.innerHTML=`<div class="hist">
        <section class="card">
          <span class="tag">${t('V7 und V8 · explorativ','V7 and V8 · exploratory')}</span>
          <h2>${t('Wie wirken zwei Wörter zusammen?','How do two words work together?')}</h2>
          <p>${t('Vier der 30 Begriffe stammen aus diesen beiden Pilotstudien. Sie liefern die einzigen zwei untersuchten Wortpaare von 435 möglichen. Wegen unterschiedlicher Aufgaben und Vergleichswörter bleiben die Ergebnisse von V9 getrennt.','Four of the 30 descriptors come from these two pilots. They cover the only two studied word pairs out of 435 possible pairs. Different tasks and control words keep these results separate from V9.')}</p>
          <div class="hist-controls">
            ${pick('study',t('Versuch','Study'),{8:'V8 · '+pair(8),7:'V7 · '+pair(7)})}
            ${pick('contrast',t('Kontrast','Contrast'),choices)}
            ${pick('model',t('Modell','Model'),models)}
            ${pick('block',t('Aufgabenblock','Task block'),is8?{all:'A + B',A:'A',B:'B'}:{all:t('Nur ein Block','Single block')},!is8)}
          </div>
          <div class="hist-summary" role="status" aria-atomic="true">
            <div><span class="muted">${t('Δ Trefferquote','Δ Accuracy')} · ${choices[c]}</span>
              <strong class="hist-change">${pp(delta[0])}</strong>
              <small>${t('PP bedeutet','pp means')} ${unit}</small></div>
            <div><b>${notes[c]}</b><p class="hist-formula">${formulas[c]}</p><small class="muted">${interval}</small></div>
          </div>
          <div class="hist-compare">
            ${compare.map(([key,x])=>`<div>${key}<b>${pp(x)}</b></div>`).join('')}
            <div>${t('Δ Sicherheit','Δ Confidence')}<b>${pp(delta[1])}</b></div>
            <div>${t('Δ Brier-Verlust','Δ Brier loss')}<b>${signed(delta[2],4)}</b></div>
          </div>
          <p class="muted">${is8 ? t('Zum Vergleich stehen beide Blöcke für die gewählte Modellansicht nebeneinander. A und B enthalten je zwölf verschiedene Aufgaben, die für beide Modelle gleich sind.','Both blocks are shown for comparison using the selected model view. A and B each contain 12 distinct tasks shared by both models.') : t('Zum Vergleich stehen beide Modelle nebeneinander. Jedes Modell erhielt zwölf eigene Aufgaben pro Bedingung in einem einzigen Durchlauf. Ein direkter Leistungsvergleich wäre irreführend.','Both models are shown for context. Each model had its own set of 12 tasks per condition in a single run. Their absolute scores cannot be ranked fairly.')}</p>
          <h3>${t('Die vier Bedingungen','Four conditions')} · V${v}</h3>
          <p>${t('Jede 1 steht für ein ersetztes Wort. 00 enthält die beiden Kontrollwörter, 11 beide untersuchten Wörter.','Each 1 marks a substitution. 00 uses both control words and 11 uses both test words. The labels translate the German originals.')}</p>
          <div class="scroll" tabindex="0" role="region" aria-label="${t('Messwerte je Bedingung','Metrics by condition')}"><table>
            <thead><tr>${[t('Wortpaar','Word pair'),t('Treffer','Hits'),t('Trefferquote','Accuracy'),t('Sicherheit','Confidence'),t('Brier-Verlust','Brier loss')].map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
            <tbody>${rows}</tbody></table></div>
          <p class="muted">${t('Sicherheit ist die vom Modell angegebene Wahrscheinlichkeit für eine richtige Antwort. Der Brier-Verlust mittelt die quadrierten Abweichungen zwischen dieser Angabe und dem tatsächlichen Ergebnis (0 oder 1). Kleinere Werte sind besser.','Confidence is the probability the model assigns to being correct. Brier loss averages squared differences between this probability and the actual outcome (0 or 1). Lower is better.')}</p>
          <div class="row"><button type="button" class="btn" data-hdownload>${t('Auswahl speichern (JSON)','Save selection (JSON)')}</button>
          <button type="button" class="btn" data-hreset>${t('Filter zurücksetzen','Reset filters')}</button></div>
          <details data-hguide ${openGuide?'open':''}><summary>${t('Versuchsaufbau und Grenzen','Design and limitations')}</summary>
          <p>${is8?t('V8 umfasst 192 Antworten in 16 getrennten Modellkontexten. Alle drei Gesamtbänder schließen null ein. Bei der Interaktion wechselt das Vorzeichen zwischen den Blöcken im Modellmittel.','V8 contains 192 responses across 16 model contexts. All three overall intervals include zero. The interaction changes sign across blocks when averaged over models.'):t('V7 umfasst hier 96 Antworten in acht Modellkontexten. Der getrennte Längenversuch ist weiter unten dokumentiert. Der kleine Wortversuch hat keine unabhängige Wiederholung.','This V7 study contains 96 responses across eight model contexts. The separate length study is documented below. The small word study has no independent replication.')}</p>
          <p>${t('Die Sätze stimmen in Wort- und Zeichenzahl überein. Kontrollwörter haben selbst eine Bedeutung. Die Effekte gelten für diese konkreten deutschen Formulierungen. Aufgaben im selben Kontext sind voneinander abhängig.','The sentences match in word and character counts. Control words carry meaning too. Effects apply to these specific German phrases. Tasks in the same context are dependent.')}</p>
          <p><b>${t('Originale Wortwechsel','Original German substitutions')}</b> · <span lang="de">${is8?'geordnet → deduktiv · bedächtig → skeptisch':'nacheinander → systematisch · unabhängig → konsistent'}</span></p>
          </details>
        </section>
        <section class="card"><h2>${t('Von der Simulation zum Wortvergleich','From simulation to word comparisons')}</h2>
          ${timeline(t).map(([title,finding,limit],i)=>`<article class="hist-stage"><span class="hist-version">V${8-i}</span><div><h3>${title}</h3><p>${finding}</p><small class="muted">${limit}</small></div></article>`).join('')}
        </section></div>`;
      root.querySelectorAll('[data-hpick]').forEach(el=>el.addEventListener('change',()=>{
        const key = el.dataset.hpick;
        state[key] = key==='study'||key==='contrast' ? Number(el.value) : el.value;
        if(key==='study') state.block='all';
        render();
        root.querySelector('[data-hpick="'+key+'"]').focus({preventScroll:true});
      }));
      root.querySelector('[data-hguide]').addEventListener('toggle',event=>{openGuide=event.target.open});
      root.querySelector('[data-hreset]').addEventListener('click',()=>{
        Object.assign(state,{block:'all',model:'all',contrast:0});
        render();
        root.querySelector('[data-hpick="study"]').focus();
      });
      root.querySelector('[data-hdownload]').addEventListener('click',()=>{
        const result = {study:'V'+v,model,block:b,contrast:choices[c],formula:formulas[c],
          delta:{accuracy_pp:100*delta[0],confidence_pp:100*delta[1],brier:delta[2]},
          arms:values.map(([accuracy,confidence,brier],i)=>({arm:arms[i],words:armName(arms[i]),n,correct:Math.round(n*accuracy),accuracy,confidence,brier})),interval,exploratory:true};
        download('SRVA-V'+v+'-'+model+'-'+b+'-'+c+'.json',JSON.stringify(result,null,2));
      });
    }
    render();
  };
  // V3 strict totals from SRVA-Auditbericht. V4 through V7 use srva8-index.records.
  function timeline(t) {
    return [
      [t('Deduktiv und skeptisch','Deductive and skeptical'),
       t('Beide Wörter zusammen ergaben 27 von 48 Treffern, die Kontrollwörter 28 von 48. Die positive Interaktion von 8,33 Prozentpunkten beschreibt eine andere Frage.','Both substitutions together produced 27 hits out of 48, compared with 28 out of 48 for the controls. The positive interaction of 8.33 percentage points answers a different question.'),
       t('Zwei disjunkte Aufgabenblöcke erlauben eine erste Prüfung, wie stabil der Unterschied ist.','Two distinct task blocks offer a first check on the stability of the difference.')],
      [t('Länge und Inhalt getrennt prüfen','Separating length and content'),
       t('Im Hauptversuch erreichte die lange Prüfanweisung 70 von 96 Treffern gegenüber 76 mit gleich langer Kontrolle. Die kurze erreichte 84 gegenüber 68. Ohne Zusatz waren es 71.','In the main study the long checking instruction scored 70 out of 96 against 76 for the length-matched control. The short one scored 84 against 68. No additional instruction scored 71.'),
       t('Je Modell gab es 24 Aufgaben in zwei Durchläufen. Die 48 Antworten zur Kalibrierung und der separate Wortversuch oben sind hier ausgeschlossen.','Each model answered 24 tasks twice. These totals exclude 48 calibration responses and the separate word experiment above.')],
      [t('Geschlossene Aufgaben und freie Texte','Closed tasks and free text'),
       t('Je 96 Antworten ergaben 91 Treffer ohne Zusatz, 89 mit festem und 80 mit adaptivem Protokoll. In 24 freien Texten bewerteten zwei KI-Modelle die inhaltliche Tiefe für alle drei Bedingungen im Mittel mit 7,75 Punkten.','Out of 96 responses per condition, the baseline scored 91 hits, the fixed protocol 89 and the adaptive protocol 80. Across 24 free texts, two model judges gave each condition a mean depth score of 7.75 points.'),
       t('Beide Aufgabenarten haben eigene Maßstäbe. Es liegen keine menschlichen Bewertungen dieser Texte vor.','The two task types use different measures. No human ratings are available for these texts.')],
      [t('Beobachtbare Verhaltensprofile','Observable behaviour profiles'),
       t('Zwei Modelle lösten je 24 Aufgaben unter drei Bedingungen. Ohne Zusatz stimmten 38 von 48 Antworten exakt, mit Deskriptoren und mit Protokoll jeweils 40 von 48.','Two models each tackled 24 tasks under three conditions. Exact matches rose from 38 out of 48 at baseline to 40 out of 48 with either descriptors or a protocol.'),
       t('Die Profile beschreiben sichtbare Antworten. Interne Modellzustände wurden nicht gemessen.','Profiles describe observable responses. Internal model states were not measured.')],
      [t('Fakten in offenen Texten','Facts in open-ended texts'),
       t('In zwölf Texten fanden die KI-Bewerter im Mittel 4,10 belegte Informationseinheiten je 100 Wörter ohne Zusatz, 3,27 bei akademischer und 4,27 bei operationaler Anweisung.','In 12 texts, model judges identified a mean of 4.10 supported information units per 100 words at baseline, 3.27 with academic instructions and 4.27 with operational instructions.'),
       t('Nur zwei Dossiers und vier Texte je Bedingung. Die Dichte allein sagt wenig über die Textqualität aus.','Just two dossiers and four texts per condition. Density alone says little about text quality.')],
      [t('Fünf Begriffe in einer Anweisung','Five descriptors in one instruction'),
       t('Im ursprünglichen Audit erreichten drei Modelle zusammen mit und ohne Zusatz jeweils 105 von 120 strikten Treffern. Zwei Modelle lösten alle 40 Aufgaben in beiden Bedingungen.','In the original audit three models together scored 105 strict matches out of 120 both with and without the instruction. Two models solved all 40 tasks in both conditions.'),
       t('Bei voller Trefferzahl blieb kein Spielraum für Verbesserungen. Einzelne Wortwirkungen lassen sich aus dem Bündel nicht ableiten.','Perfect scores left no room for improvement. The bundle cannot identify individual word effects.')],
      [t('Hypothetischer Vektorraum','Hypothetical vector space'),
       t('30 Deskriptoren und zwölf Funktionskomponenten bilden eine Matrix mit 360 frei gewählten Gewichten.','Thirty descriptors and twelve functional components form a matrix of 360 hand-chosen weights.'),
       t('Das Gedankenmodell liefert keine Messwerte für die späteren Studien.','The conceptual model contributes no measurements to later studies.')]
    ];
  }
})();
