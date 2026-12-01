/* Timed exam practice. Results stay in this browser (localStorage key eee-drill-v1);
   the set in progress survives a reload in this tab (sessionStorage key eee-drill-run). */
(()=>{
 const root=document.getElementById('drill-root'),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const T=DrillBank.templates,ids=Object.keys(T),KEY='eee-drill-v1',RUN='eee-drill-run';
 const read=(store,key,fallback)=>{try{const v=JSON.parse(store.getItem(key)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:fallback;}catch{return fallback;}};
 const write=(store,key,value)=>{try{value===null?store.removeItem(key):store.setItem(key,JSON.stringify(value));}catch{}};
 let saved=read(localStorage,KEY,{history:[],stats:{}});if(!Array.isArray(saved.history))saved.history=[];if(!saved.stats||typeof saved.stats!=='object')saved.stats={};
 let run=null,timer=null;
 const clock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
 const chapterName=id=>DrillBank.chapters.find(c=>c[0]===id)?.[1]||id;
 function preselected(){const m=location.hash.match(/t=([\w,-]+)/);const list=m?m[1].split(',').filter(id=>T[id]):[];return list.length?list:null;}
 function grade(field,raw){
  if(field.type==='choice')return raw===field.answer;
  if(!String(raw??'').trim())return false;
  let value;try{value=Checker.numeric(String(raw),field.unit||'');}catch{return false;}
  return Math.abs(value-field.answer)<=Math.max(field.abs??1e-9,Math.abs(field.answer)*(field.tol??.01));
 }
 /* ---------- Setup ---------- */
 function setup(){
  stop();const pre=preselected(),last=saved.lastChoice||{};
  const chosen=new Set(pre||last.templates||ids);
  const weak=Object.entries(saved.stats).filter(([id,s])=>T[id]&&s.fields>=3).map(([id,s])=>[id,s.correct/s.fields]).sort((a,b)=>a[1]-b[1]).slice(0,3);
  root.innerHTML=`<header class="reader-heading"><p class="eyebrow">Exam practice</p><h1>Timed practice</h1><p>Exam-style questions with new numbers every time. Pick the topics, start the clock, and answer like in the exam. Keep your one-page formula sheet next to you.</p></header>
  <form class="drill-setup" novalidate>
   <fieldset><legend>Question types</legend><div class="drill-quick"><button type="button" data-all>All</button><button type="button" data-none>None</button></div>
   ${DrillBank.chapters.map(([cid,name])=>`<div class="drill-group"><h3><label><input type="checkbox" data-chapter="${cid}"> ${esc(name)}</label></h3>${ids.filter(id=>T[id].chapter===cid).map(id=>`<label class="drill-option"><input type="checkbox" name="template" value="${id}" ${chosen.has(id)?'checked':''}> <span>${esc(T[id].title)}</span><small>${T[id].minutes} min</small></label>`).join('')}</div>`).join('')}</fieldset>
   <div class="drill-settings"><label>Questions<select name="count">${[3,5,8].map(n=>`<option ${n===(last.count||5)?'selected':''}>${n}</option>`).join('')}</select></label>
   <label>Clock<select name="pace"><option value="1" ${(last.pace??1)===1?'selected':''}>Exam pace</option><option value="1.5" ${last.pace===1.5?'selected':''}>Relaxed (+50 %)</option><option value="0" ${last.pace===0?'selected':''}>No clock</option></select></label></div>
   <p class="drill-estimate" role="status"></p>
   <button class="primary" type="submit">Start →</button>
  </form>
  ${saved.history.length?`<section class="drill-history"><h2>Your recent sets</h2><ul>${saved.history.slice(-5).reverse().map(h=>`<li><strong>${h.correct}/${h.fields}</strong> answers right · ${h.questions} questions · ${clock(h.seconds)}${h.timeUp?' · time ran out':''}<small>${esc(new Date(h.date).toLocaleDateString())} · ${esc(h.chapters.map(chapterName).join(', '))}</small></li>`).join('')}</ul>${weak.length?`<p>Most mistakes so far: ${weak.map(([id,p])=>`<a href="#t=${id}">${esc(T[id].title)}</a> (${Math.round(p*100)} % right)`).join(' · ')}</p>`:''}<button type="button" class="text-button" data-forget>Clear practice history</button></section>`:''}`;
  const form=root.querySelector('form'),boxes=[...form.querySelectorAll('[name=template]')],countBox=form.querySelector('[name=count]'),paceBox=form.querySelector('[name=pace]');
  const sync=()=>{for(const c of form.querySelectorAll('[data-chapter]')){const own=boxes.filter(b=>T[b.value].chapter===c.dataset.chapter);c.checked=own.every(b=>b.checked);c.indeterminate=!c.checked&&own.some(b=>b.checked);}const picked=boxes.filter(b=>b.checked).map(b=>b.value),n=Number(countBox.value),pace=Number(paceBox.value);const avg=picked.length?picked.reduce((s,id)=>s+T[id].minutes,0)/picked.length:0;form.querySelector('.drill-estimate').textContent=picked.length?`${n} questions from ${picked.length} type${picked.length===1?'':'s'}${pace?`, about ${Math.round(avg*n*pace)} minutes on the clock`:', no clock'}.`:'Pick at least one question type.';form.querySelector('[type=submit]').disabled=!picked.length;};
  form.querySelectorAll('[data-chapter]').forEach(c=>c.onchange=()=>{boxes.filter(b=>T[b.value].chapter===c.dataset.chapter).forEach(b=>b.checked=c.checked);sync();});
  form.querySelector('[data-all]').onclick=()=>{boxes.forEach(b=>b.checked=true);sync();};form.querySelector('[data-none]').onclick=()=>{boxes.forEach(b=>b.checked=false);sync();};
  form.onchange=sync;sync();
  form.onsubmit=e=>{e.preventDefault();const picked=boxes.filter(b=>b.checked).map(b=>b.value);if(!picked.length)return;const count=Number(countBox.value),pace=Number(paceBox.value);saved.lastChoice={templates:picked,count,pace};write(localStorage,KEY,saved);start(picked,count,pace);};
  root.querySelector('[data-forget]')?.addEventListener('click',()=>{if(confirm('Clear all saved practice results on this browser?')){saved={history:[],stats:{},lastChoice:saved.lastChoice};write(localStorage,KEY,saved);setup();}});
  document.title='Timed practice · THU EEE';
 }
 /* ---------- Running a set ---------- */
 function start(picked,count,pace,seeds){
  const order=[];while(order.length<count){const bag=[...picked].sort(()=>Math.random()-.5);order.push(...bag);}
  const questions=order.slice(0,count).map((id,i)=>({id,seed:seeds?.[i]??Math.floor(Math.random()*1e9)+1,answers:{},checked:false,hint:false}));
  const minutes=questions.reduce((s,q)=>s+T[q.id].minutes,0);
  run={questions,index:0,pace,started:Date.now(),deadline:pace?Date.now()+minutes*pace*60000:null,finished:false};save();show();
 }
 function save(){write(sessionStorage,RUN,run);}
 function stop(){if(timer)clearInterval(timer);timer=null;}
 function remaining(){return run.deadline?(run.deadline-Date.now())/1000:Infinity;}
 function tick(){const el=root.querySelector('.drill-clock');if(!el||!run)return;const left=remaining();if(left<=0){finish(true);return;}el.textContent=run.deadline?clock(left)+' left':clock((Date.now()-run.started)/1000);el.classList.toggle('low',left<60);}
 function show(){
  stop();const q=run.questions[run.index],made=DrillBank.make(q.id,q.seed);
  root.innerHTML=`<div class="drill-bar"><span>Question ${run.index+1} of ${run.questions.length} · ${esc(chapterName(made.chapter))}</span><span class="drill-clock" aria-label="Time">${run.deadline?'':'0:00'}</span></div>
  <article class="drill-card lesson-card"><h2 tabindex="-1">${esc(made.title)}</h2><p class="drill-prompt">${esc(made.prompt)}</p>
  ${made.diagram?`<div class="native-figure drill-figure"><div class="native-drawing" tabindex="0" role="group" aria-label="Circuit diagram; scroll sideways on a narrow screen">${LectureVisuals.schematic(made.diagram.name,made.diagram.labels)}</div></div>`:''}
  <details class="drill-method" ${q.hint?'open':''}><summary>Stuck? Show the method</summary><ol>${made.method.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
  <form class="drill-fields check" novalidate>${made.fields.map(f=>{const val=q.answers[f.key]??'',state=q.checked?(grade(f,val)?'good':'bad'):'';return `<div class="drill-field ${state}"><label for="f-${f.key}">${esc(f.label)}${f.unit?` <span class="unit">(${esc(f.unit)})</span>`:''}</label>${f.type==='choice'?`<select id="f-${f.key}" name="${f.key}" ${q.checked?'disabled':''}><option value="">Choose…</option>${f.options.map(([k,l])=>`<option value="${k}" ${val===k?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input id="f-${f.key}" name="${f.key}" inputmode="decimal" autocomplete="off" value="${esc(val)}" ${q.checked?'readonly':''}>`}${q.checked?`<span class="drill-mark">${state==='good'?'✓ Right':`✗ Answer: ${esc(f.type==='choice'?f.options.find(o=>o[0]===f.answer)[1]:DrillBank.format(f.answer)+(f.unit?' '+f.unit:''))}`}</span>`:''}</div>`;}).join('')}
  <div class="drill-actions">${q.checked?`<button type="button" class="primary" data-next>${run.index+1<run.questions.length?'Next question →':'See results →'}</button>`:`<button type="submit" class="primary">Check answers</button><button type="button" data-skip>Skip</button>`}</div><p class="feedback" role="status" tabindex="-1">${q.checked?esc(summary(made,q)):''}</p></form>
  ${q.checked?`<details class="drill-solution" open><summary>Worked solution</summary><ol>${made.solution.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>`:''}</article>
  <p class="drill-leave"><button type="button" class="text-button" data-quit>End this set</button></p>`;
  const form=root.querySelector('.drill-fields');
  form.querySelectorAll('input,select').forEach(el=>el.oninput=el.onchange=()=>{q.answers[el.name]=el.value;save();});
  root.querySelector('.drill-method').ontoggle=e=>{if(e.target.open&&!q.hint){q.hint=true;save();}};
  form.onsubmit=e=>{e.preventDefault();if(q.checked)return;q.checked=true;q.correct=made.fields.filter(f=>grade(f,q.answers[f.key])).length;q.total=made.fields.length;record(q);save();show();root.querySelector('.drill-fields .feedback').focus();};
  root.querySelector('[data-skip]')?.addEventListener('click',()=>{q.checked=true;q.skipped=true;q.correct=0;q.total=made.fields.length;record(q);save();show();root.querySelector('.drill-fields .feedback').focus();});
  root.querySelector('[data-next]')?.addEventListener('click',()=>{if(run.index+1<run.questions.length){run.index++;save();show();root.querySelector('h2').focus({preventScroll:false});}else finish(false);});
  root.querySelector('[data-quit]').onclick=()=>{if(confirm('End this set now? Unanswered questions count as wrong.'))finish(false);};
  document.title=`Question ${run.index+1} · Timed practice · THU EEE`;
  tick();timer=setInterval(tick,1000);
 }
 function summary(made,q){return q.skipped?'Skipped. Read the worked solution, then move on.':`${q.correct} of ${q.total} right${q.hint?' (with the method shown)':''}.`;}
 function record(q){const s=saved.stats[q.id]||(saved.stats[q.id]={fields:0,correct:0,questions:0});s.fields+=q.total;s.correct+=q.correct;s.questions++;write(localStorage,KEY,saved);}
 function finish(timeUp){
  stop();if(!run)return;
  for(const q of run.questions)if(!q.checked){const made=DrillBank.make(q.id,q.seed);q.checked=true;q.unanswered=true;q.correct=made.fields.filter(f=>grade(f,q.answers[f.key])).length;q.total=made.fields.length;record(q);}
  const seconds=Math.min((Date.now()-run.started)/1000,run.deadline?(run.deadline-run.started)/1000:Infinity),correct=run.questions.reduce((s,q)=>s+q.correct,0),fields=run.questions.reduce((s,q)=>s+q.total,0);
  if(!run.finished){run.finished=true;saved.history.push({date:Date.now(),questions:run.questions.length,correct,fields,seconds:Math.round(seconds),timeUp,chapters:[...new Set(run.questions.map(q=>T[q.id].chapter))]});saved.history=saved.history.slice(-30);write(localStorage,KEY,saved);}
  const done=run;write(sessionStorage,RUN,null);run=null;
  root.innerHTML=`<header class="reader-heading"><p class="eyebrow">${timeUp?'Time is up':'Set finished'}</p><h1>${correct} of ${fields} answers right</h1><p>${done.questions.length} questions in ${clock(seconds)}.${timeUp?' Questions you had not reached count as wrong; their solutions are below.':''}</p></header>
  <ol class="drill-review">${done.questions.map(q=>{const made=DrillBank.make(q.id,q.seed);return `<li><details><summary><span>${esc(made.title)}</span><strong>${q.correct}/${q.total}</strong>${q.unanswered?' <small>not reached</small>':q.skipped?' <small>skipped</small>':q.hint?' <small>method shown</small>':''}</summary><p>${esc(made.prompt)}</p><ul>${made.fields.map(f=>`<li>${esc(f.label)}: ${esc(f.type==='choice'?f.options.find(o=>o[0]===f.answer)[1]:DrillBank.format(f.answer)+(f.unit?' '+f.unit:''))}${q.answers[f.key]!==undefined&&q.answers[f.key]!==''?` · you: ${esc(f.type==='choice'?(f.options.find(o=>o[0]===q.answers[f.key])?.[1]||''):q.answers[f.key])} ${grade(f,q.answers[f.key])?'✓':'✗'}`:''}</li>`).join('')}</ul><ol>${made.solution.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details></li>`;}).join('')}</ol>
  <div class="drill-actions"><button type="button" class="primary" data-again>New set, same topics</button><button type="button" data-retry>Same questions again</button><button type="button" data-setup>Change topics</button></div>`;
  const picked=[...new Set(done.questions.map(q=>q.id))];
  root.querySelector('[data-again]').onclick=()=>start(saved.lastChoice?.templates?.length?saved.lastChoice.templates:picked,done.questions.length,done.pace);
  root.querySelector('[data-retry]').onclick=()=>{const qs=done.questions;run={questions:qs.map(q=>({id:q.id,seed:q.seed,answers:{},checked:false,hint:false})),index:0,pace:done.pace,started:Date.now(),deadline:done.deadline?Date.now()+(done.deadline-done.started):null,finished:false};save();show();};
  root.querySelector('[data-setup]').onclick=()=>{history.replaceState(null,'',location.pathname);setup();};
  root.querySelector('h1').tabIndex=-1;root.querySelector('h1').focus();document.title='Results · Timed practice · THU EEE';
 }
 const resume=read(sessionStorage,RUN,null);
 if(resume&&Array.isArray(resume.questions)&&resume.questions.length&&resume.questions.every(q=>T[q.id])&&!resume.finished){run=resume;run.index=Math.min(Math.max(0,run.index|0),run.questions.length-1);if(run.deadline&&remaining()<=0)finish(true);else show();}else setup();
 window.addEventListener('hashchange',()=>{if(!run)setup();});
})();
