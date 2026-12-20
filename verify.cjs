'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
process.chdir(__dirname);
global.window=global;
require('./data.js');require('./cases.js');require('./sample.js');
const {items,rows,counts:c}=SRVA;
assert.equal(items.length,30);
assert.equal(new Set(items.map(x=>x.id)).size,30);
assert.equal(items.filter(x=>x.closed).length,c.completeClosed);
assert.equal(rows.length,c.closedDelivered);
assert.equal(Object.keys(CASES).length,24);
const seen=new Set(),answers={};
for(const [id,m,b,k,arm,text,confidence,hit,valid] of rows){
 const key=[id,m,b,k,arm].join('|');
 assert(!seen.has(key));seen.add(key);
 assert.equal(+(!!valid&&String(text).trim()===CASES[k].expected),hit,key);
 assert(confidence>=0&&confidence<=1);
 assert(CASES[k].de && CASES[k].en);
 answers[id]??=[];answers[id].push([m,b,k,arm,hit,confidence])
}
for(const v of items){
 assert(v.de&&v.en&&v.base.length===12&&v.base.every(x=>x>=0&&x<=1));
 if(v.id.startsWith('H'))continue;
 assert.equal([...v.condition].length,[...v.control].length);
 assert.equal(v.condition.split(/\s+/).length,v.control.split(/\s+/).length);
 if(!v.closed){assert(v.n<8);continue}
 const group=answers[v.id];assert.equal(group.length,48);
 for(const [m,b,k,a] of group)assert(seen.has([v.id,m,b,k,1-a].join('|')));
 for(const [name,calc] of Object.entries({accuracy:y=>y,confidence:(y,c)=>c,brier:(y,c)=>(c-y)**2})){
 const delta=group.reduce((sum,[m,b,k,a,y,c])=>sum+(2*a-1)*calc(y,c),0)/24;
 assert(Math.abs(delta-v.closed[name])<1e-10,v.id+' '+name)
 }
}
const {protocolSHA256,docs,rubric,cases,sampleSHA256}=blindSample;
assert.equal(SRVA.protocol,protocolSHA256);
assert.equal(crypto.createHash('sha256').update(JSON.stringify({protocolSHA256,docs,rubric,cases})).digest('hex'),sampleSHA256);
assert.equal(cases.length,36);assert.equal(new Set(cases.map(x=>x.id)).size,36);
for(const x of cases)assert.deepEqual(Object.keys(x).sort(),['doc','id','text']);
const html=fs.readFileSync('index.html','utf8');
assert(html.includes("connect-src 'none'")&&!html.includes('mobile-test'));
for(const [,file] of html.matchAll(/(?:src|href)="([^"#]+)"/g))assert(fs.existsSync(file)&&!path.isAbsolute(file),file);
for(const f of fs.readdirSync('.').filter(f=>/\.(css|js|html)$/.test(f))){
 const s=fs.readFileSync(f,'utf8');
 assert(!/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|api[_-]?key|appgprj_|\/workspace\/|chatgpt\.site|https?:\/\/(?!github.com\/Upgrade92\/SRVA)/i.test(s),f)
 if(f.endsWith('.js'))new (require('node:vm').Script)(s,{filename:f})
}
console.log('Verified',items.length,'descriptors,',rows.length,'closed responses,',cases.length,'blind texts. All complete paired estimates match.');
