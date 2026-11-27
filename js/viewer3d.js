const finish=m=>{const n=((m&&m.c)||'')+' '+((m&&m.name)||''),T=r=>r.test(n);let o={grain:'wood',rough:.6,metal:.05};
  if(T(/gloss/i))o={grain:'none',rough:.08,metal:.1,gloss:1};else if(T(/blanc/i))o={grain:'none',rough:.3,metal:.05};
  else if(T(/grafito/i))o={grain:'none',rough:.85,metal:.05};else if(T(/duna/i))o={grain:'fine',rough:.8,metal:.03};
  else if(T(/verde/i))o={grain:'fine',rough:.9,metal:.02};else if(T(/mdf/i))o={grain:false,rough:.92,metal:.02};
  else if(T(/tripl/i))o={grain:'wood',rough:.4,metal:.05};else if(T(/nogal/i))o={grain:'wood',rough:.5,metal:.05};
  return {hex:hexOf(m),...o}};
const mkMat=(T,F,tx)=>{const o={color:0xffffff,map:tx,roughness:F.rough,metalness:F.metal||.05};if(F.gloss){const m=new T.MeshPhysicalMaterial(o);m.clearcoat=1;m.clearcoatRoughness=.04;return m}return new T.MeshStandardMaterial(o)};
const cyl=(T,sz,ax)=>{if(ax){const g=new T.CylinderGeometry(sz[1]/2,sz[1]/2,sz[0],20);g.rotateZ(Math.PI/2);return g}const g=new T.CylinderGeometry(sz[0]/2,sz[0]/2,sz[2],20);g.rotateX(Math.PI/2);return g};
function makeTex(T,hex,grain){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),wood=grain===true||grain==='wood';
  x.fillStyle='#'+hex.toString(16).padStart(6,'0');x.fillRect(0,0,512,512);
  const nl=wood?280:(grain===false?60:0);
  for(let i=0;i<nl;i++){const y=Math.random()*512,al=Math.random()*(wood?.16:.04);x.strokeStyle=Math.random()<.5?`rgba(60,30,10,${al})`:`rgba(255,240,210,${al*.7})`;x.lineWidth=.6+Math.random()*2.2;x.beginPath();
    const ph=Math.random()*6,am=1+Math.random()*(wood?5:1),fr=.006+Math.random()*.012;for(let px=0;px<=512;px+=16){const yy=y+Math.sin(px*fr+ph)*am;if(px)x.lineTo(px,yy);else x.moveTo(px,yy)}x.stroke()}
  if(grain==='fine')for(let i=0;i<2600;i++){x.fillStyle=Math.random()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.07)';x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*2,1+Math.random()*2)}
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;return tx}
const hexOf=m=>{const c=(m&&m.c||'').toLowerCase();return /gloss/.test(c)?0xf7f8fa:/grafito/.test(c)?0x4a4d52:/duna/.test(c)?0xc9b79c:/nogal/.test(c)?0x8a4b32:/verde/.test(c)?0x5f8f6a:/mdf/.test(c)?0xa88c68:/tripl/.test(c)?0x93653a:/roble/.test(c)?0xb98a55:/blanc/.test(c)?0xf2f2ee:/neg/.test(c)?0x25262b:/wengu|chocol|caf/.test(c)?0x4a3328:/gris|plom/.test(c)?0x8d9096:/cedro|nogal|cerez/.test(c)?0x8a5a3c:/haya|maple|natural/.test(c)?0xd9b98a:0xc2a074};
function Viewer({parts,fin,exploded,sel,onPick,info}){
  const box=React.useRef(),st=React.useRef({}),lab=React.useRef(),selRef=React.useRef(sel);
  selRef.current=sel;st.current.pick=onPick;st.current.lab=lab;
  const paint=()=>{const s=st.current;if(!s.g)return;const k=selRef.current;
    s.g.children.forEach(m=>{const mt=m.material,on=!!k&&m.userData.key===k,dim=!!k&&!on;mt.transparent=dim;mt.opacity=dim?.35:1;mt.depthWrite=!dim;
      if(mt.emissive){mt.emissive.setHex(on?0xf59e0b:0);mt.emissiveIntensity=on?.9:0}mt.needsUpdate=true})};
  useEffect(()=>{
    const T=window.THREE,el=box.current;if(!T)return;
    const w=el.clientWidth||600,hh=el.clientHeight||460,s=st.current;
    const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.setSize(w,hh);
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setClearColor(0x0c0c0f);el.appendChild(r.domElement);
    const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,w/hh,.05,60);
    sc.add(new T.HemisphereLight(0xffffff,0x30303a,.6));
    const dl=new T.DirectionalLight(0xfff0dc,.95);dl.position.set(3,5,3.5);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);
    Object.assign(dl.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.5,far:20});dl.shadow.radius=5;dl.shadow.bias=-.0005;sc.add(dl);
    const fl=new T.DirectionalLight(0x8fa8ff,.3);fl.position.set(-4,2,-3);sc.add(fl);
    sc.add(new T.GridHelper(8,32,0x52525b,0x27272a));
    const fm=new T.Mesh(new T.PlaneGeometry(8,8),new T.ShadowMaterial({opacity:.4}));fm.rotation.x=-Math.PI/2;fm.position.y=.002;fm.receiveShadow=true;sc.add(fm);
    const g=new T.Group();sc.add(g);
    Object.assign(s,{g,th:.7,ph:1.2,rad:3,ex:0,tg:0,c:new T.Vector3(0,.5,0)});
    const ptr=new Map(),dist=()=>{const [a,b]=[...ptr.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1};
    el.addEventListener('pointerdown',e=>{try{el.setPointerCapture(e.pointerId)}catch(x){}ptr.set(e.pointerId,[e.clientX,e.clientY])});
    el.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const b4=ptr.size===2?dist():0;ptr.set(e.pointerId,[e.clientX,e.clientY]);
      if(ptr.size===2)s.rad=Math.min(12,Math.max(.6,s.rad*b4/dist()));
      else{s.th-=(e.clientX-o[0])*.008;s.ph=Math.min(1.52,Math.max(.1,s.ph-(e.clientY-o[1])*.008))}});
    ['pointerup','pointercancel'].forEach(n=>el.addEventListener(n,e=>ptr.delete(e.pointerId)));
    el.addEventListener('wheel',e=>{e.preventDefault();s.rad=Math.min(12,Math.max(.6,s.rad*(1+Math.sign(e.deltaY)*.1)))},{passive:false});
    const rc=new T.Raycaster(),m2=new T.Vector2(),vv=new T.Vector3();let dn=null,moved=false;
    el.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY];moved=false});
    el.addEventListener('pointermove',e=>{if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)moved=true});
    el.addEventListener('pointerup',e=>{if(!dn||moved){dn=null;return}dn=null;const b=el.getBoundingClientRect();if(!b.width||!b.height)return;
      m2.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);rc.setFromCamera(m2,cam);
      const hit=rc.intersectObjects(g.children,false)[0];if(s.pick)s.pick(hit?hit.object.userData.key:null)});
    s.vv=vv;
    let raf;const loop=()=>{raf=requestAnimationFrame(loop);s.ex+=(s.tg-s.ex)*.09;
      g.children.forEach(m=>{const u=m.userData;m.position.set(u.b[0]+u.d[0]*s.ex,u.b[1]+u.d[1]*s.ex,u.b[2]+u.d[2]*s.ex)});
      cam.position.set(s.c.x+s.rad*Math.sin(s.ph)*Math.sin(s.th),s.c.y+s.rad*Math.cos(s.ph),s.c.z+s.rad*Math.sin(s.ph)*Math.cos(s.th));cam.lookAt(s.c);
      const lb=s.lab&&s.lab.current,sk=selRef.current,sm=lb&&sk&&g.children.find(x=>x.userData.key===sk);
      if(sm){sm.getWorldPosition(vv);vv.project(cam);const W2=el.clientWidth,H2=el.clientHeight;let lx=(vv.x*.5+.5)*W2+14,ly=(-vv.y*.5+.5)*H2-14;
        lx=Math.max(8,Math.min(W2-lb.offsetWidth-8,lx));ly=Math.max(8,Math.min(H2-lb.offsetHeight-8,ly));lb.style.transform=`translate(${lx}px,${ly}px)`}
      r.render(sc,cam)};loop();
    const ro=new ResizeObserver(()=>{const a=el.clientWidth,b=el.clientHeight;if(!a||!b)return;r.setSize(a,b);cam.aspect=a/b;cam.updateProjectionMatrix()});ro.observe(el);
    return()=>{cancelAnimationFrame(raf);ro.disconnect();r.dispose();if(r.domElement.parentNode)el.removeChild(r.domElement)};
  },[]);
  useEffect(()=>{const s=st.current,T=window.THREE;if(!s.g||!T)return;
    while(s.g.children.length){const m=s.g.children.pop();if(m.material.map)m.material.map.dispose();m.geometry.dispose();m.material.dispose()}
    if(s.tex)s.tex.dispose();s.tex=makeTex(T,fin.hex,fin.grain);
    const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],ms=[];
    parts.forEach(p=>p.pos.forEach((v,i)=>{mn[i]=Math.min(mn[i],v-p.size[i]/2);mx[i]=Math.max(mx[i],v+p.size[i]/2)}));
    const c=[0,1,2].map(i=>(mn[i]+mx[i])/2),hgt=(mx[1]-mn[1])/1000;
    parts.forEach(p=>{const sz=p.size.map(v=>v/1000);let mat;
      if(p.hw)mat=new T.MeshStandardMaterial({color:0xc9ced6,metalness:.9,roughness:.22});else if(p.gl)mat=new T.MeshStandardMaterial({color:0xbfdde8,metalness:.95,roughness:.04});
      else{const tx=s.tex.clone();tx.needsUpdate=true;tx.repeat.set(Math.max(1,Math.max(...sz)/.6),1);mat=mkMat(T,fin,tx)}
      const m=new T.Mesh(p.cy||p.cx?cyl(T,sz,p.cx):new T.BoxGeometry(sz[0],sz[1],sz[2]),mat),b=[(p.pos[0]-c[0])/1000,(p.pos[1]-mn[1])/1000,(p.pos[2]-c[2])/1000];
      m.castShadow=true;m.receiveShadow=true;m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),new T.LineBasicMaterial({color:0x000000,transparent:true,opacity:.3})));
      let d=[b[0],b[1]-hgt/2,b[2]];const n=Math.hypot(...d)||1;d=n<.05?[0,.35,0]:d.map(v=>v/n*.35);
      if(p.dv)d=p.dv.map(v=>v*.45);if(p.hw&&ms[p.par])d=ms[p.par].userData.d;
      m.userData={b,d,key:pkey(p)};ms.push(m);s.g.add(m)});
    paint();s.c.set(0,hgt/2,0);const pk=JSON.stringify(parts);
    if(s.pk!==pk){s.pk=pk;s.rad=Math.max(1.6,Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/1000*2.1)}
  },[JSON.stringify(parts),JSON.stringify(fin)]);
  useEffect(()=>{st.current.tg=exploded?1:0},[exploded]);
  useEffect(paint,[sel]);
  return html`<div style=${{position:'relative'}}><div ref=${box} className="w-full rounded-xl overflow-hidden" style=${{height:480,touchAction:'none',cursor:'grab',background:'#0c0c0f'}}>${window.THREE?null:html`<div className="p-4 mut text-sm">No se pudo cargar Three.js (se requiere conexión a internet para el visor 3D).</div>`}</div>
    ${info?html`<div ref=${lab} className="vlabel"><b>${info.name}</b><div>${info.dims}</div><div className="mut">Cantidad: ${info.qty}</div></div>`:null}
    ${sel?html`<button className="btn2 vreset" onClick=${()=>onPick(null)}>Ver todo el mueble</button>`:null}</div>`;
}
