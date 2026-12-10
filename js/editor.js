/* In-page editor. Open it with the "Edit site" link in the footer, or add #edit to the address.
   Changes are saved in this browser. Use "Copy config" to make them permanent in js/config.js. */
(function(){
  const KEY = "portfolio-edits";
  const FIELDS = [
    ["Identity", [["name","Your real name","text"],["brand","Display name","text"],["initials","Logo letters (2)","text"]]],
    ["Contact", [["email","Email","email"],["github","GitHub URL","url"],["linkedin","LinkedIn URL","url"],["instagram","Instagram URL","url"],["resume","Resume link or file path","text"]]],
    ["Education and roles", [["institution","College / university","text"],["graduation","Expected graduation year","text"],["club_dates","IoT & Robotics Club dates","text"],["inovesta_dates","Presidential Inovesta dates","text"]]]
  ];
  const $ = (t,a={},h="")=>{ const e=document.createElement(t); Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v)); e.innerHTML=h; return e; };
  const store = {};

  const fab = $("button",{class:"ed-fab",type:"button",id:"ed-fab"},"✎ Edit site");
  const panel = $("aside",{class:"ed-panel",id:"ed-panel","aria-label":"Edit site"});
  panel.innerHTML = `<div class="ed-head"><h2>Edit site</h2><button class="ed-x" type="button" id="ed-close" aria-label="Close">×</button></div>
    <div class="ed-body" id="ed-body"></div>
    <div class="ed-foot">
      <button class="btn btn-primary btn-sm" type="button" id="ed-save">Save</button>
      <button class="btn btn-ghost btn-sm" type="button" id="ed-copy">Copy config</button>
      <button class="btn btn-ghost btn-sm" type="button" id="ed-reset">Reset</button>
      <textarea class="ed-out" id="ed-out" readonly aria-label="Config text"></textarea>
    </div>`;
  document.body.append(fab, panel);
  const body = panel.querySelector("#ed-body");

  function build(){
    let h = "";
    h += `<h3>Photo</h3><img class="ed-thumb" id="ed-thumb" alt="" ${CONFIG.photo?`src="${esc(CONFIG.photo)}"`:'hidden'}>
      <label for="ed-photo">Profile photo (square works best)</label><input type="file" id="ed-photo" accept="image/*">`;
    FIELDS.forEach(([title,list])=>{
      h += `<h3>${title}</h3>`;
      list.forEach(([k,l,t])=>{ h += `<label for="ed-${k}">${l}</label><input type="${t}" id="ed-${k}" value="${esc(CONFIG[k]||"")}">`; });
    });
    h += `<h3>Projects</h3>`;
    CONFIG.projects.forEach((p,i)=>{
      h += `<label for="ed-pimg${i}">${esc(p.title)}: photo</label><input type="file" id="ed-pimg${i}" accept="image/*">
        <label for="ed-pgit${i}">${esc(p.title)}: GitHub link</label><input type="url" id="ed-pgit${i}" value="${esc(p.github||"")}">`;
    });
    h += `<p class="ed-note">Edits show instantly and are saved in this browser only. To keep them for everyone, press "Copy config" and paste it over js/config.js. Large photos make that text long, so for the live site it is better to put image files in assets/images/ and use their file paths.</p>`;
    body.innerHTML = h;

    FIELDS.forEach(([,list])=>list.forEach(([k])=>{
      body.querySelector("#ed-"+k).addEventListener("input",e=>{ CONFIG[k]=e.target.value.trim(); store[k]=CONFIG[k]; renderAll(); });
    }));
    body.querySelector("#ed-photo").addEventListener("change",e=>resize(e.target.files[0],520,data=>{
      CONFIG.photo=data; store.photo=data; const t=body.querySelector("#ed-thumb"); t.src=data; t.hidden=false; renderAll(); persist(true);
    }));
    CONFIG.projects.forEach((p,i)=>{
      body.querySelector("#ed-pgit"+i).addEventListener("input",e=>{ p.github=e.target.value.trim(); (store.projects=store.projects||[])[i]=Object.assign((store.projects[i]||{}),{github:p.github}); renderAll(); });
      body.querySelector("#ed-pimg"+i).addEventListener("change",e=>resize(e.target.files[0],900,data=>{
        p.image=data; (store.projects=store.projects||[])[i]=Object.assign((store.projects[i]||{}),{image:data}); renderAll(); persist(true);
      }));
    });
  }

  function resize(file,max,cb){
    if(!file) return;
    const fr = new FileReader();
    fr.onload = ()=>{ const img=new Image(); img.onload=()=>{
      const s=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement("canvas");
      c.width=Math.round(img.width*s); c.height=Math.round(img.height*s);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height); cb(c.toDataURL("image/jpeg",.82));
    }; img.src=fr.result; };
    fr.readAsDataURL(file);
  }

  function snapshot(){
    const o = {}; ["name","brand","initials","photo","email","github","linkedin","instagram","resume","institution","graduation","club_dates","inovesta_dates"].forEach(k=>o[k]=CONFIG[k]||"");
    o.projects = CONFIG.projects.map(p=>({image:p.image||"",github:p.github||""}));
    return o;
  }
  function persist(quiet){
    try{ localStorage.setItem(KEY, JSON.stringify(snapshot())); if(!quiet) toast("Saved in this browser"); }
    catch(e){ toast("Could not save here. Use Copy config."); }
  }
  function configText(){
    const s = snapshot();
    const base = JSON.parse(JSON.stringify(CONFIG));
    Object.keys(s).forEach(k=>{ if(k!=="projects") base[k]=s[k]; });
    base.projects.forEach((p,i)=>{ p.image=s.projects[i].image; p.github=s.projects[i].github; });
    return "const CONFIG = "+JSON.stringify(base,null,2)+";\n";
  }

  panel.querySelector("#ed-save").addEventListener("click",()=>persist(false));
  panel.querySelector("#ed-reset").addEventListener("click",()=>{
    try{ localStorage.removeItem(KEY); }catch(e){}
    toast("Reset. Reloading…"); setTimeout(()=>location.reload(),500);
  });
  panel.querySelector("#ed-copy").addEventListener("click",()=>{
    const out = panel.querySelector("#ed-out"); out.value = configText(); out.style.display="block";
    const fallback = ()=>{ out.focus(); out.select(); toast("Selected. Press Ctrl+C to copy"); };
    try{ navigator.clipboard.writeText(out.value).then(()=>toast("Config copied. Paste it into js/config.js")).catch(fallback); }catch(e){ fallback(); }
  });

  function open(){ build(); panel.classList.add("open"); fab.classList.remove("show"); }
  function close(){ panel.classList.remove("open"); if(CONFIG.editButton!==false) fab.classList.add("show"); if(location.hash==="#edit") history.replaceState(null,"",location.pathname+location.search); }
  panel.querySelector("#ed-close").addEventListener("click",close);
  fab.addEventListener("click",open);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape" && panel.classList.contains("open")) close(); });
  const link = document.getElementById("edit-link");
  if(link) link.addEventListener("click",e=>{ e.preventDefault(); open(); });
  if(CONFIG.editButton!==false) fab.classList.add("show");
  function check(){ if(location.hash==="#edit") open(); }
  addEventListener("hashchange",check); check();
})();
