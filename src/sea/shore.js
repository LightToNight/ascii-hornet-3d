// World coordinates use an upright 900-unit frame. The coast is drawn once
// at each layout change. Water, mist, light and the wind move independently.
class CoastArt {
  constructor(w,foot,scale){
    const R=()=>{this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296};
    this.seed=74120;
    const span=w*.5, ink='#030b1c', line='#041326';
    const ls=clamp((w-310)/1090,.53,1.05);
    const lampX=-span*(.50+.14*(1-ls));
    const lampY=116+min(0,(w-1280)*.024);
    this.lamp=[lampX,lampY,ls];
    let c;
    function canvas(width=round(w+80),height=900){
      const el=document.createElement('canvas');el.width=width;el.height=height;
      c=el.getContext('2d');c.translate(width/2,0);c.lineJoin='round';c.lineCap='round';
      return el;
    }
    function finish(el) {
      const t=new T.CanvasTexture(el);
      t.flipY=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;
      return t;
    }
    function grad(x,y,u,v,...colors) {
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
    }
    function path(d,fill,edge,width=1) {
      const p=typeof d==='string'?new Path2D(d):d;
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
    }
    function oval(x,y,a,b,r,fill,edge,width=1){
      const p=new Path2D();p.ellipse(x,y,a,b,r,0,TAU);path(p,fill,edge,width);
    }
    function local(x,y,r,sx,sy,draw){
      c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);draw();c.restore();
    }
    // A ribbed pair of valves on a submerged ridge.
    function spire(x,y,h,width,angle,light=0){
      local(x,y,angle,width/100,h/200,()=>{
        for(let side of [-1,1]){
          local(0,0,0,side,side===1?.96:1,()=>{
            const tip=6+R()*19;
            const form=new Path2D('M-3 -8 C-6 -44 -12 -149 '+tip+' -196 C'+(tip+8)+' -208 39 -180 54 -150 Q92 -73 74 -14 Q37 23 -3 -8Z');
            path(form,grad(0,-100,73,-123,'#020a1c','#0c2442','#153852','#091932','#031126'),ink,5);
            c.save();c.clip(form);
            for(let j=0;j<7;j++){
              const ax=j*14-4;
              c.beginPath();c.moveTo(ax,0);
              c.bezierCurveTo(ax+8,-93,tip+(ax-tip)*.55,-160,tip,-198);
              c.strokeStyle=j%2?'#02081ca6':'#39668175';c.lineWidth=3+R()*4;c.stroke();
            }
            for(let j=0;j<24;j++){
              const a=R()*66,b=-45-R()*140;
              oval(a,b,1.6+R()*2,1.2+R()*11,-.06-a*.004, R()>.66?'#35638360':'#03091e60');
            }
            c.restore();
            const shine=grad(4,-194,30,-32,light&&side<0?'#ffb886':'#6596a6','#305471','#09234122');
            path('M7 -62 Q-2 -144 '+tip+' -193 Q'+(tip+9)+' -188 41 -145 Q17 -181 16 -147Z',shine);
            path(form,null,ink,4.2);
            path('M20 -191 Q54 -152 63 -107',null,side>0?'#50718a':'#d99d81',2.1);
            path('M14 -174 Q5 -151 6 -133 M47 -125 L54 -101 M48 -66 Q50 -48 44 -39',null,'#6088a6a6',3.3);
            path('M17 -162 Q32 -160 40 -136 M28 -139 Q34 -120 39 -113 M37 -133 L45 -117',null,'#0412239c',2.6);
          });
        }
        for(let j=0;j<4;j++){
          const a=(j-1.6)*33;
          local(a,3+R()*6,a*.004,.52,.34+R()*.38,()=>{
            path('M-38 0 Q-44 -58 -4 -125 Q8 -136 24 -78 Q47 -36 38 0Z',
              grad(-36,0,33,0,'#1c4560','#061529','#132e48','#02091a'),ink,6);
            path('M-33 -34 Q-31 -66 -4 -118 Q10 -103 13 -82',null,'#3b5f74',4);
          });
        }
      });
    }
    // Encrusted lip, uneven plates, dark recessed centre.
    function shell(x,y,rad,angle,light=0){
      local(x,y,angle,rad/40,rad/40,()=>{
        const rim=light?'#dca482':'#41687c';
        path('M-39 -2 C-34 -40 34 -43 42 -5 L50 39 Q44 67 -49 48Z',
          grad(-44,5,50,5,'#132d49','#28516a','#081733','#122c48','#030d1f'),ink,4.5);
        for(let k=-3;k<=3;k++){
          const a=k*10;
          path('M'+a+' 8 Q'+(a*.95)+' 21 '+(a*1.35)+' 45',null,k%2?'#0c2138':'#39637a',3);
        }
        oval(0,0,41,31,0,grad(0,-29,4,34,rim,'#17324f','#29566b','#0a1a34'),ink,5.5);
        oval(0,0,32,22,0,grad(0,-19,0,27,'#091830','#020816','#234260'),ink,4);
        path('M-31 -5 Q-11 -28 14 -14 Q29 -10 32 6 Q7 -11 -31 -5','#305873',line,3);
        path('M-26 13 Q-3 1 25 12 Q9 26 -18 18Z','#0e2441',line,2);
        path('M-31 -16 Q-15 -28 5 -25',null,light?'#ffd0a5':'#6f99a5',3);
        if(rad>42){
          path('M-30 -3 C-20 -17 -14 -18 2 -19 Q22 -19 30 1 C12 -13 -18 -6 -30 -3Z',grad(-13,-18,9,-3,'#4b7c8e','#172b44','#0b1c34'),ink,1.8);
          path('M-23 -7 Q-11 -15 5 -15 M12 -13 L16 -12',null,light?'#a27668':'#3e6775',1.45);
          path('M-22 13 Q-5 5 17 10 L3 11 Q-7 11 -22 13','#42647a');
          path('M-32 -19 Q-3 -38 28 -20 M-8 26 Q21 29 33 12',null,'#050e20',1.6);
          path('M-39 1 Q-33 20 -20 23 M30 -13 Q36 -8 35 1',null,'#395976',1.65);
          path('M-17 19 Q1 24 13 19',null,'#508190',1.07);
        }
        for(let j=0;j<8;j++){
          const a=TAU*(j+R()*.5)/8;
          path('M'+(32*cos(a))+' '+(22*sin(a))+'L'+(42*cos(a))+' '+(32*sin(a)),null,ink,2.4);
        }
      });
    }
    function sprig(x,y,h,angle,fg){
      local(x,y,angle,h/138,h/138,()=>{
        const color=fg?'#010617':'#0a1d37';
        for(let j=0;j<4;j++){
          const s=j%2?-1:1;
          local(0,-5-j*7,s*(.42-R()*.53),s*(.65+R()*.74),.54+R()*.64,()=>{
            path('M-2 7 C-2 -44 43 -76 24 -145 C66 -85 21 -70 -2 7',color,ink,1.5);
            path('M2 -14 Q37 -78 32 -96',null,fg?'#091628':'#26475b',1.55);
          });
        }
      });
    }
    // The distant islands fade into the sky at the shader stage.
    const distant=canvas();
    for(let b of [-1,1]){
      local(0,0,0,b,1,()=>{
        const d=span/800;
        local(0,0,0,d,1,()=>{
          path('M-100 702 Q113 595 212 610 C323 534 335 393 465 432 Q625 228 980 254 L1080 807Z',
            grad(110,680,871,270,'#184866','#133c55','#06213b','#030b24'));
          for(let j=0;j<13;j++){
            const a=j*76+32,h=75+R()*98+a*.53;
            spire(a,673,h,37+R()*87,.23-R()*.5);
          }
          // High dark wall broken by huge shell cavities.
          if(b>0){
            path('M240 598 Q333 477 432 387 Q451 258 553 234 Q639 82 1047 40 V830 H197Z',
              grad(457,398,720,420,'#13334d','#071b30','#02091a'));
            for(let k=0;k<8;k++)shell(520+R()*345,160+R()*290,49+R()*95,-1.2+R()*.72);
          }
        });
      });
    }
    this.far=finish(distant);
    const coast=canvas();
    // Hook, turned fasteners and ribbed iron arm.
    const rod=(d,sz=13)=>{
      path(d,null,ink,sz+7);
      path(d,null,'#285167',sz);
      path(d,null,'#122942',sz*.64);
      path(d,null,'#527989',max(1.7,sz*.17));
    };
    function ring(x,y,r,wire=6){
      oval(x,y,r,r,0,null,ink,wire+6);
      oval(x,y,r,r,0,null,'#2d5160',wire);
      const p=new Path2D();p.arc(x,y,r,-2.62,-.52);path(p,null,'#8ba4a0',2.2);
    }
    function mast(){
      const foot=(727-lampY)/ls;
      rod('M-212 '+foot+' L-272 47',17);
      for(let j=0;j<7;j++){
        const f=.17+j*.124;
        local(-272+60*f,47+f*(foot-47),-.11,1,1,()=>{
          for(let dy of [-7,6])oval(0,dy,15,5,0,'#345367',ink,4.2);
          path('M-10 -5 L-10 5',null,'#739294',2);
        });
      }
      rod('M-263 38 C-208 -61 -74 -55 0 0',9.5);
      rod('M-258 55 C-188 -16 -68 -24 0 0',9.5);
      for(const d of ['M-211 -14 Q-184 -10 -175 7','M-148 -33 Q-128 -29 -121 -10','M-87 -32 Q-70 -28 -68 -14'])rod(d,4);
      ring(-288,103,20,6);
      ring(-265,44,35,12);
      oval(-265,44,26,26,0,grad(-295,42,-240,46,'#35596e','#08162b','#163146'),ink,3);
      oval(-265,44,53,12,.7,grad(-285,27,-231,73,'#47677a','#0d1930','#62818b'),ink,6);
      oval(-265,44,7,7,0,'#446774',ink,4);
      oval(-263,42,2.3,2.3,0,'#d7c6a9');
      ring(0,0,10,7);
      path('M-218 13 Q-118 -37 -27 -9',null,'#d4c39888',2.8);
    }
    local(lampX,lampY,0,ls,ls,mast);

    // Low curved shell banks on both sides. A tidal channel stays open in the middle.
    for(let b of [-1,1]){
      const right=b>0;
      const bank=x=>718-mix(160,285,smooth(260,620,span))*smooth(.28,1.14,x/span)+(right?-34:39)+13*sin(x*.023);
      const base=new Path2D();
      base.moveTo(0,766);
      for(let x=0;x<span+100;x+=10)base.lineTo(x*b,bank(x));
      base.lineTo(b*(span+100),808);base.closePath();
      path(base,grad(0,300,0,728,'#020920','#0d2b45','#071327'));
      const s=clamp(span/805,.46,1.12);
      if(right) {
        sprig(span*.60,600,190*s,.19,false);
        sprig(span*.94,476,140*s,.34,false);
        sprig(span*.39,666,118*s,-.11,false);
      }else {
        sprig(-span*.7,678,199*s,.04,false);
        sprig(-span*.50,700,140*s,-.24,false);
      }
      for(let j=0;j<14;j++){
        const f=.39+j*.061, x=f*span;
        spire(b*x,bank(x)+28,(48+R()*97)*s,(30+R()*66)*s,b*(R()*.56-.25),R()<.33);
      }
      for(let row=0;row<5;row++){
        for(let x=span*.25;x<span+85;){
          let rad=(12+R()**2*31)*s;
          const y=bank(x)+row*36+R()*26;
          if(y<697)shell(b*x,y,rad,b*(R()*1.5-.86),R()<.085);
          x+=rad*(1.15+.38*R());
        }
      }
      if(right){
        const fix=105*(1-smooth(350,760,span));
        spire(span*.73,525+fix,245*s,114*s,-.24,1);
        spire(span*.89,449+fix,138*s,71*s,.12);
        spire(span*.55,638,141*s,83*s,.05,1);
        shell(span*.91,502+fix,113*s,.58,1);
        shell(span*.7,599,68*s,-.62);
        shell(span*.84,657,65*s,.06);
        for(let j=0;j<32;j++){
          const x=span*(.50+R()*.6);
          shell(x,665-95*smooth(.5,1,x/span)+R()*105,10+R()**2*28,R()*2-1,R()<.08);
        }
      } else {
        spire(-span*.89,616,193*s,98*s,-.21,1);
        spire(-span*.59,663,99*s,64*s,.26,1);
        shell(-span*.74,610,55*s,-.47,1);
        for(let j=0;j<25;j++)shell(-span*(.63+R()*.52),651+R()*28,13+R()*32,R()-.39,R()<.22);
      }
    }
    this.coast=finish(coast);
    const lamp=canvas(180,230);
    ring(0,54,24,7);
    rod('M0 1 Q4 13 0 32',6);
    ring(0,85,8,4);
    path('M-44 111 Q-42 160 0 181 Q42 160 44 111Z',
      grad(0,112,0,180,'#d97946','#fffadd','#fffdda','#ed9852'),'#4b2628',6);
    for(let b of [-1,1]){
      local(0,0,0,b,1,()=>{
        for(const d of ['M40 107 Q58 152 8 179','M18 111 Q29 139 8 176']){
          path(d,null,'#502125',9);path(d,null,'#965136',4);
        }
      });
    }
    path('M-46 107 Q-32 89 -4 88 Q33 88 46 107 L44 114 H-44Z',
      grad(-40,108,38,95,'#2d2330','#cd824e','#4f2e29'),'#2d1720',5);
    path('M-46 111 Q2 106 46 111',null,'#f9bb70',3.3);
    oval(0,185,7,9,0,'#bf714a','#422428',4);
    oval(0,175,27,6,0,'#a86445','#562827',4.5);
    this.lantern=finish(lamp);
    const near=canvas();
    for(let b of [-1,1]){
      const size=clamp(span/770,.48,1);
      local(span*b,900,0,b*size,size,()=>{
        sprig(-178,62,161,.26,true);
        sprig(-32,0,266,-.36,true);
        sprig(-91,20,145,-.12,true);
        for(let j=0;j<8;j++)spire(-253+j*50,81,69+j*15,46+R()*35,-.3*R());
        for(let j=0;j<20;j++)shell(-197+R()*222,12-R()*31,12+R()*37,-R());
      });
    }
    this.near=finish(near);
    const pier=canvas(660,310);
    c.translate(0,92);
    drawSeaPier(c);
    // small contact shadow below the feet
    const shadow=c.createRadialGradient(0,0,0,0,0,80);
    shadow.addColorStop(0,'#020512f6');shadow.addColorStop(1,'#03081b00');
    local(0,0,0,1,.12,()=>oval(0,0,81,81,0,shadow));
    this.pier=finish(pier);
  }
  dispose(){
    for(const k of ['coast','near','far','pier','lantern'])this[k].dispose();
  }
}
