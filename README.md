# 3D Studio — Model Viewer

Browser-based 3D model viewer built with Vite and Three.js.

## Features
- Mouse/touch orbit, pan and zoom (OrbitControls)
- Local `.blend` / `.glb` / `.gltf` import and drag-and-drop
- Demo faceted crystal model
- Background, key light, ambient light and exposure controls
- Grid, wireframe, edge overlay and auto-rotation
- Frame model, top/front views and camera reset
- PNG viewport screenshot export
- Mesh, vertex and triangle statistics
- Responsive desktop/mobile layout

## Development
Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Production
```bash
npm run build
npm run preview
```

Models are processed locally in the browser. No model file is uploaded to a server. Native `.blend` import uses the Threepipe Blend Importer (partial support; some Blender modifiers and advanced scene features may be skipped). Packed textures are supported; external sidecar textures may require a future multi-file import workflow. GLB remains recommended for maximum web-viewer compatibility.
