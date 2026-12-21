import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import './style.css';
const $=id=>document.getElementById(id), viewport=$('viewport');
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
let model=null, edges=null, auto=false, url=null, toastTimer;
const loader=new GLTFLoader();
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2500)}
function demo(){const g=new THREE.Group(),m=new THREE.MeshPhysicalMaterial({color:0x2479df,metalness:.18,roughness:.16,transmission:.12,thickness:.7,clearcoat:1,flatShading:true});const rings=[[-1.05,.48],[-.48,.82],[.42,.72],[1,.34]].map(([y,r])=>Array.from({length:6},(_,i)=>{let a=i*Math.PI/3+Math.PI/6;return [Math.cos(a)*r,y,Math.sin(a)*r]}));let v=[];const tri=(a,b,c)=>v.push(...a,...b,...c);for(let j=0;j<3;j++)for(let i=0;i<6;i++){let a=rings[j][i],b=rings[j][(i+1)%6],c=rings[j+1][(i+1)%6],d=rings[j+1][i];tri(a,b,d);tri(b,c,d)}for(let i=0;i<6;i++){tri(rings[3][i],rings[3][(i+1)%6],[0,1.65,0]);tri(rings[0][(i+1)%6],rings[0][i],[0,-1.62,0])}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();g.add(new THREE.Mesh(geo,m));let inner=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshBasicMaterial({color:0x78d7ff,wireframe:true,transparent:true,opacity:.22}));inner.scale.set(.8,1.9,.8);g.add(inner);return g}
function clear(){if(model){scene.remove(model);model.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())})}if(edges)scene.remove(edges);model=null;edges=null}
function stats(){let a=0,b=0,c=0;model?.traverse(o=>{if(o.isMesh){a++;b+=o.geometry.attributes.position?.count||0;c+=o.geometry.index?o.geometry.index.count/3:(o.geometry.attributes.position?.count||0)/3}});$('meshes').textContent=a;$('vertices').textContent=Math.round(b).toLocaleString();$('triangles').textContent=Math.round(c).toLocaleString()}
function frame(){if(!model)return;let box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());model.position.sub(center);let d=Math.max(size.x,size.y,size.z)/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.65;camera.position.set(d*.85,d*.65,d);camera.near=Math.max(d/1000,.001);camera.far=d*100;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.minDistance=d*.15;controls.maxDistance=d*30;controls.update()}
function setModel(obj,name,format){clear();model=obj;scene.add(model);$('file-name').textContent=name;$('scene-name').textContent=name;$('format').textContent=format;$('hint').classList.add('hide');stats();frame();applyWire()}
function applyWire(){if(model)model.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if('wireframe'in m)m.wireframe=$('wire').checked})})}
function resize(){let w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
new ResizeObserver(resize).observe(viewport);
function animate(){requestAnimationFrame(animate);if(auto&&model)model.rotation.y+=.004;controls.update();renderer.render(scene,camera)}
setModel(demo(),'Crystal sample','Demo');resize();animate();
function pick(){ $('file').click() }['import-top','import-main','import-side'].forEach(id=>$(id).addEventListener('click',pick));
$('file').addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;let ext=f.name.split('.').pop().toLowerCase();if(!['glb','gltf'].includes(ext)){toast('Choose a GLB or GLTF file.');return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);loader.load(url,g=>{setModel(g.scene,f.name,ext.toUpperCase());toast('Model loaded')},undefined,err=>{console.error(err);toast('Could not load this model. Try a GLB file.')});e.target.value=''});
$('reset').onclick=frame;$('frame').onclick=frame;$('grid').onchange=e=>{grid.visible=axes.visible=e.target.checked};$('auto').onchange=e=>auto=e.target.checked;$('wire').onchange=applyWire;
$('bg').oninput=e=>{scene.background.set(e.target.value);$('bg-label').textContent=e.target.value.toUpperCase()};
$('key').oninput=e=>{key.intensity=+e.target.value;$('key-val').textContent=(+e.target.value).toFixed(1)};
$('amb').oninput=e=>{hemi.intensity=+e.target.value;$('amb-val').textContent=(+e.target.value).toFixed(1)};
$('exp').oninput=e=>{renderer.toneMappingExposure=+e.target.value;$('exp-val').textContent=(+e.target.value).toFixed(1)};
$('edges').onchange=e=>{if(edges)scene.remove(edges);edges=null;if(e.target.checked&&model){edges=new THREE.Group();model.updateMatrixWorld(true);model.traverse(o=>{if(o.isMesh){let l=new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,22),new THREE.LineBasicMaterial({color:0xa9d9ff,transparent:true,opacity:.55}));l.matrix.copy(o.matrixWorld);l.matrixAutoUpdate=false;edges.add(l)}});scene.add(edges)}};
$('top').onclick=()=>{camera.position.set(0,8,.001);controls.target.set(0,0,0);controls.update()};$('front').onclick=()=>{camera.position.set(0,0,8);controls.target.set(0,0,0);controls.update()};
$('shot').onclick=()=>{renderer.render(scene,camera);let a=document.createElement('a');a.download='3d-studio-screenshot.png';a.href=renderer.domElement.toDataURL('image/png');a.click()};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():viewport.requestFullscreen?.();
viewport.ondragover=e=>{e.preventDefault();viewport.classList.add('dragging')};viewport.ondragleave=()=>viewport.classList.remove('dragging');viewport.ondrop=e=>{e.preventDefault();viewport.classList.remove('dragging');let f=e.dataTransfer.files[0];if(f){$('file').files=e.dataTransfer.files;$('file').dispatchEvent(new Event('change'))}};
window.addEventListener('beforeunload',()=>url&&URL.revokeObjectURL(url));