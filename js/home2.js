/* واجهة PE101 الجديدة (نموذج أولي): الكرة تتحرك مع التمرير فوق الملعب — transform فقط + requestAnimationFrame */
(function(){
  "use strict";
  const IW = 1280, IH = 720;
  /* إحداثيات صورة الملعب (0..1).
     البداية: الكرة على أرضية الملعب البعيد (خلف الشبكة)، ثم تُرسل في قوس يعبر فوق الشبكة ويهبط في مقدمة الملعب ثم ترتد ارتدادة صغيرة وتستقر. */
  const A = {g:[0.535,0.612], d:0.031};
  const B = {g:[0.470,0.815], d:0.074};
  const C = {g:[0.515,0.600]};                 // نقطة عبور الكرة فوق الشبكة (على مستوى الشبكة)
  const NET_CLEAR = 0.105;                     // ارتفاع مركز الكرة فوق الحافة العليا للشبكة عند العبور
  const T_LAND = 0.66, T_B1 = 0.78, T_END = 0.87;
  const B1 = {g:[0.450,0.835], h:0.045};

  const lerp = (a,b,t)=>a+(b-a)*t;
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  // الحافة العليا للشبكة
  const netTop = x => 0.345 + (x-0.135)*(0.410-0.345)/(0.875-0.135);
  // الخط الأرضي تحت الشبكة (بين قاعدتي القائمين)
  const netFloor = x => 0.730 + (x-0.135)*(0.637-0.730)/(0.875-0.135);

  let st = null;

  function scrollerOf(el){
    let n = el.parentElement;
    while(n && n !== document.body && n !== document.documentElement){
      const oy = getComputedStyle(n).overflowY;
      if((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) return n;
      n = n.parentElement;
    }
    return null;
  }

  function layout(){
    if(!st) return;
    st.sc = scrollerOf(st.stage);
    let vh;
    if(st.sc){
      vh = st.sc.clientHeight;
    } else {
      const tb = document.querySelector(".topbar");
      const off = tb ? tb.getBoundingClientRect().height : 0;
      const top = st.stage.getBoundingClientRect().top;
      const stuck = st.track.getBoundingClientRect().top < -2;
      vh = stuck ? innerHeight - Math.max(0, top) : innerHeight - off;
    }
    st.stage.style.height = Math.round(vh) + "px";
    const r = st.stage.getBoundingClientRect();
    st.vw = r.width; st.vh = r.height;
    let s = Math.max(st.vw/IW, st.vh/IH);
    st.s = s; st.ox = (st.vw - IW*s)/2; st.oy = (st.vh - IH*s)/2;
    const portrait = st.vw < 861 && st.vh > st.vw*1.25;
    st.stage.classList.toggle("ph2-portrait", portrait);
    if(portrait){
      s = Math.min(s, st.vw/(IW*0.80));
      st.s = s; st.ox = (st.vw - IW*s)/2;
      const ih = IH*s;
      st.oy = Math.max(0, Math.min(st.vh - ih, st.vh*0.62 - 0.38*ih));
    }
    [st.bg, st.net].forEach(im => {
      im.style.width = (IW*s) + "px"; im.style.height = (IH*s) + "px";
      im.style.transform = "translate3d("+st.ox+"px,"+st.oy+"px,0)";
    });
    // موضع عبور الشبكة: عند الخط الواصل بين البداية والهبوط
    const gx = lerp(A.g[0], B.g[0], 0.5);
    st.crossX = gx;
  }
  const px = x => st.ox + x*IW*st.s;
  const py = y => st.oy + y*IH*st.s;

  // منحنى تربيعي
  function bez(p0,p1,p2,t){ const u=1-t; return u*u*p0 + 2*u*t*p1 + t*t*p2; }

  // يعيد: مركز الكرة (بإحداثيات الصورة)، القطر، موضع الظل الأرضي، الارتفاع النسبي
  function ballAt(p){
    if(p <= T_LAND){
      const k = p / T_LAND;
      // خط أرضي من البداية إلى الهبوط
      const g = [lerp(A.g[0],B.g[0],k), lerp(A.g[1],B.g[1],k)];
      const d = lerp(A.d, B.d, k);
      // ارتفاع القوس: يُضبط بحيث يمر مركز الكرة فوق الشبكة عند العبور
      const apexY = netTop(st.crossX || 0.55) - NET_CLEAR;
      const baseMid = lerp(A.g[1],B.g[1],0.5) - lerp(A.d,B.d,0.5)*IW/IH/2;
      const ctrlY = 2*apexY - 0.5*( (A.g[1]-A.d*IW/IH/2) + (B.g[1]-B.d*IW/IH/2) );
      const y0 = A.g[1] - A.d*IW/IH/2, y2 = B.g[1] - B.d*IW/IH/2;
      const cy = bez(y0, ctrlY, y2, k);
      const cx = bez(A.g[0], lerp(A.g[0],B.g[0],0.5), B.g[0], k);
      const groundC = g[1] - d*IW/IH/2;
      const h = Math.max(0, groundC - cy);
      return {c:[cx,cy], d, g, h, k};
    }
    if(p <= T_B1){
      const k = (p - T_LAND)/(T_B1 - T_LAND);
      const g = [lerp(B.g[0],B1.g[0],k), lerp(B.g[1],B1.g[1],k)];
      const d = B.d*1.02;
      const h = 4*B1.h*k*(1-k);
      return {c:[g[0], g[1] - d*IW/IH/2 - h], d, g, h};
    }
    const k = clamp((p - T_B1)/(T_END - T_B1),0,1);
    const g = [lerp(B1.g[0],0.442,k), lerp(B1.g[1],0.843,k)];
    const d = B.d*1.02;
    const h = 4*0.015*k*(1-k);
    return {c:[g[0], g[1] - d*IW/IH/2 - h], d, g, h};
  }

  function render(){
    st.raf = 0;
    if(!st.track.isConnected) return;
    if(!st.sc){ layout(); }
    const tr = st.track.getBoundingClientRect();
    const vt = st.sc ? st.sc.getBoundingClientRect().top : 0;
    const total = st.track.offsetHeight - st.stage.offsetHeight;
    const p = clamp((vt - tr.top)/Math.max(1,total), 0, 1);

    const b = ballAt(p);
    const D = b.d * IW * st.s;
    const cx = px(b.c[0]), cy = py(b.c[1]);
    const gx = px(b.g[0]), gy = py(b.g[1]);

    const rel = clamp(b.h / 0.22, 0, 1);
    const sw = D*1.2*(1 - 0.25*rel), sh = sw*0.28;
    st.shadow.style.width = sw+"px"; st.shadow.style.height = sh+"px";
    st.shadow.style.opacity = String(0.8 - 0.5*rel);
    st.shadow.style.transform = "translate3d("+(gx - sw/2)+"px,"+(gy - sh/2)+"px,0)";

    st.ball.style.width = D+"px"; st.ball.style.height = D+"px";
    st.ball.style.transform = "translate3d("+(cx - D/2)+"px,"+(cy - D/2)+"px,0)";
    const spin = p <= T_LAND ? 520*(p/T_LAND) : 520 + 150*clamp((p-T_LAND)/(T_END-T_LAND),0,1);
    st.ballImg.style.transform = "rotate("+spin.toFixed(1)+"deg)";

    // خلف الشبكة؟ إذا كان موضعها الأرضي أبعد من خط الشبكة
    const behind = b.g[1] < netFloor(b.g[0]) - 0.004;
    st.net.style.opacity = behind ? "1" : "0";
    st.shadow.style.zIndex = behind ? "1" : "3";

    const f = clamp(p/0.14, 0, 1);
    st.copy.style.opacity = String(1 - f);
    st.copy.style.transform = "translate3d(0,"+(-30*f)+"px,0)";
    st.copy.style.pointerEvents = f > .6 ? "none" : "";
    st.hint.style.opacity = String(1 - clamp(p/0.07,0,1));

    const c = clamp((p - 0.86)/0.07, 0, 1);
    st.chap.style.opacity = String(c);
    st.chap.style.transform = "translate3d(0,"+(20*(1-c))+"px,0)";
  }
  function schedule(){ if(st && !st.raf) st.raf = requestAnimationFrame(render); }

  function mount(root){
    const track = (root||document).querySelector(".ph2-track");
    if(!track){ unmount(); return; }
    unmount();
    const stage = track.querySelector(".ph2-stage");
    st = {track, stage, bg: stage.querySelector(".ph2-bg"), net: stage.querySelector(".ph2-net"),
      shadow: stage.querySelector(".ph2-shadow"), ball: stage.querySelector(".ph2-ball"),
      ballImg: stage.querySelector(".ph2-ball img"), copy: stage.querySelector(".ph2-copy"),
      hint: stage.querySelector(".ph2-hint"), chap: stage.querySelector(".ph2-chap"), raf: 0};
    layout();
    st.onScroll = schedule;
    st.onResize = () => { layout(); schedule(); };
    window.addEventListener("scroll", st.onScroll, {passive:true});
    const app = document.getElementById("app");
    if(app) app.addEventListener("scroll", st.onScroll, {passive:true});
    window.addEventListener("resize", st.onResize);
    // التذييل (سطر الخصوصية) قد يغيّر ارتفاع منطقة العرض بعد الرسم: راقب الحجم وأعد القياس
    if("ResizeObserver" in window){
      st.ro = new ResizeObserver(st.onResize);
      st.ro.observe(st.sc || document.documentElement);
      const ft = document.querySelector(".site-footer"); if(ft) st.ro.observe(ft);
    }
    [300, 1200].forEach(ms => setTimeout(() => { if(st) st.onResize(); }, ms));
    render();
  }
  function unmount(){
    if(!st) return;
    window.removeEventListener("scroll", st.onScroll);
    const app = document.getElementById("app");
    if(app) app.removeEventListener("scroll", st.onScroll);
    window.removeEventListener("resize", st.onResize);
    if(st.ro) st.ro.disconnect();
    st = null;
  }
  window.PEHome2 = { mount };
})();
