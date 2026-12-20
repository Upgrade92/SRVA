(()=>{
'use strict';
const $=s=>document.querySelector(s), root=$('#content'),data=window.SRVA,{items,rows,counts:c}=data;
let lang=new URLSearchParams(location.search).get('lang');
if(!['en','de'].includes(lang))try{lang=localStorage.getItem('srva.language')}catch{}
if(!['en','de'].includes(lang)) lang=navigator.language?.startsWith('de')?'de':'en';
const t=(a,b)=>lang==='de'?a:b,fmt=(n,d=1)=>n==null?'—':Number(n).toLocaleString(t('de-DE','en-GB'),{minimumFractionDigits:d,maximumFractionDigits:d}),esc=v=>String(v??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function download(name,contents){const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([contents],{type:name.endsWith('csv')?'text/csv;charset=utf-8':'application/json;charset=utf-8'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)}
window.S={t,fmt,data,esc,download};
const name=x=>x[lang],get=id=>items.find(x=>x.id===id),complete=items.filter(x=>x.closed),pp=v=>v==null?'—':(v>0?'+':'')+fmt(v*100)+t(' PP',' pp'),pc=v=>fmt(v*100)+' %',signed=(n,d=2)=>n==null?'—':(n>0?'+':'')+fmt(n,d),tone=v=>v>0?'teal':v<0?'gold':'muted',option=(key,label,value)=>'<option value="'+esc(key)+'" '+(key===value?'selected':'')+'>'+esc(label)+'</option>',save=(id,name,obj)=>{$('#'+id).onclick=()=>download(name+'.json',JSON.stringify(obj,null,2))};
const menu=()=>({home:t('Überblick','Overview'),atlas:t('Deskriptoren','Descriptors'),lab:t('Vektorraum','Vector space'),cases:t('Fallanalyse','Case analysis'),blind:t('Blindbewertung','Blind review'),method:t('Methodik','Methods'),archive:t('Archiv','Archive')});
let state={id:'D13',filter:'all',group:'all',q:'',model:'all',block:'all',matrix:false},idx=complete.findIndex(x=>x.id==='D13');
const models=['gpt-6.2-sol','gpt-6-luna'],labelModel=m=>m===models[0]?'GPT-6.2 Sol':m===models[1]?'GPT-6 Luna':t('Beide Modelle','Both models');
const order=()=>t(['Tiefenanalyse','Falsifikation','Logik','Synthese','Informationsdichte'],['Deep analysis','Falsification','Logic','Synthesis','Information density']);
const card=(url,tag,title,description)=>'<a class="card" href="#'+url+'"><span class="tag">'+tag+'<span aria-hidden="true">↗</span></span><h3>'+title+'</h3><p>'+description+'</p></a>';
const page=(tag,heading,sub='')=>'<div class="pagehead"><div class="eyebrow">'+tag+'</div><h1>'+heading+'</h1>'+(sub?'<p class="lead">'+sub+'</p>':'')+'</div>';
function home(){
 const n=complete.length,k=items.slice().filter(x=>x.id>='D07'&&x.id<='D26'&&x.closed).length;
 root.innerHTML=`<section class="hero"><div><div class="eyebrow">${t('Vektorlabor · Studie 09','Vector lab · Study 09')}</div>
 <h1>${t('Was verändert<br><em>ein Wort?</em>','What changes<br><em>with one word?</em>')}</h1>
 <p class="lead">${t('Wie oft lösen Sprachmodelle dieselbe Aufgabe besser, wenn sich eine Anweisung ändert? Vergleiche die Antworten zweier Modelle, Aufgabe für Aufgabe.','How often do language models solve the same problem more accurately when an instruction changes? Compare two models, one task at a time.')}</p>
 <div class="row"><a class="btn primary" href="#atlas">${t('Ergebnisse erkunden','Explore results')} <span aria-hidden="true">→</span></a><a href="#lab" class="btn">${t('3D-Vektorraum','3D vector space')}</a></div>
 <div class="space badge">${t('Explorative Studie · Bestätigung steht aus','Exploratory study · Confirmation pending')}</div></div>
 <figure><div id="wheel"></div><figcaption class="subdial"><button id="prev" aria-label="${t('Vorheriger Deskriptor','Previous descriptor')}">←</button><a id="feature" aria-live="polite"></a><button id="next" aria-label="${t('Nächster Deskriptor','Next descriptor')}">→</button></figcaption></figure></section>
 <div class="stats">${[[n,26,t('Vergleiche abgeschlossen¹','Completed comparisons¹')],[c.deliveredContexts,416,t('Modellsitzungen','Model sessions')],[c.closedDelivered,1248,t('Geschlossene Antworten','Closed-task answers')],[c.ratedTexts,c.openDelivered,t('Texte mit zwei Urteilen','Texts with two ratings')]].map(([v,d,s])=>`<div><b>${v}<span> / ${fmt(d,0)}</span></b><small>${s}</small></div>`).join('')}</div>
 <h2>${t('Was die Zahlen zeigen','Reading the results')}</h2>
 <p class="muted">${t('¹ Beide Modelle, beide Bedingungen und beide Aufgabenblöcke sind für diese geschlossenen Vergleiche vollständig. Von den 20 zuletzt eingeplanten Deskriptoren sind '+k+' so weit.','¹ Closed comparisons include both models, both conditions and both task blocks. Of the 20 most recently scheduled descriptors, '+k+' are complete.')}</p>
 <div class="grid3 topics">
 ${card('cases/D13/gains','01 · '+t('Einzelfall','Case study'),t('Drei zusätzliche Treffer','Three additional hits'),t('D13 brachte bei Luna drei Treffer mehr. Sol löste schon im Vergleich alle zwölf Aufgaben richtig. Sieh dir die Antworten an.','For D13, Luna got three more answers right. Sol already solved all twelve control tasks correctly. Inspect the answers.'))}
 ${card('method','02 · '+t('Grenzen','Limits'),t('Wenn 100 % zu wenig verraten','What 100% cannot tell us'),t('Für Sol ließ sich keine Verbesserung mehr messen. Prüfe, wie schwierigere Aufgaben und größere Stichproben helfen sollen.','Sol had no room to improve. See the design for harder tasks and larger samples.'))}
 ${card('blind','03 · '+t('Textqualität','Text quality'),t('Ein eigenes Urteil bilden','Judge for yourself'),t('Bewerte deutsche Originaltexte anhand der Dossiers, ohne zu wissen, welches Modell sie verfasst hat.','Review original German texts against their source briefs without seeing which model wrote them.'))}</div>
 <div class="note">${t('Die Grafik zeigt Unterschiede in Prozentpunkten. Türkis außen bedeutet mehr Treffer, Gold innen weniger. Wähle eine Kennung, um das Ergebnis zu öffnen. Die Aufgaben wurden zwischen Deskriptoren wiederverwendet.','The chart shows percentage point differences. Teal extends out for gains and gold in for losses. Choose an ID to open the result. Tasks were reused across descriptors.')}</div>`;
 function wheel(){
  const pol=(a,r)=>[230+Math.sin(a)*r,215-Math.cos(a)*r],at=p=>p.map(x=>x.toFixed(2)).join(' ');
  let g='<g fill="none" stroke="#335563">'+[96,125,155,185].map(r=>'<circle cx="230" cy="215" r="'+r+'" '+(r===155?'stroke="#7a9aab"':'stroke-dasharray="2 5"')+'/>').join('')+'</g>';
  for(let i=0;i<180;i++){const a=i*Math.PI/90;g+='<path stroke="#527180" d="M'+at(pol(a,181))+' L'+at(pol(a,i%5?184:188))+'"/>'}
  complete.forEach((v,i)=>{const a=i*2*Math.PI/n,y=v.closed.accuracy,r=155+165*y,[x1,y1]=pol(a,204),[x2,y2]=pol(a,r),color=y>0?'#62decd':y<0?'#efbd76':'#95b0c2';
  g+=`<g data-idx="${i}"><title>${v.id} · ${esc(name(v))} · ${pp(y)}</title><path d="M${at(pol(a,98))}L${at(pol(a,186))}" stroke="#345966"/><path d="M${at(pol(a,155))}L${at(pol(a,r))}" stroke="${color}" stroke-width="8" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="5" fill="${color}"/>${i===idx?`<circle cx="${x2}" cy="${y2}" r="10" stroke="white" fill="none"/>`:''}<text x="${x1}" y="${y1+5}" font-size="15" fill="${i===idx?'#fff':color}">${v.id}</text><path stroke="transparent" stroke-width="34" d="M${at(pol(a,108))}L${at(pol(a,211))}"/></g>`});
  const v=complete[idx];
  $('#wheel').innerHTML=`<svg class="dial" aria-hidden="true" viewBox="0 -3 460 438" text-anchor="middle">${g}<circle cx="230" cy="215" r="95" fill="#0b2333" stroke="#345665"/><text x="230" y="185" fill="#c6d6de" font-size="15">${v.id} · Δ</text><text x="230" y="227" fill="#fff" style="font:400 32px var(--f)">${pp(v.closed.accuracy)}</text><text x="230" y="255" fill="#a9bfcc" font-size="14">${t('Trefferquote','Accuracy')}</text></svg>`;
  $('#feature').textContent=name(v)+' ↗';$('#feature').href='#atlas/'+v.id;
  $('#wheel').querySelectorAll('[data-idx]').forEach(x=>{x.onclick=()=>{idx=Number(x.dataset.idx);wheel()}})
 }
 $('#prev').onclick=()=>{idx=(idx+n-1)%n;wheel()};$('#next').onclick=()=>{idx=(idx+1)%n;wheel()};wheel()
}
const allPairs=(id,m='all',b='all')=>{
 const pairs=new Map();
 for(const [d,model,block,task,arm,answer,confidence,correct,valid] of rows){
 if(d!==id||m!=='all'&&m!==model||b!=='all'&&b!==block)continue;
 const key=model+task;
 if(!pairs.has(key))pairs.set(key,{d,model,block,task});
 pairs.get(key)[arm]={answer,confidence,correct,valid}
 }
 return [...pairs.values()].filter(p=>p[0]&&p[1])
};
function summary(id,m='all',b='all'){
 if(!get(id)?.closed)return null;
 const a=allPairs(id,m,b),n=a.length,avg=f=>a.reduce((s,p)=>s+f(p),0)/n;
 const hit=i=>avg(p=>p[i].correct),delta=fn=>avg(p=>fn(p[1])-fn(p[0]));
 return {n,a:hit(0),b:hit(1),d:delta(r=>r.correct),br:delta(r=>(r.confidence-r.correct)**2),co:delta(r=>r.confidence),
 win:a.filter(x=>x[0].correct<x[1].correct).length,loss:a.filter(x=>x[0].correct>x[1].correct).length}
}
const modelSelect=(s,id='model')=>`<label>${t('Modell','Model')}<select id="${id}">${['all',...models].map(x=>option(x,labelModel(x),s)).join('')}</select></label>`;
const blockSelect=(s,id='block')=>`<label>${t('Block','Block')}<select id="${id}">${['all','A','B'].map(x=>option(x,x==='all'?'A + B':x,s)).join('')}</select></label>`;
const box=(title,value)=>`<div class="inset"><small>${title}</small><div class="metric">${value}</div></div>`;
function atlas(){
 root.innerHTML=page('SRVA 09 · '+t('Vergleich','Comparison'),t('Deskriptoratlas','Descriptor atlas'),t('Wähle eine Anweisung. Die Differenz zeigt die Trefferquote mit dem Deskriptor abzüglich der Quote mit dem gleich langen Vergleichssatz.','Choose an instruction. The difference is accuracy with the descriptor minus accuracy with a length-matched control.'))+`
 <div class="row between"><div class="row">${modelSelect(state.model)}${blockSelect(state.block)}</div><div class="row"><a href="#matrix" class="btn">${t('Messmatrix','Evidence matrix')}</a><button id="export">${t('Daten exportieren','Export data')} ↓</button></div></div>
 <div class="split space"><section class="card chooser"><div class="filters">
 <label>${t('Name oder Kennung','Name or ID')}<input id="query" type="search" value="${esc(state.q)}" placeholder="${t('z. B. granular oder D13','e.g. granular or D13')}"></label>
 <label>${t('Gruppe','Group')}<select id="group">${option('all',t('Alle Gruppen','All groups'),state.group)+order().map((g,i)=>option(String(i),g,state.group)).join('')}</select></label>
 <label>${t('Status','Status')}<select id="filter">${['all','complete','pending','old'].map((k,i)=>option(k,t(['Alle','Vollständig','Ausstehend','Archiv'],['All','Complete','Pending','Archive'])[i],state.filter)).join('')}</select></label>
 </div><div class="items" id="list"></div></section><div id="detail" tabindex="-1"></div></div>`;
 $('#export').onclick=()=>download('SRVA-09-'+lang+'.json',JSON.stringify({schema:'srva-public-v1',language:lang,counts:c,sourceSHA256:data.source,protocolSHA256:data.protocol,items:items.map(({base,...x})=>x),columns:['descriptor','model','block','task','intervention','answer','confidence','correct','valid'],rows},null,2));
 function list(){
 const q=state.q.toLowerCase().trim(),options=items.filter(v=>(state.group==='all'||String(v.group)===state.group)&&[v.de,v.en,v.id].join(' ').toLowerCase().includes(q)&&({all:1,complete:v.closed,pending:!v.closed&&v.id[0]==='D',old:v.id[0]==='H'})[state.filter]);
 $('#list').innerHTML=options.map(x=>{const s=summary(x.id,state.model,state.block);return `<button class="item" aria-pressed="${x.id===state.id}" data-id="${x.id}"><code>${x.id}</code><span>${name(x)}</span><small class="${tone(s?.d)}">${s?pp(s.d):x.id[0]==='H'?t('Archiv','Archive'):x.n+'/8'}</small></button>`}).join('')||`<p>${t('Keine Treffer.','No matches.')}</p><button id="clear">${t('Filter zurücksetzen','Reset filters')}</button>`;
 if($('#clear'))$('#clear').onclick=()=>{Object.assign(state,{group:'all',filter:'all',q:''});atlas();$('#query').focus()};
 $('#list').querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{state.id=b.dataset.id;history.replaceState(null,'','#atlas/'+state.id);$('#list').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));detail();if(innerWidth<931){$('#detail').focus();$('#detail').scrollIntoView()}});
 }
 function detail(){
 const x=get(state.id),s=summary(x.id,state.model,state.block),o=x.open;
 let h=`<div class="card"><div class="eyebrow">${x.id} · ${order()[x.group]}</div><h2>${name(x)}</h2>`;
 if(x.id.startsWith('H'))h+=`<p>${t('Dieser Begriff wurde in einem früheren faktoriellen Versuch untersucht. Er gehört nicht zum aktuellen Screening.','This term was studied in an earlier factorial experiment. It is outside the current screening.')}</p><a class="btn" href="#archive/${x.id}">${t('Zum Versuch','See experiment')} →</a>`;
 else{
 if(s){
 const m=state.model,b=state.block;
 h+=`<div class="twocol">${box(t('Δ Trefferquote','Δ Accuracy'),'<span class="'+tone(s.d)+'">'+pp(s.d)+'</span>')}${box(t('Gewinne / Verluste','Gains / losses'),s.win+' / '+s.loss)}</div>
 ${[s.a,s.b].map((v,i)=>`<div class="row between"><span>${i?t('Mit Deskriptor','With descriptor'):t('Vergleich','Control')}</span><b>${Math.round(s.n*v)}/${s.n} · ${pc(v)}</b></div><div class="bar"><i style="width:${v*100}%;background:var(--${i?'teal':'gold'})"></i></div>`).join('')}
 <p class="muted">${labelModel(m)} · ${b==='all'?'A + B':b} · ${s.n} ${t('Aufgabenpaare','task pairs')} · ${s.n/6} ${t('Kontextpaare','context pairs')}</p>
 <div class="scroll"><table><thead><tr><th>${t('Modell','Model')}</th><th>Δ A</th><th>Δ B</th><th>Δ A+B</th></tr></thead><tbody>${models.map(v=>`<tr><td>${labelModel(v)}</td>${['A','B','all'].map(k=>'<td class="nowrap">'+pp(summary(x.id,v,k).d)+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 <p class="small muted space">${t('Die Tabelle zeigt alle Blöcke und Modelle. Der Brier-Verlust bewertet die Genauigkeit der selbst angegebenen Sicherheit. Ein negativer Unterschied ist günstiger.','The table shows all blocks and models. Brier loss measures the accuracy of self-reported confidence. A negative change is better.')}</p>
 <div class="row between"><span>Δ Brier</span><strong>${signed(s.br,3)}</strong></div><div class="row between"><span>Δ ${t('Sicherheit','Confidence')}</span><strong>${pp(s.co)}</strong></div>
 <p class="space"><a class="btn primary" href="#cases/${x.id}">${t('Antworten untersuchen','Inspect answers')} →</a></p>`;
 }else h+=`<p class="note">${t('Unvollständig. Es wird kein Effekt ausgewiesen.','Incomplete. No effect is reported.')}</p><p>${t('Geschlossene Sitzungen','Closed sessions')} ${x.n}/8 · ${t('Offene Sitzungen','Open sessions')} ${x.o}/8</p>`;
 h+=`<hr><h3>${t('Getestete Sätze im Original','Original test instructions (German)')}</h3><small>${t('Vergleich','Control')}</small><p lang="de">${esc(x.control)}</p><small>${t('Intervention','Intervention')}</small><p lang="de">${esc(x.condition)}</p><p class="muted small">${[...x.control].length} ${t('Zeichen pro Satz. Gleiche Zeichen- und Wortzahl bedeutet nicht automatisch gleiche Tokenzahl.','characters per sentence. Equal character and word counts do not guarantee equal token counts.')}</p>`;
 }
 h+='</div>';
 if(o)h+=`<section class="card"><h3>${t('Offene Texte · alle Modelle und Blöcke','Open texts · all models and blocks')}</h3><p>${x.rated}/8 ${t('doppelt bewertete Texte','double-rated texts')} · ${o.pairs}/4 ${t('verwertbare Paare','usable pairs')}</p>${o.pairs?[[t('Belege je 100 Wörter','Evidence units per 100 words'),o.density],[t('Wiederholungen','Repetitions'),o.redundancy],[t('Strukturtiefe','Structural depth'),o.depth],[t('Wörter','Words'),o.words]].map(([n,v])=>'<div class="row between line"><span>Δ '+n+'</span><b>'+signed(v)+'</b></div>').join(''):''}<p class="muted small space">${t('Zwei Modellurteile pro Text. Nur vollständige Paare gehen ein. Eine menschliche Validierung steht aus.','Two model ratings per text. Only complete pairs are included. Human validation is pending.')}</p></section>`;
 $('#detail').innerHTML=h
 }
 for(const id of ['filter','group','model','block'])$('#'+id).onchange=e=>{state[id]=e.target.value;list();detail()};
 $('#query').oninput=e=>{state.q=e.target.value;list()};list();detail();
 const active=$('#list [aria-pressed=true]');if(active)$('#list').scrollTop=active.offsetTop-$('#list').offsetTop-62
}
function matrix(){
 const heads=t(['Fakten¹','Logik¹','Abstraktion','Korrektur','Brier','Dichte','Redundanz','Format','Gegenargumente','Tiefe','Robustheit','Präzision','Treffer'],['Facts¹','Logic¹','Abstraction','Correction','Brier','Density','Redundancy','Format','Counterarguments','Depth','Robustness','Precision','Accuracy']);
 root.innerHTML=page('SRVA 09',t('Empirische Messmatrix','Empirical evidence matrix'),t('Veränderungen gegenüber dem jeweiligen Vergleichssatz. Beide Modelle und Blöcke sind gleich gewichtet. Leere Messungen erscheinen als Strich.','Changes relative to each matched control. Models and blocks have equal weight. Dashes indicate unavailable measurements.'))+`
 <p><a href="#atlas">← ${t('Deskriptoratlas','Descriptor atlas')}</a></p>
 <div class="card"><p>${t('¹ Näherungen aus Evidenz- und Teilmengenaufgaben. Treffer, Fakten, Logik und Format in Prozentpunkten. Für offene Maße müssen alle vier Textpaare doppelt bewertet sein.','¹ Proxies from evidence and subset tasks. Accuracy, facts, logic and format in percentage points. Open metrics require double ratings for all four pairs.')}</p>
 <div class="scroll" tabindex="0" role="region" aria-label="${t('Messwerte','Measurements')}"><table><thead><tr><th>ID</th>${heads.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${items.filter(x=>x.id[0]==='D').map(x=>{
 const ps=allPairs(x.id),fam=f=>{const sel=ps.filter(p=>CASES[p.task].family===f);return sel.reduce((s,p)=>s+p[1].correct-p[0].correct,0)/sel.length},o=x.open?.pairs===4?x.open:null;
 const values=x.closed?[fam('evidence'),fam('subset'),null,null,x.closed.brier,o?.density,o?.redundancy,x.closed.coverage,null,o?.depth,null,null,x.closed.accuracy]:Array(13).fill(null);
 return '<tr><td><a href="#atlas/'+x.id+'" title="'+name(x)+'">'+x.id+'</a></td>'+values.map((v,i)=>'<td class="nowrap '+tone(v)+'">'+(v==null?'—':[0,1,7,12].includes(i)?pp(v):signed(v,i===4?3:2))+'</td>').join('')+'</tr>'
 }).join('')}</tbody></table></div></div><p class="muted">${t('Farben kennzeichnen das Vorzeichen. Weniger Brier-Verlust und weniger Wiederholungen sind günstiger.','Colours indicate sign. Lower Brier loss and fewer repetitions are preferable.')}</p>`
}
let probe={id:'D13',m:'all',b:'all',type:'all',f:'all',i:0};
function cases(){
 const v=probe,labels=t(['Alle Antworten','Gewinn','Verlust','Beide richtig','Beide falsch'],['All outcomes','Gain','Loss','Both correct','Both wrong']),keys=['all','01','10','11','00'];
 const families=t(['Alle Aufgaben','Evidenz','Teilmengen','Zustände'],['All tasks','Evidence','Subsets','States']);
 const arr=allPairs(v.id,v.m,v.b).filter(p=>(v.type==='all'||String(p[0].correct)+p[1].correct===v.type)&&(v.f==='all'||CASES[p.task].family===v.f));
 v.i=Math.max(0,Math.min(v.i,arr.length-1));
 root.innerHTML=page('SRVA 09 · '+t('Antwortpaare','Paired responses'),t('Fallanalyse','Case analysis'),t('Prüfe beide Antworten auf dieselbe Aufgabe. Die Sicherheit wurde vom Modell selbst angegeben. Die Auswertung vergleicht den Antworttext mit der Referenz.','Inspect both responses to the same task. Confidence is self-reported. Scoring compares the answer string with the reference.'))+`
 <div class="card"><div class="row"><label>${t('Deskriptor','Descriptor')}<select id="descriptor">${complete.map(x=>option(x.id,x.id+' · '+name(x),v.id)).join('')}</select></label>${modelSelect(v.m)}${blockSelect(v.b)}
 <label>${t('Ergebnis','Outcome')}<select id="type">${keys.map((x,i)=>option(x,labels[i],v.type)).join('')}</select></label>
 <label>${t('Aufgabenfamilie','Task family')}<select id="family">${['all','evidence','subset','state'].map((x,i)=>option(x,families[i],v.f)).join('')}</select></label></div></div>
 <div id="pair" aria-live="polite"></div><a href="#atlas/${v.id}">← ${t('Zur Auswertung','Descriptor results')}</a>`;
 const show=()=>{
 if(!arr.length){$('#pair').innerHTML='<div class="card">'+t('Keine passenden Fälle.','No matching cases.')+' <button id="reset">'+t('Filter zurücksetzen','Reset filters')+'</button></div>';$('#reset').onclick=()=>{Object.assign(v,{m:'all',b:'all',type:'all',f:'all'});cases()};return}
 const p=arr[v.i],q=CASES[p.task],result=labels[keys.indexOf(String(p[0].correct)+p[1].correct)];
 const prev=document.activeElement?.id;
 $('#pair').innerHTML=`<article class="card"><div class="row between"><span class="tag">${p.task} · ${labelModel(p.model)} · ${result}</span>
 <div class="row"><button id="back" aria-label="${t('Vorheriger Fall','Previous case')}">←</button><span>${v.i+1} / ${arr.length}</span><button id="forward" aria-label="${t('Nächster Fall','Next case')}">→</button></div></div>
 <p class="space casequestion">${esc(q[lang])}</p>${lang==='en'?'<details><summary>Original task (German)</summary><p lang="de">'+esc(q.de)+'</p></details>':''}
 <p><strong>${t('Referenz','Reference')} · <code class="teal">${esc(q.expected)}</code></strong></p><div class="twocol">${[0,1].map(a=>`<div class="inset"><h3>${a?t('Mit Deskriptor','With descriptor'):t('Vergleich','Control')}</h3><span class="question">${t('Originalsatz','Original (German)')}</span><p lang="de">${esc(get(v.id)[a?'condition':'control'])}</p><p><code>${esc(p[a].answer)}</code></p><strong class="${p[a].correct?'teal':'gold'}">${p[a].correct?t('Richtig','Correct'):t('Falsch','Incorrect')}</strong> · ${pc(p[a].confidence)} ${t('sicher','confident')}</div>`).join('')}</div>
 <button id="savepair">${t('Fall speichern','Save case')} ↓</button></article>`;
 $('#back').onclick=()=>{v.i=(v.i+arr.length-1)%arr.length;show()};$('#forward').onclick=()=>{v.i=(v.i+1)%arr.length;show()};
 save('savepair','SRVA-'+p.d+'-'+p.task,{task:q,comparison:p,protocol:data.protocol});
 if(['back','forward'].includes(prev))$('#'+prev).focus({preventScroll:true})
 };show();
 for(const [id,key] of Object.entries({descriptor:'id',model:'m',block:'b',type:'type',family:'f'}))$('#'+id).onchange=e=>{v[key]=e.target.value;v.i=0;history.replaceState(null,'','#cases/'+v.id);cases();$('#'+id).focus({preventScroll:true})}
}
const mods={},load=file=>mods[file]??=new Promise((res,rej)=>{const s=document.createElement('script');s.src=file+'.js';s.onload=res;s.onerror=()=>{delete mods[file];rej(Error(file))};document.head.append(s)});
let generation=0;
async function render(keep=false){
 const token=++generation, [part,sub]=location.hash.slice(1).split('/'),pages=menu(),route=Object.hasOwn(pages,part)||part==='matrix'?part:'home';
 const y=scrollY,focus=document.activeElement;
 document.documentElement.lang=lang;document.title=(pages[route]||t('Messmatrix','Evidence matrix'))+' · SRVA 9.0';
 $('#skip').textContent=t('Zum Inhalt','Skip to content');$('#lang').setAttribute('aria-label',t('Sprache','Language'));
 $('#strap').textContent='Semantic Recursive Vector Architecture';
 document.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lang===lang));
 $('#nav').setAttribute('aria-label',t('Hauptmenü','Main navigation'));
 $('#nav').innerHTML=Object.entries(pages).map(([k,v])=>'<a href="#'+k+'" '+(k===(route==='matrix'?'atlas':route)?'aria-current="page"':'')+'>'+v+'</a>').join('');
 $('#foot').innerHTML='<span>SRVA 9.0 · '+t('Dezember 2026 · Lokal im Browser · Keine Modellanbindung','December 2026 · Runs in your browser · No model connection')+'</span><a href="https://github.com/Upgrade92/SRVA" rel="noreferrer">GitHub ↗</a>';
 if(!keep){root.focus({preventScroll:true});scrollTo(0,0)}
 root.innerHTML='<p role="status">'+t('Lädt …','Loading…')+'</p>';
 try{
 for(const file of ({cases:['cases'],matrix:['cases'],method:['method'],lab:['lab'],archive:['history'],blind:['sample','blind']}[route]||[])){await load(file);if(token!==generation)return}
 if(route==='home')home();
 else if(route==='atlas'){if(get(sub)&&(!keep||sub!==state.id)){Object.assign(state,{id:sub,q:'',group:'all',filter:'all'})}atlas()}
 else if(route==='matrix')matrix();
 else if(route==='cases'){if(get(sub)?.closed&&(!keep||probe.id!==sub)){probe={id:sub,m:'all',b:'all',f:'all',type:'all',i:0};if(sub==='D13'&&location.hash.endsWith('/gains'))probe.type='01'}cases()}
 else{
 root.innerHTML=page(route==='archive'?'SRVA 02 – 08':'SRVA 09',pages[route])+'<div id="module"></div>';
 if(route==='archive')window.historyView($('#module'),/^H0[1-4]$/.test(sub)&&!keep?sub:undefined);
 else window[route]($('#module'));
 }
 if(keep){focus?.focus({preventScroll:true});scrollTo(0,y)}
 }catch(e){console.error(e);root.innerHTML='<p role="alert">'+t('Abschnitt konnte nicht geladen werden. Prüfe, ob alle Dateien vorhanden sind.','Unable to open this section. Check that all files are present.')+'</p><button id="retry">'+t('Erneut versuchen','Retry')+'</button>';$('#retry').onclick=()=>render()}
}
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
 if(lang===b.dataset.lang)return;lang=b.dataset.lang;try{localStorage.setItem('srva.language',lang)}catch{}
 const url=new URL(location.href);url.searchParams.set('lang',lang);try{history.replaceState(null,'',url)}catch{}render(true)
});
$('#skip').onclick=e=>{e.preventDefault();root.focus()};
window.addEventListener('hashchange',()=>render());render();
})();
