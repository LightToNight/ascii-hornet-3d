// Mossy limestone shelves, in screen coordinates relative to the centre line.
// Geometry and lighting are static, including the seed of each illustration.
function drawMossBank(ctx, half, foot, scale, falls) {
  const c=ctx, ink='#020d15', black='#01070e';
  let seed=falls?74173:81933;
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const W=half/scale, L=-(falls?.30:.045)*W, H=(900-foot)/scale;
  const rise=(falls?Math.min(51,foot*.058):foot*.37)/scale;
  const smooth=(a,b,x)=>{
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
    return t*t*(3-2*t);
  };
  function height(x) {
    const t=x/W;
    const hill=falls? .45*smooth(.16,.42,t)+.55*smooth(.55,.88,t):
      .10*smooth(.27,.40,t)+.49*smooth(.46,.555,t)+.16*smooth(.63,.77,t)+.25*smooth(.79,.92,t);
    return -rise*hill + (falls?1:1.55)*(Math.sin(.033*x)+.85*Math.sin(.091*x));
  }
  function grad(y,end,...cols) {
    const g=c.createLinearGradient(0,y,0,end);
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));
    return g;
  }
  function local(x,y,a,s,sy=s) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(s,sy);
  }
  function draw(d,fill,line=ink,w=3) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p);}
  }
  function line(d,color,width){draw(d,null,color,width);}
  function dot(x,y,w,h,fill,outline=null,angle=0,width=2.4){
    const p=new Path2D(); p.ellipse(x,y,w,h,angle,0,Math.PI*2); draw(p,fill,outline,width);
  }
  local(0,foot,0,scale);
  c.lineCap=c.lineJoin='round';
  // Iridescent ribbed mussels mixed with broken barnacle cups.
  function stone(x,y,size,a,cup=false,light=1) {
    local(x,y,a,size,size*(.85+.29*rand()));
    const wet=pick(['#488c80','#397986','#388672','#569378']);
    const lime=pick(['#5fbc50','#73bf57','#4baf48','#58ae68']);
    const rim=rand()<.49?wet:lime;
    dot(0,2,21,17,black);
    c.globalAlpha*=light;
    if(cup){
      draw('M-20 1Q-19 -15 -10 -16Q2 -21 15 -13Q20 -8 19 6Q15 19 -1 19Q-20 18 -20 1Z',
        grad(-17,18,'#4b926e','#174047','#041221',black),black,3.8);
      line('M-17 -5Q-13 2 -12 12M-8 -3Q-6 7 -8 15M4 -2Q8 5 5 16M14 -6Q11 2 15 11',ink,3.4);
      line('M-16 0L-14 6M-5 3L-4 6M10 -1L10 3',wet,2.7);
      dot(0,-8,14,9,grad(-17,2,rim,'#173940'),ink,-.02,2.7);
      dot(0,-8,9.5,5,ink);
      line('M-6 -8Q-4 -11 4 -10M0 -6L5 -7','#306160',2.4);
      line('M-12 -10Q-9 -16 -3 -16M1 -16L5 -15',rim,3.7);
      dot(-8,-14,2.6,1.1,'#b1ce91',null,-.46);
    }else{
      draw('M-24 0Q-16 -23 2 -20Q17 -19 24 -5Q26 10 14 15Q-10 23 -24 0Z',
        grad(-20,17,wet,'#143340','#071829',black),black,3.5);
      line('M-23 0Q-5 -12 19 -9M-21 1Q-6 0 18 5M-22 0Q-7 12 10 15',ink,4.2);
      line('M-17 -5Q-9 -13 -1 -14M5 -14L10 -13M-18 2Q-8 9 -3 9',rim,3.6);
      line('M-13 -2L-5 -4M1 -4Q8 -4 13 -2M-8 13L-4 15',wet,3);
      dot(-10,-13,4,1.3,'#9bce9c',null,-.48);
      for(let j=0;j<6;j++)dot(rand()*23-7,rand()*17-9,1.4+rand()*1.4,1.5,pick([lime,wet,'#236468',ink]));
    }
    c.restore();
  }
  function sprig(x,y,k,a) {
    local(x,y,a,k);
    draw('M0 4Q-24 -20 -6 -43Q-1 -51 1 -62Q18 -41 10 -21Q7 -9 0 4Z',
      grad(-61,2,'#83bd79','#30835a','#0d3d37'),ink,3.2);
    line('M0 0Q-4 -31 2 -52M-1 -22L7 -35M-2 -31L-6 -38','#154840',2.1);
    line('M-7 -26Q-8 -36 -3 -42','#8ad571',2.6);
    c.restore();
  }
  function fan(x,y,k,n){
    for(let i=0;i<n;i++)sprig(x+rand()*9,y,k*(.61+.56*rand()),(i/(n-1)-.5)*2.65);
  }
  function bloom(x,y,k,a) {
    local(x,y,a,k);
    line('M0 0Q-15 -51 6 -80',ink,6);
    line('M-1 -4Q-14 -52 6 -80','#72a356',2.5);
    for(let j=-2;j<3;j++){
      local(7,-76,j*.51,.75);
      draw('M0 5Q-19 -16 0 -41Q18 -18 0 5Z',grad(-38,3,'#dcf6c0','#83d29f','#307a68'),ink,3.5);
      line('M0 -24L0 -5','#539777',2);
      c.restore();
    }
    dot(6,-75,8,6,'#a2d762',ink);
    c.restore();
  }
  function reeds(x,y,h,n) {
    for(let i=0;i<n;i++){
      const u=x+(rand()-.5)*h, b=height(u)+y;
      local(u,b,rand()*.46-.23,.52+.72*rand(),h/70*(.38+.77*rand()));
      draw('M-5 2Q-8 -36 -5 -64Q-2 -77 3 -67Q7 -41 5 2Z',grad(-70,0,'#51ac43','#237831','#0b452b'),ink,3);
      line('M-2 -61Q-4 -51 -2 -39','#7bc955',1.8);
      c.restore();
    }
  }
  if(falls) {
    for(const [t,k,a] of [[.33,1.8,.4],[.245,2.7,1.14],[.71,2.8,.9],[.83,1.9,-.35],[.91,2.2,-1.2]]){
      stone(t*W,height(t*W)-5,k,a);
    }
    reeds(.145*W,10,57,14);
    reeds(.865*W,8,88,22);
    fan(.64*W,height(.64*W)+5,1.3,9);
    fan(.92*W,height(.92*W)+3,.9,6);
    bloom(.59*W,height(.59*W),.81,-.26);
    bloom(.65*W,height(.65*W),1.01,.22);
  } else {
    stone(.345*W,height(.345*W)-4,2.25,.48);
    stone(.295*W,height(.295*W)+3,1.15,.59);
    stone(.435*W,height(.435*W),1.53,.76);
    fan(.735*W,height(.735*W),1,7);
    reeds(.696*W,7,93,26);
    reeds(.9*W,4,107,30);
  }
  // Dark continuous underlying cliff follows the terraces.
  const rock=new Path2D();
  rock.moveTo(L+8,H+65);
  rock.lineTo(L+10,23);rock.quadraticCurveTo(L+10,4,L+28,4);
  for(let x=L+30;x<W+45;x+=4) rock.lineTo(x,height(x)+3);
  rock.lineTo(W+50,H+65);rock.closePath();
  draw(rock,grad(-rise,H,'#0a292d','#06161c','#01060c'),ink,4);
  // Smaller stones pack the gaps around clusters of larger shells.
  for(let x=L+14;x<W+50;){
    const edge=x<L+24;
    let y=height(x)+(edge?14:23)+rand()*13;
    while(y<H+38) {
      const k=.48+rand()**1.5*(edge?.58:1.15);
      const light=(.87-.65*smooth(38,H,y))*(edge?.99:.75);
      stone(x+rand()*9,y,k,edge?-1.4+rand()*.74:(rand()-.6)*2,rand()<.64,light);
      y+=k*26;
    }
    x+=17+rand()*11;
  }
  // A tuft has a continuous ink edge and lighter young leaves nested within it.
  function tuft(x,y,k,bright) {
    local(x,y,rand()*.36-.18,k);
    const tips=[];
    const p=new Path2D();
    p.moveTo(-26,12);
    for(let i=0;i<8;i++){
      const u=i*6.4-22,v=-7-rand()*12+u*u*.012;
      tips.push([u,v]);
      p.bezierCurveTo(u-7,v-2,u-1,v-8,u+3,v+4);
    }
    p.lineTo(26,12);p.quadraticCurveTo(3,27,-26,12);p.closePath();
    draw(p,grad(-21,18,bright?'#72d94b':'#3aa340',bright?'#259334':'#176438','#032720',ink),ink,2.9);
    for(const [u,v] of tips){
      dot(u-1,v+2,1.9,4.5,bright?'#84dc53':'#4bb941',null,-.16);
      dot(u+2,v+11,2.8,5.8,rand()<.6?'#155d2a':'#0e442b',null,.18);
      if(rand()<.7)dot(u+2,v+9,1.8,3.6,bright?'#53b940':'#328a30');
    }
    c.restore();
  }
  function carpet(start,end,offset,sz,phase,bright) {
    for(let x=Math.max(L+32,start); x<end+16;) {
      const k=sz*(.74+.45*rand());
      const y=height(x)+offset+Math.sin(x*.027+phase)*4+Math.sin(x*.061)*1.8;
      tuft(x,y,k,bright&&rand()<.78);
      x+=k*(25+rand()*10);
    }
  }
  carpet(L+28,W+30,9,.93,0,true);
  carpet(L+53,W*.98,24,.92,1.3,false);
  for(let i=0;i<6;i++) {
    const x=L+11+rand()*10;
    stone(x,i*27+16,.7+.3*rand(),-1.6+rand()*.6,i%3!==1,1-i*.11);
  }
  if(falls){
    carpet(L+60,.25*W,45,1.08,1.9,true);
    carpet(L+70,.08*W,65,.93,-.7,false);
    carpet(.29*W,.58*W,34,1.15,.4,true);
  }else{
    carpet(.51*W,.74*W,48,1.02,1.1,true);
    carpet(.6*W,W+20,77,1.05,2,false);
  }
  // Foreground moss winds across the stone in sloping seams.
  for(let i=0;i<(falls?8:13);i++){
    const t=(i+rand()*.6)/(falls?8:13);
    const x=(falls?.21+.86*t:.09+.95*t)*W;
    const y=height(x)+32+rand()*37;
    const s=.68+rand()*.81;
    stone(x,y,s*1.25,rand()-.4,rand()<.58,.95);
    for(let j=0;j<4;j++)stone(x+rand()*54-24,y+rand()*30,.47+rand()*.57,rand()*1.7-.85,true,.8);
  }
  for(let x=(falls?.36:.29)*W;x<W+24;x+=25){
    const y=height(x)+91+Math.sin(x*.014)*21;
    tuft(x,y,.95+rand()*.35,rand()<.69);
    tuft(x+12,y+21,.89+rand()*.42,false);
    if(rand()<.38)stone(x+9,y+42,1.4+rand(),rand()*1.7-.8,false,.8);
  }
  if(!falls){
    stone(.193*W,113,2.66,-.16,false,.83);
    stone(.262*W,126,1.67,-.4,false,.68);
    fan(.855*W,height(.855*W)+199,1.31,7);
    carpet(.63*W,W+22,221,1.4,1,false);
  }
  // Fade only below the walking surface, keeping the ledge silhouette transparent.
  c.save();
  c.clip(rock);
  c.fillStyle=grad(Math.min(25,H*.15),H,'rgba(0,6,12,0)','rgba(0,6,12,.46)','rgba(0,5,10,.97)');
  c.fillRect(L,-rise,W-L+48,H+rise+48);
  c.restore();
  c.restore();
}
