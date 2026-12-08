// The teaching surface is captured repeatedly. Keep the menu in the document so it stays
// interactive inside the composition host, including when another preview frame is taken.
const picker=document.createElement("dialog");
picker.innerHTML='<form method="dialog"><strong id="choiceTitle"></strong><button aria-label="Close choices">Close</button></form><input type="search" aria-label="Filter choices" placeholder="Filter choices"><fieldset id="stockGroups"><legend>Equipment collection</legend></fieldset><div class="choiceList"></div>';
document.body.append(picker);
const filter=picker.querySelector("input"), list=picker.querySelector(".choiceList");
let activeChoice, groupFilter;
const stockGroups=byId("stockGroups");
function groupButtons(){
  stockGroups.hidden=activeChoice!==stock;stockGroups.replaceChildren();
  groupFilter=null;
  if(stockGroups.hidden)return;
  for(const [name,items] of [["All apparatus",null],...equipmentGroups[subject.value]]){
    const button=document.createElement("button");button.type="button";button.textContent=name;
    button.onclick=()=>{groupFilter=items?new Set(items.split(" ")):null;renderChoices();};
    stockGroups.append(button);
  }
}
const triggers=new Map();
function syncChoices(){
  for(const [select,trigger] of triggers) trigger.textContent=select.selectedOptions[0]?.textContent||"Choose";
}
function renderChoices(){
  const text=filter.value.trim().toLowerCase();
  list.replaceChildren();
  const subjectStock=new Set(equipmentGroups[subject.value].flatMap(([,items])=>items.split(" ")));
  const options=Array.from(activeChoice.options);
  if(activeChoice===stock)options.sort((a,b)=>Number(subjectStock.has(b.value))-Number(subjectStock.has(a.value)));
  for(const option of options){
    if(groupFilter && !groupFilter.has(option.value))continue;
    if(!option.textContent.toLowerCase().includes(text))continue;
    const button=document.createElement("button");button.type="button";button.textContent=option.textContent;
    if(option.selected)button.setAttribute("aria-current","true");
    button.onclick=()=>{
      activeChoice.value=option.value;
      for(const event of ["input","change"])activeChoice.dispatchEvent(new Event(event,{bubbles:true}));
      syncChoices();picker.close();
    };
    list.append(button);
  }
  if(!list.childElementCount)list.textContent="No matching choices.";
}
for(const select of document.querySelectorAll("select")){
  const button=document.createElement("button");button.type="button";button.className="choiceTrigger";button.setAttribute("aria-haspopup","dialog");
  const name=select.getAttribute("aria-label")||select.parentElement.firstChild.textContent.trim();
  button.setAttribute("aria-label",name);
  select.hidden=true;select.after(button);triggers.set(select,button);
  button.onclick=()=>{
    activeChoice=select;filter.value="";byId("choiceTitle").textContent=name;
    groupButtons();renderChoices();picker.showModal();filter.focus();
  };
}
filter.oninput=renderChoices;
filter.onkeydown=e=>{if(e.key==="ArrowDown"){e.preventDefault();list.querySelector("button")?.focus();}};
list.onkeydown=e=>{
  const delta={ArrowDown:1,ArrowUp:-1}[e.key];if(!delta)return;
  e.preventDefault();const buttons=Array.from(list.children), index=buttons.indexOf(document.activeElement);
  buttons[Math.max(0,Math.min(buttons.length-1,index+delta))]?.focus();
};
picker.addEventListener("close",()=>triggers.get(activeChoice)?.focus());
syncChoices();
