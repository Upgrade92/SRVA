(() => {
  'use strict';
  // srva9-confirmation/power-results.json. Every row groups +10 and +15 pp,
  // then repeats for the next (discordance, ICC) scenario. 1,000 runs per cell.
  // Entries give successes and both original Wilson limits in % to one decimal.
  const runs = [
    [40, [452,42.1,48.3], [878,85.6,89.7], [162,14,18.6], [430,40,46.1]],
    [60, [687,65.8,71.5], [955,94,96.6], [270,24.3,29.8], [671,64.1,69.9]],
    [80, [825,80,84.7], [965,95.2,97.5], [400,37,43.1], [818,79.3,84.1]],
    [100,[934,91.7,94.8], [983,97.3,98.9], [548,51.7,57.9], [901,88.1,91.8]],
    [120,[963,94.9,97.3], [988,97.9,99.3], [603,57.2,63.3], [938,92.1,95.1]],
    [140,[987,97.8,99.2], [996,99,99.8], [725,69.7,75.2], [941,92.5,95.4]],
    [160,[992,98.4,99.6], [1000,99.6,100], [779,75.2,80.4], [965,95.2,97.5]],
    [180,[999,99.4,100], [994,98.7,99.7], [846,82.2,86.7], [964,95.1,97.4]],
    // New validation seeds, plus the sensitivity scenario.
    [180,[999,99.4,100], [999,99.4,100], [854,83.1,87.5], [955,94,96.6], [567,53.6,59.7], [925,90.7,94]]
  ];
  const scenarios = [[30,5],[50,15],[65,25]];
  let run = runs.length - 1, effect = 0;
  const expanded = new Set();
  window.method = root => {
    const {t,fmt,data} = window.S;
    const c = data.counts;
    const option = (n,chosen,label) => `<option value="${n}"${n === chosen ? ' selected' : ''}>${label}</option>`;
    const pp = t('PP','pp');
    const rate = value => fmt(value,1) + t(' %','%');
    const grid = t('Raster','Grid');
    const validation = t('Validierung','Validation');
    root.innerHTML = `
      <article class="card">
        <span class="tag">${t('Exploratives Screening','Exploratory screening')}</span>
        <h2>${t('Was zeigen die bisherigen Vergleiche?', 'What do the comparisons show so far?')}</h2>
        <p>${t(`Für ${c.completeClosed}/26 Deskriptoren sind die geschlossenen Aufgaben vollständig. Von ${c.plannedContexts} geplanten Autorenkontexten liegen ${c.deliveredContexts} vor. D19 ist mit 8/16 Kontexten erst teilweise erhoben.`,
              `Closed tasks are complete for ${c.completeClosed}/26 descriptors. Authors have returned ${c.deliveredContexts} of ${c.plannedContexts} planned contexts. D19 is incomplete at 8/16 contexts.`)}</p>
        <div class="grid2">
          <div>
            <h3>GPT-6.2 Sol</h3>
            <strong>216/216 → 216/216 · 0 ${pp}</strong>
            <p>${t('Sol löste in beiden Bedingungen alle Aufgaben richtig. Dieser Deckeneffekt lässt keinen Raum für eine messbare Verbesserung der Trefferquote.',
                  'Sol answered every task correctly in both conditions. This ceiling leaves no room for a measurable accuracy gain.')}</p>
          </div>
          <div>
            <h3>GPT-6 Luna</h3>
            <strong>175/216 → 184/216 · +${fmt(900/216,1)} ${pp}</strong>
            <p>${t('Alle beobachteten Trefferunterschiede stammen von Luna. Über die vollständigen Vergleiche hinweg waren mit Deskriptor insgesamt neun Antworten mehr richtig.',
                  'All observed differences in accuracy came from Luna. Across the completed comparisons, Luna gave nine more correct answers in total with the descriptor.')}</p>
          </div>
        </div>
        <p class="muted">${t('Vergleich → Deskriptor. PP steht für Prozentpunkte. Nur D01–D18. Aufgaben wiederholen sich über Deskriptoren und unterscheiden sich zwischen den Modellen. Die Summen erlauben weder ein Modellranking noch eine allgemeine Prompt-Empfehlung.',
                       'Comparison → descriptor. pp means percentage points. D01–D18 only. Tasks recur across descriptors and differ between models. These totals cannot establish a model ranking or a general prompting recommendation.')}</p>
        <details>
          <summary>${t('Wie zählen wir Kontexte und Aufgaben?', 'How do we count contexts and tasks?')}</summary>
          <p>${t('Ein Kontext ist eine separate Modellsitzung. Ein Paar vergleicht dieselben Aufgaben mit zwei gleich langen Anweisungen. Zeichen- und Wortzahl stimmen überein. Tokenzahl und inhaltliche Neutralität der Vergleichsanweisung sind ungeprüft.',
                'A context is one separate model session. A pair compares the same tasks under two instructions matched for character and word counts. Token counts and the neutrality of the comparison instruction remain unverified.')}</p>
          <p>${t('Für D07–D26 sind 20 × 8 = 160 Kontextpaare geplant. Davon entfallen 80 Paare mit je sechs Aufgaben auf 480 geschlossene Aufgabenpaare. Weitere 80 Paare liefern je ein offenes Textpaar. Pro Deskriptor ergeben sich aus zwei Modellen und zwei Blöcken nur vier geschlossene Kontextpaare.',
                'D07–D26 cover 20 × 8 = 160 planned context pairs. Of these, 80 pairs with six tasks each yield 480 closed task pairs. Another 80 pairs each yield one open text pair. Two models and two blocks give only four closed context pairs per descriptor.')}</p>
          <p>${t(`Erhalten haben wir ${c.closedDelivered}/${c.plannedClosed} geschlossene Einzelantworten und ${c.openDelivered}/${c.plannedOpen} offene Texte. ${c.openValid} Texte erfüllen die Formatvorgaben. Zu ${c.ratedTexts} Texten liegen je zwei gültige Modellurteile vor. Menschliche Urteile stehen aus.`,
                `We received ${c.closedDelivered}/${c.plannedClosed} individual closed responses and ${c.openDelivered}/${c.plannedOpen} open texts. ${c.openValid} texts meet format requirements. ${c.ratedTexts} texts have two valid model reviews each. Human reviews are pending.`)}</p>
        </details>
      </article>
      <article class="card">
        <span class="tag">${t('Bestätigungsstudie · noch keine Messungen', 'Confirmation study · no measurements yet')}</span>
        <h2>${t('Wie wird ein Befund unabhängig geprüft?', 'How will a finding be independently tested?')}</h2>
        <p>${t('Das Protokoll wurde vorab lokal festgelegt. Eine externe Präregistrierung liegt nicht vor. Die neue neutrale Kalibrierung steht bei 0/30 Kontexten. Die unabhängige Vorprüfung und die Hauptstudie haben noch nicht begonnen.',
              'The protocol was fixed locally in advance without external preregistration. The new neutral calibration is at 0/30 contexts. Independent checks and the main study have yet to begin.')}</p>
        <div class="grid2">
          <div>
            <h3>${t('1 · Kandidaten auswählen','1 · Select candidates')}</h3>
            <p>${t('Erst nach 26 vollständigen geschlossenen Vergleichen kommen bis zu zwei Kandidaten infrage. Auch ein negativer Unterschied kann relevant sein. Es kann sein, dass kein Kandidat die Kriterien erfüllt.',
                  'Only after all 26 closed comparisons are complete can up to two candidates qualify. A negative difference can also be relevant. No candidate may qualify.')}</p>
          </div>
          <div>
            <h3>${t('2 · Schwierigere Aufgaben prüfen','2 · Check harder tasks')}</h3>
            <p>${t('Neue Aufgaben kombinieren gleichzeitige Zustandsänderungen, zeitlich geordnete Meldungen mit Widerrufen oder Optimierung unter Nebenbedingungen. Pro Modell und Aufgabenfamilie wählen wir aus fünf Stufen die mit der Trefferquote am nächsten an 65 %. Bei Gleichstand gilt die höhere Stufe.',
                  'New tasks involve simultaneous state changes, time-stamped reports with retractions, or constrained optimisation. For each model and task family, we choose the level closest to 65% accuracy among five levels. Ties favour the harder level.')}</p>
          </div>
        </div>
        <details>
          <summary>${t('Welche Regeln gelten für Auswahl, Freigabe und Bestätigung?', 'What are the selection, eligibility and confirmation rules?')}</summary>
          <p>${t('Die Auswahl verlangt mindestens 95 % Formatabdeckung, mindestens 10 PP Unterschied im Betrag und dieselbe Richtung in beiden gepoolten Blöcken. Bei Verbesserungen gilt zusätzlich die vorab festgelegte Brier-Grenze. Die Rangfolge richtet sich nach dem Betrag, bei Gleichstand nach ID.',
                'Selection requires at least 95% format coverage, an absolute difference of at least 10 pp and consistent direction in both pooled blocks. Gains must also meet the preset Brier limit. Rank by absolute difference, then by ID.')}</p>
          <p>${t('Beide Modelle müssen mit zwölf frischen Aufgaben je Familie insgesamt 35–85 % und je Familie 25–90 % richtig lösen. Mindestens 95 % müssen das Format erfüllen. Andernfalls braucht es eine neue vorab festgelegte Kalibrierung.',
                'On twelve fresh tasks per family, both models must achieve 35–85% accuracy overall, 25–90% per family and at least 95% valid formatting. Failure requires a newly specified calibration round.')}</p>
          <p>${t('Die Hauptstudie verwendet neue Aufgaben und randomisiert innerhalb jedes Kontextpaars. Der exakte zweiseitige Randomisierungstest wechselt das Vorzeichen ganzer Paarsummen. Fehlende Kontexte sperren die Analyse der Testfamilie. Fehlende oder ungültige Zeilen einer gelieferten Antwort zählen als Fehler.',
                'The main study uses new tasks with assignment randomised within each context pair. The exact two-sided randomisation test flips signs of whole pair totals. Missing contexts block analysis of the test family. Missing or invalid rows in a submitted response count as errors.')}</p>
          <p>${t('Für E3 müssen bis zu vier Tests vollständig vorliegen. Der betreffende Effekt braucht einen Holm-korrigierten p-Wert ≤ 0,05, mindestens 10 PP in Screening-Richtung und ein Intervall ohne Null. Approximative Bonferroni-Intervalle beruhen auf 10.000 Bootstrap-Stichproben ganzer Kontextpaare.',
                'E3 requires the complete family of up to four tests. The effect must have a Holm-adjusted p-value ≤ 0.05, reach at least 10 pp in the screening direction and have an interval excluding zero. Approximate Bonferroni intervals use 10,000 bootstrap samples of whole context pairs.')}</p>
        </details>
      </article>
      <article class="card">
        <span class="tag">${t('Simulation · Stichprobenplanung','Simulation · sample size planning')}</span>
        <h2>${t('Warum 180 Kontextpaare pro Modell und Kandidat?', 'Why 180 context pairs per model and candidate?')}</h2>
        <p>${t('180 war die kleinste geprüfte Größe, bei der die untere Grenze des 95-%-Wilson-Intervalls für beide Annahmen und beide Erfolgskriterien mindestens 80 % erreichte. Ein zweiter Simulationslauf prüfte diese Wahl mit neuen Zufallszahlen.',
              '180 was the smallest size tested where the lower 95% Wilson bound reached 80% for both planning scenarios and both success criteria. A second simulation run checked that choice with new random seeds.')}</p>
        <div class="row">
          <label>${t('Kontextpaare je Test','Context pairs per test')}<br>
            <select id="method-run">${runs.map(([size],i) => option(i,run,`${size} · ${i===8 ? validation : grid}`)).join('')}</select>
          </label>
          <label>${t('Angenommener Unterschied', 'Assumed difference')}<br>
            <select id="method-effect">${[10,15].map((n,i) => option(i,effect,'+'+n+' '+pp)).join('')}</select>
          </label>
        </div>
        <div id="method-result" aria-live="polite" aria-atomic="true"></div>
        <details>
          <summary>${t('Wie liest man die Simulation?', 'How do I read the simulation?')}</summary>
          <p>${t('Diskordanz bezeichnet den Anteil der Aufgabenpaare, in denen genau eine Antwort stimmt. Die Intraklassenkorrelation (ICC) beschreibt, wie stark die sechs Differenzen im selben Kontextpaar zusammenhängen. Beides sind Annahmen für eine Dirichlet-Mischung aus Gewinnen, Gleichständen und Verlusten.',
                'Discordance is the share of task pairs with exactly one correct answer. The intraclass correlation (ICC) describes how strongly the six differences within each context pair are related. Both are assumptions for a Dirichlet mixture of wins, ties and losses.')}</p>
          <p>${t('Jede Kombination beruht auf 1.000 simulierten Studien mit einem zweiseitigen Test bei α = 0,05/4 (Bonferroni). Wilson-Intervalle zeigen nur den Monte-Carlo-Fehler. Die spätere E3-Intervallregel kann die Bestätigungsrate weiter senken. Der Stresstest ist von der Auswahl ausgeschlossen.',
                'Each combination uses 1,000 simulated studies with a two-sided test at α = 0.05/4 (Bonferroni). Wilson intervals show Monte Carlo error only. The later E3 interval rule may further reduce confirmation rates. The stress test is excluded from selection.')}</p>
        </details>
      </article>`;
    root.querySelectorAll('details').forEach((detail,i) => {
      detail.open = expanded.has(i);
      detail.addEventListener('toggle', () => {
        if (detail.open) expanded.add(i);
        else expanded.delete(i);
      });
    });
    const panel = root.querySelector('#method-result');
    function show() {
      const row = runs[run], n = row[0];
      const result = scenarios.slice(0,run===8 ? 3 : 2).map(([d,icc],i) => {
        const [success,lo,hi] = row[i*2+1+effect];
        const label = i===2 ? t('Stresstest','Stress test') : t('Szenario','Scenario')+' '+(i===0 ? 'A':'B');
        const x = value => 5 + value*3.1;
        return `<div>
          <div class="row"><strong>${label} · ${rate(success/10)}</strong>
            <span class="muted">${t('Diskordanz','Discordance')} ${d}% · ICC ${icc}%</span></div>
          <svg width="100%" height="28" viewBox="0 0 320 28" preserveAspectRatio="none" aria-hidden="true">
            <rect x="5" y="10" width="310" height="8" rx="2" fill="var(--line)"/>
            <rect x="5" y="10" width="${x(success/10)-5}" height="8" rx="2" fill="${i===2 ? 'var(--gold)' : 'var(--teal)'}"/>
            <path d="M253 1V27" stroke="var(--gold)" stroke-dasharray="3 2" vector-effect="non-scaling-stroke" stroke-width="2"/>
            <path d="M${x(lo)} 6V22 M${x(lo)} 14H${x(hi)} M${x(hi)} 6V22" stroke="var(--ink)" stroke-width="2" vector-effect="non-scaling-stroke"/>
          </svg>
          <p class="muted">${success}/1000 · ${t('95-%-Wilson-Intervall','95% Wilson interval')} ${fmt(lo,1)}–${rate(hi)}</p>
        </div>`;
      }).join('');
      panel.innerHTML = `
        <h3>${n} ${t('Kontextpaare','context pairs')} · ${2*n} ${t('Sitzungen','sessions')} · ${fmt(6*n,0)} ${t('Aufgabenpaare','task pairs')}</h3>
        <p>${effect===0
          ? t('Bei +10 PP zählt, wie oft der Test einen Unterschied erkennt (Teststärke).','At +10 pp, success is the share of trials detecting a difference (statistical power).')
          : t('Bei +15 PP muss der Test einen Unterschied erkennen und der geschätzte Zuwachs mindestens 10 PP betragen.','At +15 pp, the test must detect a difference and the estimated gain must reach at least 10 pp.')}</p>
        <p class="muted">${t('Simulierte Erfolgsrate von 0 bis 100 % · gestrichelt bei 80 % · Querstrich für das Intervall','Simulated success rate from 0 to 100% · dashed line at 80% · horizontal whisker for the interval')}</p>
        ${result}
        <p>${t('Diese Simulation beschreibt die Planung. Die Bestätigungsstudie hat noch keine Modellwirkung gemessen.', 'This simulation describes the study design. The effect on models has yet to be tested in the confirmation study.')}</p>`;
    }
    root.querySelector('#method-run').addEventListener('change',e => {run = Number(e.target.value); show()});
    root.querySelector('#method-effect').addEventListener('change',e => {effect = Number(e.target.value); show()});
    show();
  };
})();
