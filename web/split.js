"use strict";
(() => {
  const data=window.SPLITTING;
  const byId=id=>document.getElementById(id);
  const names=["A","B","C"];
  const slider=byId("switchers");
  const bars=document.querySelectorAll(".split-bar i");
  const amounts=document.querySelectorAll(".split-labels b");
  const results=document.querySelector(".split-results");
  const cells=data.methods.map(method=>{
    const cell=document.createElement("div");
    cell.textContent=method;
    const win=document.createElement("strong");
    cell.append(win);
    results.append(cell);
    return win;
  });
  function showSplit(){
    const k=Number(slider.value);
    const row=data.splits[k];
    for(const b of document.querySelectorAll("button[data-k]")){
      b.setAttribute("aria-pressed",String(Number(b.dataset.k)===k));
    }
    byId("moved").value=k;
    [60-k,k,40].forEach((n,i)=>{
      bars[i].style.width=n+"%";
      amounts[i].textContent=n;
    });
    const winner=row.winners[4];
    byId("split-verdict").textContent=winner===null ?
      "Plurality tie. "+(k===20?"A":"B")+" and C each have 40 votes." :
      ["A still wins Plurality.","B wins Plurality. The newcomer won the election.",
        "C wins Plurality. B loses and changes the winner."][winner];
    cells.forEach((cell,i)=>cell.textContent=names[row.winners[i]]??"—");
  }
  slider.oninput=showSplit;
  document.querySelectorAll("button[data-k]").forEach(b=>{
    b.onclick=()=>{slider.value=b.dataset.k;showSplit();};
  });
  showSplit();
  slider.closest(".split").hidden=false;

  const chance=byId("chance");
  const format=n=>n.toLocaleString("en-US");
  function showRates(){
    const selected=data.simulations.find(s=>s.percent===Number(chance.value));
    const counts=selected.outcomes;
    const pct=(counts[4].spoiler*100/data.trials).toFixed(2);
    byId("split-rate").textContent="B lost and changed the Plurality winner in "+format(counts[4].spoiler)+
      " of "+format(data.trials)+" trials ("+pct+"%).";
    const rows=byId("results-body");
    rows.replaceChildren();
    counts.forEach((obj,i)=>{
      const tr=rows.insertRow();
      const head=document.createElement("th");
      head.scope="row";
      head.textContent=data.methods[i];
      tr.append(head);
      for(const field of ["original","newcomer","spoiler","unresolved"]){
        tr.insertCell().textContent=format(obj[field]);
      }
    });
  }
  chance.onchange=showRates;
  showRates();
  chance.closest(".lab").hidden=false;
})();
