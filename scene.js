import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
(() => {
 const stage=document.getElementById('horus-scene-stage'), canvas=document.getElementById('horus-scene'); if(!stage||!canvas)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=matchMedia('(pointer: coarse)').matches,mobile=matchMedia('(max-width: 760px)').matches,count=mobile?190:420,interval=mobile?1000/30:1000/45;
 let renderer;try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'low-power',depth:true,stencil:false})}catch(e){stage.classList.add('scene-fallback');return}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.15:1.5));renderer.setSize(innerWidth,innerHeight,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;renderer.setClearColor(0x111a2b,0);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.1,80);camera.position.set(0,0,10.5);scene.add(new THREE.AmbientLight(0xb9d4d9,.85));
 const a=new THREE.PointLight(0xc47d5d,15,18,2);a.position.set(-4,3,3);scene.add(a);const b=new THREE.PointLight(0x78b8cf,12,20,2);b.position.set(4,-2,1);scene.add(b);
 const coreGroup=new THREE.Group();coreGroup.position.set(coarse?-.25:-2.15,.25,-1.65);scene.add(coreGroup);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.12,2),new THREE.MeshStandardMaterial({color:0xb9d4d9,metalness:.72,roughness:.28,transparent:true,opacity:.48,wireframe:true}));coreGroup.add(core);
 const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,1),new THREE.MeshStandardMaterial({color:0xc47d5d,metalness:.78,roughness:.23,transparent:true,opacity:.25,wireframe:true}));coreGroup.add(inner);
 const rc=new THREE.Mesh(new THREE.TorusGeometry(1.62,.012,8,160),new THREE.MeshStandardMaterial({color:0xc47d5d,metalness:.8,roughness:.24,transparent:true,opacity:.78}));rc.rotation.set(.95,.25,.35);coreGroup.add(rc);
 const ri=new THREE.Mesh(new THREE.TorusGeometry(1.86,.007,6,160),new THREE.MeshStandardMaterial({color:0xb9d4d9,metalness:.65,roughness:.32,transparent:true,opacity:.42}));ri.rotation.set(.3,1.1,-.48);coreGroup.add(ri);
 const dots=[];const dg=new THREE.SphereGeometry(.045,10,10);for(let i=0;i<4;i++){const d=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({color:i%2?0xb9d4d9:0xc47d5d,emissive:i%2?0x31515b:0x63321e,emissiveIntensity:.8,metalness:.6,roughness:.25}));coreGroup.add(d);dots.push(d)}
 const satellites=[];for(let i=0;i<(mobile?2:4);i++){const g=new THREE.Group();g.position.set((i%2?1:-1)*(3.3+i*.24),(i-1.5)*1.45,-2.8-i*.55);g.add(new THREE.Mesh(new THREE.OctahedronGeometry(.32,0),new THREE.MeshStandardMaterial({color:i%2?0xb9d4d9:0xc47d5d,metalness:.66,roughness:.31,wireframe:true,transparent:true,opacity:.25})));const o=new THREE.Mesh(new THREE.TorusGeometry(.56,.006,5,64),new THREE.MeshBasicMaterial({color:i%2?0xb9d4d9:0xc47d5d,transparent:true,opacity:.28}));o.rotation.x=.9+i*.2;g.add(o);scene.add(g);satellites.push(g)}
 const base=new Float32Array(count*3),pos=new Float32Array(count*3),phase=new Float32Array(count);for(let i=0;i<count;i++){const k=i*3;base[k]=(Math.random()-.5)*(mobile?12:19);base[k+1]=(Math.random()-.5)*(mobile?8:12);base[k+2]=(Math.random()-.5)*8-1;phase[i]=Math.random()*Math.PI*2}pos.set(base);
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));scene.add(new THREE.Points(pg,new THREE.PointsMaterial({color:0xb9d4d9,size:mobile?.036:.045,sizeAttenuation:true,transparent:true,opacity:.7,depthWrite:false})));
 const links=[];for(let i=0;i<count;i++){const near=[],x=base[i*3],y=base[i*3+1],z=base[i*3+2];for(let j=i+1;j<count;j++){const dx=x-base[j*3],dy=y-base[j*3+1],dz=z-base[j*3+2],d=dx*dx+dy*dy+dz*dz;if(d<3.8)near.push([d,j])}near.sort((x,y)=>x[0]-y[0]);near.slice(0,2).forEach(v=>links.push([i,v[1]]))}
 const lp=new Float32Array(links.length*6),lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));scene.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x82aebd,transparent:true,opacity:mobile?.12:.18,depthWrite:false})));
 const grid=new THREE.GridHelper(32,36,0x466274,0x263e50);grid.position.set(0,-4.1,-2.7);grid.material.transparent=true;grid.material.opacity=.12;scene.add(grid);
 const p={x:0,y:0,tx:0,ty:0};let scroll=0,last=0;const clock=new THREE.Clock();
 function draw(t){p.x+=(p.tx-p.x)*.035;p.y+=(p.ty-p.y)*.035;coreGroup.position.x=(coarse?-.25:-2.15)+p.x*.5;coreGroup.position.y=.25+p.y*.32;core.rotation.y=t*.11+p.x*.28;core.rotation.x=Math.sin(t*.16)*.13+p.y*.22;inner.rotation.y=-t*.18;inner.rotation.x=t*.09;rc.rotation.z=.34+t*.12;ri.rotation.y=1.1+t*.08;
 dots.forEach((d,i)=>{const v=t*(.18+i*.025)+i*Math.PI*.5;d.position.set(Math.cos(v)*1.62,Math.sin(v*1.12)*.64,Math.sin(v)*1.1)});
 satellites.forEach((g,i)=>{g.rotation.x=t*(.06+i*.009);g.rotation.y=t*(i%2?.11:-.09);g.position.y=(i-1.5)*1.45+Math.sin(t*.35+i)*.12});
 for(let i=0;i<count;i++){const k=i*3,v=phase[i];pos[k]=base[k]+Math.sin(t*.18+v)*.07+p.x*(.22+(i%7)*.012);pos[k+1]=base[k+1]+Math.cos(t*.16+v)*.065-p.y*.16;pos[k+2]=base[k+2]+Math.sin(t*.13+v*1.4)*.08}pg.attributes.position.needsUpdate=true;
 for(let i=0;i<links.length;i++){const [x,y]=links[i],o=i*6,u=x*3,v=y*3;lp[o]=pos[u];lp[o+1]=pos[u+1];lp[o+2]=pos[u+2];lp[o+3]=pos[v];lp[o+4]=pos[v+1];lp[o+5]=pos[v+2]}lg.attributes.position.needsUpdate=true;
 camera.position.x+=(p.x*.62-camera.position.x)*.025;camera.position.y+=(p.y*.34-scroll*.22-camera.position.y)*.025;camera.lookAt(0,0,-.6);renderer.render(scene,camera)}
 function animate(now){if(document.hidden||now-last<interval)return;last=now;draw(clock.getElapsedTime())}
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.15:1.5));renderer.setSize(innerWidth,innerHeight,false);if(reduced)draw(0)}
 addEventListener('resize',resize,{passive:true});addEventListener('pointermove',e=>{if(!reduced&&!coarse){p.tx=e.clientX/innerWidth*2-1;p.ty=-((e.clientY/innerHeight)*2-1)}},{passive:true});
 addEventListener('scroll',()=>{scroll=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)renderer.setAnimationLoop(null);else if(!reduced){clock.start();renderer.setAnimationLoop(animate)}else draw(0)});
 if(reduced)draw(0);else renderer.setAnimationLoop(animate);
})();