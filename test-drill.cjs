/* Interface checks for the timed practice page, the L06–L14 experiments and the practice links. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,ResourceLoader,VirtualConsole}=require('jsdom');
const {page,event}=require('./test-reader.cjs');
const DrillBank=require('./drill-bank.js');
class Local extends ResourceLoader{fetch(url){const file=path.resolve(decodeURIComponent(new URL(url).pathname).replace(/^\//,''));if(!file.startsWith(process.cwd()+path.sep))throw Error('Outside fixture');return fs.existsSync(file)?Promise.resolve(fs.readFileSync(file)):null;}}
async function open(hash='',{local={},session={},confirm=true}={}){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!String(e).includes('Could not parse CSS stylesheet'))errors.push(String(e));});
 const dom=new JSDOM(fs.readFileSync('drill.html','utf8'),{url:'https://eee.test/drill.html'+hash,runScripts:'dangerously',resources:new Local(),pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.confirm=()=>confirm;w.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});for(const [k,v] of Object.entries(local))w.localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));for(const [k,v] of Object.entries(session))w.sessionStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));}});
 await new Promise(r=>dom.window.addEventListener('load',r,{once:true}));if(errors.length)console.error(errors);assert.deepEqual(errors,[],'drill startup');return {w:dom.window,d:dom.window.document,errors,close:()=>dom.window.close()};
}
const submit=(p,form)=>form.dispatchEvent(new p.w.Event('submit',{bubbles:true,cancelable:true}));
function answer(p,q,wrong=[]){for(const f of q.fields){const el=p.d.querySelector(`[name="${f.key}"]`);assert.ok(el,'field '+f.key);el.value=f.type==='choice'?(wrong.includes(f.key)?f.options.find(o=>o[0]!==f.answer)[0]:f.answer):String(wrong.includes(f.key)?f.answer*1.5+1:f.answer);event(p.w,el,f.type==='choice'?'change':'input');}}
(async()=>{
 // Setup: every template is offered, grouped by chapter.
 let p=await open();assert.equal(p.d.querySelectorAll('[name=template]').length,Object.keys(DrillBank.templates).length);assert.equal(p.d.querySelectorAll('[data-chapter]').length,6);assert.match(p.d.querySelector('.drill-estimate').textContent,/5 questions/);
 p.d.querySelector('[data-none]').click();assert.equal(p.d.querySelector('.drill-setup [type=submit]').disabled,true);p.close();
 // A preselected set from a lecture link, answered correctly, then once wrong.
 p=await open('#t=rc-step,schmitt');const checked=[...p.d.querySelectorAll('[name=template]:checked')].map(b=>b.value);assert.deepEqual(checked.sort(),['rc-step','schmitt']);
 p.d.querySelector('[name=count]').value='3';event(p.w,p.d.querySelector('[name=count]'),'change');submit(p,p.d.querySelector('.drill-setup'));
 assert.ok(p.d.querySelector('.drill-card'));assert.match(p.d.querySelector('.drill-clock').textContent,/left/);assert.ok(p.d.querySelector('.drill-figure svg'),'circuit drawn');
 for(let i=0;i<3;i++){const run=JSON.parse(p.w.sessionStorage.getItem('eee-drill-run')),q=DrillBank.make(run.questions[i].id,run.questions[i].seed);assert.ok(['rc-step','schmitt'].includes(q.id));
  answer(p,q,i===1?[q.fields[0].key]:[]);submit(p,p.d.querySelector('.drill-fields'));
  assert.equal(p.d.querySelectorAll('.drill-field.good').length,q.fields.length-(i===1?1:0),'graded question '+i);if(i===1){assert.equal(p.d.querySelectorAll('.drill-field.bad').length,1);assert.match(p.d.querySelector('.drill-field.bad .drill-mark').textContent,/Answer:/);}
  assert.ok(p.d.querySelector('.drill-solution li'),'worked solution shown');p.d.querySelector('[data-next]').click();}
 assert.match(p.d.querySelector('h1').textContent,/answers right/);const saved=JSON.parse(p.w.localStorage.getItem('eee-drill-v1'));assert.equal(saved.history.length,1);assert.equal(saved.history[0].questions,3);assert.equal(saved.history[0].fields-saved.history[0].correct,1);assert.equal(p.w.sessionStorage.getItem('eee-drill-run'),null);
 assert.equal(p.d.querySelectorAll('.drill-review > li').length,3);p.d.querySelector('[data-again]').click();assert.ok(p.d.querySelector('.drill-card'));p.close();
 // Unit conversion and tolerance: 0.02 s in an ms field; a 0.5 % slip is accepted, a 5 % slip is not.
 p=await open('#t=square-wave');p.d.querySelector('[name=count]').value='3';event(p.w,p.d.querySelector('[name=count]'),'change');submit(p,p.d.querySelector('.drill-setup'));
 {const run=JSON.parse(p.w.sessionStorage.getItem('eee-drill-run')),q=DrillBank.make(run.questions[0].id,run.questions[0].seed),T=q.fields.find(f=>f.key==='T').answer;answer(p,q);p.d.querySelector('[name=T]').value=(T/1000)+' s';event(p.w,p.d.querySelector('[name=T]'));p.d.querySelector('[name=f]').value=String(q.fields.find(f=>f.key==='f').answer*1.005);event(p.w,p.d.querySelector('[name=f]'));p.d.querySelector('[name=UTH]').value=String(q.fields[0].answer*1.05);event(p.w,p.d.querySelector('[name=UTH]'));submit(p,p.d.querySelector('.drill-fields'));
  assert.ok(p.d.querySelector('[name=T]').closest('.drill-field').classList.contains('good'));assert.ok(p.d.querySelector('[name=f]').closest('.drill-field').classList.contains('good'));assert.ok(p.d.querySelector('[name=UTH]').closest('.drill-field').classList.contains('bad'));}
 // Reload mid-set resumes the same question with its typed answer.
 const keep=p.w.sessionStorage.getItem('eee-drill-run');p.close();p=await open('',{session:{'eee-drill-run':keep}});assert.ok(p.d.querySelector('.drill-card .drill-solution'),'checked question restored');p.close();
 // Time running out ends the set and counts unreached questions.
 const late=JSON.parse(keep);late.deadline=Date.now()-1000;p=await open('',{session:{'eee-drill-run':late}});assert.match(p.d.querySelector('.eyebrow').textContent,/Time is up/);assert.match(p.d.querySelector('.drill-review').textContent,/not reached/);p.close();
 // Malformed storage never breaks the page.
 for(const bad of ['{nope','[]','7',JSON.stringify({history:'x',stats:3})]){p=await open('',{local:{'eee-drill-v1':bad},session:{'eee-drill-run':bad}});assert.ok(p.d.querySelector('.drill-setup'));p.close();}
 p=await open('',{session:{'eee-drill-run':{questions:[{id:'no-such-template',seed:1}],index:0}}});assert.ok(p.d.querySelector('.drill-setup'));p.close();
 // No clock: elapsed time is shown instead of a countdown.
 p=await open('#t=zener');p.d.querySelector('[name=pace]').value='0';event(p.w,p.d.querySelector('[name=pace]'),'change');submit(p,p.d.querySelector('.drill-setup'));assert.doesNotMatch(p.d.querySelector('.drill-clock').textContent,/left/);p.close();
 // New experiments: every slider at its limits renders a finite picture and a result.
 const L=await page('lectures.html');const exps=['transients/rc-charging','semiconductors/diode-waveforms','semiconductors/zener','semiconductors/bjt-regions','amplifiers/fixed-bias','negative-feedback/feedback-idea','op-amp-linear/inverting-amp','op-amp-linear/integrator','op-amp-nonlinear/hysteresis'];
 for(const route of exps){await L.route('#'+route);const box=L.d.querySelector('[data-experiment]');assert.ok(box.querySelector('svg path'),route);for(const input of box.querySelectorAll('input[type=range]'))for(const value of [input.min,input.max]){input.value=value;event(L.w,input);const svg=box.querySelector('svg').innerHTML,text=box.querySelector('.experiment-result').textContent;assert.ok(text.length>20,route);assert.doesNotMatch(svg+text,/NaN|undefined|Infinity/,route+' '+input.dataset.control+'='+value);}
  assert.ok(L.d.querySelector('.drill-link a')?.href.includes('drill.html#t='),route+' links to timed practice');}
 assert.equal(L.errors.length,0);
 // Navigation and homepage now lead to every practice area.
 const nav=[...L.d.querySelectorAll('#course-navigation a')].map(a=>a.getAttribute('href'));for(const href of ['index.html','lectures.html','drill.html','index.html#homework','circuit-lab.html'])assert.ok(nav.includes(href),href);L.close();
 const home=await page('index.html');const links=[...home.d.querySelectorAll('.course-practice a')].map(a=>a.getAttribute('href'));assert.deepEqual(links,['drill.html','index.html#homework','hw3.html','learn.html','circuit-lab.html']);assert.match(home.d.querySelector('.course-path .path-label span').textContent,/13 theory chapters · 2 lab chapters/);home.close();
 console.log('PASS: timed practice setup, preselection, grading with units and tolerance, worked solutions, history, resume, time-out, malformed storage, no-clock mode; 9 new experiments at every slider limit; navigation and homepage practice links.');
})().catch(e=>{console.error(e);process.exit(1);});
