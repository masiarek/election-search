"use strict";
// All displayed values come from the local cross-checked trials.
(() => {
const data=window.PILOT, labels=["STAR","RCV-IRV","RR","Approval","Plurality"];
const el=id=>document.getElementById(id);
const size=el("size"),plain=el("plain"),matrix=el("matrix");
const num=x=>x.toLocaleString("en-US");
const pct=(x,n)=>n?(100*x/n).toFixed(2)+"%":"—";
const values=o=>Object.entries(o).map(([c,n])=>c+" "+n).join(", ");
const opts=new URLSearchParams(location.search);
if(["3","4","5"].includes(opts.get("c")))size.value=opts.get("c");
plain.checked=opts.get("plain")==="1";
let selected=Object.hasOwn(data.studies[0].pairs,opts.get("pair"))?opts.get("pair"):"12";
function example(id,r,methods){
  const names=Object.keys(r.stars);
  const rows = new Map();
  r.rows.forEach((v,i)=>{
    const key=v.join(" ");
    const old=rows.get(key);
    if(old) old.n++;
    else rows.set(key,{n:1,v,order:r.rankings[i].split("").join(" > ")});
  });
  const body=[...rows.values()].sort((a,b)=>b.n-a.n||a.order.localeCompare(b.order))
      .map(o=>'<tr><td>'+o.n+'</td><td>'+o.v.join('</td><td>')+'</td><td>'+o.order+'</td></tr>').join("");
  const pairs=names.flatMap((a,i)=>names.slice(i+1).map(b=>a+" vs "+b+" "+r.pair[a][b]+"–"+r.pair[b][a])).join(", ");
  const logs=[
    "Stars "+values(r.stars)+". Runoff "+values(r.runoff)+". Finalist selection — "+r.selection+".",
    r.rounds.map((o,i)=>"Round "+(i+1)+" — "+values(o)).join(". ")+".",
    "Head-to-head wins "+values(r.robin[0])+". "+r.robin.slice(1).map(o=>"Margins "+values(o)+". ").join("")+pairs+".",
    "Approvals at 3+ stars — "+values(r.approvals)+".",
    "First choices — "+values(r.rounds[0])+"."
  ];
  const title=methods.map(m=>labels[m]+" elects "+r.winners[m]).join(" · ");
  const external=id==="3-03885" ?
    '<p class="key"><a href="https://bettervoting.com/wbg9jm/results">BetterVoting · BV2309 ↗</a> · <a href="https://github.com/masiarek/election-search/blob/main/docs/cases_tabulated/bv2309_wbg9jm_tabulated.txt" aria-label="Full tabulation for BV2309">Full tabulation</a> · Ranked Robin picked C there by draw. <a href="#trial-3-03885">Why A here?</a></p>' : "";
  const trace=methods.map(m=>'<p><b>'+data.methods[m]+'</b> &nbsp; '+logs[m]+'</p>').join("");
  return '<details class="trial"><summary><small>'+id+'</small> '+title+'</summary><div class="trace">'+trace+
      (external ? "" : '<p><a href="counts/'+id+'.txt">Larry Hastings’s STAR tabulation · '+id+'</a></p>')+
      '<div class="scroll"><table><thead><tr><th>Voters</th><th>'+names.join('</th><th>')+'</th><th>Ranking</th></tr></thead><tbody>'+body+
      '</tbody></table></div><p class="key">Scores in stars. Trial '+Number(id.split("-")[1])+'.</p></div></details>'+external;
}
function render(){
  const d=data.studies[Number(size.value)-3], methods=selected.split("").map(Number);
  const cases=p=>plain.checked?[p.plain_hits,p.plain]:[p.hits,p.n];
  const cells=labels.map((label,i)=>{
    const row=labels.map((other,j)=>{
      if(i===j)return '<td class="diag">—</td>';
      const k=[i,j].sort().join(""), [hits,total]=cases(d.pairs[k]), value=pct(hits,total);
      return '<td><button type="button" data-cell="'+k+'" aria-pressed="'+(k===selected)+
        '" aria-label="'+data.methods[i]+' versus '+data.methods[j]+' '+value+
        '" style="--strength:'+Math.min(.60, .04+hits/total*1.35)+'">'+value+'</button></td>';
    }).join("");
    return '<tr><th scope="row">'+label+'</th>'+row+'</tr>';
  }).join("");
  matrix.innerHTML='<table aria-label="Different winners as a percent of eligible trials"><thead><tr><th>Pair</th><th>'+labels.join('</th><th>')+'</th></tr></thead><tbody>'+cells+'</tbody></table>';
  const p=d.pairs[selected], [hits,n]=cases(p);
  const z=1.95996398454, rate=hits/n;
  const center=(rate+z*z/(2*n))/(1+z*z/n);
  const half=z*Math.sqrt(rate*(1-rate)/n+z*z/(4*n*n))/(1+z*z/n);
  el("answer").innerHTML='<h3>'+methods.map(m=>data.methods[m]).join(" and ")+'</h3>'+
      '<div><strong>'+pct(hits,n)+'</strong> <b>'+num(hits)+' differences in '+num(n)+' eligible elections</b></div>'+
      '<p>95% Wilson interval '+pct(center-half,1)+' to '+pct(center+half,1)+'. Of 10,000 trials, '+num(data.trials-p.n)+' had an unresolved result in this pair.'+
      (plain.checked?' A further '+num(p.n-p.plain)+' needed a tiebreak.':'')+'</p>';
  const ids=plain.checked?p.simple:p.examples;
  el("trials").innerHTML='<h3>Inspect the ballots</h3><p class="key">17 voters · Seed '+d.seed+' · Open a trial to check the count.</p>'+
      ids.map(id=>example(id,d.examples[id],methods)).join("")+
      '<button id="print-all" type="button">Print these examples</button>';
  el("print-all").onclick=()=>{
    document.querySelectorAll("#trials .trial").forEach(t=>t.open=true);
    window.print();
  };
}
function update(){
  render();
  if(location.protocol!=="file:")history.replaceState(null,"","?c="+size.value+"&pair="+selected+"&plain="+Number(plain.checked));
}
matrix.onclick=e=>{
  const b=e.target.closest("button");
  if(!b)return;
  selected=b.dataset.cell;
  const pos=[...matrix.querySelectorAll("button")].indexOf(b);
  update();
  matrix.querySelectorAll("button")[pos].focus({preventScroll:true});
};
size.onchange=plain.onchange=update;
document.querySelector(".lab").hidden=false;
render();
})();
