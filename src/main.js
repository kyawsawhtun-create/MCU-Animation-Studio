import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const mount = document.querySelector('#viewport');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080f20);
scene.fog = new THREE.Fog(0x080f20, 10, 30);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(5, 4, 7);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.2, 0);

scene.add(new THREE.HemisphereLight(0x9ecbff, 0x24152f, 2));
const keyLight = new THREE.DirectionalLight(0xffd99a, 3);
keyLight.position.set(4, 8, 5); keyLight.castShadow = true; scene.add(keyLight);
const rim = new THREE.PointLight(0x21c9ff, 18, 12); rim.position.set(-4, 3, -3); scene.add(rim);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30,30), new THREE.MeshStandardMaterial({color:0x101b30, roughness:.82}));
floor.rotation.x = -Math.PI/2; floor.position.y = -0.03; floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(20, 40, 0x31506d, 0x1b2c46); grid.position.y = 0.002; scene.add(grid);

const objects = [];
let hero = null, playing = false, frame = 0, last = 0, recorder = null, chunks = [];
const mat = (color, metalness=.25, roughness=.42) => new THREE.MeshStandardMaterial({color, metalness, roughness});
function addMesh(geometry, material, parent, pos, name) {
  const m = new THREE.Mesh(geometry, material); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; m.name=name; parent.add(m); return m;
}
function addHero() {
  const group = new THREE.Group(); group.name='MCU Hero';
  const gold=mat(0xc99b42,.72,.3), armor=mat(0x183d65,.65,.3), skin=mat(0xb97850,.12,.5), glow= new THREE.MeshStandardMaterial({color:0x24d9ff,emissive:0x087bba,emissiveIntensity:1.8,metalness:.4});
  addMesh(new THREE.CylinderGeometry(.34,.43,.9,12),armor,group,[0,1.15,0],'body');
  addMesh(new THREE.SphereGeometry(.29,20,16),skin,group,[0,1.83,0],'head');
  addMesh(new THREE.SphereGeometry(.32,16,12,0,Math.PI*2,0,Math.PI/2),gold,group,[0,2.02,0],'helmet');
  const armL=new THREE.Group(); armL.position.set(-.42,1.48,0); group.add(armL);
  addMesh(new THREE.CylinderGeometry(.11,.14,.62,10),gold,armL,[0,-.29,0],'left arm');
  const armR=new THREE.Group(); armR.position.set(.42,1.48,0); group.add(armR);
  addMesh(new THREE.CylinderGeometry(.11,.14,.62,10),gold,armR,[0,-.29,0],'right arm');
  addMesh(new THREE.CylinderGeometry(.15,.2,.55,10),armor,group,[-.2,.42,0],'left leg');
  addMesh(new THREE.CylinderGeometry(.15,.2,.55,10),armor,group,[.2,.42,0],'right leg');
  addMesh(new THREE.TorusGeometry(.25,.055,8,24),glow,group,[0,1.2,.31],'energy core').rotation.x=Math.PI/2;
  group.userData.armL=armL; group.userData.armR=armR;
  scene.add(group); objects.push(group); hero=group; return group;
}
function addPrimitive(type) {
  let mesh;
  if(type==='cube') mesh=addMesh(new THREE.BoxGeometry(1,1,1),mat(0x3c9fc1,.55,.3),scene,[0,.55,0],'Cube');
  if(type==='sphere') mesh=addMesh(new THREE.SphereGeometry(.55,32,24),mat(0xb17be8,.55,.25),scene,[0,.6,0],'Sphere');
  if(type==='lightning') {
    const points=[new THREE.Vector3(0,1.8,0),new THREE.Vector3(.25,1.25,0),new THREE.Vector3(-.12,.8,0),new THREE.Vector3(.18,.2,0)];
    const geo=new THREE.BufferGeometry().setFromPoints(points);
    mesh=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x42eaff}));
    scene.add(mesh); mesh.name='Energy Bolt';
  }
  if(mesh) objects.push(mesh);
}
function resize(){const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
window.addEventListener('resize',resize); resize();
addHero();

const timeline=document.querySelector('#timeline');
function setFrame(v){frame=Number(v);timeline.value=frame;document.querySelector('#timeReadout').textContent=`Frame ${frame} / 120`;}
timeline.addEventListener('input',e=>{setFrame(e.target.value); updateAnimation(frame/30);});
function updateAnimation(t){
  if(hero){hero.rotation.y=Math.sin(t*.7)*.18;hero.position.y=.04+Math.sin(t*2)*.045;hero.userData.armL.rotation.z=Math.sin(t*2)*.22-.12;hero.userData.armR.rotation.z=-Math.sin(t*2)*.22+.12;}
}
document.querySelector('#playBtn').onclick=()=>{playing=!playing;document.querySelector('#playBtn').textContent=playing?'❚❚ Pause':'▶ Play';};
document.querySelector('#stopBtn').onclick=()=>{playing=false;document.querySelector('#playBtn').textContent='▶ Play';setFrame(0);updateAnimation(0);};
document.querySelector('#keyBtn').onclick=()=>{document.querySelector('#sceneStatus').textContent=`KEY MARKED · FRAME ${frame}`;};
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const t=b.dataset.add;if(t==='hero')addHero();else addPrimitive(t);});
document.querySelector('#resetCamera').onclick=()=>{camera.position.set(5,4,7);controls.target.set(0,1.2,0);controls.update();};
document.querySelector('#clearScene').onclick=()=>{for(const o of [...objects]){scene.remove(o);const i=objects.indexOf(o);if(i>=0)objects.splice(i,1);}hero=null;document.querySelector('#sceneStatus').textContent='SCENE CLEARED';};

document.querySelector('#recordBtn').onclick=()=>{
  if(recorder?.state==='recording'){recorder.stop();return;}
  if(!renderer.domElement.captureStream || !window.MediaRecorder){alert('ဒီ Android WebView မှာ video recording မထောက်ပံ့သေးပါ။');return;}
  chunks=[];
  const stream=renderer.domElement.captureStream(30);
  let mime='video/webm;codecs=vp9'; if(!MediaRecorder.isTypeSupported(mime))mime='video/webm';
  recorder=new MediaRecorder(stream,{mimeType:mime});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onstop=()=>{const blob=new Blob(chunks,{type:'video/webm'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='MCU-Animation.webm';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);document.querySelector('#recordBtn').textContent='● Record';};
  recorder.start();document.querySelector('#recordBtn').textContent='■ Stop Recording';
};

function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;if(playing){setFrame((frame+dt*30)%121);updateAnimation(frame/30);}controls.update();renderer.render(scene,camera);}
requestAnimationFrame(animate);
