{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// clips play only while visible
const clips=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!still)v.play().catch(()=>{});else v.pause()}),{threshold:.35});
document.querySelectorAll('video').forEach(v=>clips.observe(v));
const press=(box,b)=>[...box.children].forEach(x=>x.setAttribute('aria-pressed',x===b));
const T=window.THREE;
let ok=!!T;try{ok=ok&&!!document.createElement('canvas').getContext('webgl2')}catch(e){ok=false}

function view(el,{fov,dist,yaw,pitch,lookY,lo,hi,shift}){
  const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;el.append(r.domElement);
  const s=new T.Scene(),c=new T.PerspectiveCamera(fov,1,.1,100),o={r,s,c,yaw,pitch,ty:yaw,tp:pitch,idle:true,tick:null,dirty:true};
  const cv=r.domElement;let p=null,moved=0;
  cv.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];moved=0;o.idle=false;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);p=[e.clientX,e.clientY];o.ty-=dx*.009;o.tp=Math.max(lo,Math.min(hi,o.tp+dy*.006))});
  cv.addEventListener('pointerup',e=>{p=null;if(moved<6&&o.tap)o.tap(e)});cv.addEventListener('pointercancel',()=>p=null);
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);c.aspect=w/h;const wide=shift&&w>760;if(wide)c.setViewOffset(w,h,-w*.22,h*.0,w,h);else c.clearViewOffset();o.d=dist*(w/h<1?Math.max(1,.95/(w/h)):1);c.updateProjectionMatrix();o.dirty=true};
  new ResizeObserver(size).observe(el);size();
  let seen=false,last=0;new IntersectionObserver(e=>{const was=seen;seen=e[0].isIntersecting;if(seen&&!was)requestAnimationFrame(loop)}).observe(el);
  function loop(t){if(!seen)return;const dt=Math.min(.05,(t-last)/1000);last=t;
    if(o.idle&&!still)o.ty=yaw+Math.sin(t/2600)*.55;
    o.yaw+=(o.ty-o.yaw)*Math.min(1,dt*7);o.pitch+=(o.tp-o.pitch)*Math.min(1,dt*7);
    c.position.set(Math.sin(o.yaw)*Math.cos(o.pitch)*o.d,lookY+Math.sin(o.pitch)*o.d,Math.cos(o.yaw)*Math.cos(o.pitch)*o.d);c.lookAt(0,lookY,0);
    if(o.tick)o.tick(t/1000,dt);r.render(s,c);requestAnimationFrame(loop)}
  return o}

function studio(r){ // softboxes for reflections
  const s=new T.Scene();s.background=new T.Color('#b9aeb0');const add=(x,y,z,w,h,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  add(-6,3,3,3,8,9);add(6,2,2,1.4,8,7);add(0,8,0,8,5,5);add(0,1,-7,9,4,2);add(2.8,.5,7,1,6,6);add(-2.6,1.5,7,2.2,5,3.2);const g=new T.PMREMGenerator(r);return g.fromScene(s,.03).texture}

function hero(){
  const el=$('#stage'),o=view(el,{fov:30,dist:9.6,yaw:-.35,pitch:.14,lookY:1.25,lo:-.05,hi:.75,shift:true}),{s,r}=o;
  s.environment=studio(r);
  const key=new T.DirectionalLight('#fff',1.7);key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=7;Object.assign(key.shadow.camera,{left:-4,right:4,top:5,bottom:-3});s.add(key);
  const flo=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.2}));flo.rotation.x=-Math.PI/2;flo.position.y=-.42;flo.receiveShadow=true;s.add(flo);
  const hues=[{n:'Orange',set:'#ff8a3d',set2:'#ffab6f',liq:'#b23a0a'},{n:'Pink',set:'#f59ab5',set2:'#fbc3d3',liq:'#d8406f'},{n:'Blue',set:'#7fbdf0',set2:'#b3daf8',liq:'#1f6fc0'},{n:'Lilac',set:'#b9a4ee',set2:'#d6c9f8',liq:'#6b45c9'}];
  const metals={Gold:['#e3ab55',.2],Silver:['#dfe2e6',.16],Black:['#1b1820',.35]};
  const M={ped:new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.55}),metal:new T.MeshStandardMaterial({metalness:1}),glass:new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.13,roughness:.02,metalness:0,clearcoat:1,envMapIntensity:2.2,depthWrite:false}),liq:new T.MeshPhysicalMaterial({transparent:true,opacity:.93,roughness:.12,clearcoat:.6}),wax:new T.MeshPhysicalMaterial({roughness:.55,color:'#fff4e6'}),pot:new T.MeshPhysicalMaterial({roughness:.28,clearcoat:.8,clearcoatRoughness:.15})};
  const cv=document.createElement('canvas');cv.width=1024;cv.height=700;const x=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const paper=new T.MeshStandardMaterial({map:tex,roughness:.7,side:T.FrontSide});
  let kind='Perfume',name='Your name',hue=hues[0];
  const label=()=>{x.fillStyle='#fffdfa';x.fillRect(0,0,1024,700);x.strokeStyle='#1c1226';x.lineWidth=5;x.strokeRect(38,38,948,624);x.fillStyle='#1c1226';x.textAlign='center';x.textBaseline='middle';let f=210;const t=name.trim()||'Your name';do{f-=6;x.font=`800 ${f}px Gabarito, sans-serif`}while(x.measureText(t).width>840&&f>50);x.fillText(t,512,318);x.font='500 50px Figtree, sans-serif';x.fillText({Perfume:'Eau de parfum',Candle:'Soy wax candle',Cream:'Face cream'}[kind],512,510);tex.needsUpdate=true};
  const mesh=(g,m,y=0,sh=true)=>{const a=new T.Mesh(g,m);a.position.y=y;a.castShadow=sh;a.receiveShadow=true;return a};
  const slab=(w,h,d,rad,bev)=>{const q=new T.Shape(),a=w/2-bev,b=h/2-bev,k=rad;q.moveTo(-a+k,-b);q.lineTo(a-k,-b);q.quadraticCurveTo(a,-b,a,-b+k);q.lineTo(a,b-k);q.quadraticCurveTo(a,b,a-k,b);q.lineTo(-a+k,b);q.quadraticCurveTo(-a,b,-a,b-k);q.lineTo(-a,-b+k);q.quadraticCurveTo(-a,-b,-a+k,-b);const g=new T.ExtrudeGeometry(q,{depth:d-2*bev,bevelSize:bev,bevelThickness:bev,bevelSegments:6,curveSegments:10});g.center();return g};
  const lathe=pts=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),96);
  const wrap=(rad,h,y)=>{const a=1.75,m=mesh(new T.CylinderGeometry(rad,rad,h,64,1,true,-a/2,a),paper,y,false);return m};
  const G={Perfume:new T.Group(),Candle:new T.Group(),Cream:new T.Group()};
  { const g=G.Perfume,liq=mesh(slab(1.84,1.66,.78,.13,.08),M.liq,.94),gl=mesh(slab(2,2.1,.95,.16,.1),M.glass,1.06,false);gl.renderOrder=3;
    const lb=mesh(new T.PlaneGeometry(1.36,.93),paper,.98,false);lb.position.z=.485;const bk=mesh(new T.PlaneGeometry(1.36,.93),new T.MeshStandardMaterial({color:'#fffdfa',roughness:.8}),.98,false);bk.position.z=-.485;bk.rotation.y=Math.PI;lb.renderOrder=bk.renderOrder=4;
    const tube=mesh(new T.CylinderGeometry(.035,.035,1.6,12),new T.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.6}),1.1,false);
    g.add(liq,tube,gl,lb,bk,mesh(new T.CylinderGeometry(.3,.34,.2,48),M.metal,2.2),mesh(slab(.86,.8,.72,.1,.05),M.metal,2.7)); }
  let flames=[];const glow=new T.PointLight('#ffb060',0,6,1.6);glow.position.set(0,2.5,0);s.add(glow);
  { const g=G.Candle,R=1.02;g.add(mesh(new T.CylinderGeometry(R-.1,R-.1,1.45,96),M.wax,.84));
    const gl=mesh(lathe([[0,0],[R-.06,0],[R,.06],[R,2.1],[R-.02,2.14],[R-.06,2.12],[R-.06,.12],[0,.1]]),M.glass,0,false);gl.renderOrder=3;g.add(gl,wrap(R+.006,1.05,1.0),mesh(new T.CylinderGeometry(.022,.022,.26,8),new T.MeshStandardMaterial({color:'#2a1a16'}),1.68));
    const fl=(c,w,h,y)=>{const m=new T.Mesh(lathe([[0,0],[w*.7,h*.12],[w,h*.3],[w*.72,h*.56],[w*.28,h*.84],[0,h]]),new T.MeshBasicMaterial({color:c,toneMapped:false}));m.position.y=y;g.add(m);flames.push(m)};fl('#ff8f1f',.12,.52,1.76);fl('#fff0b8',.07,.3,1.77);flames[1].position.z=.09;
    const base=mesh(new T.CylinderGeometry(R+.05,R+.05,.12,96),M.metal,.03);g.add(base); }
  { const g=G.Cream,R=1.16;g.add(mesh(lathe([[0,0],[R-.14,0],[R,.14],[R,1.22],[R-.05,1.27],[0,1.27]]),M.pot,0),wrap(R+.006,.86,.68),mesh(lathe([[0,0],[R+.02,0],[R+.05,.04],[R+.05,.6],[R-.03,.7],[0,.71]]),M.metal,1.27)); }
  const rig=new T.Group();s.add(rig);Object.values(G).forEach(g=>rig.add(g));
  const ped=mesh(new T.CylinderGeometry(1.95,1.95,.42,96),M.ped,-.21);s.add(ped);
  let pop=1;const paint=()=>{const h=$('.hero').style;h.setProperty('--set',hue.set);h.setProperty('--set2',hue.set2);M.ped.color.set(hue.set);M.liq.color.set(hue.liq);M.pot.color.set(hue.liq);M.wax.color.set('#fff4e6').lerp(new T.Color(hue.liq),.18)};
  const show=()=>{for(const k in G)G[k].visible=k===kind;glow.intensity=kind==='Candle'?7:0;label();pop=0};
  const metal=n=>{M.metal.color.set(metals[n][0]);M.metal.roughness=metals[n][1]};
  o.tick=(t,dt)=>{pop=Math.min(1,pop+dt*2.4);const e=1-Math.pow(1-pop,3);rig.scale.setScalar(.8+.2*e);rig.rotation.y=(1-e)*-1.2;if(kind==='Candle'&&!still){const f=1+Math.sin(t*11)*.06+Math.sin(t*17)*.05;flames.forEach(m=>m.scale.set(2-f,f,2-f));glow.intensity=7*f}};
  $('#brand').addEventListener('input',e=>{name=e.target.value;label()});$('#brand').addEventListener('focus',e=>{e.target.select();o.idle=false;o.ty=-.2;o.tp=.1});
  $('#kind').addEventListener('click',e=>{const b=e.target.closest('button');if(b){press($('#kind'),b);kind=b.textContent;show()}});
  $('#metal').addEventListener('click',e=>{const b=e.target.closest('button');if(b){press($('#metal'),b);metal(b.textContent)}});
  hues.forEach((h,i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',h.set);b.setAttribute('aria-label',h.n);b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('#hue'),b);hue=h;paint()};$('#hue').append(b)});
  metal('Gold');paint();show();pop=1;Promise.all([document.fonts.load('800 80px Gabarito'),document.fonts.load('500 50px Figtree')]).then(label,label);window.__hero=o}

const N=6,U=4,rnd=(a,b)=>{const v=Math.sin(a*91.7+b*47.3)*43758.5;return v-Math.floor(v)};
const flats=[...Array(N)].map((_,f)=>[...Array(U)].map((_,u)=>{const beds=[2,1,1,3][u],area=[78,49,52,104][u];return{id:`${f+1}0${u+1}`,beds,area,price:Math.round((area*2050+f*4200)/500)*500,sold:rnd(f+1,u+2)<.45}}));
let pick=4,openFloor=()=>{};
function list(){const f=flats[pick];$('#fl').textContent=`Floor ${pick+1}: ${f.filter(a=>!a.sold).length} of ${U} for sale`;$('#units').innerHTML=f.map(a=>`<li class="${a.sold?'sold':''}"><b>${a.id}</b><span>${a.beds} bed${a.beds>1?'s':''}, ${a.area} m²</span><em>${a.sold?'Sold':'$'+a.price.toLocaleString('en-US')}</em></li>`).join('');press($('#floors'),$('#floors').children[pick])}
for(let i=0;i<N;i++){const b=document.createElement('button');b.type='button';b.textContent=i+1;b.setAttribute('aria-label','Floor '+(i+1));b.onclick=()=>{pick=i;list();openFloor(i)};$('#floors').append(b)}
list();

function tower(){
  const el=$('#tower'),o=view(el,{fov:28,dist:25.5,yaw:.62,pitch:.36,lookY:3.1,lo:.08,hi:1.05}),{s,r}=o;s.environment=studio(r);s.environment&&(r.toneMappingExposure=.95);
  s.add(new T.HemisphereLight('#aeb6ff','#7a4a55',.7));const sun=new T.DirectionalLight('#ffb48a',2.2);sun.position.set(-8,9,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-6});s.add(sun);
  const mat=(c,q=.8,e)=>new T.MeshStandardMaterial({color:c,roughness:q,envMapIntensity:.45,...e});
  const W=6.4,D=3.6,H=.92,m={slab:mat('#e9e0da'),wall:mat('#f4ece4'),wood:mat('#c99a6c'),tile:mat('#d9d3d8'),bed:mat('#ffffff'),sofa:mat('#d9653b'),bath:mat('#8fb8cf'),dark:mat('#2c2f45',.4),lit:mat('#ffd9a0',.5,{emissive:'#ffae55',emissiveIntensity:1.25}),off:mat('#39406a',.15,{metalness:.5,envMapIntensity:1}),rail:new T.MeshPhysicalMaterial({color:'#cfe0ff',transparent:true,opacity:.3,roughness:.05}),ground:mat('#5a4a78',.95),grass:mat('#5d7a58',.95),trunk:mat('#5b3f39')};
  const box=(g,w,h,d,x,y,z,k,sh=true)=>{const a=new T.Mesh(cube,m[k]);a.scale.set(w,h,d);a.position.set(x,y,z);a.castShadow=sh;a.receiveShadow=true;g.add(a);return a};const cube=new T.BoxGeometry(1,1,1);
  const all=new T.Group();s.add(all);const F=[],xs=[-W/2,-.95,.55,1.85,W/2].map((v,i)=>i===0?-W/2:i===4?W/2:[-1.25,.05,1.35][i-1]);
  // ground floor
  const base=new T.Group();box(base,W-.5,.95,D-.5,0,.5,0,'off');for(let i=0;i<6;i++)box(base,.16,.95,.16,-W/2+.15+i*(W-.3)/5,.5,D/2-.12,'slab');box(base,1.1,.75,.05,0,.42,D/2-.24,'lit',false);all.add(base);
  for(let f=0;f<N;f++){const g=new T.Group();g.userData={f};g.position.y=1.02+f*H;
    box(g,W+.3,.1,D+.3,0,.0,0,'slab');
    box(g,W,H-.1,.08,0,H/2,-D/2+.04,'wall');box(g,.08,H-.1,D,-W/2+.04,H/2,0,'wall');box(g,.08,H-.1,D,W/2-.04,H/2,0,'wall');
    for(let u=0;u<U;u++){const a=xs[u],b=xs[u+1],w=b-a,c=(a+b)/2,fl=flats[f][u],lit=!fl.sold;
      box(g,w-.06,.03,D-.14,c,.065,0,u%2?'tile':'wood',false);if(u)box(g,.06,H-.12,D-.1,a,H/2,0,'wall');
      const win=box(g,w-.34,H-.3,.05,c,H/2+.02,D/2-.06,lit?'lit':'off',false);win.userData.win=1;box(g,.17,H-.1,.09,a+.085,H/2,D/2-.05,'wall');box(g,.17,H-.1,.09,b-.085,H/2,D/2-.05,'wall');
      box(g,w-.16,.07,.62,c,.03,D/2+.38,'slab');const ra=box(g,w-.2,.3,.03,c,.2,D/2+.67,'rail',false);ra.renderOrder=2;
      // rooms
      box(g,w-.1,H-.4,.05,c,H/2-.13,-.15,'wall');box(g,Math.min(.62,w*.5),.16,.85,c-w*.18,.16,-1.05,'bed');box(g,Math.min(.62,w*.5),.24,.1,c-w*.18,.2,-1.5,'wood');box(g,.3,.2,.5,b-.32,.18,-1.3,'bath');
      box(g,Math.min(.95,w*.62),.2,.34,c,.18,.2,'sofa');box(g,Math.min(.95,w*.62),.36,.1,c,.26,.02,'sofa');box(g,.42,.1,.26,c,.14,.75,'wood');
      if(fl.beds>2)box(g,.7,.16,.5,b-.95,.16,-.7,'bed');}
    box(g,.18,H-.1,.18,-W/2+.09,H/2,D/2-.06,'wall');all.add(g);F.push(g)}
  const roof=new T.Group();roof.position.y=1.02+N*H;box(roof,W+.3,.12,D+.3,0,0,0,'slab');box(roof,W+.3,.26,.08,0,.18,D/2+.11,'slab');box(roof,W+.3,.26,.08,0,.18,-D/2-.11,'slab');box(roof,.08,.26,D+.3,W/2+.11,.18,0,'slab');box(roof,.08,.26,D+.3,-W/2-.11,.18,0,'slab');box(roof,1.5,.55,1.1,1.4,.3,-.7,'slab');all.add(roof);
  const gr=new T.Mesh(new T.CylinderGeometry(6,6,.2,96),m.ground);gr.position.y=-.1;gr.receiveShadow=true;s.add(gr);
  const lawn=new T.Mesh(new T.CylinderGeometry(5.7,5.7,.05,96,1,false,Math.PI*.62,Math.PI*.76),m.grass);lawn.position.y=.02;lawn.receiveShadow=true;s.add(lawn);
  const leaf=new T.IcosahedronGeometry(1,2);[[-4.9,1.5,.5],[-5.1,-.2,.6],[4.9,-1.3,.6],[5.1,1.1,.45],[-4.6,-2.6,.55],[2.6,-4.6,.65],[-1.6,-5,.6]].forEach(([x,z,k])=>{const t=new T.Mesh(new T.CylinderGeometry(.06,.09,k*1.3,8),m.trunk);t.position.set(x,k*.65,z);t.castShadow=true;const l=new T.Mesh(leaf,m.grass);l.scale.set(k,k*1.15,k);l.position.set(x,k*2,z);l.castShadow=true;s.add(t,l)});
  const out=F.map((_,i)=>i===pick?1:0);
  openFloor=i=>{pick=i};
  o.tick=(t,dt)=>F.forEach((g,i)=>{out[i]+=((i===pick?1:0)-out[i])*Math.min(1,dt*5);g.position.z=out[i]*3.1;g.traverse(a=>{if(a.userData.win){a.visible=out[i]<.5}})});
  const ray=new T.Raycaster();o.tap=e=>{const b=r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),o.c);const h=ray.intersectObjects(F,true)[0];if(h){let g=h.object;while(g.userData.f===undefined)g=g.parent;pick=g.userData.f;list()}};window.__tower=o}

if(ok){hero();const w=new IntersectionObserver(e=>{if(e[0].isIntersecting){w.disconnect();tower()}},{rootMargin:'500px'});w.observe($('#tower'))}
else{$('#stage').innerHTML='<img src="hero-still.png" alt="Perfume bottle with a white label">';$('#tower').innerHTML='<img src="tower-still.png" alt="Apartment building with one floor pulled out to show its plan" style="width:100%;height:100%;object-fit:contain">';document.querySelector('.make').hidden=true}
}
