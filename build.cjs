const fs=require('fs'),esbuild=require('esbuild');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const lib=esbuild.buildSync({stdin:{contents:`export {Scene,PerspectiveCamera,WebGLRenderer,WebGLRenderTarget,ShaderMaterial,Mesh,PlaneGeometry,Group,Vector3,Vector2,Color,BufferGeometry,Float32BufferAttribute,DoubleSide,FrontSide,AdditiveBlending,NormalBlending,OrthographicCamera,CanvasTexture,LinearFilter,SRGBColorSpace,SphereGeometry,CylinderGeometry,TorusGeometry,Points} from 'three';
export { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'`,resolveDir:__dirname},format:'iife',globalName:'T',minify:true,write:false,bundle:true,legalComments:'none'}).outputFiles[0].text;
let src=['src/base','src/model','src/actor','src/glyphs','src/trail','src/control'].map(k=>read(k+'.js')).join('\n');
let html=`<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#030204">
<title>Hornet 3D · Silksong</title>
<style>
html,body{background:#030204;margin:0;overflow:hidden;height:100%;user-select:none}
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:none;-webkit-tap-highlight-color:transparent}
</style></head>
<body><canvas aria-label="Хорнет из ASCII-символов. Двигайте мышью или пальцем по экрану. Хорнет поворачивается за курсором и переносит вес с ноги на ногу. За спиной плавно движутся игла и нить."></canvas>
<script>
/*
${read('node_modules/three/LICENSE')}
*/
${lib.replaceAll('</script','<\\/script')}
</script>
<script>
'use strict';
(()=>{
${src}
})();
</script>
</body></html>`;
fs.writeFileSync(path.join(__dirname,'index.html'),html);

