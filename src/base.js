// Геометрия и анимация живут в координатах сцены. Ось Z направлена к зрителю.
const {sin,cos,abs,min,max,sqrt,exp,PI,floor,round}=Math, TAU=2*PI;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const ease=v=>v*v*(3-2*v);
const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a)));
const damp=(a,b,dt,k)=>mix(a,b,1-exp(-dt*k));
let seed=2199375;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function object(parent,geometry,material) {
  const mesh=geometry?new T.Mesh(geometry,material):new T.Group();
  parent.add(mesh);return mesh;
}
function ball(parent,m,x,y,z,w,h,d) {
  const a=object(parent,new T.SphereGeometry(1,32,20),m);
  a.position.set(x,y,z); a.scale.set(w,h,d); return a;
}
// Ворот поворачивается вместе с корпусом, а край плаща догоняет его чуть позже.
const fabricTwist={value:0};
// Все поверхности используют одну систему света в пространстве камеры.
// Мягкий источник сверху слева, алый контровой свет справа и отражение снизу.
function finish(kind,side=T.FrontSide) {
  return new T.ShaderMaterial({
    side,uniforms:{kind:{value:kind},twist:fabricTwist},
    defines:kind===1||kind===4?{CLOTH:1}:{},
    vertexShader:`
    varying vec3 P,N,L; varying vec2 U;
    uniform float twist;
    void main(){
      vec3 p=position, n=normal;
      #ifdef CLOTH
        float u=clamp((-position.y-18.)/70.,0.,1.);
        float a=twist*u*u*(3.-2.*u);
        float slope=-twist*6.*u*(1.-u)/70.;
        mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
        n.y-=slope*(position.z*normal.x-position.x*normal.z);
        n.xz=turn*normal.xz;
        p.xz=turn*position.xz;
      #endif
      vec4 v=modelViewMatrix*vec4(p,1.);
      N=normalMatrix*n;P=v.xyz;L=position;U=uv;
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`
    varying vec3 P,N,L; varying vec2 U;
    uniform float kind;
    float sat(float x){return clamp(x,0.,1.);}
    void main(){
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
      vec3 v=normalize(-P);
      vec3 key=normalize(vec3(-.6,.78,.62)), hot=normalize(vec3(.83,.34,-.5));
      float fres=pow(1.-sat(dot(n,v)),2.55);
      float diff=sat(dot(n,key)*.65+.35);
      float rim=pow(sat(dot(n,hot)),2.8);
      float shine=sat(dot(n,normalize(v+key)));
      float refl=pow(shine,32.);
      float lower=sat(-n.y*.88+n.x*.26);
      vec3 edge=vec3(1.,.092,.13);
      vec3 color=vec3(0.);
      if(kind<.5){
        vec2 st=vec2(abs(L.x)-17.9,L.y-26.2);
        vec2 q=vec2(.884*st.x-.4675*st.y,.4675*st.x+.884*st.y)/vec2(9.14,16.32);
        float eye=dot(q,q);
        float occlusion=1.-.33*exp(-abs(L.x)*.085-abs(L.y-66.)*.096);
        color=vec3(.31,.303,.329)+vec3(.595,.579,.576)*diff;
        color+=.072*refl+vec3(.052,.049,.043)*pow(shine,6.);
        color*=occlusion;
        color+=vec3(.24,.14,.12)*lower*lower*.48;
        color=mix(color,vec3(1.,.93,.89),fres*.57);
        color+=edge*rim*.74;
        color=1.11*color/(.96+.157*color);
        color+=.135*exp(-abs(L.y-22.)*.06);
        color+=.26*smoothstep(.35,.8,fres)*exp(-abs(L.y-27.)*.045);
        if(L.z>0. && eye<1.38){
          float cut=smoothstep(.99,1.18,eye);
          vec3 cavity=vec3(.009,.005,.014)+edge*sat((eye-.56)*.091)*sat(1.-L.z/32.);
          color=mix(cavity,color,cut);
        }
      } else if(kind<1.5){
        float fabric=.976+.019*sin(L.y*3.25+sin(L.x*.8));
        float hem=smoothstep(.932,.97,U.y);
        float ruby=pow(diff,1.29)*.70+.08+fres*.23+.08*refl;
        float folds=.9+.1*cos(U.x*62.832+U.y*.97);
        color=mix(vec3(.16,.003,.022),vec3(.982,.031,.083),ruby)*fabric*folds;
        color+=vec3(1.,.33,.25)*(.14*pow(shine,10.)+.27*rim+.14*fres+.11*hem);
        color+=vec3(.07,.013,.008)*smoothstep(.72,.93,U.y);
        color*=mix(.64,1.,smoothstep(.04,.38,U.y));
        float crease=cos(U.x*62.832+U.y*.97);
        color*=1.-.49*smoothstep(.72,1.,-crease)*smoothstep(.02,.47,U.y);
        if(!gl_FrontFacing)color*=.38;
      } else if(kind<2.5){
        color=vec3(.133,.11,.14)+vec3(.267,.265,.26)*diff+.116*refl;
        color+=edge*pow(sat(-n.x),3.)*.52;
        color+=vec3(.61,.60,.69)*fres*.68+edge*rim*.91;
      } else if(kind<3.5){
        float glint=pow(abs(dot(n,normalize(vec3(.26,.9,.27)))),8.);
        float silver=.65+.23*sin(n.y*13.+n.x*6.)+.11*cos(n.x*14.-n.y*6.);
        color=vec3(.43,.39,.395)*silver+.41*diff+.44*glint+.34*fres+.19*silver;
        color+=edge*lower*.32+.08;
        color+=.28*pow(max(0.,cos(L.y*.063)),18.);
      } else if(kind<4.5){
        color=vec3(.21,.006,.02)+vec3(.69,.032,.069)*diff+rim*edge+.24*fres+vec3(.16,.05,.06)*refl;
        if(!gl_FrontFacing)color*=.27;
      } else {
        color=vec3(.18,.12,.17)+vec3(.49,.39,.39)*diff+.4*fres;
      }
      gl_FragColor=vec4(clamp(color,0.,1.),1.);
    }`
  });
}
const ivory=finish(0), silk=finish(1,T.DoubleSide), dark=finish(2), argent=finish(3), scarlet=finish(4), filament=finish(5);

// Поле объёма маски с двумя заострёнными отростками и углублёнными глазницами.
function porcelain(){
  const res=106, mc=new T.MarchingCubes(res,ivory,false,false,125000);
  mc.isolation=0;
  let k=0;
  for(let iz=0;iz<res;iz++){
    const z=(iz*2/res-1)*60-13;
    for(let iy=0;iy<res;iy++){
      const y=(iy*2/res-1)*86+79;
      const t=(y-66)/91;
      const w2=46*46*(1-(t<0?((y-66)/66)**2:0.226*t*t));
      const split=t<0?1222*t-2850*t*t:1628*t*(.751+.249*t*t);
      const dz=z+0.00189*(y-12)**2+0.09*y-1.42;
      const den=62+(sqrt(t*t+.008)+t)*648;
      for(let ix=0;ix<res;ix++){
        const x=(ix*2/res-1)*53;
        const x2=x*x,f=x2-split;
        let outside=min(w2-x2,f);
        if(outside>=0)outside=(w2-x2)*.673*f/(f+den);
        const shell=(outside-dz*dz)/53;
        let field=shell;
        if(y<48&&y>2&&z>-5){
          const a=abs(x)-17.9,b=y-26.2;
          const eye=((a*.884-b*.4675)/9.14)**2+((a*.4675+b*.884)/16.32)**2;
          const socket=max((eye-1)*6.8,1.4-z);
          const bevel=max(0,1.34-abs(shell-socket));
          field=min(shell,socket)-bevel*bevel/5.36;
        }
        mc.field[k++]=field;
      }
    }
  }
  mc.update();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(mc.positionArray.slice(0,mc.count*3),3));
  g.setAttribute('normal',new T.Float32BufferAttribute(mc.normalArray.slice(0,mc.count*3),3));
  g.scale(53,86,60);g.translate(0,79,-13);
  g.computeBoundingSphere();mc.geometry.dispose();
  return g;
}

// Сетка с замыканием шва. Нормали усредняются на стыках.
function patch(m,n,flip=false) {
  const shape=new T.BufferGeometry(), len=(m+1)*(n+1);
  shape.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(3*len),3));
  const uv=[],idx=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++) {
    uv.push(j/m,i/n);
    if(i===n||j===m)continue;
    let a=i*(m+1)+j,b=a+1,c=a+m+1,d=c+1;
    if(flip)idx.push(a,b,c,c,b,d);else idx.push(a,c,b,b,c,d);
  }
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  shape.setIndex(idx);
  shape.relight=()=>{
    shape.attributes.position.needsUpdate=true;
    shape.computeVertexNormals();
    let normals=shape.attributes.normal.array;
    for(let i=0;i<=n;i++){
      const a=i*(m+1)*3,b=a+m*3;
      for(let j=0;j<3;j++)normals[a+j]=normals[b+j]=(normals[a+j]+normals[b+j])*.5;
    }
  };
  return shape;
}

