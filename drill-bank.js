/* Exam-style question generators for L06–L14. Each seed gives the same numbers again.
   Units in the fields: kΩ, mA, V, ms unless stated. test-analog.cjs checks every template
   against an independent solver (simulation or nodal analysis), not against these formulas. */
const DrillBank=(()=>{
 function rng(seed){let a=seed>>>0||1;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
 const pick=(r,list)=>list[Math.floor(r()*list.length)];
 const par=(...rs)=>1/rs.reduce((s,x)=>s+1/x,0);
 const v=(x,d=4)=>{if(!Number.isFinite(x))return String(x);const n=Number(x.toPrecision(d));return Object.is(n,-0)?'0':String(n).replace('-','−');};
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
 const num=(key,label,unit,answer,extra={})=>({key,label,unit,answer,type:'number',...extra});
 const choice=(key,label,options,answer)=>({key,label,type:'choice',options,answer});
 const chapters=[['transients','Transients (L06)'],['semiconductors','Diodes and transistors (L07–L08)'],['amplifiers','Transistor amplifiers (L09–L11)'],['negative-feedback','Negative feedback (L12)'],['op-amp-linear','Op-amp circuits (L13)'],['op-amp-nonlinear','Comparators and generators (L14)']];
 const T={};
 T['rc-step']={chapter:'transients',title:'RC switching: three-element method',minutes:4,make(r){
  const U=pick(r,[6,9,12,15,18,24]),R1=pick(r,[1,2,3,4,6]),R2=pick(r,[1,2,3,4,6,12]),C=pick(r,[1,2,5,10,20]),opens=r()<.35,k=pick(r,[.5,1,2]);
  const divider=U*R2/(R1+R2),uc0=opens?divider:0,uinf=opens?0:divider,R0=opens?R2:par(R1,R2),tau=R0*C,t1=Number((k*tau).toPrecision(3)),ut=uinf+(uc0-uinf)*Math.exp(-t1/tau),ic0=opens?-uc0/R2:U/R1;
  return {given:{U,R1,R2,C,opens,t1},diagram:{name:'rc-divider',labels:{U:U+' V',R1:R1+' kΩ',R2:R2+' kΩ',C:C+' µF',S:opens?'S opens, t = 0':'S closes, t = 0'}},
   prompt:opens?`The switch has been closed for a long time and opens at t = 0. U = ${U} V, R1 = ${R1} kΩ, R2 = ${R2} kΩ, C = ${C} µF. iC is the capacitor current flowing into its top (+) plate.`:`The circuit has been at rest with the switch open, so the capacitor is empty. The switch closes at t = 0. U = ${U} V, R1 = ${R1} kΩ, R2 = ${R2} kΩ, C = ${C} µF. iC is the capacitor current flowing into its top (+) plate.`,
   fields:[num('uc0','uC(0+)','V',uc0,{abs:.01}),num('uinf','uC(∞)','V',uinf,{abs:.01}),num('tau','Time constant τ','ms',tau),num('ut',`uC at t = ${v(t1)} ms`,'V',ut,{abs:.01}),num('ic0','iC(0+)','mA',ic0,{abs:.01})],
   method:['uC(0+) = uC(0−): find it from the steady state before switching (capacitor = open circuit).','uC(∞): new steady state, capacitor open.','τ = R0·C, with R0 seen from the capacitor and the source shorted (kΩ × µF = ms).','uC(t) = uC(∞) + [uC(0+) − uC(∞)]·e^(−t/τ).','iC(0+): put a voltage source uC(0+) in place of C and solve the 0+ circuit.'],
   solution:opens?[`Before t = 0: C is open, so uC(0−) = ${U} × ${R2}/(${R1} + ${R2}) = ${v(divider)} V = uC(0+).`,`After opening, only R2 is left across C, so uC(∞) = 0 and τ = R2·C = ${R2} × ${C} = ${v(tau)} ms.`,`uC(${v(t1)} ms) = ${v(uc0)}·e^(−${v(t1)}/${v(tau)}) = ${v(ut)} V.`,`At 0+ the capacitor pushes its current through R2: iC(0+) = −${v(uc0)}/${R2} = ${v(ic0)} mA (negative: it discharges).`]:[`The capacitor was empty: uC(0+) = uC(0−) = 0.`,`Final: C open, so uC(∞) = ${U} × ${R2}/(${R1} + ${R2}) = ${v(divider)} V.`,`R0 = R1 ∥ R2 = ${v(R0)} kΩ, so τ = ${v(R0)} × ${C} = ${v(tau)} ms.`,`uC(${v(t1)} ms) = ${v(divider)}·(1 − e^(−${v(t1)}/${v(tau)})) = ${v(ut)} V.`,`At 0+ the empty capacitor is a short (it also shorts R2): iC(0+) = ${U}/${R1} = ${v(ic0)} mA.`]};}};
 T['rl-step']={chapter:'transients',title:'RL switching: coil current',minutes:4,make(r){
  const U=pick(r,[6,10,12,20,24]),R1=pick(r,[10,20,30,40,60]),R2=pick(r,[10,20,30,40,60,120]),L=pick(r,[.1,.2,.3,.5,1]),k=pick(r,[.5,1,2]);
  const uL0=U*R2/(R1+R2),iinf=U/R1,R0=par(R1,R2),tau=1000*L/R0,t1=Number((k*tau).toPrecision(3)),it=iinf*(1-Math.exp(-t1/tau));
  return {given:{U,R1,R2,L,t1},diagram:{name:'rl-divider',labels:{U:U+' V',R1:R1+' Ω',R2:R2+' Ω',L:L+' H',S:'S closes, t = 0'}},
   prompt:`The coil carries no current before the switch closes at t = 0. U = ${U} V, R1 = ${R1} Ω, R2 = ${R2} Ω, L = ${L} H.`,
   fields:[num('uL0','uL(0+)','V',uL0),num('iinf','iL(∞)','A',iinf),num('tau','Time constant τ','ms',tau),num('it',`iL at t = ${v(t1)} ms`,'A',it)],
   method:['iL(0+) = iL(0−) = 0, so at 0+ the coil is an open circuit.','iL(∞): DC steady state, the coil is a short.','τ = L/R0, with R0 seen from the coil and the source shorted.','iL(t) = iL(∞)(1 − e^(−t/τ)).'],
   solution:[`At 0+ the coil is open: uL(0+) = ${U} × ${R2}/(${R1} + ${R2}) = ${v(uL0)} V.`,`At the end the coil shorts R2: iL(∞) = ${U}/${R1} = ${v(iinf)} A.`,`R0 = R1 ∥ R2 = ${v(R0)} Ω, τ = ${L}/${v(R0)} s = ${v(tau)} ms.`,`iL(${v(t1)} ms) = ${v(iinf)}·(1 − e^(−${v(t1)}/${v(tau)})) = ${v(it)} A.`]};}};
 T['diode-dc']={chapter:'semiconductors',title:'Is the diode on? Two dividers',minutes:4,make(r){
  for(;;){const UA=pick(r,[5,6,9,10,12]),UB=pick(r,[3,5,6,9,12]),Ra1=pick(r,[1,2,3,4,6]),Ra2=pick(r,[1,2,3,4,6]),Rb1=pick(r,[1,2,3,4,6]),Rb2=pick(r,[1,2,3,4,6]),flip=r()<.4,ideal=r()<.35,Ud=ideal?0:.7;
   const VL0=UA*Ra2/(Ra1+Ra2),VR0=UB*Rb2/(Rb1+Rb2),RL=par(Ra1,Ra2),RR=par(Rb1,Rb2),Vf=flip?VR0-VL0:VL0-VR0;if(Math.abs(Vf-Ud)<.4)continue;
   const on=Vf>Ud,ID=on?(Vf-Ud)/(RL+RR):0,VL=on?(flip?VL0+RL*ID:VL0-RL*ID):VL0;
   return {given:{UA,UB,Ra1,Ra2,Rb1,Rb2,flip,Ud},diagram:{name:'diode-dividers',labels:{UA:UA+' V',UB:UB+' V',Ra1:Ra1+' kΩ',Ra2:Ra2+' kΩ',Rb1:Rb1+' kΩ',Rb2:Rb2+' kΩ',flip}},
    prompt:`Left: UA = ${UA} V with Ra1 = ${Ra1} kΩ on top and Ra2 = ${Ra2} kΩ to ground. Right: UB = ${UB} V with Rb1 = ${Rb1} kΩ and Rb2 = ${Rb2} kΩ. The diode’s anode is on the ${flip?'right':'left'}. Treat it as ${ideal?'an ideal diode (0 V when on)':'a silicon diode (0.7 V when on)'}. VL is the voltage of node L to ground.`,
    fields:[choice('state','Diode state',[['on','Conducting'],['off','Off']],on?'on':'off'),num('ID','Diode current ID (anode to cathode)','mA',ID,{abs:.005}),num('VL','Node voltage VL','V',VL,{abs:.01})],
    method:['Remove the diode. Replace each side by its Thévenin equivalent: open-circuit voltage and R1 ∥ R2.','Anode-to-cathode voltage = V(anode side) − V(cathode side). Compare with the drop (0 V ideal, 0.7 V silicon).','On: ID = (voltage difference − drop)/(sum of both Thévenin resistances). Off: ID = 0.','Node voltage = its Thévenin voltage minus (or plus) its Thévenin resistance × ID.'],
    solution:[`Left: VL0 = ${UA} × ${Ra2}/${Ra1+Ra2} = ${v(VL0)} V behind ${v(RL)} kΩ. Right: VR0 = ${UB} × ${Rb2}/${Rb1+Rb2} = ${v(VR0)} V behind ${v(RR)} kΩ.`,`Anode-to-cathode voltage without the diode: ${v(Vf)} V, which is ${on?'above':'below'} ${Ud} V, so the diode is ${on?'on':'off'}.`,on?`ID = (${v(Vf)} − ${Ud})/(${v(RL)} + ${v(RR)}) = ${v(ID)} mA.`:'No current flows, ID = 0.',`VL = ${v(VL)} V.`]};}}};
 T.clipper={chapter:'semiconductors',title:'Diode clipper waveform',minutes:3,make(r){
  for(;;){const Um=pick(r,[5,6,8,10,12]),ideal=r()<.4,Ud=ideal?0:.7,bottom=r()<.4,US=Math.round((r()*2-1)*(Um-2)),Lv=bottom?US-Ud:US+Ud;if(Math.abs(Lv)>Um-1)continue;
   const s=Math.asin(Lv/Um)*180/Math.PI,max=bottom?Um:Lv,min=bottom?Lv:-Um,cond=bottom?180+2*s:180-2*s;
   return {given:{Um,Ud,bottom,US},diagram:{name:'clipper',labels:{US:'US = '+v(US)+' V',R:'R',bottom}},
    prompt:`ui = ${Um} sin ωt V. The diode’s ${bottom?'cathode':'anode'} is at the output and its other end goes to a reference US = ${v(US)} V (positive terminal up). Treat it as ${ideal?'an ideal diode':'a silicon diode (0.7 V)'}. No load is connected.`,
    fields:[num('max','Largest uo','V',max,{abs:.01}),num('min','Smallest uo','V',min,{abs:.01}),num('deg','Conduction time per cycle','°',cond,{abs:.5})],
    method:['Off: no current in R, so uo = ui.',bottom?'The diode turns on when ui < US − UD; then uo = US − UD.':'The diode turns on when ui > US + UD; then uo = US + UD.','Turn-on angle: Um sin θ = clip level. The conduction time follows from symmetry of the sine.'],
    solution:[`Clip level = ${v(US)} ${bottom?'−':'+'} ${Ud} = ${v(Lv)} V.`,bottom?`uo = max(ui, ${v(Lv)} V): largest ${Um} V, smallest ${v(Lv)} V.`:`uo = min(ui, ${v(Lv)} V): largest ${v(Lv)} V, smallest −${Um} V.`,`arcsin(${v(Lv)}/${Um}) = ${v(s)}°. The diode conducts for ${bottom?`180° + 2 × (${v(s)}°)`:`180° − 2 × (${v(s)}°)`} = ${v(cond)}° of each 360°.`]};}}};
 T.zener={chapter:'semiconductors',title:'Zener regulator check',minutes:4,make(r){
  for(;;){const UZ=pick(r,[5,6,8,9,10,12]),Uin=UZ+pick(r,[3,4,5,6,8]),R=pick(r,[100,150,200,250,300]),RL=pick(r,[.5,.75,1,1.5,2,3]),IZmin=pick(r,[2,3,5]),IZmax=pick(r,[20,25,30,40]);
   const IR=1000*(Uin-UZ)/R,IL=UZ/RL,IZ=IR-IL;if(Uin*RL/(R/1000+RL)<=UZ+.2||IR<=IZmin+2||Math.abs(IZ-IZmin)<.5||Math.abs(IZ-IZmax)<.5)continue;
   const ok=IZ>=IZmin&&IZ<=IZmax,RLmin=UZ/(IR-IZmin);
   return {given:{UZ,Uin,R,RL,IZmin,IZmax},diagram:{name:'zener-reg',labels:{R:R+' Ω',RL:RL+' kΩ',Uin:Uin+' V'}},
    prompt:`Uin = ${Uin} V, series R = ${R} Ω, Zener UZ = ${UZ} V with IZmin = ${IZmin} mA and IZmax = ${IZmax} mA, load RL = ${RL} kΩ.`,
    fields:[num('IR','Current in R','mA',IR),num('IL','Load current','mA',IL),num('IZ','Zener current','mA',IZ,{abs:.01}),choice('ok','Is the output held at UZ?',[['yes','Yes'],['no','No']],ok?'yes':'no'),num('RLmin','Smallest load RL that still works','kΩ',RLmin)],
    method:['Check breakdown: the divider Uin·RL/(R + RL) must exceed UZ.','IR = (Uin − UZ)/R, IL = UZ/RL, IZ = IR − IL.','Regulates only if IZmin ≤ IZ ≤ IZmax.','RL,min = UZ/(IR − IZmin).'],
    solution:[`Divider check: ${Uin} × ${RL}/(${R/1000} + ${RL}) = ${v(Uin*RL/(R/1000+RL))} V > ${UZ} V, so the Zener breaks down.`,`IR = (${Uin} − ${UZ})/${R} Ω = ${v(IR)} mA; IL = ${UZ}/${RL} = ${v(IL)} mA; IZ = ${v(IZ)} mA.`,ok?`${IZmin} ≤ ${v(IZ)} ≤ ${IZmax} mA: regulating.`:`${v(IZ)} mA is ${IZ<IZmin?'below IZmin':'above IZmax'}: not regulating properly.`,`RL,min = ${UZ}/(${v(IR)} − ${IZmin}) = ${v(RLmin)} kΩ.`]};}}};
 T['bjt-state']={chapter:'semiconductors',title:'Transistor state: cut-off, amplifying or saturated',minutes:3,make(r){
  for(;;){const UCC=pick(r,[10,12,15]),beta=pick(r,[40,50,60,80,100]),RC=pick(r,[1,2,3,4,5]),RB=pick(r,[20,50,100,200,300,500]),UBB=pick(r,[-2,0,1,2,3,5,6]);
   const IB=UBB>.7?(UBB-.7)/RB:0,ICS=(UCC-.3)/RC,ratio=beta*IB/ICS;if(IB&&ratio>.85&&ratio<1.15)continue;
   const region=!IB?'cut':ratio<1?'active':'sat',IC=region==='cut'?0:region==='active'?beta*IB:ICS,UCE=region==='cut'?UCC:region==='active'?UCC-IC*RC:.3;
   return {given:{UCC,beta,RC,RB,UBB},diagram:{name:'bjt-switch',labels:{UBB:'UBB = '+v(UBB)+' V',RB:RB+' kΩ',RC:RC+' kΩ',UCC:'UCC = '+UCC+' V'}},
    prompt:`β = ${beta}, UCC = ${UCC} V, RC = ${RC} kΩ, RB = ${RB} kΩ, UBB = ${v(UBB)} V. Use UBE = 0.7 V when conducting and UCE(sat) = 0.3 V.`,
    fields:[choice('region','State',[['cut','Cut-off'],['active','Amplifying'],['sat','Saturation']],region),num('IC','Collector current IC','mA',IC,{abs:.005}),num('UCE','UCE','V',UCE,{abs:.01})],
    method:['UBB ≤ 0.7 V: cut-off (IB = IC = 0, UCE = UCC).','IB = (UBB − 0.7)/RB; compare βIB with ICS = (UCC − 0.3)/RC.','βIB < ICS: amplifying, IC = βIB, UCE = UCC − IC·RC. Otherwise saturated: IC = ICS, UCE = 0.3 V.'],
    solution:region==='cut'?[`UBB = ${v(UBB)} V is not above 0.7 V: cut-off. IC = 0, UCE = ${UCC} V.`]:[`IB = (${v(UBB)} − 0.7)/${RB} = ${v(IB*1000)} µA, βIB = ${v(beta*IB)} mA.`,`ICS = (${UCC} − 0.3)/${RC} = ${v(ICS)} mA.`,region==='active'?`βIB < ICS: amplifying. IC = ${v(IC)} mA, UCE = ${UCC} − ${v(IC)} × ${RC} = ${v(UCE)} V.`:`βIB > ICS: saturated. IC ≈ ${v(ICS)} mA, UCE ≈ 0.3 V.`]};}}};
 const rbe=(beta,IE)=>300+(1+beta)*26/IE;
 T['fixed-bias']={chapter:'amplifiers',title:'Fixed-bias amplifier: Q-point, Au, ri, ro',minutes:6,make(r){
  for(;;){const UCC=pick(r,[9,12,15]),beta=pick(r,[40,50,60,80,100]),RC=pick(r,[2,3,4,5]),RB=pick(r,[200,240,270,300,360,390,430,470,510,560]),RL=pick(r,[2,3,4,6]);
   const IB=(UCC-.7)/RB,IC=beta*IB,UCE=UCC-IC*RC;if(UCE<1.5||UCE>UCC-1.5)continue;
   const IE=(1+beta)*IB,rb=rbe(beta,IE),RLp=par(RC,RL),Au=-beta*RLp*1000/rb,ri=par(RB,rb/1000);
   return {given:{UCC,beta,RC,RB,RL},diagram:{name:'ce-fixed',labels:{RB:RB+' kΩ',RC:RC+' kΩ',RL:RL+' kΩ',UCC:'+'+UCC+' V'}},
    prompt:`UCC = ${UCC} V, RB = ${RB} kΩ, RC = ${RC} kΩ, RL = ${RL} kΩ, β = ${beta}, UBE = 0.7 V. Use rbe = 300 Ω + (1 + β)·26 mV/IE. The capacitors are large.`,
    fields:[num('IC','IC','mA',IC),num('UCE','UCE','V',UCE),num('rbe','rbe','Ω',rb,{tol:.015}),num('Au','Au (with RL)','',Au,{tol:.015}),num('ri','ri','kΩ',ri,{tol:.015}),num('ro','ro','kΩ',RC)],
    method:['DC (capacitors open): IB = (UCC − 0.7)/RB, IC = βIB, UCE = UCC − IC·RC.','IE = (1 + β)IB, then rbe = 300 + (1 + β)·26/IE(mA) Ω.','AC: Au = −β(RC ∥ RL)/rbe, ri = RB ∥ rbe, ro = RC.'],
    solution:[`IB = (${UCC} − 0.7)/${RB} = ${v(IB*1000)} µA, IC = ${v(IC)} mA, UCE = ${UCC} − ${v(IC)} × ${RC} = ${v(UCE)} V.`,`IE = ${1+beta} × ${v(IB*1000)} µA = ${v(IE)} mA, rbe = 300 + ${1+beta} × 26/${v(IE)} = ${v(rb)} Ω.`,`RL′ = ${RC} ∥ ${RL} = ${v(RLp)} kΩ, Au = −${beta} × ${v(RLp*1000)}/${v(rb)} = ${v(Au)}.`,`ri = ${RB} kΩ ∥ ${v(rb)} Ω = ${v(ri)} kΩ, ro = RC = ${RC} kΩ.`]};}}};
 T['divider-bias']={chapter:'amplifiers',title:'Divider-bias amplifier (estimate method)',minutes:7,make(r){
  for(;;){const UCC=pick(r,[12,15]),RB1=pick(r,[30,33,40,47,50,60,68,75,82,100]),RB2=pick(r,[10,12,15,20,22]),RE=pick(r,[1,1.5,2,2.5,3]),RF=pick(r,[0,0,.1,.2,.3]),RC=pick(r,[2,3,3.3,4,5]),RL=pick(r,[3,4,5,6,10]),beta=pick(r,[50,60,80,100]);
   const VB=UCC*RB2/(RB1+RB2);if(VB<1.5)continue;const IE=(VB-.7)/(RE+RF),UCE=UCC-IE*(RC+RE+RF);if(UCE<2)continue;
   const rb=rbe(beta,IE),RLp=par(RC,RL),den=rb/1000+(1+beta)*RF,Au=-beta*RLp/den,ri=par(RB1,RB2,den);
   return {given:{UCC,RB1,RB2,RE,RF,RC,RL,beta},diagram:{name:'ce-divider',labels:{RB1:RB1+' kΩ',RB2:RB2+' kΩ',RE:RE+' kΩ',RC:RC+' kΩ',RL:RL+' kΩ',UCC:'+'+UCC+' V',...(RF?{RF:(RF*1000)+' Ω'}:{})}},
    prompt:`UCC = ${UCC} V, RB1 = ${RB1} kΩ, RB2 = ${RB2} kΩ, RC = ${RC} kΩ, RE = ${RE} kΩ (bypassed by CE)${RF?`, plus RF = ${RF*1000} Ω in series with it that is not bypassed`:''}, RL = ${RL} kΩ, β = ${beta}. Use the usual estimate: ignore the base current in the divider, IC ≈ IE, UBE = 0.7 V, rbe = 300 Ω + (1 + β)·26 mV/IE.`,
    fields:[num('VB','Base voltage VB','V',VB),num('IC','IC ≈ IE','mA',IE),num('UCE','UCE','V',UCE,{tol:.015}),num('rbe','rbe','Ω',rb,{tol:.015}),num('Au','Au (with RL)','',Au,{tol:.015}),num('ri','ri','kΩ',ri,{tol:.015})],
    method:['VB = UCC·RB2/(RB1 + RB2).','IE = (VB − 0.7)/(all emitter resistance), IC ≈ IE, UCE ≈ UCC − IC·(RC + emitter resistance).','rbe from IE.',RF?'Unbypassed RF stays in the AC circuit: Au = −β(RC ∥ RL)/[rbe + (1 + β)RF], ri = RB1 ∥ RB2 ∥ [rbe + (1 + β)RF].':'RE is bypassed: Au = −β(RC ∥ RL)/rbe, ri = RB1 ∥ RB2 ∥ rbe.'],
    solution:[`VB = ${UCC} × ${RB2}/(${RB1} + ${RB2}) = ${v(VB)} V.`,`IE = (${v(VB)} − 0.7)/${v(RE+RF)} = ${v(IE)} mA ≈ IC; UCE = ${UCC} − ${v(IE)} × ${v(RC+RE+RF)} = ${v(UCE)} V.`,`rbe = 300 + ${1+beta} × 26/${v(IE)} = ${v(rb)} Ω.`,`RL′ = ${RC} ∥ ${RL} = ${v(RLp)} kΩ. ${RF?`rbe + (1 + β)RF = ${v(rb/1000)} + ${1+beta} × ${RF} = ${v(den)} kΩ. `:''}Au = −${beta} × ${v(RLp)}/${v(den)} = ${v(Au)}.`,`ri = ${RB1} ∥ ${RB2} ∥ ${v(den)} = ${v(ri)} kΩ.`]};}}};
 T['emitter-follower']={chapter:'amplifiers',title:'Emitter follower: Au, ri, ro',minutes:6,make(r){
  for(;;){const UCC=pick(r,[9,12,15]),RB=pick(r,[100,150,200,240,300]),RE=pick(r,[1,2,3,4]),RL=pick(r,[1,2,3,4]),beta=pick(r,[40,50,60,80,100]),RS=pick(r,[.5,1,2]);
   const IB=(UCC-.7)/(RB+(1+beta)*RE),IE=(1+beta)*IB;if(UCC-IE*RE<1)continue;
   const rb=rbe(beta,IE),RLp=par(RE,RL),Au=(1+beta)*RLp/(rb/1000+(1+beta)*RLp),ri=par(RB,rb/1000+(1+beta)*RLp),RSp=par(RS,RB),ro=1000*par(RE,(rb/1000+RSp)/(1+beta));
   return {given:{UCC,RB,RE,RL,beta,RS},diagram:{name:'cc-follower',labels:{RB:RB+' kΩ',RE:RE+' kΩ',RL:RL+' kΩ',RS:RS+' kΩ',UCC:'+'+UCC+' V'}},
    prompt:`UCC = ${UCC} V, RB = ${RB} kΩ, RE = ${RE} kΩ, RL = ${RL} kΩ, source resistance RS = ${RS} kΩ, β = ${beta}, UBE = 0.7 V, rbe = 300 Ω + (1 + β)·26 mV/IE.`,
    fields:[num('IE','IE','mA',IE),num('rbe','rbe','Ω',rb,{tol:.015}),num('Au','Au = uo/ui','',Au,{tol:.005}),num('ri','ri','kΩ',ri,{tol:.015}),num('ro','ro','Ω',ro,{tol:.02})],
    method:['IB = (UCC − 0.7)/[RB + (1 + β)RE], IE = (1 + β)IB.','RL′ = RE ∥ RL; Au = (1 + β)RL′/[rbe + (1 + β)RL′].','ri = RB ∥ [rbe + (1 + β)RL′].','ro = RE ∥ (rbe + RS ∥ RB)/(1 + β).'],
    solution:[`IB = ${v(UCC-.7)}/(${RB} + ${1+beta} × ${RE}) = ${v(IB*1000)} µA, IE = ${v(IE)} mA.`,`rbe = 300 + ${1+beta} × 26/${v(IE)} = ${v(rb)} Ω.`,`RL′ = ${v(RLp)} kΩ, Au = ${1+beta} × ${v(RLp)}/(${v(rb/1000)} + ${1+beta} × ${v(RLp)}) = ${v(Au)}.`,`ri = ${RB} ∥ ${v(rb/1000+(1+beta)*RLp)} = ${v(ri)} kΩ.`,`RS ∥ RB = ${v(RSp)} kΩ; (${v(rb/1000)} + ${v(RSp)})/${1+beta} = ${v(1000*(rb/1000+RSp)/(1+beta))} Ω; ro = ${RE} kΩ ∥ that = ${v(ro)} Ω.`]};}}};
 T['feedback-gain']={chapter:'negative-feedback',title:'Closed-loop gain and its stability',minutes:3,make(r){
  const A=pick(r,[2000,5000,10000,20000,50000]),F=pick(r,[.005,.01,.02,.05,.1]),drop=pick(r,[20,30,50]);
  const Af=A/(1+A*F),A2=A*(1-drop/100),Af2=A2/(1+A2*F),change=100*(Af2-Af)/Af;
  return {given:{A,F,drop},diagram:{name:'feedback-block'},
   prompt:`A negative-feedback amplifier has open-loop gain A = ${A} and feedback factor F = ${F}. Then A drops by ${drop} % (for example because of temperature).`,
   fields:[num('depth','Feedback depth 1 + AF','',1+A*F),num('Af','Closed-loop gain Af','',Af),num('Af2','Af after the drop','',Af2),num('change','Change in Af','%',change,{abs:.02})],
   method:['Af = A/(1 + AF).','Repeat with the new A.','Relative change = (new − old)/old × 100 %. It is about the change in A divided by (1 + AF).'],
   solution:[`1 + AF = 1 + ${A} × ${F} = ${v(1+A*F)}; Af = ${A}/${v(1+A*F)} = ${v(Af)}.`,`New A = ${v(A2)}; Af = ${v(A2)}/(1 + ${v(A2*F)}) = ${v(Af2)}.`,`Change = ${v(change,3)} %, compared with −${drop} % for A itself.`]};}};
 T['feedback-type']={chapter:'negative-feedback',title:'Feedback type, polarity and gain (op-amps)',minutes:3,make(r){
  const kind=pick(r,['noninv','inv','current','pos-noninv','pos-inv']),R1=pick(r,[1,2,5,10]),RF=R1*pick(r,[2,4,5,9,10]),R=pick(r,[.5,1,2]),ui=pick(r,[.5,1,2]);
  const types=[['vs','Voltage-series'],['vsh','Voltage-shunt'],['cs','Current-series'],['csh','Current-shunt']],pol=[['neg','Negative'],['pos','Positive']];
  const base={pos:{prompt:'',diagram:null}};
  if(kind==='noninv')return {given:{kind,R1,RF},diagram:{name:'op-noninverting',labels:{R1:R1+' kΩ',RF:RF+' kΩ',RP:'RP'}},prompt:`R1 = ${R1} kΩ, RF = ${RF} kΩ, ideal op-amp. Identify the feedback and find the voltage gain.`,fields:[choice('pol','Polarity',pol,'neg'),choice('type','Type',types,'vs'),num('gain','Voltage gain uo/ui','',1+RF/R1)],method:['Short the output: does the feedback vanish? Then it is voltage feedback.','Feedback to a different input terminal than the signal: series.','Instantaneous polarity: + input ⊕ → output ⊕ → back to − input ⊕, which reduces u₊ − u₋: negative.'],solution:['Shorting uo removes the divider’s signal: voltage feedback. Signal at +, feedback at −: series.',`Polarity: output ⊕ returns ⊕ to the − input and reduces the input difference: negative.`,`Gain = 1 + RF/R1 = 1 + ${RF}/${R1} = ${v(1+RF/R1)}.`]};
  if(kind==='inv')return {given:{kind,R1,RF},diagram:{name:'op-inverting',labels:{R1:R1+' kΩ',RF:RF+' kΩ',RP:'RP'}},prompt:`R1 = ${R1} kΩ, RF = ${RF} kΩ, ideal op-amp. Identify the feedback and find the voltage gain.`,fields:[choice('pol','Polarity',pol,'neg'),choice('type','Type',types,'vsh'),num('gain','Voltage gain uo/ui','',-RF/R1)],method:['Short the output: the feedback through RF vanishes → voltage feedback.','The signal and the feedback meet at the same terminal (−): shunt.','Polarity: − input ⊕ → output ⊖ → back to the − node ⊖, opposite to the input: negative.'],solution:['Voltage feedback (shorting uo removes it), shunt (both at the − input).','Output ⊖ returns to the node where the input is ⊕: negative.',`Gain = −RF/R1 = −${RF}/${R1} = ${v(-RF/R1)}.`]};
  if(kind==='current'){const io=ui/R;return {given:{kind,R,ui},diagram:{name:'op-current-series',labels:{R:R+' kΩ',RL:'RL'}},prompt:`ui = ${ui} V, R = ${R} kΩ, ideal op-amp. The load RL sits in the feedback path and carries io. Identify the feedback and find io.`,fields:[choice('pol','Polarity',pol,'neg'),choice('type','Type',types,'cs'),num('io','Load current io','mA',io)],method:['Short the load (uo across RL = 0): the voltage on R is still io·R, so the feedback stays → current feedback.','Signal at +, feedback at −: series.','Virtual short: u₋ = ui, so io = ui/R whatever RL is.'],solution:['Current feedback (it survives shorting RL), series (different terminals), negative (a rise in io raises u₋).',`io = ui/R = ${ui}/${R} = ${v(io)} mA, independent of RL.`]};}
  if(kind==='pos-noninv')return {given:{kind,R1,RF},diagram:{name:'schmitt-noninv',labels:{R1:R1+' kΩ',R2:RF+' kΩ',UR:'0'}},prompt:`R1 = ${R1} kΩ, R2 = ${RF} kΩ, the − input is grounded. Is the feedback negative or positive, and is the op-amp linear?`,fields:[choice('pol','Polarity',pol,'pos'),choice('mode','Op-amp operation',[['lin','Linear (virtual short holds)'],['sat','Saturated at ±UOM (comparator)']],'sat')],method:['Follow ⊕ at the + input: output ⊕, fed back through R2 to the + input: ⊕ again.','Same polarity returned to the same node: it adds to the input → positive feedback.','Positive feedback drives the output to a rail: a hysteresis comparator.'],solution:['The output returns to the + input, so the loop has no inversion: positive feedback.','The op-amp saturates; this is a non-inverting hysteresis comparator.']};
  return {given:{kind,R1,RF},diagram:{name:'schmitt-inv',labels:{R1:R1+' kΩ',R2:RF+' kΩ',UR:'0'}},prompt:`R1 = ${R1} kΩ, R2 = ${RF} kΩ, R1 goes to ground. The signal enters at the − input. Is the feedback negative or positive, and is the op-amp linear?`,fields:[choice('pol','Polarity',pol,'pos'),choice('mode','Op-amp operation',[['lin','Linear (virtual short holds)'],['sat','Saturated at ±UOM (comparator)']],'sat')],method:['R2 returns the output to the + input. The + input keeps the sign: ⊕ out gives ⊕ at u₊.','A larger u₊ − u₋ pushes the output further the same way: positive feedback.'],solution:['Feedback goes to the + input: positive feedback.','The op-amp saturates; this is an inverting hysteresis comparator.']};}};
 T['op-amp-basic']={chapter:'op-amp-linear',title:'Inverting or non-inverting amplifier',minutes:2,make(r){
  const inv=r()<.55,R1=pick(r,[1,2,5,10,20]),RF=R1*pick(r,[2,3,4,5,10]),ui=pick(r,[-2,-1.5,-1,-.5,-.2,.2,.3,.5,1,1.5,2,3]),UOM=pick(r,[10,12]);
  const lin=inv?-RF/R1*ui:(1+RF/R1)*ui,uo=clamp(lin,-UOM,UOM),RP=par(R1,RF);
  return {given:{inv,R1,RF,ui,UOM},diagram:{name:inv?'op-inverting':'op-noninverting',labels:{R1:R1+' kΩ',RF:RF+' kΩ',RP:'RP'}},
   prompt:`${inv?'Inverting':'Non-inverting'} amplifier: R1 = ${R1} kΩ, RF = ${RF} kΩ, ui = ${v(ui)} V. The output saturates at ±${UOM} V.`,
   fields:[num('uo','Output uo','V',uo),num('RP','Balance resistor RP','kΩ',RP)],
   method:[inv?'uo = −(RF/R1)·ui.':'uo = (1 + RF/R1)·ui.','If |uo| would exceed UOM, the output sits at ±UOM.','RP = R1 ∥ RF.'],
   solution:[`Linear result: ${inv?`−${RF}/${R1}`:`(1 + ${RF}/${R1})`} × ${v(ui)} = ${v(lin)} V.`,Math.abs(lin)>UOM?`That is beyond ±${UOM} V, so uo = ${v(uo)} V (saturated).`:`Within ±${UOM} V, so uo = ${v(uo)} V.`,`RP = ${R1} ∥ ${RF} = ${v(RP)} kΩ.`]};}};
 T.summer={chapter:'op-amp-linear',title:'Summing or difference amplifier',minutes:4,make(r){
  for(;;){if(r()<.5){const n=pick(r,[2,3]),RF=pick(r,[10,20,30,60,100]),Rs=Array.from({length:n},()=>pick(r,[10,20,30,60])),us=Array.from({length:n},()=>pick(r,[-2,-1.5,-1,-.5,.5,1,1.5,2]));
    const uo=-RF*us.reduce((s,u,i)=>s+u/Rs[i],0);if(Math.abs(uo)>11)continue;const RP=par(...Rs,RF);
    return {given:{kind:'sum',RF,Rs,us},diagram:{name:'op-summer',labels:{n,RF:RF+' kΩ',RP:'RP',...Object.fromEntries(Rs.map((x,i)=>['R'+(i+1),x+' kΩ']))}},prompt:`Inverting summer with RF = ${RF} kΩ. Inputs: ${us.map((u,i)=>`u${i+1} = ${v(u)} V through R${i+1} = ${Rs[i]} kΩ`).join('; ')}. The output saturates at ±12 V.`,
     fields:[num('uo','Output uo','V',uo,{abs:.01}),num('RP','Balance resistor RP','kΩ',RP)],method:['The − input is a virtual ground: each input pushes ui/Ri into the node.','All of that current flows through RF: uo = −RF·Σ(ui/Ri).','RP = all input resistors ∥ RF.'],
     solution:[`Σ ui/Ri = ${us.map((u,i)=>`${v(u)}/${Rs[i]}`).join(' + ')} = ${v(us.reduce((s,u,i)=>s+u/Rs[i],0))} mA.`,`uo = −${RF} × that = ${v(uo)} V.`,`RP = ${[...Rs,RF].join(' ∥ ')} = ${v(RP)} kΩ.`]};}
   const R1=pick(r,[10,20]),RF=pick(r,[10,20,30,50]),R2=pick(r,[10,20]),R3=pick(r,[10,20,30,50]),u1=pick(r,[-1,-.5,.5,1,1.5,2]),u2=pick(r,[-1,.5,1,1.5,2,3]);
   const up=u2*R3/(R2+R3),uo=up*(1+RF/R1)-RF/R1*u1;if(Math.abs(uo)>11||Math.abs(uo)<.05)continue;
   return {given:{kind:'diff',R1,RF,R2,R3,u1,u2},diagram:{name:'op-difference',labels:{R1:R1+' kΩ',RF:RF+' kΩ',R2:R2+' kΩ',R3:R3+' kΩ'}},prompt:`Difference amplifier: u1 = ${v(u1)} V through R1 = ${R1} kΩ to the − input, RF = ${RF} kΩ; u2 = ${v(u2)} V through R2 = ${R2} kΩ to the + input, R3 = ${R3} kΩ from + to ground. Ideal op-amp.`,
    fields:[num('up','u₊','V',up,{abs:.005}),num('uo','Output uo','V',uo,{abs:.01})],method:['u₊ = u2·R3/(R2 + R3): no current flows into the input.','u₋ = u₊ (virtual short).','KCL at the − node: (u1 − u₋)/R1 = (u₋ − uo)/RF, or use uo = (1 + RF/R1)u₊ − (RF/R1)u1.'],
    solution:[`u₊ = ${v(u2)} × ${R3}/(${R2} + ${R3}) = ${v(up)} V = u₋.`,`uo = (1 + ${RF}/${R1}) × ${v(up)} − ${RF}/${R1} × ${v(u1)} = ${v(uo)} V.`]};}}};
 T['op-amp-cascade']={chapter:'op-amp-linear',title:'Two op-amp stages in a row',minutes:4,make(r){
  for(;;){const s1=pick(r,['follower','noninv','inv']),a=pick(r,[2,3,4]),u1=pick(r,[-1,-.5,.2,.5,1,1.5]),RF=pick(r,[10,20,30]),Ra=pick(r,[10,20]),Rb=pick(r,[10,20,30]),u2=pick(r,[-2,-1,-.5,.5,1,2]);
   const g1=s1==='follower'?1:s1==='noninv'?1+a:-a,uo1=g1*u1,uo=-RF*(uo1/Ra+u2/Rb);if(Math.abs(uo1)>11||Math.abs(uo)>11||Math.abs(uo)<.05)continue;
   const stage1=s1==='follower'?'a voltage follower':s1==='noninv'?`a non-inverting amplifier with R1 = 10 kΩ and RF = ${10*a} kΩ`:`an inverting amplifier with R1 = 10 kΩ and RF = ${10*a} kΩ`;
   return {given:{s1,a,u1,RF,Ra,Rb,u2},diagram:{name:'op-summer',labels:{n:2,R1:Ra+' kΩ',R2:Rb+' kΩ',RF:RF+' kΩ',RP:'RP'}},prompt:`Stage 1 is ${stage1}, with input ${v(u1)} V. Its output uo1 feeds stage 2 (drawn) as input u1 through ${Ra} kΩ. Stage 2’s other input is u2 = ${v(u2)} V through ${Rb} kΩ, and RF = ${RF} kΩ. Ideal op-amps, ±12 V rails.`,
    fields:[num('uo1','Stage 1 output uo1','V',uo1,{abs:.01}),num('uo','Final output uo','V',uo,{abs:.01})],method:['Solve stage 1 alone: ideal op-amps have zero output resistance, so stage 2 does not load it.','Stage 2 is an inverting summer: uo = −RF(uo1/Ra + u2/Rb).','Check both outputs against the rails.'],
    solution:[`Stage 1 gain = ${v(g1)}, so uo1 = ${v(g1)} × ${v(u1)} = ${v(uo1)} V.`,`uo = −${RF} × (${v(uo1)}/${Ra} + ${v(u2)}/${Rb}) = ${v(uo)} V.`]};}}};
 T.integrator={chapter:'op-amp-linear',title:'Integrator with a step input',minutes:5,make(r){
  for(;;){const R=pick(r,[10,20,50,100]),C=pick(r,[.1,.2,.5,1]),UOM=pick(r,[10,12]),U1=pick(r,[-5,-3,-2,-1,1,2,3,5]),RC=R*C,m=pick(r,[.5,1,1.5,2,3]);if(Math.abs(U1)*m>UOM-1)continue;
   const t1=RC*m,U2=-Math.sign(U1)*pick(r,[1,2,3]),t2=RC*pick(r,[1,2,3,4,6]),slope=-U1/RC,uo1=slope*t1,lin2=uo1-U2*t2/RC,uo2=clamp(lin2,-UOM,UOM),TM=UOM*RC/Math.abs(U1);
   return {given:{R,C,UOM,U1,t1,U2,t2},diagram:{name:'op-inverting',labels:{C:true,R1:R+' kΩ',RF:C+' µF',RP:'RP'}},prompt:`Inverting integrator: R = ${R} kΩ, CF = ${C} µF, uo(0) = 0, rails ±${UOM} V. ui = ${v(U1)} V for 0 < t < ${v(t1)} ms, then ui = ${v(U2)} V for the next ${v(t2)} ms.`,
    fields:[num('slope','Output slope during the first part','V/ms',slope),num('uo1',`uo at t = ${v(t1)} ms`,'V',uo1,{abs:.01}),num('uo2',`uo at t = ${v(t1+t2)} ms`,'V',uo2,{abs:.01}),num('TM','Time to reach the rail if ui stayed at its first value','ms',TM)],
    method:['RC in ms = R(kΩ) × C(µF).','Slope = −ui/RC (V/ms).','Each part starts where the last one ended. Stop at ±UOM.','TM = UOM·RC/|ui|.'],
    solution:[`RC = ${R} × ${C} = ${v(RC)} ms; slope = −(${v(U1)})/${v(RC)} = ${v(slope)} V/ms.`,`uo(${v(t1)} ms) = ${v(slope)} × ${v(t1)} = ${v(uo1)} V.`,`Second part: slope ${v(-U2/RC)} V/ms for ${v(t2)} ms → ${v(uo1)} + ${v(-U2*t2/RC)} = ${v(lin2)} V${Math.abs(lin2)>UOM?`, so it stops at the rail: ${v(uo2)} V`:''}.`,`TM = ${UOM} × ${v(RC)}/${v(Math.abs(U1))} = ${v(TM)} ms.`]};}}};
 T.schmitt={chapter:'op-amp-nonlinear',title:'Hysteresis comparator thresholds',minutes:3,make(r){
  const inv=r()<.55,R1=pick(r,[5,10,20]),R2=pick(r,[20,30,40,50,100].filter(x=>x>R1)),UOM=pick(r,[6,10,12]),UR=pick(r,[0,0,1,2,-1,3]);
  let UTH,UTL;if(inv){const k=R1/(R1+R2);UTH=k*UOM+(1-k)*UR;UTL=-k*UOM+(1-k)*UR;}else{UTH=(1+R1/R2)*UR+R1/R2*UOM;UTL=(1+R1/R2)*UR-R1/R2*UOM;}
  const between=r()<.5,x=between?Number(((UTH+UTL)/2+(UTH-UTL)*.25).toFixed(2)):Number((UTH+1).toFixed(2));
  const start=inv?'+UOM':'−UOM',flips=!between,answer=flips?'switch':'stay';
  return {given:{inv,R1,R2,UOM,UR,x},diagram:{name:inv?'schmitt-inv':'schmitt-noninv',labels:{R1:R1+' kΩ',R2:R2+' kΩ',UR:UR?'UR = '+UR+' V':'0'}},
   prompt:`${inv?'Inverting (signal at −)':'Non-inverting (signal at + through R1)'} hysteresis comparator: R1 = ${R1} kΩ, R2 = ${R2} kΩ, UOM = ${UOM} V, reference UR = ${UR} V. Then: the output is ${start} and ui rises slowly to ${v(x)} V.`,
   fields:[num('UTH','Upper threshold UTH','V',UTH,{abs:.01}),num('UTL','Lower threshold UTL','V',UTL,{abs:.01}),choice('move','What does the output do?',[['stay',`Stays at ${start}`],['switch','Switches']],answer)],
   method:inv?['u₊ = R1/(R1 + R2)·uo + R2/(R1 + R2)·UR.','UTH uses uo = +UOM, UTL uses uo = −UOM.','With the output high, only ui > UTH switches it.']:['u₊ = R2/(R1 + R2)·ui + R1/(R1 + R2)·uo; switching when u₊ = UR.','UTH = (1 + R1/R2)UR + (R1/R2)UOM; UTL = (1 + R1/R2)UR − (R1/R2)UOM.','With the output low, only ui > UTH switches it high.'],
   solution:[inv?`k = ${R1}/(${R1} + ${R2}) = ${v(R1/(R1+R2))}. UTH = ${v(R1/(R1+R2))} × ${UOM} + ${v(R2/(R1+R2))} × ${UR} = ${v(UTH)} V; UTL = ${v(UTL)} V.`:`R1/R2 = ${v(R1/R2)}. UTH = ${v(1+R1/R2)} × ${UR} + ${v(R1/R2)} × ${UOM} = ${v(UTH)} V; UTL = ${v(UTL)} V.`,flips?`${v(x)} V is above UTH, so the output switches.`:`${v(x)} V is still below UTH, so the output stays at ${start}.`]};}};
 T['square-wave']={chapter:'op-amp-nonlinear',title:'Square-wave generator period',minutes:3,make(r){
  const R=pick(r,[1,2,5,10,20,50]),C=pick(r,[.01,.022,.047,.1,.22,1]),R1=pick(r,[5,10,20]),R2=pick(r,[10,20,30,40]),UOM=pick(r,[6,10,12]);
  const F=R1/(R1+R2),T=2*R*C*Math.log(1+2*R1/R2),f=1000/T;
  return {given:{R,C,R1,R2,UOM},diagram:{name:'square-wave',labels:{R:R+' kΩ',C:C+' µF',R1:R1+' kΩ',R2:R2+' kΩ'}},prompt:`Square-wave generator: R = ${R} kΩ, C = ${C} µF, R1 = ${R1} kΩ (+ input to ground), R2 = ${R2} kΩ (output to + input), UOM = ${UOM} V.`,
   fields:[num('UTH','Upper threshold of uC','V',F*UOM),num('T','Period T','ms',T),num('f','Frequency f','Hz',f)],method:['Thresholds ±R1/(R1 + R2)·UOM.','T = 2RC·ln(1 + 2R1/R2); RC in ms when R is in kΩ and C in µF.','f = 1/T.'],
   solution:[`R1/(R1 + R2) = ${v(F)}, so uC swings between ±${v(F*UOM)} V.`,`RC = ${v(R*C)} ms; T = 2 × ${v(R*C)} × ln(1 + 2 × ${R1}/${R2}) = ${v(T)} ms.`,`f = 1000/${v(T)} = ${v(f)} Hz.`]};}};
 function make(id,seed){const t=T[id],q=t.make(rng(seed));return {id,seed,chapter:t.chapter,title:t.title,minutes:t.minutes,...q};}
 return {templates:T,chapters,make,rng,format:v};
})();
if(typeof module!=='undefined')module.exports=DrillBank;
