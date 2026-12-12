// Draw in world space with the origin between the feet. Stable on every resize.
function drawSeaPier(ctx) {
  const c = ctx, ink = '#020919', deep = '#06132a', blue = '#1c3e59';
  let seed = 1279;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  function grad(y, end, ...colors) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function paint(path, fill, line, width) {
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(path); }
  }
  function shape(d, fill, line = ink, width = 3) {
    paint(new Path2D(d), fill, line, width);
  }
  function stroke(d, col, width) { shape(d, null, col, width); }
  function oval(x,y,w,h,fill,line,width=2) {
    const p = new Path2D();
    p.ellipse(x,y,w,h,0,0,Math.PI*2);
    paint(p,fill,line,width);
  }
  function local(x, y, a, sx, sy = sx) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy);
  }
  c.save();
  c.lineCap = c.lineJoin = 'round';
  // Acorn barnacles, their four overlapping opercular plates and chipped rims.
  function shell(x,y,s,a,warm=false) {
    local(x,y,a,s,s*(0.83+0.36*rand()));
    const rim = warm ? '#e5ab86' : '#6798a4';
    const side = warm ? '#885962' : '#345675';
    shape('M-16 9Q-19 6 -16 -3Q-14 -14 -3 -14Q11 -15 15 -7L19 4Q20 11 11 13Q-7 19 -16 9Z',
      grad(-13,15,side,blue,deep,ink),ink,3.8);
    shape('M-14 -3Q-15 -12 -3 -13Q8 -15 14 -8Q19 2 7 6Q-5 10 -12 4Z',grad(-13,7,side,deep,blue),ink,2.4);
    stroke('M-11 -7Q-8 -13 1 -12M5 -12Q10 -12 12 -8',rim,2.8);
    stroke('M-12 5L-9 12M-2 8L0 15M10 5L14 10',ink,2.5);
    stroke('M-15 -2Q-16 3 -13 6M2 8L4 11',blue,2.6);
    oval(0,-3,10.6,6.8,ink);
    shape('M-9 -4Q-7 -9 -1 -8L0 -4ZM2 -8Q7 -8 9 -4L2 -3Z',side,null);
    shape('M-9 -2L-1 -1L0 3Q-7 3 -9 -2ZM2 -1L9 -2Q7 2 3 2Z',blue,null);
    stroke('M-7 -5L-3 -6',rim,1.8);
    c.restore();
  }
  // Body of the reef. Shadow darkens with depth, but not outside its silhouette.
  shape('M-179 30L148 22Q179 43 186 84Q174 104 185 120L177 174L168 190H-165L-171 146Q-199 112 -175 92L-177 54Z',ink,ink,5);
  for (let row=0; row<8; row++) {
    const y=43+row*18;
    let x=-192-10*Math.sin(row*1.6)+rand()*10;
    while (x < 201 + 8*Math.sin(row*1.2)) {
      const s=.45+rand()**1.8*1.05;
      const h=y+rand()*12-5;
      const angle=(rand()-.5)*1.5;
      local(x,h,angle,s);
      oval(0,0,18,14,ink);
      c.restore();
      if (s>1) oval(x-10,h+10,8,7,ink);
      c.save();
      c.globalAlpha *= Math.max(.085,.87-(h-50)*.006);
      shell(x,h,s,angle,rand()<(x<0?.29:.09));
      if (s>1) shell(x-10,h+10,.48,-.5);
      c.restore();
      x+=s*25+rand()*5;
    }
  }
  // Standing iron rings and their riveted feet.
  function mooring(x,y,a) {
    local(x,y,a,1);
    const arc = 'M-8 1C-29 -31 14 -41 16 -18Q18 -6 6 0';
    stroke(arc,ink,12);
    stroke(arc,grad(-33,0,'#527489','#173350',deep),6.5);
    stroke('M-15 -15Q-14 -23 -9 -25M-6 -27Q-2 -29 3 -28',x<0?'#e6ad89':'#8eb9c5',2.8);
    stroke('M10 -24Q16 -18 13 -12','#456c88',2.6);
    stroke('M-13 -6L-19 -5M-10 -21L-15 -24M4 -25L5 -31',ink,2.1);
    shape('M-14 3L-10 -6L-6 -8L0 -5L7 -9L12 -8L14 1Z',grad(-8,2,'#49647b',deep),ink,3);
    oval(-3,-2,4.4,4.5,blue,ink);
    c.restore();
  }
  mooring(-214,7,-.22);
  mooring(210,5,.1);
  // Splintered ends, tarred understructure and knotty planks.
  shape('M-275 9Q0 -7 276 10L273 37L198 39L160 45L-199 42L-273 39Z',deep,ink,6);
  for(let i=0;i<55;i++){
    const x=-269+i*10;
    oval(x,34+rand()*6,5+rand()*7,4+rand()*3,rand()>.42?deep:'#122d47',ink,2.8);
  }
  const arch=x=>x*x*.000082;
  const boards=[
    ['#21425b','#112d45','#0a1a31'],['#30536a','#193751','#0c1e37'],
    ['#487285','#203f56','#0d263d'],['#75a3a5','#3a6470','#10293e']
  ];
  for (let n=0;n<4;n++) {
    const y=24-n*9, left=-280+rand()*4, right=281-rand()*5;
    const edge = x => y+arch(x)+Math.sin(x*.087+n)*.85+Math.sin(x*.16+n)*.6;
    let d='M'+left+' '+edge(left);
    for(let i=left+12; i<right-8; i+=12) d+=' L'+i+' '+(edge(i)+rand()*1.8);
    d+=' Q'+(right+8)+' '+(y+2)+' '+right+' '+(y+17);
    for (let i=right-8; i>left+8; i-=12) d+=' L'+i+' '+(edge(i)+12+rand()*2);
    d+=' Q'+(left-10)+' '+(y+16)+' '+left+' '+edge(left)+'Z';
    shape(d,grad(y+1,y+15,...boards[n]),ink,3);
    for(let x=left+4; x<right-30; ) {
      const len = Math.min(20+rand()*63,right-x-4), h=edge(x)+3;
      const color=n===3&&x<-30&&rand()<.54?'#cf987d':boards[n][0];
      stroke('M'+x+' '+h+' q'+len*.33+' '+(rand()*4-2)+' '+len+' '+(edge(x+len)-edge(x)),color,n===3?3:2);
      if (len>41) {
        stroke('M'+(x+6)+' '+(h+4)+' q9 -2 23 0',boards[n][2],1.6);
      }
      x+=len+rand()*6+3;
    }
  }
  for(const [x,y] of [[-255,19],[246,13],[91,23],[-103,24],[-63,9],[29,14]]) {
    local(x,y,.035,1);
    stroke('M-23 0 Q-10 1 -5 -2 Q3 -6 10 0 L23 1',ink,2.2);
    oval(0,1,6,2.4,deep,ink);
    stroke('M-6 4Q1 7 8 3','#436477',1.7);
    c.restore();
  }
  // Rope bindings, including diagonals crossing in front of the tight turns.
  function rope(x,lean,count) {
    local(x,arch(x)-3,0,1);
    for (let j=0;j<count+1;j++) {
      const diagonal = j===count, dx = diagonal ? lean*20 : lean*(rand()*7-3);
      const xx = diagonal ? -lean*12 : (j-(count-1)/2)*8;
      local(xx,0,0,1);
      const d='M-1 0Q-3 5 0 11Q'+dx*.62+' 29 '+dx+' 43';
      stroke(d,ink,11);
      stroke(d,grad(0,44,'#4c687b','#27425b','#11233f'),5.8);
      for(let k=0;k<6;k++){
        const v=3+k*7,u=dx*Math.max(0,v-11)/32;
        stroke('M'+(u-3)+' '+(v+2)+' l6 -4',deep,2);
        stroke('M'+(u-2)+' '+(v+.2)+' l3 -2',k<2&&x<0?'#ad8275':'#55748a',1.3);
      }
      c.restore();
    }
    c.restore();
  }
  rope(-164,1,5);
  rope(160,-1,4);
  // Shells spill over the lip in uneven clusters.
  for(const [cx,cy,num,span] of [[-241,29,6,32],[-100,37,5,27],[70,32,12,53],[228,34,7,32]]) {
    for(let j=0; j<num;j++){
      const x=cx+(rand()-.5)*2*span;
      const y=cy+rand()*15-4;
      shell(x,y,.34+rand()*.45,(rand()-.5)*1.3,x<0&&rand()<.28);
    }
  }
  for (const [x,y,s,a] of [[-193,4,.48,.43],[-183,9,.35,.32],[185,6,.47,-.5],[85,9,.51,.28],[102,9,.73,-.22],[116,7,.54,.11],[128,13,.44,.56],[110,23,.66,.5],[97,22,.58,-.32],[80,21,.58,-.4],[67,13,.4,.6],[50,19,.49,-.5],[58,26,.55,.3]]) {
    shell(x,y,s,a,x===-193||x===85);
  }
  c.restore();
}
