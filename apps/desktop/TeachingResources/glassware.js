// Profiles are (radius, height) pairs. Revolve each profile around its vertical axis.
const profiles = {
  Beaker:[[22,30],[24,-26],[26,-27]], Cylinder:[[17,32],[17,30],[8,28],[8,-32],[10,-33]],
  Flask:[[25,30],[26,26],[8,-11],[8,-28],[10,-29]], Volumetric:[[15,31],[22,22],[23,13],[19,5],[5,-10],[5,-32]],
  Tube:[[1,31],[7,28],[10,22],[10,-30]], Dish:[[9,21],[22,17],[33,7],[38,-3]],
  Funnel:[[3,31],[3,9],[33,-22]], Cup:[[16,29],[22,-25]], Jar:[[19,26],[23,23],[23,-15],[17,-22],[17,-29]],
  Bung:[[15,14],[21,-15]], Pipette:[[1,34],[2,9],[7,2],[7,-6],[2,-14],[2,-33]],
  Burette:[[1,36],[2,25],[4,19],[4,-36]], Sphere:[[0,26],[16,21],[23,12],[26,0],[23,-12],[16,-21],[0,-26]]
};
function drawModel(group) {
  const profile=profiles[group.dataset.key], body=group.children[1];
  const elevation=Number(group.dataset.elevation)*Math.PI/180;
  const project=(r,h,a)=>[r*Math.cos(a),h*Math.cos(elevation)+r*Math.sin(a)*Math.sin(elevation)];
  const line=points=>"M"+points.map(p=>p.map(n=>n.toFixed(2)).join(" ")).join("L");
  const paths=profile.map(([r,h])=>line(Array.from({length:49},(_,i)=>project(r,h,i*Math.PI/24)))+"Z");
  for(let i=0;i<12;i++) paths.push(line(profile.map(([r,h])=>project(r,h,i*Math.PI/6))));
  let wire=body.querySelector(".wire");
  if(!wire){wire=svg("path");wire.classList.add("wire");wire.setAttribute("fill","none");wire.setAttribute("stroke","#206962");wire.setAttribute("stroke-width","1.25");body.append(wire);}
  wire.setAttribute("d",paths.join(" "));
}
