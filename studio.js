import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const $ = (id) => document.getElementById(id);
const API_URL = "https://opengpubenchmarks.com/api/v1/gpus.json";
const state = {
  renderer: null, scene: null, camera: null, controls: null, rig: null,
  exploded: false, soloPart: null, parts: [], partMap: Object.create(null), fans: [],
  particleField: null, gpuTest: false, gpuStart: 0, gpuFrames: [], lastFrame: 0,
  gpuData: null, games: [], selectedGpu: null,
  cameraGoal: null, targetGoal: null
};

function text(id, value) {
  const node = $(id);
  if (node) node.textContent = value;
}
function selectedOption(id) {
  const el = $(id);
  return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].textContent.trim() : "";
}
function metal(color, roughness, metalness) {
  return new THREE.MeshStandardMaterial({
    color: color,
    roughness: roughness === undefined ? 0.32 : roughness,
    metalness: metalness === undefined ? 0.72 : metalness
  });
}
function box(parent, size, position, material, bevelScale) {
  const geometry = bevelScale
    ? new RoundedBoxGeometry(size[0], size[1], size[2], 3, bevelScale)
    : new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function fastener(parent, x, y, z, radius) {
  const screw = new THREE.Mesh(
    new THREE.CylinderGeometry(radius || 0.035, radius || 0.035, 0.018, 16),
    metal(0x89909a, 0.22, 0.92)
  );
  screw.rotation.x = Math.PI / 2;
  screw.position.set(x, y, z);
  parent.add(screw);
  const slot = box(parent,[0.045,0.009,0.009],[x,y,z+0.012],metal(0x343942,0.42,0.62));
  slot.rotation.z = 0.45;
}
function finStack(parent, width, depth, count, gap, startY, material, x, z) {
  for (let i = 0; i < count; i++) {
    box(parent,[width,0.022,depth],[x,startY+i*gap,z],material);
  }
}
function fan(x, y, z, radius, color) {
  const group = new THREE.Group();
  group.position.set(x,y,z);
  const frame = new THREE.Mesh(
    new THREE.TorusGeometry(radius,0.045,10,56),
    new THREE.MeshStandardMaterial({color:0x343a43,metalness:0.82,roughness:0.24,emissive:color,emissiveIntensity:0.10})
  );
  group.add(frame);
  const blades = new THREE.Group();
  const bladeMaterial = new THREE.MeshStandardMaterial({color:0x777f88,metalness:0.5,roughness:0.38,side:THREE.DoubleSide});
  for(let i=0;i<7;i++){
    const shape = new THREE.Shape();
    shape.moveTo(radius*0.08,radius*0.08);
    shape.quadraticCurveTo(radius*0.22,radius*0.25,radius*0.12,radius*0.72);
    shape.quadraticCurveTo(-radius*0.02,radius*0.88,-radius*0.16,radius*0.56);
    shape.quadraticCurveTo(-radius*0.24,radius*0.27,-radius*0.06,radius*0.10);
    shape.closePath();
    const blade = new THREE.Mesh(new THREE.ShapeGeometry(shape),bladeMaterial);
    blade.rotation.z = i*Math.PI*2/7;
    blades.add(blade);
  }
  group.add(blades);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius*0.2,radius*0.2,0.095,32),
    metal(0x262b33,0.22,0.86)
  );
  hub.rotation.x=Math.PI/2;
  group.add(hub);
  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius*0.115,radius*0.115,0.10,32),
    new THREE.MeshStandardMaterial({color:0xd6b36a,metalness:0.88,roughness:0.2})
  );
  hubCap.rotation.x=Math.PI/2;
  hubCap.position.z=0.025;
  group.add(hubCap);
  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(radius*0.83,0.018,6,56),
    new THREE.MeshBasicMaterial({color:color})
  );
  glow.position.z=0.052;
  group.add(glow);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4;
    const bolt=new THREE.Mesh(new THREE.SphereGeometry(0.025,10,8),metal(0x9da3ac,0.25,0.9));
    bolt.position.set(Math.cos(a)*radius*0.88,Math.sin(a)*radius*0.88,0.045);
    group.add(bolt);
  }
  state.fans.push(blades);
  return group;
}
function registerPart(key,group,basePosition,spreadPosition,focusTarget,focusDistance){
  group.position.copy(basePosition);
  group.userData.key=key;
  group.userData.closedPosition=basePosition.clone();
  group.userData.spreadPosition=spreadPosition.clone();
  group.userData.focusTarget=focusTarget.clone();
  group.userData.focusDistance=focusDistance;
  state.parts.push(group);
  state.partMap[key]=group;
  state.rig.add(group);
}
function createCase(){
  const g=new THREE.Group();
  const frame=metal(0x252b34,0.30,0.86);
  const dark=metal(0x11151c,0.48,0.66);
  const gold=metal(0xd6b36a,0.23,0.9);
  // Four structural rails and corner uprights.
  for(const x of [-1.69,1.69]){
    box(g,[0.10,4.40,0.13],[x,0,0.92],frame);
    box(g,[0.10,4.4,0.13],[x,0,-0.98],frame);
  }
  for(const y of [-2.18,2.18]){
    box(g,[3.46,0.10,0.14],[0,y,0.92],frame,0.025);
    box(g,[3.46,0.10,0.14],[0,y,-0.98],frame,0.025);
  }
  // Glass side panel with gold corner rails.
  const glass=new THREE.Mesh(
    new THREE.BoxGeometry(3.24,4.22,0.025),
    new THREE.MeshPhysicalMaterial({color:0x9ca99f,metalness:0.12,roughness:0.10,transparent:true,opacity:0.075,transmission:0.22,thickness:0.08,side:THREE.DoubleSide,depthWrite:false})
  );
  glass.position.set(0,0,1.00);
  g.add(glass);
  for(const x of [-1.61,1.61]){
    box(g,[0.035,4.30,0.05],[x,0,1.025],gold);
  }
  for(const y of [-2.13,2.13]){
    box(g,[3.22,0.035,0.05],[0,y,1.025],gold);
  }
  // Top I/O block, vented top cover and lower PSU shroud.
  box(g,[1.0,0.09,0.8],[-1.12,2.12,0.05],dark);
  for(let i=0;i<11;i++){
    box(g,[0.025,0.018,0.62],[-1.52+i*0.075,2.175,0.05],frame);
  }
  box(g,[3.32,0.55,1.92],[0,-1.89,-0.02],dark,0.06);
  box(g,[3.20,0.05,1.86],[0,-1.59,-0.02],frame);
  // Rear cable-side panel and expansion slots.
  box(g,[3.25,4.18,0.045],[0,0,-1.02],dark,0.018);
  for(let i=0;i<7;i++){
    box(g,[0.24,0.035,0.025],[1.36,-0.34-i*0.16,-0.99],frame);
  }
  // Four damped feet.
  for(const x of [-1.34,1.34]){
    for(const z of [-0.66,0.68]){
      box(g,[0.48,0.16,0.54],[x,-2.28,z],dark);
      box(g,[0.42,0.035,0.47],[x,-2.37,z],metal(0x343a42,0.72,0.35));
    }
  }
  // Glass thumbscrews.
  for(const x of [-1.50,1.50]){
    fastener(g,x,1.96,1.06,0.045);
    fastener(g,x,-1.96,1.06,0.045);
  }
  registerPart("case",g,new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-0.32),new THREE.Vector3(0,0,0),8.0);
}
function createMotherboard(){
  const g=new THREE.Group();
  const pcb=new THREE.Mesh(new THREE.BoxGeometry(2.46,3.62,0.12),metal(0x17372f,0.55,0.42));
  g.add(pcb);
  const pcbEdge=new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.48,3.64,0.125)),
    new THREE.LineBasicMaterial({color:0x7d9b83,transparent:true,opacity:0.52})
  );
  pcbEdge.position.z=0.006;
  g.add(pcbEdge);
  const dark=metal(0x202832,0.34,0.7);
  const heatsink=metal(0x555d66,0.27,0.82);
  const black=metal(0x10151c,0.38,0.56);
  // VRM heatsinks and their visible cooling fins.
  box(g,[0.43,1.18,0.19],[-0.96,1.03,0.14],heatsink);
  finStack(g,0.39,0.15,9,0.105,0.60,metal(0x89919a,0.22,0.86),-0.96,0.25);
  box(g,[0.78,0.28,0.18],[-0.32,1.58,0.14],dark);
  for(let i=0;i<8;i++) box(g,[0.055,0.22,0.015],[-0.65+i*0.09,1.58,0.24],heatsink);
  // CPU socket frame.
  box(g,[0.83,0.83,0.14],[-0.28,0.62,0.15],metal(0x9aa0a6,0.24,0.82));
  box(g,[0.66,0.66,0.04],[-0.28,0.62,0.24],black);
  for(const x of [-0.66,0.10]){
    for(const y of [0.24,1.00]) fastener(g,x,y,0.28,0.026);
  }
  // Four DIMM slots with latches.
  for(let i=0;i<4;i++){
    const x=0.55+i*0.17;
    box(g,[0.075,1.17,0.075],[x,0.50,0.14],black);
    box(g,[0.085,0.055,0.09],[x,1.11,0.16],metal(0xc4b27e,0.28,0.76));
    box(g,[0.085,0.055,0.09],[x,-0.11,0.16],metal(0xc4b27e,0.28,0.76));
  }
  // PCIe x16 and x1 slots.
  box(g,[1.65,0.13,0.13],[0.20,-0.78,0.16],black);
  box(g,[1.50,0.035,0.025],[0.20,-0.78,0.235],metal(0xd1bd83,0.24,0.82));
  box(g,[0.78,0.10,0.11],[0.47,-1.12,0.16],black);
  // M.2 heatsink and chipset cooler.
  box(g,[1.06,0.31,0.11],[0.44,1.27,0.18],heatsink);
  for(let i=0;i<10;i++) box(g,[0.035,0.24,0.015],[-0.03+i*0.105,1.27,0.245],metal(0x9da5ad,0.25,0.86));
  box(g,[0.58,0.55,0.16],[0.65,-0.57,0.17],dark);
  const logoLine=box(g,[0.32,0.025,0.018],[0.65,-0.57,0.26],new THREE.MeshBasicMaterial({color:0xd6b36a}));
  // CMOS battery, SATA connectors, power connectors, capacitors.
  const battery=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.055,32),metal(0xb8bdc2,0.25,0.86));
  battery.rotation.x=Math.PI/2;battery.position.set(-0.83,-0.65,0.14);g.add(battery);
  for(let i=0;i<6;i++){
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.10,16),metal(0x8b9199,0.28,0.8));
    cap.rotation.x=Math.PI/2;cap.position.set(-0.86+i*0.14,1.78,0.16);g.add(cap);
  }
  for(let i=0;i<4;i++) box(g,[0.11,0.22,0.13],[1.08,-0.94+i*0.28,0.12],metal(0x1b2028,0.36,0.62));
  // Edge connector / rear I/O shield.
  box(g,[0.22,1.5,0.16],[-1.02,0,0.11],dark);
  for(let i=0;i<5;i++) box(g,[0.12,0.18,0.06],[-1.02,0.55-i*0.29,0.22],metal(0x6c737d,0.3,0.72));
  for(const x of [-1.12,1.12]){
    for(const y of [-1.62,1.62]) fastener(g,x,y,0.10,0.04);
  }
  registerPart("motherboard",g,new THREE.Vector3(0,0,0.36),new THREE.Vector3(-1.65,0,-0.15),new THREE.Vector3(0,0.05,0.6),5.25);
}
function createCpu(){
  const g=new THREE.Group();
  box(g,[0.70,0.70,0.12],[0,0,0],metal(0x232a32,0.25,0.76),0.035);
  box(g,[0.53,0.53,0.065],[0,0,0.085],metal(0xbac0c5,0.2,0.84),0.022);
  box(g,[0.42,0.42,0.012],[0,0,0.124],metal(0x8d969d,0.22,0.72));
  // A tidy field of gold contact pads along the package underside.
  const contacts=metal(0xc5a55e,0.3,0.82);
  for(let x=-3;x<=3;x++){
    for(let y=-3;y<=3;y++){
      const dot=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.008,8),contacts);
      dot.position.set(x*0.07,y*0.07,-0.066);g.add(dot);
    }
  }
  for(const x of [-0.25,0.25]){
    for(const y of [-0.25,0.25]) fastener(g,x,y,0.13,0.018);
  }
  registerPart("cpu",g,new THREE.Vector3(-0.28,0.62,0.68),new THREE.Vector3(-0.72,1.25,1.48),new THREE.Vector3(-0.28,0.62,0.85),3.9);
}
function createGpu(){
  const g=new THREE.Group();
  const body=metal(0x252b34,0.3,0.78);
  const backplate=metal(0x343b45,0.26,0.84);
  box(g,[2.78,0.66,0.82],[0,0,0],body,0.075);
  box(g,[2.70,0.06,0.77],[0,0.34,0.02],backplate,0.025);
  box(g,[2.61,0.035,0.70],[0,-0.35,0.02],metal(0x171c23,0.42,0.65));
  // Long exposed heatsink fin stacks and three axial fans.
  for(let i=0;i<32;i++){
    const x=-1.22+i*0.079;
    box(g,[0.018,0.25,0.54],[x,-0.02,-0.04],metal(0x69727d,0.28,0.84));
  }
  for(let i=0;i<3;i++){
    const f=fan(-0.87+i*0.87,0,0.445,0.275,0xd6b36a);
    g.add(f);
  }
  // Bracket, PCIe fingers and power sockets.
  box(g,[0.12,0.63,0.78],[-1.44,0,0],metal(0x9aa0a7,0.26,0.88));
  for(let i=0;i<12;i++) box(g,[0.055,0.025,0.035],[-1.27+i*0.105,-0.37,0.43],metal(0xd0b779,0.25,0.88));
  for(let i=0;i<3;i++) box(g,[0.14,0.13,0.13],[0.77+i*0.19,0.28,-0.18],metal(0x131820,0.34,0.7));
  for(const x of [-1.22,1.22]) fastener(g,x,0.30,0.43,0.035);
  registerPart("gpu",g,new THREE.Vector3(0.10,-0.72,0.87),new THREE.Vector3(0.15,-1.10,1.55),new THREE.Vector3(0.10,-0.72,1.0),5.1);
}
function createMemory(){
  const g=new THREE.Group();
  for(let i=0;i<2;i++){
    const x=-0.11+i*0.33;
    const pcb=metal(0x171c24,0.4,0.55);
    box(g,[0.14,1.10,0.075],[x,0,0],pcb);
    box(g,[0.16,1.02,0.12],[x,0,0.055],metal(0x303741,0.26,0.82));
    box(g,[0.12,0.90,0.035],[x,0,0.135],new THREE.MeshBasicMaterial({color:i?0xb58be8:0x58d69a}));
    for(let j=0;j<8;j++){
      box(g,[0.09,0.075,0.018],[x,-0.38+j*0.105,0.16],metal(0x69727b,0.26,0.78));
    }
    for(let j=0;j<8;j++) box(g,[0.09,0.022,0.018],[x,-0.41+j*0.105,0.19],metal(0x9ca3ab,0.24,0.82));
    for(let j=0;j<8;j++) box(g,[0.055,0.024,0.022],[x,-0.48+j*0.105,-0.055],metal(0xc8ae6d,0.25,0.88));
  }
  registerPart("memory",g,new THREE.Vector3(0.83,0.53,0.76),new THREE.Vector3(1.32,1.25,1.34),new THREE.Vector3(0.83,0.53,0.9),4.1);
}
function createStorage(){
  const g=new THREE.Group();
  box(g,[1.28,0.24,0.045],[0,0,0],metal(0x173a30,0.56,0.43));
  box(g,[0.35,0.16,0.045],[-0.37,0,0.035],metal(0x252b33,0.28,0.72));
  box(g,[0.23,0.15,0.045],[0.02,0,0.035],metal(0x252b33,0.28,0.72));
  box(g,[0.19,0.13,0.045],[0.33,0,0.035],metal(0x252b33,0.28,0.72));
  for(let i=0;i<8;i++) box(g,[0.03,0.12,0.014],[-0.55+i*0.027,-0.02,0.055],metal(0xc8ad72,0.25,0.88));
  const label=box(g,[0.22,0.07,0.01],[-0.37,0.005,0.06],new THREE.MeshBasicMaterial({color:0xd6b36a}));
  fastener(g,0.58,0,0.06,0.025);
  registerPart("storage",g,new THREE.Vector3(0.60,1.27,0.70),new THREE.Vector3(1.36,1.65,1.38),new THREE.Vector3(0.60,1.27,0.78),3.7);
}
function createPsu(){
  const g=new THREE.Group();
  const shell=metal(0x222830,0.38,0.78);
  box(g,[2.30,0.66,0.88],[0,0,0],shell,0.075);
  box(g,[2.21,0.035,0.82],[0,0.35,0],metal(0x4a515b,0.25,0.84));
  const fanGroup=fan(-0.55,0,0.45,0.235,0xb58be8);
  g.add(fanGroup);
  for(let i=0;i<13;i++) box(g,[0.035,0.42,0.018],[0.35+i*0.105,-0.02,0.45],metal(0x68717b,0.32,0.78));
  box(g,[0.62,0.20,0.04],[0.68,0.12,0.46],metal(0x161b22,0.36,0.7));
  for(let i=0;i<5;i++) box(g,[0.035,0.12,0.015],[0.50+i*0.09,0.12,0.485],metal(0xd6b36a,0.24,0.84));
  for(const x of [-1.0,1.0]) fastener(g,x,0.24,0.46,0.03);
  registerPart("psu",g,new THREE.Vector3(0,-1.78,0.46),new THREE.Vector3(0,-2.38,1.0),new THREE.Vector3(0,-1.78,0.55),4.8);
}
function createCooler(){
  const g=new THREE.Group();
  const aluminium=metal(0x9ca4ad,0.24,0.86);
  const dark=metal(0x343b44,0.3,0.8);
  // Two dense aluminium towers with dozens of visible fins.
  for(const x of [-0.34,0.34]){
    box(g,[0.52,1.10,0.48],[x,0.46,0],dark);
    for(let i=0;i<31;i++){
      const y=-0.06+i*0.034;
      box(g,[0.62,0.018,0.58],[x,y,0],aluminium);
    }
    for(const px of [-0.22,0,0.22]){
      const pipe=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1.2,12),metal(0xb9a16f,0.21,0.91));
      pipe.position.set(x+px,0.47,-0.02);
      g.add(pipe);
    }
  }
  for(const x of [-0.34,0.34]){
    const f=fan(x,0.38,0.34,0.29,x<0?0x58d69a:0xb58be8);
    g.add(f);
  }
  box(g,[0.75,0.08,0.62],[0,1.06,0],dark);
  for(const x of [-0.34,0.34]) fastener(g,x,-0.08,0.30,0.025);
  registerPart("cooler",g,new THREE.Vector3(-0.28,0.63,0.79),new THREE.Vector3(-0.30,1.45,1.53),new THREE.Vector3(-0.28,1.0,0.95),4.3);
}
function createCaseFans(){
  const g=new THREE.Group();
  g.add(fan(-1.28,1.24,0.65,0.39,0x58d69a));
  g.add(fan(-1.28,0,0.65,0.39,0xb58be8));
  g.add(fan(-1.28,-1.24,0.65,0.39,0xd6b36a));
  registerPart("fans",g,new THREE.Vector3(0,0,0),new THREE.Vector3(-1.55,0,1.35),new THREE.Vector3(-1.28,0,0.82),5.1);
}
function createRig(){
  state.rig=new THREE.Group();
  state.rig.rotation.y=-0.12;
  state.scene.add(state.rig);
  createCase();
  createMotherboard();
  createCpu();
  createGpu();
  createMemory();
  createStorage();
  createPsu();
  createCooler();
  createCaseFans();

  const plinth=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,0.06,96),metal(0x161a21,0.45,0.7));
  plinth.position.y=-2.49;
  plinth.userData.stageDecoration=true;
  state.rig.add(plinth);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.5,0.018,8,96),new THREE.MeshBasicMaterial({color:0xd6b36a,transparent:true,opacity:0.65}));
  ring.rotation.x=Math.PI/2;ring.position.y=-2.45;ring.userData.stageDecoration=true;state.rig.add(ring);

  const goldLight=new THREE.PointLight(0xd6b36a,4.5,9);
  goldLight.position.set(3.5,3.1,4.4);state.scene.add(goldLight);
  const greenLight=new THREE.PointLight(0x58d69a,2.8,7);
  greenLight.position.set(-3.1,0.5,3.2);state.scene.add(greenLight);
  const purpleLight=new THREE.PointLight(0xb58be8,2.4,7);
  purpleLight.position.set(0.2,3.0,-3.1);state.scene.add(purpleLight);
}
function createParticleField(){
  const group=new THREE.Group();
  const geometry=new THREE.IcosahedronGeometry(0.055,0);
  const material=new THREE.MeshStandardMaterial({color:0x58d69a,emissive:0x16432b,emissiveIntensity:0.35,metalness:0.4,roughness:0.3});
  const count=420;
  const mesh=new THREE.InstancedMesh(geometry,material,count);
  const dummy=new THREE.Object3D();
  for(let i=0;i<count;i++){
    const angle=i*Math.PI*2/count;
    const radius=3+(i%5)*0.18;
    dummy.position.set(Math.cos(angle)*radius,Math.sin(i*1.7)*2.35,Math.sin(angle)*radius*0.72);
    dummy.rotation.set(angle,i*0.17,i*0.31);
    dummy.scale.setScalar(0.5+(i%5)*0.1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i,dummy.matrix);
  }
  group.add(mesh);group.visible=false;state.scene.add(group);state.particleField=group;
}

function init3D(){
  const stage=$("pc3d-stage");
  if(!stage)return;
  try{
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.08;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,stage.clientWidth/stage.clientHeight,0.1,70);
    camera.position.set(7,5.1,8.5);
    const controls=new OrbitControls(camera,renderer.domElement);
    controls.target.set(0,-0.1,0);
    controls.enableDamping=true;controls.dampingFactor=0.065;
    controls.minDistance=3.2;controls.maxDistance=17;
    controls.maxPolarAngle=Math.PI*0.49;
    controls.autoRotate=true;controls.autoRotateSpeed=0.38;

    scene.add(new THREE.HemisphereLight(0xe3e9ef,0x25232a,2.1));
    const key=new THREE.DirectionalLight(0xffffff,3.0);
    key.position.set(5,8,7);key.castShadow=true;scene.add(key);
    const fill=new THREE.DirectionalLight(0xd6b36a,1.0);
    fill.position.set(-5,3,5);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xb58be8,1.2);
    rim.position.set(-5,4,-5);scene.add(rim);

    const floor=new THREE.Mesh(
      new THREE.PlaneGeometry(40,40),
      new THREE.MeshStandardMaterial({color:0x0b0e13,roughness:0.76,metalness:0.22})
    );
    floor.rotation.x=-Math.PI/2;floor.position.y=-2.55;floor.receiveShadow=true;scene.add(floor);
    const grid=new THREE.GridHelper(18,36,0x6c5a3d,0x30343c);
    grid.position.y=-2.53;grid.material.transparent=true;grid.material.opacity=0.14;scene.add(grid);

    state.renderer=renderer;state.scene=scene;state.camera=camera;state.controls=controls;
    createRig();createParticleField();
    const resize=()=>{
      const width=Math.max(1,stage.clientWidth),height=Math.max(1,stage.clientHeight);
      camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
    };
    new ResizeObserver(resize).observe(stage);resize();

    text("pc3d-status","");
    $("pc3d-status")?.classList.add("hidden");
    $("viewer-reset")?.addEventListener("click",reset3D);
    $("viewer-all")?.addEventListener("click",()=>focusModelPart("all"));
    $("viewer-explode")?.addEventListener("click",toggleExplode);
    document.querySelectorAll("[data-model-part]").forEach((button)=>{
      button.addEventListener("click",()=>focusModelPart(button.dataset.modelPart));
    });
    focusModelPart("all");
    requestAnimationFrame(render3D);
  }catch(error){
    console.error("3D viewer failed:",error);
    text("pc3d-status","3D preview needs WebGL 2. Try a supported, updated browser.");
  }
}
function focusModelPart(key){
  const fullBuild=key==="all";
  state.soloPart=fullBuild?null:key;
  state.exploded=false;
  state.parts.forEach((part)=>{
    part.visible=fullBuild||part.userData.key===key;
    part.userData.exploded=false;
    if(part.userData.closedPosition)part.position.copy(part.userData.closedPosition);
  });
  state.rig.children.forEach((child)=>{
    if(child.userData.stageDecoration)child.visible=fullBuild;
  });
  const profiles={
    all:{target:new THREE.Vector3(0,-0.08,0),distance:9.3},
    case:{target:new THREE.Vector3(0,0,0),distance:7.2},
    motherboard:{target:new THREE.Vector3(0,0,0.65),distance:5.35},
    cpu:{target:new THREE.Vector3(-0.28,0.62,0.86),distance:3.5},
    gpu:{target:new THREE.Vector3(0.10,-0.72,1.0),distance:4.45},
    memory:{target:new THREE.Vector3(0.83,0.53,0.9),distance:3.7},
    storage:{target:new THREE.Vector3(0.60,1.27,0.78),distance:3.2},
    psu:{target:new THREE.Vector3(0,-1.78,0.55),distance:4.0},
    cooler:{target:new THREE.Vector3(-0.28,1.0,0.95),distance:4.0},
    fans:{target:new THREE.Vector3(-1.28,0,0.82),distance:4.6}
  };
  const profile=profiles[key]||profiles.all;
  const direction=new THREE.Vector3(0.78,0.47,1).normalize();
  state.targetGoal=profile.target.clone();
  state.cameraGoal=profile.target.clone().add(direction.multiplyScalar(profile.distance));
  if(state.controls)state.controls.autoRotate=true;
  const genericLabel=fullBuild?"Full PC build":({
    motherboard:"Motherboard close-up",cpu:"CPU package close-up",gpu:"Graphics card close-up",
    memory:"Memory module close-up",storage:"NVMe drive close-up",psu:"Power supply close-up",
    cooler:"CPU cooler close-up",case:"PC chassis close-up",fans:"Case fan close-up"
  }[key]||"Component inspection");
  const configuredName=fullBuild?"":selectedOption(key);
  text("viewer-selection-label",configuredName?configuredName+" · isolated 3D view":genericLabel);
  text("stage-focus-label",fullBuild?"FULL SYSTEM VIEW":(key.toUpperCase()+" · ISOLATED COMPONENT"));
  document.querySelectorAll("[data-model-part]").forEach((button)=>{
    const active=button.dataset.modelPart===key;
    button.classList.toggle("active",active);
    button.setAttribute("aria-pressed",active?"true":"false");
  });
  const explodeButton=$("viewer-explode");
  if(explodeButton)explodeButton.textContent="Exploded view";
}
function reset3D(){
  focusModelPart("all");
  if(state.camera&&state.cameraGoal)state.camera.position.copy(state.cameraGoal);
  if(state.controls&&state.targetGoal){state.controls.target.copy(state.targetGoal);state.controls.update();}
}
function toggleExplode(){
  if(state.soloPart)focusModelPart("all");
  state.exploded=!state.exploded;
  $("viewer-explode").textContent=state.exploded?"Close exploded view":"Exploded view";
  state.parts.forEach((part)=>{part.userData.exploded=state.exploded;});
}
function render3D(now){
  requestAnimationFrame(render3D);
  if(!state.renderer)return;
  const delta=state.lastFrame?now-state.lastFrame:16.67;
  state.lastFrame=now;

  state.fans.forEach((item)=>{item.rotation.z+=state.gpuTest?0.18:0.022;});
  state.parts.forEach((part)=>{
    const destination=state.exploded&&!state.soloPart?part.userData.spreadPosition:part.userData.closedPosition;
    part.position.lerp(destination,0.075);
  });
  if(state.cameraGoal&&state.controls){
    state.camera.position.lerp(state.cameraGoal,0.065);
    state.controls.target.lerp(state.targetGoal,0.065);
  }
  if(state.gpuTest&&state.particleField){
    const elapsed=now-state.gpuStart;
    state.particleField.visible=true;
    state.particleField.rotation.y+=0.007;
    state.particleField.rotation.x=Math.sin(elapsed/900)*0.12;
    if(elapsed>1000&&delta>0&&delta<150)state.gpuFrames.push(delta);
    if(elapsed>11000)finishGpuTest();
  }
  state.controls?.update();
  state.renderer.render(state.scene,state.camera);
}

function updateViewerText() {
  const ids = {
    cpu: "viewer-cpu-name", gpu: "viewer-gpu-name", motherboard: "viewer-board-name",
    memory: "viewer-memory-name", storage: "viewer-storage-name", psu: "viewer-psu-name",
    case: "viewer-case-name", cooler: "viewer-cooler-name"
  };
  Object.keys(ids).forEach((key) => text(ids[key], selectedOption(key) || "Select component"));
  text("game-selected-gpu-name", selectedOption("gpu") || "Select GPU in PC Builder");
  if(state.soloPart){
    const names={fans:"Case fans"};
    const chosen=selectedOption(state.soloPart)||names[state.soloPart]||"Component";
    text("viewer-selection-label",chosen+" · isolated 3D view");
  }
}
function startGpuTest() {
  if (!state.renderer || !state.particleField) {
    text("gpu-bench-status", "WebGL 2 is unavailable in this browser. The 3D test cannot run.");
    return;
  }
  if (state.gpuTest) return;
  state.gpuTest = true;
  state.gpuStart = performance.now();
  state.gpuFrames = [];
  $("run-gpu-bench").disabled = true;
  text("gpu-bench-score", "…");
  text("gpu-bench-low", "1% low: testing");
  text("gpu-bench-frame", "Frame time: testing");
  text("gpu-bench-status", "Rendering a browser 3D workload. Keep this tab visible until it finishes.");
}
function finishGpuTest() {
  state.gpuTest = false;
  if (state.particleField) state.particleField.visible = false;
  $("run-gpu-bench").disabled = false;
  const samples = state.gpuFrames.filter((value) => Number.isFinite(value) && value > 0);
  if (samples.length < 20) {
    text("gpu-bench-status", "Not enough visible frames were recorded. Keep this tab active and try again.");
    return;
  }
  const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const sorted = samples.slice().sort((a, b) => a - b);
  const p99 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.99))];
  text("gpu-bench-score", Math.round(1000 / average).toLocaleString("en-IN"));
  text("gpu-bench-low", "1% low: " + Math.round(1000 / p99) + " FPS");
  text("gpu-bench-frame", "Frame time: " + average.toFixed(1) + " ms");
  text("gpu-bench-status", "Completed · " + samples.length.toLocaleString("en-IN") + " visible frames · browser render test");
}
async function runCpuTest() {
  const button = $("run-cpu-bench");
  if (button.disabled) return;
  button.disabled = true;
  text("cpu-bench-score", "…");
  text("cpu-bench-duration", "Test: running");
  text("cpu-bench-checksum", "Checksum: running");
  text("cpu-bench-status", "Running a short single-thread JavaScript calculation workload…");
  let seed = 0x12345678;
  let ops = 0;
  const start = performance.now();
  while (performance.now() - start < 3000) {
    const sliceEnd = performance.now() + 30;
    while (performance.now() < sliceEnd) {
      seed = Math.imul(seed ^ (seed >>> 13), 1664525) + 1013904223;
      seed ^= seed >>> 16;
      ops++;
    }
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  const elapsed = performance.now() - start;
  text("cpu-bench-score", (ops / (elapsed / 1000) / 1000000).toFixed(2));
  text("cpu-bench-duration", "Test: " + (elapsed / 1000).toFixed(2) + " sec");
  text("cpu-bench-checksum", "Checksum: " + (seed >>> 0).toString(16).toUpperCase());
  text("cpu-bench-status", "Completed · JavaScript throughput, one browser thread");
  button.disabled = false;
}
function normalName(value) {
  return String(value || "").toLowerCase()
    .replace(/\b(nvidia|amd|geforce|radeon|graphics|card|desktop|founders|edition|gaming|video|gpu)\b/g, " ")
    .replace(/\b\d+\s?gb\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function safeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function gameSummaries(gpu) {
  const official = Array.isArray(gpu?.official?.game_summaries) ? gpu.official.game_summaries : [];
  const community = Array.isArray(gpu?.community?.game_summaries) ? gpu.community.game_summaries : [];
  return official.concat(community).filter((record) =>
    record && record.benchmark_type === "game" && record.game_type !== "synthetic" &&
    record.synthetic !== true && Number(record.avg_fps ?? record.metrics?.avg_fps) > 0
  );
}
function findGpu(data, partName, partId) {
  const target = normalName(partName);
  const candidates = (data.gpus || []).filter((gpu) => {
    const name = normalName(gpu?.identity?.name || gpu?.name || "");
    return name && (name === target || name.startsWith(target + " ") || target.startsWith(name + " "));
  });
  const idVram = String(partId || "").match(/(?:^|-)(\d+)gb(?:-|$)/i);
  const wantedVram = idVram ? Number(idVram[1]) : null;
  candidates.sort((a, b) => {
    const aVram = Number(a?.memory?.capacity_gb || 0);
    const bVram = Number(b?.memory?.capacity_gb || 0);
    const aMatch = wantedVram && aVram === wantedVram ? 1 : 0;
    const bMatch = wantedVram && bVram === wantedVram ? 1 : 0;
    const aRuns = Number(a?.official?.run_count || 0) + Number(a?.community?.run_count || 0);
    const bRuns = Number(b?.official?.run_count || 0) + Number(b?.community?.run_count || 0);
    return (bMatch - aMatch) || (bRuns - aRuns);
  });
  return candidates[0] || null;
}
async function loadGameData() {
  if (state.gpuData) return state.gpuData;
  text("game-data-status", "LOADING PUBLISHED RESULTS");
  try {
    const response = await fetch(API_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (!Array.isArray(data.gpus)) throw new Error("Invalid GPU data feed");
    state.gpuData = data;
    const date = data?._source?.generated_at ? new Date(data._source.generated_at).toLocaleDateString("en-IN") : "date not provided";
    text("game-data-status", "DATASET UPDATED " + date.toUpperCase());
    return data;
  } catch (error) {
    console.error("Game FPS data unavailable:", error);
    text("game-data-status", "SOURCE UNAVAILABLE");
    showGameMessage("Published benchmark data could not be loaded.", "Check the internet connection and reopen this section. No FPS values are fabricated.");
    throw error;
  }
}
function showGameMessage(title, description) {
  const panel = $("game-result");
  panel.innerHTML = '<div class="game-empty"><span class="game-empty-icon">▹</span><strong>' + safeHtml(title) + '</strong><p>' + safeHtml(description || "") + '</p></div>';
}
function selectedGameRecords() {
  return state.games.filter((record) => {
    const resolution = String(record.resolution || record.metrics?.resolution || "").toLowerCase();
    const preset = String(record.graphics_preset || record.metrics?.graphics_preset || "").toLowerCase();
    return record.game_id === $("game-select").value &&
      resolution === $("game-resolution").value.toLowerCase() &&
      preset === $("game-preset").value.toLowerCase();
  });
}
function fillPresets() {
  const game = $("game-select").value;
  const resolution = $("game-resolution").value;
  const presets = Array.from(new Set(state.games.filter((r) =>
    r.game_id === game && String(r.resolution || r.metrics?.resolution || "").toLowerCase() === resolution.toLowerCase()
  ).map((r) => r.graphics_preset || r.metrics?.graphics_preset).filter(Boolean))).sort();
  const select = $("game-preset");
  select.replaceChildren();
  presets.forEach((preset) => select.add(new Option(preset, preset)));
  select.disabled = !presets.length;
  if (presets.includes("High")) select.value = "High";
  else if (presets.length) select.selectedIndex = 0;
}
function valueRange(record, mainKey, rangeKey) {
  const range = record[rangeKey] || record.metrics?.[rangeKey];
  const value = Number(record[mainKey] ?? record.metrics?.[mainKey]);
  if (Array.isArray(range) && range.length === 2) {
    const low = Math.min(Number(range[0]), Number(range[1]));
    const high = Math.max(Number(range[0]), Number(range[1]));
    if (Number.isFinite(low) && Number.isFinite(high) && Math.abs(high - low) > 0.1) return Math.round(low) + "–" + Math.round(high) + " FPS";
  }
  return Number.isFinite(value) ? Math.round(value) + " FPS" : "Not reported";
}
function renderGame() {
  const records = selectedGameRecords();
  if (!records.length) {
    showGameMessage("No matching measured game run.", "Try another resolution or preset. Pixetronics does not estimate or invent missing game results.");
    return;
  }
  records.sort((a, b) => {
    const official = Number(b.source === "official") - Number(a.source === "official");
    return official || Number(b.run_count || 1) - Number(a.run_count || 1) || String(b.date || "").localeCompare(String(a.date || ""));
  });
  const r = records[0];
  const average = valueRange(r, "avg_fps", "avg_fps_range");
  const low = valueRange(r, "p1_low", "p1_low_range");
  const details = [
    ["Test CPU", r.testbench_name || r.cpu || "Not listed"],
    ["Preset", r.graphics_preset || ""],
    ["Upscaling", r.upscaling || "Not listed"],
    ["Test date", r.date || "Not provided"],
    ["Result type", r.source === "community" ? "Community result" : "Official result"],
    ["GPU tested", r.gpu_name || state.selectedGpu?.identity?.name || ""]
  ];
  const detailHtml = details.map((item) => '<div><span>' + safeHtml(item[0]) + '</span><strong>' + safeHtml(item[1]) + '</strong></div>').join("");
  $("game-result").innerHTML =
    '<div class="game-result-card">' +
      '<div class="game-result-primary"><span>Published average FPS</span><strong>' + safeHtml(average.replace(" FPS", "")) + '</strong><small>' + safeHtml(r.game || "Selected game") + ' · ' + safeHtml(r.resolution || "") + '</small></div>' +
      '<div class="game-metric"><span>1% low</span><strong>' + safeHtml(low) + '</strong></div>' +
      '<div class="game-metric"><span>Recorded runs</span><strong>' + Number(r.run_count || 1).toLocaleString("en-IN") + '</strong></div>' +
      '<div class="game-result-details">' + detailHtml + '</div>' +
    '</div><p class="game-warning">Measured on the source test PC. This is not a live reading from your device or an exact prediction for your selected full build.</p>';
}
function refreshGpu() {
  const gpuSelect = $("gpu");
  const name = selectedOption("gpu");
  text("game-selected-gpu-name", name || "Select GPU in PC Builder");
  if (!state.gpuData || !name) return;
  const record = findGpu(state.gpuData, name, gpuSelect?.value);
  state.selectedGpu = record;
  state.games = record ? gameSummaries(record) : [];
  const select = $("game-select");
  const names = new Map();
  state.games.forEach((item) => { if (item.game_id && !names.has(item.game_id)) names.set(item.game_id, item.game || item.game_id); });
  const ids = Array.from(names.keys()).sort((a, b) => names.get(a).localeCompare(names.get(b)));
  select.replaceChildren();
  ids.forEach((id) => select.add(new Option(names.get(id), id)));
  select.disabled = !ids.length;
  $("game-resolution").disabled = !ids.length;
  if (!record) {
    $("game-preset").replaceChildren(new Option("No matching GPU data", ""));
    $("game-preset").disabled = true;
    showGameMessage("No direct GPU match was found.", "The selected family is not mapped to a source test model. Choose another GPU; we will not substitute another model's score.");
    return;
  }
  if (!ids.length) {
    $("game-preset").replaceChildren(new Option("No published game runs", ""));
    $("game-preset").disabled = true;
    showGameMessage("No game runs are published for this GPU.", "The source may add results later.");
    return;
  }
  select.selectedIndex = 0;
  fillPresets();
  renderGame();
}
async function openGameExplorer() {
  try {
    await loadGameData();
    refreshGpu();
  } catch (_) {
    // The status panel already explains the error and keeps the rest of the page usable.
  }
}
function initMenu() {
  const links = Array.from(document.querySelectorAll(".sidebar-nav a[href^='#']"));
  const targets = links.map((link) => $(link.hash.slice(1))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) links.forEach((link) => link.classList.toggle("active", link.hash === "#" + visible.target.id));
    }, { rootMargin: "-15% 0px -68% 0px", threshold: [0, 0.1, 0.3] });
    targets.forEach((target) => observer.observe(target));
  }
  links.forEach((link) => {
    link.addEventListener("click", () => {
      if (link.hash === "#game-fps") openGameExplorer();
      if (link.hash === "#studio3d") updateViewerText();
    });
  });
}
function initBuildIntegration() {
  const form = $("build-form");
  if (!form) return;
  form.addEventListener("change", (event) => {
    if (event.target && event.target.tagName === "SELECT") {
      updateViewerText();
      if (event.target.id === "gpu" && state.gpuData) refreshGpu();
    }
  });
  const observer = new MutationObserver(updateViewerText);
  observer.observe(form, { childList: true, subtree: true });
  updateViewerText();
}
function initGameControls() {
  $("game-select")?.addEventListener("change", () => { fillPresets(); renderGame(); });
  $("game-resolution")?.addEventListener("change", () => { fillPresets(); renderGame(); });
  $("game-preset")?.addEventListener("change", renderGame);
}
function init() {
  init3D();
  initMenu();
  initBuildIntegration();
  initGameControls();
  $("run-gpu-bench")?.addEventListener("click", startGpuTest);
  $("run-cpu-bench")?.addEventListener("click", runCpuTest);
  window.addEventListener("beforeunload", () => {
    state.renderer?.dispose();
    state.controls?.dispose();
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
