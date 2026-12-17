/* مشغّل الحركة مع التمرير — الإطارات تُحمَّل عند الاقتراب فقط، ويُحتفظ بعدد قليل من الصور المفكوكة في الذاكرة (مناسب للسبورة محدودة الذاكرة) */
(function(){
  "use strict";
  const DATA = window.PE_SCRUB || {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAXKEEP = 10;
  let players = [];

  function scrollerOf(el){
    let n = el.parentElement;
    while(n && n !== document.body && n !== document.documentElement){
      const oy = getComputedStyle(n).overflowY;
      if((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) return n;
      n = n.parentElement;
    }
    return null; // الصفحة نفسها
  }
  function viewTop(sc){ return sc ? sc.getBoundingClientRect().top : 0; }
  function viewH(sc){ return sc ? sc.clientHeight : innerHeight; }
  function getY(sc){ return sc ? sc.scrollTop : scrollY; }
  function setY(sc, y){ if(sc) sc.scrollTop = y; else scrollTo(0, y); }
  const listens = new WeakSet();

  function esc(s){ return String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }

  function html(id, title){
    const d = DATA[id]; if(!d) return "";
    const chips = d.phases.map((p,k) => (k?'<span class="pe-scrub-arrow" aria-hidden="true">←</span>':'') + '<span class="pe-scrub-ph" data-p="'+k+'">'+esc(p.name)+'</span>').join("");
    return '<div class="pe-scrub" data-scrub="'+id+'" aria-label="حركة '+esc(title)+' مع التمرير">' +
      '<div class="pe-scrub-stage">' +
        '<figure class="pe-scrub-pic">' +
          '<img class="pe-scrub-poster" src="assets/scrub/'+id+'/f00.webp" alt="حركة '+esc(title)+' خطوة خطوة" width="1440" height="1440" decoding="async">' +
          '<canvas width="1440" height="1440" role="img" aria-label="لاعبة تؤدي '+esc(title)+'"></canvas>' +
          '<span class="pe-scrub-badge">'+esc(d.phases[0].name)+'</span>' +
        '</figure>' +
        '<div class="pe-scrub-panel">' +
          '<div class="pe-scrub-phases">'+chips+'</div>' +
          '<div class="pe-scrub-card" aria-live="polite"><h3>'+esc(d.phases[0].t)+'</h3><p>'+esc(d.phases[0].p)+'</p></div>' +
          '<div class="pe-scrub-bar" aria-hidden="true"><i></i></div>' +
          '<div class="pe-scrub-ctrls">' +
            '<button class="btn pe-scrub-play" type="button">▶ شغّل الحركة</button>' +
            '<button class="btn ghost pe-scrub-replay" type="button">↺ أعد من البداية</button>' +
            '<span class="pe-scrub-hint">مرّر للأسفل لتشاهد الحركة، ومرّر للأعلى لترجعها.</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function Player(el){
    this.el = el; this.id = el.dataset.scrub; this.d = DATA[this.id]; this.N = this.d.n;
    this.cv = el.querySelector("canvas"); this.ctx = this.cv.getContext("2d");
    this.poster = el.querySelector(".pe-scrub-poster");
    this.badge = el.querySelector(".pe-scrub-badge");
    this.cardT = el.querySelector(".pe-scrub-card h3"); this.cardP = el.querySelector(".pe-scrub-card p");
    this.phs = [...el.querySelectorAll(".pe-scrub-ph")];
    this.bar = el.querySelector(".pe-scrub-bar i");
    this.playBtn = el.querySelector(".pe-scrub-play");
    this.imgs = new Array(this.N); this.started = false; this.pos = 0; this.phase = -1; this.playing = false; this.raf = 0; this.tick = false;
    this.want = 0;
  }
  Player.prototype.src = function(i){ return "assets/scrub/"+this.id+"/f"+String(i).padStart(2,"0")+".webp"; };
  Player.prototype.load = function(i){
    if(i < 0 || i >= this.N) return null;
    let im = this.imgs[i];
    if(im){ im._t = performance.now(); return im; }
    im = new Image(); im.decoding = "async"; im._t = performance.now();
    im.onload = () => { this.trim(); this.redrawSoon(); };
    im.src = this.src(i);
    this.imgs[i] = im;
    return im;
  };
  Player.prototype.trim = function(){
    const kept = [];
    for(let i=0;i<this.N;i++) if(this.imgs[i]) kept.push(i);
    if(kept.length <= MAXKEEP) return;
    const c = Math.round(this.want*(this.N-1));
    kept.sort((a,b) => Math.abs(b-c) - Math.abs(a-c));
    while(kept.length > MAXKEEP){ const k = kept.shift(); if(Math.abs(k-c) <= 2) break; const im = this.imgs[k]; if(im && !im.complete) continue; if(im){ im.onload = null; } this.imgs[k] = null; }
  };
  Player.prototype.start = function(){
    if(this.started) return; this.started = true;
    this.load(0);
    // تحميل تدريجي بالترتيب حتى لا يزدحم الاتصال
    let i = 1; const self = this;
    (function next(){ if(i >= self.N) return; const k = i++; const im = self.load(k); if(im && !im.complete){ im.addEventListener("load", next, {once:true}); im.addEventListener("error", next, {once:true}); } else next(); })();
  };
  Player.prototype.nearest = function(i){
    for(let d=0; d<this.N; d++){ const a=this.imgs[i-d], b=this.imgs[i+d]; if(a && a.complete && a.naturalWidth) return a; if(b && b.complete && b.naturalWidth) return b; }
    return null;
  };
  Player.prototype.draw = function(p){
    const f = p*(this.N-1), i = Math.floor(f), a = f-i;
    this.load(i); this.load(i+1); if(i>0) this.load(i-1); this.load(i+2);
    let A = this.imgs[i]; if(!(A && A.complete && A.naturalWidth)) A = this.nearest(i);
    if(!A) return;
    const ctx = this.ctx, S = this.cv.width;
    ctx.globalAlpha = 1; ctx.drawImage(A, 0, 0, S, S);
    const B = this.imgs[Math.min(i+1, this.N-1)];
    if(B && B !== A && a > 0.02 && B.complete && B.naturalWidth){ ctx.globalAlpha = a; ctx.drawImage(B, 0, 0, S, S); ctx.globalAlpha = 1; }
    if(!this.cv.classList.contains("on")) this.cv.classList.add("on");
  };
  Player.prototype.redrawSoon = function(){ if(!this.tick){ this.tick = true; requestAnimationFrame(() => { this.tick = false; this.draw(this.pos); }); } };
  Player.prototype.setPhase = function(i){
    const ph = this.d.phases; let p = ph.findIndex(x => i <= x.until); if(p < 0) p = ph.length-1;
    if(p === this.phase) return; this.phase = p;
    this.badge.textContent = ph[p].name; this.cardT.textContent = ph[p].t; this.cardP.textContent = ph[p].p;
    this.phs.forEach((e,k) => { e.classList.toggle("on", k===p); e.classList.toggle("done", k<p); });
  };
  Player.prototype.progress = function(){
    const sc = scrollerOf(this.el);
    const r = this.el.getBoundingClientRect();
    const total = r.height - viewH(sc);
    return total > 0 ? Math.min(1, Math.max(0, (viewTop(sc) - r.top)/total)) : 0;
  };
  Player.prototype.update = function(){
    if(!this.el.isConnected) return;
    const r = this.el.getBoundingClientRect();
    if(r.top < innerHeight*2 && r.bottom > -innerHeight) this.start();
    this.bindScroll();
    if(!this.started) return;
    this.pos = this.progress(); this.want = this.pos;
    this.draw(this.pos); this.setPhase(Math.round(this.pos*(this.N-1)));
    this.bar.style.width = (this.pos*100).toFixed(1)+"%";
  };
  Player.prototype.bindScroll = function(){
    const sc = scrollerOf(this.el);
    if(sc && !listens.has(sc)){ listens.add(sc); sc.addEventListener("scroll", onScroll, {passive:true}); }
  };
  Player.prototype.topOf = function(){ const sc = scrollerOf(this.el); return getY(sc) + this.el.getBoundingClientRect().top - viewTop(sc); };
  Player.prototype.stop = function(){ this.playing = false; cancelAnimationFrame(this.raf); this.playBtn.textContent = "▶ شغّل الحركة"; };
  Player.prototype.play = function(){
    if(this.playing){ this.stop(); return; }
    players.forEach(p => { if(p !== this) p.stop(); });
    this.start();
    this.playing = true; this.playBtn.textContent = "⏸ أوقف";
    const sc = scrollerOf(this.el);
    const start = this.topOf(), end = start + this.el.offsetHeight - viewH(sc);
    let from = getY(sc); if(from >= end-2){ from = start; setY(sc, start); }
    const dur = reduce ? 9000 : 6500, t0 = performance.now(), span = end-from, self = this;
    (function step(t){
      if(!self.playing) return;
      const k = Math.min(1, (t-t0)/dur);
      setY(sc, from + span*k);
      if(k < 1) self.raf = requestAnimationFrame(step); else self.stop();
    })(t0);
  };

  let listening = false, queued = false;
  function onScroll(){ if(queued) return; queued = true; requestAnimationFrame(() => { queued = false; players.forEach(p => p.update()); }); }

  function mountAll(root){
    players.forEach(p => p.stop());
    players = [...(root||document).querySelectorAll(".pe-scrub")].map(el => {
      const pl = new Player(el);
      pl.playBtn.addEventListener("click", () => pl.play());
      el.querySelector(".pe-scrub-replay").addEventListener("click", () => { pl.stop(); { const sc = scrollerOf(pl.el); if(sc) sc.scrollTo({top: pl.topOf(), behavior: reduce ? "auto" : "smooth"}); else scrollTo({top: pl.topOf(), behavior: reduce ? "auto" : "smooth"}); } });
      return pl;
    });
    if(players.length && !listening){
      listening = true;
      addEventListener("scroll", onScroll, {passive:true});
      addEventListener("resize", onScroll);
      addEventListener("wheel", () => players.forEach(p => { if(p.playing) p.stop(); }), {passive:true});
      addEventListener("touchstart", () => players.forEach(p => { if(p.playing) p.stop(); }), {passive:true});
    }
    if(players.length && "IntersectionObserver" in window){
      const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting){ const p = players.find(x => x.el === en.target); if(p) p.start(); } }), {rootMargin:"150% 0px"});
      players.forEach(p => io.observe(p.el));
    }
    players.forEach(p => p.update());
  }
  function mountHero(root){
    const fig = (root||document).querySelector(".pe-hero-anim"); if(!fig || fig.offsetParent === null) return;
    const id = fig.dataset.hero, d = DATA[id]; if(!d) return;
    const N = d.n, cv = fig.querySelector("canvas"), ctx = cv.getContext("2d");
    const imgs = new Array(N); let loaded = false, raf = 0, visible = true;
    const src = i => "assets/scrub/"+id+"/f"+String(i).padStart(2,"0")+".webp";
    function loadAll(){
      if(loaded) return; loaded = true;
      let i = 0;
      (function next(){ if(i >= N) return; const k = i++; const im = new Image(); im.decoding = "async";
        im.onload = next; im.onerror = next; im.src = src(k); imgs[k] = im; })();
    }
    function frameAt(i){ const im = imgs[i]; return im && im.complete && im.naturalWidth ? im : null; }
    const t0 = performance.now(), per = 70, hold = 900;
    const cycle = (N-1)*per*2 + hold*2;
    function draw(t){
      raf = 0;
      if(!fig.isConnected) return;
      let x = (t - t0) % cycle, f;
      if(x < hold) f = 0;
      else if(x < hold + (N-1)*per) f = (x - hold)/per;
      else if(x < hold*2 + (N-1)*per) f = N-1;
      else f = (N-1) - (x - hold*2 - (N-1)*per)/per;
      const i = Math.floor(f), a = f - i, A = frameAt(i), B = frameAt(Math.min(i+1, N-1));
      if(A){
        ctx.globalAlpha = 1; ctx.drawImage(A, 0, 0, 720, 720);
        if(B && B !== A && a > 0.02){ ctx.globalAlpha = a; ctx.drawImage(B, 0, 0, 720, 720); ctx.globalAlpha = 1; }
        cv.classList.add("on");
      }
      if(visible && !reduce) raf = requestAnimationFrame(draw);
      else if(visible && reduce && !A) raf = requestAnimationFrame(draw);
    }
    function go(){ loadAll(); if(!raf && visible) raf = requestAnimationFrame(draw); }
    if("IntersectionObserver" in window){
      new IntersectionObserver(es => es.forEach(en => { visible = en.isIntersecting; if(visible) go(); }), {rootMargin:"100px"}).observe(fig);
    }
    go();
  }

  window.PEScrub = { html, mountAll, mountHero, has: id => !!DATA[id], _players: () => players };
})();
