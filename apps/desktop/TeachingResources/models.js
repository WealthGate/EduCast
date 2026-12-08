// A face is a polygon in local x/y/z coordinates. Depth-sort after applying the viewing angles.
const box = (x,y,z,w,h,d,colour) => {
  const vertices = Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
  return [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]].map(face=>({points:face.map(i=>vertices[i]),colour}));
};
const solidParts={
  Stand:[[-10,26,0,54,6,36],[-24,-2,0,4,55,4],[-4,-23,0,42,4,5]],
  Block:[[0,0,0,53,32,36]], Dice:[[0,0,0,40,40,40]],
  Rack:[[0,20,0,68,5,27],[-30,0,0,4,39,25],[30,0,0,4,39,25],[0,-17,-10,65,5,5],[0,-17,10,65,5,5]],
  Tray:[[0,10,0,65,3,42],[-32,4,0,3,12,42],[32,4,0,3,12,42],[0,4,20,65,12,3],[0,4,-20,65,12,3]],
  Balance:[[0,16,0,60,12,39],[0,1,0,6,18,6],[0,-10,0,47,3,36]],
  Battery:[[0,0,0,55,36,30],[-16,-21,0,7,6,8],[16,-21,0,7,6,8]],
  Electrodes:[[-15,0,0,5,57,8],[15,0,0,5,57,8]],
  Resistor:[[0,0,0,40,12,12],[-32,0,0,25,2,2],[32,0,0,25,2,2]],
  Tile:[[0,0,0,55,4,42]], Slide:[[0,0,0,65,2,25]], Paper:[[0,0,0,45,1,60]],
  Board:[[0,-8,0,64,44,3],[0,18,0,4,20,4],[0,29,0,35,3,19]],
  Transformer:[[-18,0,0,10,45,14],[18,0,0,10,45,14],[0,-18,0,35,9,14],[0,18,0,35,9,14],[-18,0,0,17,24,23],[18,0,0,17,24,23]]
};
function modelProject(group) {
  const pitch=Number(group.dataset.elevation)*Math.PI/180, yaw=Number(group.dataset.yaw)*Math.PI/180;
  return ([x,y,z])=>{
    const depth=z*Math.cos(yaw)-x*Math.sin(yaw);
    return [x*Math.cos(yaw)+z*Math.sin(yaw),y*Math.cos(pitch)-depth*Math.sin(pitch),y*Math.sin(pitch)+depth*Math.cos(pitch)];
  };
}
function renderSolid(group) {
  const body=group.children[1], key=group.dataset.key, project=modelProject(group);
  body.querySelector(".wire")?.remove();
  const mesh=svg("g"); mesh.classList.add("wire"); body.append(mesh);
  const profile=profiles[key];
  let faces=[];
  if(profile){
    const ring=(r,h,i)=>[r*Math.cos(i*Math.PI/12),h,r*Math.sin(i*Math.PI/12)];
    for(let j=1;j<profile.length;j++)for(let i=0;i<24;i++){
      faces.push({points:[ring(...profile[j-1],i),ring(...profile[j-1],i+1),ring(...profile[j],i+1),ring(...profile[j],i)],colour:"#a4d6d2"});
    }
  }else if(solidParts[key]){
    faces=solidParts[key].flatMap((part,i)=>box(...part,i%2?"#88b4b1":"#b7d7d1"));
  }else{
    // Project both contour planes and join corresponding points to reveal the instrument's thickness.
    const thickness=/Rule|Gauze|Cards|Photo|Triangle|Mirror|Quadrat|Leads|Thread/.test(key)?2:10;

    const transform=z=>{
      const o=project([-50,-40,z]),x=project([-49,-40,z]),y=project([-50,-39,z]);
      return "matrix("+[x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],o[0],o[1]].join(" ")+")";
    };
    const side=Math.sign(project([0,0,1])[2])||1;
    for(let i=0;i<=8;i++){
      const slice=svg("path");slice.setAttribute("d",apparatus[key]);
      slice.setAttribute("transform",transform((i/8-.5)*thickness*side));
      slice.setAttribute("stroke",i===8?"#245957":"#68918d");
      slice.setAttribute("stroke-width","1.6");slice.setAttribute("fill",i===8?"#c2e1d9":"#82aaa4");mesh.append(slice);
    }
    return;
  }
  const projected=faces.map(face=>({...face,points:face.points.map(project)}));
  const depth=face=>face.points.reduce((sum,p)=>sum+p[2],0)/face.points.length;
  for(const face of projected.sort((a,b)=>depth(a)-depth(b))){
    const polygon=svg("polygon");polygon.setAttribute("points",face.points.map(p=>p.slice(0,2).join(",")).join(" "));
    polygon.setAttribute("fill",face.colour);polygon.setAttribute("stroke",profile?"#689b98":"#355e5a");polygon.setAttribute("stroke-width",profile?".55":"1");mesh.append(polygon);
  }
  drawChart(group,project);
}
Object.assign(solidParts,{
  Scope:[[0,0,0,69,45,28],[-6,-1,15,41,30,2],[23,-9,16,7,5,4],[23,3,16,7,5,4]],
  Meter:[[0,0,0,58,40,19],[0,-5,10,44,21,2],[-17,22,0,6,6,7],[17,22,0,6,6,7]],
  Hotplate:[[0,12,0,63,15,46],[0,1,0,48,5,36],[18,13,24,6,5,4]],
  Cabinet:[[0,0,0,46,62,35],[0,-3,18,40,52,2],[14,-5,20,3,12,3]],
  Screen:[[0,-5,0,63,41,2],[0,21,0,4,20,4],[0,30,0,36,4,20]],
  Gate:[[-22,0,0,7,40,12],[22,0,0,7,40,12],[0,22,0,54,7,18]],
  Quadrat:[[-24,0,0,2,2,48],[24,0,0,2,2,48],[0,0,-24,50,2,2],[0,0,24,50,2,2],[-8,0,0,1,1,48],[8,0,0,1,1,48],[0,0,-8,48,1,1],[0,0,8,48,1,1]],
  Rule:[[0,0,0,80,3,11]], Track:[[0,0,-12,78,3,4],[0,0,12,78,3,4],[-23,2,0,7,3,28],[23,2,0,7,3,28]],
  Plug:[[0,4,0,35,23,26],[-9,-13,0,4,17,5],[9,-13,0,4,17,5]],
  Kit:[[0,5,0,53,32,21],[-9,-16,0,4,10,5],[9,-16,0,4,10,5],[0,-20,0,20,4,5]]
});
// Line diagrams on the faces of teaching charts; coordinates are local to the front panel.
const charts={
  Eye:"M-24 0Q0-23 24 0Q0 22-24 0Z M0-8a8 8 0 1 0 .1 0 M0-3a3 3 0 1 0 .1 0",
  Skeleton:"M0-17a4 4 0 1 0 .1 0 M0-9v20m-8-18 8 3 8-3m-14 4 6 3 6-3m-11 4 5 2 5-2m-13-7-8 13m24-13 8 13m-20-2 4 5 4-5m-5 5-7 10m9-10 7 10",
  Skin:"M-25-7q6-4 12 0t12 0 12 0 13 0 M-25-2q6-4 12 0t12 0 12 0 13 0 M-25 10h49 M-9-14l5 20q5 4 5-2l-3-11 M10 7q8-4 4-7",
  Female:"M-6-7q-9-7-17 0m29 0q9-7 17 0 M-6-7q-3 8 4 13v8h4V6q7-5 4-13z M-22-5a3 2 0 1 0 .1 0 M22-5a3 2 0 1 0 .1 0",
  Male:"M-8-10q12-7 18 0 0 9-9 10l-2 10m1-10-13 9 M-12 5q-5-11 4-17 M-14 7a4 5 0 1 0 .1 0",
  Ear:"M-15 10q-13-16 0-22 12-4 11 7l-6 8q-3 9-8 7 M-7 0h16l4 4 M12 1q13-10 13 1 0 8-8 5-5-3 1-5",
  Heart:"M-2 14q-22-13-16-23 6-6 13 1l2-7 5 1v7q8-7 14 0 6 10-18 21Z M-6-6l4 7-2 9 M4-5l3 5-9 3",
  Vertebrae:"M-14-4q0-11 14-11t14 11l9 4-4 5-11-3-7 13-7-13-11 3-6-5z M-5-4q5-5 10 0l-5 6z",
  Solar:"M-22-3a4 4 0 1 0 .1 0 M-10-1a1 1 0 1 0 .1 0 M-2-2a2 2 0 1 0 .1 0 M8-3a3 3 0 1 0 .1 0 M20-5a5 5 0 1 0 .1 0"
};
function drawChart(group,project){
  const diagram=charts[group.getAttribute("aria-label").split(" ")[0]];
  if(!diagram || group.dataset.key!=="Board" || project([0,0,1])[2]<=0)return;
  const o=project([0,-8,2]), x=project([1,-8,2]), y=project([0,-7,2]);
  const face=svg("path");face.setAttribute("d",diagram);face.setAttribute("fill","none");face.setAttribute("stroke","#2b5255");
  face.setAttribute("transform","matrix("+[x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],o[0],o[1]].join(" ")+")");
  group.querySelector(".wire").append(face);
}
