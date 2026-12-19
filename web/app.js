"use strict";
const get = id => document.getElementById(id);
const search = get("search"), box = document.querySelector("dialog"), q = get("query");
const norm = s => s.normalize("NFKD").toLowerCase().replace(/[-_–—/.,:!?·]+/g, " ");
// The index is about 170 KB, so load it only when a reader first opens search.
let data = null, loading = null;
function loadIndex(){
  loading ||= new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = "search-index.js";
    script.onload = () => {
      data = window.SECTIONS.map(d => ({...d, key:norm(d.title), part:norm(d.page), body:norm(d.text)}));
      done();
    };
    script.onerror = () => { loading = null; script.remove(); fail(); };
    document.head.append(script);
  });
  return loading;
}
function matches(){
  if (!data) {
    get("matches").textContent = "Loading the search index…";
    return;
  }
  const words = norm(q.value.trim()).split(/\s+/).filter(Boolean);
  const results = data.filter(r=>words.length ? words.every(w=>r.key.includes(w)||r.part.includes(w)||r.body.includes(w)) : !r.link.includes("#"));
  const weight = r => (r.body.includes(norm(q.value.trim())) ? 25 : 0) + (r.key.startsWith(norm(q.value.trim())) ? 50 : 0) + words.reduce((sum,w)=>sum + (r.key.includes(w)?8:0) + (r.part.includes(w)?3:0),0);
  results.sort((a,b)=>weight(b)-weight(a));
  const target = get("matches");
  target.replaceChildren();
  const summary = document.createElement("p");
  summary.textContent = !words.length ? "Browse the pages" : results.length ? results.length + " matching sections" : "No matches. Try fewer words.";
  target.append(summary);
  for (const r of results) {
    const link=document.createElement("a"), title=document.createElement("b"), desc=document.createElement("span");
    link.href=r.link;
    title.textContent = r.title === r.page ? r.title : r.page+" · "+r.title;
    const pos = Math.max(0, r.body.indexOf(words[0]||"")-38);
    desc.textContent = (pos?"…":"")+r.text.slice(pos,pos+137)+(r.text.length>pos+137?"…":"");
    link.append(title,desc);
    link.addEventListener("click",()=>box.close());
    target.append(link);
  }
}
function openSearch(){
  q.value="";
  matches();
  box.showModal();
  q.focus();
  loadIndex().then(matches, () => {
    get("matches").textContent = "The search index could not load. Check your connection and try again.";
  });
}
search.hidden=false;
search.onclick=openSearch;
search.addEventListener("pointerenter", () => loadIndex().catch(() => {}), {once: true});
document.addEventListener("keydown",e=>{
  if (!box.open && (e.key==="/" || ((e.metaKey||e.ctrlKey)&&e.key==="k")) &&
      !e.target.matches("input,textarea,select,[contenteditable]")) {
    e.preventDefault();openSearch();
  }
});
q.oninput=matches;
q.onkeydown=e=>{if(e.key==="Enter")get("matches").querySelector("a")?.click();};
const tabs=Array.from(document.querySelectorAll('[role="tab"]'));
function activate(selected){
  tabs.forEach(tab=>{
    const active = selected===tab;
    tab.setAttribute("aria-selected",String(active));
    tab.tabIndex=active ? 0 : -1;
    get(tab.getAttribute("aria-controls")).hidden=!active;
  });
}
if(tabs.length){
  tabs[0].parentElement.hidden=false;
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>activate(tab);
    tab.onkeydown=e=>{
      const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
      if(k===undefined)return;
      e.preventDefault();
      const next=tabs[(k+tabs.length)%tabs.length];activate(next);next.focus();
    };
  });
  activate(tabs[0]);
}
for(const b of document.querySelectorAll("[data-print]")){
  b.hidden=false;
  b.onclick=()=>window.print();
}
const choice=get("star-choice");
if(choice){
  choice.parentElement.hidden=false;
  choice.onchange=()=>{
    const n=Number(choice.value);
    for(const panel of choice.parentElement.querySelectorAll("[data-stars]")){
      panel.hidden=panel.dataset.stars!==choice.value;
    }
    get("score-result").textContent="Brook has "+(10+7*n)+" stars. STAR elects "+(n===1?"Avi":"Brook")+
      " 5–4. RCV-IRV elects Avi 5–4. The rankings stay the same.";
  };
  choice.onchange();
}
const reverse=get("reverse");
if(reverse){
  // The first new ballot is 5,2,0. A strict reverse must give C > B > A.
  for(let a=0;a<4;a++){
    for(let b=a+1;b<5;b++){
      for(let c=b+1;c<=5;c++){
        reverse.add(new Option([a,b,c].join(", ")+" stars",[a,b,c].join(",")));
      }
    }
  }
  reverse.value="0,3,5";
  reverse.onchange=()=>{
    const [a,b,c]=reverse.value.split(",").map(Number);
    const x=9+a, y=6+b;
    get("balance-result").textContent="Totals for A, B and C are "+[x,y,c].join(", ")+
      ". A and B tie 2–2 in runoff votes. "+(x===y?"One voter gave A five stars. Nobody gave B five stars, so A wins.":
      (x>y?"A":"B")+" wins on total stars.");
  };
  reverse.onchange();
  get("balance-try").hidden=false;
}
