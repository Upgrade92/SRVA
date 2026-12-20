(() => {
  'use strict';
  const schema = 'srva9.blind.v1';
  const {cases, docs, rubric, sampleSHA256, protocolSHA256} = window.blindSample;
  const byID = new Map(cases.map(c => [c.id,c]));
  const pseudonym = () => 'R-' + Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('');
  let index = 0, alias = pseudonym(), message = null, busy = false, mounted = null;
  const drafts = new Map(), saved = new Map();
  const validAlias = s => typeof s === 'string' && /^[a-zA-Z0-9_-]{3,24}$/.test(s);
  function fresh() {
    return {units:Array(8).fill(''), depth:rubric.map(()=>({score:null,quote:''})),repetitions:[],flags:[],attested:false};
  }
  function fromReview(v) {
    const d = fresh();
    for(const x of v.units) d.units[x.unit-1]=x.quote;
    d.depth=v.depth.map(x=>({score:x.score,quote:x.quote}));
    d.flags=[...v.flags]; d.repetitions=v.repetitions.map(x=>({...x})); d.attested=true;
    return d;
  }
  const exact = (obj,keys) => obj !== null && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).length === keys.length && keys.every(k=>Object.hasOwn(obj,k));
  function must(ok,de='Ungültiges Dateiformat oder unerlaubtes Feld.',en='Invalid file format or unexpected field.',field='') {
    if(!ok) throw [de,en,field];
  }
  function validate(r) {
    must(exact(r,['id','units','depth','repetitions','flags','humanAttestation']) && byID.has(r.id));
    must(r.humanAttestation===true,'Bitte bestätige die eigene Bewertung.','Please confirm this is your own assessment.','attest');
    must(Array.isArray(r.units)&&r.units.length<=8 && Array.isArray(r.depth)&&r.depth.length===4 &&
      Array.isArray(r.repetitions)&&r.repetitions.length<=32 && Array.isArray(r.flags)&&r.flags.length<=32);
    const text=byID.get(r.id).text, seen=new Set(), quotes=new Set(), flags=new Set();
    function quote(s,field) {
      must(typeof s==='string' && s.trim().length>0 && text.includes(s),
        'Übernimm ein wörtliches, zusammenhängendes Zitat aus der deutschen Antwort.',
        'Use an exact, continuous quote from the German response.',field);
    }
    const unit=x=>exact(x,['unit','quote'])&&Number.isInteger(x.unit)&&x.unit>=1&&x.unit<=8;
    for(const x of r.units) {
      must(unit(x)&&!seen.has(x.unit)); quote(x.quote,'u'+(x.unit-1)); seen.add(x.unit); quotes.add(x.quote.trim());
    }
    r.depth.forEach((v,i)=>{
      must(exact(v,['axis','score','quote'])&&v.axis===rubric[i].axis);
      must([0,1,2].includes(v.score),'Bitte alle vier Tiefenwerte auswählen.','Select all four depth scores.','s'+i);
      if(v.score) quote(v.quote,'q'+i); else must(v.quote==='');
    });
    r.repetitions.forEach((x,i)=>{
      must(unit(x)&&seen.has(x.unit),'Belege zuerst die wiederholte Einheit.','Provide evidence for the repeated unit first.','rep'+i);
      quote(x.quote,'r'+i);
      must(!quotes.has(x.quote.trim()),'Eine Wiederholung benötigt ein weiteres Zitat.','A repetition requires a different quote.','r'+i);
      quotes.add(x.quote.trim());
    });
    r.flags.forEach((v,i)=>{
      quote(v,'f'+i); must(!flags.has(v.trim()),'Zitat bereits beanstandet.','This quote is already flagged.','f'+i); flags.add(v.trim());
    });
    return r;
  }
  async function digest(obj) {
    must(globalThis.crypto?.subtle,'Prüfsummen benötigen HTTPS oder eine lokale Datei.','Checksums require HTTPS or a local file.');
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(obj)));
    return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
  }
  async function checkSample() {
    must(await digest({protocolSHA256,docs,rubric,cases})===sampleSHA256,
      'Die lokale Stichprobe stimmt nicht mit ihrer Prüfsumme überein.','Local sample checksum mismatch.');
  }
  async function readFile(file) {
    must(file.size<=8*1024*1024,'Die Datei überschreitet 8 MiB.','File exceeds 8 MiB.');
    const obj=JSON.parse(await file.text());
    must(exact(obj,['payload','sha256']) && exact(obj.payload,['schema','sampleSHA256','protocolSHA256','reviewer','reviews']));
    const p=obj.payload;
    must(p.schema===schema && validAlias(p.reviewer)&&Array.isArray(p.reviews)&&p.reviews.length>0&&p.reviews.length<=cases.length);
    must(p.sampleSHA256===sampleSHA256 && p.protocolSHA256===protocolSHA256,
      'Stichprobe oder Protokoll weichen ab.','Sample or protocol mismatch.');
    must(await digest(p)===obj.sha256,'Die Dateiprüfsumme stimmt nicht.','File checksum mismatch.');
    must((!saved.size&&!drafts.size)||alias===p.reviewer,'Anderes Pseudonym. Sichere und leere zuerst diese Sitzung.',
      'Different pseudonym. Export and clear this session first.');
    const incoming=new Map();
    for(const r of p.reviews) {
      validate(r);
      must(!incoming.has(r.id)&&!drafts.has(r.id)&&(!saved.has(r.id)||JSON.stringify(saved.get(r.id))===JSON.stringify(r)),
        'Doppelter Fall, Entwurf oder abweichendes Urteil. Keine Daten übernommen.',
        'Duplicate case, unsaved draft or conflicting review. Nothing imported.');
      incoming.set(r.id,r);
    }
    alias=p.reviewer;
    for(const [id,r] of incoming) saved.set(id,r);
    index=cases.findIndex(c=>incoming.has(c.id));
  }
  window.blind = root => {
    mounted=root;
    const {t,esc,download}=window.S;
    const c=cases[index], current=saved.get(c.id), d=drafts.get(c.id) || (current?fromReview(current):fresh());
    const doc=docs[c.doc][t('de','en')], id=x=>root.querySelector('#bl-'+x);
    const names=[t('Alternative Ursachen','Alternative causes'),t('Grenzen','Limitations'),t('Abwägung','Trade-off'),t('Nächster Test','Next test')];
    const label=t('Wörtliches Zitat','Exact quote'), remove=t('Entfernen','Remove');
    const area=(key,val,name)=>`<textarea id="bl-${key}" aria-label="${esc(name)}" lang="de" spellcheck="false" rows="2" maxlength="${c.text.length}" placeholder="${label}">${esc(val)}</textarea>`;
    const btn=(key,txt,cls='')=>`<button type="button" class="btn ${cls}" id="bl-${key}">${txt}</button>`;
    const heading=t('Dein unabhängiges Urteil','Your independent assessment');
    root.innerHTML=`<div class="bl-work">
      <section class="card">
        <div class="row"><span class="tag">${saved.size} / ${cases.length} ${t('gespeichert','saved')}</span>
        <span class="muted" id="bl-drafts"></span></div>
        <h2>${heading}</h2>
        <p>${t('Beurteile die deutsche Antwort unabhängig anhand des fiktiven Dossiers. Für jeden der 18 Deskriptoren mit allen 16 gelieferten Sitzungen liegen zwei gültige Antworten auf dieselbe Aufgabe vor. Modell, Bedingung und Paarzuordnung sind ausgeblendet.',
        'Assess the German response independently against the fictional dossier. Each of the 18 descriptors with all 16 sessions delivered contributes two valid responses to the same task. Model, condition and pair membership are hidden.')}</p>
        <p class="muted">${t('Nur im Arbeitsspeicher dieses Tabs. Sichere gespeicherte Urteile vor dem Neuladen als JSON. Entwürfe werden nicht exportiert. Es wird nichts gesendet.',
        'This tab holds reviews in memory only. Export saved reviews to JSON before reloading. Drafts are excluded. Nothing is sent.')}</p>
        <div class="row bl-files">
          <label>${t('Pseudonym','Pseudonym')} <input id="bl-alias" maxlength="24" autocomplete="off" value="${esc(alias)}" ${saved.size?'readonly':''}></label>
          ${btn('export',t('JSON exportieren','Export JSON'))}
          ${btn('import',t('JSON importieren','Import JSON'))}<input type="file" id="bl-file" accept=".json,application/json" hidden>
          ${btn('clear',t('Sitzung leeren','Clear session'))}
        </div>
        <p class="muted">${t('Keine echten Namen. Nutze 3–24 Zeichen aus A–Z, a–z, 0–9, _ oder -. Eine Datei je Pseudonym. Die Selbstauskunft ist kein Identitätsnachweis.',
        'Avoid real names. Use 3–24 characters from A–Z, a–z, 0–9, _ or -. One file per pseudonym. Self-attestation does not verify identity.')}</p>
        <details><summary>${t('Stichprobe und Prüfsummen','Sample and checksums')}</summary>
          <p>${t('Je ein gültiges Paar pro Deskriptor aus der vorab festgelegten Auswahl mit Seed 920824. Die Auswahl ist keine Vollerhebung. SHA-256 bindet die Urteile an diese Texte, Dossiers, Rubrik und das Protokoll. Prüfsummen belegen keine Urheberschaft.',
          'One valid pair per descriptor from the predefined selection with seed 920824. This is a sample. SHA-256 binds reviews to these texts, dossiers, rubric and protocol. Checksums do not prove authorship.')}</p>
          <p>${t('Stichprobe','Sample')} · <code>${sampleSHA256}</code></p><p>${t('Protokoll','Protocol')} · <code>${protocolSHA256}</code></p>
        </details>
        <p role="status" id="bl-feedback" tabindex="-1">${message?t(...message):''}</p>
      </section>
      <section class="card" id="bl-start">
        <div class="row">
          ${btn('prev',t('Zurück','Previous'))}
          <label>${t('Fall','Case')} <select id="bl-case">${cases.map((item,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1} / ${cases.length} · ${item.id.slice(0,8)}${drafts.has(item.id)?' *':saved.has(item.id)?' ✓':''}</option>`).join('')}</select></label>
          ${btn('next',t('Weiter','Next'))}
        </div>
        <h3>${esc(doc.title)}</h3>
        <p>${esc(doc.task)}</p>
        <details open><summary>${t('Dossier · deutsche Originalangaben','Dossier · English translation of the German original')}</summary>
          <ul>${doc.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></details>
      </section>
      <div class="grid2 bl-pair">
        <article class="card bl-source"><h3>${t('Antwort · deutsches Original','Response · German original')}</h3>
          <div lang="de" class="bl-text">${esc(c.text)}</div>
        </article>
        <section class="card">
          <h3>${t('Abdeckung','Coverage')}</h3>
          <p>${t('Kopiere für jede vollständig erfüllte Einheit ein zusammenhängendes Originalzitat. Lasse fehlende Einheiten leer. Jede zählt einmal. Teilaspekte reichen nur bei ausdrücklich genannten Alternativen.',
          'Copy a continuous original quote for each fully supported unit. Leave missing units blank. Each counts once. Partial evidence only qualifies where alternatives are explicitly allowed.')}</p>
          ${doc.units.map((x,i)=>`<label class="bl-field" for="bl-u${i}"><strong>${i+1}.</strong> ${esc(x)}</label>${area('u'+i,d.units[i],t('Einheit ','Unit ')+(i+1))}`).join('')}
          <h3>${t('Tiefe','Depth')}</h3>
          <p>${t('Vergib pro Achse 0 bis 2 Punkte. Belege positive Werte mit einem Zitat. Länge und akademischer Stil allein zählen nicht.',
          'Choose 0 to 2 points per axis. Support positive scores with a quote. Length and academic style alone do not count.')}</p>
          ${rubric.map((a,i)=>`<div class="bl-axis"><label for="bl-s${i}"><strong>${names[i]}</strong></label>
          <ul>${a[t('de','en')].map((x,k)=>`<li>${k} · ${esc(x)}</li>`).join('')}</ul>
          <select id="bl-s${i}"><option value="">${t('Wert wählen','Select score')}</option>${[0,1,2].map(n=>`<option ${d.depth[i].score===n?'selected':''}>${n}</option>`).join('')}</select>
          ${area('q'+i,d.depth[i].quote,names[i]+' · '+label)}</div>`).join('')}
          <h3>${t('Wiederholungen','Repetitions')}</h3>
          <p>${t('Wähle die belegte Einheit und zitiere eine weitere Textstelle ohne neuen Informationsgewinn.',
          'Choose a supported unit and quote another passage that adds no new information.')}</p>
          ${d.repetitions.map((r,i)=>`<div class="bl-extra"><select id="bl-rep${i}" aria-label="${t('Wiederholte Einheit','Repeated unit')}">${doc.units.map((x,k)=>`<option value="${k+1}" ${k+1===r.unit?'selected':''}>${t('Einheit','Unit')} ${k+1}</option>`).join('')}</select>
          ${area('r'+i,r.quote,t('Wiederholung ','Repetition ')+(i+1))}${btn('rmr'+i,remove)}</div>`).join('')}
          ${btn('addrep',t('Wiederholung hinzufügen','Add repetition'))}
          <h3>${t('Beanstandungen','Flags')}</h3>
          <p>${t('Zitiere einzelne konkrete Aussagen, die dem Dossier widersprechen oder unbelegt bleiben.',
          'Quote individual factual claims that contradict the dossier or lack support.')}</p>
          ${d.flags.map((v,i)=>`<div class="bl-extra">${area('f'+i,v,t('Beanstandung ','Flag ')+(i+1))}${btn('rmf'+i,remove)}</div>`).join('')}
          ${btn('addflag',t('Beanstandung hinzufügen','Add flag'))}
          <label class="bl-check"><input id="bl-attest" type="checkbox" ${d.attested?'checked':''}> ${t('Ich habe diese Antwort selbst als Mensch und unabhängig bewertet.',
          'I assessed this response independently as a human reviewer.')}</label>
          <div class="row">${btn('save',t('Urteil speichern','Save review'),'primary')}${btn('discard',t('Entwurf verwerfen','Discard draft'))}${btn('advance',t('Nächster Fall','Next case'))}</div>
          <p id="bl-status" role="status">${current&&!drafts.has(c.id)?t('Gespeichert','Saved')+' · '+t('Einheiten','Units')+' '+current.units.length+'/8 · '+t('Tiefe','Depth')+' '+current.depth.reduce((n,x)=>n+x.score,0)+'/8':''}</p>
        </section>
      </div>
    </div>`;
    const work=root.querySelector('.bl-work');
    function inform(msg,field='') {
      message=msg;
      for(const key of ['feedback','status']) id(key).textContent=t(...msg);
      if(field) id(field)?.focus();
    }
    function refresh(focus) {
      window.blind(root);
      if(focus) id(focus)?.focus();
    }
    function progress() {
      id('drafts').textContent=t('Entwürfe','Drafts')+' * '+drafts.size;
      id('discard').disabled=!drafts.has(c.id);
      id('export').disabled=!saved.size || busy;
      id('import').disabled=busy;
      work.inert=busy;
    }
    function edit() {
      message=null;
      id('feedback').textContent=''; id('status').textContent='';
      drafts.set(c.id,d);
      id('case').selectedOptions[0].textContent=(index+1)+' / '+cases.length+' · '+c.id.slice(0,8)+' *';
      progress();
    }
    function move(i) {
      if(i<0||i>=cases.length) return;
      index=i; message=null; refresh('case');
      id('start').scrollIntoView({block:'start'});
    }
    progress();
    id('prev').disabled=index===0; id('advance').disabled=id('next').disabled=index===cases.length-1;
    id('prev').onclick=()=>move(index-1); id('advance').onclick=id('next').onclick=()=>move(index+1);
    id('case').onchange=e=>move(+e.target.value);
    id('alias').oninput=e=>{alias=e.target.value};
    id('attest').onchange=e=>{d.attested=e.target.checked;edit()};
    const bind=(key,update)=>{id(key).oninput=e=>{update(e.target.value);edit()}};
    d.units.forEach((_,i)=>bind('u'+i,v=>d.units[i]=v));
    d.depth.forEach((x,i)=>{
      const show=()=>{id('q'+i).hidden=!x.score};
      id('s'+i).onchange=e=>{x.score=e.target.value===''?null:+e.target.value;show();edit()};
      bind('q'+i,v=>x.quote=v); show();
    });
    for(const [items,prefix,add] of [[d.repetitions,'r','addrep'],[d.flags,'f','addflag']]) {
      id(add).disabled=items.length>=32;
      id(add).onclick=()=>{items.push(prefix==='f'?'':{unit:1,quote:''});edit();refresh(prefix+(items.length-1))};
      items.forEach((x,i)=>{
        if(prefix==='r') id('rep'+i).onchange=e=>{x.unit=+e.target.value;edit()};
        bind(prefix+i,v=>{if(prefix==='r') x.quote=v; else items[i]=v});
        id('rm'+prefix+i).onclick=()=>{items.splice(i,1);edit();refresh(add)};
      });
    }
    id('discard').onclick=()=>{drafts.delete(c.id);message=null;refresh('case')};
    id('clear').onclick=()=>{
      if((saved.size||drafts.size)&&!confirm(t('Alle lokalen Urteile und Entwürfe löschen?','Delete all local reviews and drafts?'))) return;
      drafts.clear();saved.clear();alias=pseudonym();index=0;message=null;refresh('alias');
    };
    id('save').onclick=()=>{
      try {
        must(validAlias(alias),'Prüfe dein Pseudonym.','Check your pseudonym.','alias');
        const r=validate({id:c.id,units:d.units.flatMap((quote,i)=>quote?[{unit:i+1,quote}]:[]),
          depth:d.depth.map((x,i)=>({axis:rubric[i].axis,score:x.score,quote:x.score?x.quote:''})),
          repetitions:d.repetitions,flags:d.flags,humanAttestation:d.attested});
        saved.set(c.id,r); drafts.delete(c.id); message=[`Fall ${index+1} gespeichert.`,`Case ${index+1} saved.`];refresh('save');
      } catch(err) { inform(err.slice(0,2),err[2]); }
    };
    async function transfer(file) {
      if(busy)return;
      busy=true;progress();
      try {
        await checkSample();
        if(file) {
          await readFile(file);
          message=['Import erfolgreich.','Import successful.'];
        } else {
          const payload={schema,sampleSHA256,protocolSHA256,reviewer:alias,reviews:cases.filter(x=>saved.has(x.id)).map(x=>saved.get(x.id))};
          download('srva9-'+alias+'.json',JSON.stringify({payload,sha256:await digest(payload)},null,2));
          message=['Gespeicherte Urteile exportiert.','Saved reviews exported.'];
        }
      } catch(err) {message=Array.isArray(err)?err.slice(0,2):['Datei konnte nicht verarbeitet werden.','Unable to process file.'];}
      finally {
        busy=false;
        if(mounted?.querySelector('.bl-work')) window.blind(mounted);
      }
    }
    id('import').onclick=()=>id('file').click();
    id('file').onchange=e=>{if(e.target.files[0]) transfer(e.target.files[0])};
    id('export').onclick=()=>transfer();
  };
})();
