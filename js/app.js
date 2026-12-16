/* ===== زر الصوت: مؤثرات قصيرة للتغذية الراجعة (صحيح/خطأ) — مكتومة افتراضيًا ===== */
(function(){
  "use strict";
  var KEY="pe-sound-on", on=false, ctx=null;
  try{ on = localStorage.getItem(KEY)==="1"; }catch(e){}
  function tone(ok){
    if(!on) return;
    try{
      var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
      ctx = ctx || new AC(); if(ctx.state==="suspended") ctx.resume();
      var o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime;
      o.type="sine"; o.frequency.setValueAtTime(ok?660:220,t); if(ok) o.frequency.setValueAtTime(880,t+0.09);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.15,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.25);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t+0.27);
    }catch(e){}
  }
  function label(){ return on ? "الصوت مفعّل (اضغط للكتم)" : "الصوت مكتوم (اضغط للتشغيل)"; }
  function btn(){ return '<button class="ico-btn'+(on?"":" muted")+'" id="muteBtn" type="button" title="'+label()+'" aria-label="'+label()+'" aria-pressed="'+(on?"true":"false")+'">'+(on?"🔊":"🔇")+'</button>'; }
  function sync(b){ b.classList.toggle("muted",!on); b.textContent = on?"🔊":"🔇"; b.title=label(); b.setAttribute("aria-label",label()); b.setAttribute("aria-pressed", on?"true":"false"); }
  document.addEventListener("click", function(e){
    var b = e.target && e.target.closest && e.target.closest("#muteBtn"); if(!b) return;
    on = !on; try{ localStorage.setItem(KEY, on?"1":"0"); }catch(err){}
    sync(b); if(on) tone(true);
  });
  if("MutationObserver" in window){
    new MutationObserver(function(ms){
      if(!on) return;
      for(var i=0;i<ms.length;i++){ var ns=ms[i].addedNodes; for(var j=0;j<ns.length;j++){ var n=ns[j]; if(n.nodeType!==1) continue;
        if(n.matches(".ok-msg") || n.querySelector(".ok-msg")){ tone(true); return; }
        if(n.matches(".no-msg") || n.querySelector(".no-msg")){ tone(false); return; } } }
    }).observe(document.documentElement,{childList:true,subtree:true});
  }
  window.PE_SOUND = { btn: btn, play: tone, isOn: function(){ return on; } };
})();

/* التربية البدنية PE101 — الكرة الطائرة، ثانوية سلوى */
(function(){
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  const nav = $("#nav");
  const brandTitle = $("#brandTitle");
  const brandSub = $("#brandSub");

  const MAIN_NAV = [
    {hash:"#book", label:"الكتاب التفاعلي"},
    {hash:"#sim", label:"محاكاة المباراة"},
    {hash:"#games", label:"الألعاب"},
    {hash:"#worksheets", label:"أوراق العمل"},
    {hash:"plan.html", label:"خطة المنهج"}
  ];

  function parseHash(){
    const h = (location.hash || "#home").replace(/^#/, "");
    const [page, ...rest] = h.split("/");
    return {page: page || "home", rest};
  }

  function setBrand(title, sub){
    brandTitle.textContent = title;
    brandSub.textContent = sub || "ثانوية سلوى — نظام المسارات";
  }

  function renderNav(active, mode){
    if(mode === "sim"){
      const tabs = [
        {hash:"#sim", label:"مباراة كاملة", id:"full"},
        {hash:"#sim/serve", label:"تدريب الإرسال", id:"serve"},
        {hash:"#sim/block", label:"حائط الصد", id:"block"},
        {hash:"#sim/rotation", label:"مراكز الدوران", id:"rotation"}
      ];
      const cur = location.hash || "#sim";
      nav.innerHTML =
        `<a class="ico-btn" href="#home" title="الرئيسية">⌂</a>` +
        (window.PE_SOUND ? window.PE_SOUND.btn() : "") +
        tabs.map(t => `<a href="${t.hash}" class="${(cur===t.hash || (t.hash==="#sim" && (cur==="#sim"||cur==="#sim/full"))) ? "active":""}">${t.label}</a>`).join("");
      return;
    }
    nav.innerHTML = MAIN_NAV.map(n =>
      `<a href="${n.hash}" class="${active===n.hash.slice(1) ? "active":""}">${n.label}</a>`
    ).join("") +
    `<button type="button" class="pill-btn" id="boardBtn" title="وضع السبورة">وضع السبورة</button>`;
    const b = $("#boardBtn");
    if(b){
      if(document.body.classList.contains("board")) b.classList.add("active");
      b.onclick = () => {
        document.body.classList.toggle("board");
        b.classList.toggle("active", document.body.classList.contains("board"));
      };
    }
  }

  /* سكرول الخطوات: الصورة الثابتة تتبدل لمن توصل الخطوة لنص الشاشة.
     root لازم null (الشاشة نفسها): على الجوال #app ما يمرّر، الصفحة هي اللي تمرّر،
     ومراقبة #app كانت تخلي كل الخطوات "ظاهرة" دفعة وحدة فما تتبدل الصورة. */
  function wireScrollSteps(root, frames){
    if(!root) return;
    const img=root.querySelector(".pe-skill-img,.pe-q-img"), cap=root.querySelector(".pe-q-cap");
    const cards=[...root.querySelectorAll(".pe-skill-step,.pe-q-step")];
    if(!img||!cards.length) return;
    cards.forEach(c=>{ const src=(frames&&frames[+c.dataset.i]&&frames[+c.dataset.i].img)||c.dataset.img; if(src){const p=new Image();p.src=src;} });
    if(!("IntersectionObserver" in window)){ cards.forEach(c=>c.classList.add("active")); return; }
    const io=new IntersectionObserver(es=>{es.forEach(en=>{ if(en.isIntersecting){
      const i=+en.target.dataset.i;
      const src=(frames&&frames[Math.min(i,frames.length-1)]&&frames[Math.min(i,frames.length-1)].img)||en.target.dataset.img;
      if(src && !img.src.endsWith(src)) img.src=src;
      if(cap&&frames&&frames[Math.min(i,frames.length-1)]) cap.textContent=frames[Math.min(i,frames.length-1)].cap;
      if(cap) img.style.transform="scale("+(1+Math.min(i,frames?frames.length-1:i)*.06)+") translateY("+(-Math.min(i,frames?frames.length-1:i)*6)+"px)";
      cards.forEach(c=>c.classList.toggle("active",c===en.target));
    }});},{root:null,rootMargin:"-42% 0px -42% 0px",threshold:0});
    cards.forEach(c=>io.observe(c));
  }

  /* ---------- HOME (Sunny Gym + Scrollytelling Editorial) ---------- */
  function renderHome(){
    setBrand("التربية البدنية PE101 — الكرة الطائرة", "ثانوية سلوى — نظام المسارات · مرحلة تأسيسية مشتركة");
    renderNav("home");
    app.innerHTML = `
      <div class="pe-home">
        <section class="pe-hero">
          <div class="pe-hero-txt">
            <span class="kicker">التربية البدنية PE101 · مرحلة تأسيسية مشتركة</span>
            <h1>الكرة الطائرة</h1>
            <p>مرّر للأسفل، وشاهد جسم اللاعبة يتحرك خطوة خطوة، ثم العب المباراة.</p>
            <div class="actions">
              <a class="btn" href="#unit/u3">ابدأ درس الإرسال</a>
              <a class="btn orange" href="#sim">العب المباراة</a>
            </div>
          </div>
          <figure class="pe-hero-fig"><img src="assets/design/serve-1.webp" alt="لاعبة مرسومة ببنطرون طويل في وقفة الاستعداد للإرسال"></figure>
        </section>
        <section class="pe-scroll" id="peHomeScroll" aria-label="حركة الإرسال بالتمرير">
          <div class="pe-skill-scroll">
            <figure class="pe-skill-sticky"><img class="pe-skill-img" src="assets/design/serve-1.webp" alt="حركة الإرسال خطوة خطوة"></figure>
            <div class="pe-skill-steps">
          ${[["assets/design/serve-1.webp","قف مستعدًا","اثنِ ركبتيك، ووزّع ثقلك على مقدمة قدميك، وتابع الكرة بنظرك."],
             ["assets/design/serve-2.webp","ارمِ الكرة واسحب ذراعك","ارمِ الكرة لأعلى، واسحب ذراعك الضاربة للخلف مع تقوّس جذعك."],
             ["assets/design/serve-3.webp","اضرب في أعلى نقطة","امدّ جسمك وذراعك بالكامل، واضرب الكرة براحة يدك فوق الشبكة."]]
             .map((s,i)=>`<section class="pe-skill-step" data-i="${i}" data-img="${s[0]}"><span class="pe-step-n">${i+1} من 3</span><h3>${s[1]}</h3><p>${s[2]}</p>
               ${i<2?'<span class="pe-scroll-hint">مرّر للأسفل ↓</span>':'<a class="btn" href="#sim">جرّبها في المباراة</a>'}</section>`).join("")}
            </div>
          </div>
        </section>
        <section class="pe-units">
          <h2>وحدات الكرة الطائرة الخمس</h2>
          <div class="pe-unit-list">
            ${PE.units.map(u=>`<a href="#unit/${u.id}"><span class="num">${u.num}</span><b>${u.title}</b><small>صفحات الكتاب: ${u.pages.join("، ")}</small></a>`).join("")}
          </div>
          <div class="actions">
            <a class="btn ghost" href="#book/19">الكتاب التفاعلي</a>
            <a class="btn ghost" href="#games">الألعاب والاختبارات</a>
            <a class="btn ghost" href="#worksheets">أوراق العمل</a>
          </div>
        </section>
      </div>`;
    setTimeout(()=>wireScrollSteps(document.getElementById("peHomeScroll")),0);
  }

  /* ---------- UNIT LESSON ---------- */
  function renderUnit(id){
    const u = PE.units.find(x => x.id===id) || PE.units[0];
    setBrand(u.title, "التربية البدنية — نظام المسارات");
    renderNav("book");
    const skills = PE.skills.filter(s => s.unit===u.id);
    let body = "";
    if(u.id==="u1"){
      body = visualStrip(PE.visuals.history) +
        `<details class="book-text" open><summary>النص من الكتاب</summary>` +
        PE.history.paras.map(p=>`<p>${p}</p>`).join("") +
        `<div class="box"><h3>محطات مهمة</h3><ul>${PE.history.facts.map(f=>`<li><b>${f.q}:</b> ${f.a}</li>`).join("")}</ul></div></details>`;
    } else if(u.id==="u5"){
      body = visualStrip(PE.visuals.rules) +
        `<details class="book-text"><summary>النص من الكتاب</summary>` +
        PE.rules.map(r => `<div class="box"><h3>${r.title}</h3>${r.paras.map(p=>`<p>${p}</p>`).join("")}</div>`).join("") +
        `</details>`;
    } else {
      body = skills.map(s => renderSkill(s)).join("");
    }
    const pageBtns = (u.pages||[]).map(p => `<a class="btn ghost" href="#book/${p}">صفحة ${p}</a>`).join("");
    app.innerHTML = `
      <div class="page-wrap">
        <div class="panel">
          <div class="kicker">المحطة ${u.num} · تقسيم الموقع لموضوعات كتاب الكرة الطائرة</div>
          <h1>${u.title}</h1>
          <p class="muted">من كتاب التربية البدنية PE 101 — الصفحات ${u.pages.join("، ")}</p>
          ${body}
          <div class="actions">
            ${pageBtns}
            <a class="btn ghost" href="#maps">الخريطة التفاعلية</a>
            <a class="btn ghost" href="#home">الرئيسية</a>
          </div>
        </div>
      </div>`;
    if(window.PEScrub) PEScrub.mountAll(app);
  }

  function visualStrip(items){
    if(!items||!items.length) return "";
    return `<div class="step-grid">${items.map((st,i)=>`
      <figure class="step-fig">
        <img src="assets/art/${st.img}" alt="${st.cap||""}">
        <figcaption><span class="step-n">${i+1}</span> ${st.cap||""}</figcaption>
      </figure>`).join("")}</div>`;
  }

  function renderSkill(s){
    const v = (PE.visuals && PE.visuals[s.id]) || {steps:[]};
    const design = s.id==="serve_over" ? ["assets/design/serve-1.webp","assets/design/serve-2.webp","assets/design/serve-3.webp"] : null;
    const steps = (v.steps||[]).map((st,i)=>({img: design?design[Math.min(i,2)]:("assets/art/"+st.img), cap:st.cap}));
    const uid = "sk"+s.id;
    const scrub = !!(window.PEScrub && PEScrub.has(s.id));
    if(!scrub) setTimeout(()=>wireScrollSteps(document.getElementById(uid),steps),0);
    return `
      <article class="skill-lesson" id="${uid}">
        <h2>${s.n}. ${s.title} <span class="muted">ص ${s.page}</span></h2>
        <p class="pe-skill-intro">${s.concept}</p>
        ${scrub ? PEScrub.html(s.id, s.title) : `<div class="pe-skill-scroll">
          <figure class="pe-skill-sticky"><img class="pe-skill-img" src="${steps[0]?steps[0].img:""}" alt="حركة ${s.title} خطوة خطوة"></figure>
          <div class="pe-skill-steps">
            ${steps.map((st,i)=>`<section class="pe-skill-step" data-i="${i}"><span class="pe-step-n">${i+1} من ${steps.length}</span><h3>${st.cap}</h3><p>${s.steps[i]||""}</p>${i<steps.length-1?'<span class="pe-scroll-hint">مرّر للأسفل ↓</span>':""}</section>`).join("")}
          </div>
        </div>`}
        <h3>أخطاء شائعة، تجنّبها</h3>
        <div class="err-list">${s.errors.map(x=>`<span class="err-chip">× ${x}</span>`).join("")}</div>
        <details class="book-text">
          <summary>النص من الكتاب</summary>
          <h3>أهمية المهارة</h3><ul>${s.importance.map(x=>`<li>${x}</li>`).join("")}</ul>
          <h3>الخطوات الفنية</h3><ol>${s.steps.map(x=>`<li>${x}</li>`).join("")}</ol>
          <p><b>التسلسل:</b> ${s.sequence}</p>
          <div class="tip"><b>توجيه للمعلم (من الكتاب):</b> ${s.tip}</div>
        </details>
      </article>`;
  }

  /* ---------- BOOK ---------- */
  let bookPage = 18;
  function renderBook(goto){
    setBrand("الكتاب التفاعلي", "التربية البدنية — PE 101");
    renderNav("book");
    const n = Math.min(PE.bookPages, Math.max(1, parseInt(goto||bookPage,10)||1));
    bookPage = n;
    app.innerHTML = `
      <div class="book-wrap">
        <div class="book-tools no-print">
          <button type="button" id="bpPrev">السابق</button>
          <label>صفحة <input id="bpNum" type="number" min="1" max="${PE.bookPages}" value="${n}"> / ${PE.bookPages}</label>
          <button type="button" id="bpNext">التالي</button>
          <a class="btn" href="#lessons" style="background:#3a4554">الشروح والملخصات</a>
          <a class="btn" href="#maps" style="background:#3a4554">الخريطة</a>
        </div>
        <div class="book-view"><img id="bpImg" src="assets/pages/p${String(n).padStart(2,"0")}.jpg" alt="صفحة ${n} من الكتاب"></div>
      </div>`;
    const go = p => { location.hash = "#book/"+p; };
    $("#bpPrev").onclick = () => go(Math.max(1, n-1));
    $("#bpNext").onclick = () => go(Math.min(PE.bookPages, n+1));
    $("#bpNum").onchange = e => go(e.target.value);
  }

  /* ---------- LESSONS INDEX ---------- */
  function renderLessons(){
    setBrand("شروح الدروس والملخصات", "من كتاب التربية البدنية");
    renderNav("book");
    app.innerHTML = `
      <div class="page-wrap">
        <div class="panel">
          <div class="kicker">شرح الكتاب</div>
          <h1>وحدات الكرة الطائرة</h1>
          <p>الشروح مأخوذة من الدليل التعليمي للكرة الطائرة في كتاب التربية البدنية PE 101.</p>
          <div class="grid-cards">
            ${PE.units.map(u => `
              <a class="card vis-card" href="#unit/${u.id}">
                <img class="card-thumb" src="assets/art/seq/${({u1:"hist-3",u2:"ready-3",u3:"spike-3",u4:"block-4",u5:"pos-6"})[u.id]}.jpg" alt="">
                <span class="kicker">${u.num}</span>
                <b>${u.title}</b>
                <p>الصفحات ${u.pages.join("، ")}</p>
              </a>`).join("")}
          </div>
          <div class="actions"><a class="btn ghost" href="#home">الرئيسية</a></div>
        </div>
      </div>`;
  }

  /* ---------- MAPS ---------- */
  function renderMaps(){
    setBrand("الخرائط التفاعلية", "التربية البدنية — نظام المسارات");
    renderNav("book");
    const pins = [
      {id:"u1", left:"22%", top:"70%", title:"تاريخ النشأة"},
      {id:"u2", left:"20%", top:"40%", title:"المهارات الأساسية"},
      {id:"u3", left:"72%", top:"26%", title:"الإرسال والضرب الساحق"},
      {id:"u4", left:"78%", top:"48%", title:"الدفاع وحائط الصد"},
      {id:"u5", left:"72%", top:"72%", title:"القانون والقواعد"}
    ];
    app.innerHTML = `
      <div class="page-wrap plain">
        <div class="panel">
          <div class="kicker">خريطة المحطات (تقسيم الموقع، والكتاب غير مقسم إلى وحدات)</div>
          <h1>تجوّل في الملعب التعليمي</h1>
          <p>اضغط على المحطة لفتح درس المحطة وصفحات الكتاب.</p>
          <div class="map-view">
            <img class="bg" src="assets/art/maps.jpg" alt="خريطة الملعب التعليمي">
            ${pins.map((p,i) => {
              const u = PE.units[i];
              return `<button type="button" class="map-pin" data-u="${u.id}" style="left:${p.left};top:${p.top}"><span>${u.title}</span><span class="num">${u.num}</span></button>`;
            }).join("")}
          </div>
          <div class="map-pop" id="mapPop" hidden></div>
          <div class="actions"><a class="btn ghost" href="#home">الرئيسية</a></div>
        </div>
      </div>`;
    app.querySelectorAll(".map-pin").forEach(btn=>{
      btn.onclick = ()=>{
        const u = PE.units.find(x=>x.id===btn.dataset.u);
        const pics = u.id==="u1" ? PE.visuals.history
          : u.id==="u5" ? PE.visuals.rules
          : PE.skills.filter(s=>s.unit===u.id).map(s=>({img:PE.visuals[s.id].hero, cap:s.title}));
        const pop = $("#mapPop");
        pop.hidden = false;
        pop.innerHTML = `<div class="map-pop-card">
          <button type="button" class="map-pop-x" id="mapPopX">إغلاق</button>
          <h2>${u.title}</h2>
          <div class="step-grid mini">${pics.slice(0,4).map(st=>`<figure class="step-fig"><img src="assets/art/${st.img}" alt=""><figcaption>${st.cap||""}</figcaption></figure>`).join("")}</div>
          <div class="actions"><a class="btn" href="#unit/${u.id}">فتح الدرس</a><a class="btn ghost" href="#book/${u.pages[0]}">صفحة الكتاب</a></div>
        </div>`;
        $("#mapPopX").onclick=()=>{ pop.hidden=true; };
      };
    });
  }

  /* ---------- WORKSHEETS ---------- */
  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  function prepWorksheet(w){
    if(w.type==="mcq"){
      return w.items.map(it => {
        const opts = it.opts.map((t,i)=>({t,i}));
        const sh = shuffle(opts);
        return {q:it.q, opts:sh, a: it.a, correctText: it.opts[it.a]};
      });
    }
    if(w.type==="tf") return w.items.slice();
    if(w.type==="match"){
      const rights = shuffle(w.items.map(it=>it.a));
      return {pairs:w.items, bank:rights};
    }
    return w.items.slice();
  }

  function renderWorksheets(id){
    setBrand("أوراق العمل", "ثانوية سلوى — نظام المسارات");
    renderNav("worksheets");
    if(!id){
      app.innerHTML = `
        <div class="page-wrap">
          <div class="panel">
            <div class="kicker">للطباعة أو الحل على الشاشة</div>
            <h1>أوراق العمل</h1>
            <p>كل ورقة تظهر بنسختين في صفحة A4 واحدة وبينهما خط القص. الخيارات تُبعثر تلقائيًا.</p>
            <div class="ws-list">
              ${PE.worksheets.map(w => `
                <a class="card" href="#worksheets/${w.id}">
                  <b>${w.title}</b>
                  <p>من ${w.source}</p>
                </a>`).join("")}
            </div>
          </div>
        </div>`;
      return;
    }
    const w = PE.worksheets.find(x=>x.id===id) || PE.worksheets[0];
    const data = prepWorksheet(w);
    const copy = (suffix) => renderWsCopy(w, data, suffix);
    app.innerHTML = `
      <div class="page-wrap plain">
        <div class="ws-toolbar no-print">
            <button class="btn" type="button" onclick="window.print()">طباعة الورقة</button>
            <a class="btn ghost" href="#worksheets">كل الأوراق</a>
        </div>
        <div class="ws-sheet">
          ${copy("أ")}
          <div class="cut-line">✂ خط القص</div>
          ${copy("ب")}
        </div>
      </div>`;
    bindWs(w, data);
  }

  function renderWsCopy(w, data, suffix){
    const head = `
      <div class="ws-head">
        <img src="assets/img/logo.png" alt="شعار ثانوية سلوى">
        <div>
          <b>ثانوية سلوى — نظام المسارات</b><br>
          <span>${w.title} · ${w.source}</span>
        </div>
      </div>
      <div class="ws-fields">
        الاسم: <span></span>
        الصف: <span></span>
        التاريخ: <span></span>
      </div>`;
    let body = "";
    const visRow = `<div class="ws-vis">${(PE.visuals.rules||[]).slice(0,0).map(()=>"").join("")}</div>`;
    if(w.type==="mcq"){
      body = `<div class="ws-vis">
        <img src="assets/art/seq/hist-1.jpg" alt="">
        <img src="assets/art/seq/hist-3.jpg" alt="">
      </div>` + data.map((it,i)=>`
        <p><b>${i+1}.</b> ${it.q}</p>
        <div>${it.opts.map((o,j)=>`<label class="q-opt" data-q="${i}" data-i="${o.i}"><input type="radio" name="q${suffix}${i}"> ${["أ","ب","ج"][j]}) ${o.t}</label>`).join("")}</div>
      `).join("");
    } else if(w.type==="tf"){
      body = `<div class="ws-vis">
        <img src="assets/art/seq/ready-3.jpg" alt="">
        <img src="assets/art/seq/block-4.jpg" alt="">
        <img src="assets/art/seq/defense-3.jpg" alt="">
      </div>` + data.map((it,i)=>`
        <p><b>${i+1}.</b> ${it.q}
          <label><input type="radio" name="tf${suffix}${i}" data-q="${i}" data-v="1"> صح</label>
          <label><input type="radio" name="tf${suffix}${i}" data-q="${i}" data-v="0"> خطأ</label>
        </p>`).join("");
    } else if(w.type==="match"){
      const skillImgs = { "وقفة الاستعداد":"seq/ready-3.jpg", "الاستقبال من أسفل بالساعدين":"seq/receive-4.jpg",
        "التمرير من أعلى (الإعداد)":"seq/set-3.jpg", "الإرسال من أسفل":"seq/serve_under-3.jpg",
        "الإرسال من أعلى":"seq/serve_over-4.jpg", "الضربة الهجومية من المنطقة (الأمامية - الخلفية)":"seq/spike-3.jpg",
        "حائط الصد":"seq/block-4.jpg", "الدفاع عن الملعب":"seq/defense-3.jpg" };
      body = `<p>صِل كل صورة بمهارتها (الخيارات مبعثرة):</p>` +
        data.pairs.map((it,i)=>{
          const src = skillImgs[it.q] || skillImgs[it.a] || "seq/ready-3.jpg";
          return `<p class="ws-match-row"><img src="assets/art/${src}" alt=""><b>${i+1}.</b> ${it.q} …………</p>`;
        }).join("") +
        `<p><b>بنك الكلمات:</b> ${data.bank.map(x=>`«${x}»`).join(" — ")}</p>`;
    } else {
      body = `<div class="ws-vis">
        <img src="assets/art/seq/pos-6.jpg" alt="">
        <img src="assets/art/seq/pos-rot.jpg" alt="">
      </div>` + data.map((it,i)=>`<p><b>${i+1}.</b> ${it.q} <span style="border-bottom:1px dotted #333;min-width:160px;display:inline-block"></span></p>`).join("");
    }
    return `<section class="ws-copy" data-copy="${suffix}">${head}${body}
      <p class="muted" style="font-size:13px;margin-top:8px">إعداد: أ. بروج م. شعيب — ثانوية سلوى - نظام المسارات</p>
    </section>`;
  }

  function bindWs(w, data){
    if(w.type==="mcq"){
      $$(".q-opt").forEach(el=>{
        el.onclick = () => {
          const q = +el.dataset.q, i = +el.dataset.i;
          const group = $$(`.q-opt[data-q="${q}"]`, el.closest(".ws-copy"));
          group.forEach(g=>g.classList.remove("ok","no"));
          el.classList.add(i===data[q].a ? "ok":"no");
        };
      });
    }
  }

  /* ---------- ROUTER ---------- */
  function route(){
    const {page, rest} = parseHash();
    if(page==="home" || page===""){ renderHome(); return; }
    if(page==="unit"){ renderUnit(rest[0]); return; }
    if(page==="book"){ renderBook(rest[0]); return; }
    if(page==="lessons"){ renderLessons(); return; }
    if(page==="maps"){ renderMaps(); return; }
    if(page==="worksheets"){ renderWorksheets(rest[0]); return; }
    if(page==="sim"){
      setBrand("محاكاة مباراة الكرة الطائرة", "التربية البدنية — نظام المسارات");
      renderNav("sim","sim");
      const mode = rest[0] || "full";
      if(window.PESim) PESim.mount(app, mode);
      return;
    }
    if(page==="games"){
      setBrand("الألعاب والاختبارات", "التربية البدنية — نظام المسارات");
      renderNav("games");
      if(window.PEGames) PEGames.mount(app, rest[0]);
      return;
    }
    renderHome();
  }


  /* ---------- PRELOADER 00 -> 25 ---------- */
  (function(){
    const el = document.getElementById("awLoader");
    const num = document.getElementById("awLoaderNum");
    const bar = document.getElementById("awLoaderBar");
    if(!el) return;
    if(sessionStorage.getItem("pe_salwa_loaded")){ el.remove(); return; }
    let n = 0;
    const timer = setInterval(() => {
      n++;
      if(num) num.textContent = String(n).padStart(2, "0");
      if(bar) bar.style.width = (n / 25 * 100) + "%";
      if(n >= 25){
        clearInterval(timer);
        sessionStorage.setItem("pe_salwa_loaded", "1");
        setTimeout(() => el.classList.add("hide"), 150);
        setTimeout(() => el.remove(), 950);
      }
    }, 32);
  })();

  window.addEventListener("hashchange", route);
  if(!location.hash) location.hash = "#home";
  else route();
})();
/* الجوال: عند التنقل بين الصفحات ارجع لأعلى الصفحة لأن التمرير صار على الصفحة نفسها */
window.addEventListener("hashchange", function(){ if(window.innerWidth <= 860) window.scrollTo(0,0); });
