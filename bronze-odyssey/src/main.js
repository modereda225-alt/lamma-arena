import * as THREE from "three";
import {buildChampion} from "./characters.js";
import {createGame,rollDie,getLegalMoves,applyMove,chooseBotMove} from "./gameLogic.js";
import {createUI} from "./ui.js";
const host=document.getElementById("scene-container"),scene=new THREE.Scene();scene.background=new THREE.Color(0x101416);scene.fog=new THREE.Fog(0x101416,18,36);
const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,14,18);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xbac9d0,0x35241a,2));const key=new THREE.DirectionalLight(0xffd89a,3);key.position.set(-7,12,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);const rim=new THREE.PointLight(0x54a8bd,32,24);rim.position.set(7,5,-7);scene.add(rim);
const mat=(c,m=.55,r=.4)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const floor=new THREE.Mesh(new THREE.CylinderGeometry(9.4,9.6,.45,96),mat(0x29251e,.8,.6));floor.position.y=-.35;floor.receiveShadow=true;scene.add(floor);
const ring=new THREE.Mesh(new THREE.TorusGeometry(9.1,.13,12,120),mat(0xb98b4c,.85,.24));ring.rotation.x=Math.PI/2;ring.position.y=-.08;scene.add(ring);
const board=new THREE.Mesh(new THREE.CylinderGeometry(8.1,8.3,.2,96),mat(0x3b352d,.72,.42));board.position.y=-.1;board.receiveShadow=true;scene.add(board);
const center=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.4,.22,64),mat(0x171d1d,.55,.65));center.position.y=.03;scene.add(center);
const crown=new THREE.Mesh(new THREE.TorusKnotGeometry(.75,.12,80,12),mat(0xd7ac61,.82,.22));crown.position.y=.42;scene.add(crown);
const track=[];for(let i=0;i<40;i++){const a=i/40*Math.PI*2-Math.PI/2;const x=Math.cos(a)*6.9,z=Math.sin(a)*6.9;track.push(new THREE.Vector3(x,.15,z));const type=({4:"boost",11:"shield",17:"risk",24:"boost",31:"shield",37:"risk"})[i];const color=type==="boost"?0x397d5b:type==="shield"?0x397c91:type==="risk"?0x9c4c35:0x555047;const tile=new THREE.Mesh(new THREE.BoxGeometry(.92,.18,.92),mat(color,.55,.5));tile.position.set(x,0,z);tile.rotation.y=-a;tile.castShadow=true;tile.receiveShadow=true;scene.add(tile);const inset=new THREE.Mesh(new THREE.BoxGeometry(.72,.035,.72),mat(0x9b8968,.5,.5));inset.position.set(x,.11,z);scene.add(inset);if(type){const icon=new THREE.Mesh(new THREE.OctahedronGeometry(.18),mat(type==="boost"?0x8be1a7:type==="shield"?0x86d8f1:0xffa078,.25,.3));icon.position.set(x,.38,z);scene.add(icon)}}
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const x=Math.cos(a)*8.6,z=Math.sin(a)*8.6;const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,1.35,12),mat(0x51402b,.7,.38));p.position.set(x,.45,z);p.castShadow=true;scene.add(p);const cap=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),mat(0xd6a75f,.8,.22));cap.position.set(x,1.12,z);scene.add(cap)}
let game=createGame();const pawns=game.players.map(p=>{const g=buildChampion(p.color);scene.add(g);return g});
function sync(){game.players.forEach((p,i)=>{const pos=track[p.position];pawns[i].position.set(pos.x,.28,pos.z);pawns[i].scale.setScalar(game.turn===i?1.08:1);pawns[i].userData.animate=()=>{pawns[i].position.y=.28+Math.sin(performance.now()*.002+i)*.035}})}
const ui=createUI({roll:roll,move:move,restart:restart,moves:()=>getLegalMoves(game,game.roll),sound:enabled=>{if(enabled)tone(440,.08)},});
ui.render(game);sync();
let audio=null;function tone(freq,d=.12){if(!ui.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.06,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d)}catch{}}
function roll(){if(game.turn!==0||game.roll!==null||game.winner!==null)return;game.roll=rollDie();ui.render(game);tone(300+game.roll*55,.18);if(!getLegalMoves(game,game.roll).length){game.roll=null;game.turn=(game.turn+1)%4;ui.render(game);bot();}}
function move(m){if(game.turn!==0||game.roll===null)return;game=applyMove(game,m);sync();ui.render(game);tone(540,.15);bot()}
function bot(){if(game.winner!==null||game.turn===0)return;setTimeout(()=>{if(game.winner!==null||game.turn===0)return;game.roll=rollDie();const moves=getLegalMoves(game,game.roll);if(moves.length)game=applyMove(game,chooseBotMove(game,moves));else{game.roll=null;game.turn=(game.turn+1)%4;if(game.turn===0)game.round++}sync();ui.render(game);tone(380,.12);bot()},750)}
function restart(){game=createGame();sync();ui.render(game);ui.toast("بدأت مواجهة جديدة")}
let down=null,yaw=0,pitch=.35;renderer.domElement.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY]});window.addEventListener("pointerup",()=>down=null);window.addEventListener("pointermove",e=>{if(!down)return;yaw+=(e.clientX-down[0])*.006;pitch=Math.max(.05,Math.min(.8,pitch+(e.clientY-down[1])*.003));down=[e.clientX,e.clientY]});
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(host);resize();
function frame(t){requestAnimationFrame(frame);camera.position.set(Math.sin(yaw)*18,8+pitch*10,Math.cos(yaw)*18);camera.lookAt(0,.1,0);pawns.forEach(p=>{if(p.userData.animate)p.userData.animate(t)});renderer.render(scene,camera)}frame(0);
window.addEventListener("keydown",e=>{if(e.code==="Space"){e.preventDefault();roll()}});
