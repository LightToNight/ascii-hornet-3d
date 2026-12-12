
// Неподвижный фон.
function atmosphere(parent){
  const g=new T.BufferGeometry(),pts=[],lum=[];
  for(let i=0;i<660;i++){
    const a=rand()*TAU,r=(i<320?1.13:0.72)*280*sqrt(rand());
    pts.push(r*cos(a),i<320?rand()*386-178:-151+rand()*1.8,r*sin(a)*.71);
    lum.push(.08+.52*rand());
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('weight',new T.Float32BufferAttribute(lum,1));
  const m=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`attribute float weight;varying float strength;
    void main(){
      vec3 p=position;
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      strength=weight*(.6+.34*sin(p.x*7.+1.32));
      gl_PointSize=clamp(1240.*(.24+weight*1.74)/(-v.z),1.,10.);
    }`,fragmentShader:`varying float strength;void main(){
      vec2 f=gl_PointCoord-.5;
      gl_FragColor=vec4(1.,.165,.225,strength*(1.-smoothstep(.05,.24,dot(f,f))));}`});
  parent.add(new T.Points(g,m));
  const floor=object(parent,new T.PlaneGeometry(840,800),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 pos;void main(){float r=length(pos);
      float halo=exp(-r*r*.000074);
      float shade=1.-exp(-dot(pos*vec2(.58,1.),pos*vec2(.58,1.))*.0013);
      gl_FragColor=vec4(vec3(.04,.006,.012),halo*shade*.66);}`}));
  floor.rotation.x=-PI/2;floor.position.y=-151.7;
}

class Stage {
  constructor(canvas){
    this.canvas=canvas;
    this.render=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
    this.render.setClearColor(0,1);
    this.target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,samples:2});
    this.scene=new T.Scene();
    this.camera=new T.PerspectiveCamera(45,1,.65,1700);
    this.camera.position.z=460;

    const root=object(this.scene);
    root.rotation.x=.027;
    this.model=new Hornet(root);
    atmosphere(root);
    this.screen=screen();
    this.trail=new PointerTrail(this.screen.scene);
    this.actor=new Actor();
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
    this.frame=null;
    this.prev=null;
    this.time=0;
    this.tick=this.tick.bind(this);
    this.resize();
    this.hook();
  }
  resize(){
    const w=max(1,innerWidth),h=max(1,innerHeight);
    const dpr=min(devicePixelRatio||1,2,2900/max(w,h));
    const W=round(w*dpr),H=round(h*dpr);
    this.render.setSize(W,H,false);
    this.trail.resize(w,h,W/w);
    this.target.setSize(W,H);
    this.screen.uniforms.res.value.set(W,H);
    this.camera.aspect=w/h;
    this.height=max(372,322/this.camera.aspect);
    // Плотность как при уменьшенном масштабе 25% в прошлой версии.
    const rows=clamp(114*(min(1,w/h*1.48)**.22),87,114);
    const pitch=max(4.5,311*H/(this.height*rows));
    this.screen.uniforms.cell.value.set(pitch/1.57,pitch);
    this.camera.fov=360/PI*Math.atan(this.height/920);
    this.camera.updateProjectionMatrix();
    this.request();
  }

  request() {
    if(this.frame===null&&!document.hidden)this.frame=requestAnimationFrame(this.tick);
  }
  hook(){
    const c=this.canvas;
    const follow=e=>{
      if(!e.isPrimary)return;
      if(e.pointerType==='mouse'||e.pointerType==='pen'){
        const samples=e.getCoalescedEvents?.()||[];
        for(const sample of samples)this.trail.add(sample.clientX,sample.clientY,sample.timeStamp);
        this.trail.add(e.clientX,e.clientY,e.timeStamp);
      }
      this.actor.aim((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.37)*1.78);
      this.request();
    };
    const center=()=>{this.trail.clear();this.actor.aim(0,0);this.request()};
    c.addEventListener('pointermove',follow);
    c.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')follow(e)});
    c.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')center()});
    c.addEventListener('pointercancel',center);
    c.addEventListener('contextmenu',e=>e.preventDefault());
    window.addEventListener('blur',center);
    window.addEventListener('resize',()=>this.resize());
    c.addEventListener('webglcontextrestored',()=>this.resize());
    document.addEventListener('visibilitychange',()=>{
      if(this.frame!==null)cancelAnimationFrame(this.frame);
      this.trail.clear();
      this.frame=null;this.prev=null;
      if(!document.hidden)this.request();
    });
  }
  tick(now){
    this.frame=null;
    if(document.hidden)return;
    const dt=this.prev===null?1/60:clamp((now-this.prev)/1000,0,.05);
    this.time=now*.001;
    this.prev=now;
    const moving=this.actor.update(dt,this.reduced.matches,this.model);
    const fading=this.trail.update(now,this.reduced.matches);
    const r=this.render;
    r.setRenderTarget(this.target);
    r.render(this.scene,this.camera);
    r.setRenderTarget(null);
    this.screen.uniforms.image.value=this.target.texture;
    r.render(this.screen.scene,this.screen.camera);
    if(moving||fading)this.request();
    else this.prev=null;
  }
}
new Stage(document.querySelector('canvas'));
