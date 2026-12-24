// A face is a polygon in local x/y/z coordinates. Depth-sort after applying the viewing angles.
const box = (x,y,z,w,h,d,colour) => {
  const vertices = Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
  return [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]].map(face=>({points:face.map(i=>vertices[i]),colour}));
};
const solidParts={
  Stand:[[-10,26,0,54,6,36],[-24,-2,0,4,55,4],[-4,-23,0,42,4,5]],
  Block:[[0,0,0,53,32,36]], Dice:[[0,0,0,40,40,40]],
  Rack:[[0,20,0,68,5,27],[-30,0,0,4,39,25],[30,0,0,4,39,25],[0,-17,-10,65,5,5],[0,-17,10,65,5,5]],
  Tray:[[0,10,0,65,3,42],[-32,4,0,3,12,42],[32,4,0,3,12,42],[0,4,20,65,12,3],[0,4,-20,65,12,3]],
  Balance:[[0,16,0,60,12,39],[0,1,0,6,18,6],[0,-10,0,47,3,36],[0,16,20,25,7,1]],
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
const enamel = ["#aecad4","#475e78","#eab669","#7198a4"];
const finishes = {
  Battery:["#385571","#e45a45","#202f46"], Meter:["#365877","#d9f2e6","#e55643","#233345"],
  Scope:["#57748b","#153f49","#e4ad55","#d7e8ed"], Hotplate:["#51778a","#263b50","#f28841"],
  Board:["#fff4d7","#415168","#52798c"], Balance:["#42677e","#a1b5c6","#c5dbe2","#96f2da"],
  Resistor:["#dbac71","#aabbcb","#aabbcb"], Transformer:["#536675","#536675","#657887","#657887","#db864b","#db864b"],
  Rack:["#d8a36a"], Rule:["#e6bb73"], Paper:["#f6eedc"], Slide:["#a3ddeb"], Quadrat:["#4e9981"],
  Microscope:["#29455d","#b1cad5","#a3bdc8","#354a62","#e2edf0","#263e58","#e5ab49","#e5ab49"]
};

// Compute light in camera space. Use the longest available edge pair at the poles.
function shade(points,colour,glass) {
  const [a,b,c,d]=points;
  const u=c.map((v,i)=>v-a[i]), v=d.map((n,i)=>n-b[i]);
  let x=u[1]*v[2]-u[2]*v[1], y=u[2]*v[0]-u[0]*v[2], z=u[0]*v[1]-u[1]*v[0];
  const length=Math.hypot(x,y,z)||1;
  x/=length; y/=length; z/=length;
  const light=Math.max(0,-.48*x-.68*y+.55*z);
  const gloss=Math.pow(Math.max(0,-.32*x-.19*y+.927*z),glass?22:12);
  const highlight=glass ? .68*Math.pow(Math.max(0,-.45*x+.89*z),30) : .28*gloss;
  const rgb=colour.slice(1).match(/../g).map(channel=>{
    const base=parseInt(channel,16)*(.58+.54*light);
    return Math.round(base+(255-base)*highlight);
  });
  return "rgb("+rgb.join(",")+")";
}

function detail(mesh,points,colour,width,fill="none"){
  const line=svg("polyline");
  line.setAttribute("points",points.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(" "));
  line.setAttribute("fill",fill); line.setAttribute("stroke",colour);
  line.setAttribute("stroke-width",width); line.setAttribute("stroke-linejoin","round");
  mesh.append(line);
}

function markings(mesh,key,project,profile){
  if(profile){
    for(const [radius,height] of [profile[0],profile.at(-1)]){
      if(radius<1) continue;
      const rim=Array.from({length:49},(_,i)=>project([radius*Math.cos(i*Math.PI/24),height,radius*Math.sin(i*Math.PI/24)]));
      detail(mesh,rim,"#38647b",1.25);
      detail(mesh,rim,"#d9faff",.48);
    }
    const scales={Beaker:[22,24,30,-26],Cylinder:[8,8,28,-32],Burette:[4,4,19,-36],Thermometer:[3,3,16,-30]};
    if(scales[key]){
      const [bottom,top,low,high]=scales[key];
      for(let i=1;i<20;i++){
        const r=bottom+(top-bottom)*i/20, h=low+(high-low)*i/20;
        const tick=[0,.5,1].map(f=>{
          const angle=1.9-f*(i%5===0?.78:.4);
          return project([r*Math.cos(angle),h,r*Math.sin(angle)]);
        });
        if(tick[1][2]>project([0,h,0])[2]) detail(mesh,tick,"#204f64",i%5===0?1.1:.6);
      }
    }
    return;
  }
  if(key==="Rule" && project([0,-1,0])[2]>0)
    for(let i=-19;i<=19;i++)detail(mesh,[[2*i,-1.6,5],[2*i,-1.6,i%5?2:-2]].map(project),"#593f28",.7);
  if(project([0,0,1])[2]<=0)return;
  if(key==="Meter"){
    const arc=Array.from({length:21},(_,i)=>[i*1.8-18,Math.pow(i-10,2)*.065-11,11.2]);
    detail(mesh,arc.map(project),"#315463",1);
    for(const [x,y,z] of arc.filter((_,i)=>i%2===0))
      detail(mesh,[[x,y,z],[x*.91,y+2,z]].map(project),"#315463",.7);
    detail(mesh,[[0,4,11.2],[7,-10,11.2]].map(project),"#d24532",1.4);
  }
  if(key==="Scope"){
    const wave=Array.from({length:61},(_,i)=>project([-24+i*.6,-1+8*Math.sin(i*Math.PI/15),16.2]));
    detail(mesh,wave,"#79ffd2",1.4);
  }
}

function renderSolid(group) {
  const body=group.children[1], key=group.dataset.key, project=modelProject(group);
  body.querySelector(".wire")?.remove();
  const mesh=svg("g"); mesh.classList.add("wire"); body.append(mesh);
  const profile=profiles[key];
  const glass=profile && !/^(Bung|Mortar|Crucible|Bucket|Bell|SourceDisc|Sphere|Burner)$/.test(key);
  const palette=finishes[key] || enamel;
  let faces=[];
  if(profile){
    const ring=(r,h,i)=>[r*Math.cos(i*Math.PI/12),h,r*Math.sin(i*Math.PI/12)];
    for(let j=1;j<profile.length;j++)for(let i=0;i<24;i++){
      faces.push({points:[ring(...profile[j-1],i),ring(...profile[j-1],i+1),ring(...profile[j],i+1),ring(...profile[j],i)],colour:glass?"#a5e4fa":key==="Burner"?"#a0b9ca":"#ead6b8"});
    }
  }else if(solidParts[key]){
    faces=solidParts[key].flatMap((part,i)=>box(...part,palette[i%palette.length]));
  }else{
    // Project both contour planes and join corresponding points to reveal the instrument's thickness.
    const thickness=/Rule|Gauze|Cards|Photo|Triangle|Mirror|Quadrat|Leads|Thread/.test(key)?2:10;

    const transform=z=>{
      const o=project([-50,-40,z]),x=project([-49,-40,z]),y=project([-50,-39,z]);
      return "matrix("+[x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],o[0],o[1]].join(" ")+")";
    };
    const paint=/Forceps|Fork|Clamp|Scalpel|Scissors|Spatula|Blade/.test(key)?"steel":
      /Coil|Motor|Wire|Lamp|Fuse|Diode|Copper/.test(key)?"copper":"ceramic";
    const side=Math.sign(project([0,0,1])[2])||1;
    for(let i=0;i<=8;i++){
      const slice=svg("path");slice.setAttribute("d",apparatus[key]);
      slice.setAttribute("transform",transform((i/8-.5)*thickness*side));
      slice.setAttribute("stroke",i===8?"#233e53":"#526f80");
      slice.setAttribute("stroke-width","1.6");slice.setAttribute("fill",i===8?"url(#"+paint+")":"#6c8998");mesh.append(slice);
    }
    return;
  }
  const projected=faces.map(face=>({...face,points:face.points.map(project)}));
  const depth=face=>face.points.reduce((sum,p)=>sum+p[2],0)/face.points.length;
  for(const face of projected.sort((a,b)=>depth(a)-depth(b))){
    const colour=shade(face.points,face.colour,glass);
    const polygon=svg("polygon");
    polygon.setAttribute("points",face.points.map(([x,y])=>x.toFixed(2)+","+y.toFixed(2)).join(" "));
    polygon.setAttribute("fill",colour);
    polygon.setAttribute("stroke",profile?colour:"#31485b");
    polygon.setAttribute("stroke-width",profile?".45":".7");
    if(glass)polygon.setAttribute("opacity",".57");
    mesh.append(polygon);
  }
  markings(mesh,key,project,profile);
  drawChart(group,project);
}
Object.assign(solidParts,{
  Microscope:[[0,28,0,48,6,32],[15,7,0,7,38,9],[5,-13,0,26,6,9],[-5,7,0,36,3,23],
    [-8,-17,0,11,21,11],[-8,-30,0,8,6,8],[-8,-4,0,6,6,6],[16,-5,7,8,8,5]],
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
