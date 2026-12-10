/* ============ Scroll agents ============ */
(function(){
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const TYPE_SEL = ".hero h1, .s-head h2, .contact h2, .pbody h3, .xp-item h3, .edu-card h3, .quote, .skcol h3, .goals h3";
  const WIPE_SEL = ".eyebrow, .hero .sub, .lede, .s-head p, .about-copy p, .facts .row, .pbody p, .pbody .ul-dash, .pbody .tags, .xp-item p, .xp-item .tags, .kv, .edu-card .sk, .skcol .desc, .skgroup, .track-row, .goals .ul-dash, .cloud span, .obj h3, .obj .ul-dash, .attrs, .taglines div, .phil-grid p, .contact p, .c-card, .strip>div, .legend, .roles-row";
  const COLORS = ["#3ccf91","#f4c542","#b48cff","#ff8a3d","#3d8bff","#ff5fa2","#5fe1ff","#f2f1ee","#ff5a1f","#9dff6a","#ffb3d1","#7c6bff","#ffd86b","#2ee6c5","#ff7a7a","#a8c7ff","#e98bff","#c6ff3d","#ffa94d","#66b2ff","#ff9ecf","#8affc1","#d9b8ff","#fff27a"];
  const small = innerWidth < 700;
  const HEADER = 80;
  const layer = document.createElement("div"); layer.className = "agents"; layer.setAttribute("aria-hidden","true");
  document.body.appendChild(layer);

  const agents = COLORS.slice(0, small ? 12 : COLORS.length).map(c=>{
    const el = document.createElement("div"); el.className = "agent";
    el.innerHTML = `<svg viewBox="0 0 18 18"><path d="M2 1.5l5.6 15 2.3-6.4 6.4-2.3z" fill="${c}" stroke="#07070b" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
    layer.appendChild(el);
    const x = Math.random()*innerWidth, y = Math.random()*innerHeight;
    return {el, x, y, tx:x, ty:y, job:null, hx:Math.random(), hy:Math.random(), seed:Math.random()*100, next:0};
  });

  function splitChars(el){
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes=[], chars=[];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n=>{
      const f = document.createDocumentFragment();
      for (const ch of n.textContent){
        if (/\s/.test(ch)){ f.appendChild(document.createTextNode(ch)); continue; }
        const s = document.createElement("span"); s.className="ch"; s.textContent=ch; f.appendChild(s); chars.push(s);
      }
      n.parentNode.replaceChild(f, n);
    });
    return chars;
  }

  const items = [];
  document.querySelectorAll(TYPE_SEL).forEach(el=>{ el.classList.add("pend-t"); items.push({el, mode:"type", chars:splitChars(el), state:"hidden"}); });
  document.querySelectorAll(WIPE_SEL).forEach(el=>{
    if (el.closest(".pend-t") || items.some(it=>it.el.contains(el) && it.el!==el)) return;
    el.classList.add("pend-w"); items.push({el, mode:"wipe", state:"hidden"});
  });

  const setClip = (el,v)=>{ el.style.clipPath = el.style.webkitClipPath = v; };
  function show(it){
    it.state = "shown";
    if (it.mode==="type"){ it.chars.forEach(c=>{ c.classList.add("on"); c.classList.remove("caret"); }); it.el.classList.remove("pend-t"); }
    else { setClip(it.el,""); it.el.classList.remove("pend-w"); }
  }
  function hide(it){
    it.state = "hidden";
    if (it.mode==="type"){ it.chars.forEach(c=>c.classList.remove("on","caret")); it.el.classList.add("pend-t"); }
    else { setClip(it.el,""); it.el.classList.add("pend-w"); }
  }

  const queue = [];
  function scan(now){
    const line = innerHeight*0.9;
    for (const it of items){
      if (it.state==="busy" || it.state==="queued") continue;
      const r = it.el.getBoundingClientRect();
      if (it.state==="hidden"){
        if (r.top < line && r.bottom > HEADER){ it.state="queued"; queue.push({it, dir:"in", t:now}); }
      } else if (it.state==="shown"){
        if (r.bottom < 0 || r.top > innerHeight) hide(it);
        else if (r.top > line){ it.state="queued"; queue.push({it, dir:"out", t:now}); }
      }
    }
  }

  function makeBox(){
    const b = document.createElement("div"); b.className="sbox";
    b.innerHTML = "<i></i><i></i><i></i><i></i><b></b>"; layer.appendChild(b); return b;
  }
  function dropBox(j){ if (!j.box) return; const b=j.box; b.style.opacity="0"; setTimeout(()=>b.remove(),400); j.box=null; }

  function dispatch(now){
    const line = innerHeight*0.9;
    for (let i=queue.length-1;i>=0;i--){
      const q = queue[i], it = q.it, r = it.el.getBoundingClientRect();
      const off = r.bottom < 0 || r.top > innerHeight;
      let drop = false;
      if (off){ hide(it); drop = true; }
      else if (q.dir==="in" && (r.bottom < HEADER || r.top > line)){ hide(it); drop = true; }
      else if (q.dir==="out" && r.top < line){ it.state="shown"; drop = true; }
      else if (now - q.t > 2600){ q.dir==="in" ? show(it) : hide(it); drop = true; }
      if (drop) queue.splice(i,1);
    }
    while (queue.length){
      const free = agents.filter(a=>!a.job); if (!free.length) break;
      const q = queue.shift(), r = q.it.el.getBoundingClientRect();
      const px = q.dir==="in" ? r.left : r.right, py = q.dir==="in" ? r.top : r.bottom;
      free.sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py));
      q.it.state = "busy";
      free[0].job = {it:q.it, dir:q.dir, phase:"travel", t0:now, box:null, bp:0};
    }
  }

  function step(a, now){
    const j = a.job;
    if (!j){
      if (now > a.next){ a.hx = .06 + Math.random()*.88; a.hy = .1 + Math.random()*.82; a.next = now + 2500 + Math.random()*3000; }
      a.tx = a.hx*innerWidth + Math.sin(now/900 + a.seed)*22;
      a.ty = a.hy*innerHeight + Math.cos(now/1100 + a.seed)*18;
      return .04;
    }
    const it = j.it, r = it.el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight){ hide(it); dropBox(j); a.job=null; a.next=0; return .1; }
    const W = r.width+10, H = r.height+10, x0 = r.left-5, y0 = r.top-5;
    if (j.box){
      const bw = W*j.bp, bh = H*j.bp;
      j.box.style.transform = `translate(${x0}px,${y0}px)`;
      j.box.style.width = bw+"px"; j.box.style.height = bh+"px";
      j.tag.textContent = `${Math.round(bw)} × ${Math.round(bh)}`;
    }
    const n = it.mode==="type" ? it.chars.length : 0;
    const revealDur = it.mode==="type" ? Math.min(1500, Math.max(350, n*38)) : Math.min(1100, 380 + r.width*.9);
    const drawDur = Math.min(950, 380 + Math.hypot(W,H)*0.55);
    const k = j.dir==="in" ? 1 : 0.6;

    if (j.phase==="travel"){
      if (j.dir==="in"){ a.tx = x0; a.ty = y0; } else { a.tx = x0+W; a.ty = y0+H; }
      if (Math.hypot(a.tx-a.x, a.ty-a.y) < 8 || now - j.t0 > 900){
        j.box = makeBox(); j.tag = j.box.querySelector("b"); j.t0 = now;
        if (j.dir==="in"){ j.phase="draw"; j.bp=0; }
        else {
          j.phase="select"; j.bp=1;
          if (it.mode==="type"){ it.chars.forEach(c=>c.classList.add("on")); it.el.classList.add("pend-t"); }
        }
      }
      return .17;
    }
    if (j.phase==="draw" || j.phase==="undraw"){
      const t = Math.min(1, (now - j.t0)/(drawDur*k));
      const e = 1 - Math.pow(1-t, 3);
      j.bp = j.phase==="draw" ? e : 1 - e;
      a.tx = x0 + W*j.bp; a.ty = y0 + H*j.bp;
      if (t >= 1){
        if (j.phase==="draw"){ j.phase="select"; j.t0=now; }
        else { hide(it); dropBox(j); a.job=null; a.next=0; }
      }
      return .45;
    }
    if (j.phase==="select"){
      if (j.dir==="in"){ a.tx = r.left + 6; a.ty = r.top + r.height*.5; }
      if (now - j.t0 > 140*k){ j.phase="reveal"; j.t0=now; j.shown = j.dir==="in" ? 0 : n; }
      return .2;
    }
    if (j.phase==="reveal"){
      const p = Math.min(1, (now - j.t0)/(revealDur*k));
      const q = j.dir==="in" ? p : 1 - p;
      if (it.mode==="type"){
        const want = Math.ceil(q*n);
        if (want > j.shown) for (let i=j.shown;i<want;i++) it.chars[i].classList.add("on");
        else for (let i=want;i<j.shown;i++) it.chars[i].classList.remove("on");
        it.chars.forEach(c=>c.classList.remove("caret"));
        if (want>0){
          const c = it.chars[want-1]; c.classList.add("caret");
          const cr = c.getBoundingClientRect(); a.tx = cr.right + 2; a.ty = cr.bottom - cr.height*.35;
        } else { a.tx = r.left; a.ty = r.top + r.height*.5; }
        j.shown = want;
      } else {
        setClip(it.el, `inset(-4px ${(100 - q*100).toFixed(2)}% -4px -4px)`);
        a.tx = r.left + r.width*q; a.ty = r.top + r.height*(.5 + .25*Math.sin(q*9));
      }
      if (p>=1){
        if (j.dir==="in"){ show(it); it.state="busy"; j.phase="hold"; j.t0=now; }
        else { it.chars && it.chars.forEach(c=>c.classList.remove("caret")); j.phase="undraw"; j.t0=now; }
      }
      return .28;
    }
    if (j.phase==="hold"){
      if (now - j.t0 > 260){ it.state="shown"; dropBox(j); a.job=null; a.next=0; }
      return .1;
    }
    return .1;
  }

  let frame = 0;
  function loop(now){
    if (frame++ % 4 === 0) scan(now);
    dispatch(now);
    agents.forEach(a=>{
      const kk = step(a, now);
      a.x += (a.tx - a.x)*kk; a.y += (a.ty - a.y)*kk;
      a.el.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`;
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
