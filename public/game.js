import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8eb7cf);
scene.fog = new THREE.Fog(0x8eb7cf, 90, 330);
const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 800);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff,0x4a4038,2.1));
const sun = new THREE.DirectionalLight(0xffe3b2,2.5); sun.position.set(-45,90,35); sun.castShadow=true; scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat(0x777b75)); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);

const roadMat=mat(0x292d31), sidewalkMat=mat(0xb8b4a9), lineMat=mat(0xe8dfc3), glassMat=new THREE.MeshStandardMaterial({color:0x426777,roughness:.25,metalness:.25});
function box(w,h,d,material,x,y,z,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
box(600,.08,18,roadMat,0,.03,0,false); box(18,.08,600,roadMat,0,.04,0,false);
for(let i=-280;i<=280;i+=12){box(.16,.025,1.8,lineMat,i,.09,0,false);box(1.8,.025,.16,lineMat,0,.10,i,false)}
// Crosswalk stripes and pavements
for(let s of [-1,1]){box(600,.18,4,sidewalkMat,0,.12,s*11,false);box(4,.18,600,sidewalkMat,s*11,.12,0,false)}
for(let i=-8;i<=8;i++){box(.65,.03,3.4,lineMat,i*1.05,.12,-8,false);box(3.4,.03,.65,lineMat,-8,.12,i*1.05,false)}
// Dense Ximending-inspired city blocks
const palettes=[0xc7b8a1,0x9faeb0,0xd1c3b4,0x858e94,0xb7a58f,0x9dabb5,0xd4c9b9];
for(let x=-72;x<=72;x+=18) for(let z=-72;z<=72;z+=18){
 if(Math.abs(x)<17||Math.abs(z)<17) continue;
 const w=10+Math.random()*5,d=10+Math.random()*5,h=10+Math.random()*36;
 const b=box(w,h,d,mat(palettes[Math.floor(Math.random()*palettes.length)]),x,h/2,z);
 // facade window grid
 for(let yy=2;yy<h-1;yy+=3) for(let xx=-w/2+1;xx<w/2-1;xx+=2.5){
   const win=new THREE.Mesh(new THREE.BoxGeometry(.95,1.25,.08),glassMat);
   win.position.set(x+xx,yy,z+d/2+.045);scene.add(win);
 }
 // rooftop signboards
 if(Math.random()>.45){const sign=box(w*.75,1.4,.25,mat([0xe54b4b,0x2478a5,0xf1c84a,0x37a477][Math.floor(Math.random()*4)]),x,h*.68,z+d/2+.2);sign.userData.sign=true;}
}
// storefronts, trees, lamps and scooters
for(let i=0;i<18;i++){
 const side=i%2?1:-1, p=-70+i*8;
 box(5,4,5,mat([0x9e4c36,0x3d6e78,0x77714b][i%3]),side*17,2,p);
 box(5.2,.35,1.2,mat(0xf5c94b),side*17,3.8,p+2.7);
 // trees
 const tx=side*14.5,tz=p+4;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,3,7),mat(0x6a4830));trunk.position.set(tx,1.5,tz);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,7),mat(0x39744b));crown.position.set(tx,3.8,tz);scene.add(crown);
}
// Vehicle collection: Taiwan street-inspired compact cars, taxi, scooter, van, bus
const cars=[];
function makeCar(id,x,z,color,type="car"){
 const g=new THREE.Group(); const bodyH=type==="bus"?1.25:.65, length=type==="bus"?7:type==="van"?4.4:3.6, width=type==="scooter"?.65:1.75;
 const body=new THREE.Mesh(new THREE.BoxGeometry(width,bodyH,length),mat(color,.45));body.position.y=type==="scooter"?.7:.75;body.castShadow=true;g.add(body);
 if(type!=="scooter"){
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(width*.88,type==="bus"?1.3:.75,length*.48),glassMat);cabin.position.set(0,bodyH+0.25,-.15);g.add(cabin);
  const wheelMat=mat(0x17191c);
  for(const xx of [-width/2-.03,width/2+.03])for(const zz of [-length*.32,length*.32]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.18,12),wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(xx,.35,zz);g.add(wh)}
 } else {const seat=new THREE.Mesh(new THREE.BoxGeometry(.45,.45,.8),mat(0x242424));seat.position.set(0,1.1,-.1);g.add(seat);const wheel=new THREE.Mesh(new THREE.TorusGeometry(.28,.07,8,16),mat(0x151515));wheel.rotation.y=Math.PI/2;wheel.position.set(0,.35,.55);g.add(wheel)}
 g.position.set(x,0,z);scene.add(g);const obj={id,group:g,type,speed:0,occupied:false};cars.push(obj);return obj;
}
makeCar("taxi-1",-5,7,0xf2c52b);makeCar("sedan-1",4,7,0xe9e9e4);makeCar("scooter-1",7,4,0xd93636,"scooter");makeCar("van-1",-7,-7,0x4e86a6,"van");makeCar("bus-1",0,-13,0x278c78,"bus");makeCar("sedan-2",28,4,0x292c33);makeCar("scooter-2",-26,-4,0xeeeeee,"scooter");

const player=new THREE.Group();
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,4,8),mat(0x35a7ff));torso.position.y=1.25;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),mat(0xe0b18e));head.position.y=2.05;player.add(head);
const legs=new THREE.Mesh(new THREE.BoxGeometry(.55,.65,.35),mat(0x242b35));legs.position.y=.42;player.add(legs);scene.add(player);
let activeCar=null, myId=null, socket=null, playerName="玩家", playerColor="#35a7ff";
const remote={}; const keys={}; let yaw=0,pitch=-.15,mouseDown=false,lastSend=0;
const toast=t=>{const el=document.getElementById("toast");el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2600)};
document.getElementById("startBtn").onclick=()=>{
 playerName=document.getElementById("playerName").value.trim()||"玩家";
 playerColor=document.getElementById("playerColor").value;
 torso.material.color.set(playerColor);
 document.getElementById("setup").style.display="none";
 socket=io();
 socket.on("welcome",d=>{myId=d.id;Object.values(d.players).forEach(p=>{if(p.id!==myId)addRemote(p)});updateOnline()});
 socket.on("playerJoined",p=>{addRemote(p);updateOnline();toast(p.name+" 加入了西門町")});
 socket.on("playerUpdate",p=>{if(p.id!==myId){if(!remote[p.id])addRemote(p);remote[p.id].target=p;remote[p.id].name=p.name}});
 socket.on("playerLeft",id=>{if(remote[id]){scene.remove(remote[id].group);delete remote[id]}updateOnline()});
 socket.on("connect",()=>toast("多人連線已連接"));
};
function addRemote(p){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,4,8),mat(p.color||0xff8844));t.position.y=1.25;g.add(t);const h=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xe0b18e));h.position.y=2.05;g.add(h);scene.add(g);remote[p.id]={group:g,target:p,name:p.name};}
function updateOnline(){document.getElementById("online").textContent="線上 "+(Object.keys(remote).length+1)+" 人"}
function nearestCar(){let best=null,dist=4.5;for(const c of cars){const d=player.position.distanceTo(c.group.position);if(d<dist&&!c.occupied){best=c;dist=d}}return best}
function enterExit(){if(activeCar){activeCar.occupied=false;player.visible=true;player.position.copy(activeCar.group.position);player.position.x+=2.2;activeCar=null;toast("已下車");}
 else {const c=nearestCar();if(c){activeCar=c;c.occupied=true;player.visible=false;toast("已上車："+c.id)}else toast("附近沒有可上車的車輛")}}
addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="KeyE"&&!e.repeat)enterExit()});
addEventListener("keyup",e=>keys[e.code]=false);
renderer.domElement.addEventListener("click",()=>renderer.domElement.requestPointerLock?.());
addEventListener("mousemove",e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0025;pitch=Math.max(-.65,Math.min(.35,pitch-e.movementY*.0018))}});
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 if(activeCar){
   const c=activeCar, accel=keys.ShiftLeft||keys.ShiftRight?28:17;
   c.speed+=(forward*accel*dt); if(!forward)c.speed*=Math.pow(.08,dt); c.speed=Math.max(-10,Math.min(34,c.speed));
   if(keys.Space)c.speed*=Math.pow(.005,dt);
   c.group.rotation.y+=side*dt*(1.1+Math.abs(c.speed)*.025)*(c.speed<0?-1:1);
   c.group.translateZ(-c.speed*dt);
   player.position.copy(c.group.position);
   document.getElementById("mode").textContent="駕駛中 · "+Math.round(Math.abs(c.speed)*4)+" km/h";
 }else{
   const speed=(keys.ShiftLeft||keys.ShiftRight?11:6)*dt;
   const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
   const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
   player.position.addScaledVector(dir,-forward*speed);player.position.addScaledVector(right,side*speed);
   player.rotation.y=yaw;document.getElementById("mode").textContent="步行中";
 }
 const focus=activeCar?activeCar.group.position:player.position;
 const distance=activeCar?8:7;
 const desired=new THREE.Vector3(focus.x+Math.sin(yaw)*distance,focus.y+4.2+pitch*4,focus.z+Math.cos(yaw)*distance);
 camera.position.lerp(desired,.12);camera.lookAt(focus.x,focus.y+1.1,focus.z);
 for(const r of Object.values(remote)){const p=r.target;r.group.position.lerp(new THREE.Vector3(p.x,0,p.z),.18);r.group.rotation.y=p.yaw||0}
 if(socket&&socket.connected&&performance.now()-lastSend>80){lastSend=performance.now();socket.emit("update",{name:playerName,color:playerColor,x:focus.x,z:focus.z,yaw,inCar:!!activeCar,carId:activeCar?.id||null})}
 renderer.render(scene,camera);
}
animate();