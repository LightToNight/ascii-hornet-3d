class Stage {
  constructor(canvas){
    this.canvas=canvas;
    this.render=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
    this.render.setClearColor(0,0);
    this.target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,samples:2});
    this.scene=new T.Scene();
    this.camera=new T.PerspectiveCamera(45,1,.65,1700);
    this.camera.position.z=460;

    const root=object(this.scene);
    root.rotation.x=.027;
    this.model=new Hornet(root);
    this.grove=new Grove();
    this.screen=screen();
    this.trail=new PointerTrail(this.screen.scene);
    this.actor=new Actor();
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
    this.frame=null;
    this.prev=null;
    this.deadline=0;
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
    this.camera.setViewOffset(w,h,FALLS?0:-w*.0425,0,w,h);
    this.height=max(416,(FALLS?389:421)/this.camera.aspect);
    const scale=416/this.height;
    const foot=mix(585,776,scale);
    this.camera.position.y=this.height*(foot/900-.5)-150;
    this.grove.resize(W,H,foot,scale);
    this.redraw=true;
    // Плотность как при уменьшенном масштабе 25% в прошлой версии.
    const rows=clamp(114*(min(1,w/h*1.48)**.22),87,114);
    const pitch=max(4.5,311*H/(this.height*rows));
    this.screen.uniforms.cell.value.set(pitch/1.57,pitch);
    this.camera.fov=360/PI*Math.atan(this.height/920);
    this.camera.updateProjectionMatrix();
    this.deadline=0;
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
      this.actor.aim((e.clientX/innerWidth-(FALLS?.50:.5425))*2,(e.clientY/innerHeight-.37)*1.78);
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
      this.frame=null;this.prev=null;this.deadline=0;
      if(!document.hidden)this.request();
    });
  }
  tick(now){
    this.frame=null;
    if(document.hidden)return;
    const update=this.redraw||this.animating||this.actor.targetYaw!==this.actor.yaw||this.actor.targetPitch!==this.actor.pitch;
    // Render the environment at 30 Hz when at rest and respond to input at 60 Hz.
    const active=update||this.trail.line.visible;
    const fps=active?60:(this.reduced.matches?15:30);
    if(active!==this.active||this.redraw)this.deadline=now;
    this.active=active;
    if(now+.6<this.deadline){this.request();return}
    const step=1000/fps;
    this.deadline=now-this.deadline>step?now+step:this.deadline+step;
    const dt=this.prev===null?1/60:clamp((now-this.prev)/1000,0,.10);
    this.prev=now;
    if(update)this.animating=this.actor.update(dt,this.reduced.matches,this.model);
    this.trail.update(now,this.reduced.matches);
    const r=this.render;
    if(update){
      r.setRenderTarget(this.target);
      r.render(this.scene,this.camera);
      this.redraw=false;
    }
    this.screen.uniforms.backdrop.value=this.grove.draw(r,dt,this.actor,this.reduced.matches);
    r.setRenderTarget(null);
    this.screen.uniforms.image.value=this.target.texture;
    r.render(this.screen.scene,this.screen.camera);
    this.request();
  }
}
new Stage(document.querySelector('canvas'));
