/* مباراة كرة طائرة قابلة للعب — PE101
   اللاعبات يؤدين المهارة نفسها بحركة جسم واضحة: إرسال، استقبال، إعداد، هجوم، صد.
   ملعب سماوي فاتح، بنات مرسومات ببنطرون طويل، نصوص مذكرة. */
window.PESim=(function(){
const PHASES=[
{id:"serve",label:"الإرسال",hint:"شاهد حركة الإرسال: رمي الكرة ثم ضربها من الأعلى. اضغط مطولاً لشحن القوة واترك عندما يكون مؤشر التوقيت في المنطقة الذهبية والقوة قوية دون إفراط."},
{id:"receive",label:"الاستقبال",hint:"شاهد وقفة الاستقبال: ركبتان مثنيتان وذراعان ممدودتان معاً كمنصة. اضغط مطولاً بقوة متوسطة واترك في اللحظة المناسبة؛ القوة الزائدة تطيّر الكرة."},
{id:"set",label:"الإعداد",hint:"شاهد حركة الإعداد: اليدان فوق الجبهة ثم الدفع لأعلى. اضغط مطولاً بقوة متوسطة واترك في المنطقة الذهبية."},
{id:"attack",label:"الهجوم",hint:"شاهد حركة الهجوم: قفز وسحب الذراع ثم الضرب من أعلى نقطة. اضغط مطولاً لشحن قوة الهجوم واترك في أعلى نقطة؛ الإفراط يخرج الكرة."},
{id:"block",label:"الصد",hint:"شاهد حركة الصد: قفز عند الشبكة وذراعان ممدودتان لأعلى. اضغط مطولاً واترك بتوقيت دقيق وقوة مضبوطة؛ الصد قد ينجح أو يفشل."}];
/* موضع اللاعبة المنفذة لكل مهارة على الملعب */
const ACTOR={serve:[.5,.86],receive:[.5,.74],set:[.52,.66],attack:[.68,.60],block:[.5,.585]};
const OPP={serve:[.5,.30],receive:[.5,.34],set:[.5,.40],attack:[.68,.44],block:[.5,.44]};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function lerp(a,b,t){return a+(b-a)*t;}
function seg(p,a,b){return clamp((p-a)/(b-a),0,1);}
function ease(t){return t*t*(3-2*t);}
/* مفاصل الجسم لكل مهارة عند تقدم الحركة p من 0 إلى 1.
   الإحداثيات نسبية: الأصل عند القدمين، والأعلى سالب. */
function joints(pose,p){
 const J={jump:0,crouch:0,lean:0,hipY:-40,shY:-68,headY:-84,
  footL:[-15,0],footR:[16,0],kneeL:[-13,-20],kneeR:[14,-20],
  elbL:[-18,-52],handL:[-24,-38],elbR:[18,-52],handR:[24,-38]};
 if(pose==="ready"){J.crouch=6;J.hipY=-36;J.shY=-62;J.headY=-78;
  J.kneeL=[-17,-18];J.kneeR=[18,-18];J.elbL=[-16,-46];J.handL=[-12,-34];J.elbR=[16,-46];J.handR=[12,-34];}
 else if(pose==="serve"){
  const toss=ease(seg(p,0,.45)),strike=ease(seg(p,.45,.72)),follow=ease(seg(p,.72,1));
  J.jump=-16*strike+10*follow;J.crouch=8*(1-toss);
  J.hipY=-40+J.crouch*.6;J.shY=-68+J.crouch*.6;J.headY=-84+J.crouch*.6;
  J.lean=-6*toss+8*strike;
  /* اليد اليسرى ترمي الكرة لأعلى ثم تنخفض */
  J.elbL=[lerp(-16,-13,toss),lerp(-50,-78,toss)+26*follow];
  J.handL=[lerp(-20,-9,toss),lerp(-36,-96,toss)+44*follow];
  /* الذراع الضاربة: تنسحب للخلف مقوسة ثم تضرب من أعلى نقطة ثم تتابع لأسفل */
  const cock=ease(seg(p,.1,.5));
  J.elbR=[lerp(18,26,cock)-14*strike,lerp(-50,-84,cock)-8*strike+34*follow];
  J.handR=[lerp(24,20,cock)-16*strike,lerp(-38,-78,cock)-34*strike+62*follow];
  J.footR=[16+8*follow,-4*follow];J.kneeR=[14+5*follow,-20];
 }
 else if(pose==="receive"){
  const dip=Math.sin(p*Math.PI);
  J.crouch=14+5*dip;J.hipY=-34-2*dip;J.shY=-56-2*dip;J.headY=-72-2*dip;J.lean=7;
  J.footL=[-20,0];J.footR=[21,0];J.kneeL=[-19,-16];J.kneeR=[20,-16];
  /* الذراعان ممدودتان معاً للأمام كمنصة واحدة منخفضة */
  J.elbL=[-9,-44-3*dip];J.handL=[-3,-30-7*dip];
  J.elbR=[10,-44-3*dip];J.handR=[4,-30-7*dip];
 }
 else if(pose==="set"){
  const push=ease(seg(p,.35,.75)),back=ease(seg(p,.75,1));
  J.crouch=9*(1-push)+5*back;J.hipY=-40+J.crouch*.6;J.shY=-68+J.crouch*.6;J.headY=-84+J.crouch*.6;
  J.jump=-7*push+5*back;
  /* اليدان فوق الجبهة والأصابع مفتوحة ثم الدفع لأعلى */
  J.elbL=[-17,-70-8*push];J.handL=[-8,-92-20*push+12*back];
  J.elbR=[17,-70-8*push];J.handR=[8,-92-20*push+12*back];
 }
 else if(pose==="attack"){
  const cock=ease(seg(p,0,.45)),swing=ease(seg(p,.45,.72)),follow=ease(seg(p,.72,1));
  J.jump=-34*ease(seg(p,.05,.6))+22*follow;
  J.lean=-7*cock+11*swing;J.hipY=-40;J.shY=-68;J.headY=-84;
  J.footL=[-13,-8];J.footR=[15,-13];J.kneeL=[-16,-24];J.kneeR=[17,-22];
  /* ذراع مسحوبة خلف الرأس ثم ضرب سريع من أعلى نقطة ومتابعة عبر الجسم */
  J.elbR=[lerp(18,25,cock)-10*swing,lerp(-52,-88,cock)-6*swing+36*follow];
  J.handR=[lerp(24,17,cock)-13*swing,lerp(-40,-80,cock)-36*swing+66*follow];
  J.elbL=[lerp(-16,-20,cock),lerp(-50,-72,cock)+30*swing];
  J.handL=[lerp(-22,-26,cock),lerp(-38,-88,cock)+52*swing];
 }
 else if(pose==="block"){
  const up=ease(seg(p,0,.55)),down=ease(seg(p,.7,1));
  J.jump=-30*up+24*down;J.hipY=-40;J.shY=-68;J.headY=-84;
  J.footL=[-12,-7*up];J.footR=[13,-7*up];J.kneeL=[-14,-23];J.kneeR=[15,-23];
  /* الذراعان ممدودتان باستقامة لأعلى فوق الشبكة والكفان مفتوحتان */
  J.elbL=[lerp(-18,-13,up),lerp(-52,-88,up)+22*down];
  J.handL=[lerp(-24,-11,up),lerp(-40,-116,up)+44*down];
  J.elbR=[lerp(18,13,up),lerp(-52,-88,up)+22*down];
  J.handR=[lerp(24,11,up),lerp(-40,-116,up)+44*down];
 }
 return J;
}
function mount(root,mode){
mode=mode||"full";
const S={mode,score:{salwa:0,haw:0},sets:{salwa:0,haw:0},set:1,phase:mode==="block"?4:0,locked:false,over:false,meter:0,dir:1,power:0,charging:false,chargeT0:0,rally:0,raf:null,ball:{x:.5,y:.8},anim:null,rot:0,t0:performance.now()};
root.innerHTML=`<div class="pe-match">
<div class="pe-match-top"><div class="pe-score" aria-live="polite">
<span class="pe-team salwa">سلوى <b id="pmSalwa">0</b></span>
<span class="pe-set">الشوط <b id="pmSet">1</b> · أشواط <b id="pmSets">0–0</b></span>
<span class="pe-team haw">حولي <b id="pmHaw">0</b></span></div>
<p class="pe-match-msg" id="pmMsg" aria-live="polite"></p></div>
<div class="pe-court-wrap"><canvas id="pmCv" width="960" height="560" role="img" aria-label="ملعب كرة طائرة سماوي فاتح، لاعبات ببنطرون طويل يؤدين مهارات الإرسال والاستقبال والإعداد والهجوم والصد بحركة الجسم"></canvas></div>
<div class="pe-meter" aria-hidden="true"><div class="pe-meter-track"><span class="pe-meter-zone"></span><span class="pe-meter-needle" id="pmNeedle"></span></div><small>مؤشر التوقيت: المنطقة الذهبية تنفيذ ممتاز</small><div class="pe-power-track" aria-hidden="true"><span class="pe-power-zone"></span><span class="pe-power-fill" id="pmPower"></span></div><small>القوة: اضغط مطولاً على زر المهارة ثم اترك — راقب المنطقة الخضراء</small></div>
<div class="pe-actions" id="pmActions">${PHASES.map((p,i)=>`<button type="button" class="pe-act" data-i="${i}">${p.label}</button>`).join("")}</div>
<div class="actions"><button type="button" class="btn ghost" id="pmRestart">مباراة جديدة</button><a class="btn ghost" href="#home">الرئيسية</a></div></div>`;
const cv=root.querySelector("#pmCv"),ctx=cv.getContext("2d"),msgEl=root.querySelector("#pmMsg"),needle=root.querySelector("#pmNeedle"),powerEl=root.querySelector("#pmPower"),btns=[...root.querySelectorAll(".pe-act")];
function say(t){msgEl.textContent=t;}
function scoreUI(){root.querySelector("#pmSalwa").textContent=S.score.salwa;root.querySelector("#pmHaw").textContent=S.score.haw;root.querySelector("#pmSet").textContent=S.set;root.querySelector("#pmSets").textContent=S.sets.salwa+"–"+S.sets.haw;}
function phaseUI(){btns.forEach((b,i)=>{const active=!S.over&&!S.locked&&mode!=="rotation"&&i===S.phase;b.classList.toggle("active",active);b.disabled=!active;});
if(mode==="rotation")say("مراكز الدوران: اضغط «دوران» ليدور فريق سلوى باتجاه عقارب الساعة، والمنتقل من المركز 2 إلى 1 هو الذي يرسل.");
else if(!S.over&&!S.locked)say(PHASES[S.phase].hint);}
if(mode==="rotation"){const b=document.createElement("button");b.type="button";b.className="btn";b.textContent="دوران باتجاه عقارب الساعة";
b.onclick=()=>{S.rot=(S.rot+1)%6;say("دار فريق سلوى. اللاعب المنتقل من المركز 2 إلى المركز 1 هو الذي يرسل الآن.");};
root.querySelector("#pmActions").appendChild(b);}
/* رسم لاعبة مرسومة ببنطرون طويل تؤدي وضعية المهارة بجسمها */
function girl(x,y,s,shirt,pants,pose,p,flip){
 const J=joints(pose,p);
 ctx.save();ctx.translate(x,y+J.jump*s);ctx.scale((flip?-1:1)*s,s);ctx.lineCap="round";ctx.lineJoin="round";
 /* ظل على الأرضية */
 ctx.fillStyle="rgba(18,86,168,.18)";ctx.beginPath();ctx.ellipse(0,-J.jump+2,26,6,0,0,7);ctx.fill();
 const hip=[J.lean*.4,J.hipY],sh=[J.lean,J.shY];
 /* الساقان بالبنطرون الطويل */
 ctx.strokeStyle=pants;ctx.lineWidth=10;
 ctx.beginPath();ctx.moveTo(hip[0]-4,hip[1]);ctx.lineTo(J.kneeL[0],J.kneeL[1]);ctx.lineTo(J.footL[0],J.footL[1]-2);ctx.stroke();
 ctx.beginPath();ctx.moveTo(hip[0]+4,hip[1]);ctx.lineTo(J.kneeR[0],J.kneeR[1]);ctx.lineTo(J.footR[0],J.footR[1]-2);ctx.stroke();
 /* الحذاء */
 ctx.strokeStyle="#ffffff";ctx.lineWidth=6;
 ctx.beginPath();ctx.moveTo(J.footL[0]-5,J.footL[1]-2);ctx.lineTo(J.footL[0]+7,J.footL[1]-2);
 ctx.moveTo(J.footR[0]-5,J.footR[1]-2);ctx.lineTo(J.footR[0]+7,J.footR[1]-2);ctx.stroke();
 /* الجذع بالقميص */
 ctx.strokeStyle=shirt;ctx.lineWidth=17;
 ctx.beginPath();ctx.moveTo(hip[0],hip[1]+4);ctx.lineTo(sh[0],sh[1]);ctx.stroke();
 /* الذراعان: كم قصير ثم ساعد وكف */
 function arm(elb,hand){
  ctx.strokeStyle=shirt;ctx.lineWidth=9;
  ctx.beginPath();ctx.moveTo(sh[0],sh[1]+3);ctx.lineTo(lerp(sh[0],elb[0],.55),lerp(sh[1]+3,elb[1],.55));ctx.stroke();
  ctx.strokeStyle="#e8a97e";ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(lerp(sh[0],elb[0],.5),lerp(sh[1]+3,elb[1],.5));ctx.lineTo(elb[0],elb[1]);ctx.lineTo(hand[0],hand[1]);ctx.stroke();
  ctx.fillStyle="#f2c49b";ctx.beginPath();ctx.arc(hand[0],hand[1],5,0,7);ctx.fill();
 }
 arm(J.elbL,J.handL);arm(J.elbR,J.handR);
 /* الرأس والشعر المربوط */
 ctx.fillStyle="#f2c49b";ctx.beginPath();ctx.arc(sh[0]+J.lean*.3,J.headY,11,0,7);ctx.fill();
 ctx.fillStyle="#5b3a1e";ctx.beginPath();ctx.arc(sh[0]+J.lean*.3-2,J.headY-3,10.5,Math.PI*.95,Math.PI*2.05);ctx.fill();
 ctx.beginPath();ctx.moveTo(sh[0]-10,J.headY-6);
 ctx.quadraticCurveTo(sh[0]-24,J.headY+12,sh[0]-17,J.headY+34);
 ctx.lineTo(sh[0]-8,J.headY+32);ctx.quadraticCurveTo(sh[0]-13,J.headY+10,sh[0]-4,J.headY-4);ctx.fill();
 ctx.restore();
 return J;
}
/* موضع يد اللاعبة المنفذة لوضع الكرة عندها قبل الضرب */
function handPos(pose,p,actor){
 const J=joints(pose,p),W=cv.width,H=cv.height;
 const hx=pose==="serve"||pose==="attack"?J.handR[0]:(J.handL[0]+J.handR[0])/2;
 const hy=pose==="serve"||pose==="attack"?J.handR[1]:(J.handL[1]+J.handR[1])/2;
 return [(actor[0]*W+hx*1.25)/W,(actor[1]*H+(hy+J.jump)*1.25)/H];
}
function draw(now){
 const W=cv.width,H=cv.height,pose=PHASES[S.phase].id;
 ctx.fillStyle="#cdeafb";ctx.fillRect(0,0,W,H);ctx.fillStyle="#b7e0f7";ctx.fillRect(0,H/2,W,H/2);
 ctx.strokeStyle="#fff";ctx.lineWidth=5;ctx.strokeRect(90,50,W-180,H-100);
 ctx.beginPath();ctx.moveTo(90,H/2);ctx.lineTo(W-90,H/2);ctx.stroke();ctx.lineWidth=3;
 [H/2-95,H/2+95].forEach(y=>{ctx.beginPath();ctx.moveTo(90,y);ctx.lineTo(W-90,y);ctx.stroke();});
 /* الشبكة */
 ctx.strokeStyle="#5b7d99";ctx.lineWidth=2;
 for(let x=90;x<=W-90;x+=22){ctx.beginPath();ctx.moveTo(x,H/2-16);ctx.lineTo(x,H/2+16);ctx.stroke();}
 ctx.strokeStyle="#fff";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(80,H/2-16);ctx.lineTo(W-80,H/2-16);ctx.stroke();
 /* تقدم حركة المهارة: عرض تجريبي متكرر قبل الضغط، وتنفيذ كامل عند الضغط */
 let p,ballPos=null;
 if(S.anim){p=clamp((now-S.anim.start)/S.anim.dur,0,1);}
 else{const cyc=((now-S.t0)%2200)/2200;p=cyc<.72?ease(cyc/.72):1-ease((cyc-.72)/.28)*.85;}
 const actor=ACTOR[pose],opp=OPP[pose];
 /* فريق حولي: المنفذة المقابلة تؤدي حركتها أيضاً، والباقيات مستعدات */
 const oppPose=pose==="block"?"attack":pose==="attack"?"block":pose==="serve"?"receive":"ready";
 [[.24,.24],[.76,.24],[.3,.40],[.7,.40]].forEach((q,i)=>girl(q[0]*W,q[1]*H,.92,"#f2a65a","#7a5a3a","ready",p,i%2===0));
 girl(opp[0]*W,opp[1]*H,.98,"#f2a65a","#7a5a3a",oppPose,p,true);
 /* فريق سلوى: المنفذة تؤدي المهارة بجسمها في موضعها، والباقيات مستعدات */
 [[.24,.80],[.76,.80],[.3,.64],[.7,.64]].forEach((q,i)=>{
  if(Math.abs(q[0]-actor[0])<.12&&Math.abs(q[1]-actor[1])<.12)return;
  girl(q[0]*W,q[1]*H,1.05,"#ffffff","#5aa7e8","ready",p,i%2===1);});
 /* حلقة إبراز تحت المنفذة */
 ctx.strokeStyle="#f5b301";ctx.lineWidth=4;ctx.beginPath();
 ctx.ellipse(actor[0]*W,actor[1]*H+4,44,11,0,0,7);ctx.stroke();
 girl(actor[0]*W,actor[1]*H,1.25,"#ffffff","#2f7fd0",pose,p,false);
 /* الكرة: عند يد المنفذة أثناء أداء الحركة، وتتحرك بعد لحظة الضرب */
 if(S.anim){
  const a=S.anim,contact=.58;
  if(p<contact)ballPos=handPos(pose,p,actor);
  else{const t=ease(seg(p,contact,1));
   ballPos=[lerp(a.from[0],a.to[0],t),lerp(a.from[1],a.to[1],t)-Math.sin(t*Math.PI)*.09];}
 }else if(pose==="receive"||pose==="block"){
  /* كرة قادمة من الخصم نحو المنفذة أثناء عرض الحركة */
  const t=ease(seg(p,0,.8));
  ballPos=[lerp(opp[0],actor[0],t),lerp(opp[1]-.12,actor[1]-.16,t)-Math.sin(t*Math.PI)*.07];
 }else ballPos=handPos(pose,p,actor);
 S.ball={x:ballPos[0],y:ballPos[1]};
 const bx=ballPos[0]*W,by=ballPos[1]*H;
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(bx,by,17,0,7);ctx.fill();
 ctx.strokeStyle="#2f6dff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx,by,17,0,7);ctx.stroke();
 ctx.beginPath();ctx.arc(bx-6,by-4,11,.4,2.4);ctx.stroke();
 ctx.fillStyle="#16315c";ctx.font="bold 22px Tajawal, Cairo, sans-serif";ctx.textAlign="center";
 ctx.fillText("فريق حولي",W/2,34);ctx.fillText("فريق سلوى",W/2,H-14);
 /* اسم المهارة فوق المنفذة أثناء أدائها */
 ctx.font="900 26px Tajawal, Cairo, sans-serif";
 const label=PHASES[S.phase].label,tw=ctx.measureText(label).width+34;
 ctx.fillStyle="rgba(18,86,168,.92)";
 const lx=clamp(actor[0]*W-tw/2,8,W-tw-8),ly=Math.max(44,actor[1]*H-196);
 ctx.beginPath();ctx.roundRect(lx,ly,tw,40,20);ctx.fill();
 ctx.fillStyle="#fff";ctx.fillText(label,lx+tw/2,ly+29);
}
function playAction(to,done){
 const pose=PHASES[S.phase].id;
 S.anim={start:performance.now(),dur:1150,from:handPos(pose,.58,ACTOR[pose]),to,done};
}
function loop(now){
 if(S.anim&&now-S.anim.start>=S.anim.dur){const d=S.anim.done;S.anim=null;if(d)d();}
 if(!S.locked&&mode!=="rotation"&&!S.over){S.meter+=S.dir*(1.6+S.set*.25)*(S.charging?.32:1);
  if(S.meter>=100){S.meter=100;S.dir=-1;}if(S.meter<=0){S.meter=0;S.dir=1;}
  needle.style.insetInlineStart=S.meter+"%";if(S.charging){const c=((now-S.chargeT0)/9)%200;S.power=c>100?200-c:c;powerEl.style.width=S.power+"%";}}
 draw(now);S.raf=requestAnimationFrame(loop);
}
const IDEAL={serve:[68,92],receive:[42,68],set:[45,70],attack:[70,94],block:[55,82]};
function assess(phase){const lo=IDEAL[phase][0],hi=IDEAL[phase][1];
 const pd=S.power<lo?lo-S.power:S.power>hi?S.power-hi:0;
 const score=Math.max(0,100-Math.abs(S.meter-50)*1.5-pd*1.15);
 return{score,q:score>=74?"ممتاز":score>=48?"جيد":"ضعيف",over:S.power>hi+16,under:S.power<lo-16,power:Math.round(S.power)};}
function point(team,why){S.score[team]++;S.rally=0;S.power=0;powerEl.style.width="0%";scoreUI();
 const target=S.set===5?15:25,lead=Math.abs(S.score.salwa-S.score.haw);
 if((S.score.salwa>=target||S.score.haw>=target)&&lead>=2){
  const winner=S.score.salwa>S.score.haw?"salwa":"haw";S.sets[winner]++;scoreUI();
  if(S.sets[winner]>=3){S.over=true;S.locked=false;phaseUI();say((winner==="salwa"?"فاز فريق سلوى بالمباراة! ":"فاز فريق حولي بالمباراة. ")+why+" اضغط «مباراة جديدة» للعب مرة أخرى.");return;}
  S.set++;S.score={salwa:0,haw:0};scoreUI();
  S.phase=mode==="block"?4:(team==="salwa"?0:1);S.locked=false;S.t0=performance.now();phaseUI();
  say("انتهى الشوط "+(S.set-1)+" لفريق "+(winner==="salwa"?"سلوى":"حولي")+". "+why+" الشوط "+S.set+" يبدأ الآن"+(S.set===5?" (حاسم، حتى 15 نقطة)":"")+".");return;
 }
 S.phase=mode==="block"?4:(team==="salwa"?0:1);S.locked=false;S.t0=performance.now();phaseUI();
 say((team==="salwa"?"نقطة لسلوى! ":"نقطة لحولي. ")+why+(team==="salwa"?" أرسل من جديد.":" حولي يرسل الآن — استعد للاستقبال بالساعدين."));}
function act(i){if(S.locked||S.over||i!==S.phase)return;S.locked=true;phaseUI();
 const phase=PHASES[i].id,a=assess(phase),q=a.q;S.rally++;
 const targets={serve:[.5,.28],receive:[.52,.62],set:[.68,.56],attack:[.74,.26],block:[.5,.34]};
 const fail={serve:a.over?[.5,.10]:[.5,.52],receive:a.over?[.15,.30]:[.2,.92],set:a.over?[.85,.35]:[.3,.92],attack:a.over?[.85,.08]:[.7,.52],block:[.5,.90]};
 const failWhy={serve:a.over?"قوة زائدة: خرج الإرسال خارج الملعب.":"قوة أو توقيت غير كافٍ: اصطدم الإرسال بالشبكة.",
  receive:a.over?"قوة زائدة في الاستقبال: طارت الكرة بعيداً عن المعدّ.":"استقبال ضعيف: سقطت الكرة قبل الوصول للمعدّ.",
  set:a.over?"إعداد بقوة زائدة: تجاوزت الكرة المهاجم.":"إعداد منخفض: لم تصل الكرة للمهاجم.",
  attack:a.over?"هجوم بقوة مفرطة: خرجت الكرة خارج الملعب.":"هجوم ضعيف التوقيت: اصطدم بالشبكة أو بالصد.",
  block:"توقيت أو قوة الصد غير مضبوطة: مرت الكرة بجانب اليدين."};
 function next(ph,msg){S.phase=ph;S.locked=false;S.t0=performance.now();S.power=0;powerEl.style.width="0%";phaseUI();say(msg);}
 if(mode==="serve"||mode==="block"){const good=q!=="ضعيف";
  playAction(good?targets[phase]:fail[phase],()=>{
   S.locked=false;S.t0=performance.now();S.power=0;powerEl.style.width="0%";phaseUI();
   say(good?("تنفيذ "+q+" بقوة "+a.power+"٪! "+(phase==="block"?"صددت الهجمة عند الشبكة بذراعيك الممدودتين.":"ضربت الكرة من أعلى نقطة وتجاوزت الشبكة."))
    :(failWhy[phase]+" ركّز على المنطقة الذهبية وقوة مضبوطة وحاول مرة أخرى."));});return;}
 if(q==="ضعيف"){playAction(fail[phase],()=>point("haw",failWhy[phase]));return;}
 playAction(targets[phase],()=>{
  const r=Math.random();
  if(phase==="serve"){
   if(q==="ممتاز"&&r<.3)point("salwa","إرسال ساحق بقوة "+a.power+"٪ لم يستطع حولي استقباله!");
   else next(4,"استقبل حولي الإرسال وأعدّ وهاجم — استعد للصد: اقفز ومدّ ذراعيك لأعلى فوق الشبكة.");
  }else if(phase==="receive"){
   next(2,"استقبال "+q+" بالساعدين نحو المعدّ. أكمل الإعداد: اليدان فوق الجبهة.");
  }else if(phase==="set"){
   next(3,"إعداد "+q+" عالٍ أمام الشبكة. اهجم من أعلى نقطة!");
  }else if(phase==="attack"){
   const kill=q==="ممتاز"?.78:.55;
   if(r<kill)point("salwa","هجوم "+q+" بقوة "+a.power+"٪ من أعلى نقطة حسم التداول!");
   else if(r<kill+.12)next(1,"صدّ حولي الهجوم وردّ الكرة لملعبك — ادفعها بالساعدين من أسفل!");
   else next(4,"دافع حولي عن الهجوم وردّ بهجمة مضادة — استعد للصد!");
  }else if(phase==="block"){
   const stuff=q==="ممتاز"?.72:.42;
   if(r<stuff)point("salwa","حائط صد بتوقيت "+q+" أوقف الهجمة عند الشبكة!");
   else if(r<stuff+.18)point("haw","لمست الكرة يدي الصد وخرجت خارج الملعب — نقطة لحولي، والتداول التالي يبدأ من جديد.");
   else next(1,"غطّى حولي خلف الصد وأعاد الكرة — استقبلها بالساعدين وأكمل التداول!");
  }
 });}
btns.forEach(b=>{
 b.addEventListener("pointerdown",e=>{if(b.disabled)return;e.preventDefault();S.charging=true;S.chargeT0=performance.now();S.power=0;powerEl.style.width="0%";try{b.setPointerCapture(e.pointerId);}catch(_){}});
 b.addEventListener("pointerup",()=>{if(!S.charging)return;S.charging=false;act(+b.dataset.i);});
 b.addEventListener("pointercancel",()=>{S.charging=false;S.power=0;powerEl.style.width="0%";});
 b.addEventListener("keydown",e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat&&!b.disabled){e.preventDefault();S.charging=true;S.chargeT0=performance.now();S.power=0;}});
 b.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();if(S.charging){S.charging=false;act(+b.dataset.i);}}});
});
root.querySelector("#pmRestart").onclick=()=>{if(S.raf)cancelAnimationFrame(S.raf);mount(root,mode);};
scoreUI();phaseUI();S.raf=requestAnimationFrame(loop);}
return{mount};})();
