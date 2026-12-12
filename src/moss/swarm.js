// A single instanced point cloud. Size, position and opacity follow local time.
function swarm(scene,uniforms){
  // Offset the two swarms so they follow different paths even if opened together.
  if(!FALLS)for(let j=0;j<317;j++)rand();
  const geom=new T.BufferGeometry(),dots=[];
  for(let j=0;j<800;j++)dots.push(rand(),rand(),rand());
  geom.setAttribute('position',new T.Float32BufferAttribute(dots,3));
  const cloud=new T.Points(geom,new T.ShaderMaterial({
    uniforms,defines:FALLS?{FALLS:1}:{},transparent:true,depthWrite:false,depthTest:false,
    vertexShader:`
      uniform float t,wide,unit;
      uniform vec2 shift,view;
      varying vec4 pigment;
      varying vec3 info;
      void main(){
        float id=float(gl_VertexID);
        float a=position.z, z=a*a, speed=position.y;
        float pulse=sin(id*2.7+t*(.85+a*.89));
        vec2 p=position.xy; float size=1., alpha=1., style=0.;
        vec3 hue=vec3(.76,1.,.75);
        float k=clamp(wide/1410.,.51,1.08);
        float seed=fract(.618034*id);
        float phase=position.x*23.+t*(2.14+.7*speed);
        if(id<12.){
          #ifndef FALLS
          // Soft caps contract, accelerate, then float as their fringe relaxes.
          float age=fract(.08333*id+t*.036+.064*speed+.017*sin(phase*.56));
          p.x=.261+.121*cos(id*2.13)+.037*sin(t*.58+id*11.)+.022*sin(phase*.52);
          p.y=1.-age*.844+.008*cos(phase);
          size=k*(44.+48.*a);
          hue=mix(vec3(.51,.91,.65),vec3(.91,1.,.74),a);
          alpha=(.57+.35*a)*smoothstep(0.,.13,age)*(1.-smoothstep(.59,.98,age));
          style=4.;
          #else
          p=vec2(2.);
          #endif
        }else if(id<41.){
          // Defocused globes on several slower, closer planes.
          style=1.;
          p.y=fract(speed-t*(.012+.036*z)+.021*sin(t*.46+id));
          p.x=fract(seed+.036*sin(phase*.21)+.021*cos(id+t*.75));
          size=k*(34.+149.*z);
          alpha=(.36+.38*z)*smoothstep(.02,.15,p.y)*(1.-smoothstep(.84,1.,p.y));
          alpha*=.45+.55*smoothstep(.04,.31,abs(p.x-.5));
          hue=mix(vec3(.39,.85,.67),vec3(.75,1.,.51),position.x);
        }else if(id<97.){
          style=2.;
          p.y=fract(p.y+t*(.49+.27*seed+.24*z));
          p.x+=.006*sin(p.y*8.+id);
          size=k*(19.+48.*z);
          alpha=(.36+.44*a)*smoothstep(.01,.19,p.y)*(1.-smoothstep(.7,.93,p.y));
          hue=seed<.52?vec3(.001,.036,.034):vec3(.34,.88,.71);
        }else{
          #ifdef FALLS
          if(id<270.){
            float age=t*(.96+.93*speed)+seed;
            float v=fract(age),b=sin(23.51*floor(age)+id*17.);
            float drift=(.013+.059*z)*b*v;
            p=vec2(.237+(position.x-.5)*.165+drift,
                 (view.x+37.-(53.+466.*z)*v*(1.-v)+11.*b)/900.);
            size=(6.+17.*a)*k;
            alpha=1.28*sin(v*3.14159);
            z*=.43;
            hue=vec3(1.,1.,.96);
          }else
          #endif
          {
            p.y=fract(p.y-t*(.007+.034*z)+.012*sin(t*.56+id));
            p.x=fract(p.x+t*(.002+.003*z)+.008*sin(t*.73+id+p.y*7.));
            alpha=(.62+.43*pulse)*(.73+.64*a);
            size=k*(6.+24.*z);
            hue=mix(vec3(.58,.98,.89),vec3(1.,.99,.64),seed);
            if(seed<.19){style=3.;hue=vec3(.002,.013,.024);size*=.47;alpha*=.8;}
          }
        }
        alpha*=smoothstep(.0,.04,p.x)*(1.-smoothstep(.96,1.,p.x));
        p+=shift*(.34+1.62*z)/vec2(wide,900.);
        gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
        gl_PointSize=unit*size;
        pigment=vec4(hue,alpha);
        info=vec3(style,z,phase);
      }`,
    fragmentShader:`
      varying vec4 pigment;
      varying vec3 info;
      float ring(float r,float c,float k){float a=(r-c)*k;return exp(-a*a);}
      void main(){
        vec2 f=gl_PointCoord*2.-1.;
        float r=length(f),z=info.y,phase=info.z;
        float alpha;
        vec3 color=pigment.rgb;
        if(info.x<.5){
          alpha=.92*exp(-r*r*39.)+.28*exp(-r*r*5.);
        }else if(info.x<1.5){
          float rim=ring(r,.704,8.-z*3.);
          float shine=dot(f-vec2(-.37,-.47),f-vec2(-.37,-.47));
          alpha=.65*rim*(.51+.64*abs(f.x-f.y*.61))+.087*(1.-smoothstep(.36,.88,r))+.80*exp(-shine*42.);
          color+=vec3(.19,.06,.24)*exp(-shine*18.);
        }else if(info.x<2.5){
          float x=f.x*mix(18.,8.,z)/(1.31+f.y);
          alpha=(1.-smoothstep(.27,.69,x*x+f.y*f.y))*(.61+f.y*.51);
        }else if(info.x<3.5){
          alpha=1.-smoothstep(.31,.96,r);
        }else{
          float swim=sin(phase);
          vec2 uv=vec2(f.x*(1.+.093*swim),f.y+.13-.066*cos(phase));
          float d=length(vec2(uv.x*1.95,(uv.y-.1)*3.19));
          float hood=(1.-smoothstep(.91,1.08,d))*(1.-smoothstep(.06,.13,uv.y+.06*cos(uv.x*17.)));
          float stem=abs(uv.x+.047*sin(phase*1.5-uv.y*9.));
          float tails=1.-smoothstep(.011,.051,abs(stem-.118));
          tails*=smoothstep(.02,.19,uv.y)*(1.-smoothstep(.43,.58,uv.y));
          float heart=1.-smoothstep(.15,.26,length(uv*vec2(1.48,.86)-vec2(0.,.113)));
          alpha=max(hood*(.64+.32*ring(d,.88,7.)),max(heart,tails*.89))+.14*exp(-r*r*3.);
          color+=.31*heart+.14*ring(d,.77,4.);
        }
        gl_FragColor=vec4(color,alpha*pigment.a);
      }`
  }));
  cloud.frustumCulled=false;scene.add(cloud);
  return cloud;
}
