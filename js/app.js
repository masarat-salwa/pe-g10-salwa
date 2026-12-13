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

/* تطبيق مخزن المعدات الرياضية — ثانوية سلوى */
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
    {hash:"#worksheets", label:"أوراق العمل"}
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

  /* ---------- HOME (Sunny Gym + Scrollytelling Editorial) ---------- */
  let homeScrollFn = null;
  function renderHome(){
    if(homeScrollFn){ app.removeEventListener("scroll", homeScrollFn); homeScrollFn = null; }
    setBrand("التربية البدنية PE101 — الكرة الطائرة", "ثانوية سلوى — نظام المسارات");
    renderNav("home");
    const rallyStages = [
      {n:"01", en:"SERVE", title:"الإرسال", desc:"بدء التداول من خلف خط النهاية خلال 8 ثوانٍ من صافرة الحكم الأول.", img:"assets/art/seq/serve_over-4.jpg", unit:"u3", score:"24 — 23"},
      {n:"02", en:"RECEIVE", title:"الاستقبال من أسفل", desc:"امتصاص سرعة الكرة بالساعدين المتلاصقين وتوجيهها نحو المُعدّة.", img:"assets/art/seq/receive-4.jpg", unit:"u2", score:"24 — 23"},
      {n:"03", en:"SET", title:"الإعداد (التمرير من أعلى)", desc:"تشكيل مثلث الإبهامين والسبابتين فوق الجبهة لتهيئة الهجوم بدقة.", img:"assets/art/seq/set-3.jpg", unit:"u2", score:"24 — 23"},
      {n:"04", en:"ATTACK", title:"الضرب الساحق", desc:"الاقتراب بثلاث خطوات، الارتقاء العمودي، وضرب الكرة في أعلى نقطة.", img:"assets/art/seq/spike-3.jpg", unit:"u3", score:"25 — 23"},
      {n:"05", en:"BLOCK & POINT", title:"حائط الصد وحسم النقطة", desc:"اعتراض الهجمة فوق الحافة العليا للشبكة دون لمسها وحسم الشوط.", img:"assets/art/seq/block-4.jpg", unit:"u4", score:"26 — 23"}
    ];
    const principles = [
      {title:"لا تدع الكرة تسقط", desc:"وقفة الاستعداد المنخفضة والدفاع بالساعدين هما أساس استمرار اللعب.", img:"assets/art/seq/defense-3.jpg", cap:"الدفاع عن الملعب — ص 27"},
      {title:"ثلاث لمسات، فريق واحد", desc:"استقبال متقن، إعداد دقيق أمام الجبهة، ثم ضربة هجومية حاسمة.", img:"assets/art/seq/set-3.jpg", cap:"التمرير من أعلى (الإعداد) — ص 22"},
      {title:"اللعب فوق الشبكة", desc:"حائط الصد والضرب الساحق يصنعان الفارق في نقاط الحسم.", img:"assets/art/seq/block-4.jpg", cap:"حائط الصد — ص 26"}
    ];
    const unitThumbs = {u1:"seq/hist-3.jpg", u2:"seq/ready-3.jpg", u3:"seq/spike-3.jpg", u4:"seq/block-4.jpg", u5:"seq/pos-6.jpg"};

    app.innerHTML = `
      <div class="aw-page">
        <!-- 1. مخزن المعدات الرياضية المشمس التفاعلي -->
        <section class="home aw-hero-gym">
          <img class="home-bg" src="assets/art/home.jpg" alt="مخزن المعدات الرياضية المشمس">
          <div class="hotspots">
            ${PE.units.map(u => `
              <a class="hotspot" href="#unit/${u.id}" style="left:${u.x};top:${u.y}">
                <span>${u.title}</span>
                <span class="num">${u.num}</span>
                <i class="pin" style="left:70%;top:100%;margin-top:6px"></i>
              </a>`).join("")}
          </div>
          <div class="aw-hero-dock">
            <div class="aw-dock-info">
              <span class="aw-tag">دليل الكرة الطائرة · يعمل 100% دون إنترنت</span>
              <h1>التربية البدنية PE101 — الكرة الطائرة</h1>
              <p>اضغط على أي محطة في المخزن أعلاه، أو مرّر للأسفل لاستعراض تشريح الهجمة والمهارات.</p>
            </div>
            <div class="aw-dock-actions">
              <a class="btn" href="#book/19">الكتاب التفاعلي (31 ص)</a>
              <a class="btn orange" href="#sim">محاكاة المباراة</a>
              <a class="btn ghost" href="#games">الألعاب</a>
              <a class="btn ghost" href="#worksheets">أوراق العمل</a>
            </div>
          </div>
        </section>

        <!-- 2. مبادئ اللعبة التفاعلية -->
        <section class="aw-sec">
          <div class="aw-container aw-ed-grid">
            <div class="aw-ed-list" id="awEdList">
              <div class="kicker">أساسيات اللعب الجماعي</div>
              <h2>ثلاث لمسات، ستة لاعبين، فريق واحد</h2>
              ${principles.map((p,i)=>`
                <div class="aw-ed-card ${i===0?"active":""}" data-i="${i}">
                  <b>${p.title}</b>
                  <p>${p.desc}</p>
                </div>`).join("")}
            </div>
            <figure class="aw-ed-fig">
              <img id="awEdImg" src="${principles[0].img}" alt="${principles[0].title}">
              <figcaption id="awEdCap">${principles[0].cap}</figcaption>
            </figure>
          </div>
        </section>

        <!-- 3. تشريح الهجمة بالتمرير (Scrollytelling) -->
        <section class="aw-rally-wrap" id="awRallyWrap">
          <div class="aw-rally-pin">
            <div class="aw-container aw-rally-top">
              <div>
                <div class="kicker">مرّر للأسفل لتتبع مسار الكرة</div>
                <h2>تشريح الهجمة (5 مراحل)</h2>
              </div>
              <div class="aw-scoreboard">
                <span class="team s">سلوى</span>
                <b id="awRallyScore">24 — 23</b>
                <span class="team h">حولي</span>
                <small id="awRallyCounter">01 / 05</small>
              </div>
            </div>
            <div class="aw-rally-track" id="awRallyTrack">
              ${rallyStages.map(st=>`
                <article class="aw-rally-card">
                  <div class="aw-rc-media">
                    <img src="${st.img}" alt="${st.title}">
                    <span class="aw-rc-badge">${st.n} · ${st.en}</span>
                  </div>
                  <div class="aw-rc-body">
                    <h3>${st.title}</h3>
                    <p>${st.desc}</p>
                    <a class="btn ghost" href="#unit/${st.unit}">شرح المهارة من الكتاب ←</a>
                  </div>
                </article>`).join("")}
            </div>
          </div>
        </section>

        <!-- 4. وحدات المنهج الخمس -->
        <section class="aw-sec aw-alt-bg">
          <div class="aw-container">
            <div class="kicker">منهج التربية البدنية PE 101</div>
            <h2>وحدات الكرة الطائرة الخمس</h2>
            <div class="grid-cards">
              ${PE.units.map(u=>`
                <a class="card vis-card" href="#unit/${u.id}">
                  <img class="card-thumb" src="assets/art/${unitThumbs[u.id]}" alt="${u.title}">
                  <span class="kicker">الوحدة ${u.num}</span>
                  <b>${u.title}</b>
                  <p>صفحات الكتاب: ${u.pages.join("، ")}</p>
                </a>`).join("")}
            </div>
          </div>
        </section>

        <!-- 5. أرقام الملعب والختام -->
        <section class="aw-sec aw-finale-light">
          <div class="aw-container">
            <div class="aw-stats-row">
              <div class="aw-stat-box"><b>18 × 9 م</b><span>أبعاد ملعب الكرة الطائرة</span></div>
              <div class="aw-stat-box"><b>2.24 م</b><span>ارتفاع الشبكة للسيدات</span></div>
              <div class="aw-stat-box"><b>8 ثوانٍ</b><span>الزمن المسموح لتنفيذ الإرسال</span></div>
              <div class="aw-stat-box"><b>25 نقطة</b><span>للفوز بالشوط بفارق نقطتين</span></div>
            </div>
            <div class="aw-finale-banner">
              <img src="assets/art/sprites/salwa_spike.png" alt="لاعبة ثانوية سلوى" class="aw-mascot">
              <div>
                <h2>جاهزة للتطبيق العملي والاختبار؟</h2>
                <p>استكشف الخريطة التفاعلية للملعب، نافس في محاكاة المباراة، أو اطبع أوراق العمل مباشرة.</p>
                <div class="actions">
                  <a class="btn" href="#maps">الخريطة التفاعلية</a>
                  <a class="btn orange" href="#sim">ابدأ المحاكاة</a>
                  <a class="btn ghost" href="#lessons">فهرس الدروس</a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>`;

    /* تفاعل قائمة المبادئ */
    const edImg = $("#awEdImg", app), edCap = $("#awEdCap", app);
    $$("#awEdList .aw-ed-card", app).forEach(card => {
      const show = () => {
        $$("#awEdList .aw-ed-card", app).forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        const p = principles[+card.dataset.i];
        edImg.src = p.img; edCap.textContent = p.cap;
      };
      card.addEventListener("mouseenter", show);
      card.addEventListener("click", show);
    });

    /* تحريك المسار الأفقي مع التمرير داخل #app */
    const wrap = $("#awRallyWrap", app);
    const track = $("#awRallyTrack", app);
    const scoreEl = $("#awRallyScore", app);
    const countEl = $("#awRallyCounter", app);
    homeScrollFn = () => {
      if(window.innerWidth <= 860 || !wrap || !track) return;
      const appRect = app.getBoundingClientRect();
      const wrapRect = wrap.getBoundingClientRect();
      const relTop = wrapRect.top - appRect.top;
      const total = wrap.offsetHeight - app.clientHeight;
      if(total <= 0) return;
      const prog = Math.max(0, Math.min(1, -relTop / total));
      const maxShift = Math.max(0, track.scrollWidth - app.clientWidth + 48);
      track.style.transform = `translate3d(${prog * maxShift}px, 0, 0)`;
      const idx = Math.min(4, Math.floor(prog * 5));
      if(scoreEl) scoreEl.textContent = rallyStages[idx].score;
      if(countEl) countEl.textContent = `0${idx+1} / 05`;
    };
    app.addEventListener("scroll", homeScrollFn, {passive:true});
    homeScrollFn();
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
          <div class="kicker">الوحدة ${u.num} · الدليل التعليمي للكرة الطائرة</div>
          <h1>${u.title}</h1>
          <p class="muted">من كتاب التربية البدنية PE 101 — الصفحات ${u.pages.join("، ")}</p>
          ${body}
          <div class="actions">
            ${pageBtns}
            <a class="btn ghost" href="#maps">الخريطة التفاعلية</a>
            <a class="btn ghost" href="#home">عودة للمخزن</a>
          </div>
        </div>
      </div>`;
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
    return `
      <article class="skill-lesson" id="sk-${s.id}">
        <h2>${s.n}. ${s.title} <span class="muted">ص ${s.page}</span></h2>
        <div class="step-grid">
          ${(v.steps||[]).map((st,i)=>`
            <figure class="step-fig">
              <img src="assets/art/${st.img}" alt="${st.cap}">
              <figcaption><span class="step-n">${i+1}</span> ${st.cap}</figcaption>
            </figure>`).join("")}
        </div>
        <div class="err-list">${s.errors.map(x=>`<span class="err-chip">× ${x}</span>`).join("")}</div>
        <details class="book-text">
          <summary>النص من الكتاب</summary>
          <p><b>مفهوم المهارة:</b> ${s.concept}</p>
          <h3>أهمية المهارة</h3>
          <ul>${s.importance.map(x=>`<li>${x}</li>`).join("")}</ul>
          <h3>الخطوات الفنية</h3>
          <ol>${s.steps.map(x=>`<li>${x}</li>`).join("")}</ol>
          <p><b>التسلسل:</b> ${s.sequence}</p>
          <div class="tip"><b>تذكّر:</b> ${s.tip}</div>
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
          <div class="kicker">خريطة الوحدات</div>
          <h1>تجوّل في الملعب التعليمي</h1>
          <p>اضغط على المحطة لفتح درس الوحدة وصفحات الكتاب.</p>
          <div class="map-view">
            <img class="bg" src="assets/art/maps.jpg" alt="خريطة الملعب التعليمي">
            ${pins.map((p,i) => {
              const u = PE.units[i];
              return `<button type="button" class="map-pin" data-u="${u.id}" style="left:${p.left};top:${p.top}"><span>${u.title}</span><span class="num">${u.num}</span></button>`;
            }).join("")}
          </div>
          <div class="map-pop" id="mapPop" hidden></div>
          <div class="actions"><a class="btn ghost" href="#home">عودة للمخزن</a></div>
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
