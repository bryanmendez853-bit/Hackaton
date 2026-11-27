const DEFD=DEF.design;
const MODELS={
  ropm:{n:'Ropero Multifunción 2 Puertas + Tocador y 7 Cajones',d:[1400,550,2100]},
  clos:{n:'Clóset Moderno Corredizo + Repisas y Cajoneras',d:[1800,600,2200]},
  estu:{n:'Escritorio Estudio con Alzada Librero y Puerta',d:[1450,600,1650]},
  ger:{n:'Escritorio Gerencial en L con Credenza y Cajonera',d:[1800,1400,750]},
  vest:{n:'Ropero Vestidor 3 Puertas + Zapatera y Cajones Internos',d:[1650,580,2150]},
  com:{n:'Cómoda 6 Cajones',d:[1200,480,850]},
  vel:{n:'Mesa de Noche 2 Cajones',d:[450,400,550]},
  lib:{n:'Librero con Puertas Inferiores y Repisas',d:[900,320,1800]},
  tvr:{n:'Rack de TV con Puertas y Cajón Central',d:[1600,420,500]},
  zap:{n:'Zapatero 2 Puertas con Repisas',d:[800,330,1100]},
  coc:{n:'Mueble Bajo de Cocina con Cajón y 2 Puertas',d:[1000,580,850]},
  mes:{n:'Mesa de Comedor con Patas de Tablero',d:[1600,800,750]}};
const LIM={ropm:{L:[1100,1800],D:[450,650],H:[1900,2400]},clos:{L:[1400,2400],D:[500,700],H:[1900,2500]},estu:{L:[1100,1900],D:[500,750],H:[1400,1900]},ger:{L:[1400,2400],D:[1000,1800],H:[720,780]},vest:{L:[1300,2200],D:[450,650],H:[1900,2400]},com:{L:[900,1500],D:[400,550],H:[750,1000]},vel:{L:[400,600],D:[350,500],H:[450,650]},lib:{L:[600,1400],D:[250,450],H:[1200,2200]},tvr:{L:[1200,2200],D:[350,500],H:[400,650]},zap:{L:[600,1000],D:[280,400],H:[800,1400]},coc:{L:[600,1400],D:[500,650],H:[800,900]},mes:{L:[1200,2200],D:[700,1000],H:[720,780]}};
const NK={L:'Largo',D:'Profundidad',H:'Altura'},cl=(m,k,v)=>Math.min(LIM[m][k][1],Math.max(LIM[m][k][0],v)),dpf=D=>Math.round(Math.min(D-150,D*.7)/5)*5;
const OPT={mal:'Maletero superior',pue:'Puertas abatibles',toc:'Módulo tocador / espejo',cjn:'Cajones inferiores',zoc:'Zócalo',fon:'Fondo trasero',cor:'Puertas corredizas',rsu:'Repisas superiores',cme:'Cajonera media (2×2)',mba:'Módulo bajo',alz:'Alzada librero superior',pal:'Puerta de alzada',cdr:'Cajonera derecha',rin:'Repisa inferior',ala:'Ala lateral / Credenza',c3:'Cajonera 3 cajones',fal:'Faldón frontal',rep:'Repisas internas',tra:'Travesaño central'};
const MOPT={ropm:['mal','pue','toc','cjn','zoc','fon'],clos:['cor','rsu','cme','mba','zoc','fon'],estu:['alz','pal','cdr','rin','zoc','fon'],ger:['ala','c3','fal','zoc','fon'],vest:['mal','pue','cjn','rep','zoc','fon'],com:['cjn','zoc','fon'],vel:['cjn','zoc','fon'],lib:['pue','rep','zoc','fon'],tvr:['pue','cjn','rep','zoc','fon'],zap:['pue','rep','zoc','fon'],coc:['cjn','pue','rep','zoc','fon'],mes:['tra']};
const DEP={pal:'alz',c3:'ala'};
function drawer(a,cx,y,w,h,dp,zf,t,dr,tg,un){
  tg=tg||'cjn';
  const bw=w-26,bh=Math.max(60,h-40),dv=[0,0,dr],X={dv,tg},fi=a.n(),by=y+15;
  a('Frente cajón',[w-6,h-3,t],[cx,y+h/2,zf-dr*t/2],X);
  [-1,1].forEach(k=>a('Lateral cajón',[t,bh,dp],[cx+k*(bw/2-t/2),by+bh/2,zf-dr*(t+dp/2)],X));
  a('Trasero cajón',[bw-2*t,bh,t],[cx,by+bh/2,zf-dr*(t+dp-t/2)],X);
  a('Base cajón',[bw-2*t,t,dp-t],[cx,by+t/2,zf-dr*(t+(dp-t)/2)],X);
  [-1,1].forEach(k=>a('Corredera telescópica',[12,35,dp],[cx+k*(bw/2+6.5),by+bh/2,zf-dr*(t+dp/2)],{...X,hw:1}));
  a('Tirador',un?[Math.max(50,Math.min(90,Math.round(w*.3/5)*5)),9,9]:[Math.max(70,Math.min(200,Math.round(w*.4/5)*5)),12,12],[cx,un?y+h-16:y+h/2,zf+dr*(un?4.5:6)],{hw:1,par:fi,tg});
}
function build(m,L,D,H,t,off){
  off=off||[];
  const P=[],hid=g=>!!g&&(off.includes(g)||off.includes(DEP[g])),a=(name,size,pos,ex)=>{if(ex&&hid(ex.tg))return;P.push({name,size,pos,...ex})},
    bk=3,FZ=-D/2+bk/2,BK={dv:[0,0,-1],tg:'fon'},ZC={tg:'zoc'},Zh=70,dp=dpf(D),r5=v=>Math.round(v/5)*5,zi=(bk-20)/2,Dd=D-bk-20;
  a.n=()=>P.length;
  const lat=(h,d,z)=>[-1,1].forEach(k=>a('Lateral',[t,h,d],[k*(L/2-t/2),h/2,z]));
  const door=(cx,cy,w,h,zf,tg,o)=>{const fi=a.n(),hs=o.hs||1;
    a('Puerta',[w,h,t],[cx,cy,zf+t/2],{dv:[0,0,1],tg});
    a('Tirador',o.ho?[o.hl,12,12]:[12,o.hl,12],[o.ho?cx:cx-hs*(w/2-25),o.ho?cy-h/2+30:cy,zf+t+6],{hw:1,par:fi,tg});
    const hg=(x,y)=>a('Bisagra cazoleta',[35,35,12],[x,y,zf+3],{hw:1,cy:1,par:fi,tg});
    if(o.top){hg(cx-w/3,cy+h/2-40);hg(cx+w/3,cy+h/2-40)}
    else{const n=h>1600?4:h>900?3:2;for(let i=0;i<n;i++)hg(cx+hs*(w/2-37),cy-h/2+100+i*(h-200)/(n-1))}};
  const carcass=()=>{lat(H,D,0);a('Techo',[L-2*t,t,D-bk],[0,H-t/2,bk/2]);a('Base',[L-2*t,t,D-bk],[0,Zh+t/2,bk/2]);
    a('Zócalo',[L-2*t,Zh,t],[0,Zh/2,D/2-40-t/2],ZC);a('Fondo',[L-2*t,H-t,bk],[0,(H-t)/2,FZ],BK)};
  if(m==='ropm'){
    const Hm=r5(H*.18),ymb=H-Hm,hd=r5(H*.085),Wc=r5(L/3),xd=L/2-Wc,xl0=-L/2+t,xl1=xd-t/2,Wl=xl1-xl0,cl0=(xl0+xl1)/2,xr0=xd+t/2,xr1=L/2-t,Wr=xr1-xr0,cr=(xr0+xr1)/2,
      y0=Zh+t,y1=y0+3*hd,dw=(xd+t/2+L/2-9)/2,x0=-L/2,wc2=(Wl-t)/2;
    carcass();a('División central',[t,ymb-t-y0,Dd],[xd,y0+(ymb-t-y0)/2,zi]);
    a('Entrepaño maletero',[L-2*t,t,D-bk],[0,ymb-t/2,bk/2],{tg:'mal'});
    door(0,(ymb+H)/2,L-6,Hm-6,D/2,'mal',{ho:1,hl:180,top:1});
    a('Entrepaño cajones',[Wl,t,D-bk],[cl0,y1+t/2,bk/2],{tg:'cjn'});a('División vertical',[t,3*hd,Dd],[cl0,y0+1.5*hd,zi],{tg:'cjn'});
    [-1,1].forEach(k=>{for(let i=0;i<3;i++)drawer(a,cl0+k*(t/2+wc2/2),y0+i*hd,wc2,hd,dp,D/2,t,1)});
    const dh=ymb-3-(y1+3),cyd=(y1+ymb)/2,hl=r5(Math.min(dh*.6,600));
    [0,1].forEach(i=>door(x0+3+dw/2+i*(dw+3),cyd,dw,dh,D/2,'pue',{hs:i?1:-1,hl}));
    const ytb=720,hdr=130,mw=Wr-60,my0=ytb+t+80,my1=ymb-110,mh=my1-my0,mc=(my0+my1)/2,TC={tg:'toc'},MF={tg:'toc',dv:[0,0,1]},mz=-D/2+bk+7;
    a('Tablero tocador',[Wr,t,D-bk],[cr,ytb+t/2,bk/2],TC);drawer(a,cr,ytb-hdr-2,Wr,hdr,dp,D/2,t,1,'toc',1);
    a('Espejo',[mw-80,mh-80,5],[cr,mc,-D/2+bk+2.5],{gl:1,dv:[0,0,1],tg:'toc'});
    a('Marco espejo',[mw,40,14],[cr,my1-20,mz],MF);a('Marco espejo',[mw,40,14],[cr,my0+20,mz],MF);
    [-1,1].forEach(k=>a('Marco espejo',[40,mh-80,14],[cr+k*(mw/2-20),mc,mz],MF));
    [[-1,1300],[1,1050]].forEach(([k,y])=>a('Repisa tocador',[100,t,150],[cr+k*(Wr/2-50),y,D/2-20-75],TC));
  }
  if(m==='clos'){
    const Wd=r5(L*.65),x0=-L/2,xdv=x0+Wd,xs0=x0+t,xs1=xdv-t/2,Wi=xs1-xs0,xr0=xdv+t/2,xr1=L/2-t,Wr=xr1-xr0,cr=(xr0+xr1)/2,
      hb=r5(H*.1),hn=r5(H*.17),hc=r5(H*.068),y0=Zh+t,ysb=y0+2*hb,yn1=ysb+t+hn,yc0=yn1+t,yc1=yc0+2*hc,ytp=yc1+t,ytop=H-100,
      dw=Wi/2+25,yb=Zh+t+8,yt=H-95,dh=yt-yb,cy=(yb+yt)/2,hl=r5(Math.min(700,dh*.3)),wc2=(Wr-t)/2;
    carcass();a('División vertical',[t,H-t-y0,Dd],[xdv,y0+(H-t-y0)/2,zi]);a('Cenefa superior',[L-2*t,100,t],[0,H-50,D/2-t/2]);
    const sd=(cx,z,dz,hx)=>{const fi=a.n();a('Puerta corrediza',[dw,dh,t],[cx,cy,z],{dv:[0,0,dz],tg:'cor'});a('Tirador',[12,hl,12],[hx,cy,z+t/2+6],{hw:1,par:fi,tg:'cor'})};
    sd(xs0+dw/2,D/2-60,.7,xs0+30);sd(xs1-dw/2,D/2-35,1.2,xs1-30);
    a('Riel corredizo',[Wi,12,50],[(xs0+xs1)/2,H-105,D/2-45],{hw:1,dv:[0,.5,.2],tg:'cor'});
    a('Riel corredizo',[Wi,8,50],[(xs0+xs1)/2,Zh+t+4,D/2-45],{hw:1,dv:[0,-.2,.2],tg:'cor'});
    a('Entrepaño módulo bajo',[Wr,t,D-bk],[cr,ysb+t/2,bk/2],{tg:'mba'});
    for(let i=0;i<2;i++)drawer(a,cr,y0+i*hb,Wr,hb,dp,D/2,t,1,'mba');
    a('Base cajonera',[Wr,t,D-bk],[cr,yn1+t/2,bk/2],{tg:'cme'});a('Entrepaño cajonera',[Wr,t,D-bk],[cr,yc1+t/2,bk/2],{tg:'cme'});
    a('División vertical',[t,2*hc,Dd],[cr,yc0+hc,zi],{tg:'cme'});
    [-1,1].forEach(k=>{for(let i=0;i<2;i++)drawer(a,cr+k*(t/2+wc2/2),yc0+i*hc,wc2,hc,dp,D/2,t,1,'cme',1)});
    const Hu=ytop-ytp;for(let i=1;i<=2;i++)a('Repisa',[Wr,t,D-bk],[cr,ytp+Hu*i/3,bk/2],{tg:'rsu'});
  }
  if(m==='estu'){
    const Hc=750,Wcj=r5(L*.32),xi=L/2-Wcj,Wm=Wcj-2*t,cxm=(xi+L/2)/2,y0=Zh+t,hc=140,yd=Hc-t-2*hc,zf=D/2-20,
      Ha=H-Hc,Da=r5(D*.5),zA=-D/2+Da/2,zbA=-D/2+Da,Wcol=r5(L*.28),xcol=L/2-Wcol,xl0=-L/2+t,xl1=xcol-t/2,Wl=xl1-xl0,cl0=(xl0+xl1)/2,xr0=xcol+t/2,xr1=L/2-t,Wr=xr1-xr0,cr=(xr0+xr1)/2,AL={tg:'alz'},CD={tg:'cdr'};
    a('Tapa',[L,t,D],[0,Hc-t/2,0]);a('Lateral',[t,Hc-t,D-20],[-L/2+t/2,(Hc-t)/2,-10]);
    a('Lateral',[t,Hc-t,D-20],[L/2-t/2,(Hc-t)/2,-10],CD);a('Lateral módulo',[t,Hc-t,D-20],[xi+t/2,(Hc-t)/2,-10],CD);
    a('Base módulo',[Wm,t,D-20-bk],[cxm,Zh+t/2,(bk-20)/2],CD);
    a('Zócalo',[Wm,Zh,t],[cxm,Zh/2,zf-30-t/2],ZC);
    a('Entrepaño cajonera',[Wm,t,D-20-bk],[cxm,yd-t/2,(bk-20)/2],CD);
    for(let i=0;i<2;i++)drawer(a,cxm,yd+i*hc,Wm,hc,dp,zf,t,1,'cdr');
    const dh=yd-t-3-(Zh+3);door(cxm,(Zh+3+yd-t-3)/2,Wcj-4,dh,zf,'cdr',{hs:1,hl:140});
    const Wfr=xi-xl0;a('Repisa inferior',[Wfr,t,D-20-bk],[xl0+Wfr/2,200+t/2,(bk-20)/2],{tg:'rin'});
    a('Fondo',[L-2*t,500,bk],[0,Hc-t-250,FZ],BK);
    [-1,1].forEach(k=>a('Lateral alzada',[t,Ha,Da],[k*(L/2-t/2),Hc+Ha/2,zA],AL));
    a('Techo alzada',[L-2*t,t,Da],[0,H-t/2,zA],AL);a('Fondo',[L-2*t,Ha-t,bk],[0,Hc+(Ha-t)/2,-D/2+bk/2],{tg:'alz',dv:[0,0,-1]});
    a('Divisor columna',[t,Ha-t,Da-bk],[xcol,Hc+(Ha-t)/2,zA+bk/2],AL);a('Divisor central',[t,Ha-t,Da-bk],[cl0,Hc+(Ha-t)/2,zA+bk/2],AL);
    for(let i=1;i<=2;i++)a('Repisa',[Wl,t,Da-bk],[cl0,Hc+Ha*i/3,zA+bk/2],AL);
    const ym=Hc+Ha/2;a('Repisa',[Wr,t,Da-bk],[cr,ym,zA+bk/2],AL);
    const ph=H-3-(ym+t/2+3);door((xcol+t/2+L/2)/2,(ym+t/2+3+H-3)/2,Wcol-t/2-4,ph,zbA,'pal',{hs:1,hl:140});
  }
  if(m==='ger'){
    const Dm=r5(D*.5),Ww=r5(L*.5),Dc=D-Dm,Fh=r5(H*.2),wi=Ww-2*t,xi0=L/2-Ww+t,wm=(wi-2*t)/3,y0=Zh+t,zf=D/2-20,cxw=L/2-Ww/2,A={tg:'ala'},
      Dci=Dc-20-bk,zci=(-D/2+Dm+bk+zf)/2,cm=k=>xi0+wm/2+k*(wm+t),xf0=-L/2+t,xf1=L/2-Ww;
    a('Tapa',[L,t,Dm],[0,H-t/2,-D/2+Dm/2]);a('Tapa ala',[Ww,t,Dc],[cxw,H-t/2,D/2-Dc/2],A);
    a('Lateral',[t,H-t,Dm-20],[-L/2+t/2,(H-t)/2,-D/2+(Dm-20)/2]);a('Lateral',[t,H-t,D-20],[L/2-t/2,(H-t)/2,-10]);a('Lateral módulo',[t,H-t,D-20],[L/2-Ww+t/2,(H-t)/2,-10]);
    a('Faldón',[xf1-xf0,Fh,t],[(xf0+xf1)/2,H-t-Fh/2,-D/2+Dm-20-t/2],{tg:'fal'});
    a('Fondo',[L-2*t,450,bk],[0,H-t-225,FZ],BK);
    a('Base módulo',[wi,t,Dci],[cxw,Zh+t/2,zci],A);a('Zócalo',[wi,Zh,t],[cxw,Zh/2,zf-30-t/2],ZC);a('Fondo',[wi,H-t,bk],[cxw,(H-t)/2,-D/2+Dm+bk/2],{tg:'ala',dv:[0,0,-1]});
    [0,1].forEach(k=>a('División vertical',[t,H-t-y0,Dci],[xi0+wm+t/2+k*(wm+t),y0+(H-t-y0)/2,zci],A));
    const yh=y0+(H-t-y0)/2;a('Repisa',[wm,t,Dci],[cm(0),yh,zci],A);a('Repisa',[wm,t,Dci],[cm(1),yh,zci],A);
    const dh=H-t-3-(Zh+3);door(cm(0),(Zh+3+H-t-3)/2,wm+t-4,dh,zf,'ala',{hs:-1,hl:200});
    const h3=(H-t-y0)/3,dc=dpf(Dc);for(let i=0;i<3;i++)drawer(a,cm(2),y0+i*h3,wm,h3,dc,zf,t,1,'c3');
  }
  if(m==='vest'){
    const Hm=r5(H*.17),ymb=H-Hm,hd=r5(H*.09),y0=Zh+t,y1=y0+hd,wb=(L-4*t)/3,cb=k=>-L/2+t+wb/2+k*(wb+t),dw=(L-12)/3,dx=k=>-L/2+3+dw/2+k*(dw+3),HS=[-1,1,1],
      m0=y1+t,m1=ymb-t,dh=ymb-3-(y1+t+3),cyd=(y1+t+3+ymb-3)/2,RP={tg:'rep'};
    carcass();[0,1].forEach(k=>a('División vertical',[t,ymb-t-y0,Dd],[-L/2+t+wb+t/2+k*(wb+t),y0+(ymb-t-y0)/2,zi]));
    a('Entrepaño maletero',[L-2*t,t,D-bk],[0,ymb-t/2,bk/2],{tg:'mal'});
    [0,1,2].forEach(k=>door(dx(k),(ymb+H)/2,dw,Hm-6,D/2,'mal',{hs:HS[k],hl:100}));
    [0,1,2].forEach(k=>{drawer(a,cb(k),y0,wb,hd,dp,D/2,t,1);a('Entrepaño cajones',[wb,t,D-bk],[cb(k),y1+t/2,bk/2],{tg:'cjn'})});
    [0,1,2].forEach(k=>door(dx(k),cyd,dw,dh,D/2,'pue',{hs:HS[k],hl:r5(Math.min(dh*.25,400))}));
    [0,2].forEach(k=>a('Tubo colgador',[wb-6,25,25],[cb(k),m1-90,zi],{hw:1,cx:1,tg:'rep',dv:[0,.4,0]}));
    for(let i=1;i<=5;i++)a('Repisa',[wb,t,Dd],[cb(1),m0+(m1-m0)*i/6,zi],RP);
    for(let i=1;i<=4;i++)a('Repisa',[wb,t,Dd],[cb(2),m0+i*140,zi],RP);
  }
  if(m==='com'){
    const Wi=L-2*t,wc2=(Wi-t)/2,y0=Zh+t,hd=r5((H-t-y0)/3);
    carcass();a('División vertical',[t,H-t-y0,Dd],[0,y0+(H-t-y0)/2,zi],{tg:'cjn'});
    for(let i=1;i<3;i++)a('Entrepaño cajones',[Wi,t,D-bk],[0,y0+i*hd,bk/2],{tg:'cjn'});
    [-1,1].forEach(k=>{for(let i=0;i<3;i++)drawer(a,k*(t/2+wc2/2),y0+i*hd,wc2,hd,dp,D/2,t,1)});
  }
  if(m==='vel'){
    const Wi=L-2*t,y0=Zh+t,hd=r5((H-t-y0)/2);
    carcass();a('Entrepaño cajones',[Wi,t,D-bk],[0,y0+hd,bk/2],{tg:'cjn'});
    for(let i=0;i<2;i++)drawer(a,0,y0+i*hd,Wi,hd,dp,D/2,t,1);
  }
  if(m==='lib'){
    const Wi=L-2*t,y0=Zh+t,ymid=y0+r5(H*.3),dw=(L-9)/2,dx=k=>-L/2+3+dw/2+k*(dw+3),dh=ymid-3-(Zh+3),cyd=(Zh+3+ymid-3)/2,n=Math.max(3,Math.round((H-t-ymid)/330));
    carcass();a('Entrepaño inferior',[Wi,t,D-bk],[0,ymid+t/2,bk/2],{tg:'pue'});
    [0,1].forEach(k=>door(dx(k),cyd,dw,dh,D/2,'pue',{hs:k?1:-1,hl:r5(Math.min(dh*.5,300))}));
    for(let i=1;i<n;i++)a('Repisa',[Wi,t,Dd],[0,ymid+t+(H-t-ymid-t)*i/n,zi],{tg:'rep'});
  }
  if(m==='tvr'){
    const Wi=L-2*t,Wc=r5(Wi*.36),Ws=(Wi-Wc-2*t)/2,y0=Zh+t,dh=H-t-3-(Zh+3),cyd=(Zh+3+H-t-3)/2,hd=r5(dh*.4),xd=Wc/2+t/2,sc=k=>k*(Wc/2+t+Ws/2);
    carcass();[-1,1].forEach(k=>a('División vertical',[t,H-t-y0,Dd],[k*xd,y0+(H-t-y0)/2,zi]));
    [-1,1].forEach(k=>door(sc(k),cyd,Ws+t-4,dh,D/2,'pue',{hs:k,hl:r5(Math.min(dh*.5,300))}));
    a('Entrepaño cajones',[Wc,t,D-bk],[0,y0+hd+t/2,bk/2],{tg:'cjn'});drawer(a,0,y0,Wc,hd,dp,D/2,t,1);
    a('Repisa',[Wc,t,Dd],[0,y0+hd+t+(H-t-y0-hd-t)/2,zi],{tg:'rep'});
  }
  if(m==='zap'){
    const Wi=L-2*t,y0=Zh+t,dw=(L-9)/2,dx=k=>-L/2+3+dw/2+k*(dw+3),n=Math.max(3,Math.round((H-t-y0)/200));
    carcass();
    [0,1].forEach(k=>door(dx(k),(Zh+H)/2,dw,H-Zh-6,D/2,'pue',{hs:k?1:-1,hl:r5(Math.min((H-Zh)*.35,500))}));
    for(let i=1;i<n;i++)a('Repisa',[Wi,t,Dd],[0,y0+(H-t-y0)*i/n,zi],{tg:'rep'});
  }
  if(m==='coc'){
    const Wi=L-2*t,y0=Zh+t,hd=r5(H*.16),ydr=H-t-hd,ysh=ydr-t,dw=(L-9)/2,dx=k=>-L/2+3+dw/2+k*(dw+3),dh=ysh-3-(Zh+3),cyd=(Zh+3+ysh-3)/2;
    carcass();drawer(a,0,ydr,Wi,hd,dp,D/2,t,1);a('Entrepaño cajones',[Wi,t,D-bk],[0,ysh+t/2,bk/2],{tg:'cjn'});
    [0,1].forEach(k=>door(dx(k),cyd,dw,dh,D/2,'pue',{hs:k?1:-1,hl:r5(Math.min(dh*.4,300))}));
    a('Repisa',[Wi,t,Dd],[0,y0+(ysh-y0)/2,zi],{tg:'rep'});
  }
  if(m==='mes'){
    const lx=L/2-120,Dp=D-200;
    a('Tapa',[L,t,D],[0,H-t/2,0]);
    [-1,1].forEach(k=>a('Lateral',[t,H-t,Dp],[k*lx,(H-t)/2,0]));
    a('Travesaño',[2*lx-t,100,t],[0,H-t-50,0],{tg:'tra'});
  }
  return P;
}
function pkey(p){if(p.hw)return 'hw|'+p.name;if(p.gl)return 'gl|'+p.name;const z=[...p.size].sort((x,y)=>y-x);return p.name+'|'+Math.round(z[0])+'|'+Math.round(z[1])}
function cuts(parts){const g={};parts.forEach(p=>{if(p.hw||p.gl)return;const z=[...p.size].sort((x,y)=>y-x),l=Math.round(z[0]),a=Math.round(z[1]),k=pkey(p);(g[k]=g[k]||{key:k,name:p.name,l,a,q:0}).q++});return Object.values(g)}
