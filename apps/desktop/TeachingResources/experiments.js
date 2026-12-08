"use strict";
const activities = byId("activities");
activities.innerHTML = `
<details id="chem"><summary>Mix reagents in a vessel</summary>
<p>Choose a beaker, flask or test tube on the bench. Each vessel holds one experiment at a time.</p>
<label>Experiment <select id="reaction"><option value="neutral">Acid–base neutralisation</option><option value="solid">Calcium carbonate precipitation</option></select></label>
<label>Reagent <select id="reagent"></select></label>
<label>Volume (mL) <input id="dose" type="number" min="0.1" max="100" step="0.1" value="10"></label>
<button id="pour">Pour</button><button id="empty">Empty vessel</button>
<output id="chemicalReading" aria-live="polite"></output></details>
<details><summary>DC circuit and meter readings</summary>
<p>Two ohmic resistors and an ideal DC supply. Change the connections, supply voltage or resistance to compare the meters.</p>
<label>Connections <select id="connection"><option>Series</option><option>Parallel</option></select></label>
<label>Supply (V) <input id="volts" type="number" min="0" max="24" step="0.1" value="6"></label>
<label>R1 (Ω) <input id="r1" type="number" min="1" max="10000" value="100"></label>
<label>R2 (Ω) <input id="r2" type="number" min="1" max="10000" value="200"></label>
<label><input id="closed" type="checkbox" checked> Switch closed</label>
<svg id="circuit" viewBox="0 0 400 132" role="img" aria-label="Circuit wiring"></svg>
<output id="electricReading" aria-live="polite"></output></details>
<details><summary>Take a physics reading</summary>
<label>Investigation <select id="measurement"></select></label><div id="variables"></div>
<output id="reading" aria-live="polite"></output></details>`;
const solutions={neutral:["Hydrochloric acid","Sodium hydroxide","Distilled water"],solid:["Calcium chloride","Sodium carbonate","Distilled water"]};
const mixtures=new WeakMap();
function reagentOptions(){
  byId("reagent").replaceChildren(...solutions[byId("reaction").value].map((name,i)=>new Option(name+(i<2?" · 0.100 mol/L":""),i)));
}
function mixtureReading(m){
  const [a,b,w]=m.amounts, total=a+b+w;
  if(m.kind==="solid"){
    const mass=.1*Math.min(a,b)*100.09;
    return total.toFixed(1)+" mL · "+mass.toFixed(1)+" mg CaCO₃ · "+(mass>0?"White precipitate":"Clear solution");
  }
  const excess=.1*(a-b)/total;
  // Include water autoionisation near equivalence (ideal dilute solution, 25 °C).
  const root=Math.hypot(excess,2e-7);
  const hydrogen=excess>=0?(excess+root)/2:2e-14/(root-excess);
  return total.toFixed(1)+" mL · pH "+(-Math.log10(hydrogen)).toFixed(2)+" at 25 °C · "+(.1*Math.min(a,b)).toFixed(2)+" mmol neutralised";
}
function showVessel(){
  const m=selected && mixtures.get(selected);
  byId("chemicalReading").textContent=m?labelForVessel()+" · "+mixtureReading(m):isVessel()?labelForVessel()+" · Empty":"Select a vessel on the bench.";
}
function isVessel(){return selected && ["Beaker","Flask","Tube","Cup","Jar","Volumetric"].includes(selected.dataset.key);}
function labelForVessel(){return selected.getAttribute("aria-label");}
byId("pour").onclick=()=>{
  if(!isVessel()){showVessel();return;}
  const input=byId("dose"), kind=byId("reaction").value;
  if(!input.reportValidity() || !Number.isFinite(input.valueAsNumber))return;
  const m=mixtures.get(selected)||{kind,amounts:[0,0,0]};
  if(kind!==m.kind){byId("chemicalReading").textContent="Empty this vessel or select another vessel to change experiments.";return;}
  m.amounts[Number(byId("reagent").value)]+=input.valueAsNumber;
  mixtures.set(selected,m);selected.lastElementChild.textContent=labelForVessel()+" · "+m.amounts.reduce((a,b)=>a+b,0).toFixed(1)+" mL";
  showVessel();
};
byId("empty").onclick=()=>{if(isVessel()){mixtures.delete(selected);selected.lastElementChild.textContent=labelForVessel();}showVessel();};
byId("reaction").addEventListener("change",reagentOptions);reagentOptions();
bench.addEventListener("pointerdown",showVessel);bench.addEventListener("focusin",showVessel);
function dcReadings(v,r1,r2,series,closed){
  const current=closed?v/(series?r1+r2:1/(1/r1+1/r2)):0;
  return [r1,r2].map(r=>{const voltage=closed?(series?current*r:v):0;return {v:voltage,i:voltage/r};}).concat({i:current,v});
}
function circuitReading(){
  const inputs=["volts","r1","r2"].map(byId);
  const out=byId("electricReading");
  if(inputs.some(input=>!input.validity.valid||!Number.isFinite(input.valueAsNumber))){out.textContent="Enter values within the marked instrument ranges.";return;}
  const series=byId("connection").value==="Series", closed=byId("closed").checked;
  const [a,b,source]=dcReadings(...inputs.map(input=>input.valueAsNumber),series,closed);
  const draw=byId("circuit");
  const wiring=series?"M121 25h56m35 0h52m35 0h36v85H45V68":"M121 25h39v12h35m35 0h75V25h30v85H45V68 M160 37v41h35m35 0h75V37";
  const resistor=(x,y,n)=>'<rect x="'+x+'" y="'+(y-6)+'" width="35" height="12" fill="white" stroke="currentColor"/><text x="'+x+'" y="'+(y-10)+'">R'+n+'</text>';
  draw.innerHTML='<g fill="none" stroke="currentColor" stroke-width="2"><path d="'+wiring+' M45 58V25h40 M85 25l36 '+(closed?'0':'-15')+' M30 58h30m-23 10h16"/></g>'+ (series?resistor(177,25,1)+resistor(264,25,2):resistor(195,37,1)+resistor(195,78,2));
  out.textContent="Supply current "+(source.i*1000).toFixed(2)+" mA · R1 "+a.v.toFixed(2)+" V, "+(a.i*1000).toFixed(2)+" mA · R2 "+b.v.toFixed(2)+" V, "+(b.i*1000).toFixed(2)+" mA";
}
for(const id of ["volts","r1","r2","closed","connection"])byId(id).addEventListener("input",circuitReading);
circuitReading();
const investigations=[
  ["Spring balance",[["Mass (g)",0,1000,100]],m=>(m*.00981).toFixed(3)+" N at g = 9.81 m/s²"],
  ["Pendulum",[["Length to bob centre (cm)",1,200,100]],l=>(2*Math.PI*Math.sqrt(l/981)).toFixed(3)+" s per small oscillation"],
  ["Measuring cylinder",[["Initial water (mL)",0,100,50],["Displaced volume (mL)",0,100,15]],(v,d)=>v+d>100?"Over the 100 mL scale":(v+d).toFixed(1)+" mL at the meniscus"],
  ["Liquid manometer",[["Water height difference (cm)",0,100,15]],h=>(98.1*h).toFixed(1)+" Pa pressure difference"],
  ["Density",[["Mass (g)",1,500,90],["Volume (cm³)",1,250,30]],(m,v)=>(m/v).toFixed(3)+" g/cm³"],
  ["Converging lens",[["Focal length (cm)",1,30,10],["Object distance (cm)",1,100,30]],(f,u)=>f===u?"Parallel emergent rays · image at infinity":Math.abs(f*u/(u-f)).toFixed(2)+" cm · "+(u>f?"real image":"virtual image")],
  ["Calorimeter",[["Energy transferred (J)",0,10000,4180],["Water mass (g)",20,500,100]],(e,m)=>(e/(4.18*m)).toFixed(2)+" °C ideal temperature rise"],
  ["Light gates",[["Gate separation (cm)",1,200,50],["Transit time (ms)",10,5000,500]],(d,t)=>(10*d/t).toFixed(3)+" m/s average speed"]
];
function setupMeasurement(){
  const [,axes,read]=investigations[Number(byId("measurement").value)];
  const fields=axes.map(([name,min,max,value])=>{
    const label=document.createElement("label"), input=document.createElement("input");
    input.type="number";Object.assign(input,{min,max,value,step:"any",required:true});label.append(name+" ",input);return label;
  });
  const update=()=>{const inputs=fields.map(l=>l.lastElementChild);byId("reading").textContent=inputs.every(i=>i.validity.valid)?read(...inputs.map(i=>i.valueAsNumber)):"Enter values in range.";};
  byId("variables").replaceChildren(...fields);fields.forEach(l=>l.addEventListener("input",update));update();
}
investigations.forEach(([name],i)=>byId("measurement").add(new Option(name,i)));byId("measurement").onchange=setupMeasurement;setupMeasurement();showVessel();
const instrumentReadings={
  SpringScale:[0], Pendulum:[1], Timer:[1,7], Cylinder:[2,4], Manometer:[3], Balance:[4,0], Lens:[5], Thermometer:[6], Gate:[7]
};
const recordReading=document.createElement("button");
recordReading.textContent="Read selected instrument";
byId("reading").after(recordReading);
function instrumentValue(key,index){
  const values=[...byId("variables").querySelectorAll("input")].map(i=>i.valueAsNumber);
  if(index===0 && key==="Balance")return values[0].toFixed(1)+" g";
  if(index===4 && key==="Balance")return values[0].toFixed(1)+" g";
  if(index===4 && key==="Cylinder")return values[1].toFixed(1)+" mL";
  if(index===7 && key==="Timer")return values[1].toFixed(0)+" ms";
  return byId("reading").textContent;
}
recordReading.onclick=()=>{
  const key=selected?.dataset.key, index=Number(byId("measurement").value);
  if(!instrumentReadings[key]?.includes(index))return;
  if([...byId("variables").querySelectorAll("input")].some(i=>!i.validity.valid))return;
  selected.lastElementChild.textContent=labelForVessel()+" · "+instrumentValue(key,index);
};
function syncReadingButton(){
  const allowed=instrumentReadings[selected?.dataset.key]||[];
  recordReading.disabled=!allowed.includes(Number(byId("measurement").value));
}
byId("measurement").addEventListener("change",syncReadingButton);
syncReadingButton();
