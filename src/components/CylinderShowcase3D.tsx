import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Link } from 'react-router-dom';
import {
  RotateCcw,
  Play,
  Pause,
  Box,
  ArrowRight,
  ShieldCheck,
  Flame,
  Info,
} from 'lucide-react';

interface CylinderShowcase3DProps {
  lang: 'en' | 'kn';
}

type BrandKey = 'go-gas' | 'power-gas' | 'bharat-gas';
type VariantKey = '12kg' | '15kg' | '17kg' | '19.2kg' | '33kg-lot';

interface BrandConfig {
  id: BrandKey;
  name: string;
  knName: string;
  badge: string;
  badgeKn: string;
  tagline: string;
  taglineKn: string;
  bodyHex: number;
  accentHex: number;
  collarHex: number;
  cssBand: string;
  cssAccent: string;
  supportedVariants: VariantKey[];
}

interface VariantConfig {
  id: VariantKey;
  label: string;
  radius: number;
  bodyHeight: number;
  valveType: 'VOT' | 'LOT';
  useCase: string;
  useCaseKn: string;
  tareWeight: string;
}

const BRANDS: Record<BrandKey, BrandConfig> = {
  'go-gas': {
    id: 'go-gas',
    name: 'Go Gas',
    knName: 'ಗೋ ಗ್ಯಾಸ್ (Go Gas)',
    badge: 'Recommended • Best Seller',
    badgeKn: 'ಶಿಫಾರಸು • ಬೆಸ್ಟ್ ಸೆಲ್ಲರ್',
    tagline: 'Commercial & Composite LPG Excellence',
    taglineKn: 'ಕಮರ್ಷಿಯಲ್ ಮತ್ತು ಕಾಂಪೋಸಿಟ್ ಎಲ್‌ಪಿಜಿ ಶ್ರೇಷ್ಠತೆ',
    bodyHex: 0x059669,
    accentHex: 0x34d399,
    collarHex: 0x064e3b,
    cssBand: '#059669',
    cssAccent: '#34d399',
    supportedVariants: ['12kg', '15kg', '17kg', '19.2kg', '33kg-lot'],
  },
  'power-gas': {
    id: 'power-gas',
    name: 'Power Gas',
    knName: 'ಪವರ್ ಗ್ಯಾಸ್ (Power Gas)',
    badge: 'Popular Choice • High Output',
    badgeKn: 'ಜನಪ್ರಿಯ ಆಯ್ಕೆ • ಅಧಿಕ ಉಷ್ಣತೆ',
    tagline: 'Heavy-Duty Commercial & Industrial Supply',
    taglineKn: 'ಹೆವಿ-ಡ್ಯೂಟಿ ಹೋಟೆಲ್ ಮತ್ತು ಕೈಗಾರಿಕಾ ಪೂರೈಕೆ',
    bodyHex: 0x1d4ed8,
    accentHex: 0x60a5fa,
    collarHex: 0x1e3a8a,
    cssBand: '#1d4ed8',
    cssAccent: '#60a5fa',
    supportedVariants: ['12kg', '15kg', '17kg', '19.2kg', '33kg-lot'],
  },
  'bharat-gas': {
    id: 'bharat-gas',
    name: 'Bharat Gas',
    knName: 'ಭಾರತ್ ಗ್ಯಾಸ್ (Bharat Gas)',
    badge: 'Standard Commercial',
    badgeKn: 'ಪ್ರಮಾಣಿತ ಕಮರ್ಷಿಯಲ್',
    tagline: 'Standard Commercial 19.2 KG & 33 KG LOT',
    taglineKn: 'ಪ್ರಮಾಣಿತ 19.2 KG ಮತ್ತು 33 KG LOT ಸಿಲಿಂಡರ್',
    bodyHex: 0xc2410c,
    accentHex: 0xfb923c,
    collarHex: 0x7c2d12,
    cssBand: '#c2410c',
    cssAccent: '#fb923c',
    supportedVariants: ['19.2kg', '33kg-lot'],
  },
};

const VARIANTS: VariantConfig[] = [
  {
    id: '12kg',
    label: '12 KG',
    radius: 0.72,
    bodyHeight: 1.55,
    valveType: 'VOT',
    useCase: 'Cafes, Food Trucks & Compact Kitchens',
    useCaseKn: 'ಕೆಫೆಗಳು, ಫುಡ್ ಟ್ರಕ್ ಮತ್ತು ಸಣ್ಣ ಅಡುಗೆಮನೆಗಳು',
    tareWeight: '~13.8 kg (Steel) / ~6.5 kg (Composite)',
  },
  {
    id: '15kg',
    label: '15 KG',
    radius: 0.76,
    bodyHeight: 1.75,
    valveType: 'VOT',
    useCase: 'Medium Restaurants, Bakeries & Darshinis',
    useCaseKn: 'ಮಧ್ಯಮ ಹೋಟೆಲ್‌ಗಳು, ಬೇಕರಿ ಮತ್ತು ದರ್ಶಿನಿಗಳು',
    tareWeight: '~16.2 kg',
  },
  {
    id: '17kg',
    label: '17 KG',
    radius: 0.79,
    bodyHeight: 1.92,
    valveType: 'VOT',
    useCase: 'Catering Units & Fast-Turn Kitchens',
    useCaseKn: 'ಕೇಟರಿಂಗ್ ಮತ್ತು ವೇಗದ ವಾಣಿಜ್ಯ ಅಡುಗೆಮನೆಗಳು',
    tareWeight: '~17.8 kg',
  },
  {
    id: '19.2kg',
    label: '19.2 KG',
    radius: 0.84,
    bodyHeight: 2.15,
    valveType: 'VOT',
    useCase: 'Hotels, Hostels, Sweets & Multi-Burner Ranges',
    useCaseKn: 'ದೊಡ್ಡ ಹೋಟೆಲ್‌ಗಳು, ಹಾಸ್ಟೆಲ್ ಮತ್ತು ಸ್ವೀಟ್ ಸ್ಟಾಲ್‌ಗಳು',
    tareWeight: '~19.5 kg',
  },
  {
    id: '33kg-lot',
    label: '33 KG LOT',
    radius: 0.94,
    bodyHeight: 2.65,
    valveType: 'LOT',
    useCase: 'Factories, Boilers, Furnaces & Manifold Banks',
    useCaseKn: 'ಕಾರ್ಖಾನೆಗಳು, ಬಾಯ್ಲರ್ ಮತ್ತು ಮ್ಯಾನಿಫೋಲ್ಡ್ ಸಿಸ್ಟಮ್‌ಗಳು',
    tareWeight: '~32.5 kg (Liquid Off-Take)',
  },
];

function createLabelTexture(
  brand: BrandConfig,
  variant: VariantConfig,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Metallic shell background
    ctx.fillStyle = brand.cssBand;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle horizontal industrial band
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(0, 145, canvas.width, 222);

    // Accent stripes
    ctx.fillStyle = brand.cssAccent;
    ctx.fillRect(0, 138, canvas.width, 8);
    ctx.fillRect(0, 366, canvas.width, 8);

    // Brand Title (centered on front hemisphere)
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 72px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brand.name.toUpperCase(), canvas.width / 2, 212);

    // Capacity & Valve Type
    ctx.fillStyle = brand.cssAccent;
    ctx.font = 'bold 54px Inter, system-ui, sans-serif';
    ctx.fillText(`${variant.label} • ${variant.valveType}`, canvas.width / 2, 282);

    // Corporate imprint
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px Inter, system-ui, sans-serif';
    ctx.fillText('COMMERCIAL LPG  •  SANDHYA ENTERPRISES  •  NELAMANGALA', canvas.width / 2, 336);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.32)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const CylinderShowcase3D: React.FC<CylinderShowcase3DProps> = ({ lang }) => {
  const isKn = lang === 'kn';
  const [selectedBrand, setSelectedBrand] = useState<BrandKey>('go-gas');
  const [selectedVariant, setSelectedVariant] = useState<VariantKey>('19.2kg');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cylinderRootRef = useRef<THREE.Group | null>(null);
  const cylinderDisposablesRef = useRef<{ dispose: () => void }[]>([]);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const autoRotateRef = useRef<boolean>(true);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  const brandCfg = BRANDS[selectedBrand];
  const variantCfg = VARIANTS.find((v) => v.id === selectedVariant) || VARIANTS[3];

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  const handleSelectBrand = (b: BrandKey) => {
    setSelectedBrand(b);
    if (!BRANDS[b].supportedVariants.includes(selectedVariant)) {
      setSelectedVariant('19.2kg');
    }
  };

  const handleResetView = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(2.9, 2.2, 4.3);
      controlsRef.current.target.set(0, 1.35, 0);
      controlsRef.current.update();
    }
  };

  // Initialize a single persistent WebGL stage once on mount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      autoRotateRef.current = false;
      setAutoRotate(false);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    rendererRef.current = renderer;
    const stageDisposables: { dispose: () => void }[] = [];
    const registerStage = <T extends { dispose: () => void }>(item: T): T => {
      stageDisposables.push(item);
      return item;
    };

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();

    // Environment map via PMREM + RoomEnvironment for realistic metallic brass & painted steel reflections
    const pmremGenerator = registerStage(new THREE.PMREMGenerator(renderer));
    const roomEnv = registerStage(new RoomEnvironment());
    const envTarget = registerStage(pmremGenerator.fromScene(roomEnv, 0.04));
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(2.9, 2.2, 4.3);
    cameraRef.current = camera;

    const controls = registerStage(new OrbitControls(camera, renderer.domElement));
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 6.8;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.target.set(0, 1.35, 0);
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.4;
    controlsRef.current = controls;

    // 3-Point Industrial Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.6);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(4.5, 6.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(BRANDS['go-gas'].accentHex, 1.35);
    rimLight.position.set(-4.5, 3.2, -3.5);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    // Stage Pedestal Disc & Contact Shadow
    const stageGroup = new THREE.Group();
    const shadowTex = registerStage(createContactShadowTexture());
    const shadowGeo = registerStage(new THREE.PlaneGeometry(3.2, 3.2));
    const shadowMat = registerStage(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.005;
    stageGroup.add(shadowMesh);

    const ringGeo = registerStage(new THREE.RingGeometry(1.18, 1.24, 64));
    const ringMat = registerStage(
      new THREE.MeshBasicMaterial({
        color: BRANDS['go-gas'].accentHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      })
    );
    ringMatRef.current = ringMat;
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.01;
    stageGroup.add(ringMesh);
    scene.add(stageGroup);

    const cylinderRoot = new THREE.Group();
    cylinderRootRef.current = cylinderRoot;
    scene.add(cylinderRoot);
    setSceneReady(true);

    // Animation loop
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Responsive ResizeObserver
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h2 = container.clientHeight;
      if (w > 0 && h2 > 0) {
        camera.aspect = w / h2;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h2);
      }
    });
    ro.observe(container);

    return () => {
      setSceneReady(false);
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      for (const item of cylinderDisposablesRef.current) {
        try {
          item.dispose();
        } catch {
          // Ignore already disposed objects
        }
      }
      cylinderDisposablesRef.current = [];

      for (const item of stageDisposables) {
        try {
          item.dispose();
        } catch {
          // Ignore already disposed objects
        }
      }

      renderer.dispose();
      rendererRef.current = null;
      cylinderRootRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
      rimLightRef.current = null;
      ringMatRef.current = null;

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild only the cylinder mesh group when brand or capacity changes
  useEffect(() => {
    const cylinderRoot = cylinderRootRef.current;
    const renderer = rendererRef.current;
    const controls = controlsRef.current;
    if (!sceneReady || !cylinderRoot || !renderer || !controls) return;

    // Dispose previous cylinder assets safely
    for (const item of cylinderDisposablesRef.current) {
      try {
        item.dispose();
      } catch {
        // Ignore already disposed objects
      }
    }
    cylinderDisposablesRef.current = [];
    cylinderRoot.clear();

    const registerCylinderDisposable = <T extends { dispose: () => void }>(item: T): T => {
      cylinderDisposablesRef.current.push(item);
      return item;
    };

    if (rimLightRef.current) {
      rimLightRef.current.color.setHex(brandCfg.accentHex);
    }
    if (ringMatRef.current) {
      ringMatRef.current.color.setHex(brandCfg.accentHex);
    }

    const r = variantCfg.radius;
    const h = variantCfg.bodyHeight;
    const footHeight = 0.18;
    const domeHeight = r * 0.44;
    const straightHeight = Math.max(0.75, h - domeHeight * 1.4);

    // Lathe profile for steel pressure tank (bottom dome + straight cylinder + top dome + valve boss)
    const lathePoints: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = (i / 10) * (Math.PI / 2);
      const x = Math.sin(t) * r;
      const y = footHeight + (1 - Math.cos(t)) * (domeHeight * 0.72);
      lathePoints.push(new THREE.Vector2(x, y));
    }
    const straightStartY = footHeight + domeHeight * 0.72;
    const straightEndY = straightStartY + straightHeight;
    lathePoints.push(new THREE.Vector2(r, straightEndY));

    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * (Math.PI / 2);
      const x = Math.cos(t) * r;
      const y = straightEndY + Math.sin(t) * domeHeight;
      if (x >= 0.14) {
        lathePoints.push(new THREE.Vector2(x, y));
      }
    }
    const tankTopY = straightEndY + domeHeight;
    lathePoints.push(new THREE.Vector2(0.14, tankTopY));
    lathePoints.push(new THREE.Vector2(0.14, tankTopY + 0.08));
    lathePoints.push(new THREE.Vector2(0, tankTopY + 0.08));

    const labelTex = registerCylinderDisposable(
      createLabelTexture(brandCfg, variantCfg, renderer.capabilities.getMaxAnisotropy())
    );

    const tankGeo = registerCylinderDisposable(new THREE.LatheGeometry(lathePoints, 56));
    const tankMat = registerCylinderDisposable(
      new THREE.MeshStandardMaterial({
        color: brandCfg.bodyHex,
        roughness: selectedBrand === 'go-gas' && (selectedVariant === '12kg' || selectedVariant === '17kg') ? 0.24 : 0.34,
        metalness: selectedBrand === 'go-gas' && (selectedVariant === '12kg' || selectedVariant === '17kg') ? 0.18 : 0.55,
      })
    );
    const tankMesh = new THREE.Mesh(tankGeo, tankMat);
    tankMesh.castShadow = true;
    tankMesh.receiveShadow = true;
    cylinderRoot.add(tankMesh);

    const labelGeo = registerCylinderDisposable(
      new THREE.CylinderGeometry(r + 0.006, r + 0.006, straightHeight * 0.86, 56, 1, true)
    );
    const labelMat = registerCylinderDisposable(
      new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.38,
        metalness: 0.25,
      })
    );
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = (straightStartY + straightEndY) / 2;
    labelMesh.rotation.y = -Math.PI * 0.5;
    cylinderRoot.add(labelMesh);

    const footGeo = registerCylinderDisposable(
      new THREE.CylinderGeometry(r * 0.82, r * 0.88, footHeight + 0.08, 48, 1, true)
    );
    const darkMetalMat = registerCylinderDisposable(
      new THREE.MeshStandardMaterial({
        color: brandCfg.collarHex,
        roughness: 0.42,
        metalness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    const footMesh = new THREE.Mesh(footGeo, darkMetalMat);
    footMesh.position.y = (footHeight + 0.08) / 2;
    footMesh.castShadow = true;
    cylinderRoot.add(footMesh);

    const footLipGeo = registerCylinderDisposable(new THREE.TorusGeometry(r * 0.88, 0.025, 12, 48));
    const footLip = new THREE.Mesh(footLipGeo, darkMetalMat);
    footLip.rotation.x = Math.PI / 2;
    footLip.position.y = 0.025;
    cylinderRoot.add(footLip);

    const collarRadius = r * 0.56;
    const collarBaseY = tankTopY - domeHeight * 0.22;
    const collarTopY = tankTopY + 0.34;
    const collarRingGeo = registerCylinderDisposable(new THREE.TorusGeometry(collarRadius, 0.036, 14, 48));
    const collarRing = new THREE.Mesh(collarRingGeo, darkMetalMat);
    collarRing.rotation.x = Math.PI / 2;
    collarRing.position.y = collarTopY;
    collarRing.castShadow = true;
    cylinderRoot.add(collarRing);

    const strutGeo = registerCylinderDisposable(
      new THREE.CylinderGeometry(0.038, 0.045, collarTopY - collarBaseY, 16)
    );
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3 + Math.PI / 6;
      const strut = new THREE.Mesh(strutGeo, darkMetalMat);
      strut.position.set(
        Math.cos(angle) * collarRadius,
        (collarBaseY + collarTopY) / 2,
        Math.sin(angle) * collarRadius
      );
      strut.castShadow = true;
      cylinderRoot.add(strut);
    }

    const brassMat = registerCylinderDisposable(
      new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.22,
        metalness: 0.9,
      })
    );
    const valveStemGeo = registerCylinderDisposable(new THREE.CylinderGeometry(0.055, 0.068, 0.16, 20));
    const valveStem = new THREE.Mesh(valveStemGeo, brassMat);
    valveStem.position.y = tankTopY + 0.14;
    cylinderRoot.add(valveStem);

    const nozzleGeo = registerCylinderDisposable(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 16));
    const nozzle = new THREE.Mesh(nozzleGeo, brassMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(0.08, tankTopY + 0.16, 0);
    cylinderRoot.add(nozzle);

    if (variantCfg.valveType === 'LOT') {
      const wheelMat = registerCylinderDisposable(
        new THREE.MeshStandardMaterial({
          color: 0xdc2626,
          roughness: 0.35,
          metalness: 0.4,
        })
      );
      const wheelGeo = registerCylinderDisposable(new THREE.TorusGeometry(0.095, 0.018, 12, 24));
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = tankTopY + 0.25;
      cylinderRoot.add(wheel);

      const lotPort = new THREE.Mesh(nozzleGeo, brassMat);
      lotPort.rotation.z = Math.PI / 2;
      lotPort.position.set(-0.08, tankTopY + 0.17, 0);
      cylinderRoot.add(lotPort);
    } else {
      const capMat = registerCylinderDisposable(
        new THREE.MeshStandardMaterial({
          color: brandCfg.accentHex,
          roughness: 0.35,
          metalness: 0.2,
        })
      );
      const capGeo = registerCylinderDisposable(new THREE.CylinderGeometry(0.072, 0.078, 0.09, 24));
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = tankTopY + 0.22;
      cylinderRoot.add(cap);
    }

    const midY = (collarTopY + 0.1) * 0.5;
    controls.target.set(0, midY, 0);
    controls.update();
  }, [sceneReady, selectedBrand, selectedVariant, brandCfg, variantCfg]);

  return (
    <section
      id="cylinder-3d-studio"
      className="py-14 md:py-20 bg-slate-950 text-white relative overflow-hidden border-t border-slate-900"
    >
      {/* Subtle Ambient Industrial Glow */}
      <div className="absolute -top-40 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
              <Box className="w-4 h-4" />
              <span>
                {isKn
                  ? '3D ಕಮರ್ಷಿಯಲ್ ಸಿಲಿಂಡರ್ ಇನ್‌ಸ್ಪೆಕ್ಟರ್'
                  : 'Interactive 3D Cylinder Studio'}
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              {isKn
                ? 'ನಿಮ್ಮ ವ್ಯಾಪಾರಕ್ಕೆ ಸೂಕ್ತವಾದ 3D ಸಿಲಿಂಡರ್ ಪರಿಶೀಲಿಸಿ'
                : 'Inspect Every Commercial Variant in 3D'}
            </h2>
            <p className="text-slate-400 text-sm md:text-base mt-2 max-w-2xl">
              {isKn
                ? '12 KG, 15 KG, 17 KG, 19.2 KG ಮತ್ತು 33 KG LOT ಸಿಲಿಂಡರ್‌ಗಳನ್ನು 360° ತಿರುಗಿಸಿ ನೋಡಿ. (45 KG / 47.5 KG ಪೂರೈಕೆ ಲಭ್ಯವಿಲ್ಲ).'
                : 'Rotate and zoom across all 5 official sizes (12 KG, 15 KG, 17 KG, 19.2 KG & 33 KG LOT). Switch brands in real time.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{autoRotate ? (isKn ? 'ವಿರಾಮ' : 'Pause Spin') : (isKn ? 'ತಿರುಗಿಸಿ' : 'Auto Spin')}</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              <span>{isKn ? 'ರೀಸೆಟ್' : 'Reset View'}</span>
            </button>
          </div>
        </div>

        {/* Main Two-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Interactive 3D Viewport */}
          <div className="lg:col-span-7 bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl relative overflow-hidden min-h-[380px] sm:min-h-[450px] flex flex-col justify-between shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-sm z-10">
              <div className="flex items-center gap-2.5">
                <Flame
                  className={`w-4 h-4 ${
                    selectedBrand === 'go-gas'
                      ? 'text-emerald-400'
                      : selectedBrand === 'power-gas'
                      ? 'text-blue-400'
                      : 'text-orange-400'
                  }`}
                />
                <span className="text-sm font-bold text-white">
                  {brandCfg.name} — {variantCfg.label}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {isKn ? 'ಡ್ರ್ಯಾಗ್ ಮಾಡಿ ತಿರುಗಿಸಿ' : 'Drag to Rotate • Scroll to Zoom'}
              </span>
            </div>

            {webglError ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-24 h-36 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-slate-700 flex flex-col items-center justify-center mb-4 shadow-lg">
                  <span className="text-xs font-black uppercase text-slate-400">{brandCfg.name}</span>
                  <span className="text-xl font-black text-white mt-1">{variantCfg.label}</span>
                  <span className="text-[10px] font-bold text-amber-400 mt-1">{variantCfg.valveType}</span>
                </div>
                <p className="text-sm font-bold text-slate-200">{brandCfg.name} {variantCfg.label}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {isKn ? variantCfg.useCaseKn : variantCfg.useCase}
                </p>
              </div>
            ) : (
              <div
                ref={containerRef}
                className="w-full h-[340px] sm:h-[400px] cursor-grab active:cursor-grabbing"
                aria-label={`Interactive 3D view of ${brandCfg.name} ${variantCfg.label} commercial cylinder`}
              />
            )}

            <div className="px-5 py-3 border-t border-slate-800/80 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                {isKn ? 'ವಾಲ್ವ್:' : 'Valve:'}{' '}
                <strong className="text-slate-200">
                  {variantCfg.valveType === 'LOT'
                    ? 'Dual Liquid Off-Take (LOT)'
                    : 'Vapour Off-Take (VOT)'}
                </strong>
              </span>
              <span>
                {isKn ? 'ಖಾಲಿ ಸಿಲಿಂಡರ್ ತೂಕ:' : 'Tare Weight:'}{' '}
                <strong className="text-slate-200">{variantCfg.tareWeight}</strong>
              </span>
            </div>
          </div>

          {/* Right: Configuration & Direct Booking Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="space-y-6">
              {/* Step 1: Agency Selection (Go Gas -> Power Gas -> Bharat Gas) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                  {isKn ? '1. ಏಜೆನ್ಸಿ ಆಯ್ಕೆ ಮಾಡಿ' : '1. Select Authorized Brand'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['go-gas', 'power-gas', 'bharat-gas'] as BrandKey[]).map((key) => {
                    const b = BRANDS[key];
                    const active = selectedBrand === key;
                    const activeClasses =
                      key === 'go-gas'
                        ? 'bg-emerald-600/20 border-emerald-500 text-white'
                        : key === 'power-gas'
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-orange-600/20 border-orange-500 text-white';

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectBrand(key)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? activeClasses
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="text-sm font-bold">{b.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                          {key === 'go-gas'
                            ? isKn ? 'ಶಿಫಾರಸು' : 'Recommended'
                            : key === 'power-gas'
                            ? isKn ? 'ಜನಪ್ರಿಯ' : 'Popular Choice'
                            : isKn ? 'ಪ್ರಮಾಣಿತ' : 'Standard'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Capacity Selection (Strictly 5 Official Sizes) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400">
                    {isKn ? '2. ಸಿಲಿಂಡರ್ ಸಾಮರ್ಥ್ಯ ಆಯ್ಕೆ' : '2. Select Cylinder Capacity'}
                  </label>
                  {selectedBrand === 'bharat-gas' && (
                    <span className="text-[11px] text-orange-400 font-semibold">
                      19.2 KG & 33 KG LOT Only
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {VARIANTS.map((v) => {
                    const supported = brandCfg.supportedVariants.includes(v.id);
                    const active = selectedVariant === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!supported}
                        onClick={() => setSelectedVariant(v.id)}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold transition-all ${
                          !supported
                            ? 'bg-slate-950/30 border-slate-800/60 text-slate-600 cursor-not-allowed opacity-50'
                            : active
                            ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md cursor-pointer'
                            : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600 cursor-pointer'
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Specification Summary */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    {isKn ? brandCfg.badgeKn : brandCfg.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{variantCfg.valveType} Fitting</span>
                </div>
                <p className="text-sm font-semibold text-white">
                  {isKn ? brandCfg.taglineKn : brandCfg.tagline}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <strong className="text-slate-300">{isKn ? 'ಉತ್ತಮ ಬಳಕೆ:' : 'Best Suited For:'}</strong>{' '}
                  {isKn ? variantCfg.useCaseKn : variantCfg.useCase}
                </p>
                <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
                  <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {isKn
                      ? 'ಗಮನಿಸಿ: 45 KG / 47.5 KG ಸಿಲಿಂಡರ್‌ಗಳು ನಮ್ಮಲ್ಲಿ ಲಭ್ಯವಿರುವುದಿಲ್ಲ.'
                      : 'Note: 45 KG / 47.5 KG cylinders are not supplied.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons (Zero Login) */}
            <div className="space-y-3 pt-2">
              <Link
                to="/booking"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-colors shadow-lg"
              >
                <span>
                  {isKn
                    ? `${brandCfg.name} (${variantCfg.label}) ಆನ್‌ಲೈನ್ ಬುಕ್ ಮಾಡಿ`
                    : `Book ${brandCfg.name} ${variantCfg.label} Now`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="flex items-center justify-between gap-3">
                <Link
                  to="/calculator"
                  className="flex-1 text-center py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700"
                >
                  {isKn ? 'ದರ ಅಂದಾಜಿಸಿ' : 'Estimate Quote'}
                </Link>
                <Link
                  to="/safety"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isKn ? 'ಸುರಕ್ಷತಾ ಮಾಹಿತಿ' : 'Safety Guide'}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
