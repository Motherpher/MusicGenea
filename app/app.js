"use strict";

/* MusicGenea interactive atlas. Only the canonical compiler export is rendered. */
const NS = "http://www.w3.org/2000/svg";
const W = 1100, H = 660;
const COLORS = {
  "North America":"#a8c6f0", "South America":"#e6a76c", "Africa":"#9de2b5",
  "Caribbean":"#d4ace6", "Europe":"#d1bbec", "Americas":"#e7c89e",
  "Southeast Asia":"#f1bb8f", "South Asia":"#b9d1f6",
  "West Asia":"#e5aabc", "Global":"#c3d1db"
};
const LABELS = {
  GEN:"Direct descent", FND:"Foundational influence", HYB:"Hybridisation",
  RHY:"Rhythmic inheritance", SON:"Sonic influence", PRD:"Production method",
  TEC:"Technology", SCN:"Scene transmission", MIG:"Diasporic transmission",
  SAM:"Documented sample", XPL:"Later cross-pollination", REV:"Revival",
  REA:"Counter-genre / reaction", AFF:"Sonic affinity", ISA:"Classification only"
};
const S = {
  graph:null, byId:new Map(), view:"network", corridor:"black-atlantic",
  relation:"all", confidence:"all", search:"", selected:"GEN-000006",
  selectedClaim:null, camera:{x:0,y:0,w:W,h:H}
};
const svg = document.getElementById("map");
const detail = document.getElementById("detail");
const directory = document.getElementById("directory");
function svgEl(tag, attr={}, text) {
  const x = document.createElementNS(NS, tag);
  for(const [k,v] of Object.entries(attr)) x.setAttribute(k,String(v));
  if(text!==undefined)x.textContent=String(text);
  return x;
}
function el(tag,cl,text) {
  const x=document.createElement(tag);
  if(cl)x.className=cl;
  if(text!==undefined)x.textContent=text;
  return x;
}
function seed(s) {let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0)/4294967296;}
function yearString(n){return n.start_year ? "c. "+n.start_year : "Historical interval unresolved";}
function nodeColor(n){return COLORS[n.region]||"#9abeb7";}
function setCamera(){const c=S.camera;svg.setAttribute("viewBox",c.x+" "+c.y+" "+c.w+" "+c.h);}
function resetCamera(){S.camera={x:0,y:0,w:W,h:H};setCamera();}
function zoomBy(factor){
  const c=S.camera,nw=Math.min(2500,Math.max(300,c.w*factor)),nh=nw*H/W;
  c.x+=(c.w-nw)/2;c.y+=(c.h-nh)/2;c.w=nw;c.h=nh;setCamera();
}
function graphForView(){
  const nodes=S.graph.nodes.filter(n=>S.corridor==="all"||n.corridor===S.corridor);
  const local=new Set(nodes.map(n=>n.id));
  let edges=S.graph.edges.filter(e=>local.has(e.from)&&local.has(e.to));
  if(S.relation!=="all")edges=edges.filter(e=>e.type===S.relation);
  if(S.confidence!=="all")edges=edges.filter(e=>e.confidence===S.confidence);
  let picked=nodes;
  if(S.search.trim()){
    const q=S.search.trim().toLocaleLowerCase();
    const match=new Set(nodes.filter(n=>(n.label+" "+n.place+" "+n.region+" "+n.summary+" "+n.aliases.join(" ")).toLocaleLowerCase().includes(q)).map(n=>n.id));
    const withNeighbours=new Set(match);
    for(const e of edges) if(match.has(e.from)||match.has(e.to)){withNeighbours.add(e.from);withNeighbours.add(e.to);}
    picked=nodes.filter(n=>withNeighbours.has(n.id));
    edges=edges.filter(e=>withNeighbours.has(e.from)&&withNeighbours.has(e.to));
  } else if(S.relation!=="all"||S.confidence!=="all"){
    const endpoints=new Set(edges.flatMap(e=>[e.from,e.to]));
    picked=nodes.filter(n=>endpoints.has(n.id));
  }
  return {nodes:picked,edges};
}
function computeLayout(nodes,edges){
  const P=new Map();
  const xmin=85,xmax=W-85,ymin=75,ymax=H-75;
  if(S.view==="timeline"){
    const ys=nodes.map(n=>n.start_year).filter(x=>Number.isFinite(x));
    const lo=ys.length?Math.min(...ys)-6:1900,hi=ys.length?Math.max(...ys)+6:2020;
    const groups=[...new Set(nodes.map(n=>n.region))].sort();
    nodes.forEach(n=>{
      const lane=groups.indexOf(n.region),ly=ymin+(lane+.5)*(ymax-ymin)/groups.length;
      const pos=Number.isFinite(n.start_year)?(n.start_year-lo)/(hi-lo):.04;
      const jig=(seed(n.id)-.5)*Math.min(28,(ymax-ymin)/groups.length*.50);
      P.set(n.id,{x:xmin+(xmax-xmin)*pos,y:ly+jig});
    });
    return {points:P,lo,hi,groups};
  }
  if(S.view==="regions"){
    const groups=[...new Set(nodes.map(n=>n.region))].sort();
    const count=new Map();
    for(const n of nodes){
      const lane=groups.indexOf(n.region),idx=count.get(n.region)||0;
      count.set(n.region,idx+1);
      const all=nodes.filter(x=>x.region===n.region).length;
      const x=xmin+(xmax-xmin)*(idx+1)/(all+1);
      const y=ymin+(ymax-ymin)*(lane+.5)/groups.length+(seed(n.id)-.5)*15;
      P.set(n.id,{x,y});
    }
    return {points:P,groups};
  }
  // Deterministic force-directed layout: soft attraction of supported edges, repulsion,
  // and a weak cultural-region bias. No simulated ties are created.
  const regions=[...new Set(nodes.map(n=>n.region))].sort();
  nodes.forEach((n,i)=>{
    const lane=regions.indexOf(n.region),angle=2*Math.PI*seed(n.id+"a");
    const cx=145+(lane+.5)*(W-290)/regions.length;
    const cy=H/2;
    P.set(n.id,{x:Math.max(xmin,Math.min(xmax,cx+Math.cos(angle)*95)),y:Math.max(ymin,Math.min(ymax,cy+Math.sin(angle)*175))});
  });
  const pointList=nodes.map(n=>P.get(n.id));
  for(let iter=0;iter<145;iter++){
    const step=.18*(1-iter/180),fx=pointList.map(()=>0),fy=pointList.map(()=>0);
    for(let i=0;i<pointList.length;i++){
      for(let j=i+1;j<pointList.length;j++){
        let dx=pointList[i].x-pointList[j].x,dy=pointList[i].y-pointList[j].y;
        let d2=Math.max(140,dx*dx+dy*dy),d=Math.sqrt(d2);
        let force=11000/d2;
        fx[i]+=force*dx/d;fy[i]+=force*dy/d;
        fx[j]-=force*dx/d;fy[j]-=force*dy/d;
      }
    }
    for(const e of edges){
      const a=P.get(e.from),b=P.get(e.to);
      if(!a||!b)continue;
      const ai=nodes.findIndex(n=>n.id===e.from),bi=nodes.findIndex(n=>n.id===e.to);
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy));
      const tension=(d-170)*.012;
      fx[ai]+=tension*dx/d;fy[ai]+=tension*dy/d;
      fx[bi]-=tension*dx/d;fy[bi]-=tension*dy/d;
    }
    pointList.forEach((p,i)=>{
      const n=nodes[i],lane=regions.indexOf(n.region),cx=145+(lane+.5)*(W-290)/regions.length;
      fx[i]+=(cx-p.x)*.008;
      fy[i]+=(H/2-p.y)*.002;
      p.x=Math.max(xmin,Math.min(xmax,p.x+fx[i]*step*7));
      p.y=Math.max(ymin,Math.min(ymax,p.y+fy[i]*step*7));
    });
  }
  return {points:P,groups:regions};
}
function selectNode(id){S.selected=id;S.selectedClaim=null;render();}
function selectClaim(id){S.selectedClaim=id;render();}
function clear(){while(svg.firstChild)svg.removeChild(svg.firstChild);}
function render(){
  if(!S.graph)return;
  const {nodes,edges}=graphForView();
  document.getElementById("counts").textContent=nodes.length+" entities / "+edges.length+" sourced connections";
  const captions={network:"NETWORK / SOURCE-LINKED RELATIONSHIPS",timeline:"TIMELINE / APPROXIMATE EMERGENCE ANCHORS",regions:"REGIONAL LANES / NOT A GEOGRAPHIC ROUTE MAP"};
  document.getElementById("viewCaption").textContent=captions[S.view];
  clear();
  svg.append(svgEl("title",{id:"map-title"},"MusicGenea "+S.view+" explorer"));
  svg.append(svgEl("desc",{id:"map-desc"},"Selected corridor with "+nodes.length+" entities and "+edges.length+" documented relations. Use the directory below to navigate without the diagram."));
  const defs=svgEl("defs");
  for(const [id,color] of [["high","#8ee1b3"],["med","#e5b176"]]){
    const marker=svgEl("marker",{id:"arrow-"+id,viewBox:"0 0 10 10",refX:"9",refY:"5",markerWidth:"6",markerHeight:"6",orient:"auto-start-reverse"});
    marker.append(svgEl("path",{d:"M0 0 L10 5 L0 10 z",fill:color}));defs.append(marker);
  }
  svg.append(defs);
  const root=svgEl("g",{id:"graph-content"});
  svg.append(root);
  const layout=computeLayout(nodes,edges),P=layout.points;
  if(S.view==="timeline"){
    for(let yr=Math.ceil(layout.lo/10)*10;yr<=layout.hi;yr+=10){
      const x=85+(W-170)*(yr-layout.lo)/(layout.hi-layout.lo);
      root.append(svgEl("line",{x1:x,y1:42,x2:x,y2:H-42,class:"axis-line"}));
      root.append(svgEl("text",{x:x+2,y:33,class:"axis-label"},String(yr)));
    }
  }
  if(S.view!=="network"){
    const groups=layout.groups;
    groups.forEach((group,i)=>{
      const y=75+(H-150)*(i+.5)/groups.length;
      root.append(svgEl("line",{x1:20,x2:W-15,y1:y,y2:y,class:"axis-line"}));
      root.append(svgEl("text",{x:22,y:y-12,class:"axis-label"},group));
    });
  }
  for(const edge of edges){
    const a=P.get(edge.from),b=P.get(edge.to);if(!a||!b)continue;
    const c=edge.confidence==="HIGH"?"#8ee1b3":"#e5b176";
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.max(1,Math.hypot(dx,dy));
    const inset=25,tx=b.x-dx/len*inset,ty=b.y-dy/len*inset;
    const d="M"+a.x.toFixed(2)+" "+a.y.toFixed(2)+" L"+tx.toFixed(2)+" "+ty.toFixed(2);
    const line=svgEl("path",{d,class:"edge",stroke:c,"stroke-dasharray":edge.confidence==="MEDIUM"?"6 5":"none","marker-end":"url(#arrow-"+(edge.confidence==="HIGH"?"high":"med")+")"});
    line.append(svgEl("title",{},LABELS[edge.type]+": "+S.byId.get(edge.from).label+" → "+S.byId.get(edge.to).label));
    root.append(line);
    const hit=svgEl("path",{d,class:"edge-hit",tabindex:"0",role:"button","aria-label":"Inspect "+S.byId.get(edge.from).label+" to "+S.byId.get(edge.to).label+" relation"});
    hit.addEventListener("click",()=>selectClaim(edge.id));
    hit.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();selectClaim(edge.id);}});
    root.append(hit);
  }
  const degrees=new Map();
  for(const e of edges){degrees.set(e.from,(degrees.get(e.from)||0)+1);degrees.set(e.to,(degrees.get(e.to)||0)+1);}
  for(const n of nodes){
    const p=P.get(n.id),degree=degrees.get(n.id)||0;
    const r=n.type==="GENRE"?Math.min(29,15+Math.sqrt(degree)*4):12;
    const g=svgEl("g",{class:"node"+(S.selected===n.id&&!S.selectedClaim?" selected":""),transform:"translate("+p.x.toFixed(1)+" "+p.y.toFixed(1)+")",tabindex:"0",role:"button","aria-label":"Select "+n.label,"data-node":n.id});
    const color=nodeColor(n);
    g.append(svgEl("circle",{r:r,fill:color,"fill-opacity":n.type==="GENRE"?.23:.07,stroke:color,"stroke-width":n.type==="GENRE"?"1.8":"1.4","stroke-dasharray":n.type==="GENRE"?"none":"3 3"}));
    g.append(svgEl("circle",{r:Math.max(2,r/5),fill:color}));
    const label=n.label.length>24?n.label.slice(0,21)+"…":n.label;
    g.append(svgEl("text",{x:0,y:r+18,"text-anchor":"middle"},label));
    g.append(svgEl("title",{},n.label+" — "+n.place));
    g.addEventListener("click",()=>selectNode(n.id));
    g.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();selectNode(n.id);}});
    root.append(g);
  }
  setCamera();
  renderDirectory(nodes);
  renderDetails(nodes,edges);
}
function fact(target,name,value){
  const div=el("div","fact"),sm=el("span","",name);div.append(sm,document.createTextNode(value));target.append(div);
}
function sourceList(target,sources){
  const list=el("ul","source-list");
  for(const src of sources){
    const li=el("li");
    const a=el("a","",src.author+" ("+src.year+"). "+src.title+" ↗");
    a.href=src.url;a.target="_blank";a.rel="noopener noreferrer";
    const p=el("p","",src.locator+" · "+src.grade+" source · "+src.access_level.replaceAll("_"," ").toLowerCase());
    li.append(a,p);list.append(li);
  }
  target.append(list);
}
function relationCard(parent,e,selectedId){
  const otherId=selectedId===e.from?e.to:e.from,other=S.byId.get(otherId);
  const card=el("div","claim-card");
  const head=el("div","claim-head");
  const label=el("button","claim-link",(selectedId===e.from?"→ ":"← ")+other.label);
  label.type="button";label.addEventListener("click",()=>selectNode(otherId));
  head.append(label,el("span","claim-tag",e.type+" / "+e.confidence));
  card.append(head,el("p","",e.mechanism));
  card.append(el("small","",e.period+" · "+e.sources.length+" evidence link"+(e.sources.length===1?"":"s")));
  const inspect=el("button","claim-link","Examine supporting claim ↗");
  inspect.type="button";inspect.style.marginTop="8px";
  inspect.addEventListener("click",()=>selectClaim(e.id));
  card.append(el("div","",undefined));card.lastChild.append(inspect);
  parent.append(card);
}
function renderDetails(nodes,edges){
  detail.replaceChildren();
  if(S.selectedClaim){
    const edge=S.graph.edges.find(e=>e.id===S.selectedClaim);
    if(!edge){detail.append(el("p","empty","Relation unavailable in this filter."));return;}
    detail.append(el("div","entity-label","HISTORICAL CLAIM / "+edge.id));
    detail.append(el("h3","",S.byId.get(edge.from).label+" → "+S.byId.get(edge.to).label));
    const chips=el("div","chips");chips.append(el("span","chip",LABELS[edge.type]),el("span","chip",edge.confidence+" confidence"));detail.append(chips);
    detail.append(el("p","detail-description",edge.mechanism));
    fact(detail,"Period",edge.period);fact(detail,"Evidence status","Provisionally supported; editorial audit pending");fact(detail,"Interpretation",edge.note);
    detail.append(el("h4","","Source evidence"));sourceList(detail,edge.sources);
    return;
  }
  const node=S.byId.get(S.selected);
  if(!node||!nodes.some(n=>n.id===node.id)){
    detail.append(el("h3","","Explore the network"));
    detail.append(el("p","empty","Select a genre, scene, person, technology or relation to see historical context and source links."));
    return;
  }
  detail.append(el("div","entity-label",node.type+" / "+node.corridor.replaceAll("-"," ")));
  detail.append(el("h3","",node.label));
  const chips=el("div","chips");chips.append(el("span","chip",node.region),el("span","chip",node.status));detail.append(chips);
  detail.append(el("p","detail-description",node.summary));
  fact(detail,"Place / context",node.place);
  fact(detail,"Chronology",yearString(node));
  fact(detail,"Date qualification",node.date_basis);
  if(node.aliases.length)fact(detail,"Other names",node.aliases.join(", "));
  const linked=edges.filter(e=>e.from===node.id||e.to===node.id);
  detail.append(el("h4","","Relationships in this view ("+linked.length+")"));
  if(!linked.length)detail.append(el("p","empty","No published, source-linked relation in the current filter. This does not imply the genre has no musical ancestry."));
  linked.forEach(e=>relationCard(detail,e,node.id));
}
function renderDirectory(nodes){
  directory.replaceChildren();
  const frag=document.createDocumentFragment();
  for(const n of nodes.slice().sort((a,b)=>a.label.localeCompare(b.label))){
    const b=el("button","",n.label);
    b.type="button";b.setAttribute("role","listitem");
    b.setAttribute("aria-pressed",String(S.selected===n.id&&!S.selectedClaim));
    b.addEventListener("click",()=>{selectNode(n.id);document.querySelector(".inspector").scrollIntoView({block:"nearest",behavior:"smooth"});});
    frag.append(b);
  }
  directory.append(frag);
}
function saveSVG(){
  if(!S.graph)return;
  const clone=svg.cloneNode(true);
  clone.setAttribute("xmlns",NS);clone.setAttribute("width",1100);clone.setAttribute("height",660);
  const style=svgEl("style",{},"text{font-family:Arial,sans-serif;fill:#dce7ee;font-size:11px;paint-order:stroke;stroke:#0c1720;stroke-width:3px;stroke-linejoin:round}.axis-label{fill:#7898a3;font-size:12px;stroke:none}.axis-line{stroke:#354955;stroke-width:1;stroke-dasharray:3 7}");
  clone.prepend(style);
  const data=new XMLSerializer().serializeToString(clone);
  const url=URL.createObjectURL(new Blob([data],{type:"image/svg+xml;charset=utf-8"}));
  const a=el("a");a.href=url;a.download="musicgenea-"+S.corridor+"-"+S.view+".svg";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
}
function bindUI(){
  document.querySelectorAll(".view").forEach(button=>button.addEventListener("click",()=>{
    S.view=button.dataset.view;document.querySelectorAll(".view").forEach(b=>{b.classList.toggle("active",b===button);b.setAttribute("aria-pressed",String(b===button));});
    resetCamera();render();
  }));
  for(const key of ["corridor","relation","confidence"]){
    document.getElementById(key).addEventListener("change",e=>{S[key]=e.target.value;S.selectedClaim=null;resetCamera();render();});
  }
  document.getElementById("search").addEventListener("input",e=>{S.search=e.target.value;S.selectedClaim=null;resetCamera();render();});
  document.getElementById("zoomIn").addEventListener("click",()=>zoomBy(.8));
  document.getElementById("zoomOut").addEventListener("click",()=>zoomBy(1.25));
  document.getElementById("resetZoom").addEventListener("click",resetCamera);
  document.getElementById("export").addEventListener("click",saveSVG);
  svg.addEventListener("wheel",ev=>{ev.preventDefault();zoomBy(ev.deltaY>0?1.13:.88);},{passive:false});
  let dragging=null;
  svg.addEventListener("pointerdown",ev=>{
    if(ev.target.closest(".node")||ev.target.closest(".edge-hit"))return;
    if(ev.button!==0)return;
    dragging={x:ev.clientX,y:ev.clientY};
    svg.setPointerCapture(ev.pointerId);svg.classList.add("dragging");
  });
  svg.addEventListener("pointermove",ev=>{
    if(!dragging)return;
    const rect=svg.getBoundingClientRect();
    S.camera.x-=(ev.clientX-dragging.x)*S.camera.w/rect.width;
    S.camera.y-=(ev.clientY-dragging.y)*S.camera.h/rect.height;
    dragging={x:ev.clientX,y:ev.clientY};setCamera();
  });
  for(const event of ["pointerup","pointercancel"])svg.addEventListener(event,()=>{dragging=null;svg.classList.remove("dragging");});
}
async function initialize(){
  bindUI();
  try{
    const response=await fetch("./graph.json",{cache:"no-cache"});
    if(!response.ok)throw new Error("HTTP "+response.status);
    const data=await response.json();
    if(!data.nodes||!data.edges||!data.meta)throw new Error("Malformed graph export");
    S.graph=data;S.byId=new Map(data.nodes.map(n=>[n.id,n]));
    const all=[...new Set(data.edges.map(e=>e.type))].sort();
    const relation=document.getElementById("relation");
    all.forEach(type=>{const option=el("option","",type+" · "+(LABELS[type]||type));option.value=type;relation.append(option);});
    render();
  }catch(err){
    document.getElementById("counts").textContent="Dataset unavailable";
    detail.replaceChildren(el("h3","","Atlas dataset unavailable"),el("p","empty","Run python3 scripts/build.py and serve the project with python3 -m http.server 8000. Error: "+String(err.message||err)));
  }
}
initialize();
