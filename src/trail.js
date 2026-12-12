// Тонкий белый след поверх ASCII. Возраст и пройденный путь ограничивают
// длину независимо от частоты событий мыши и частоты кадров.
class PointerTrail {
  constructor(scene){
    this.path=[];
    const geo=this.geometry=new T.BufferGeometry();
    this.points=new T.Float32BufferAttribute(new Float32Array(3*256),3);
    geo.setAttribute('position',this.points);
    geo.setDrawRange(0,0);
    this.viewport=new T.Vector2();
    this.dpr={value:1};
    const mat=new T.ShaderMaterial({
      uniforms:{viewport:{value:this.viewport},dpr:this.dpr},
      transparent:true,depthTest:false,depthWrite:false,
      vertexShader:`
        uniform vec2 viewport;
        uniform float dpr;
        varying float light,diameter;
        void main(){
          gl_Position=vec4((position.xy/viewport*2.-1.)*vec2(1.,-1.),0.,1.);
          light=position.z;
          diameter=8.+6.*light;
          gl_PointSize=diameter*dpr;
        }`,
      fragmentShader:`
        varying float light,diameter;
        void main(){
          vec2 offset=(gl_PointCoord-.5)*diameter;
          float r=dot(offset,offset);
          float core=.50*exp(-r/(.49+.76*light));
          float glow=.023*exp(-r*.125);
          gl_FragColor=vec4(1.,1.,1.,light*(core+glow));
        }`
    });
    const line=this.line=new T.Points(geo,mat);
    line.frustumCulled=false;
    line.renderOrder=10;
    scene.add(line);
  }
  resize(w,h,dpr){
    this.viewport.set(w,h);
    this.dpr.value=dpr;
    this.clear();
  }
  clear(){
    this.path.length=0;
    this.line.visible=false;
  }
  add(x,y,t){
    const p=this.path,last=p[p.length-1];
    if(last){
      if(t<last.t||t-last.t>175)this.clear();
      else if(Math.hypot(x-last.x,y-last.y)<.45)return;
    }
    p.push({x,y,t});
    if(p.length>192)p.shift();
  }
  update(now,quiet){
    const p=this.path, life=quiet?165:305;
    const limit=quiet?75:clamp(this.viewport.y*.185,105,205);
    while(p.length&&now-p[0].t>=life)p.shift();
    let traveled=0,at=0,count=0;
    for(let i=p.length-1;i>0&&at<limit;i--){
      const a=p[i],b=p[i-1],len=Math.hypot(b.x-a.x,b.y-a.y);
      for(;at<traveled+len&&at<limit;at+=.85){
        const f=(at-traveled)/len;
        const age=clamp((now-mix(a.t,b.t,f))/life);
        const fade=(1-age)**1.6*(1-smooth(0,limit,at));
        this.points.setXYZ(count++,mix(a.x,b.x,f),mix(a.y,b.y,f),fade);
      }
      traveled+=len;
    }
    this.line.visible=count>0;
    if(!count)return false;
    this.geometry.setDrawRange(0,count);
    this.points.needsUpdate=true;
    return true;
  }
}
