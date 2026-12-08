"use strict";
const byId = id => document.getElementById(id);
const bench = byId("bench"), subject = byId("subject"), lab = byId("lab"), stock = byId("stock");
const subjects = {chemistry:"Chemistry", physics:"Physics", biology:"Biology", integrated:"Integrated Science"};
const references = {chemistry:"CXC 21/G/SYLL 13, sections A–C", physics:"CXC 22/G/SYLL 13, sections A–E and SBA guidelines", biology:"CXC 20/G/SYLL 13, sections A–C", integrated:"CXC 23/G/SYLL 23, Appendix III (examinations from 2027)"};
const labels = {Cylinder:"Measuring cylinder", Rule:"Metre rule", Timer:"Stopwatch", Tube:"Test tube", Rack:"Test-tube rack", Filler:"Pipette filler", Stand:"Retort stand", Rod:"Glass rod", Paper:"Paper", Dish:"Evaporating dish", Hotplate:"Hot plate", Mat:"Heatproof mat", Clamp:"Boss and clamp", Tile:"White tile", Gate:"Light gate", Leads:"Connecting leads", HandLens:"Hand lens", Forceps:"Forceps", Fork:"Tuning fork"};
function label(entry) {
  const [key, name] = entry.split("/");
  return name ? name.replaceAll("-", " ") : labels[key] || key.replace(/([a-z])([A-Z])/g, "$1 $2");
}
for (const [key, name] of Object.entries(subjects)) subject.add(new Option(name, key));
const entries = new Set(Object.values(practicals).flat().flatMap(row => row[2].split(" ")));
for (const groups of Object.values(equipmentGroups))
  for (const [, list] of groups) for (const entry of list.split(" ")) entries.add(entry);
for (const key of Object.keys(apparatus)) {
  if (![...entries].some(entry => entry.split("/")[0] === key)) entries.add(key);
}
for (const entry of [...entries].sort((a,b) => label(a).localeCompare(label(b)))) stock.add(new Option(label(entry), entry));
const svg = name => document.createElementNS("http://www.w3.org/2000/svg", name);
let selected = null;
function select(item) {
  selected?.classList.remove("selected");
  selected = item;
  if (byId("chemicalReading")) { showVessel(); syncReadingButton(); }
  item?.classList.add("selected");
  byId("model").disabled = !item;
  byId("model").textContent = item?.dataset.model === "true" ? "Diagram view" : "3D view";
  byId("tilt").disabled = item?.dataset.model !== "true";
  byId("turn").disabled = item?.dataset.model !== "true";
  for (const id of ["rotate","smaller","larger","remove"]) byId(id).disabled = !item;
}
function place(item, x, y) {
  item.setAttribute("transform", "translate(" + Math.max(45, Math.min(875, x)) + " " + Math.max(44, Math.min(426, y)) + ")");
}
function add(entry, x, y) {
  const group = svg("g"), body = svg("g"), hit = svg("rect"), path = svg("path"), caption = svg("text");
  group.classList.add("item"); group.setAttribute("tabindex","0"); group.setAttribute("role","button");
  group.setAttribute("aria-label",label(entry)); group.dataset.key = entry.split("/")[0]; group.dataset.elevation = 20; group.dataset.yaw = 25; group.dataset.model = "true"; group.dataset.angle = 0; group.dataset.size = 1;
  hit.setAttribute("x",-52); hit.setAttribute("y",-38); hit.setAttribute("width",104); hit.setAttribute("height",106); hit.classList.add("hit");
  path.setAttribute("d",apparatus[entry.split("/")[0]]); path.classList.add("outline"); path.setAttribute("transform","translate(-50 -40)");
  caption.setAttribute("text-anchor","middle"); caption.setAttribute("y",56); caption.textContent=label(entry);
  body.append(path); group.append(hit,body,caption); bench.append(group); place(group,x,y);
  renderSolid(group); path.style.display="none";
  const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(bench.getScreenCTM().inverse());
  let drag;
  group.onfocus = () => select(group);
  group.onpointerdown = e => {
    group.focus(); select(group); group.setPointerCapture(e.pointerId);
    const p=point(e), m=group.transform.baseVal.getItem(0).matrix;
    drag={x:p.x-m.e,y:p.y-m.f};
  };
  group.onpointermove = e => { if(drag) {const p=point(e); place(group,p.x-drag.x,p.y-drag.y);} };
  group.onlostpointercapture = () => {drag=null;};
  group.onkeydown = e => {
    const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];
    if(delta){e.preventDefault(); const m=group.transform.baseVal.getItem(0).matrix; place(group,m.e+delta[0],m.f+delta[1]);}
  };
  return group;
}
function reset() {
  const [name, aim, kit] = practicals[subject.value][Number(lab.value)];
  byId("aim").textContent=aim; bench.setAttribute("aria-label",name+" apparatus"); bench.replaceChildren(); select(null);
  const items=kit.split(" "), columns=Math.ceil(Math.sqrt(items.length*1.7)), rows=Math.ceil(items.length/columns);
  items.forEach((entry,i)=>add(entry,(i%columns+.5)*920/columns,(Math.floor(i/columns)+.5)*450/rows));
}
function loadSubject(){
  lab.replaceChildren(); practicals[subject.value].forEach(([name],i)=>lab.add(new Option(name,i)));
  byId("source").textContent="Curriculum reference · "+references[subject.value]; reset();
}
function adjust(angle, scale){
  if(!selected)return;
  const d=selected.dataset; d.angle=(Number(d.angle)+angle)%360; d.size=Math.max(.5, Math.min(2,Number(d.size)+scale));
  selected.children[1].setAttribute("transform","rotate("+d.angle+") scale("+d.size+")");
  selected.lastElementChild.setAttribute("y",Math.max(56,48*d.size+10));
}
byId("model").onclick=()=>{
  const body=selected.children[1], on=selected.dataset.model !== "true";
  selected.dataset.model=String(on); body.firstElementChild.style.display=on?"none":"";
  if(on) renderSolid(selected); else body.querySelector(".wire")?.remove();
  select(selected);
};
byId("tilt").onclick=()=>{selected.dataset.elevation=(Number(selected.dataset.elevation)+15)%360; renderSolid(selected);};
byId("turn").onclick=()=>{selected.dataset.yaw=(Number(selected.dataset.yaw)+30)%360; renderSolid(selected);};
byId("rotate").onclick=()=>adjust(15,0); byId("smaller").onclick=()=>adjust(0,-.25); byId("larger").onclick=()=>adjust(0,.25);
byId("remove").onclick=()=>{selected?.remove(); select(null);};
byId("add").onclick=()=>{const item=add(stock.value,460,225); select(item); item.focus();};
byId("reset").onclick=reset; lab.onchange=reset; subject.onchange=loadSubject;
subject.value=Object.hasOwn(subjects,location.hash.slice(1))?location.hash.slice(1):"chemistry"; loadSubject();
