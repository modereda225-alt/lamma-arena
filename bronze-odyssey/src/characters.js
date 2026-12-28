import * as THREE from "three";
const palette={red:0xb84d42,blue:0x3d829d,green:0x4c9166,violet:0x8065a8};
export function buildChampion(color="red"){
 const g=new THREE.Group(),metal=new THREE.MeshStandardMaterial({color:palette[color]||palette.red,metalness:.78,roughness:.26}),gold=new THREE.MeshStandardMaterial({color:0xd7ae65,metalness:.9,roughness:.2}),dark=new THREE.MeshStandardMaterial({color:0x20262a,metalness:.7,roughness:.3}),glow=new THREE.MeshStandardMaterial({color:0x9eeaff,emissive:0x1b7899,emissiveIntensity:1.8});
 const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 add(new THREE.CylinderGeometry(.42,.5,.18,32),dark,0,.1,0);
 add(new THREE.TorusGeometry(.36,.055,10,48),gold,0,.2,0).rotation.x=Math.PI/2;
 add(new THREE.CylinderGeometry(.28,.34,.48,12),metal,0,.48,0,1,1,1);
 add(new THREE.SphereGeometry(.25,20,16),metal,0,.9,0,1,1.12,.9);
 add(new THREE.ConeGeometry(.18,.38,8),gold,0,1.22,0);
 add(new THREE.BoxGeometry(.12,.28,.12),gold,-.32,.56,0,1,1,1.3);
 add(new THREE.BoxGeometry(.12,.28,.12),gold,.32,.56,0,1,1,1.3);
 add(new THREE.SphereGeometry(.045,10,8),glow,-.105,.94,.215);
 add(new THREE.SphereGeometry(.045,10,8),glow,.105,.94,.215);
 g.userData.animate=(t,active)=>{g.position.y=.28+Math.sin(t*2.2)*.035+(active?.05:0);g.rotation.y=Math.sin(t*.7)*.08};
 return g;
}