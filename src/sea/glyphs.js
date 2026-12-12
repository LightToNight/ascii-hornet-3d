
// Один и тот же шрифт и набор символов для маски, плаща, иглы и нити.
// Глифы сглаживаются до нужного разрешения до вывода на экран.
function characters() {
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  const sets=['.,:;_-~!','()[]{}<>/|?!','ilurxvct1jz','phbdkgaoywq','QB3VZLH8O4X','MNA0R8KWUD','&#%$M@8#'];
  canvas.width=16*32;canvas.height=sets.length*48;
  c.font='bold 54px Consolas, "Cascadia Mono", "Courier New", monospace';
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=c.strokeStyle='#fff';
  c.lineWidth=.86;c.lineJoin='round';
  const base=(c.measureText('H').actualBoundingBoxAscent||35)*.5;
  sets.forEach((s,i)=>{for(let j=0;j<16;j++){
    const g=s[j%s.length], x=j*32+16,y=i*48+23+base;
    c.strokeText(g,x,y,29);c.fillText(g,x,y,29);
  }});
  const map=new T.CanvasTexture(canvas);
  map.flipY=false;
  return map;
}

function screen() {
  const uniforms={
    backdrop:{value:null},image:{value:null},glyphs:{value:characters()},res:{value:new T.Vector2()},cell:{value:new T.Vector2()}
  };
  const shader=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,
    vertexShader:`varying vec2 q;
    void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 q;
    uniform sampler2D image, glyphs, backdrop;
    uniform vec2 cell,res;
    float hash(vec2 p){
      vec3 k=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      k+=dot(k,k.yzx+33.33);
      return fract((k.x+k.y)*k.z);
    }
    // A finer, quieter alphabet for the distant plane, with continuous
    // underlighting to preserve the painted silhouettes in the mist.
    vec3 seascape(vec2 uv){
      vec2 pitch=floor(max(vec2(3.,5.),cell*.98)+.5);
      vec2 p=uv*res/pitch, id=floor(p);
      vec2 mid=(id+.5)*pitch/res;
      vec3 underlying=texture2D(backdrop,uv).rgb;
      vec3 sampleColor=texture2D(backdrop,mid).rgb;
      vec2 d=.26*pitch/res;
      sampleColor=(2.*sampleColor+texture2D(backdrop,mid-d).rgb+texture2D(backdrop,mid+d).rgb)*.25;
      float lum=dot(sampleColor,vec3(.30,.52,.18));
      float key=hash(id+vec2(4.,38.));
      float tone=clamp(lum*7.42+2.25*key-.98,0.,6.);
      float col=floor(16.*hash(id.yx-67.));
      vec2 local=fract(p);local.y=1.-local.y;
      float lod=clamp(log2(48./pitch.y)-.47,0.,3.55);
      vec2 st=vec2(col,floor(tone))+local;
      float ink=mix(textureLod(glyphs,st/vec2(16.,7.),lod).a,
                    textureLod(glyphs,(st+vec2(0.,1.))/vec2(16.,7.),lod).a,
                    smoothstep(.16,.84,fract(tone)));
      // Ease contrast on the smoothest stretches of mist.
      float fog=smoothstep(.21,.41,uv.y)*(1.-smoothstep(.76,.97,uv.y));
      vec3 body=underlying*(.59+.041*fog)+sampleColor*(.044+ink*(.68-.164*fog));
      return body+ink*vec3(.006,.019,.032)*smoothstep(.03,.28,lum);
    }
    vec4 ascii(vec2 uv) {
      vec2 p=uv*res/cell, id=floor(p);
      vec2 mid=(id+.5)*cell/res;
      vec4 coat=vec4(0.);
      for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)
         coat+=texture2D(image,mid+vec2(float(x),float(y))*.32*cell/res);
      coat/=9.;
      vec3 color=coat.rgb;
      float mask=smoothstep(.012,.43,coat.a);
      float key=hash(id);
      float light=max(color.r,max(color.g,color.b));
      if(light<.046)return vec4(vec3(.006,.007,.018),mask);
      float col=floor(16.*key);
      if(key>.69)col=floor(hash(vec2(id.x,21.))*16.);
      float tone=floor(clamp(light*6.86+key*1.02-.09,.0,6.));
      vec2 local=fract(p);
      local.y=1.-local.y;
      vec2 at=(vec2(col,tone)+local)/vec2(16.,7.);
      float lod=clamp(log2(48./cell.y)-.50,0.,3.55);
      float ink=textureLod(glyphs,at,lod).a;
      float fringe=textureLod(glyphs,at+vec2(.007,0.),lod).a;
      float red=smoothstep(.058,.271,color.r-color.g);
      vec3 tint=mix(vec3(.99,.97,.965),vec3(1.,.217,.281),red);
      float att=min(1.03,pow(light,.918)*1.18);
      float bright=pow(ink,.89)*1.149;
      return vec4(tint*att*bright+vec3(.195,.006,.02)*fringe*light+.015*color,mask);
    }
    void main() {
      vec2 uv=q;
      float grain=hash(floor(q*res));
      vec4 character=ascii(uv);
      vec3 outColor=seascape(uv)*(1.-character.a);
      vec4 halo=vec4(0.);
      for(int j=0;j<7;j++){
        float a=float(j)*2.39996;
        vec2 shift=vec2(cos(a),sin(a))*(1.+float(j)*2.)/res;
        halo+=texture2D(image,uv+shift)*.14285;
      }
      outColor*=1.-.73*smoothstep(.0,.68,halo.a);
      outColor+=character.rgb+vec3(.057,.039,.037)*halo.rgb+vec3(.022,.002,.006)*halo.r;
      outColor*=1.-.058*(.5+.5*cos(q.y*res.y*2.0944));
      outColor+=.009*(grain-.42);
      gl_FragColor=vec4(outColor,1.);
    }`});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=object(scene,new T.PlaneGeometry(2,2),shader);quad.frustumCulled=false;
  return {scene,camera,uniforms};
}
