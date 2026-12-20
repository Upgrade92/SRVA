(() => {
'use strict';
let sim=false, w, W, groups=[1,1,1,1,1], axes=[4,8,11], cycle=1, f=.65;
let selected=4, yaw=-.62, pitch=.39, zoom=1, observer, opened=false;

window.lab=root=>{
  observer?.disconnect();
  const {t,fmt,data,esc,download}=window.S, items=data.items;
  const fresh=()=>items.map(d=>d.base.slice());
  const preset=n=>items.map((_,i)=>Number(n===1 || n===2 && [4,8,14,21,24].includes(i)));
  W??=fresh(); w??=preset(2);
  const names=t('Analyse|Falsifikation|Logik|Synthese|Verdichtung','Analysis|Falsification|Logic|Synthesis|Compression').split('|');
  const colors=['#68dbed','#fa93a3','#eac073','#b4a1ff','#63dda9'];
  const labels=t('Metakognition|Kontext|Simulation|Aufmerksamkeit|Arbeitsgedächtnis|Langzeitgedächtnis|Zielverfolgung|Emotionsstil|Selbstkorrektur|Sicherheitsregeln|Werkzeugplanung|Stilsynthese',
   'Metacognition|Context|Simulation|Attention|Working memory|Long-term memory|Goal pursuit|Emotional tone|Self-correction|Safety rules|Tool planning|Style synthesis').split('|');
  const metrics=t('Δ Trefferquote|Δ Brier|Δ Konfidenz','Δ Accuracy|Δ Brier|Δ Confidence').split('|');
  const name=i=>esc(t(items[i].de,items[i].en)), color=i=>colors[items[i].group];
  const values=i=>{const c=items[i].closed;return sim?axes.map(k=>W[i][k]):[c?.accuracy,c?.brier,c?.confidence]};
  const ids=items.map((_,i)=>i).filter(i=>values(i).every(Number.isFinite));
  if(!ids.includes(selected)) selected=ids[0]??4;
  const scale=sim?1:Math.max(.01,Math.ceil(Math.max(0,...ids.flatMap(i=>values(i).map(Math.abs)))*100)/100);
  const effective=i=>w[i]*groups[items[i].group];
  const button=(id,label,p=false)=>`<button class="btn ${p?'primary':''}" type="button" id="lv-${id}">${label}</button>`;
  const range=(id,label,v,max=1,step=.01,min=0)=>`<label class="lv-range">${label}<output>${fmt(v,max===20?0:2)}</output><input id="lv-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const dot=i=>`<span style="color:${colors[i]}">●</span> ${names[i]}`;
  const section=`<section class="card">
   <h3>${t('Gewicht pro Gruppe','Group weights')}</h3>
   ${names.map((_,i)=>range('g'+i,dot(i),groups[i])).join('')}
   <div class="row">${button('five',t('Startauswahl','Initial five'))}${button('all',t('Alle','All'))}${button('none',t('Keine','None'))}</div>
   <p class="muted">${t('Diese drei Tasten setzen auch die Gruppen auf 1. Einzelgewichte änderst du oben oder in der Matrix.','All three presets reset group weights to 1. Edit individual weights above or in the matrix.')}</p>
  </section>
  <section class="card"><h3>${t('Rekursive Simulation','Recursive simulation')}</h3>
   ${range('n',t('Zyklen','Cycles'),cycle,20,1,1)}${range('f',t('Rückkopplung','Feedback')+' · f',f,.95,.05)}
   <div id="lv-bars"></div>
  </section>`;
  root.innerHTML=`<div class="lv">
   <div class="lv-head row"><h2>${t('Ansicht wählen','Choose a view')}</h2>
    <div class="row">${button('emp',t('Empirisch','Empirical'),!sim)}${button('sim',t('Hypothetisch','Hypothetical'),sim)}</div></div>
   <p class="muted">${sim?t('Modellannahmen für 30 Deskriptoren. Werte und Gewichte sind frei gewählt und beschreiben keine inneren Zustände eines Sprachmodells.','Model assumptions for 30 descriptors. Values and weights are illustrative and do not describe the internal states of a language model.'):
   t('Gepaarte Unterschiede bei geschlossenen V9-Aufgaben. Nur vollständige Profile sind sichtbar. Die Vergleichswörter variieren. Abstände belegen keine semantische Ähnlichkeit.','Paired differences on closed V9 tasks. Only complete profiles are visible. Comparison words vary. Distance does not establish semantic similarity.')}</p>
   <div class="lv-grid">
    <section class="card lv-plot">
     <div class="lv-tools row"><span class="tag">${ids.length} ${t('Profile','profiles')}</span>
      ${button('minus','−')}${button('plus','+')}${button('reset',t('Ansicht zurücksetzen','Reset view'))}</div>
     <canvas tabindex="0" aria-label="${t('3D-Projektion, mit Pfeiltasten drehen','3D projection, rotate with arrow keys')}"></canvas>
     <div class="lv-key">${names.map((_,i)=>`<span>${dot(i)}</span>`).join('')}</div>
     <p class="muted">${t('Ziehen oder Pfeiltasten zum Drehen. Punkt anklicken oder aus Liste wählen.','Drag or use arrow keys to rotate. Click a point or select it from the list.')}</p>
    </section>
    <section class="card lv-info">
     <label>${t('Deskriptor','Descriptor')}<select id="lv-item">${ids.map(i=>`<option value="${i}">${items[i].id} · ${name(i)}</option>`).join('')}</select></label>
     <div id="lv-read" aria-live="polite"></div>
     ${sim?range('weight',t('Einzelgewicht','Individual weight'),w[selected]):''}
     <p class="muted">${sim?t('Punkte zeigen die Matrixwerte von 0 bis 1. Helle Punkte tragen zur Simulation bei. Die goldene Raute zeigt den Zustand c(t).','Points show matrix entries from 0 to 1. Bright points contribute to the simulation. The gold diamond marks the state c(t).'):
       t('Alle Achsen reichen von −','All axes range from −')+fmt(scale,2)+t(' bis +',' to +')+fmt(scale,2)+'. '+t('Ein niedrigerer Brier-Wert bedeutet bessere probabilistische Vorhersagen. Mehr Konfidenz allein ist kein Vorteil.','A lower Brier score means better probability forecasts. More confidence alone is not an improvement.')}</p>
    </section>
   </div>
   ${sim?`<div class="grid2 lv-panel">${section}</div>
   <section class="card lv-panel"><h3>${t('So entsteht das Profil','How the profile is computed')}</h3>
   <p>${t('Einzelgewicht × Gruppengewicht ergibt das wirksame Gewicht d. Jede Spalte der Matrix W wird damit gewichtet und durch mindestens 6 geteilt. Die Simulation startet bei null.','Individual weight × group weight gives the effective weight d. Each column of W is weighted by d and divided by at least 6. The simulation starts at zero.')}</p>
   <div class="lv-formula">u = Wᵀd / max(6, Σd) &nbsp; · &nbsp; c(t) = (1 − f)u + f c(t − 1)</div>
   <p class="muted">${t('Δ zeigt die größte absolute Änderung einer Komponente seit dem letzten Zyklus.','Δ is the largest absolute change in any component since the previous cycle.')}</p>
   ${button('save',t('Simulation exportieren · JSON','Export simulation · JSON'))}</section>
   <details class="card lv-panel" ${opened?'open':''}><summary>${t('Kopplungsmatrix bearbeiten','Edit coupling matrix')} · 30 × 12</summary>
   <p class="muted">${t('Eingaben von 0 bis 1. Langzeitgedächtnis und Sicherheitsregeln starten bei null. Änderungen sind rein hypothetisch und bleiben bis zum Neuladen erhalten.','Enter values from 0 to 1. Long-term memory and safety rules start at zero. Changes are hypothetical and last until you reload.')}</p>
   <div class="scroll lv-scroll" tabindex="0"><table><thead><tr><th>${t('Deskriptor','Descriptor')}</th><th>${t('Gewicht','Weight')}</th>${labels.map(a=>`<th>${a}</th>`).join('')}</tr></thead>
   <tbody>${W.map((row,i)=>`<tr><th scope="row" style="color:${color(i)}">${items[i].id} · ${name(i)}</th>${[w[i],...row].map((v,k)=>`<td><input type="number" value="${v}" min="0" max="1" step=".01" data-i="${i}" data-k="${k-1}" aria-label="${name(i)} · ${k?labels[k-1]:t('Gewicht','Weight')}" style="--lv-a:${v*.35}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
   ${button('matrix',t('Matrix zurücksetzen','Reset matrix'))}</details>`:''}</div>`;
  const $=id=>root.querySelector('#lv-'+id), canvas=root.querySelector('canvas'), ctx=canvas.getContext('2d');
  const reload=()=>window.lab(root);
  for(const [id,mode] of [['sim',true],['emp',false]]){
    $(id).setAttribute('aria-pressed',mode===sim);
    $(id).onclick=()=>{sim=mode;reload();$(id).focus({preventScroll:true})};
  }
  let history=[],hit=[],drag;
  function refresh(){
    if(sim){
      const d=w.map((_,i)=>effective(i)), n=Math.max(6,d.reduce((a,b)=>a+b,0));
      const u=labels.map((_,k)=>W.reduce((s,row,i)=>s+d[i]*row[k],0)/n);
      history=[u.map(()=>0)];
      for(let j=0;j<cycle;j++) history.push(u.map((v,k)=>(1-f)*v+f*history[j][k]));
      const state=history[cycle], delta=Math.max(...state.map((v,k)=>Math.abs(v-history[cycle-1][k])));
      $('bars').innerHTML=`<div class="lv-stat">c(${cycle}) · Δ ${fmt(delta,4)} · ${d.filter(v=>v>0).length} ${t('aktiv','active')}</div>`+state.map((v,k)=>`<div class="lv-bar">${labels[k]}<span><i style="width:${100*v}%"></i></span>${fmt(v,3)}</div>`).join('');
      $('weight').value=w[selected];$('weight').previousElementSibling.textContent=fmt(w[selected],2);
    }
    $('item').value=selected;
    const metric=(v,k)=>sim||k===1?fmt(v,3):fmt(v*100,2)+' '+t('PP','pp');
    $('read').innerHTML=ids.length?`<h3 style="color:${color(selected)}">${name(selected)}</h3>
      ${values(selected).map((v,k)=>`<div class="lv-coord"><b>${'XYZ'[k]}</b>${sim?`<select aria-label="${t('Achse','Axis')} ${'XYZ'[k]}" data-axis="${k}">${labels.map((a,j)=>`<option value="${j}" ${axes[k]===j?'selected':''}>${a}</option>`).join('')}</select>`:metrics[k]}<strong>${metric(v,k)}</strong></div>`).join('')}
      <p class="lv-stat">${names[items[selected].group]}${sim?' · '+t('Wirksam','Effective')+' '+fmt(effective(selected),2):' · '+t('PP = Prozentpunkte','pp = percentage points')}</p>`:t('Keine vollständigen Profile.','No complete profiles.');
    $('read').querySelectorAll('select').forEach(el=>el.onchange=()=>{
      const k=+el.dataset.axis,j=axes.indexOf(+el.value);
      if(j>=0)axes[j]=axes[k];axes[k]=+el.value;refresh();
      $('read').querySelectorAll('select')[k].focus({preventScroll:true});
    });
    draw();
  }
  $('item').onchange=e=>{selected=+e.target.value;refresh()};
  if(sim){
    function bind(id,set){
      $(id).oninput=e=>{const v=+e.target.value;set(v);e.target.previousElementSibling.textContent=fmt(v,id==='n'?0:2);refresh()};
    }
    bind('n',v=>cycle=v); bind('f',v=>f=v);
    bind('weight',v=>{w[selected]=v;const el=root.querySelector('tbody').rows[selected].querySelector('input');el.value=v;el.style.setProperty('--lv-a',v*.35)});
    groups.forEach((_,i)=>bind('g'+i,v=>groups[i]=v));
    ['none','all','five'].forEach((id,n)=>$(id).onclick=()=>{w=preset(n);groups.fill(1);reload();$(id).focus({preventScroll:true})});
    const details=root.querySelector('details');
    details.ontoggle=()=>{if(details.isConnected)opened=details.open};
    $('matrix').onclick=()=>{W=fresh();reload()};
    root.querySelector('tbody').onchange=e=>{
      const el=e.target,i=+el.dataset.i,k=+el.dataset.k;
      const v=el.value===''?(k<0?w[i]:W[i][k]):Math.max(0,Math.min(1,Math.round(el.value*100)/100));
      el.value=v;el.style.setProperty('--lv-a',v*.35);
      if(k<0)w[i]=v;else W[i][k]=v;
      selected=i;refresh();
    };
    $('save').onclick=()=>download('SRVA-simulation.json',JSON.stringify({status:'hypothetical',descriptors:items.map((d,i)=>({id:d.id,name:t(d.de,d.en),group:d.group,weight:w[i],effectiveWeight:effective(i)})),axes:labels,couplingMatrix:W,clusterWeights:groups,cycles:cycle,feedback:f,history,projection:axes.map(k=>labels[k])},null,2));
  }
  function draw(){
    const a=canvas.clientWidth,b=canvas.clientHeight,r=Math.min(devicePixelRatio||1,2);
    if(!a||!b)return;
    canvas.width=a*r;canvas.height=b*r;ctx.scale(r,r);
    const s=Math.min(a,b)*zoom*.266, cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function project([x,y,z]){
      const depth=z*cy-x*sy;
      return [a/2+s*(x*cy+z*sy),b/2-s*(y*cp-depth*sp),y*sp+depth*cp];
    }
    function pos(vals){return project(vals.map(v=>sim?v*2-1:v/scale))}
    function line(p,q,c,width=1){
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()
    }
    const o=pos([0,0,0]);
    for(let i=0;i<3;i++)for(let j of [-1,1])for(let k of [-1,1]){
      const u=[0,0,0];u[(i+1)%3]=j;u[(i+2)%3]=k;
      u[i]=-1;const p=project(u);u[i]=1;
      line(p,project(u),'#76a3b54a')
    }
    for(let j=-.75;j<1;j+=.25){
      line(project([-1,-1,j]),project([1,-1,j]),'#65b6c71c');
      line(project([j,-1,-1]),project([j,-1,1]),'#65b6c71c');
    }
    ctx.font='bold 12px system-ui';ctx.textAlign='center';
    for(let i=0;i<3;i++){
      const u=[0,0,0],c=colors[[0,2,3][i]];
      u[i]=-scale;const p=sim?o:pos(u);u[i]=scale;line(p,pos(u),c+'ad',1.5);
      u[i]=scale*1.08;const q=pos(u);ctx.fillStyle=c;
      ctx.fillText('XYZ'[i],q[0],q[1]+4);
    }
    hit=ids.map(i=>({i,p:pos(values(i))})).sort((l,r)=>l.p[2]-r.p[2]);
    for(const {i,p} of hit) line(o,p,color(i)+(i===selected?'ce':sim&&!effective(i)?'13':'41'),i===selected?2:1);
    for(const {i,p:[x,y]} of hit){
      const on=!sim||effective(i)>0;
      ctx.fillStyle=color(i)+(on?'ff':'92');
      ctx.beginPath();ctx.arc(x,y,on?5:3.6,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#071c29';ctx.lineWidth=1;ctx.stroke();
    }
    if(ids.length){
      const [x,y]=pos(values(selected));
      ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#e7f9ff';ctx.fillText(items[selected].id,Math.min(a-16,Math.max(16,x)),Math.max(14,y-15));
    }
    if(sim){
      const p=pos(axes.map(k=>history[cycle][k]));
      line(o,p,'#ffe19a',2.5);
      ctx.translate(p[0],p[1]);ctx.rotate(Math.PI/4);ctx.fillStyle='#ffe19a';ctx.shadowColor='#ffd477';ctx.shadowBlur=14;ctx.fillRect(-5,-5,10,10);
    }
  }
  function rotate(x,y){yaw+=x; pitch=Math.min(1.5,Math.max(-1.5,pitch+y));draw()}
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    drag={x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId)
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<4)return;
    drag={x:e.clientX,y:e.clientY,moved:true};rotate(dx*.01,dy*.01)
  };
  canvas.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    if(!drag.moved){
      const box=canvas.getBoundingClientRect();
      let nearest=15,index;
      // Front to back. Preserve the foremost point when distances tie.
      for(let j=hit.length-1;j>=0;j--){
        const {i,p}=hit[j],d=Math.hypot(p[0]+box.left-e.clientX,p[1]+box.top-e.clientY);
        if(d<nearest-1e-7){index=i;nearest=d}
      }
      if(index!==undefined){selected=index;refresh()}
    }
    drag=null
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onkeydown=e=>{
    const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];
    if(d){e.preventDefault();rotate(...d)}
  };
  for(const [id,n,label] of [['plus',1.18,t('Vergrößern','Zoom in')],['minus',1/1.18,t('Verkleinern','Zoom out')]]){
    $(id).setAttribute('aria-label',label);
    $(id).onclick=()=>{zoom=Math.min(3,Math.max(.5,zoom*n));draw()}
  }
  $('reset').onclick=()=>{yaw=-.62;pitch=.39;zoom=1;draw()};
  refresh();
  observer=new ResizeObserver(draw);observer.observe(canvas);
};
})();
