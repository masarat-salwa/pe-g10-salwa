/* مباراة كرة طائرة قابلة للعب — PE101، ملعب سماوي فاتح، لاعبات مرسومات ببنطرون طويل */
window.PESim=(function(){
const PHASES=[
{id:"serve",label:"الإرسال",hint:"اضغط «الإرسال» عندما يكون المؤشر في المنطقة الذهبية."},
{id:"receive",label:"الاستقبال",hint:"الكرة قادمة! اضغط «الاستقبال» في اللحظة المناسبة."},
{id:"set",label:"الإعداد",hint:"هيّئ الهجوم: اضغط «الإعداد» في المنطقة الذهبية."},
{id:"attack",label:"الهجوم",hint:"اضرب بقوة! اضغط «الهجوم» في أعلى نقطة."},
{id:"block",label:"الصد",hint:"هجمة الخصم قادمة، اضغط «الصد» بتوقيت دقيق عند الشبكة."}];
function mount(root,mode){
mode=mode||"full";
const S={mode,score:{salwa:0,haw:0},sets:{salwa:0,haw:0},set:1,phase:mode==="block"?4:0,locked:false,over:false,meter:0,dir:1,raf:null,ball:{x:.5,y:.82,tx:.5,ty:.82,t:1},rot:0};
root.innerHTML=`<div class="pe-match">
<div class="pe-match-top"><div class="pe-score" aria-live="polite">
<span class="pe-team salwa">سلوى <b id="pmSalwa">0</b></span>
<span class="pe-set">الشوط <b id="pmSet">1</b> · أشواط <b id="pmSets">0–0</b></span>
<span class="pe-team haw">حولي <b id="pmHaw">0</b></span></div>
<p class="pe-match-msg" id="pmMsg" aria-live="polite"></p></div>
<div class="pe-court-wrap"><canvas id="pmCv" width="960" height="560" role="img" aria-label="ملعب كرة طائرة سماوي فاتح، فريق سلوى أسفل الشبكة وفريق حولي أعلاها"></canvas></div>
<div class="pe-meter" aria-hidden="true"><div class="pe-meter-track"><span class="pe-meter-zone"></span><span class="pe-meter-needle" id="pmNeedle"></span></div><small>مؤشر التوقيت: المنطقة الذهبية تنفيذ ممتاز</small></div>
<div class="pe-actions" id="pmActions">${PHASES.map((p,i)=>`<button type="button" class="pe-act" data-i="${i}">${p.label}</button>`).join("")}</div>
<div class="actions"><button type="button" class="btn ghost" id="pmRestart">مباراة جديدة</button><a class="btn ghost" href="#home">الرئيسية</a></div></div>`;
const cv=root.querySelector("#pmCv"),ctx=cv.getContext("2d"),msgEl=root.querySelector("#pmMsg"),needle=root.querySelector("#pmNeedle"),btns=[...root.querySelectorAll(".pe-act")];
function say(t){msgEl.textContent=t;}
function scoreUI(){root.querySelector("#pmSalwa").textContent=S.score.salwa;root.querySelector("#pmHaw").textContent=S.score.haw;root.querySelector("#pmSet").textContent=S.set;root.querySelector("#pmSets").textContent=S.sets.salwa+"–"+S.sets.haw;}
function phaseUI(){btns.forEach((b,i)=>{const active=!S.over&&!S.locked&&mode!=="rotation"&&i===S.phase;b.classList.toggle("active",active);b.disabled=!active;});
if(mode==="rotation")say("مراكز الدوران: اضغط «دوران» ليدور فريق سلوى باتجاه عقارب الساعة، والمنتقل من المركز 2 إلى 1 هو الذي يرسل.");
else if(!S.over&&!S.locked)say(PHASES[S.phase].hint);}
if(mode==="rotation"){const b=document.createElement("button");b.type="button";b.className="btn";b.textContent="دوران باتجاه عقارب الساعة";
b.onclick=()=>{S.rot=(S.rot+1)%6;say("دار فريق سلوى. اللاعب المنتقل من المركز 2 إلى المركز 1 هو الذي يرسل الآن.");draw();};
root.querySelector("#pmActions").appendChild(b);}
function girl(x,y,s,shirt,pants,pose,flip){ctx.save();ctx.translate(x,y);ctx.scale((flip?-1:1)*s,s);
const jump=(pose==="attack"||pose==="block")?-26:0;
ctx.strokeStyle=pants;ctx.lineWidth=9;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,-34+jump);ctx.lineTo(-13,0);ctx.moveTo(0,-34+jump);ctx.lineTo(14,0);ctx.stroke();
ctx.strokeStyle=shirt;ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(0,-34+jump);ctx.lineTo(0,-62+jump);ctx.stroke();
ctx.strokeStyle="#e8a97e";ctx.lineWidth=7;
const armY=pose==="block"?-96:pose==="attack"?-92:pose==="set"?-84:-48;
ctx.beginPath();ctx.moveTo(0,-58+jump);ctx.lineTo(16,armY+jump);ctx.moveTo(0,-58+jump);ctx.lineTo(-14,armY+8+jump);ctx.stroke();
ctx.fillStyle="#f2c49b";ctx.beginPath();ctx.arc(0,-74+jump,11,0,7);ctx.fill();
ctx.fillStyle="#6b4423";ctx.beginPath();ctx.arc(-3,-80+jump,10,Math.PI,0);ctx.fill();
ctx.beginPath();ctx.moveTo(-10,-78+jump);ctx.quadraticCurveTo(-22,-58+jump,-16,-42+jump);ctx.lineTo(-7,-44+jump);ctx.quadraticCurveTo(-11,-60+jump,-4,-72+jump);ctx.fill();
ctx.restore();}
function draw(){const W=cv.width,H=cv.height;
ctx.fillStyle="#bfe3f7";ctx.fillRect(0,0,W,H);ctx.fillStyle="#a8d8f2";ctx.fillRect(0,H/2,W,H/2);
ctx.strokeStyle="#fff";ctx.lineWidth=5;ctx.strokeRect(90,50,W-180,H-100);
ctx.beginPath();ctx.moveTo(90,H/2);ctx.lineTo(W-90,H/2);ctx.stroke();ctx.lineWidth=3;
[H/2-95,H/2+95].forEach(y=>{ctx.beginPath();ctx.moveTo(90,y);ctx.lineTo(W-90,y);ctx.stroke();});
ctx.strokeStyle="#5b7d99";ctx.lineWidth=2;
for(let x=90;x<=W-90;x+=22){ctx.beginPath();ctx.moveTo(x,H/2-16);ctx.lineTo(x,H/2+16);ctx.stroke();}
ctx.strokeStyle="#fff";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(80,H/2-16);ctx.lineTo(W-80,H/2-16);ctx.stroke();
const pose=PHASES[S.phase].id;
[[.24,.24],[.5,.18],[.76,.24],[.3,.4],[.5,.42],[.7,.4]].forEach((p,i)=>girl(p[0]*W,p[1]*H,.92,"#f2a65a","#7a5a3a",i===4&&pose==="block"?"attack":"ready",i%2===0));
[[.24,.78],[.5,.84],[.76,.78],[.3,.62],[.5,.6],[.7,.62]].forEach((p,i)=>girl(p[0]*W,p[1]*H,1.05,"#ffffff","#7db8e8",i===4?pose:"ready",i%2===1));
const t=Math.min(1,S.ball.t),e=t*t*(3-2*t);
const bx=(S.ball.x+(S.ball.tx-S.ball.x)*e)*W,by=(S.ball.y+(S.ball.ty-S.ball.y)*e)*H-Math.sin(e*Math.PI)*70;
ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(bx,by,17,0,7);ctx.fill();
ctx.strokeStyle="#2f6dff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(bx,by,17,0,7);ctx.stroke();
ctx.beginPath();ctx.arc(bx-6,by-4,11,.4,2.4);ctx.stroke();
ctx.fillStyle="#16315c";ctx.font="bold 22px Tajawal, Cairo, sans-serif";ctx.textAlign="center";
ctx.fillText("فريق حولي",W/2,34);ctx.fillText("فريق سلوى",W/2,H-14);}
function animateBall(tx,ty,done){S.ball.tx=tx;S.ball.ty=ty;S.ball.t=0;
const step=()=>{S.ball.t+=.035;draw();if(S.ball.t<1)requestAnimationFrame(step);else{S.ball.x=tx;S.ball.y=ty;if(done)done();}};
requestAnimationFrame(step);}
function meterLoop(){if(!S.locked&&mode!=="rotation"&&!S.over){S.meter+=S.dir*(1.6+S.set*.25);
if(S.meter>=100){S.meter=100;S.dir=-1;}if(S.meter<=0){S.meter=0;S.dir=1;}
needle.style.insetInlineStart=S.meter+"%";}
draw();S.raf=requestAnimationFrame(meterLoop);}
function quality(){const d=Math.abs(S.meter-50);return d<=9?"ممتاز":d<=22?"جيد":"ضعيف";}
function point(team,why){S.score[team]++;scoreUI();
const target=S.set===5?15:25,lead=Math.abs(S.score.salwa-S.score.haw);
if((S.score.salwa>=target||S.score.haw>=target)&&lead>=2){
const winner=S.score.salwa>S.score.haw?"salwa":"haw";S.sets[winner]++;scoreUI();
if(S.sets[winner]>=2){S.over=true;phaseUI();say((winner==="salwa"?"فاز فريق سلوى بالمباراة! ":"فاز فريق حولي بالمباراة. ")+why+" اضغط «مباراة جديدة» للعب مرة أخرى.");return;}
say("انتهى الشوط "+S.set+" لفريق "+(winner==="salwa"?"سلوى":"حولي")+". "+why);
S.set++;S.score={salwa:0,haw:0};scoreUI();
}else say((team==="salwa"?"نقطة لسلوى! ":"نقطة لحولي. ")+why);
S.phase=mode==="block"?4:0;S.ball={x:.5,y:.82,tx:.5,ty:.82,t:1};S.locked=false;phaseUI();}
function act(i){if(S.locked||S.over||i!==S.phase)return;S.locked=true;phaseUI();
const q=quality(),phase=PHASES[i].id;
const targets={serve:[.5,.3],receive:[.5,.66],set:[.68,.6],attack:[.72,.3],block:[.5,.72]};
const fail={serve:[.5,.52],receive:[.2,.9],set:[.3,.9],attack:[.7,.52],block:[.5,.88]};
if(mode==="serve"||mode==="block"){const good=q!=="ضعيف";
animateBall(...(good?targets[phase]:fail[phase]),()=>{
say(good?("تنفيذ "+q+"! "+(phase==="block"?"صددت الهجمة عند الشبكة.":"تجاوزت الكرة الشبكة بنجاح."))
:(phase==="block"?"توقيت الصد غير دقيق، مرت الكرة. ركّز على المنطقة الذهبية وحاول مرة أخرى.":"لم تتجاوز الكرة الشبكة. ركّز على المنطقة الذهبية وحاول مرة أخرى."));
S.ball={x:.5,y:.82,tx:.5,ty:.82,t:1};S.locked=false;phaseUI();draw();});return;}
if(q==="ضعيف"){animateBall(...fail[phase],()=>point("haw","تنفيذ "+PHASES[i].label+" بتوقيت ضعيف، فذهبت النقطة للخصم."));return;}
animateBall(...targets[phase],()=>{
if(phase==="attack"){
if(q==="ممتاز"||Math.random()<.65)point("salwa","هجوم "+q+" حسم التداول.");
else{S.phase=4;S.locked=false;phaseUI();say("صدّ الخصم الهجوم وردّ الكرة! استعد للصد.");}
}else if(phase==="block"){point("salwa","حائط صد بتوقيت "+q+" أوقف الهجمة.");}
else{S.phase=i+1;S.locked=false;phaseUI();say("تنفيذ "+q+" في "+PHASES[i].label+". أكمل: "+PHASES[S.phase].hint);}
});}
btns.forEach(b=>b.onclick=()=>act(+b.dataset.i));
root.querySelector("#pmRestart").onclick=()=>{if(S.raf)cancelAnimationFrame(S.raf);mount(root,mode);};
scoreUI();phaseUI();draw();meterLoop();}
return{mount};})();
