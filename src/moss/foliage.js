// Draw at the current aspect ratio once. The planes move independently on the GPU.
class GrottoArt {
  constructor(wide,foot,scale){
    const h=wide*.5, S=clamp(wide/1410,.48,1.15), H=900;
    const W=round(wide+80);
    let c, rng=FALLS?13728:886372;
    const R=()=> (rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296;
    const between=(a,b)=>a+(b-a)*R();
    const ink='#010b12', core='#010a0c';
    const plane=(paint,blur=0)=>{
      let el=document.createElement('canvas');
      el.width=W;el.height=H;
      c=el.getContext('2d'); c.translate(W/2,0);
      c.lineCap=c.lineJoin='round';
      paint();
      if(blur){
        const copy=document.createElement('canvas');copy.width=W;copy.height=H;
        const g=copy.getContext('2d');g.filter='blur('+blur+'px)';
        g.drawImage(el,0,0);el=copy;
      }
      const tex=new T.CanvasTexture(el);
      tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
      return tex;
    };
    const grad=(x,y,u,v,...cols)=>{
      const g=c.createLinearGradient(x,y,u,v);
      cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g;
    };
    const path=(p,fill,edge,width=1)=>{
      if(typeof p==='string')p=new Path2D(p);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
    };
    const oval=(x,y,w,r,a,fill,edge,width)=>{
      let p=new Path2D();p.ellipse(x,y,w,r,a,0,TAU);path(p,fill,edge,width)
    };
    const at=(x,y,a,s,d=s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,d)};
    // Paired ribbon leaves on long, slightly flexed stems.
    function frond(x,top,bend,s,tiers,distant){
      const offset=y=>x+bend*sin((y-top)*.0042+.2);
      at(0,top,0,1);
      const rib=new Path2D();rib.moveTo(offset(top),0);
      for(let y=8;y<=990;y+=8)rib.lineTo(offset(top+y),y);
      path(rib,null,ink,27*s);path(rib,null,distant?'#041a1e':'#0c3530',20*s);
      c.translate(-5*s,0);path(rib,null,distant?'#092329':'#255343',3*s);c.translate(5*s,0);
      for(const mid of tiers){
        for(let i=0;i<4;i++)for(const side of [-1,1]){
          const y=mid+(i-1.6)*s*29+between(-12,10)*s;
          const size=s*between(.81,1.22)*(i===2?1.09:1);
          at(offset(top+y)+side*6*s,y,(i-1.6)*.076*side,side*size,size*(R()>.45?-1:1));
          const dy=between(-26,23),peak=between(26,63);
          let p=new Path2D();p.moveTo(0,0);
          p.bezierCurveTo(32,-9,73,-peak,143,dy-8);
          p.quadraticCurveTo(180,dy+23,141,dy+2);
          p.bezierCurveTo(76,-peak*.69,48,18,0,5);
          p.closePath();
          const color=distant?'#041d20':grad(0,-29,0,12,'#275e43','#113b32','#06201e');
          path(p,color,ink,3.8);
          if(!distant){
            let v=new Path2D();v.moveTo(7,1);
            v.bezierCurveTo(40,-5,77,-peak*.93,143,dy-4);
            path(v,null,'#071c1f',2.1);
            path('M7,-2 Q28,-9 44,-17',null,'#58844c',1.25);
          }
          c.restore();
        }
      }
      c.restore();
    }
    function blades(x,y,k,count,tone){
      at(x,y,0,k);
      for(let j=0;j<count;j++){
        const w=between(.45,1.3);
        at(between(-78,78),between(-8,26),between(-.59,.59),R()<.5?w:-w,between(.31,1.13));
        path('M-16 0 C-20 -66 11 -109 -4 -172 Q-6 -186 2 -179 C34 -130 3 -67 18 2Z',tone,ink,3.4);
        if(tone!==core)path('M-6 0 Q-3 -38 3 -91',null,'#225143',2);
        c.restore();
      }
      c.restore();
    }
    // A fluted moss leaf has a dark central seam and broken stripes of lichen.
    function leaf(x,y,rot,s,b){
      at(x,y,rot,s*b,s);
      const p='M0 0 C-20 -3 -48 24 -41 64 C-39 89 -14 110 0 114 C14 112 44 82 44 51 C44 17 20 -5 0 0Z';
      path(p,grad(-42,10,31,86,'#010811','#113238','#071727','#196040'),ink,5);
      for(const side of [1,-1]){
        at(0,0,0,side,1);
        for(let j=0;j<3;j++){
          const a=8+j*15;
          const cp=new Path2D();cp.moveTo(0,5+j*3);cp.bezierCurveTo(a+12,32,a+12,70,0,110);
          path(cp,null,'#030e18',6);
          path(cp,null,j===0?'#163938':'#265544',2.7);
          for(let l=0;l<7;l++){
            const t=(l+.65+R()*.55)/8;
            const y=108*t, x=(a+12)*3*t*(1-t);
            const color=R()>.67?'#458044':R()<.48?'#356f54':'#254553';
            oval(x+between(-2,1),y,between(1,3.4),between(2,7),(a+12)*(-3+6*t)/107,color);
          }
        }
        c.restore();
      }
      path('M0 4 Q3 68 0 109',null,ink,4.2);
      path('M-36 72 Q-24 97 -3 110',null,'#66915a',2.45);
      c.restore();
    }
    function moss(x,y,rot,s){
      at(x,y,rot,s);
      for(const i of [-2,2,1,-1,0])leaf(0,-11,i*.52,.84+R()*.28,between(.77,1.05));
      for(let k=0;k<16;k++){
        const r=between(6,23),a=R()*TAU;
        at(cos(a)*r*1.6,sin(a)*r*1.43,between(-1,1),between(.5,1.1));
        oval(0,0,14,20,0,'#123734',ink,4);
        oval(0,3,10,7,0,'#05202a','#356341',3.3);
        oval(-3,6,6,2,.1,'#699258');c.restore();
      }
      c.restore();
    }
    function root(x,y,l,k){
      at(x,y,between(-.11,.1),k,l/180);
      const bend=between(-10,14);
      let p=new Path2D();p.moveTo(-14,-3);
      p.bezierCurveTo(-4,80,bend-5,79,2,172);
      p.quadraticCurveTo(5,190,8,173);
      p.bezierCurveTo(11,124,bend+12,53,19,-3);
      path(p,grad(-13,10,11,170,ink,'#021314','#0a2b23'),core,3);
      path('M-2 22 Q1 43 2 76',null,'#154137',2.3);
      c.restore();
    }
    // Pendulous translucent seed pods. Each has a second, mobile glow in the shader.
    function pod(x,y,k){
      at(x,y,0,k);
      path('M0 -620 Q-10 -132 0 -41',null,'#031313',4);
      const g=c.createRadialGradient(-3,10,0,0,0,102);
      g.addColorStop(0,'rgba(169,255,158,.74)');g.addColorStop(.38,'rgba(81,240,149,.23)');g.addColorStop(1,'rgba(30,184,100,0)');
      oval(0,0,103,103,0,g);
      const seed=c.createRadialGradient(0,8,3,0,0,42);
      seed.addColorStop(0,'#fffbc7');seed.addColorStop(.36,'#bfd776');seed.addColorStop(.8,'#315a4b');seed.addColorStop(1,'#96d189');
      oval(0,0,37,40,0,seed,'#061d20',3);
      path('M-19 -34 C-12 -45 -3 -49 0 -56 Q7 -41 19 -34 Q0 -42 -19 -34',ink,'#0c3028',2);
      oval(-20,-17,4,8,.64,'#c6fbd3');
      oval(-12,-25,2.4,2.4,0,'#edffed');
      for(const side of [-1,1]){
        at(0,0,0,side,1);
        path('M0 55 Q-6 41 2 30 Q18 57 12 70 Q7 53 0 55Z','#1b583e',ink,2.6);
        c.restore();
      }
      c.restore();
    }
    this.far=plane(()=>{
      if(FALLS){
        frond(h*.48,-80,22,.86*S,[129,544],true);
        frond(-h*.2,-80,-26,.6*S,[490,760],true);
        for(let i=0;i<5;i++)moss(.79*h-i*22,203+i*130,1.56,1.27*S);
      }else{
        frond(-.328*h,-80,37,1.14*S,[110,369,811],true);
        frond(.34*h,-80,-37,.77*S,[310,640],true);
        for(let i=0;i<6;i++)moss(h*.85-i*.13*h,105+i*139,1.12,1.65*S);
      }
      for(let x=-h-30;x<h+40;x+=94*S)blades(x,H-54-110*R(),S*between(.75,1.94),11,'#051c20');
    },5);
    this.middle=plane(()=>{
      if(FALLS){
        frond(.777*h,-60,-20*S,1.19*S,[131,440,788],false);
        for(let i=0;i<8;i++)moss(h*(.84+.24*R()),165+i*84,1.2,1.13*S);
        for(let i=0;i<9;i++)blades(h*(.33+.67*R()),foot-7+R()*45,between(.71,1.31)*S,14,'#113729');
        for(let i=0;i<4;i++)moss(h*(.43+.52*R()),foot-28,PI,between(.65,1.38)*S);
      }else{
        frond(-.848*h,-40,21*S,1.21*S,[289,737],false);
        frond(.605*h,-50,-29*S,1.08*S,[107,367,741],false);
        for(let i=0;i<9;i++)moss(h*(.795-.048*i),116+i*87,.56,1.14*S);
        for(let i=0;i<7;i++)blades(h*(.32+.67*R()),foot-8-228*R(),between(.72,1.42)*S,10,'#153e2e');
        for(let x=-h;x<0;x+=110*S)blades(x,906,between(.56,1.35)*S,9,'#0a2d24');
      }
    });
    this.arch=plane(()=>{
      if(FALLS){
        for(let j=0;j<24;j++)root((-1.07+R()*.37)*h,-15,between(149,489)*S,between(.28,1.3)*S);
        for(let i=0;i<11;i++)root((.42+R()*.39)*h,-18,between(113,333)*S,between(.37,1)*S);
      }else{
        for(let j=0;j<13;j++)root((.68+.37*R())*h,-8,between(124,317)*S,between(.26,1.4)*S);
        for(let j=0;j<7;j++)root((-1+.29*R())*h,-28,between(103,201)*S,between(.31,1.11)*S);
      }
      if(FALLS){
        pod(-.739*h,349*S,.71*S);
        pod(.561*h,229*S,.98*S);
        pod(.714*h,301*S,.68*S);
      }
      for(const side of [-1,1]){
        const end=FALLS?(side<0?.21:.255):.62;
        const slope=FALLS?(side<0?260:213):(side>0?425:183);
        for(let i=0;i<3;i++){
          for(let f=end;f<1.22;f+=between(.085,.17)*S*800/h){
            const r=(f-end)/(1-end);
            const y=(slope*r*r-63-113*i+R()*46+(FALLS&&side<0?101*sin(r*6.28):0))*S;
            moss(f*side*h,y,side*(r*.86+between(-.43,.17)),between(.66,1.32)*S);
          }
        }
        for(let i=0;i<8;i++){
          const f=between(FALLS?.78:.87,1.06);
          if(side<0&&!FALLS)continue;
          moss(side*f*h,(f-.9)*1510*S,side*1.2,between(1,1.65)*S);
        }
      }
    });
    this.bank=plane(()=>drawMossBank(c,h,foot,scale,FALLS));
    this.near=plane(()=>{
      for(const side of [-1,1]){
        const limit=FALLS?(side<0?.71:.46):(side<0?.26:.48);
        for(let f=limit;f<1.28;f+=.094*S*800/h){
          const k=(f-limit)/(1-limit);
          const y=960-k*k*S*(FALLS?98:194);
          const x=side*h*f;
          blades(x,y+21,S*between(.53,1.28),7,core);
          if(R()<.51)moss(x,y+51,PI+side*between(-.21,.18),S*between(.76,1.32));
          oval(x,y+53,115*S,93*S,0,core);
        }
      }
    },1.3);
  }
  dispose(){for(const layer of Object.values(this))layer.dispose()}
}
