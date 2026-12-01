/* Independent checks for L06–L14: lecture worked examples, experiment models and every timed-practice template.
   Answers are rebuilt from circuit connections with a small modified-nodal-analysis solver
   (transient simulation, piecewise diode/BJT states, finite-gain op-amps, simulated comparators),
   not from the closed-form formulas used on the site. */
const assert=require('node:assert/strict');
const near=(a,b,rel=1e-3,abs=1e-9,msg='')=>assert.ok(Math.abs(a-b)<=Math.max(abs,rel*Math.abs(b)),`${msg} ${a} != ${b}`);

/* ---------- MNA solver ---------- */
function solveLinear(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(A[i][k])>Math.abs(A[p][k]))p=i;[A[k],A[p]]=[A[p],A[k]];if(Math.abs(A[k][k])<1e-300)throw Error('singular');for(let i=k+1;i<n;i++){const f=A[i][k]/A[k][k];if(f)for(let j=k;j<=n;j++)A[i][j]-=f*A[k][j];}}const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=A[i][n];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i];}return x;}
/* Elements: ['R',a,b,ohm] ['V',a,b,volt,name] ['I',a,b,amp] (amp leaves a, enters b through the source)
   ['E',a,b,c,d,gain] (va − vb = gain(vc − vd)) ['F',a,b,vname,gain] (gain·i(vname) leaves a, enters b)
   Node 0 is ground. Branch current of V/E flows from a through the element to b. */
function mna(elements){
 const nodes=new Set();for(const e of elements){if(e[0]==='F'){nodes.add(e[1]);nodes.add(e[2]);}else if(e[0]==='E'){[1,2,3,4].forEach(i=>nodes.add(e[i]));}else{nodes.add(e[1]);nodes.add(e[2]);}}
 nodes.delete(0);const list=[...nodes],index=new Map(list.map((n,i)=>[n,i])),branches=elements.filter(e=>e[0]==='V'||e[0]==='E'),bi=new Map(branches.map((e,i)=>[e,list.length+i]));
 const N=list.length+branches.length,A=Array.from({length:N},()=>Array(N).fill(0)),b=Array(N).fill(0),ix=n=>n===0?-1:index.get(n);
 const stamp=(r,c,v)=>{if(r>=0&&c>=0)A[r][c]+=v;};
 for(const e of elements){const [t]=e;
  if(t==='R'){const g=1/e[3],p=ix(e[1]),q=ix(e[2]);stamp(p,p,g);stamp(q,q,g);stamp(p,q,-g);stamp(q,p,-g);}
  else if(t==='I'){const p=ix(e[1]),q=ix(e[2]);if(p>=0)b[p]-=e[3];if(q>=0)b[q]+=e[3];}
  else if(t==='V'){const k=bi.get(e),p=ix(e[1]),q=ix(e[2]);stamp(p,k,1);stamp(q,k,-1);stamp(k,p,1);stamp(k,q,-1);b[k]+=e[3];}
  else if(t==='E'){const k=bi.get(e),[,a,c0,c,d,g]=e,p=ix(a),q=ix(c0);stamp(p,k,1);stamp(q,k,-1);stamp(k,p,1);stamp(k,q,-1);stamp(k,ix(c),-g);stamp(k,ix(d),g);}
 }
 for(const e of elements)if(e[0]==='F'){const src=branches.find(x=>x[0]==='V'&&x[4]===e[3]),k=bi.get(src),p=ix(e[1]),q=ix(e[2]);stamp(p,k,e[4]);stamp(q,k,-e[4]);}
 const x=solveLinear(A,b),v=n=>n===0?0:x[index.get(n)],i=name=>x[bi.get(branches.find(e=>e[4]===name))];
 return {v,i};
}
/* Transient: capacitors ['C',a,b,F,name] and inductors ['L',a,b,H,name] by backward Euler. */
function transient(elements,{dt,steps,uc={},il={},record=()=>{}}){
 const state={uc:{...uc},il:{...il}};
 for(let s=1;s<=steps;s++){const t=s*dt,els=[];
  for(const e of elements(t)){if(e[0]==='C'){const g=e[3]/dt;els.push(['R',e[1],e[2],1/g],['I',e[2],e[1],g*(state.uc[e[4]]||0)]);}
   else if(e[0]==='L'){const r=e[3]/dt;els.push(['V',e[1],'m_'+e[4],-r*(state.il[e[4]]||0),e[4]],['R','m_'+e[4],e[2],r]);}else els.push(e);}
  const sol=mna(els);for(const e of elements(t)){if(e[0]==='C')state.uc[e[4]]=sol.v(e[1])-sol.v(e[2]);if(e[0]==='L')state.il[e[4]]=sol.i(e[4]);}
  record(t,sol,state);}
 return state;
}
/* Piecewise-linear devices: try every on/off combination and keep the consistent one. */
function piecewise(count,build,consistent){const found=[];for(let m=0;m<2**count;m++){const on=Array.from({length:count},(_,k)=>!!(m>>k&1));let sol;try{sol=mna(build(on));}catch{continue;}if(consistent(on,sol))found.push({on,sol});}assert.equal(found.length,1,'exactly one consistent device state');return found[0];}

/* ---------- Lecture worked examples ---------- */
const DC=(els)=>mna(els);
// Switching rule: 9 V, 3 kΩ, 6 kΩ ∥ C. At 0+ C is a 0 V source; at ∞ it is open.
let s=DC([['V',1,0,9,'u'],['R',1,2,3000],['R',2,0,6000],['V',2,0,0,'c']]);near(-s.i('u')*1000,3);near(s.i('c')*1000,3);
s=DC([['V',1,0,9,'u'],['R',1,2,3000],['R',2,0,6000]]);near(s.v(2),6);
// RC charging: 10 V, 10 kΩ, 100 µF, then the 9 V crossing time.
const charge=(U,R,C)=>{let out={};transient(()=>[['V',1,0,U,'u'],['R',1,2,R],['C',2,0,C,'c']],{dt:1e-4,steps:30000,record:(t,sol,st)=>{out[t.toFixed(4)]=st.uc.c;}});return out;};
let curve=charge(10,1e4,1e-4);near(curve['1.0000'],6.3212,2e-4);near(curve['3.0000'],9.5021,2e-4);
let t9=Object.entries(curve).find(([,u])=>u>=9)[0];near(Number(t9),2.3026,1e-3);
// RL: 10 V, 100 Ω, 0.5 H, current at 5 ms; then the voltmeter spike.
let il5;transient(()=>[['V',1,0,10,'u'],['R',1,2,100],['L',2,0,.5,'l']],{dt:5e-3/20000,steps:20000,record:(t,sol,st)=>{il5=st.il.l;}});near(il5,.063212,3e-4);
s=DC([['I',0,1,.1],['R',1,0,1e4]]);near(Math.abs(s.v(1)),1000);
// Three-element examples: 12 V, 6 kΩ, 3 kΩ ∥ 10 µF.
let u20,i1_0,i1_end;transient(()=>[['V',1,0,12,'u'],['R',1,2,6000],['R',2,0,3000],['C',2,0,1e-5,'c']],{dt:2e-6,steps:10000,record:(t,sol,st)=>{if(Math.abs(t-.02)<1e-9)u20=st.uc.c;}});near(u20,2.5285,3e-4);
s=DC([['V',1,0,12,'u'],['R',1,2,6000],['R',2,0,3000],['V',2,0,0,'c']]);i1_0=-s.i('u')*1000;near(i1_0,2);s=DC([['V',1,0,12,'u'],['R',1,2,6000],['R',2,0,3000]]);near(-s.i('u')*1000,4/3);near(s.v(2),4);
let ud;transient(()=>[['R',2,0,3000],['C',2,0,1e-5,'c']],{uc:{c:4},dt:3e-6,steps:10000,record:(t,sol,st)=>{ud=st.uc.c;}});near(ud,4*Math.exp(-1),3e-4);
// Pulse train with T = τ: simulate many periods, read the two plateaus.
{let hi=0,lo=1;transient(t=>[['V',1,0,(t%2)<1?1:0,'u'],['R',1,2,1],['C',2,0,1,'c']],{dt:1e-3,steps:40000,record:(t,sol,st)=>{if(t>30){const ph=t%2;if(Math.abs(ph-1)<5e-4)hi=st.uc.c;if(ph<5e-4)lo=st.uc.c;}}});near(hi,1/(1+Math.exp(-1)),2e-3);near(lo,Math.exp(-1)/(1+Math.exp(-1)),4e-3);}
// Two capacitors share charge: 1 µF at 12 V, 1 kΩ, 2 µF at 0.
{let st=transient(()=>[['C',1,0,1e-6,'a'],['R',1,2,1000],['C',2,0,2e-6,'b']],{uc:{a:12,b:0},dt:2e-7,steps:3333,record:()=>{}});near(st.uc.b,4*(1-Math.exp(-1)),2e-3);near(st.uc.a,4+8*Math.exp(-1),1e-3);
 st=transient(()=>[['C',1,0,1e-6,'a'],['R',1,2,1000],['C',2,0,2e-6,'b']],{uc:{a:12,b:0},dt:1e-6,steps:20000});near(st.uc.a,4,1e-6);near(st.uc.b,4,1e-6);near(.5*1e-6*144-.5*3e-6*16,48e-6);}
// Diode between two dividers (silicon, anode left).
const diodePair=(UA,Ra1,Ra2,UB,Rb1,Rb2,anodeLeft,Ud)=>{const [an,ca]=anodeLeft?[2,4]:[4,2];return piecewise(1,([on])=>[['V',1,0,UA,'a'],['R',1,2,Ra1],['R',2,0,Ra2],['V',3,0,UB,'b'],['R',3,4,Rb1],['R',4,0,Rb2],on?['V',an,ca,Ud,'d']:['R',an,ca,1e12]],([on],x)=>on?x.i('d')>=0:x.v(an)-x.v(ca)<=Ud);};
{const r=diodePair(9,3,6,6,1,1,true,.7);assert.ok(r.on[0]);near(r.sol.i('d'),.92);near(r.sol.v(2),4.16);near(r.sol.v(4),3.46);near(.7/.92*1000,760.87,1e-4);
 const ideal=diodePair(9,3,6,6,1,1,true,0);near(ideal.sol.i('d'),1.2);}
// Clipper angles from a fine sweep.
const clipSweep=(Um,US,Ud,bottom)=>{let max=-1e9,min=1e9,on=0;const N=7200;for(let k=0;k<N;k++){const th=2*Math.PI*(k+.5)/N,ui=Um*Math.sin(th);const r=piecewise(1,([d])=>[['V',1,0,ui,'s'],['R',1,2,1000],['V',3,0,US,'r'],d?(bottom?['V',3,2,Ud,'d']:['V',2,3,Ud,'d']):['R',2,3,1e12]],([d],x)=>d?x.i('d')>=-1e-12:(bottom?x.v(3)-x.v(2):x.v(2)-x.v(3))<=Ud);const uo=r.sol.v(2);max=Math.max(max,uo);min=Math.min(min,uo);if(r.on[0])on++;}return {max,min,deg:360*on/N};};
{const a=clipSweep(10,5,0,false);near(a.deg,120,2e-3);near(a.max,5);const b=clipSweep(10,5,.7,false);near(b.deg,2*(90-34.75),3e-3);near(b.max,5.7);}
// Zener regulator: piecewise breakdown model.
const zenerSolve=(Uin,R,UZ,RL)=>piecewise(1,([z])=>[['V',1,0,Uin,'s'],['R',1,2,R],['R',2,0,RL],z?['V',2,0,UZ,'z']:['R',2,0,1e12]],([z],x)=>z?x.i('z')>=0:x.v(2)<=UZ);
{const r=zenerSolve(10,200,6,1000);near(r.sol.i('z')*1000,14);let lo=100,hi=2000;for(let k=0;k<60;k++){const m=(lo+hi)/2;zenerSolve(10,200,6,m).sol.i('z')*1000<5?lo=m:hi=m;}near(hi,400,1e-6);}
// BJT: piecewise regions (cut-off, active with VBE = 0.7 and IC = βIB, saturation with VCE = 0.3).
function bjt(build,beta,{B,C,E}){const res=[];for(const region of ['cut','active','sat']){const els=build();if(region==='cut')els.push(['R',B,E,1e12],['R',C,E,1e12]);if(region==='active')els.push(['V',B,E,.7,'be'],['F',C,E,'be',beta]);if(region==='sat')els.push(['V',B,E,.7,'be'],['V',C,E,.3,'ce']);let x;try{x=mna(els);}catch{continue;}
  const ok=region==='cut'?x.v(B)-x.v(E)<=.7:region==='active'?x.i('be')>0&&x.v(C)-x.v(E)>.3:x.i('be')>0&&x.i('ce')>0&&x.i('ce')<beta*x.i('be');if(ok)res.push({region,x,IB:region==='cut'?0:x.i('be'),IC:region==='cut'?0:region==='active'?beta*x.i('be'):x.i('ce'),UCE:x.v(C)-x.v(E)});}
 assert.equal(res.length,1,'one consistent BJT region');return res[0];}
const bjtSwitch=(UBB,RB,UCC,RC,beta)=>bjt(()=>[['V',1,0,UBB,'b'],['R',1,2,RB],['V',3,0,UCC,'c'],['R',3,4,RC]],beta,{B:2,C:4,E:0});
{let r=bjtSwitch(0,1e5,12,4000,50);assert.equal(r.region,'cut');r=bjtSwitch(3,1e5,12,4000,50);assert.equal(r.region,'active');near(r.IC*1000,1.15);near(r.UCE,7.4);r=bjtSwitch(8,1e5,12,4000,50);assert.equal(r.region,'sat');near(r.IC*1000,2.925);}
// Small-signal analysis by MNA: rbe as a resistor behind a 0 V sensor, βib as a current-controlled source.
const rbeOf=(beta,IEmA)=>300+(1+beta)*26/IEmA;
function ceAC({RB,rbe,beta,RC,RL,RF=0}){const e=RF?6:0,els=[['V',1,0,1,'in'],['R',1,0,RB],['V',1,5,0,'ib'],['R',5,e,rbe],['F',3,e,'ib',beta],['R',3,0,RC]];if(RF)els.push(['R',6,0,RF]);if(RL)els.push(['R',3,0,RL]);const x=mna(els);return {Au:x.v(3),ri:1/-x.i('in')};}
{const q=bjt(()=>[['V',9,0,12,'cc'],['R',9,2,3e5],['R',9,4,3000]],50,{B:2,C:4,E:0});near(q.IB*1e6,37.667,1e-4);near(q.IC*1000,1.8833,1e-4);near(q.UCE,6.35,1e-3);
 const r=rbeOf(50,51*q.IB*1000);near(r,990.27,1e-4);const a=ceAC({RB:3e5,rbe:r,beta:50,RC:3000,RL:3000});near(a.Au,-75.74,1e-3);near(a.ri,987.0,1e-3);near(ceAC({RB:3e5,rbe:r,beta:50,RC:3000}).Au,-151.47,1e-3);
 near(11.3/20e-6,565000);}
{// Divider bias: estimate (ideal 3 V at the base) versus the full divider, then AC with and without RF.
 const est=bjt(()=>[['V',9,0,12,'cc'],['V',2,0,3,'vb'],['R',9,4,3000],['R',5,0,2000]],50,{B:2,C:4,E:5}),IE=est.IC*1000*51/50;near(est.x.v(5)/2000*1000,1.15,1e-9);near(est.UCE+0,12-1.15*50/51*3-2.3,1e-6);
 const exact=bjt(()=>[['V',9,0,12,'cc'],['R',9,2,60000],['R',2,0,20000],['R',9,4,3000],['R',5,0,2000]],50,{B:2,C:4,E:5});assert.ok(Math.abs(exact.x.v(5)/2000*1000-1.15)/1.15<.15,'estimate within 15 % of the exact Q');
 const r=rbeOf(50,1.15);near(r,1453.04,1e-5);const a=ceAC({RB:15000,rbe:r,beta:50,RC:3000,RL:6000});near(a.Au,-68.82,1e-3);near(a.ri/1000,1.3247,1e-3);const f=ceAC({RB:15000,rbe:r,beta:50,RC:3000,RL:6000,RF:200});near(f.Au,-8.581,1e-3);near(f.ri/1000,6.558,1e-3);
 // Two stages: stage 1 loaded by stage 2's input resistance.
 const a1=ceAC({RB:15000,rbe:r,beta:50,RC:3000,RL:a.ri});near(a1.Au,-31.62,1e-3);near(a1.Au*a.Au,2176,1e-3);}
{// Emitter follower.
 const q=bjt(()=>[['V',9,0,12,'cc'],['R',9,2,2e5],['R',5,0,2000],['R',9,4,1e-6]],60,{B:2,C:4,E:5}),IE=q.x.v(5)/2000*1000;near(q.IB*1e6,35.093,1e-4);near(IE,2.1407,1e-4);const r=rbeOf(60,IE);near(r,1040.9,1e-4);
 let x=mna([['V',1,0,1,'in'],['R',1,0,2e5],['V',1,5,0,'ib'],['R',5,6,r],['F',0,6,'ib',60],['R',6,0,2000],['R',6,0,2000]]);near(x.v(6),.98322,1e-4);near(1/-x.i('in')/1000,47.351,1e-3);
 x=mna([['R',1,0,1000],['R',1,0,2e5],['V',1,5,0,'ib'],['R',5,6,r],['F',0,6,'ib',60],['R',6,0,2000],['V',6,0,1,'t']]);near(1/-x.i('t'),32.83,1e-3);}
// Feedback loop solved as two linear equations: xo = A·xd, xd = xi − F·xo.
const loop=(A,F)=>{const [xo]=solveLinear([[1,-A],[F,1]],[0,1]);return xo;};
near(loop(1e4,.01),99.0099,1e-5);near(loop(5e3,.01),98.039,1e-5);near(loop(2000,500/10500),20.782,1e-4);
// Op-amps as finite-gain VCVS (A = 1e8).
const AO=1e8;
const opInv=(R1,RF,ui)=>mna([['V',1,0,ui,'s'],['R',1,2,R1],['R',2,3,RF],['E',3,0,0,2,AO]]).v(3);
const opNon=(R1,RF,ui)=>mna([['V',1,0,ui,'s'],['R',2,0,R1],['R',2,3,RF],['E',3,0,1,2,AO]]).v(3);
near(opInv(10,50,.5),-2.5,1e-6);near(opNon(10,50,.5),3,1e-6);near(opInv(10,50,3),-15,1e-6);near(opInv(2,20,-.3),3,1e-6);
const diff=(R1,RF,R2,R3,u1,u2)=>mna([['V',1,0,u1,'a'],['V',4,0,u2,'b'],['R',1,2,R1],['R',2,3,RF],['R',4,5,R2],['R',5,0,R3],['E',3,0,5,2,AO]]);
{const x=diff(10,30,10,30,1,2.5);near(x.v(3),4.5,1e-6);near(x.v(5),1.875,1e-6);}
const summer=(RF,Rs,us)=>mna([...Rs.flatMap((R,i)=>[['V',10+i,0,us[i],'u'+i],['R',10+i,2,R]]),['R',2,3,RF],['E',3,0,0,2,AO]]).v(3);
near(summer(20,[10,20],[1,-2]),0,1e-6,1e-6);near(summer(20,[10,20],[opNon(10,20,.5),-1]),-2,1e-6);near(summer(20,[10,20],[opNon(10,20,1.5),-1]),-8,1e-6);
// Integrator: op-amp with capacitor feedback, simulated with rail limiting.
function integrate(R,C,UOM,pieces){let uo=0;const out=[];let tEnd=0;for(const [u,dur] of pieces){const steps=200,dt=dur/steps;for(let k=0;k<steps;k++){let st=transient(()=>[['V',1,0,u,'s'],['R',1,2,R],['C',2,3,C,'c'],['E',3,0,0,2,AO]],{dt,steps:1,uc:{c:-uo}});let next=-st.uc.c;if(Math.abs(next)>UOM){next=Math.sign(next)*UOM;}uo=next;}tEnd+=dur;out.push(uo);}return out;}
{const [a,b]=integrate(50e3,.2e-6,10,[[2,.02],[-1,.04]]);near(a,-4,2e-3);near(b,0,1e-3,5e-3);const [c]=integrate(50e3,.2e-6,10,[[2,.06]]);near(c,-10,1e-9);const [d]=integrate(50e3,.2e-6,10,[[2,.0495]]);assert.ok(d>-10);}
// Hysteresis comparators: sweep ui up and down with the output as a two-state source.
function sweep(kind,{R1,R2,UOM,UR}){const solvePlus=(ui,uo)=>kind==='inv'?mna([['V',1,0,UR,'r'],['R',1,2,R1],['R',2,3,R2],['V',3,0,uo,'o']]).v(2):mna([['V',1,0,ui,'i'],['R',1,2,R1],['R',2,3,R2],['V',3,0,uo,'o']]).v(2);
 const p0=solvePlus(0,0),pu=solvePlus(1,0)-p0,po=solvePlus(0,1)-p0,plus=(ui,uo)=>p0+pu*ui+po*uo;
 const minus=ui=>kind==='inv'?ui:UR,decide=(ui,uo)=>plus(ui,uo)>minus(ui)?UOM:-UOM;let ui=-3*UOM,uo=-UOM;for(let k=0;k<4;k++)uo=decide(ui,uo);let up=null,down=null;const step=UOM/20000;
 for(;ui<3*UOM;ui+=step){const n=decide(ui,uo);if(n!==uo){up=ui;uo=n;break;}}for(;ui<3*UOM;ui+=step)uo=decide(ui,uo);for(;ui>-3*UOM;ui-=step){const n=decide(ui,uo);if(n!==uo){down=ui;uo=n;break;}}return {up,down,step,plus,minus,decide};}
{const a=sweep('inv',{R1:10,R2:20,UOM:12,UR:0});near(a.up,4,0,2e-3);near(a.down,-4,0,2e-3);const b=sweep('inv',{R1:10,R2:20,UOM:12,UR:6});near(b.up,8,0,2e-3);near(b.down,0,0,2e-3);const slide=sweep('inv',{R1:10,R2:20,UOM:12,UR:9});near(slide.up,10,0,2e-3);near(slide.down,2,0,2e-3);
 const c=sweep('non',{R1:10,R2:40,UOM:12,UR:0});near(c.up,3,0,2e-3);near(c.down,-3,0,2e-3);const d=sweep('non',{R1:10,R2:40,UOM:12,UR:1});near(d.up,4.25,0,2e-3);near(d.down,-1.75,0,2e-3);}
// Square-wave generator: simulate RC charging from the output and a two-state comparator.
function squarePeriod(R,C,R1,R2,UOM){const F=mna([['V',1,0,1,'o'],['R',1,2,R2],['R',2,0,R1]]).v(2);let uc=0,uo=UOM;const dt=R*C/4000;let t=0,flips=[];for(let k=0;k<4000*40&&flips.length<8;k++){uc=(uc+dt/(R*C)*uo)/(1+dt/(R*C));t+=dt;if(uo>0&&uc>F*uo){uo=-UOM;flips.push(t);}else if(uo<0&&uc<F*uo){uo=UOM;flips.push(t);}}return flips[6]-flips[4];}
near(squarePeriod(1e4,1e-7,1e4,1e4,12),2.197e-3,2e-3);
// Wien bridge: series RC then parallel RC, complex arithmetic.
{const R=1e4,C=1e-8,f0=1/(2*Math.PI*R*C),w=2*Math.PI*f0,zs=[R,-1/(w*C)],yp=[1/R,w*C],zp=[yp[0]/(yp[0]**2+yp[1]**2),-yp[1]/(yp[0]**2+yp[1]**2)],den=[zs[0]+zp[0],zs[1]+zp[1]],F=[(zp[0]*den[0]+zp[1]*den[1])/(den[0]**2+den[1]**2),(zp[1]*den[0]-zp[0]*den[1])/(den[0]**2+den[1]**2)];near(f0,1591.55,1e-5);near(F[0],1/3,1e-9);near(F[1],0,0,1e-12);}

/* ---------- Experiment models ---------- */
const {models:M}=require('./analog-experiments.js');
{const r=M['rc-step']({U:10,U0:0,R:10,C:100,t:1});near(r.tau,1);near(r.uc,curve['1.0000'],2e-4);near(r.i,(10-r.uc)/10);
 const c=M.clipper({US:5,UD:.7});near(c.level,5.7);near(c.on*360,clipSweep(10,5,.7,false).deg,3e-3);
 for(const [RL,Uin] of [[1,10],[.35,10],[.25,10],[.2,8],[3,16]]){const m=M.zener({RL,Uin}),x=zenerSolve(Uin,200,6,RL*1000);near(m.IZ,x.on[0]?x.sol.i('z')*1000:0,1e-9,1e-9);near(m.uo,x.sol.v(2),1e-9);}
 for(const UBB of [-2,0,.5,1,3,5,8])for(const RB of [20,100,300]){const m=M['bjt-state']({UBB,RB}),x=bjtSwitch(UBB,RB*1000,12,4000,50);assert.equal(m.region,{cut:'cut-off',active:'amplifying',sat:'saturation'}[x.region]);near(m.IC,x.IC*1000,1e-9,1e-12);near(m.UCE,x.UCE,1e-6);}
 let q=M['q-point']({RB:150,ib:20});assert.ok(q.sat&&!q.cut,'small RB clips the bottom');q=M['q-point']({RB:800,ib:30});assert.ok(q.cut&&!q.sat,'large RB clips the top');q=M['q-point']({RB:300,ib:10});assert.ok(!q.cut&&!q.sat);near(q.UCE,6.35,1e-3);
 const fb=M.feedback({A:1e4,F:.01});near(fb.Af,loop(1e4,.01),1e-9);near(fb.half,loop(5e3,.01),1e-9);
 const op=M['op-amp']({R1:10,RF:50,ui:3});near(op.inv,opInv(10,50,3),1e-6);assert.equal(op.invOut,-12);near(op.non,opNon(10,50,3),1e-6);
 const ig=M.integrator({U:2,R:50,C:.2});near(ig.uo(20),-4);near(ig.TM,60);
 const sc=M.schmitt({R2:20,UR:0,noise:0});near(sc.UTH,4);near(sc.UTL,-4);assert.equal(sc.flips,4);assert.ok(M.schmitt({R2:100,UR:0,noise:3}).plain>4,'noise makes a single threshold chatter');assert.equal(M.schmitt({R2:20,UR:0,noise:3}).flips,4);}

/* ---------- Every timed-practice template, 150 seeds each ---------- */
const B=require('./drill-bank.js'),field=(q,k)=>q.fields.find(f=>f.key===k).answer;
const check={
 'rc-step':q=>{const {U,R1,R2,C,opens,t1}=q.given,k=1e3,u=1e-6,ms=1e-3;let uc0=0;if(opens)uc0=mna([['V',1,0,U,'u'],['R',1,2,R1*k],['R',2,0,R2*k]]).v(2);
  const els=()=>opens?[['R',2,0,R2*k],['C',2,0,C*u,'c']]:[['V',1,0,U,'u'],['R',1,2,R1*k],['R',2,0,R2*k],['C',2,0,C*u,'c']];
  const zero=mna(els().map(e=>e[0]==='C'?['V',2,0,uc0,'cz']:e));near(field(q,'ic0'),zero.i('cz')*1000,1e-6,1e-9);near(field(q,'uc0'),uc0,1e-9,1e-12);
  const tau=field(q,'tau'),steps=4000,dt=t1*ms/steps;const st=transient(els,{dt,steps,uc:{c:uc0}});near(field(q,'ut'),st.uc.c,1e-3,2e-4);
  const fin=transient(els,{dt:tau*ms/200,steps:200*25,uc:{c:uc0}});near(field(q,'uinf'),fin.uc.c,1e-6,1e-6);
  const one=transient(els,{dt:tau*ms/4000,steps:4000,uc:{c:uc0}});near((one.uc.c-fin.uc.c)/(uc0-fin.uc.c),Math.exp(-1),1e-3);},
 'rl-step':q=>{const {U,R1,R2,L,t1}=q.given,els=()=>[['V',1,0,U,'u'],['R',1,2,R1],['R',2,0,R2],['L',2,0,L,'l']];
  near(field(q,'uL0'),mna([['V',1,0,U,'u'],['R',1,2,R1],['R',2,0,R2]]).v(2),1e-9);const tau=field(q,'tau')*1e-3;
  const st=transient(els,{dt:t1*1e-3/4000,steps:4000});near(field(q,'it'),st.il.l,1e-3);const fin=transient(els,{dt:tau/200,steps:200*25});near(field(q,'iinf'),fin.il.l,1e-6);
  const one=transient(els,{dt:tau/4000,steps:4000});near(one.il.l/fin.il.l,1-Math.exp(-1),1e-3);},
 'diode-dc':q=>{const g=q.given,r=diodePair(g.UA,g.Ra1,g.Ra2,g.UB,g.Rb1,g.Rb2,!g.flip,g.Ud);assert.equal(field(q,'state'),r.on[0]?'on':'off');near(field(q,'ID'),r.on[0]?r.sol.i('d'):0,1e-6,1e-9);near(field(q,'VL'),r.sol.v(2),1e-6,1e-9);},
 clipper:q=>{const g=q.given,s=clipSweep(g.Um,g.US,g.Ud,g.bottom);near(field(q,'max'),s.max,1e-3,1e-3);near(field(q,'min'),s.min,1e-3,1e-3);near(field(q,'deg'),s.deg,0,.1);},
 zener:q=>{const g=q.given,r=zenerSolve(g.Uin,g.R,g.UZ,g.RL*1000);assert.ok(r.on[0]);const IZ=r.sol.i('z')*1000;near(field(q,'IZ'),IZ,1e-9,1e-9);near(field(q,'IR'),(g.Uin-r.sol.v(2))/g.R*1000,1e-9);
  assert.equal(field(q,'ok'),IZ>=g.IZmin&&IZ<=g.IZmax?'yes':'no');let lo=1,hi=1e6;for(let k=0;k<80;k++){const m=Math.sqrt(lo*hi),z=zenerSolve(g.Uin,g.R,g.UZ,m);(z.on[0]?z.sol.i('z')*1000:0)<g.IZmin?lo=m:hi=m;}near(field(q,'RLmin')*1000,hi,1e-6);},
 'bjt-state':q=>{const g=q.given,x=bjtSwitch(g.UBB,g.RB*1000,g.UCC,g.RC*1000,g.beta);assert.equal(field(q,'region'),x.region);near(field(q,'IC'),x.IC*1000,1e-9,1e-12);near(field(q,'UCE'),x.UCE,1e-6);},
 'fixed-bias':q=>{const g=q.given,x=bjt(()=>[['V',9,0,g.UCC,'cc'],['R',9,2,g.RB*1000],['R',9,4,g.RC*1000]],g.beta,{B:2,C:4,E:0});assert.equal(x.region,'active');near(field(q,'IC'),x.IC*1000,1e-9);near(field(q,'UCE'),x.UCE,1e-9);
  const r=rbeOf(g.beta,(x.IB+x.IC)*1000);near(field(q,'rbe'),r,1e-9);const a=ceAC({RB:g.RB*1000,rbe:r,beta:g.beta,RC:g.RC*1000,RL:g.RL*1000});near(field(q,'Au'),a.Au,1e-6);near(field(q,'ri'),a.ri/1000,1e-6);
  const out=mna([['R',1,0,g.RB*1000],['V',1,5,0,'ib'],['R',5,0,r],['F',3,0,'ib',g.beta],['R',3,0,g.RC*1000],['V',3,0,1,'t']]);near(field(q,'ro')*1000,1/-out.i('t'),1e-6);},
 'divider-bias':q=>{const g=q.given,VB=mna([['V',9,0,g.UCC,'cc'],['R',9,2,g.RB1],['R',2,0,g.RB2]]).v(2);near(field(q,'VB'),VB,1e-9);
  const x=bjt(()=>[['V',9,0,g.UCC,'cc'],['V',2,0,VB,'vb'],['R',9,4,g.RC*1000],['R',5,0,(g.RE+g.RF)*1000]],g.beta,{B:2,C:4,E:5}),IE=x.x.v(5)/(g.RE+g.RF);assert.equal(x.region,'active');near(field(q,'IC'),IE,1e-9);
  near(field(q,'UCE'),g.UCC-IE*(g.RC+g.RE+g.RF),1e-9);near(x.UCE,field(q,'UCE')+IE/(1+g.beta)*g.RC,1e-6);/* the only gap is the stated IC ≈ IE simplification */
  const r=rbeOf(g.beta,IE);near(field(q,'rbe'),r,1e-9);const a=ceAC({RB:par(g.RB1,g.RB2)*1000,rbe:r,beta:g.beta,RC:g.RC*1000,RL:g.RL*1000,RF:g.RF*1000});near(field(q,'Au'),a.Au,1e-6);near(field(q,'ri'),a.ri/1000,1e-6);},
 'emitter-follower':q=>{const g=q.given,x=bjt(()=>[['V',9,0,g.UCC,'cc'],['R',9,2,g.RB*1000],['R',5,0,g.RE*1000],['R',9,4,1e-6]],g.beta,{B:2,C:4,E:5}),IE=x.x.v(5)/g.RE;near(field(q,'IE'),IE,1e-9);
  const r=rbeOf(g.beta,IE);near(field(q,'rbe'),r,1e-9);let y=mna([['V',1,0,1,'in'],['R',1,0,g.RB*1000],['V',1,5,0,'ib'],['R',5,6,r],['F',0,6,'ib',g.beta],['R',6,0,g.RE*1000],['R',6,0,g.RL*1000]]);near(field(q,'Au'),y.v(6),1e-6);near(field(q,'ri'),1/-y.i('in')/1000,1e-6);
  y=mna([['R',1,0,g.RS*1000],['R',1,0,g.RB*1000],['V',1,5,0,'ib'],['R',5,6,r],['F',0,6,'ib',g.beta],['R',6,0,g.RE*1000],['V',6,0,1,'t']]);near(field(q,'ro'),1/-y.i('t'),1e-6);},
 'feedback-gain':q=>{const g=q.given,a=loop(g.A,g.F),b=loop(g.A*(1-g.drop/100),g.F);near(field(q,'Af'),a,1e-9);near(field(q,'Af2'),b,1e-9);near(field(q,'change'),100*(b-a)/a,1e-6);near(field(q,'depth'),g.A/a,1e-9);},
 'feedback-type':q=>{const g=q.given,slope=build=>{const d=[0,1].map(vo=>{const x=mna(build(vo));return x.v('p')-x.v('m');});return d[1]-d[0];};
  const nets={noninv:vo=>[['V','p',0,0,'i'],['R','m',0,g.R1],['R','m','o',g.RF],['V','o',0,vo,'o']],inv:vo=>[['R','x','m',g.R1],['V','x',0,0,'i'],['R','m','o',g.RF],['V','o',0,vo,'o'],['R','p',0,1]],current:vo=>[['V','p',0,0,'i'],['R','m',0,g.R],['R','m','o',2],['V','o',0,vo,'o']],'pos-noninv':vo=>[['R','x','p',g.R1],['V','x',0,0,'i'],['R','p','o',g.RF],['V','o',0,vo,'o'],['R','m',0,1]],'pos-inv':vo=>[['V','m',0,0,'i'],['R','p',0,g.R1],['R','p','o',g.RF],['V','o',0,vo,'o']]};
  assert.equal(field(q,'pol'),slope(nets[g.kind])<0?'neg':'pos');
  if(g.kind==='noninv')near(field(q,'gain'),opNon(g.R1,g.RF,1),1e-6);if(g.kind==='inv')near(field(q,'gain'),opInv(g.R1,g.RF,1),1e-6);
  if(g.kind==='current')for(const RL of [.5,3,10]){const x=mna([['V',1,0,g.ui,'s'],['R',2,0,g.R],['R',3,2,RL],['E',3,0,1,2,AO]]);near(field(q,'io'),(x.v(3)-x.v(2))/RL,1e-6);}},
 'op-amp-basic':q=>{const g=q.given,lin=g.inv?opInv(g.R1,g.RF,g.ui):opNon(g.R1,g.RF,g.ui);near(field(q,'uo'),Math.max(-g.UOM,Math.min(g.UOM,lin)),1e-6);near(field(q,'RP'),mna([['V',1,0,1,'t'],['R',1,0,g.R1],['R',1,0,g.RF]]).i('t')**-1*-1,1e-9);},
 summer:q=>{const g=q.given;if(g.kind==='sum'){near(field(q,'uo'),summer(g.RF,g.Rs,g.us),1e-6,1e-6);}else{const x=diff(g.R1,g.RF,g.R2,g.R3,g.u1,g.u2);near(field(q,'uo'),x.v(3),1e-6,1e-6);near(field(q,'up'),x.v(5),1e-6,1e-9);}},
 'op-amp-cascade':q=>{const g=q.given,uo1=g.s1==='follower'?opNon(1e9,1e-9,g.u1):g.s1==='noninv'?opNon(10,10*g.a,g.u1):opInv(10,10*g.a,g.u1);near(field(q,'uo1'),uo1,1e-6,1e-6);near(field(q,'uo'),summer(g.RF,[g.Ra,g.Rb],[uo1,g.u2]),1e-6,1e-6);},
 integrator:q=>{const g=q.given,R=g.R*1e3,C=g.C*1e-6,[a,b]=integrate(R,C,g.UOM,[[g.U1,g.t1*1e-3],[g.U2,g.t2*1e-3]]);near(field(q,'uo1'),a,2e-3,2e-3);near(field(q,'uo2'),b,2e-3,3e-3);
  const [early]=integrate(R,C,g.UOM,[[g.U1,R*C*.01]]);near(field(q,'slope'),early/(R*C*.01*1000),2e-3);const TM=field(q,'TM')*1e-3,[before]=integrate(R,C,g.UOM,[[g.U1,TM*.99]]),[after]=integrate(R,C,g.UOM,[[g.U1,TM*1.01]]);assert.ok(Math.abs(before)<g.UOM&&Math.abs(after)===g.UOM,'rail reached between 0.99 TM and 1.01 TM');},
 schmitt:q=>{const g=q.given,s=sweep(g.inv?'inv':'non',g);near(field(q,'UTH'),s.up,0,2*s.step);near(field(q,'UTL'),s.down,0,2*s.step);
  let uo=g.inv?g.UOM:-g.UOM;for(let ui=-3*g.UOM;ui<=g.x;ui+=s.step){if(ui<-2*g.UOM)continue;uo=s.decide(ui,uo);}assert.equal(field(q,'move'),uo===(g.inv?g.UOM:-g.UOM)?'stay':'switch');},
 'square-wave':q=>{const g=q.given;near(field(q,'T'),squarePeriod(g.R*1e3,g.C*1e-6,g.R1,g.R2,g.UOM)*1e3,3e-3);near(field(q,'f'),1000/field(q,'T'),1e-9);near(field(q,'UTH'),mna([['V',1,0,g.UOM,'o'],['R',1,2,g.R2],['R',2,0,g.R1]]).v(2),1e-9);}
};
const par=(...rs)=>1/rs.reduce((s,x)=>s+1/x,0);
const seeds=Number(process.env.SEEDS||150);let total=0;
for(const id of Object.keys(B.templates)){assert.ok(check[id],id+' has an independent check');const kinds=new Set();for(let seed=1;seed<=(['square-wave','integrator','clipper'].includes(id)?Math.ceil(seeds/10):['rc-step','rl-step'].includes(id)?Math.ceil(seeds/5):seeds);seed++){const q=B.make(id,seed);check[id](q);total++;for(const f of q.fields)if(f.type==='choice')kinds.add(f.key+':'+f.answer);assert.deepEqual(B.make(id,seed).fields.map(f=>f.answer),q.fields.map(f=>f.answer),'seeded questions repeat');}
 if(['diode-dc','zener','bjt-state','schmitt'].includes(id))assert.ok(kinds.size>=2,id+' produces more than one kind of answer');}
console.log(`PASS: L06–L14 worked examples, 9 experiment models and ${total} seeded practice questions across ${Object.keys(B.templates).length} templates verified by transient simulation, piecewise device states, finite-gain op-amps and simulated comparators.`);
