import * as THREE from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';

export function initTextureEditor({getModel, toast, getLanguage}) {
  const $ = id => document.getElementById(id);
  const meshSelect = $('texture-mesh');
  const imageInput = $('texture-image');
  const colorInput = $('texture-color');
  const metallicInput = $('texture-metallic');
  const roughnessInput = $('texture-roughness');
  const metallicValue = $('texture-metallic-value');
  const roughnessValue = $('texture-roughness-value');
  const textureName = $('texture-name');
  const t = {
    ja: {none:'編集できるメッシュがありません',noMesh:'メッシュを選択',loaded:'テクスチャを適用しました',removed:'テクスチャを解除しました',failed:'画像を読み込めませんでした',exported:'GLBを書き出しました',exportFailed:'GLBを書き出せませんでした',choose:'PNG / JPG / WebP画像を選択してください'},
    en: {none:'No editable meshes found',noMesh:'Select a mesh',loaded:'Texture applied',removed:'Texture removed',failed:'Could not load the image',exported:'GLB exported',exportFailed:'Could not export GLB',choose:'Choose a PNG / JPG / WebP image'}
  };
  const msg = key => t[getLanguage()]?.[key] || t.en[key];
  let targets = [];
  let current = null;
  let imageUrl = null;

  function materialsFor(mesh) {
    return (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).filter(Boolean);
  }
  function refresh() {
    const model = getModel();
    const previous = meshSelect.value;
    targets = [];
    meshSelect.replaceChildren();
    if (!model) {
      meshSelect.add(new Option(msg('none'), ''));
      current = null;
      return;
    }
    model.traverse(object => {
      if (!object.isMesh) return;
      materialsFor(object).forEach((material, index) => {
        const key = String(targets.length);
        targets.push({mesh: object, material, materialIndex: index});
        const label = object.name || object.type || 'Mesh';
        meshSelect.add(new Option(materialsFor(object).length > 1 ? label + ' · ' + (material.name || 'Material ' + (index + 1)) : label, key));
      });
    });
    if (!targets.length) {
      meshSelect.add(new Option(msg('none'), ''));
      current = null;
      return;
    }
    meshSelect.value = targets.some((_, i) => String(i) === previous) ? previous : '0';
    selectTarget();
  }
  function selectTarget() {
    current = targets[Number(meshSelect.value)] || null;
    if (!current) return;
    const material = current.material;
    colorInput.value = '#' + material.color.getHexString();
    metallicInput.value = String(material.metalness ?? 0);
    roughnessInput.value = String(material.roughness ?? 1);
    metallicValue.textContent = Number(metallicInput.value).toFixed(2);
    roughnessValue.textContent = Number(roughnessInput.value).toFixed(2);
    textureName.textContent = material.map?.name || (material.map ? 'Texture applied' : 'No texture');
  }
  meshSelect.addEventListener('change', selectTarget);
  imageInput.addEventListener('change', () => {
    const file = imageInput.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      toast(msg('choose'));
      imageInput.value = '';
      return;
    }
    if (!current) { toast(msg('none')); imageInput.value = ''; return; }
    const url = URL.createObjectURL(file);
    new THREE.TextureLoader().load(url, texture => {
      URL.revokeObjectURL(url);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.flipY = false;
      texture.name = file.name;
      const old = current.material.map;
      current.material.map = texture;
      current.material.needsUpdate = true;
      if (old && old !== texture) old.dispose();
      textureName.textContent = file.name;
      toast(msg('loaded'));
    }, undefined, error => {
      URL.revokeObjectURL(url);
      console.error('Texture load failed:', error);
      toast(msg('failed'));
    });
    imageInput.value = '';
  });
  colorInput.addEventListener('input', () => {
    if (!current) return;
    current.material.color.set(colorInput.value);
    current.material.needsUpdate = true;
  });
  metallicInput.addEventListener('input', () => {
    if (!current) return;
    current.material.metalness = Number(metallicInput.value);
    metallicValue.textContent = Number(metallicInput.value).toFixed(2);
  });
  roughnessInput.addEventListener('input', () => {
    if (!current) return;
    current.material.roughness = Number(roughnessInput.value);
    roughnessValue.textContent = Number(roughnessInput.value).toFixed(2);
  });
  $('texture-remove').addEventListener('click', () => {
    if (!current?.material.map) return;
    current.material.map.dispose();
    current.material.map = null;
    current.material.needsUpdate = true;
    textureName.textContent = 'No texture';
    toast(msg('removed'));
  });
  $('export-glb').addEventListener('click', async () => {
    const model = getModel();
    if (!model) return;
    const button = $('export-glb');
    button.disabled = true;
    try {
      const exporter = new GLTFExporter();
      const result = await exporter.parseAsync(model, {binary: true, onlyVisible: true});
      const blob = new Blob([result], {type: 'model/gltf-binary'});
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = '3d-studio-textured.glb';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(msg('exported'));
    } catch (error) {
      console.error('GLB export failed:', error);
      toast(msg('exportFailed'));
    } finally {
      button.disabled = false;
    }
  });
  return {refresh};
}
