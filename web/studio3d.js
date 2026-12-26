/* ==========================================================================
   Myo — Real WebGL 3D Hero Studio (Three.js ESM)
   Loads Myo's segmented .glb models with multi-part seam coloring,
   PBR finishes (matte/gloss/metallic), and built-in Myo demo decals ONLY.
   ========================================================================== */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODEL_PATHS = {
  hoodie: 'web/models/hoodie.glb',
  oversized: 'web/models/oversized.glb',
  cap: 'web/models/cap.glb',
  mug: 'web/models/mug.glb',
};

const FINISH_PRESETS = {
  matte: { roughness: 0.88, metalness: 0.04, envMapIntensity: 0.55 },
  gloss: { roughness: 0.24, metalness: 0.14, envMapIntensity: 1.35 },
  metallic: { roughness: 0.28, metalness: 0.72, envMapIntensity: 1.65 },
};

const STAMP_ANCHOR = {
  hoodie: { yRatio: 0.62, size: 0.42 },
  oversized: { yRatio: 0.61, size: 0.46 },
  cap: { yRatio: 0.58, size: 0.34 },
  mug: { yRatio: 0.52, size: 0.4 },
};

function mapMeshToZone(meshName = '') {
  const n = meshName.toLowerCase();
  if (n.includes('part_sleeves')) return 'sleeves';
  if (n.includes('part_hood') || n.includes('part_collar') || n.includes('part_handle')) return 'hood';
  if (n.includes('part_pocket') || n.includes('part_brim') || n.includes('part_inside')) return 'pocket';
  if (
    n.includes('part_cuffs') ||
    n.includes('part_hem') ||
    n.includes('part_button') ||
    n.includes('accessory_drawstrings')
  ) {
    return 'trim';
  }
  return 'body';
}

function createDemoStampTexture(id) {
  if (!id || id === 'none') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  if (id === 'myo26') {
    ctx.strokeStyle = 'rgba(241, 228, 209, 0.92)';
    ctx.lineWidth = 8;
    ctx.strokeRect(56, 86, 400, 320);

    // Registration crosshairs
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 48); ctx.lineTo(256, 78);
    ctx.moveTo(256, 414); ctx.lineTo(256, 444);
    ctx.moveTo(18, 246); ctx.lineTo(48, 246);
    ctx.moveTo(464, 246); ctx.lineTo(494, 246);
    ctx.stroke();

    ctx.fillStyle = '#F1E4D1';
    ctx.textAlign = 'center';
    ctx.font = '800 108px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('MYO', 256, 232);
    ctx.fillStyle = '#7DD3FC';
    ctx.font = '700 44px "JetBrains Mono", monospace';
    ctx.fillText("'26 EDITION", 256, 294);
    ctx.fillStyle = 'rgba(241, 228, 209, 0.85)';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('MYO STUDIO', 256, 358);
  } else if (id === 'taller360') {
    ctx.beginPath();
    ctx.arc(256, 256, 178, 0, Math.PI * 2);
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 256, 152, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(241, 228, 209, 0.55)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#F1E4D1';
    ctx.textAlign = 'center';
    ctx.font = '800 58px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('TALLER', 256, 226);
    ctx.fillStyle = '#10B981';
    ctx.font = '800 80px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('360°', 256, 304);
    ctx.fillStyle = 'rgba(241, 228, 209, 0.9)';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('COLECCIÓN MYO', 256, 356);
  } else if (id === 'craftlab') {
    ctx.fillStyle = 'rgba(9, 17, 46, 0.82)';
    ctx.beginPath();
    ctx.roundRect(66, 130, 380, 252, 28);
    ctx.fill();
    ctx.strokeStyle = '#F1E4D1';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Ruler ticks
    ctx.lineWidth = 3;
    for (let x = 96; x <= 416; x += 20) {
      const h = (x - 96) % 60 === 0 ? 18 : 10;
      ctx.beginPath();
      ctx.moveTo(x, 148);
      ctx.lineTo(x, 148 + h);
      ctx.stroke();
    }

    ctx.fillStyle = '#F1E4D1';
    ctx.textAlign = 'center';
    ctx.font = '800 54px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('CRAFT LAB', 256, 260);
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText('21 PRENDAS Y OBJETOS', 256, 308);
    ctx.fillStyle = 'rgba(241, 228, 209, 0.72)';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText('MYO STUDIO', 256, 348);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

class MyoWeb3DEngine {
  constructor() {
    this.active = false;
    this.initialized = false;
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.controls = null;
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.textureCache = new Map();
    this.currentKey = 'hoodie';
    this.currentRoot = null;
    this.currentBodyMesh = null;
    this.currentDecal = null;
    this.currentStamp = 'myo26';
    this.currentFinish = 'matte';
    this.zoneColors = {
      body: '#162661',
      sleeves: '#F1E4D1',
      hood: '#0369A1',
      pocket: '#F1E4D1',
      trim: '#09112E',
    };
    this.scaleAnim = 1;
    this.rafId = 0;
  }

  dispatch(name, detail = {}) {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  init(canvas) {
    if (this.initialized) return;
    if (!canvas) {
      this.dispatch('myo3d:fallback', { reason: 'no_canvas' });
      return;
    }
    if (window.location.protocol === 'file:') {
      this.dispatch('myo3d:fallback', { reason: 'file_protocol' });
      return;
    }

    try {
      this.canvas = canvas;
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;

      this.scene = new THREE.Scene();

      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      this.camera.position.set(0.35, 0.28, 3.1);

      this.controls = new OrbitControls(this.camera, canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enablePan = false;
      this.controls.minDistance = 2.05;
      this.controls.maxDistance = 4.6;
      this.controls.autoRotate = false;
      this.controls.autoRotateSpeed = 1.8;

      // 3-point studio lighting
      this.scene.add(new THREE.HemisphereLight(0xfaf5ec, 0x162661, 0.95));

      const key = new THREE.DirectionalLight(0xfff7ed, 1.85);
      key.position.set(2.5, 3.4, 3.2);
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0x7dd3fc, 1.25);
      rim.position.set(-2.8, 1.6, -2.4);
      this.scene.add(rim);

      const fill = new THREE.DirectionalLight(0xf1e4d1, 0.55);
      fill.position.set(-2.2, 0.4, 2.5);
      this.scene.add(fill);

      this.resize();
      if ('ResizeObserver' in window && canvas.parentElement) {
        new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
      } else {
        window.addEventListener('resize', () => this.resize());
      }

      this.initialized = true;
      this.animate();
      this.loadModel(this.currentKey);
    } catch (err) {
      this.dispatch('myo3d:fallback', { reason: err?.message || 'webgl_error' });
    }
  }

  resize() {
    if (!this.renderer || !this.camera || !this.canvas) return;
    const parent = this.canvas.parentElement;
    const pw = parent ? parent.clientWidth : 0;
    const ph = parent ? parent.clientHeight : 0;
    const w = pw > 10 ? pw : 320;
    const h = ph > 10 ? ph : 230;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  async loadModel(key) {
    if (!this.initialized || !MODEL_PATHS[key]) return;
    this.currentKey = key;

    try {
      let root = this.cache.get(key);
      if (!root) {
        const gltf = await this.loader.loadAsync(MODEL_PATHS[key]);
        root = gltf.scene;

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.62 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));

        root.traverse((obj) => {
          if (!obj.isMesh) return;
          const zone = mapMeshToZone(obj.name);
          obj.userData.myoZone = zone;
          const oldMat = obj.material;
          obj.material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.zoneColors[zone] || '#162661'),
            roughness: FINISH_PRESETS[this.currentFinish].roughness,
            metalness: FINISH_PRESETS[this.currentFinish].metalness,
            envMapIntensity: FINISH_PRESETS[this.currentFinish].envMapIntensity,
            side: oldMat?.side ?? THREE.FrontSide,
          });
        });

        this.cache.set(key, root);
      }

      if (this.currentRoot && this.currentRoot !== root) {
        this.scene.remove(this.currentRoot);
      }
      this.clearDecal();

      this.currentRoot = root;
      this.currentBodyMesh = null;
      root.traverse((obj) => {
        if (obj.isMesh && !this.currentBodyMesh && obj.userData.myoZone === 'body') {
          this.currentBodyMesh = obj;
        }
      });

      this.scene.add(root);
      this.applyAllColors();
      this.applyFinish();
      this.applyDecal();
      this.scaleAnim = 0.86;

      if (!this.active) {
        this.active = true;
        this.dispatch('myo3d:ready', { model: key });
      }
    } catch (err) {
      if (!this.active) {
        this.dispatch('myo3d:fallback', { reason: err?.message || 'load_error' });
      }
    }
  }

  applyAllColors() {
    if (!this.currentRoot) return;
    this.currentRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const hex = this.zoneColors[obj.userData.myoZone] || this.zoneColors.body;
      obj.material.color.set(hex);
      obj.material.needsUpdate = true;
    });
  }

  applyFinish() {
    if (!this.currentRoot) return;
    const preset = FINISH_PRESETS[this.currentFinish] || FINISH_PRESETS.matte;
    this.currentRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      obj.material.roughness = preset.roughness;
      obj.material.metalness = preset.metalness;
      obj.material.envMapIntensity = preset.envMapIntensity;
      obj.material.needsUpdate = true;
    });
  }

  clearDecal() {
    if (this.currentDecal) {
      this.scene.remove(this.currentDecal);
      this.currentDecal.geometry.dispose();
      this.currentDecal.material.dispose();
      this.currentDecal = null;
    }
  }

  applyDecal() {
    this.clearDecal();
    if (!this.currentBodyMesh || !this.currentStamp || this.currentStamp === 'none') return;

    let tex = this.textureCache.get(this.currentStamp);
    if (!tex) {
      tex = createDemoStampTexture(this.currentStamp);
      if (tex) this.textureCache.set(this.currentStamp, tex);
    }
    if (!tex) return;

    const anchor = STAMP_ANCHOR[this.currentKey] || STAMP_ANCHOR.hoodie;
    const box = new THREE.Box3().setFromObject(this.currentBodyMesh);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const origin = new THREE.Vector3(center.x, box.min.y + size.y * anchor.yRatio, box.max.z + 1.5);
    const raycaster = new THREE.Raycaster(origin, new THREE.Vector3(0, 0, -1));
    const hits = raycaster.intersectObject(this.currentBodyMesh, false);
    if (!hits.length) return;

    const hit = hits[0];
    const normal = hit.face
      ? hit.face.normal.clone().transformDirection(this.currentBodyMesh.matrixWorld)
      : new THREE.Vector3(0, 0, 1);

    const helper = new THREE.Object3D();
    helper.position.copy(hit.point);
    helper.lookAt(hit.point.clone().add(normal));

    const decalSize = new THREE.Vector3(anchor.size, anchor.size, 0.55);
    const decalGeo = new DecalGeometry(this.currentBodyMesh, hit.point, helper.rotation, decalSize);
    const decalMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      roughness: this.currentFinish === 'matte' ? 0.8 : 0.3,
      metalness: this.currentFinish === 'metallic' ? 0.55 : 0.05,
    });

    this.currentDecal = new THREE.Mesh(decalGeo, decalMat);
    this.scene.add(this.currentDecal);
  }

  setZoneColor(zone, hex) {
    this.zoneColors[zone] = hex;
    this.applyAllColors();
  }

  setFinish(finish) {
    if (!FINISH_PRESETS[finish]) return;
    this.currentFinish = finish;
    this.applyFinish();
    this.applyDecal();
  }

  setStamp(stampId) {
    this.currentStamp = stampId;
    this.applyDecal();
  }

  setAutoRotate(enabled) {
    if (this.controls) this.controls.autoRotate = Boolean(enabled);
  }

  isActive() {
    return this.active;
  }

  animate() {
    this.rafId = requestAnimationFrame(() => this.animate());
    if (this.currentRoot && this.scaleAnim < 0.999) {
      this.scaleAnim += (1 - this.scaleAnim) * 0.14;
      this.currentRoot.scale.multiplyScalar(1);
    }
    this.controls?.update();
    this.renderer?.render(this.scene, this.camera);
  }
}

const engine = new MyoWeb3DEngine();
window.MyoWeb3D = {
  init: (canvas) => engine.init(canvas),
  loadModel: (key) => engine.loadModel(key),
  setZoneColor: (zone, hex) => engine.setZoneColor(zone, hex),
  setFinish: (finish) => engine.setFinish(finish),
  setStamp: (stampId) => engine.setStamp(stampId),
  setAutoRotate: (enabled) => engine.setAutoRotate(enabled),
  resize: () => engine.resize(),
  isActive: () => engine.isActive(),
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => engine.init(document.getElementById('myo3dCanvas')));
} else {
  engine.init(document.getElementById('myo3dCanvas'));
}
