/* Jingle Bugs · three.js scene, world and meshes */
/* =========================================================
   THREE SETUP
   ========================================================= */
const cv=$('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene();
const cam=new THREE.OrthographicCamera(-10,10,10,-10,.1,200);
const CA0=Math.atan2(19,15),CR=Math.hypot(15,19);let camA=CA0;
cam.position.set(15,21,19);cam.lookAt(0,0,0);
const hemi=new THREE.HemisphereLight(0xc9d8ff,0x2a1840,.62);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0dc,.85);sun.position.set(-6,16,10);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:1,far:50});sun.shadow.bias=-.0008;
scene.add(sun);
const treeLight=new THREE.PointLight(0xffb34d,1.4,7);scene.add(treeLight);

const matCache={};
const M=(c,o={})=>{const k=c+JSON.stringify(o);return matCache[k]||(matCache[k]=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:.05,...o}))};
const E=(c,i=1)=>M(c,{emissive:c,emissiveIntensity:i});
function mesh(geo,mat,x=0,y=0,z=0,p){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(p)p.add(m);return m}
const box=(w,h,d,mat,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);

const redraws=[];
function textCanvas(lines,o={}){
 const c=document.createElement('canvas'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
 const draw=()=>{drawText(c,lines,o);t.needsUpdate=true};draw();redraws.push(draw);return t;
}
function drawText(c,lines,{w=256,h=128,bg='#0000',fg='#fff',font='800 46px Rubik'}={}){
 c.width=w;c.height=h;const x=c.getContext('2d');
 if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}
 x.fillStyle=fg;x.font=font;x.textAlign='center';x.textBaseline='middle';
 const L=Array.isArray(lines)?lines:[lines],lh=h/(L.length+.4);
 L.forEach((s,i)=>x.fillText(s,w/2,lh*(i+.7)));
}
const texCache={};
const ctex=(k,lines,o)=>texCache[k]||(texCache[k]=textCanvas(lines,o));
const labelCache={};
function labelTex(text,color){
 const k=text+color;if(labelCache[k])return labelCache[k];
 const c=document.createElement('canvas'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const e=labelCache[k]={t,a:1};
 const draw=()=>{const x=c.getContext('2d');x.font='800 44px Rubik';const w=Math.ceil(x.measureText(text).width)+40;c.width=w;c.height=64;
  x.font='800 44px Rubik';x.textAlign='center';x.textBaseline='middle';
  x.lineWidth=9;x.strokeStyle='#160b2b';x.strokeText(text,w/2,34);x.fillStyle=color;x.fillText(text,w/2,34);t.needsUpdate=true;e.a=w/64};
 draw();redraws.push(draw);return e;
}
function label(text,color='#fff',s=.34){
 const e=labelTex(text,color),{t,a}=e;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));
 s*=1.55;sp.scale.set(a*s,s,1);sp.renderOrder=20;sp.userData.lab=e;return sp;
}

/* ---------- static world ---------- */
const slab=box(1,.6,1,M(0x261a45),0,-.32,0,scene);slab.material=slab.material.clone();
const slab2=box(1,.25,1,M(0x3a2a63),0,-.6,0,scene);slab2.material=slab2.material.clone();
const gN=140,gl=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial(),gN);
const GC=[0xff4d5e,0xffcc4d,0x7de3ff,0x8be04e,0xff8ae2].map(c=>new THREE.Color(c));
function layoutRim(){
 slab.scale.set(W+3,1,H+3);slab2.scale.set(W+3.3,1,H+3.3);
 const per=2*(W+2.6+H+2.6),dm=new THREE.Object3D();for(let i=0;i<gN;i++){let t=i/gN*per,x,z;const a=W+2.6,b=H+2.6;
 if(t<a){x=-a/2+t;z=-b/2}else if(t<a+b){x=a/2;z=-b/2+(t-a)}else if(t<2*a+b){x=a/2-(t-a-b);z=b/2}else{x=-a/2;z=b/2-(t-2*a-b)}
 dm.position.set(x,.08+Math.sin(i*1.7)*.03,z);dm.updateMatrix();gl.setMatrixAt(i,dm.matrix);gl.setColorAt(i,GC[i%5])}
 gl.instanceMatrix.needsUpdate=true;
}
layoutRim();
scene.add(gl);
// tree + prod rack
const tree=new THREE.Group();scene.add(tree);
{
 const pt=textCanvas(['PROD'],{bg:'#141424',fg:'#8be04e',font:'900 64px Unbounded'});
 const rackMat=[M(0x1b1b2a),M(0x1b1b2a),M(0x23233a),M(0x1b1b2a),new THREE.MeshStandardMaterial({map:pt,emissive:0xffffff,emissiveIntensity:.25,emissiveMap:pt}),M(0x1b1b2a)];
 mesh(new THREE.BoxGeometry(1.3,.55,1.3),rackMat,0,.32,0,tree);
 tree.userData.leds=[];
 for(let i=0;i<6;i++){const l=box(.07,.05,.02,E(0x8be04e,2),-.45+i*.18,.15,.66,tree);tree.userData.leds.push(l)}
 [[1.15,1.3,1.15],[.9,1.1,1.75],[.62,.9,2.3]].forEach(([r,h,y])=>mesh(new THREE.ConeGeometry(r,h,9),M(0x1d8a4c,{roughness:.9}),0,y,0,tree));
 tree.userData.star=mesh(new THREE.OctahedronGeometry(.22),E(0xffcc4d,1.5),0,2.9,0,tree);
 for(let i=0;i<18;i++){const t=i/18,y=.9+t*1.75,r=1.1-t*.62,a=i*2.4;mesh(new THREE.SphereGeometry(.075,8,6),E(GC[i%5].getHex(),.9),Math.cos(a)*r*.82,y,Math.sin(a)*r*.82,tree)}
}
// snow
const SN=500,snowGeo=new THREE.BufferGeometry(),snowP=new Float32Array(SN*3);
for(let i=0;i<SN;i++){snowP[i*3]=rnd(-14,14);snowP[i*3+1]=rnd(0,14);snowP[i*3+2]=rnd(-10,10)}
snowGeo.setAttribute('position',new THREE.BufferAttribute(snowP,3));
scene.add(new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.07,transparent:true,opacity:.85,depthWrite:false})));
// helpers
const rangeRing=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),new THREE.MeshBasicMaterial({color:0xffcc4d,transparent:true,opacity:.7,depthTest:false}));
rangeRing.rotation.x=-Math.PI/2;rangeRing.renderOrder=4;rangeRing.visible=false;scene.add(rangeRing);
const rangeFill=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshBasicMaterial({color:0xffcc4d,transparent:true,opacity:.08,depthTest:false}));
rangeFill.rotation.x=-Math.PI/2;rangeFill.renderOrder=3;rangeFill.visible=false;scene.add(rangeFill);
const ghost=new THREE.Mesh(new THREE.BoxGeometry(.92,.06,.92),new THREE.MeshBasicMaterial({color:0x8be04e,transparent:true,opacity:.45,depthTest:false}));ghost.renderOrder=4;ghost.visible=false;scene.add(ghost);
function showRange(x,z,r,ok=true){rangeRing.visible=rangeFill.visible=true;rangeRing.position.set(x,.12,z);rangeFill.position.set(x,.11,z);rangeRing.scale.setScalar(r);rangeFill.scale.setScalar(r);const c=ok?0xffcc4d:0xff4d5e;rangeRing.material.color.setHex(c);rangeFill.material.color.setHex(c)}
function hideRange(){rangeRing.visible=rangeFill.visible=false}

/* ---------- per-level world ---------- */
let world=null,paths=[],pathSet=new Set(),blocked=new Set(),portals=[],L=LEVELS[0];
let coffeeSet=new Set(),wifiSet=new Set(),iceSet=new Set(),holeSet=new Set(),bridgeSet=new Set(),tileMesh={},bridgeObj=null;
const treeBase=new V3();
const tileGeo=new THREE.BoxGeometry(.96,.1,.96);
const K=(x,y)=>x+','+y;
/* procedural tile textures: light patterns, tinted by the floor colour */
const floorTexCache={};
function floorTex(kind){
 if(floorTexCache[kind])return floorTexCache[kind];
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,128,128);
 const rr=(a,b)=>a+Math.random()*(b-a);
 if(kind==='carpet'){for(let i=0;i<900;i++){x.fillStyle=`rgba(0,0,0,${rr(.03,.09)})`;x.fillRect(rr(0,128),rr(0,128),2,2)}x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=3;for(let i=16;i<128;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}}
 if(kind==='metal'){x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=4;x.strokeRect(4,4,120,120);x.fillStyle='rgba(0,0,0,.28)';[[14,14],[114,14],[14,114],[114,114]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,5,0,7);x.fill()});x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=2;for(let i=24;i<110;i+=12){x.beginPath();x.moveTo(24,i);x.lineTo(104,i);x.stroke()}}
 if(kind==='lino'){x.fillStyle='rgba(0,0,0,.1)';x.fillRect(0,0,64,64);x.fillRect(64,64,64,64);for(let i=0;i<260;i++){x.fillStyle=`rgba(80,50,20,${rr(.04,.12)})`;x.fillRect(rr(0,128),rr(0,128),rr(1,4),1)}x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;x.beginPath();x.moveTo(rr(0,60),rr(0,128));x.lineTo(rr(60,128),rr(0,128));x.stroke()}
 if(kind==='roof'){x.fillStyle='rgba(0,0,0,.14)';for(let r=0;r<4;r++)for(let k=-1;k<5;k++){const ox=k*32+(r%2?16:0),oy=r*32;x.beginPath();x.arc(ox+16,oy+8,17,0,Math.PI);x.lineTo(ox,oy);x.fill()}x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<2;i++){x.beginPath();x.ellipse(rr(10,118),rr(10,118),rr(6,14),rr(3,6),rr(0,3),0,7);x.fill()}}
 if(kind==='pad'){for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${rr(.04,.12)})`;x.fillRect(rr(0,128),rr(0,128),2,2)}x.fillStyle='rgba(255,210,80,.5)';for(let i=8;i<128;i+=28)x.fillRect(4,i,6,14)}
 if(kind==='turf'){for(let i=0;i<500;i++){x.strokeStyle=`rgba(0,0,0,${rr(.05,.14)})`;x.lineWidth=1.5;const a=rr(0,128),b=rr(0,128);x.beginPath();x.moveTo(a,b);x.lineTo(a+rr(-2,2),b-rr(3,7));x.stroke()}}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return floorTexCache[kind]=t;
}
const floorMat=(kind,c)=>{const k='fl'+kind+c;return matCache[k]||(matCache[k]=new THREE.MeshStandardMaterial({color:c,map:floorTex(kind),roughness:.85,metalness:kind==='metal'?.25:.03}))};
const wifiTexture=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.lineCap='round';x.strokeStyle='#e2e8f0';x.lineWidth=9;
 [46,32,18].forEach(r=>{x.beginPath();x.arc(64,86,r,Math.PI*1.22,Math.PI*1.78);x.stroke()});x.fillStyle='#e2e8f0';x.beginPath();x.arc(64,86,6,0,7);x.fill();
 x.strokeStyle='#ff4d5e';x.lineWidth=11;x.beginPath();x.moveTo(26,24);x.lineTo(102,104);x.stroke();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
const wifiMat=new THREE.MeshBasicMaterial({map:wifiTexture,transparent:true,depthWrite:false});
function treeBlocks(lv){if(lv.tree)return lv.tree;const r=lv.treeRow,b=[];for(const x of[W-2,W-1])for(const y of[r-1,r,r+1])b.push([x,y]);return b}
function edgeOut([x,y]){return x===0?[-1.4,y]:x===W-1?[W+.4,y]:y===0?[x,-1.4]:[x,H+.4]}
function makePath(gp,tc){
 const st=edgeOut(gp[0]),last=gp[gp.length-1],dx=tc[0]-last[0],dy=tc[1]-last[1],dl=Math.hypot(dx,dy),k=(dl-.6)/dl;
 const pts=[st,...gp,[last[0]+dx*k,last[1]+dy*k]].map(([x,y])=>new V3(wx(x),0,wz(y)));
 const segs=[];let len=0;for(let i=0;i<pts.length-1;i++){const l=pts[i].distanceTo(pts[i+1]);segs.push({a:pts[i],b:pts[i+1],l,s:len});len+=l}
 return{pts,segs,len,start:gp[0]};
}
function pathAt(pi,d,out){const P=paths[pi];d=clamp(d,0,P.len);for(const s of P.segs)if(d<=s.s+s.l)return out.copy(s.a).lerp(s.b,(d-s.s)/s.l);return out.copy(P.pts[P.pts.length-1])}
const tilesOf=gp=>{const o=[];for(let i=0;i<gp.length-1;i++){let[x,y]=gp[i];const[c,d]=gp[i+1],sx=Math.sign(c-x),sy=Math.sign(d-y);o.push(K(x,y));while(x!==c||y!==d){x+=sx;y+=sy;o.push(K(x,y))}}return o};
function themeOf(lv){return THEMES[lv.theme||'office']}
function buildWorld(lv){
 if(world)scene.remove(world);
 W=lv.w||16;H=lv.h||10;layoutRim();
 world=new THREE.Group();scene.add(world);
 pathSet=new Set();blocked=new Set();portals=[];tileMesh={};bridgeObj=null;
 coffeeSet=new Set((lv.beans||[]).map(([x,y])=>K(x,y)));wifiSet=new Set((lv.nowifi||[]).map(([x,y])=>K(x,y)));holeSet=new Set((lv.holes||[]).map(([x,y])=>K(x,y)));iceSet=new Set();bridgeSet=new Set();
 const tb=treeBlocks(lv),tc=[tb.reduce((a,b)=>a+b[0],0)/tb.length,tb.reduce((a,b)=>a+b[1],0)/tb.length];
 tb.forEach(([x,y])=>blocked.add(K(x,y)));
 paths=lv.paths.map(gp=>{tilesOf(gp).forEach(k=>pathSet.add(k));return makePath(gp,tc)});
 if(lv.bridge){const bp=makePath(lv.bridge.path,tc);bp.closed=true;bp.bridge=true;paths.push(bp);tilesOf(lv.bridge.path).forEach(k=>{if(!pathSet.has(k)){bridgeSet.add(k)}})}
 (lv.ice||[]).forEach(gp=>tilesOf(gp).forEach(k=>iceSet.add(k)));
 treeBase.set(wx(tc[0]),0,wz(tc[1]));tree.position.copy(treeBase);treeLight.position.set(treeBase.x,2,treeBase.z);
 const th=themeOf(lv);
 slab.material.color.setHex(lv.slab||th.slab);slab2.material.color.setHex(th.rim||0x3a2a63);
 hemi.color.setHex(th.hemi[0]);hemi.groundColor.setHex(th.hemi[1]);hemi.intensity=th.hemi[2];sun.color.setHex(th.sun[0]);sun.intensity=th.sun[1];
 const fl=lv.floor||th.floor;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=K(x,y);
  if(holeSet.has(k)){blocked.add(k);const hm=new THREE.Mesh(tileGeo,new THREE.MeshBasicMaterial({color:0x030108}));hm.position.set(wx(x),.035,wz(y));world.add(hm);
   [[0,-.47,.98,.06],[0,.47,.98,.06],[-.47,0,.06,.98],[.47,0,.06,.98]].forEach(([dx,dz,sx,sz])=>{const r=box(sx,.06,sz,M(0x4b5563,{roughness:.6}),wx(x)+dx,.07,wz(y)+dz,world);r.castShadow=false});continue}
  if(bridgeSet.has(k)){blocked.add(k);const m=mesh(tileGeo,M(0x38bdf8,{roughness:.1,metalness:.2,emissive:0x0369a1,emissiveIntensity:.55,transparent:true,opacity:.9}),wx(x),-.06,wz(y),world);m.castShadow=false;tileMesh[k]=m;
   if((x+y)%2)box(.5,.04,.14,M(0x7a5233),wx(x)+rnd(-.2,.2),.0,wz(y)+rnd(-.25,.25),world).rotation.y=rnd(0,3);continue}
  const p=pathSet.has(k),ice=iceSet.has(k);
  const mat=p?(ice?M(0xbfe9ff,{roughness:.15,metalness:.2,emissive:0x5fb6e8,emissiveIntensity:.18}):M(th.path||0xeef2ff,{roughness:.95})):floorMat(th.tex,coffeeSet.has(k)?0x8a5a2b:wifiSet.has(k)?th.wifi||0x5b3a4a:fl[(x+y)%2]);
  const m=mesh(tileGeo,mat,wx(x),p?-.03:.03,wz(y),world);m.castShadow=false;tileMesh[k]=m;
  if(coffeeSet.has(k))coffeeSpot(x,y);
  if(wifiSet.has(k)){const pl=new THREE.Mesh(new THREE.PlaneGeometry(.62,.62),wifiMat);pl.rotation.x=-Math.PI/2;pl.position.set(wx(x),.09,wz(y));pl.renderOrder=2;world.add(pl)}
 }
 for(const k of pathSet){if(iceSet.has(k))continue;const[x,y]=k.split(',').map(Number);for(let i=0;i<2;i++){const s=mesh(new THREE.SphereGeometry(rnd(.08,.14),8,6),M(th.pathDot||0xffffff,{roughness:1}),wx(x)+rnd(-.4,.4),.02,wz(y)+rnd(-.4,.4),world);s.scale.y=.35;s.castShadow=false}}
 lv.decor.forEach(([x,y,k])=>{if(pathSet.has(K(x,y))||blocked.has(K(x,y))||holeSet.has(K(x,y))||bridgeSet.has(K(x,y)))return;blocked.add(K(x,y));decor(x,y,k)});
 if(lv.bridge){const bt=[...bridgeSet].map(k=>k.split(',').map(Number));const mid=bt[Math.floor(bt.length/2)];if(mid){const sg=label(lv.bridge.sign||_t('міст будується'),'#7de3ff',.22);sg.position.set(wx(mid[0]),.9,wz(mid[1]));world.add(sg);bridgeObj=sg}}
 const starts=[...new Map(paths.map(p=>[K(...p.start),p])).values()];
 starts.forEach((P,pi)=>{
  const [sx,sy]=P.start,o=edgeOut(P.start),ox=o[0]+(o[0]<0?.3:o[0]>=W?-.3:0),oy=o[1]+(o[1]<0?.3:o[1]>=H?-.3:0),side=sx===0||sx===W-1;
  const g=new THREE.Group();g.position.set(wx(ox),0,wz(oy));world.add(g);g.rotation.y=side?0:Math.PI/2;
  const ring=mesh(new THREE.TorusGeometry(.62,.1,10,32),E(0x8be04e,1.4),0,.75,0,g);ring.rotation.y=Math.PI/2;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(.55,32),new THREE.MeshBasicMaterial({color:0x2b6b0f,transparent:true,opacity:.75,side:THREE.DoubleSide}));disc.position.y=.75;disc.rotation.y=Math.PI/2;g.add(disc);
  box(.3,.18,1.5,M(0x1b1b2a),0,.09,0,g);
  const sg=label(lv.portals?.[pi]||'GrinchGPT','#8be04e',.3);sg.position.set(0,1.7,0);g.add(sg);
  const pl_=new THREE.PointLight(0x8be04e,1.6,5);pl_.position.set(0,1,0);g.add(pl_);
  portals.push({ring,light:pl_,bridge:!!P.bridge});
 });
 document.body.style.setProperty('--sky1',lv.sky?.[0]||th.sky[0]);document.body.style.setProperty('--sky2',lv.sky?.[1]||th.sky[1]);
}
function coffeeSpot(x,y){const g=new THREE.Group();g.position.set(wx(x)+.3,.08,wz(y)-.3);world.add(g);
 mesh(new THREE.CylinderGeometry(.11,.08,.16,12),M(0xffffff),0,.08,0,g);mesh(new THREE.CylinderGeometry(.09,.09,.02,12),M(0x3b2412),0,.16,0,g);
 const h=mesh(new THREE.TorusGeometry(.05,.015,6,12),M(0xffffff),.12,.09,0,g);
 const r=new THREE.Mesh(new THREE.RingGeometry(.42,.46,32),new THREE.MeshBasicMaterial({color:0xffcc4d,transparent:true,opacity:.55,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(wx(x),.1,wz(y));world.add(r)}
function openBridge(){
 const pb=paths.find(p=>p.bridge&&p.closed);if(!pb)return;pb.closed=false;
 for(const k of bridgeSet){const m=tileMesh[k];if(m){m.material=M(0xb98b5a,{roughness:.9});m.position.y=-.03;const[x,y]=k.split(',').map(Number);for(let i=-1;i<=1;i++)box(.9,.03,.12,M(0x7a5233),wx(x),.03,wz(y)+i*.3,world).castShadow=false}pathSet.add(k);blocked.delete(k)}
 if(bridgeObj){world.remove(bridgeObj);bridgeObj=null}
 banner(L.bridge.title||_t('Міст відкрито'),L.bridge.sub||_t('тепер вороги підуть і цим шляхом'));beep([392,523,659],.1,'triangle',.05);
}
const tileK=v=>K(Math.floor(v.x+W/2),Math.floor(v.z+H/2));
function decor(x,y,k){const g=new THREE.Group();g.position.set(wx(x),.08,wz(y));world.add(g);
 const lab=(t,c,s=.2,h=1)=>{const l=label(t,c,s);l.position.y=h;g.add(l)};
 if(k==='coffee'){box(.5,.7,.45,M(0x2b2b33),0,.35,0,g);box(.36,.18,.06,E(0xff4d5e,.6),0,.55,.23,g);box(.14,.14,.14,M(0xffffff),0,.12,.18,g);lab(_t('кава'),'#ffcc4d')}
 if(k==='plant'){mesh(new THREE.CylinderGeometry(.2,.16,.35,10),M(0xc2703d),0,.17,0,g);mesh(new THREE.ConeGeometry(.32,.7,7),M(0x2f9e57),0,.7,0,g);mesh(new THREE.SphereGeometry(.05),E(0xff4d5e),.12,.65,.12,g)}
 if(k==='printer'){box(.7,.35,.5,M(0xd9d9e3),0,.18,0,g);box(.4,.02,.3,M(0xffffff),0,.38,.05,g);lab('PC LOAD LETTER','#ff8ae2',.15,.8)}
 if(k==='gifts'){[[0,0,.4,0xff4d5e],[.3,.2,.28,0x7de3ff],[-.25,.25,.3,0xffcc4d]].forEach(([a,b,s,c])=>{box(s,s,s,M(c),a,s/2,b,g);box(s+.02,s*.2,s*.2+.02,M(0xffffff),a,s/2,b,g)})}
 if(k==='xmas'){mesh(new THREE.CylinderGeometry(.35,.35,.1,16),M(0x3a2a63),0,.05,0,g);[0x3b82f6,0x14b8a6,0xec4899].forEach((c,i)=>{box(.22,.22,.22,M(c),Math.cos(i*2.1)*.15,.2+i*.05,Math.sin(i*2.1)*.15,g)});lab(_t('тімбілдінг'),'#7de3ff',.17,.75)}
 if(k==='server'){box(.6,1.1,.55,M(0x1b1b2a),0,.55,0,g);for(let i=0;i<5;i++)box(.4,.04,.02,E(i%2?0x7de3ff:0x8be04e,1.5),0,.25+i*.18,.28,g)}
 if(k==='crt'){box(.55,.45,.5,M(0xd8cfb4),0,.35,0,g);box(.42,.32,.02,E(0x2f7d32,.8),0,.37,.26,g);box(.3,.1,.3,M(0xc9bfa2),0,.07,0,g);lab('COBOL','#8be04e',.17,.85)}
 if(k==='bean'){const b=mesh(new THREE.SphereGeometry(.35,12,10),M(0xff8ae2),0,.2,0,g);b.scale.y=.6}
 if(k==='board'){box(.8,.6,.06,M(0xffffff),0,.55,0,g);box(.06,.3,.06,M(0x777777),0,.12,0,g);[[-.25,.65,0xffd84d],[0,.6,0x7de3ff],[.25,.7,0xff8ae2],[-.15,.45,0x8be04e],[.15,.45,0xffd84d]].forEach(([a,b,c])=>box(.14,.12,.02,M(c),a,b,.04,g));lab('Kanban','#ffcc4d',.16,1.05)}
 if(k==='reindeer'){const B=M(0x8b5a2b);box(.5,.25,.22,B,0,.42,0,g);[-.17,.17].forEach(a=>[-.07,.07].forEach(b=>box(.06,.3,.06,B,a,.15,b,g)));box(.16,.16,.16,B,.28,.62,0,g);mesh(new THREE.SphereGeometry(.05),E(0xff3344,2),.37,.6,0,g);box(.03,.2,.03,M(0x5a3b1a),.26,.78,-.06,g);box(.03,.2,.03,M(0x5a3b1a),.26,.78,.06,g)}
 if(k==='desk'){box(.8,.06,.5,M(0xd9b38c),0,.42,0,g);[[-.35,-.2],[.35,-.2],[-.35,.2],[.35,.2]].forEach(([a,b])=>box(.05,.4,.05,M(0x6b7280),a,.2,b,g));box(.36,.24,.03,E(0x7de3ff,.7),0,.62,-.12,g);box(.06,.12,.06,M(0x333333),0,.5,-.12,g);mesh(new THREE.CylinderGeometry(.05,.04,.1,10),M(0xffffff),.25,.5,.1,g)}
 if(k==='mainframe'){box(.85,1.3,.7,M(0xcfc5a8),0,.65,0,g);[-.2,.2].forEach(a=>{const r=mesh(new THREE.CylinderGeometry(.14,.14,.04,16),M(0x3b3b3b),a,.95,.36,g);r.rotation.x=Math.PI/2});for(let i=0;i<6;i++)box(.05,.04,.02,E(i%2?0xffcc4d:0xff4d5e,1.6),-.3+i*.12,.45,.36,g);lab('IBM 1987','#ffcc4d',.15,1.5)}
 if(k==='pipe'){const p_=mesh(new THREE.CylinderGeometry(.09,.09,.9,10),M(0x8a8f98,{metalness:.6,roughness:.4}),0,.5,0,g);p_.rotation.z=Math.PI/2;box(.06,.5,.06,M(0x6b7280),-.35,.25,0,g);box(.06,.5,.06,M(0x6b7280),.35,.25,0,g);mesh(new THREE.SphereGeometry(.06),E(0xff4d5e,1),0,.62,0,g)}
 if(k==='chimney'){box(.5,.8,.5,M(0x9a3b2a),0,.4,0,g);box(.58,.1,.58,M(0x6b2a1e),0,.82,0,g);const sn=mesh(new THREE.SphereGeometry(.3,10,8),M(0xffffff,{roughness:1}),0,.88,0,g);sn.scale.y=.35;for(let i=0;i<3;i++){const sm=mesh(new THREE.SphereGeometry(.1+i*.04,8,6),M(0xd1d5db,{transparent:true,opacity:.5}),i*.05,1.1+i*.22,0,g);sm.castShadow=false}}
 if(k==='beacon'){mesh(new THREE.CylinderGeometry(.12,.16,.3,10),M(0x374151),0,.15,0,g);mesh(new THREE.SphereGeometry(.1),E(0xff4d5e,2.2),0,.36,0,g)}
 if(k==='antenna'){box(.06,1.3,.06,M(0x9ca3af,{metalness:.5}),0,.65,0,g);[.5,.8,1.1].forEach((h,i)=>box(.5-i*.12,.03,.03,M(0x9ca3af),0,h,0,g));mesh(new THREE.SphereGeometry(.06),E(0xff4d5e,2),0,1.32,0,g)}
 if(k==='sleigh'){box(.8,.2,.45,M(0xc81e3a),0,.25,0,g);box(.15,.3,.45,M(0xc81e3a),-.35,.4,0,g);box(.9,.04,.04,M(0xffcc4d),0,.06,.18,g);box(.9,.04,.04,M(0xffcc4d),0,.06,-.18,g);box(.3,.25,.3,M(0x7de3ff),.1,.45,0,g)}
}

/* ---------- builders ---------- */
const skin=M(0xf1c27d),hatM=M(0xe0303f),whiteM=M(0xffffff);
function towerMesh(type,lv){
 const g=new THREE.Group(),c=TT[type].color;
 box(.82,.08,.82,M(0x1f1538),0,.04,0,g);
 box(.72,.06,.42,M(0x9b6b43),0,.46,.14,g);
 box(.06,.42,.38,M(0x7a5233),-.32,.23,.14,g);box(.06,.42,.38,M(0x7a5233),.32,.23,.14,g);
 box(.34,.02,.24,M(0x2a2a35),0,.5,.16,g);
 const scr=box(.34,.24,.02,E(c,.9),0,.62,.27,g);scr.rotation.x=-.25;
 const robot=type==='ai';
 box(.38,.4,.26,robot?M(0x9aa3b5,{metalness:.5,roughness:.35}):M(c),0,.62,-.2,g);
 box(.12,.3,.12,M(0x2a2140),-.1,.27,-.2,g);box(.12,.3,.12,M(0x2a2140),.1,.27,-.2,g);
 box(.3,.28,.28,robot?M(0xc4cbe0,{metalness:.5,roughness:.3}):skin,0,.98,-.2,g);
 if(robot){box(.22,.06,.02,E(0x7de3ff,2),0,1,-.05,g);box(.02,.18,.02,M(0x666b7a),0,1.2,-.2,g);mesh(new THREE.SphereGeometry(.05),E(0xff4d5e,2),0,1.3,-.2,g)}
 else{
  box(.06,.06,.02,M(0x1a1a1a),-.07,1.0,-.055,g);box(.06,.06,.02,M(0x1a1a1a),.07,1.0,-.055,g);
  if(type==='ops'){mesh(new THREE.CylinderGeometry(.19,.19,.1,12),M(0xffcc4d),0,1.15,-.2,g);box(.42,.03,.42,M(0xffcc4d),0,1.12,-.2,g)}
  else if(type==='sec'){box(.36,.12,.34,M(0x1f1f24),0,1.17,-.21,g);box(.36,.3,.06,M(0x1f1f24),0,1.0,-.36,g);box(.26,.06,.03,M(0x050505),0,1.01,-.05,g)}
  else{const hat=mesh(new THREE.ConeGeometry(.17,.34,10),hatM,.03,1.28,-.22,g);hat.rotation.z=-.35;
   mesh(new THREE.SphereGeometry(.055,8,6),whiteM,.14,1.42,-.22,g);mesh(new THREE.CylinderGeometry(.17,.17,.06,12),whiteM,0,1.13,-.2,g)}
 }
 if(type==='dev'){const hp=mesh(new THREE.TorusGeometry(.17,.03,6,16,Math.PI),M(0x222222),0,1.04,-.2,g);hp.rotation.y=Math.PI/2;box(.05,.1,.1,M(0x222222),-.17,.98,-.2,g);box(.05,.1,.1,M(0x222222),.17,.98,-.2,g)}
 if(type==='qa'){mesh(new THREE.TorusGeometry(.08,.02,6,16),M(0xd7dbe6,{metalness:.6}),.28,.78,-.02,g);box(.03,.14,.03,M(0x5a3b22),.28,.65,-.04,g)}
 if(type==='des'){const p=mesh(new THREE.CylinderGeometry(.12,.12,.02,12),M(0xe8c99b),-.28,.72,-.05,g);p.rotation.x=1.2;[0xff4d5e,0x3b82f6,0xffcc4d].forEach((cc,i)=>mesh(new THREE.SphereGeometry(.025),M(cc),-.28+(i-1)*.06,.76,-.02,g))}
 if(type==='lead'){box(.06,.22,.02,M(0x1d4ed8),0,.66,-.065,g);const cb=box(.18,.24,.02,M(0xd6b36a),.28,.72,-.05,g);cb.rotation.x=-.4;box(.14,.16,.01,whiteM,.28,.72,-.035,g).rotation.x=-.4}
 if(type==='po'){box(.06,.22,.02,M(0x15803d),0,.66,-.065,g);box(.02,.55,.02,M(0x777777),.3,.78,-.05,g);box(.22,.14,.02,E(0x22c55e,.8),.41,.98,-.05,g)}
 if(type==='sec'){box(.16,.2,.02,E(0xdc2626,.5),-.28,.7,-.04,g)}
 if(type==='intern'){box(.26,.3,.12,M(0x65a30d),0,.66,-.38,g);g.scale.setScalar(.88)}
 if(type==='ops'){box(.22,.18,.2,M(0x1b1b2a),-.22,.58,.12,g);box(.16,.03,.01,E(0x8be04e,2),-.22,.62,.225,g);box(.16,.03,.01,E(0x7de3ff,2),-.22,.55,.225,g)}
 const pips=new THREE.Group();g.add(pips);g.userData.pips=pips;setPips(g,lv);
 return g;
}
function setPips(g,lv){const p=g.userData.pips;while(p.children.length)p.remove(p.children[0]);for(let i=0;i<=lv;i++)box(.1,.1,.03,E(0xffcc4d,1.2),-.15+i*.15,.3,.37,p)}

const bugMat=M(0x5fbf2a,{roughness:.5}),bugDark=M(0x2c5c12);
function bossMesh(T){
 const g=new THREE.Group();g.userData.legs=[];g.userData.rings=[];
 const fc=T.glow?'#7de3ff':'#8be04e';
 const faceMat=f=>{const ft=ctex('face'+f,[f],{bg:'#0b1a05',fg:fc,font:`900 ${f.length>3?70:100}px Unbounded`});return new THREE.MeshStandardMaterial({map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.8})};
 const G=M(T.color,{roughness:.5}),D=M(T.dark),face=faceMat(T.face);
 const hat=(x,y,z,s=1,p=g)=>{const h=mesh(new THREE.ConeGeometry(.45*s,.8*s,12),hatM,x+.15*s,y+.25*s,z,p);h.rotation.z=-.5;mesh(new THREE.SphereGeometry(.12*s),whiteM,x+.52*s,y+.47*s,z,p);mesh(new THREE.CylinderGeometry(.48*s,.48*s,.14*s,14),whiteM,x,y,z,p)};
 const sh=T.shape||'bot';let top=3;
 if(sh==='bot'){
  mesh(new THREE.BoxGeometry(1.1,.95,1),[G,G,G,G,face,G],0,1.45,0,g);
  box(.85,.6,.7,D,0,.65,0,g);
  box(.22,.35,.22,D,-.25,.18,0,g);box(.22,.35,.22,D,.25,.18,0,g);
  g.userData.legs=[box(.2,.6,.2,D,-.55,.75,0,g),box(.2,.6,.2,D,.55,.75,0,g)];
  hat(0,1.95,0);
 }
 if(sh==='ghost'){
  const m=new THREE.MeshStandardMaterial({color:T.color,emissive:T.dark,emissiveIntensity:.7,roughness:.3});
  const b=mesh(new THREE.SphereGeometry(.75,20,16),m,0,1.55,0,g);b.scale.y=1.1;
  mesh(new THREE.ConeGeometry(.74,1.3,20,1,true),m,0,.62,0,g).rotation.x=Math.PI;
  mesh(new THREE.BoxGeometry(.86,.56,.05),[D,D,D,D,face,D],0,1.6,.8,g);
  g.userData.legs=[-1,1].map(s=>{const a=mesh(new THREE.CylinderGeometry(.07,.03,.9,8),m,s*.8,1.15,0,g);a.rotation.z=s*.6;return a});
  for(let i=0;i<5;i++){const w=mesh(new THREE.SphereGeometry(.09,8,6),E(0xc4b5fd,1.5),Math.cos(i*1.26)*1.05,1+i*.22,Math.sin(i*1.26)*1.05,g);g.userData.rings.push(w)}
  hat(0,2.35,0,.9);top=3.2;
 }
 if(sh==='rack'){
  box(1.3,2.1,1.05,D,0,1.25,0,g);
  mesh(new THREE.BoxGeometry(1.0,.7,.04),[G,G,G,G,face,G],0,1.85,.54,g);
  for(let r=0;r<5;r++){box(1.0,.12,.03,M(0x2a2f38),0,.45+r*.2,.53,g);for(let k=0;k<6;k++)box(.05,.04,.02,E(k%3?0x8be04e:0xffcc4d,1.6),-.4+k*.16,.45+r*.2,.55,g)}
  for(let i=0;i<4;i++)box(1.32,.03,1.07,M(0x8be04e,{emissive:0x8be04e,emissiveIntensity:.6}),0,.5+i*.5,0,g);
  [[-.5,-.4],[.5,-.4],[-.5,.4],[.5,.4]].forEach(([x,z])=>box(.18,.2,.18,M(0x1b1b2a),x,.1,z,g));
  g.userData.legs=[-1,1].map(s=>box(.18,.9,.18,G,s*.75,1.3,0,g));
  hat(0,2.35,0,.95);top=3.3;
 }
 if(sh==='board'){
  box(1.7,1.15,.12,M(0xf8fafc),0,1.35,0,g);box(1.78,.08,.16,G,0,1.95,0,g);box(1.78,.08,.16,G,0,.76,0,g);
  [[-.55,1.6,0xffd84d],[-.2,1.62,0x7de3ff],[.2,1.58,0xff8ae2],[.55,1.6,0x8be04e],[-.55,1.15,0xff8ae2],[-.2,1.1,0xffd84d],[.2,1.15,0x8be04e],[.55,1.12,0x7de3ff]].forEach(([x,y,c],i)=>{const n=box(.26,.24,.02,M(c),x,y,.08,g);n.rotation.z=(i%3-1)*.12});
  [-.6,0,.6].forEach(x=>box(.02,1,.02,M(0x94a3b8),x+.3,1.35,.07,g));
  mesh(new THREE.CylinderGeometry(.5,.5,.12,24),G,0,2.4,-.04,g).rotation.x=Math.PI/2;mesh(new THREE.BoxGeometry(.66,.46,.06),[G,G,G,G,face,G],0,2.4,.04,g);
  g.userData.legs=[box(.1,.8,.1,D,-.45,.4,0,g),box(.1,.8,.1,D,.45,.4,0,g)];
  g.userData.rings.push(box(.05,.5,.05,D,-.95,1.5,0,g));
  hat(0,2.82,0,.8);top=3.5;
 }
 if(sh==='core'){
  const c=mesh(new THREE.IcosahedronGeometry(.85,0),M(T.color,{roughness:.25,metalness:.6}),0,1.6,0,g);
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.87,0)),new THREE.LineBasicMaterial({color:0x7de3ff}));edges.position.y=1.6;g.add(edges);g.userData.spinCore=[c,edges];
  mesh(new THREE.BoxGeometry(.9,.55,.05),[D,D,D,D,face,D],0,1.6,.78,g);
  [1.25,1.5].forEach((r,i)=>{const ring=mesh(new THREE.TorusGeometry(r,.04,8,48),E(0x7de3ff,1.4),0,1.6,0,g);ring.rotation.x=Math.PI/2+i*.6;g.userData.rings.push(ring)});
  [[-.95,1.6],[.95,1.6]].forEach(([x,y])=>box(.04,.6,.6,E(0x7de3ff,1.5),x,y,0,g));
  mesh(new THREE.CylinderGeometry(.5,.7,.2,16),E(0x1e3a8a,.8),0,.15,0,g);
  hat(0,2.45,0,.85);top=3.4;
 }
 if(sh==='twin'){
  box(1.25,1.0,.85,G,0,.95,0,g);
  const ln=E(0xffcc4d,1.4);box(.06,.6,.02,ln,0,.75,.44,g);const a=box(.06,.45,.02,ln,-.17,1.18,.44,g);a.rotation.z=.6;const b=box(.06,.45,.02,ln,.17,1.18,.44,g);b.rotation.z=-.6;
  [[0,.55],[-.32,1.36],[.32,1.36]].forEach(([x,y])=>mesh(new THREE.SphereGeometry(.07,10,8),ln,x,y,.45,g));
  const f2=faceMat('fork');
  [[-.42,face],[.42,f2]].forEach(([x,f],i)=>{const h=mesh(new THREE.BoxGeometry(.72,.62,.7),[D,D,D,D,f,D],x,1.82,0,g);h.rotation.z=(i?-1:1)*.12;hat(x,2.2,0,.62)});
  box(.24,.4,.24,D,-.3,.22,0,g);box(.24,.4,.24,D,.3,.22,0,g);
  g.userData.legs=[box(.2,.65,.2,D,-.75,1.0,0,g),box(.2,.65,.2,D,.75,1.0,0,g)];
  for(let i=0;i<3;i++){const c=mesh(new THREE.TorusGeometry(.08,.025,6,12),M(0x94a3b8,{metalness:.6}),-.7-i*.13,.35,.2,g);c.rotation.y=i%2?Math.PI/2:0}
  top=3.2;
 }
 if(T.standup&&sh!=='board')[[0xffd84d,-.2],[0x7de3ff,.15],[0xff8ae2,.0]].forEach(([c,x],i)=>box(.2,.2,.02,M(c),x,.75+i*.1,.36,g));
 const lb=label(T.name,T.glow?'#7de3ff':'#8be04e',.26);lb.position.y=top;g.add(lb);
 g.scale.setScalar(T.scale||1);
 return g;
}
function enemyMesh(type){
 const T=ET[type];if(T.boss||T.fake)return bossMesh(T);
 const g=new THREE.Group();g.userData.legs=[];
 if(type==='bug'){
  const b=mesh(new THREE.SphereGeometry(.22,12,10),bugMat,0,.2,0,g);b.scale.set(1,.7,1.3);
  mesh(new THREE.SphereGeometry(.13,10,8),bugDark,0,.22,.27,g);
  mesh(new THREE.SphereGeometry(.04),E(0xff3344,2),-.06,.28,.37,g);mesh(new THREE.SphereGeometry(.04),E(0xff3344,2),.06,.28,.37,g);
  for(let i=0;i<6;i++){const s=i<3?-1:1;g.userData.legs.push(box(.3,.03,.03,bugDark,s*.2,.12,-.15+(i%3)*.15,g))}
  box(.02,.18,.02,bugDark,-.05,.4,.33,g).rotation.z=.3;box(.02,.18,.02,bugDark,.05,.4,.33,g).rotation.z=-.3;
 }
 if(type==='meet'){
  const face=new THREE.MeshStandardMaterial({map:ctex('meet',[_t('5 хв')],{bg:'#ffffff',fg:'#1d1530',font:'900 70px Rubik'})});
  mesh(new THREE.BoxGeometry(.6,.55,.6),[face,face,M(0xffffff),M(0xffffff),face,face],0,.38,0,g);
  box(.62,.16,.62,M(0xe0303f),0,.72,0,g);
  mesh(new THREE.CylinderGeometry(.03,.03,.16,6),M(0x333333),-.15,.84,0,g);mesh(new THREE.CylinderGeometry(.03,.03,.16,6),M(0x333333),.15,.84,0,g);
  box(.1,.12,.1,M(0x1d1530),-.15,.05,0,g);box(.1,.12,.1,M(0x1d1530),.15,.05,0,g);
 }
 if(type==='pm'){
  const t=new THREE.MeshStandardMaterial({map:ctex('pm',['+1',_t('фіча')],{bg:'#ffd84d',fg:'#5a3b00',font:'900 52px Rubik',w:200,h:200})});
  g.userData.spin=mesh(new THREE.BoxGeometry(.55,.55,.05),[M(0xf0c63a),M(0xf0c63a),M(0xf0c63a),M(0xf0c63a),t,t],0,.6,0,g);
  box(.04,.3,.04,M(0x1d1530),-.1,.17,0,g);box(.04,.3,.04,M(0x1d1530),.1,.17,0,g);
 }
 if(type==='halluc'){
  const m=new THREE.MeshStandardMaterial({color:0xc4b5fd,emissive:0x8b5cf6,emissiveIntensity:.6,transparent:true,opacity:.85});
  const b=mesh(new THREE.SphereGeometry(.28,14,12),m,0,.6,0,g);b.scale.y=1.15;
  mesh(new THREE.ConeGeometry(.28,.4,14,1,true),m,0,.25,0,g).rotation.x=Math.PI;
  const t=new THREE.MeshBasicMaterial({map:ctex('hq',['?!'],{bg:null,fg:'#2e1065',font:'900 90px Unbounded'}),transparent:true});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.4,.2),t);p.position.set(0,.65,.3);g.add(p);
  const p2=p.clone();p2.position.z=-.3;p2.rotation.y=Math.PI;g.add(p2);
  g.userData.spin=b;
 }
 if(type==='legacy'){
  const scr=new THREE.MeshStandardMaterial({map:ctex('cobol',['COBOL'],{bg:'#0a2a0a',fg:'#5cff5c',font:'900 54px Rubik'}),emissive:0xffffff,emissiveIntensity:.35});
  scr.emissiveMap=scr.map;
  const B=M(0xd8cfb4);
  mesh(new THREE.BoxGeometry(.62,.5,.55),[scr,scr,B,B,scr,scr],0,.45,0,g);
  box(.35,.1,.3,M(0xc9bfa2),0,.15,0,g);
  box(.1,.12,.1,M(0x6b5d45),-.18,.05,0,g);box(.1,.12,.1,M(0x6b5d45),.18,.05,0,g);
 }
 if(type==='micro'){
  const t=new THREE.MeshStandardMaterial({map:ctex('svc',['svc'],{bg:'#2496ed',fg:'#fff',font:'900 70px Rubik'})});
  mesh(new THREE.BoxGeometry(.5,.5,.5),[t,t,M(0x2496ed),M(0x2496ed),t,t],0,.35,0,g);
  box(.52,.06,.52,M(0x8be04e,{emissive:0x8be04e,emissiveIntensity:.6}),0,.35,0,g);
 }
 if(type==='review'){
  const t=new THREE.MeshStandardMaterial({map:ctex('cr',['CR'],{bg:'#d91e36',fg:'#fff',font:'900 90px Unbounded'})});
  const s=mesh(new THREE.CylinderGeometry(.34,.34,.08,8),[M(0xd91e36),t,t],0,.65,0,g);s.rotation.x=Math.PI/2;s.rotation.y=Math.PI/8;
  g.userData.spin=s;
  box(.05,.35,.05,M(0x999999),0,.2,0,g);
  box(.1,.06,.1,M(0x1d1530),-.12,.03,0,g);box(.1,.06,.1,M(0x1d1530),.12,.03,0,g);
 }
 if(type==='hotfix'){
  mesh(new THREE.ConeGeometry(.24,.6,8),E(0xff6a00,1.1),0,.35,0,g);
  g.userData.spin=mesh(new THREE.ConeGeometry(.14,.4,8),E(0xffd84d,1.4),0,.3,.05,g);
  mesh(new THREE.SphereGeometry(.04),M(0x111111),-.07,.35,.2,g);mesh(new THREE.SphereGeometry(.04),M(0x111111),.07,.35,.2,g);
 }
 if(type==='scope'){
  const t=new THREE.MeshStandardMaterial({map:ctex('scope',['SCOPE','+++'],{bg:'#f97316',fg:'#3b1600',font:'900 44px Rubik',w:200,h:200})});
  mesh(new THREE.BoxGeometry(.5,.5,.5),[t,t,M(0xfb923c),M(0xfb923c),t,t],0,.4,0,g);
  [[.18,.72,.1,0xffd84d],[-.15,.7,-.08,0x7de3ff],[0,.78,.12,0xff8ae2]].forEach(([x,y,z,c])=>box(.22,.02,.22,M(c),x,y,z,g).rotation.y=x*3);
  box(.1,.12,.1,M(0x3b1600),-.14,.06,0,g);box(.1,.12,.1,M(0x3b1600),.14,.06,0,g);
 }
 if(type==='merge'){
  const t=new THREE.MeshStandardMaterial({map:ctex('merge',['<<<<','>>>>'],{bg:'#1f2937',fg:'#f87171',font:'900 56px Rubik',w:200,h:200})});
  mesh(new THREE.BoxGeometry(.25,.5,.5),[M(0xef4444),M(0xef4444),M(0xef4444),M(0xef4444),t,t],-.13,.38,0,g);
  mesh(new THREE.BoxGeometry(.25,.5,.5),[M(0x22c55e),M(0x22c55e),M(0x22c55e),M(0x22c55e),t,t],.13,.38,0,g);
  g.userData.spin=box(.56,.04,.04,E(0xffcc4d,1.2),0,.38,.27,g);
  box(.1,.12,.1,M(0x1d1530),-.14,.06,0,g);box(.1,.12,.1,M(0x1d1530),.14,.06,0,g);
 }
 if(type==='flaky'){
  const m=new THREE.MeshStandardMaterial({color:0xbae6fd,emissive:0x38bdf8,emissiveIntensity:.5,transparent:true,opacity:.8});
  mesh(new THREE.CylinderGeometry(.18,.18,.62,12),m,0,.45,0,g);
  mesh(new THREE.SphereGeometry(.18,12,8),m,0,.14,0,g);
  const t=new THREE.MeshBasicMaterial({map:ctex('flk',['✓ ✗'],{bg:null,fg:'#0c4a6e',font:'900 80px Rubik'}),transparent:true});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.36,.18),t);p.position.set(0,.5,.19);g.add(p);
  g.userData.spin=mesh(new THREE.CylinderGeometry(.2,.2,.06,12),M(0x0ea5e9),0,.78,0,g);
 }
 if(type==='debt'){
  const t=new THREE.MeshStandardMaterial({map:ctex('debt',['TODO','×999'],{bg:'#334155',fg:'#fbbf24',font:'900 48px Rubik',w:200,h:200})});
  mesh(new THREE.BoxGeometry(.68,.56,.6),[t,t,M(0x475569),M(0x475569),t,t],0,.42,0,g);
  for(let i=0;i<3;i++)mesh(new THREE.TorusGeometry(.07,.025,6,12),M(0x94a3b8,{metalness:.6}),-.3-i*.12,.25,.1,g).rotation.y=i%2?Math.PI/2:0;
  mesh(new THREE.SphereGeometry(.14,10,8),M(0x1e293b,{metalness:.5}),-.68,.14,.1,g);
  g.userData.spin=mesh(new THREE.TorusGeometry(.5,.02,6,32),E(0x94a3b8,.6),0,.1,0,g);g.userData.spin.rotation.x=Math.PI/2;
 }
 if(type==='recruiter'){
  box(.34,.44,.24,M(0x1e3a8a),0,.48,0,g);box(.1,.28,.02,M(0xdc2626),0,.52,.13,g);
  box(.26,.26,.26,skin,0,.86,0,g);box(.28,.08,.28,M(0x3b2a1a),0,1.02,0,g);
  box(.05,.05,.02,M(0x111111),-.06,.88,.135,g);box(.05,.05,.02,M(0x111111),.06,.88,.135,g);
  box(.26,.2,.08,M(0x5b3a1a),.26,.3,0,g);
  const t=new THREE.MeshBasicMaterial({map:ctex('hr',['in'],{bg:'#0a66c2',fg:'#fff',font:'900 90px Rubik',w:128,h:128})});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.14,.14),t);p.position.set(-.1,.6,.125);g.add(p);
  box(.1,.2,.1,M(0x111827),-.08,.13,0,g);box(.1,.2,.1,M(0x111827),.08,.13,0,g);
 }
 if(T.stealth||T.flaky||T.boss){g.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.transparent=true)}})}
 return g;
}
function setOpacity(e,a){if(e.op===a)return;e.op=a;e.g.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{m.transparent=true;m.opacity=a;m.depthWrite=a>.5})})}
const projGeo={dev:new THREE.BoxGeometry(.12,.12,.12),qa:new THREE.SphereGeometry(.09,8,6),des:new THREE.SphereGeometry(.13,10,8),ai:new THREE.OctahedronGeometry(.11),sec:new THREE.BoxGeometry(.05,.05,.32),intern:new THREE.BoxGeometry(.09,.09,.09)};
const projMat={dev:E(0x60a5fa,2),qa:E(0x7de3ff,2),des:E(0xff5fb8,1.6),ai:E(0xc4b5fd,2),sec:E(0xff4d4d,2.2),intern:E(0xbef264,1.8)};
const fxGeo=new THREE.BoxGeometry(.07,.07,.07);
const pulseGeo=new THREE.RingGeometry(.85,1,48);

