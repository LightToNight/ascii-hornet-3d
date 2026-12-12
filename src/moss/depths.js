// Background in 900-unit coordinates, with the origin at top centre.
class Grove {
  constructor(){
    const table=document.createElement('canvas');
    table.width=table.height=256;
    const c=table.getContext('2d'), data=c.createImageData(256,256);
    for(let i=0;i<data.data.length;i+=4){
      data.data[i]=rand()*256;data.data[i+1]=rand()*256;
      data.data[i+2]=rand()*256;data.data[i+3]=255;
    }
    c.putImageData(data,0,0);
    const noise=new T.CanvasTexture(table);
    noise.wrapS=noise.wrapT=T.RepeatWrapping;
    noise.generateMipmaps=false;noise.minFilter=T.LinearFilter;
    this.scene=new T.Scene();
    this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.target=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
    this.uniforms={
      grainTex:{value:noise},t:{value:0},wide:{value:1600},unit:{value:1},
      view:{value:new T.Vector2()},shift:{value:new T.Vector2()},
      far:{value:null},middle:{value:null},arch:{value:null},bank:{value:null},near:{value:null}
    };
    this.time=0;
    const material=new T.ShaderMaterial({
      depthTest:false,depthWrite:false,uniforms:this.uniforms,defines:FALLS?{FALLS:1}:{},
      vertexShader:`varying vec2 q;
        void main(){q=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
      varying vec2 q;
      uniform sampler2D grainTex,far,middle,arch,bank,near;
      uniform float t,wide;
      uniform vec2 view,shift;
      float sq(float x){return x*x;}
      float sat(float x){return clamp(x,0.,1.);}
      vec2 n(vec2 p){
        vec2 i=floor(p),f=fract(p);
        return texture2D(grainTex,(i+.5+f*f*(3.-2.*f))/256.).rg;
      }
      vec2 drift(vec2 p){
        mat2 r=mat2(1.59,1.21,-1.21,1.59);
        vec2 a=n(p);
        vec2 b=n(r*p+13.+a*.34);
        vec2 c=n(r*r*p+19.+b*.68);
        vec2 d=n(r*r*r*p+87.);
        return .51*a+.27*b+.145*c+.075*d;
      }
      vec2 coords(vec2 p){return (p+vec2(.5*wide+40.,0.))/vec2(wide+80.,900.);}
      vec3 over(vec3 bg,vec4 lay){return mix(bg,lay.rgb,lay.a);}
      float halo(vec2 p,vec2 origin,vec2 size){vec2 v=(p-origin)/size;return exp(-dot(v,v));}
      #ifdef FALLS
      // Multiple speeds of free fall, fan-shaped turbulence at the foot and reflected light.
      vec3 waterfall(vec3 bg,vec2 p,vec2 vapour){
        float depth=p.y-view.x-37.;
        float x=p.x/wide+.265;
        float dx=abs(x);
        float sink=max(0.,depth);
        float ripple=sin(p.x*.04-t*1.17)*1.3+sin(p.x*.072+t*1.95)*.69;
        vec2 pool=drift(vec2(p.x*.013+t*.41,sink*.16-.54*t));
        float spread=.095+.016*smoothstep(-135.,0.,depth);
        float j=x/spread;
        float body=1.-smoothstep(.68,1.18,abs(j)+.14*(vapour.g-.5));
        float flow=sqrt(max(.0,p.y+35.))*1.12-t*9.7;
        vec2 u=vec2(j*21.+(vapour.y-.5)*.81,flow*.145);
        vec2 ribbons=n(u);
        vec2 strands=n(u*vec2(3.2,2.4)-vec2(0.,t*.38));
        vec2 streak=n(u*vec2(9.,6.)+vec2(.3,1.6*t));
        float band=n(vec2(j*6.+1.8,p.y*.00061)).y;
        float jet=ribbons.x*.45+strands.x*.24+streak.y*.13+band*.45;
        float white=smoothstep(.71,1.,jet)*(.78+.36*streak.g);
        float fade=smoothstep(-135.,697.,p.y);
        float mist=exp(-sq(depth/79.)-sq(j/1.19))*(.36+1.23*vapour.y);
        float aura=exp(-sq(j*.74))*(.28+fade);
        vec3 light=vec3(.39,.94,.71);
        bg*=1.-.53*body;
        bg+=aura*vec3(.041,.114,.081);
        vec3 sheet=light*(.16+.51*jet)+white*vec3(.27,.34,.29);
        bg=mix(bg,sheet,body*fade*(.51+.65*jet));
        bg+=vec3(.55,.68,.59)*mist*.51+body*fade*fade*vec3(.095,.038,.071);
        float froth=n(vec2(p.x*.061-t*.097,t*1.86)).y;
        float crest=depth-ripple-2.7*(pool.r-.5)+body*(froth*7.-3.5);
        bg+=vec3(.31,.44,.41)*body*froth*exp(-abs(crest)*.09);
        if(crest>-.01){
          float z=exp(-sink*.014);
          float wake=exp(-sq((j+(.5-pool.x)*.82)*.89));
          vec3 water=vec3(.011,.072,.089)+vec3(.12,.24,.21)*pool.y*z;
          water+=light*(.25+1.58*sq(pool.r))*wake*z;
          water+=vec3(.34,.59,.56)*smoothstep(.68,.85,pool.g)*z;
          bg=mix(bg,water,smoothstep(.0,3.,crest));
        }
        bg+=exp(-abs(crest)*.28)*vec3(.66,.93,.84)*(.12+mist);
        return bg;
      }
      #endif
      void main(){
        vec2 p=vec2((q.x-.5)*wide,900.*q.y);
        float sc=clamp(wide/1410.,.48,1.15);
        float y=p.y;
        vec2 uv=p/vec2(wide,900.);
        vec2 vapour=drift(p*.0047+vec2(-.076*t,.044*t));
        vec2 fog=drift(p*.002+vec2(.036*t,.018*t)+vapour*.34);
        vec2 wind=vec2(sin(t*.76+y*.007+p.x*.004),cos(t*.87+p.x*.006));
        // Light breaks through swaying vertical stems and lichen far behind the ledge.
        float flex=.021*sin(uv.y*7.+t*.73+uv.x*10.)+.009*cos(uv.y*15.-.57*t);
        float lane=uv.x+flex+.038*(fog.x-.5)+.46*shift.x/wide;
        float deep=n(vec2(lane*13.+3.,uv.y*1.52-t*.17)).x;
        float line=n(vec2((lane+flex*.55)*30.,uv.y*1.3+.23*t)).y;
        float hollow=n(vec2(21.*lane+.32*sin(t*.54+uv.y*3.),.76*uv.y+.31*t)).x;
        float shaft=deep*.5+line*.27+hollow*.23;
        float trunks=smoothstep(.15,.83,shaft);
        #ifdef FALLS
          float source=halo(uv,vec2(.159,.692),vec2(.307,.439));
          float ray=halo(uv,vec2(.223,.58),vec2(.154,.44));
          float edge=halo(uv,vec2(-.104,.62),vec2(.234,.416));
          float power=.47+.23*trunks+.86*sq(shaft);
          vec3 jade=vec3(.117,.46,.272),mint=vec3(.353,.778,.494);
        #else
          float source=halo(uv,vec2(-.034,.594),vec2(.246,.534));
          float ray=halo(uv,vec2(-.158,.659),vec2(.164,.6));
          float edge=halo(uv,vec2(.14,.46),vec2(.148,.45));
          float power=.37+.67*trunks+.97*sq(shaft);
          vec3 jade=vec3(.106,.478,.264),mint=vec3(.373,.887,.608);
        #endif
        vec3 bg=vec3(.014,.046,.048)+vec3(.032,.114,.092)*fog.r;
        bg+=jade*source*power*(.52+.71*fog.y);
        bg+=mint*ray*(.14+.93*sq(hollow))*smoothstep(.15,.96,deep);
        bg+=mint*edge*(.123+.24*trunks);
        bg+=vec3(.37,.63,.41)*source*smoothstep(.57,.98,deep*.45+fog.x*.55);
        #ifndef FALLS
          // Soft silhouettes that bend in the light column, behind the sharper reeds.
          float stem=lane+.218+.016*sin(uv.y*12.+.59*t);
          float stemTwo=uv.x+.119+.041*sin(uv.y*8.-.64*t)+.014*cos(uv.y*17.+t);
          float stemThree=lane-.159+.013*cos(uv.y*13.+t*.69);
          float curtains=.76*exp(-sq(stem/.033))+.63*exp(-sq(stemTwo/.017))+.78*exp(-sq(stemThree/.03));
          bg*=1.-curtains*(.61+.28*fog.g);
          bg+=vec3(.34,.52,.396)*halo(uv,vec2(-.165+.044*sin(t*.71),.61+.115*cos(t*.76)),vec2(.071,.13));
        #endif
        vec2 farP=p-.28*shift+vec2(125.*flex+8.*wind.x+4.*sin(1.11*t+y*.01),1.6*wind.y);
        vec4 f=texture2D(far,coords(farP));
        f.a*=.66-.18*source*sq(fog.x);
        bg=over(bg,f);
        bg+=vec3(.081,.203,.127)*vapour.x*source;
        vec2 midP=p-.68*shift+vec2(4.5*sin(t*.71+p.x*.005+y*.005)+wind.x*1.51,1.6*wind.y);
        vec4 m=texture2D(middle,coords(midP));
        m.a*=.86-.43*source;
        m.rgb*=.57+.52*source;
        bg=over(bg,m);
        float haze=halo(uv,vec2(.07,.723),vec2(.32,.23));
        bg+=mint*haze*(.096+.28*fog.g);
        #ifdef FALLS
          bg=waterfall(bg,p-.53*shift,vapour);
        #endif
        vec2 front=p-1.09*shift+wind*vec2(6.7,1.65)*smoothstep(.0,.32,uv.y);
        vec4 canopy=texture2D(arch,coords(front));
        canopy.rgb*=.61+.66*trunks+.24*fog.r;
        bg=over(bg,canopy);
        #ifdef FALLS
          float bulb=halo(front,vec2(.2805*wide,229.*sc),vec2(76.*sc));
          bulb+=.74*halo(front,vec2(-.3695*wide,349.*sc),vec2(62.*sc));
          bulb+=.65*halo(front,vec2(.357*wide,301.*sc),vec2(64.*sc));
          bg+=vec3(.76,.81,.38)*bulb*(.52+.093*sin(t*2.7)+.16*cos(t*1.73));
        #endif
        vec2 b=p;
        b.x+=smoothstep(-3.,49.,view.x-p.y)*
             (.81*sin(.032*p.x+y*.08+t*1.17)+1.4*wind.x);
        vec4 stone=texture2D(bank,coords(b));
        stone.rgb*=.89+.31*trunks+.19*(vapour.r-.5);
        bg=over(bg,stone);
        // Keep the feet and the ends of the silk legible against the moss.
        float contact=halo(p,vec2(
          #ifdef FALLS
          0.,
          #else
          .0425*wide,
          #endif
          view.x-1.),vec2(92.,15.)*view.y);
        bg*=1.-contact*.65;
        vec4 fringe=texture2D(near,coords(p-shift*1.68+vec2(wind.x*6.,wind.y*2.6)));
        fringe.rgb*=.31;
        bg=over(bg,fringe);
        bg+=vec3(.025,.079,.063)*vapour.y*smoothstep(.65,1.,uv.y);
        float dx=abs(uv.x);
        float vignette=1.-.77*smoothstep(.32,.65,length(vec2(dx,abs(uv.y-.54)*.64)));
        vignette*=.62+.38*smoothstep(-.05,.48,uv.y);
        vignette*=1.-.51*smoothstep(.903,1.,uv.y);
        vec3 color=bg*vignette;
        gl_FragColor=vec4(clamp(color,0.,1.),1.);
      }`
    });
    this.quad=object(this.scene,new T.PlaneGeometry(2,2),material);
    this.quad.frustumCulled=false;
    this.dust=swarm(this.scene,this.uniforms);
  }
  resize(w,h,foot,scale){
    const u=this.uniforms;
    const wide=clamp(w*900/h,200,5400);
    const k=min(1,2220/w,1200/h);
    this.target.setSize(max(1,round(w*k)),max(1,round(h*k)));
    u.unit.value=h*k/900;
    this.dust.geometry.setDrawRange(0,(FALLS?270:97)+round(clamp(wide*.148,93,460)));
    if(this.art&&abs(u.wide.value-wide)<1)return;
    if(this.art)this.art.dispose();
    const art=this.art=new GrottoArt(wide,foot,scale);
    u.wide.value=wide;u.view.value.set(foot,scale);
    for(const key of Object.keys(art))u[key].value=art[key];
  }
  draw(renderer,dt,actor,quiet){
    this.time+=dt*(quiet?.16:1);
    this.uniforms.t.value=this.time;
    this.uniforms.shift.value.set(-actor.turn*41.,-actor.lean*58.);
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene,this.camera);
    return this.target.texture;
  }
}
