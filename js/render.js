/* Load edits saved from the in-page editor (stored in this browser only) */
(function(){
  try{
    const s = JSON.parse(localStorage.getItem("portfolio-edits")||"null"); if(!s) return;
    Object.keys(s).forEach(k=>{ if(k!=="projects") CONFIG[k]=s[k]; });
    (s.projects||[]).forEach((p,i)=>{ if(p && CONFIG.projects[i]) Object.assign(CONFIG.projects[i], p); });
  }catch(e){}
})();
const LABELS = {email:"Add email address",github:"Add GitHub URL",linkedin:"Add LinkedIn URL",instagram:"Add Instagram URL",resume:"Add resume PDF",institution:"Add college / university",graduation:"Add expected year",club_dates:"Add dates",inovesta_dates:"Add dates"};
const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const todo = t => `<span class="todo">${esc(t)}</span>`;

const ICONS = {
  water:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="14" y="10" width="36" height="44" rx="3"/><path d="M14 34c6-3 12 3 18 0s12-3 18 0" stroke="#ff5a1f"/><path d="M50 22h6M50 30h4M50 38h6M50 46h4"/><circle cx="32" cy="6" r="2"/></svg>',
  bot:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="14" y="20" width="36" height="28" rx="8"/><circle cx="25" cy="33" r="3" fill="#ff5a1f" stroke="none"/><circle cx="39" cy="33" r="3" fill="#ff5a1f" stroke="none"/><path d="M27 41h10M32 20v-8"/><circle cx="32" cy="10" r="2"/><path d="M14 32H9M50 32h5"/></svg>',
  arm:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 56h26"/><rect x="16" y="48" width="14" height="8"/><path d="M23 48L30 28l20-8"/><circle cx="30" cy="28" r="3" stroke="#ff5a1f"/><circle cx="23" cy="48" r="2.5"/><path d="M50 20l4-6M50 20l6 2"/></svg>',
  laser:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6" y="26" width="14" height="12" rx="2"/><rect x="44" y="24" width="14" height="16" rx="2"/><path d="M20 32h24" stroke="#ff5a1f" stroke-dasharray="3 3"/><path d="M48 30h6M48 34h4"/></svg>',
  cart:'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 14h8l6 26h30l6-18H18"/><circle cx="24" cy="48" r="4"/><circle cx="46" cy="48" r="4"/><path d="M36 26v6M32 29h8" stroke="#ff5a1f"/></svg>'
};

function renderProjects(){
  const host = document.getElementById("projects");
  host.innerHTML = CONFIG.projects.map((p,i)=>{
    const n = String(i+1).padStart(2,"0");
    const shot = p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.title)} project photo">`
      : `<div class="fr"><i></i><i></i><i></i><i></i></div><div class="ph">${ICONS[p.icon]||""}<span>Project photo · add image</span></div>`;
    const link = p.github
      ? `<a href="${esc(p.github)}" target="_blank" rel="noopener">View on GitHub ↗</a>`
      : todo("Add repository link");
    return `<article class="proj${i===0?" feature":""}">
      <div class="shot">${shot}</div>
      <div class="pbody">
        <div class="cat"><b>${n}</b>${esc(p.cat)}</div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.desc)}</p>
        <ul class="ul-dash">${p.points.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
        ${p.tech.length?`<div class="tags">${p.tech.map(t=>`<span class="tag">${esc(t)}</span>`).join("")}</div>`:""}
        <div class="plink">${link}</div>
      </div></article>`;
  }).join("");
}

function renderFields(){
  document.querySelectorAll("[data-f]").forEach(el=>{
    const k = el.dataset.f, v = CONFIG[k];
    el.innerHTML = v ? esc(v) : todo(LABELS[k]||"Add");
  });
  document.querySelectorAll("[data-name]").forEach(el=>el.textContent = CONFIG.name);
  document.querySelectorAll("[data-brand]").forEach(el=>el.textContent = CONFIG.brand);
  document.querySelectorAll("[data-initials]").forEach(el=>el.textContent = CONFIG.initials);
  const p = document.getElementById("portrait");
  if (CONFIG.photo){
    p.innerHTML = `<img src="${esc(CONFIG.photo)}" alt="${esc(CONFIG.name)}">`;
  } else if (!p.querySelector(".mono-init")){
    p.innerHTML = `<div class="mono-init"><span data-initials>${esc(CONFIG.initials)}</span><i>.</i></div><div class="hint">Profile photo</div>`;
  }
  const ig = document.querySelector("[data-social-line]");
  ig.innerHTML = CONFIG.instagram
    ? `Follow along on <a href="${esc(CONFIG.instagram)}" target="_blank" rel="noopener" style="color:var(--accent)">Instagram ↗</a>`
    : "";
}

function renderContacts(){
  const items = [
    {k:"email", lab:"Email", kind:"email"},
    {k:"github", lab:"GitHub", kind:"url"},
    {k:"linkedin", lab:"LinkedIn", kind:"url"},
    {k:"instagram", lab:"Instagram", kind:"url"},
    {k:"resume", lab:"Resume", kind:"url"},
    {k:null, lab:"Location", text:"Nepal"}
  ];
  document.getElementById("contacts").innerHTML = items.map(it=>{
    let val;
    if (!it.k) val = esc(it.text);
    else if (!CONFIG[it.k]) val = todo(LABELS[it.k]);
    else if (it.kind==="email") val = `<span id="email-text">${esc(CONFIG.email)}</span><button class="copy" type="button" id="copy-email">Copy</button>`;
    else val = `<a href="${esc(CONFIG[it.k])}" target="_blank" rel="noopener">${esc(CONFIG[it.k].replace(/^https?:\/\/(www\.)?/,""))} ↗</a>`;
    return `<div class="c-card"><span class="lab">${it.lab}</span><span class="val">${val}</span></div>`;
  }).join("");
  const btn = document.getElementById("copy-email");
  if (btn) btn.addEventListener("click", ()=>{
    const done = ()=>toast("Email copied");
    try{
      navigator.clipboard.writeText(CONFIG.email).then(done).catch(selectEmail);
    }catch(e){ selectEmail(); }
  });
}
function selectEmail(){
  const el = document.getElementById("email-text"); if(!el) return;
  const r = document.createRange(); r.selectNodeContents(el);
  const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  toast("Email selected, press Ctrl+C to copy");
}
function toast(msg){
  const t = document.createElement("div"); t.className="toast"; t.textContent=msg;
  document.body.appendChild(t); setTimeout(()=>t.remove(),2200);
}

function renderAll(){ renderProjects(); renderFields(); renderContacts(); }
renderAll();
document.getElementById("yr").textContent = new Date().getFullYear();
