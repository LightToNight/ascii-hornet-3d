
// Плащ с десятью радиальными складками.
function cloak(parent) {
  const count=140,rows=30;
  const g=patch(count,rows), mesh=object(parent,g,silk);
  mesh.frustumCulled=false;
  const hem=patch(count,2), band=object(parent,hem,scarlet);
  band.frustumCulled=false;
  const pos=g.attributes.position, fringe=hem.attributes.position;
  for(let i=0;i<=rows;i++){
    const v=i/rows,f=v*v, k=smooth(0,.35,v);
    const w=12+(61*v*v*(2.03-1.11*v));
    const twist=.17*v-sin(v*2.6)*f*.08;
    for(let j=0;j<=count;j++) {
      const a=TAU*j/count+twist;
      const fl=10*a-1.32*v+.34*sin(3*a+1.55*v);
      const lobe=cos(fl),fold=.8*lobe-.28*cos(2*fl);
      const flap=sin(a*3-.72*v)+.53*cos(5*a+1.9*v);
      const r=w+(2.6*k+8.8*v)*fold+2.7*f*flap;
      const drop=86*v+f*(2.05*flap+3.7*lobe+2.25*cos(2*a)-3.4*cos(a)+2.7*sin(a));
      const x=sin(a)*r;
      const z=cos(a)*r*.845-9*f+4*v*sin(a*2);
      const y=-drop-7;
      pos.setXYZ(i*(count+1)+j,x,y,z);
      if(i===rows){
        for(let u=0;u<=2;u++){
          const ro=u===1?1.2:.26;
          fringe.setXYZ(u*(count+1)+j,x+ro*sin(a),y+1.7-u*1.03,z+ro*cos(a));
        }
      }
    }
  }
  g.relight();hem.relight();
}

// Окружности вдоль кривой Безье с переносом локальной системы координат.
function curved(parent,material,n,m) {
  const geo=patch(m,n,true);
  const piece=object(parent,geo,material);
  piece.frustumCulled=false;
  const tangent=V(),xAxis=V(),yAxis=V(),point=V();
  const attr=geo.attributes.position;
  const A=[],B=[];
  for(let j=0;j<=m;j++){A[j]=cos(j*TAU/m);B[j]=sin(j*TAU/m)}
  return function(a,b,c,d,from,to,bulge=0){
    yAxis.set(0,0,1);
    for(let i=0;i<=n;i++){
      const t=i/n,s=1-t;
      point.copy(a).multiplyScalar(s*s*s).addScaledVector(b,3*t*s*s).addScaledVector(c,3*t*t*s).addScaledVector(d,t*t*t);
      tangent.copy(a).multiplyScalar(-s*s).addScaledVector(b,s*s-2*s*t).addScaledVector(c,2*s*t-t*t).addScaledVector(d,t*t).normalize();
      if(abs(yAxis.dot(tangent))>.998)yAxis.set(1,0,0);
      xAxis.crossVectors(yAxis,tangent).normalize();yAxis.crossVectors(tangent,xAxis).normalize();
      const radius=mix(from,to,t)+bulge*sin(PI*t);
      for(let j=0;j<=m;j++) {
        const r=A[j]*radius,h=B[j]*radius;
        attr.setXYZ(i*(m+1)+j,point.x+r*xAxis.x+h*yAxis.x,point.y+r*xAxis.y+h*yAxis.y,point.z+r*xAxis.z+h*yAxis.z);
      }
    }
    geo.relight();
  };
}
class Hornet {
  constructor(scene){
    const base=this.root=object(scene);
    this.hips=object(base);
    this.hips.position.y=-53;
    this.body=object(this.hips);
    this.body.position.y=53;
    this.cowl=object(this.body);
    this.head=object(base,porcelain(),ivory);
    this.neck=V(0,53,3);
    this.head.position.set(0,0,3);
    this.cowl.rotation.x=.025;
    cloak(this.cowl);
    this.chest=ball(this.body,dark,0,-41,-6,12.5,23,9.5);
    const collar=patch(84,26);
    for(let i=0;i<=26;i++)for(let j=0;j<=84;j++){
      const a=TAU*j/84,t=i/26,b=cos(a);
      const rib=sin(12.5*t+1.6*sin(a))*(1.65-.45*b);
      const r=14.9+10.7*(1-t)**3+rib+1.43*sin(3*a+1.6*t);
      const y=4.5-23*t-3.85*b+1.6*sin(3*a+t);
      collar.attributes.position.setXYZ(i*85+j,r*sin(a),y,r*b*.89);
    }
    collar.relight();
    object(this.cowl,collar,silk);
    this.legs=[curved(base,dark,23,12),curved(base,dark,23,12)];
    this.arm=curved(base,dark,14,10);
    this.offArm=curved(base,dark,14,10);
    this.hand=ball(base,dark,0,0,0,5.4,6.6,5.6);
    this.needle=object(base);
    const shaft=(a,b,length,at)=>{
      const m=object(this.needle,new T.CylinderGeometry(a,b,length,20),argent);
      m.position.y=at;
    };
    shaft(2.78,2.52,93,-10.5);
    shaft(5.4,2.77,9,40.5);
    shaft(.035,5.4,173,131.5);
    const loop=object(this.needle,new T.TorusGeometry(8,2.55,12,44),argent);
    loop.position.y=-64;
    loop.scale.y=1.23;
    this.thread1=curved(base,filament,46,6);
    this.thread2=curved(base,filament,64,6);

    this.up=V(0,1,0);
    this.feet=[V(-10,-151,-6),V(10,-151,6)];
    base.traverse(o=>{
      if(o===this.head||o===this.hips||o===this.needle||o===this.hand)return;
      o.updateMatrix();
      o.matrixAutoUpdate=false;
    });
  }
  pose(state){
    const {yaw,pitch,turn,lean,hem,weight:w,reach:r,dip:d}=state;
    const drop=1.6*w*w+3.1*d;
    this.hips.position.set(4.7*w,-53-drop,1.5*d);
    this.hips.rotation.set(lean,turn,-.165*turn,'YXZ');
    // Маска остаётся на воротнике, а её угол сохраняет точное направление взгляда.
    this.head.position.copy(this.neck).applyQuaternion(this.hips.quaternion).add(this.hips.position);
    this.head.rotation.set(pitch,yaw,.365*yaw,'YXZ');
    fabricTwist.value=hem-turn;

    // Опорные точки остаются на земле. Свободная нога сгибается чуть сильнее.
    const fromHip=(x,y,z)=>V(x,y,z).applyQuaternion(this.hips.quaternion).add(this.hips.position);
    for(let i=0;i<2;i++){
      const b=2*i-1, flex=.5*(1-b*w);
      this.legs[i](fromHip(b*10,0,-5),
        V(b*13+7.5*w+b*d*4,-100-drop*.65,-32-9*d+7*b*w),
        V(b*13+4.3*w+b*flex*d*3,-127-2.8*flex*w*w,b*6+13+4.8*b*w-4*d),
        this.feet[i],6.2,1.14,1.08);
    }

    // Матрица иглы меняется плавно, ушко всегда справа от силуэта.
    const m=this.hand.position.set(48+4.7*w-5.3*r,-53-drop+2.6*r-3.1*d,-63-7*r+2*d);
    this.arm(fromHip(-9,32,-6),fromHip(4,11,-10),V(m.x-7,m.y-15,m.z-24),m,4.2,3.56);
    this.offArm(fromHip(-7,39,-5),fromHip(-11,22,-6),fromHip(-8,7,-19),fromHip(-15,-5,-33),4,2.4);
    const a=.4073+.085*r+.064*d, depth=.105*r;
    const direction=V(-cos(a)*cos(depth),-sin(a),cos(a)*sin(depth));
    this.needle.position.copy(m);
    this.needle.quaternion.setFromUnitVectors(this.up,direction);

    // Две дуги нити за фигурой имеют общую касательную и разную инерцию.
    const knot=m.clone().addScaledVector(direction,-71.5);
    const u=state.loop.x, v=state.sag.x, tail=state.tail.x;
    const lag=r-u, ripple=u-tail;
    const bend=V(194+12*u-18*lag,-95+12*u-9*v-14*ripple,-84-12*u);
    const tangent=V(-48+8*ripple,-53+7*v,8-5*u);
    this.thread1(knot,V(knot.x+55+9*lag,knot.y+44+13*u+10*lag,knot.z-21),
      bend.clone().sub(tangent),bend,1.02,.72);
    this.thread2(bend,bend.clone().addScaledVector(tangent,1.94),
      V(-179+15*tail,-141-16*tail+11*v-21*ripple,-108-7*tail),
      V(-222+15*tail,16+31*tail-24*v+27*ripple,-92+9*tail),.72,.11);
  }
}
