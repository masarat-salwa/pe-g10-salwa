window.PEGames = (function(){
  const GAMES = [
    {id:"memory", title:"ذاكرة المهارات", desc:"اقلب بطاقتين متطابقتين: اسم المهارة وصورتها.", icon:"icons/memory-cards.png"},
    {id:"match", title:"صل المهارة بمفهومها", desc:"اسحب أو اختر المفهوم الصحيح لكل مهارة من الكتاب.", icon:"icons/match-board.png"},
    {id:"steps", title:"رتّب الخطوات الفنية", desc:"رتّب خطوات المهارة بالترتيب الصحيح من الدليل التعليمي.", icon:"icons/serve-seq.png"},
    {id:"errors", title:"الأخطاء الشائعة", desc:"حدّد الخطأ الشائع في أداء المهارة.", icon:"icons/cards.png"},
    {id:"positions", title:"المراكز والدوران", desc:"ضع كل مركز في مكانه على الملعب حسب الكتاب.", icon:"icons/court-dots.png"},
    {id:"quiz", title:"اختبار سريع", desc:"أسئلة من الكتاب مع الدرجة وإعادة المحاولة.", icon:"icons/quiz-badge.png"}
  ];

  function shuffle(a){ const b=a.slice(); for(let i=b.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [b[i],b[j]]=[b[j],b[i]]; } return b; }
  function $(s,r){ return (r||document).querySelector(s); }
  /* خيارات الجواب تبين بالسكرول: كل خيار بطاقة كبيرة، ولا يُفعَّل إلا بعد ما يمرّ عليه التمرير ويبين */
  function scrollChoices(box, labels, onPick){
    box.innerHTML = '<p class="pe-scroll-hint">مرّر للأسفل، وستظهر خيارات الجواب واحدًا واحدًا قبل أن تجاوب ↓</p>';
    const btns = labels.map((t,i)=>{
      const b=document.createElement("button");
      b.type="button"; b.className="q-opt pe-choice"; b.disabled=true;
      b.innerHTML = '<span class="pe-choice-n">'+["أ","ب","ج","د"][i]+'</span> '+t;
      b.onclick=()=>onPick(i,b,btns);
      box.appendChild(b); return b;
    });
    const appEl=document.querySelector("#app");
    if("IntersectionObserver" in window){
      const io=new IntersectionObserver(es=>{es.forEach(en=>{ if(en.isIntersecting){ en.target.disabled=false; en.target.classList.add("seen"); io.unobserve(en.target);} });},{root:null,threshold:.6});
      btns.forEach(b=>io.observe(b));
    } else btns.forEach(b=>{b.disabled=false;b.classList.add("seen");});
    return btns;
  }

  function shell(title, inner, extra=""){
    return `<div class="page-wrap"><div class="panel game-ui">
      <div class="kicker">الألعاب والاختبارات</div>
      <h1>${title}</h1>
      ${extra}
      <div id="gameRoot">${inner}</div>
      <div class="actions" style="margin-top:16px">
        <a class="btn ghost" href="#games">كل الألعاب</a>
        <a class="btn ghost" href="#home">الرئيسية</a>
      </div>
    </div></div>`;
  }

  function mount(root, id){
    if(!id){
      root.innerHTML = `<div class="page-wrap"><div class="panel">
        <div class="kicker">تدريب ممتع من الكتاب</div>
        <h1>الألعاب والاختبارات</h1>
        <p>كل المحتوى من دليل الكرة الطائرة. يمكن إعادة المحاولة في أي وقت.</p>
        <div class="grid-cards">
          ${GAMES.map(g=>`<a class="card" href="#games/${g.id}">
            <img class="thumb" src="assets/art/${g.icon}" alt="">
            <b>${g.title}</b><p>${g.desc}</p>
          </a>`).join("")}
        </div>
      </div></div>`;
      return;
    }
    const fn = {memory, match, steps, errors, positions, quiz}[id] || memory;
    fn(root);
  }


  /* صورة السؤال تتحرك وتتغير بالسكرول شارحة الحالة، ثم الاختيارات */
  function questionVisual(q){
    const t=q.q||"";
    const map=[["وقفة الاستعداد","ready"],["الاستقبال","receive"],["التمرير من أعلى","set"],["الإعداد","set"],
      ["الإرسال من أسفل","serve_under"],["الإرسال من أعلى","serve_over"],["الضرب","spike"],["الهجوم","spike"],
      ["حائط الصد","block"],["الصد","block"],["الدفاع","defense"]];
    for(const [k,id] of map) if(t.includes(k)) return PE.visuals[id].steps.map(s=>({img:"assets/art/"+s.img,cap:s.cap}));
    if((q.ref||"").includes("19")) return PE.visuals.history.map(s=>({img:"assets/art/"+s.img,cap:s.cap}));
    return PE.visuals.rules.map(s=>({img:"assets/art/"+s.img,cap:s.cap}));
  }
  function scrollQuestion(box, q, explain){
    const frames=questionVisual(q);
    box.innerHTML=`
      <div class="pe-q-scroll">
        <figure class="pe-q-sticky"><img class="pe-q-img" src="${frames[0].img}" alt="صورة تشرح حالة السؤال">
          <figcaption class="pe-q-cap">${frames[0].cap}</figcaption></figure>
        <div class="pe-q-steps">
          <section class="pe-q-step" data-i="0"><span class="pe-step-n">شاهد الحالة</span><h3>${q.q}</h3><p>مرّر للأسفل، وستتحرك الصورة وتتغير شارحة الحالة خطوة خطوة.</p><span class="pe-scroll-hint">مرّر للأسفل ↓</span></section>
          ${frames.map((f,i)=>`<section class="pe-q-step" data-i="${i}"><span class="pe-step-n">${i+1} من ${frames.length}</span><h3>${f.cap}</h3><p>${explain||"ركّز على وضع الجسم والكرة في هذه اللحظة، فهي مفتاح الجواب."}</p>${i<frames.length-1?'<span class="pe-scroll-hint">مرّر للأسفل ↓</span>':'<span class="pe-scroll-hint">الآن اختر جوابك من الاختيارات أسفل ↓</span>'}</section>`).join("")}
        </div>
      </div>`;
    const img=box.querySelector(".pe-q-img"), cap=box.querySelector(".pe-q-cap"), cards=[...box.querySelectorAll(".pe-q-step")];
    frames.forEach(f=>{const p=new Image();p.src=f.img;});
    if("IntersectionObserver" in window){
      /* root null: على الجوال الصفحة تمرّر مو #app، ومراقبة #app تمنع تبدل الصورة */
      const io=new IntersectionObserver(es=>{es.forEach(en=>{ if(en.isIntersecting){
        const i=Math.min(+en.target.dataset.i, frames.length-1);
        if(!img.src.endsWith(frames[i].img)) img.src=frames[i].img;
        cap.textContent=frames[i].cap;
        img.style.transform="scale("+(1+i*.06)+") translateY("+(-i*6)+"px)";
        cards.forEach(c=>c.classList.toggle("active",c===en.target));
      }});},{root:null,rootMargin:"-42% 0px -42% 0px",threshold:0});
      cards.forEach(c=>io.observe(c));
    } else cards.forEach(c=>c.classList.add("active"));
  }

  /* Memory */
  function memory(root){
    const pairs = PE.skills.map(s=>({id:s.id, name:s.title, icon: (PE.visuals[s.id]&&PE.visuals[s.id].hero) || "icons/ball.png"}));
    const pick = shuffle(pairs).slice(0,6);
    let cards = [];
    pick.forEach(p=>{
      cards.push({key:p.id, kind:"name", label:p.name});
      cards.push({key:p.id, kind:"pic", label:p.name, icon:p.icon});
    });
    cards = shuffle(cards);
    let open=[], lock=false, found=0;
    root.innerHTML = shell("ذاكرة المهارات", `<p id="memStat">اقلب بطاقتين.</p><div class="game-board mem" id="memBoard"></div>`);
    const board = $("#memBoard", root);
    cards.forEach((c,i)=>{
      const t = document.createElement("button");
      t.type="button"; t.className="tile"; t.dataset.i=i;
      t.innerHTML = `<span>?</span>`;
      t.onclick = () => flip(i,t);
      board.appendChild(t);
    });
    function flip(i,t){
      if(lock || t.classList.contains("ok") || t.classList.contains("on")) return;
      const c=cards[i];
      t.classList.add("on");
      t.innerHTML = c.kind==="pic" ? `<img src="assets/art/${c.icon}" alt="${c.label}">` : `<span>${c.label}</span>`;
      open.push({i,t,c});
      if(open.length===2){
        lock=true;
        const ok = open[0].c.key===open[1].c.key;
        setTimeout(()=>{
          if(ok){ open.forEach(o=>o.t.classList.add("ok")); found++; }
          else { open.forEach(o=>{ o.t.classList.remove("on"); o.t.innerHTML="<span>?</span>"; }); }
          open=[]; lock=false;
          if(found===pick.length) $("#memStat",root).innerHTML = `<span class="ok-msg">أحسنت! وجدت كل الأزواج.</span> <button class="btn" type="button" id="retry">إعادة المحاولة</button>`;
          const r=$("#retry",root); if(r) r.onclick=()=>memory(root);
        }, 700);
      }
    }
  }

  /* Match concept */
  function match(root){
    const items = shuffle(PE.skills).slice(0,6);
    const bank = shuffle(items.map(s=>s.concept));
    let score=0, done=0;
    root.innerHTML = shell("صل المهارة بمفهومها", `
      <div id="matchArea"></div>`);
    const area = $("#matchArea", root);
    items.forEach((s,i)=>{
      const opts = `<select data-i="${i}">
        <option value="">— اختر المفهوم —</option>
        ${bank.map((c,j)=>`<option value="${j}">${c}</option>`).join("")}
      </select>`;
      const row = document.createElement("div");
      row.className="box";
      const hero = (PE.visuals[s.id]&&PE.visuals[s.id].hero) || "seq/ready-3.jpg";
      row.innerHTML = `<div class="match-row"><img src="assets/art/${hero}" alt=""><div><b>${s.title}</b><div>${opts}</div><div class="res"></div></div></div>`;
      area.appendChild(row);
      row.querySelector("select").onchange = e=>{
        const val = bank[+e.target.value];
        const res = row.querySelector(".res");
        if(val===s.concept){ res.innerHTML='<span class="ok-msg">إجابة صحيحة</span>'; e.target.disabled=true; score++; }
        else res.innerHTML='<span class="no-msg">راجع مفهوم المهارة في الكتاب</span>';
        done++;
        if(score===items.length){
          const d=document.createElement("p");
          d.className="score-banner";
          d.innerHTML=`تمام! ${score} / ${items.length} <button class="btn" type="button">إعادة المحاولة</button>`;
          d.querySelector("button").onclick=()=>match(root);
          area.appendChild(d);
        }
      };
    });
  }

  /* Order steps */
  function steps(root){
    const s = shuffle(PE.skills.filter(x=>x.steps.length>=4))[0];
    const vis = (PE.visuals[s.id]&&PE.visuals[s.id].steps) || s.steps.map((t,i)=>({cap:t,img:null,i}));
    const order = vis.map((st,i)=>({t:st.cap||s.steps[i], img:st.img, i}));
    let cur = shuffle(order);
    root.innerHTML = shell("رتّب الخطوات الفنية", `
      <p>مهارة: <b>${s.title}</b> (ص ${s.page})</p>
      <p class="muted">اضغط صورتين لتبديل مكانهما، حتى يصير ترتيب الخطوات صحيحًا.</p>
      <div id="stList" class="step-grid play"></div>
      <div class="actions"><button class="btn" type="button" id="stCheck">تحقّق</button></div>
      <p id="stRes"></p>`);
    const list = $("#stList", root);
    function paint(){
      list.innerHTML = cur.map((x,i)=>`<figure class="step-fig tile" data-i="${i}">${x.img?`<img src="assets/art/${x.img}" alt="">`:""}<figcaption>${x.t}</figcaption></figure>`).join("");
      let sel=null;
      list.querySelectorAll(".step-fig").forEach(el=>{
        el.onclick=()=>{
          const i=+el.dataset.i;
          if(sel===null){ sel=i; el.classList.add("on"); }
          else {
            [cur[sel],cur[i]]=[cur[i],cur[sel]];
            paint();
          }
        };
      });
    }
    paint();
    $("#stCheck",root).onclick=()=>{
      const ok = cur.every((x,i)=>x.i===i);
      $("#stRes",root).innerHTML = ok
        ? `<span class="ok-msg">ترتيب صحيح وفق الدليل التعليمي.</span>`
        : `<span class="no-msg">الترتيب غير مكتمل. راجع الخطوات في ص ${s.page}.</span> <button class="btn" type="button" id="stRetry">إعادة</button>`;
      const r=$("#stRetry",root); if(r) r.onclick=()=>steps(root);
    };
  }

  /* Common errors */
  function errors(root){
    const s = shuffle(PE.skills)[0];
    const allErr = PE.skills.flatMap(x=>x.errors);
    const wrong = shuffle(allErr.filter(e=>!s.errors.includes(e))).slice(0,2);
    const opts = shuffle([s.errors[0], ...wrong]);
    const hero = (PE.visuals[s.id]&&PE.visuals[s.id].hero) || "seq/ready-3.jpg";
    root.innerHTML = shell("الأخطاء الشائعة", `
      <p>ما الخطأ الشائع في مهارة <b>${s.title}</b> (ص ${s.page})؟</p>
      <img class="game-hero" src="assets/art/${hero}" alt="${s.title}">
      <div id="erVisual"></div><div id="erOpts"></div>
      <p id="erRes"></p>`);
    scrollQuestion($("#erVisual",root), {q:"ما الخطأ الشائع في مهارة "+s.title+"؟", ref:"ص "+s.page}, "شاهد حركة "+s.title+" خطوة خطوة، ولاحظ وضع الجسم الصحيح لتكتشف الخطأ الشائع.");
    const box=$("#erOpts",root);
    scrollChoices(box, opts, (i,b)=>{
      const o=opts[i], ok=s.errors.includes(o);
      b.classList.add(ok?"ok":"no");
      $("#erRes",root).innerHTML = ok
        ? `<span class="ok-msg">صحيح. من أخطاء الكتاب: ${s.errors.join("، ")}</span> <button class="btn" type="button" id="erN">سؤال آخر</button>`
        : `<span class="no-msg">ليست هذه. مرّر وجرّب خيارًا آخر، أو انتقل لسؤال جديد.</span> <button class="btn" type="button" id="erN">سؤال آخر</button>`;
      $("#erN",root).onclick=()=>errors(root);
    });
  }

  /* Positions */
  function positions(root){
    const names = shuffle(PE.positions.slice());
    let left = names.map(p=>p.n);
    root.innerHTML = shell("المراكز والدوران", `
      <p>حسب الكتاب (ص 29): 1 خلفي أيمن، 2 أمامي أيمن، 3 أمامي أوسط، 4 أمامي أيسر، 5 خلفي أيسر، 6 خلفي أوسط.</p>
      <p>اختر المركز من البنك ثم اضغط خليته على ملعب سلوى (أسفل الشبكة).</p>
      <div id="posBank" class="actions"></div>
      <div class="rot-grid" id="posGrid" style="grid-template-areas:'a4 a3 a2' 'a5 a6 a1'">
        ${[4,3,2,5,6,1].map(n=>`<div class="rot-cell ${n<=4&&n>=2?'front':''}" data-n="${n}" style="grid-area:a${n}"><span class="n">${n}</span><span class="nm">؟</span></div>`).join("")}
      </div>
      <p id="posRes"></p>
      <p class="muted">بعد امتلاء الملعب يظهر زر الدوران لتجربة انتقال اللاعب من المركز 2 إلى 1.</p>`);
    const bank=$("#posBank",root);
    let sel=null, placed={};
    function paintBank(){
      bank.innerHTML = left.map(n=>{
        const p=PE.positions.find(x=>x.n===n);
        return `<button type="button" class="pill-btn" data-n="${n}">${n} — ${p.name}</button>`;
      }).join("");
      bank.querySelectorAll("button").forEach(b=>{
        b.onclick=()=>{ sel=+b.dataset.n; bank.querySelectorAll("button").forEach(x=>x.classList.remove("active")); b.classList.add("active"); };
      });
    }
    paintBank();
    root.querySelectorAll(".rot-cell").forEach(cell=>{
      cell.onclick=()=>{
        if(!sel) return;
        const need=+cell.dataset.n;
        if(sel===need){
          const p=PE.positions.find(x=>x.n===need);
          cell.querySelector(".nm").textContent=p.name;
          cell.classList.add("ok");
          placed[need]=true;
          left=left.filter(n=>n!==sel);
          sel=null; paintBank();
          if(Object.keys(placed).length===6){
            $("#posRes",root).innerHTML = `<span class="ok-msg">المراكز صحيحة.</span> <button class="btn" type="button" id="posRot">دوران باتجاه عقارب الساعة</button>`;
            $("#posRot",root).onclick=()=>{
              // 2->1, 3->2, 4->3, 5->4, 6->5, 1->6
              const map={2:1,3:2,4:3,5:4,6:5,1:6};
              const namesNow={};
              root.querySelectorAll(".rot-cell").forEach(c=>{ namesNow[+c.dataset.n]=c.querySelector(".nm").textContent; });
              // After rotation, the player who was in 2 is now in 1, etc.
              // Display: cell k should show the player who moved into k, i.e. who was in map-inverse
              const inv={1:2,2:3,3:4,4:5,5:6,6:1};
              root.querySelectorAll(".rot-cell").forEach(c=>{
                const k=+c.dataset.n;
                c.querySelector(".nm").textContent = namesNow[inv[k]];
              });
              $("#posRes",root).innerHTML = `<span class="ok-msg">بعد الدوران، اللاعب المنتقل من المركز 2 إلى المركز 1 هو الذي يرسل.</span> <button class="btn" type="button" id="posRetry">إعادة</button>`;
              $("#posRetry",root).onclick=()=>positions(root);
            };
          }
        } else {
          cell.style.outline="2px solid #c42727";
          setTimeout(()=>cell.style.outline="", 500);
        }
      };
    });
  }

  /* Quiz: خيارات الجواب تبين بالسكرول قبل الجواب، مبعثرة، والمرجع بعد الجواب */
  function quiz(root){
    const qs = shuffle(PE.quizzes).slice(0,10);
    let i=0, score=0; const mistakes=[];
    function show(){
      if(i>=qs.length){
        root.innerHTML = shell("اختبار سريع", `
          <p class="score-banner">درجتك: ${score} / ${qs.length}</p>
          ${mistakes.length?`<h2>راجع أخطاءك</h2><ul>${mistakes.map(m=>`<li>${m.q}<br><b>الإجابة:</b> ${m.correct} (${m.ref})</li>`).join("")}</ul>`:"<p>أداء ممتاز، بلا أخطاء.</p>"}
          <button class="btn" type="button" id="qRetry">إعادة المحاولة</button>`);
        $("#qRetry",root).onclick=()=>quiz(root);
        return;
      }
      const q=qs[i];
      const opts=shuffle(q.opts.map((t,idx)=>({t,ok:idx===q.a})));
      root.innerHTML = shell("اختبار سريع", `
        <p class="muted">السؤال ${i+1} من ${qs.length}</p>
        <h2 style="font-size:24px">${q.q}</h2>
        <div id="qVisual"></div><div id="qOpts"></div>
        <p id="qRes" aria-live="polite"></p>`);
      scrollQuestion($("#qVisual",root), q);
      scrollChoices($("#qOpts",root), opts.map(o=>o.t), (idx,b,btns)=>{
        btns.forEach(x=>x.disabled=true);
        const ok=opts[idx].ok;
        b.classList.add(ok?"ok":"no");
        btns.forEach((x,j)=>{ if(opts[j].ok) x.classList.add("ok"); });
        if(ok) score++; else mistakes.push({q:q.q,correct:q.opts[q.a],ref:q.ref});
        $("#qRes",root).innerHTML = (ok?`<span class="ok-msg">إجابة صحيحة. (${q.ref})</span>`:`<span class="no-msg">الإجابة من الكتاب: ${q.opts[q.a]} (${q.ref})</span>`)
          + ` <button class="btn" type="button" id="qNext">التالي</button>`;
        $("#qNext",root).onclick=()=>{ i++; show(); const appEl=document.querySelector("#app"); if(appEl) appEl.scrollTop=0; };
      });
    }
    show();
  }

  return {mount};
})();
