import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {initTextureEditor} from './texture-editor.js';
import './style.css';
const $=id=>document.getElementById(id), viewport=$('viewport');

const translations={
 ja:{
  reset:'↺ ビューをリセット',import:'＋ モデルを読み込む',scene:'シーン',properties:'プロパティ',
  transform:'変形',textureHeading:'テクスチャエディター',rotation:'回転',leftDrag:'左ドラッグ',zoom:'ズーム',scroll:'スクロール / ピンチ',pan:'視点移動',rightDrag:'右ドラッグ',
  viewport:'ビューポート',grid:'グリッドを表示',wire:'ワイヤーフレーム',auto:'自動回転',modelInfo:'モデル情報',
  meshes:'メッシュ',vertices:'頂点',triangles:'三角形',format:'形式',environment:'環境',background:'背景色',
  keyLight:'メインライト',ambient:'環境光',material:'マテリアル',edges:'エッジを表示',exposure:'露出',
  camera:'カメラ',frame:'モデル全体を表示',top:'上面ビュー',front:'正面ビュー',importSection:'読み込み',
  importFile:'3Dファイルを読み込む',local:'GLB / GLTF · この端末内のみ',privacy:'モデルはこのブラウザ内で処理されます。ファイルがサーバーにアップロードされることはありません。',
  drop:'ここに3Dモデルをドロップ',orImport:'または .glb / .gltf ファイルを読み込む',
  orbit:'回転：左ドラッグ　 ·　 視点移動：右ドラッグ　 ·　 ズーム：スクロール',
  ready:'● レンダラー準備完了',perspective:'パースペクティブ · 45° 視野角',loaded:'モデルを読み込みました',loadingBlend:'BLENDファイルを解析しています…',
  choose:'GLB または GLTF ファイルを選択してください。',failed:'モデルを読み込めませんでした。GLBファイルをお試しください。'
 },
 en:{
  reset:'↺ Reset view',import:'＋ Import model',scene:'SCENE',properties:'PROPERTIES',
  transform:'TRANSFORM',textureHeading:'TEXTURE EDITOR',rotation:'Rotation',leftDrag:'Left drag',zoom:'Zoom',scroll:'Scroll / pinch',pan:'Pan',rightDrag:'Right drag',
  viewport:'VIEWPORT',grid:'Show grid',wire:'Wireframe',auto:'Auto rotate',modelInfo:'MODEL INFO',
  meshes:'Meshes',vertices:'Vertices',triangles:'Triangles',format:'Format',environment:'ENVIRONMENT',background:'Background',
  keyLight:'Key light',ambient:'Ambient light',material:'MATERIAL',edges:'Show edges',exposure:'Exposure',
  camera:'CAMERA',frame:'◎　Frame model',top:'↑　Top view',front:'▣　Front view',importSection:'IMPORT',
  importFile:'Import 3D file',local:'GLB / GLTF · local only',privacy:'Your model is processed locally in this browser. Files are not uploaded.',
  drop:'Drop a 3D model here',orImport:'or import a .glb / .gltf file',
  orbit:'Orbit: left drag　 ·　 Pan: right drag　 ·　 Zoom: scroll',
  ready:'● Renderer ready',perspective:'Perspective · 45° FOV',loaded:'Model loaded',loadingBlend:'Parsing BLEND file…',
  choose:'Choose a GLB or GLTF file.',failed:'Could not load this model. Try a GLB file.'
 }
};
let language=localStorage.getItem('3d-studio-language')||'ja';
function setLanguage(next){
 language=next;localStorage.setItem('3d-studio-language',language);document.documentElement.lang=language;
 const d=translations[language],put=(selector,value)=>{const el=q(selector);if(el)el.textContent=value};
 put('#reset',d.reset);put('#import-top',d.import);put('#import-main',d.import);put('#import-side', '＋');
 const headings=$$('.heading'),sections=$$('.section');
 [d.scene,d.properties].forEach((v,i)=>{if(headings[i])headings[i].childNodes[0].nodeValue=v+' '});
 const sectionKeys=['transform','viewport','modelInfo','environment','material','textureHeading','camera','importSection'];
 sectionKeys.forEach((k,i)=>{if(sections[i])sections[i].textContent=d[k]});
 const lines=$$('.line');
 [[d.rotation,d.leftDrag],[d.zoom,d.scroll],[d.pan,d.rightDrag],[d.meshes,null],[d.vertices,null],[d.triangles,null],[d.format,null]].forEach((v,i)=>{if(lines[i]){lines[i].querySelector('span').textContent=v[0];if(v[1])lines[i].querySelector('small').textContent=v[1]}});
 const toggles=$$('.toggle');[d.grid,d.wire,d.auto,d.edges].forEach((v,i)=>{if(toggles[i])toggles[i].childNodes[0].nodeValue=v});
 const fields=$$('.field');[d.background,d.keyLight,d.ambient,d.exposure].forEach((v,i)=>{if(fields[i])fields[i].childNodes[0].nodeValue=v+' '});
 put('#frame',d.frame);put('#top',d.top);put('#front',d.front);
 const drop=$('#import-side');if(drop)drop.innerHTML='＋<b>'+d.importFile+'</b><small>'+d.local+'</small>';
 put('.privacy',d.privacy);put('#hint strong',d.drop);put('#hint small',d.orImport);
 put('.controls-hint',d.orbit);put('.status span:first-child',d.ready);put('.status span:nth-child(2)',d.perspective);
 put('#lang-toggle',language==='ja'?'English':'日本語');
 put('#texture-heading',language==='ja'?'テクスチャエディター':'TEXTURE EDITOR');
 put('#texture-mesh-label',language==='ja'?'対象メッシュ / マテリアル':'Target mesh / material');
 put('#texture-image-label',language==='ja'?'画像テクスチャ':'Image texture');
 const upload=$('.texture-upload');if(upload)upload.textContent=language==='ja'?'＋　画像を選択（PNG / JPG / WebP）':'＋　Choose image (PNG / JPG / WebP)';
 put('#texture-color-label',language==='ja'?'ベースカラー':'Base color');
 put('#texture-metallic-label',language==='ja'?'メタリック':'Metallic');
 put('#texture-roughness-label',language==='ja'?'粗さ':'Roughness');
 put('#texture-remove',language==='ja'?'テクスチャを解除':'Remove texture');
 put('#export-glb',language==='ja'?'↓　テクスチャ付きGLBを書き出す':'↓　Export textured GLB');
}
const q=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];

const scene=new THREE.Scene(); scene.background=new THREE.Color('#171c27');
const camera=new THREE.PerspectiveCamera(45,1,.01,1000); camera.position.set(4,3,5);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1; viewport.prepend(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.06;
const hemi=new THREE.HemisphereLight(0xb9d9ff,0x172033,.8); scene.add(hemi);
const key=new THREE.DirectionalLight(0xffffff,1.4); key.position.set(4,7,5); scene.add(key);
const rim=new THREE.PointLight(0x397cff,45,30); rim.position.set(-4,2,-3); scene.add(rim);
const grid=new THREE.GridHelper(20,40,0x52617a,0x293344); grid.position.y=-1.45; scene.add(grid);
const axes=new THREE.AxesHelper(1.8); axes.position.y=-1.43; scene.add(axes);
let model=null, edges=null, auto=false, url=null, toastTimer, textureEditor=null;
const loader=new GLTFLoader();
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function demo(){const g=new THREE.Group(),m=new THREE.MeshPhysicalMaterial({color:0x2479df,metalness:.18,roughness:.16,transmission:.12,thickness:.7,clearcoat:1,flatShading:true});const rings=[[-1.05,.48],[-.48,.82],[.42,.72],[1,.34]].map(([y,r])=>Array.from({length:6},(_,i)=>{let a=i*Math.PI/3+Math.PI/6;return [Math.cos(a)*r,y,Math.sin(a)*r]}));let v=[];const tri=(a,b,c)=>v.push(...a,...b,...c);for(let j=0;j<3;j++)for(let i=0;i<6;i++){let a=rings[j][i],b=rings[j][(i+1)%6],c=rings[j+1][(i+1)%6],d=rings[j+1][i];tri(a,b,d);tri(b,c,d)}for(let i=0;i<6;i++){tri(rings[3][i],rings[3][(i+1)%6],[0,1.65,0]);tri(rings[0][(i+1)%6],rings[0][i],[0,-1.62,0])}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,m));let inner=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshBasicMaterial({color:0x78d7ff,wireframe:true,transparent:true,opacity:.22}));inner.scale.set(.8,1.9,.8);g.add(inner);return g}
function disposeEdges(){if(!edges)return;edges.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});scene.remove(edges);edges=null}
function clear(){disposeEdges();if(model){scene.remove(model);model.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}model=null}
function stats(){let a=0,b=0,c=0;model?.traverse(o=>{if(o.isMesh){a++;b+=o.geometry.attributes.position?.count||0;c+=o.geometry.index?o.geometry.index.count/3:(o.geometry.attributes.position?.count||0)/3}});$('meshes').textContent=a;$('vertices').textContent=Math.round(b).toLocaleString();$('triangles').textContent=Math.round(c).toLocaleString()}
function frame(){if(!model)return;let box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());model.position.sub(center);let d=Math.max(size.x,size.y,size.z)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.65;camera.position.set(d*.85,d*.65,d);camera.near=Math.max(d/1000,.001);camera.far=d*100;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.minDistance=d*.15;controls.maxDistance=d*30;controls.update()}
function setModel(obj,name,format){clear();model=obj;scene.add(model);$('file-name').textContent=name;$('scene-name').textContent=name;$('format').textContent=format;$('hint').classList.add('hide');stats();frame();applyWire();buildEdges();textureEditor?.refresh()}
function applyWire(){if(model)model.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if('wireframe'in m)m.wireframe=$('wire').checked})})}
function resize(){let w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
new ResizeObserver(resize).observe(viewport);
function animate(){requestAnimationFrame(animate);if(auto&&model)model.rotation.y+=.004;if(edges?.userData.sources){model.updateMatrixWorld(true);edges.userData.sources.forEach(({source,line})=>{line.matrix.copy(source.matrixWorld)});edges.updateMatrixWorld(true)}controls.update();renderer.render(scene,camera)}
textureEditor=initTextureEditor({getModel:()=>model,toast,getLanguage:()=>language});
setModel(demo(),language==='ja'?'クリスタルサンプル':'Crystal sample','Demo');resize();animate();
setLanguage(language);$('lang-toggle').onclick=()=>setLanguage(language==='ja'?'en':'ja');
function pick(){ $('file').click() }['import-top','import-main','import-side'].forEach(id=>$(id).addEventListener('click',pick));
$('file').addEventListener('change',async e=>{let f=e.target.files[0];if(!f)return;let ext=f.name.split('.').pop().toLowerCase();if(!['blend','glb','gltf'].includes(ext)){toast(translations[language].choose);e.target.value='';return}if(ext==='blend'){toast(translations[language].loadingBlend);try{const {BlendLoader}=await import('@threepipe/plugin-blend-importer/three');const blendLoader=new BlendLoader();const parsed=await blendLoader.parseAsync(await f.arrayBuffer(),'');setModel(parsed.scene,f.name,'BLEND');toast(translations[language].loaded)}catch(err){console.error('BLEND import failed:',err);toast(translations[language].failed)}finally{e.target.value=''}return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);loader.load(url,g=>{setModel(g.scene,f.name,ext.toUpperCase());toast(translations[language].loaded)},undefined,err=>{console.error(err);toast(translations[language].failed)});e.target.value=''});
$('reset').onclick=frame;$('frame').onclick=frame;$('grid').onchange=e=>{grid.visible=axes.visible=e.target.checked};$('auto').onchange=e=>auto=e.target.checked;$('wire').onchange=applyWire;
$('bg').oninput=e=>{scene.background.set(e.target.value);$('bg-label').textContent=e.target.value.toUpperCase()};
$('key').oninput=e=>{key.intensity=+e.target.value;$('key-val').textContent=(+e.target.value).toFixed(1)};
$('amb').oninput=e=>{hemi.intensity=+e.target.value;$('amb-val').textContent=(+e.target.value).toFixed(1)};
$('exp').oninput=e=>{renderer.toneMappingExposure=+e.target.value;$('exp-val').textContent=(+e.target.value).toFixed(1)};
function buildEdges(){
  disposeEdges();
  if(!$('edges').checked||!model)return;
  edges=new THREE.Group();
  edges.userData.sources=[];
  model.updateMatrixWorld(true);
  model.traverse(o=>{
    if(!o.isMesh)return;
    const line=new THREE.LineSegments(
      new THREE.EdgesGeometry(o.geometry,22),
      new THREE.LineBasicMaterial({color:0xa9d9ff,transparent:true,opacity:.55})
    );
    line.matrix.copy(o.matrixWorld);
    line.matrixAutoUpdate=false;
    edges.userData.sources.push({source:o,line});
    edges.add(line);
  });
  scene.add(edges);
}
$('edges').onchange=buildEdges;

$('top').onclick=()=>{camera.position.set(0,8,.001);controls.target.set(0,0,0);controls.update()};$('front').onclick=()=>{camera.position.set(0,0,8);controls.target.set(0,0,0);controls.update()};
$('shot').onclick=()=>{renderer.render(scene,camera);let a=document.createElement('a');a.download='3d-studio-screenshot.png';a.href=renderer.domElement.toDataURL('image/png');a.click()};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():viewport.requestFullscreen?.();
viewport.ondragover=e=>{e.preventDefault();viewport.classList.add('dragging')};viewport.ondragleave=()=>viewport.classList.remove('dragging');viewport.ondrop=e=>{e.preventDefault();viewport.classList.remove('dragging');let f=e.dataTransfer.files[0];if(f){$('file').files=e.dataTransfer.files;$('file').dispatchEvent(new Event('change'))}};
window.addEventListener('beforeunload',()=>url&&URL.revokeObjectURL(url));
