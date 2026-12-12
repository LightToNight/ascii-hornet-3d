// Separate render pass in seascape coordinates. Static artwork stays on the GPU.
class Tide {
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
      grainTex:{value:noise},t:{value:0},wide:{value:1600},
      view:{value:new T.Vector2()},anchor:{value:V()},shift:{value:new T.Vector2()},
      coast:{value:null},farBank:{value:null},lantern:{value:null},nearBank:{value:null},pier:{value:null}
    };
    this.time=0;
    const material=new T.ShaderMaterial({
      depthTest:false,depthWrite:false,uniforms:this.uniforms,
      vertexShader:`varying vec2 q;
        void main(){q=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
      varying vec2 q;
      uniform sampler2D grainTex,coast,farBank,lantern,nearBank,pier;
      uniform float t,wide;
      uniform vec3 anchor;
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
      float swell(float x){
        return 6.*sin(x*.012+t*.8)+3.6*sin(x*.023-t*1.17+.78)+2.2*sin(x*.044+t*1.56)
              +1.25*sin(x*.064-t*1.73+.2);
      }
      vec2 coords(vec2 p){return (p+vec2(.5*wide+40.,0.))/vec2(wide+80.,900.);}
      vec3 over(vec3 bg,vec4 lay){return mix(bg,lay.rgb,lay.a);}
      vec3 ocean(vec2 p,float depth,vec2 lamp,float flick){
        float z=sat(depth/223.);
        float h=depth/(1.+.009*depth);
        float x=p.x;
        vec2 st=vec2(x*(.023-z*.012),h*.88);
        vec2 a=n(st*vec2(.27,.26)+vec2(-.33*t,.54*t));
        vec2 b=n(st*.69+vec2(t*.48,t*1.1)+a*1.28);
        vec2 c=n(st*vec2(1.24,2.4)-vec2(.94*t,1.48*t)+b);
        float small=.64*b.x+.36*c.y;
        float rip=small+a.y*.38;
        float ripple=smoothstep(.72,1.11,rip);
        float crest=sin(h*.59+a.x*5.+t*1.48+1.6*b.x+.002*x);
        vec3 base=mix(vec3(.045,.242,.306),vec3(.008,.045,.112),sqrt(z));
        vec3 foam=vec3(.552,.84,.868);
        base+=vec3(.028,.155,.202)*(a.x-.45+small*.53+.33*crest);
        base+=foam*(.11*ripple+.064*smoothstep(.89,1.,crest))*(1.-.78*z);
        // Dark, broken reflections of the cliff and post.
        vec2 reflectUV=coords(vec2(x+34.*(small-.5)+12.*(a.y-.5),
                            687.-depth*1.37+18.*(rip-.75))-shift);
        vec4 mirror=texture2D(coast,reflectUV);
        base=mix(base,mirror.rgb*.65,mirror.a*(.78-.32*rip)*(1.-.79*z));
        float dx=(x-lamp.x)+55.*(b.x-.5)+32.*(a.y-.5);
        float gold=exp(-abs(dx)/(33.+z*102.));
        base+=vec3(1.,.58,.29)*flick*gold*(.11+1.35*smoothstep(.48,.98,rip))*(1.-z*.87);
        base+=vec3(.32,.68,.72)*exp(-sq(x/331.))*(.14+.68*ripple)*(1.-z*.7);
        // Narrow foamy edges follow three travelling wave fronts.
        for(int i=0;i<3;i++){
          float k=float(i);
          float surface=depth-17.-k*k*34.+swell(x*(.92+k*.23)+k*230.-t*49.)*(.6+k*.32)
                        +8.*sin(k*4.6-x*.005+t*.93)+4.*(small-.5);
          float line=exp(-abs(surface)/(2.1+k*.96));
          float edge=exp(-abs(surface)/(9.+k));
          float coverage=smoothstep(.24,.69,small*.49+.5*a.y);
          vec3 shine=mix(foam,vec3(1.,.79,.58),gold);
          base+=shine*(line*.85+edge*.23)*coverage*(1.-k*.194);
          base*=1.-.36*exp(-abs(surface-10.)/6.);
        }
        float rim=exp(-max(depth,0.)*.095);
        base+=mix(vec3(.61,.89,.86),vec3(1.,.77,.57),gold)*rim*(.33+.47*small);
        return max(vec3(.002,.011,.04),base*(1.-.48*z*z));
      }
      void main(){
        vec2 p=vec2((q.x-.5)*wide,q.y*900.);
        float x=p.x,y=p.y, side=abs(q.x-.5)*2.;
        vec2 pivot=anchor.xy+shift;
        float scale=anchor.z;
        float angle=.062*sin(t*1.27)+.026*sin(t*1.91+.6);
        float ca=cos(angle),sa=sin(angle);
        vec2 lamp=pivot+vec2(-sa,ca)*143.*scale;
        float flick=1.+.06*sin(t*2.7)+.031*sin(t*3.71)+.022*sin(t*6.7);
        float dist=length(p-lamp)/(.34+.66*scale);
        float aura=exp(-dist/122.);
        vec3 amber=vec3(1.,.566,.313)*flick;
        float shore=689.+swell(x)*.76;
        vec3 col;
        if(y<shore){
          // Broad, slowly drifting ribbons of cold mist, backlit from the channel.
          vec2 field=(p-shift*.27)*vec2(.0026,.0048);
          vec2 wind=vec2(t*.052,t*.014);
          vec2 a=drift(field+wind+vec2(2.4,8.7));
          vec2 b=drift(field*1.84-wind*1.14+vec2(8.,4.)+a*1.4);
          float cloud=a.x*.56+b.y*.44;
          float lagoon=exp(-sq((x+44.+94.*(a.y-.5))/(wide*.33+50.))-sq((y-587.+(cloud-.5)*230.)/378.));
          float sky=smoothstep(-70.,650.,y+258.*(a.x-.45));
          float blue=exp(-sq((x/640.-.39))-sq((y-294.)/437.));
          col=mix(vec3(.002,.006,.029),vec3(.025,.123,.216),sky);
          col+=vec3(.005,.068,.107)*blue*(.47+cloud);
          col+=vec3(.092,.285,.170)*lagoon*(.75+.68*(cloud-.28));
          col+=vec3(.099,.086,.057)*sq(lagoon)*(.45+.9*b.y);
          col+=vec3(.036,.122,.155)*(cloud-.50)*1.36;
          float seaAir=exp(-sq((y-562.+(b.x-.5)*143.)/174.));
          // The furthest banks have softened edges and much lower contrast.
          vec2 fc=coords(p-shift*.35+2.*(a-.5));
          vec2 u=vec2(3.9/(wide+80.),0.),v=vec2(0.,3.9/900.);
          vec4 wall=(texture2D(farBank,fc)*2.+texture2D(farBank,fc+u)+texture2D(farBank,fc-u)
             +texture2D(farBank,fc+v)+texture2D(farBank,fc-v))/6.;
          col=mix(col,wall.rgb*.69+col*.15,wall.a*sat(.78-.23*seaAir-.14*lagoon));
          col+=vec3(.042,.138,.100)*seaAir*(b.y+.10);
          // A moving bank of sea haze silhouettes the shell beds.
          vec2 bankNoise=drift(p*vec2(.0029,.008)+2.12*wind+vec2(16.1,10.2)+.55*b);
          float billow=exp(-sq((y-489.+87.*sin(.0047*x+.19*t)+216.*(bankNoise.x-.55))/155.));
          float veil=smoothstep(.22,.85,.67*bankNoise.y+.33*cloud);
          col+=vec3(.062,.168,.153)*billow*veil;
          col*=.88+.20*smoothstep(.10,.82,cloud);
          col+=vec3(.013,.029,.052)*exp(-sq((y-276.)/125.))*b.y;
          col+=amber*aura*.72;
          vec4 bank=texture2D(coast,coords(p-shift));
          float frontMist=smoothstep(405.,706.,y+62.*(a.y-.5));
          float fog=frontMist*(.36+.65*b.y);
          col=over(col,vec4(bank.rgb*(.76+.36*a.x),bank.a));
          col+=vec3(.064,.217,.211)*fog*(1.15-.62*side);
          col+=vec3(.055,.108,.122)*exp(-sq((y-545.+(bankNoise.x-.48)*98.)/81.))*veil*bank.a;
          float strand=exp(-sq((y-687.+a.x*28.+18.*b.y)/42.));
          col+=vec3(.062,.134,.127)*strand*(1.15-side*.58);
          vec2 inside=mat2(ca,-sa,sa,ca)*(p-pivot)/scale;
          vec2 l=vec2(.5,0.)+inside/vec2(180.,230.);
          if(l.x>0.&&l.x<1.&&l.y>0.&&l.y<1.)col=over(col,texture2D(lantern,l));
          col+=amber*(.28*aura+.43*exp(-dist/65.)+.41*exp(-sq(dist/26.)));
        }else{
          col=ocean(p,y-shore,lamp,flick);
        }
        // The narrow dock is anchored at the same projected height as the feet.
        vec2 deck=(p-vec2(0.,view.x))/view.y;
        if(deck.y>45.)deck.y=45.+(deck.y-45.)*max(.30,view.y*1.02);
        vec2 d=(deck+vec2(330.,92.))/vec2(660.,310.);
        if(y>shore)col*=1.-.71*exp(-sq(deck.x/251.)-sq((deck.y-77.)/95.));
        if(d.y>0.&&d.y<1.&&d.x>0.&&d.x<1.){
          vec4 dock=texture2D(pier,d);
          float waterline=deck.y+4.*sin(x*.07+t*1.61)+swell(x)*1.21;
          float submerge=1.-smoothstep(151.,171.,waterline);
          col=mix(col,dock.rgb,dock.a*submerge);
          col+=vec3(.11,.38,.4)*dock.a*exp(-abs(waterline-161.)*.35);
        }
        float curl=sin(.019*y+t*.92+x*.016)+.53*sin(.011*y-t*1.4);
        vec2 front=coords(p-shift*1.45+vec2(curl*11.*sat((896.-y)/187.),sin(.019*x+t)*2.1));
        vec4 edge=texture2D(nearBank,front);
        col=over(col,vec4(edge.rgb*.44,edge.a));
        float shade=smoothstep(.16,1.22,side*side+.80*sq((q.y-.58)*1.76));
        col*=1.-shade*.70;
        col*=1.-.26*smoothstep(808.,911.,y);
        gl_FragColor=vec4(max(col,vec3(.003,.009,.023)),1.);
      }`
    });
    this.quad=object(this.scene,new T.PlaneGeometry(2,2),material);
    this.quad.frustumCulled=false;
    // Luminous sea dust and darker soft specks occupy different depth planes.
    const geom=new T.BufferGeometry(),dots=[];
    for(let j=0;j<370;j++)dots.push(rand(),rand(),rand());
    geom.setAttribute('position',new T.Float32BufferAttribute(dots,3));
    const cloud=this.dust=new T.Points(geom,new T.ShaderMaterial({
      uniforms:this.uniforms,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`
      uniform float t,wide,unit;
      uniform vec3 anchor;
      uniform vec2 shift;
      varying vec4 pigment;
      varying float near;
      void main(){
        float id=float(gl_VertexID);
        float a=position.z, z=pow(a,2.);
        bool light=fract(id*.61803)<.49;
        vec2 p=position.xy;
        p.y=fract(p.y-t*(.006+.026*z)+.011*sin(t*.4+id));
        p.x=fract(p.x+t*(.002+.008*z)+(.008+.013*z)*sin(t*.46+a*6.+p.y*7.));
        float fade=smoothstep(.0,.07,p.y)*(1.-smoothstep(.65,.79,p.y))
             *smoothstep(.0,.07,p.x)*(1.-smoothstep(.94,1.,p.x));
        p+=shift*(.6+z)/vec2(wide,900.);
        vec2 xy=vec2((p.x-.5)*wide,900.*p.y);
        vec2 lamp=anchor.xy+vec2(0.,143.*anchor.z)+shift;
        if(!light)fade*=smoothstep(54.*anchor.z,102.*anchor.z,length(xy-lamp));
        // A few small flecks lift from the crest, then fall back under gravity.
        if(id<48.){
          float cycle=t*(.39+a*.44)+position.x*9.;
          float v=fract(cycle);
          float driftX=sin(23.51*floor(cycle)+id*177.);
          float x=(.21+.23*position.y)*sign(position.x-.5)*wide+driftX*62.*v;
          float y=690.+6.*sin(x*.012+t*.8)-(36.+114.*a)*v*(1.-v);
          p=vec2(.5+x/wide,y/900.);
          light=position.z<.63;
          z=position.y*.25;
          fade=.71*sin(v*3.14159265);
        }
        gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
        gl_PointSize=unit*(light?6.+z*20.:3.+z*z*19.);
        near=z;
        vec3 warm=mix(vec3(.44,.9,1.),vec3(1.,.875,.73),smoothstep(.3,.96,fract(id*.167)));
        float pulse=.57+.43*sin(id*1.79+t*(.71+a*.86));
        pigment=vec4(light?warm:vec3(.001,.009,.045),fade*(light?.32+1.01*pulse:.35+.60*a));
      }`,
      fragmentShader:`
      varying vec4 pigment;
      varying float near;
      void main(){
        vec2 f=gl_PointCoord*2.-1.;
        float r=dot(f,f);
        float b=pigment.r>.1?.88*exp(-r*22.)+.21*exp(-r*3.4):1.-smoothstep(.09,.26+.61*near,r);
        gl_FragColor=vec4(pigment.rgb,b*pigment.a);
      }`
    }));
    this.uniforms.unit={value:1};
    cloud.frustumCulled=false;this.scene.add(cloud);
  }
  resize(w,h,foot,scale){
    const u=this.uniforms;
    const wide=w*900/h;
    const k=min(1,2030/w,1080/h);
    this.target.setSize(round(w*k),round(h*k));
    u.unit.value=h*k/900;
    this.dust.geometry.setDrawRange(0,round(clamp(wide*.216,120,370)));
    if(this.art&&abs(u.wide.value-wide)<1)return;
    if(this.art)this.art.dispose();
    const art=this.art=new CoastArt(wide,foot,scale);
    u.wide.value=wide;u.view.value.set(foot,scale);
    u.anchor.value.set(...art.lamp);
    u.lantern.value=art.lantern;u.pier.value=art.pier;u.nearBank.value=art.near;
    u.coast.value=art.coast;u.farBank.value=art.far;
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
