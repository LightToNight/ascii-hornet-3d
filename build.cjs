const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const read = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');
const license = read(path.resolve(path.dirname(require.resolve('three')), '../LICENSE'));

// Only animated backgrounds use tiled noise. Keep Classic's original bundle.
function three(background) {
  const exports = [
    'Scene', 'PerspectiveCamera', 'WebGLRenderer', 'WebGLRenderTarget', 'ShaderMaterial',
    'Mesh', 'PlaneGeometry', 'Group', 'Vector3', 'Vector2', 'Color', 'BufferGeometry',
    'Float32BufferAttribute', 'DoubleSide', 'FrontSide', 'AdditiveBlending', 'NormalBlending',
    'OrthographicCamera', 'CanvasTexture', 'LinearFilter', 'SRGBColorSpace', 'SphereGeometry',
    'CylinderGeometry', 'TorusGeometry', 'Points'
  ];
  if (background) exports.push('RepeatWrapping');
  const contents = `export {${exports.join(',')}} from 'three';
export { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'`;
  const result = esbuild.buildSync({
    stdin: { contents, resolveDir: __dirname },
    format: 'iife', globalName: 'T', minify: true,
    write: false, bundle: true, legalComments: 'none'
  });
  return result.outputFiles[0].text.replaceAll('</script', '<\\/script');
}

const classic = three(false);
const landscape = three(true);
const sea = ['shore', 'pier', 'tide'];
const moss = ['foliage', 'bank', 'swarm', 'depths'];
const editions = [
  { dir: '.', title: 'Hornet 3D · Silksong' },
  { dir: 'sea-of-sorrow', title: 'ASCII Hornet 3D · Sea of Sorrow',
    folder: 'sea/', layers: sea, place: 'на пирсе у моря' },
  { dir: 'mossfall', title: 'ASCII Hornet 3D · Mossfall', falls: true,
    folder: 'moss/', layers: moss, place: 'у водопада под сводом из мха' },
  { dir: 'sporelight', title: 'ASCII Hornet 3D · Sporelight', falls: false,
    folder: 'moss/', layers: moss, place: 'на краю светящейся пещеры' }
];

for (const { dir, title, folder = '', layers = [], place, falls } of editions) {
  const files = [
    'base', 'model', 'actor', folder + 'glyphs', 'trail',
    ...layers.map(name => folder + name), folder + 'control'
  ];
  const flag = falls === undefined ? '' : `const FALLS=${falls};\n`;
  const src = files.map(file => read('src/' + file + '.js')).join('\n');
  const description = 'Хорнет из ASCII-символов' + (place ? ' стоит ' + place : '');
  const color = falls === undefined ? '#030204' : '#020c10';
  const html = `<!DOCTYPE html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${color}">
<title>${title}</title>
<style>
html,body{background:${color};margin:0;overflow:hidden;height:100%;user-select:none}
canvas{display:block;width:100%;height:100%;touch-action:none;cursor:none;-webkit-tap-highlight-color:transparent}
</style></head>
<body><canvas aria-label="${description}. Двигайте мышью или пальцем по экрану. Хорнет поворачивается за курсором и переносит вес с ноги на ногу. За спиной плавно движутся игла и нить."></canvas>
<script>
/*
${license}
*/
${place ? landscape : classic}
</script>
<script>
'use strict';
(()=>{
${flag}${src}
})();
</script>
</body></html>`;
  const output = path.join(__dirname, dir, 'index.html');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html);
  console.log(path.relative(__dirname, output));
}

