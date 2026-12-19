import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { 
  Compass, Eye, Layers, Sun, Moon, Sparkles, RotateCcw, 
  ChevronDown, ChevronUp, MapPin, DollarSign, Activity, Maximize2,
  TrendingUp, Building2, Radio
} from 'lucide-react';
import { LeadCRM } from '../types';

interface ThreeGlobalHubViewProps {
  leads: LeadCRM[];
  onNavigateToCRM?: () => void;
  onNavigateToDiscovery?: () => void;
  onSelectLead?: (lead: LeadCRM) => void;
}

// Pre-allocated scratch vectors at module scope to avoid GC spikes in render loop
const _vec3 = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

// Regional territory node definitions
interface TerritoryNode {
  id: string;
  name: string;
  city: string;
  country: string;
  color: number;
  emissiveColor: number;
  position: [number, number, number];
  leadsCount: number;
  dealValue: string;
  demandIndex: number;
}

const REGIONAL_TERRITORIES: TerritoryNode[] = [
  {
    id: 'dubai',
    name: 'Dubai Hub (GCC & MENA)',
    city: 'Dubai',
    country: 'United Arab Emirates',
    color: 0xd97706, // Amber Gold
    emissiveColor: 0xb45309,
    position: [14, 0, 8],
    leadsCount: 18,
    dealValue: '$285,000',
    demandIndex: 94
  },
  {
    id: 'london',
    name: 'London Outpost (UK & EMEA)',
    city: 'London',
    country: 'United Kingdom',
    color: 0x2563eb, // Royal Blue
    emissiveColor: 0x1d4ed8,
    position: [-13, 0, 10],
    leadsCount: 12,
    dealValue: '$190,000',
    demandIndex: 88
  },
  {
    id: 'sanfrancisco',
    name: 'San Francisco Node (US West)',
    city: 'San Francisco',
    country: 'United States',
    color: 0x059669, // Emerald
    emissiveColor: 0x047857,
    position: [-16, 0, -10],
    leadsCount: 24,
    dealValue: '$410,000',
    demandIndex: 96
  },
  {
    id: 'singapore',
    name: 'Singapore Gateway (APAC)',
    city: 'Singapore',
    country: 'Singapore',
    color: 0x7c3aed, // Violet
    emissiveColor: 0x6d28d9,
    position: [15, 0, -11],
    leadsCount: 14,
    dealValue: '$240,000',
    demandIndex: 91
  }
];

export default function ThreeGlobalHubView({
  leads,
  onNavigateToCRM,
  onNavigateToDiscovery,
  onSelectLead
}: ThreeGlobalHubViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  // UI State for floating bottom dock
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<TerritoryNode | null>(null);
  const [cameraPreset, setCameraPreset] = useState<'orbit' | 'top' | 'hq' | 'dubai' | 'london' | 'sf' | 'sg'>('orbit');
  const [explodedRatio, setExplodedRatio] = useState<number>(0);
  const [lightingPreset, setLightingPreset] = useState<'studio' | 'cyber' | 'day'>('studio');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // Mutable refs for Three.js scene objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const explodedRef = useRef<number>(0);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const cameraTargetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(24, 18, 26));
  const cameraLookTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 5, 0));
  const autoRotateRef = useRef<boolean>(true);
  const animatedGroupsRef = useRef<{
    ring1: THREE.Mesh;
    ring2: THREE.Mesh;
    beacon: THREE.Mesh;
    radar: THREE.Group;
    nodes: THREE.Group[];
    tiers: THREE.Group;
  } | null>(null);

  // Sync ref values
  useEffect(() => {
    explodedRef.current = explodedRatio;
  }, [explodedRatio]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Handle camera presets
  const applyCameraPreset = useCallback((preset: 'orbit' | 'top' | 'hq' | 'dubai' | 'london' | 'sf' | 'sg') => {
    setCameraPreset(preset);
    if (preset === 'orbit') {
      cameraTargetPosRef.current.set(24, 16, 26);
      cameraLookTargetRef.current.set(0, 4, 0);
      setSelectedNode(null);
    } else if (preset === 'top') {
      cameraTargetPosRef.current.set(0, 42, 1);
      cameraLookTargetRef.current.set(0, 0, 0);
      setSelectedNode(null);
    } else if (preset === 'hq') {
      cameraTargetPosRef.current.set(8, 9, 12);
      cameraLookTargetRef.current.set(0, 7, 0);
      setSelectedNode(null);
    } else if (preset === 'dubai') {
      cameraTargetPosRef.current.set(18, 8, 14);
      cameraLookTargetRef.current.set(14, 2, 8);
      setSelectedNode(REGIONAL_TERRITORIES[0]);
    } else if (preset === 'london') {
      cameraTargetPosRef.current.set(-10, 8, 16);
      cameraLookTargetRef.current.set(-13, 2, 10);
      setSelectedNode(REGIONAL_TERRITORIES[1]);
    } else if (preset === 'sf') {
      cameraTargetPosRef.current.set(-13, 8, -6);
      cameraLookTargetRef.current.set(-16, 2, -10);
      setSelectedNode(REGIONAL_TERRITORIES[2]);
    } else if (preset === 'sg') {
      cameraTargetPosRef.current.set(19, 8, -7);
      cameraLookTargetRef.current.set(15, 2, -11);
      setSelectedNode(REGIONAL_TERRITORIES[3]);
    }
  }, []);

  // Handle lighting preset changes
  useEffect(() => {
    if (!keyLightRef.current || !hemiLightRef.current || !sceneRef.current) return;
    if (lightingPreset === 'studio') {
      keyLightRef.current.color.setHex(0xfff7ed);
      keyLightRef.current.intensity = 2.4;
      hemiLightRef.current.color.setHex(0x38bdf8);
      hemiLightRef.current.groundColor.setHex(0x0f172a);
      hemiLightRef.current.intensity = 0.9;
      sceneRef.current.background = new THREE.Color(0x090d16);
      if (sceneRef.current.fog) (sceneRef.current.fog as THREE.FogExp2).color.setHex(0x090d16);
    } else if (lightingPreset === 'cyber') {
      keyLightRef.current.color.setHex(0xa855f7);
      keyLightRef.current.intensity = 3.0;
      hemiLightRef.current.color.setHex(0x06b6d4);
      hemiLightRef.current.groundColor.setHex(0x020617);
      hemiLightRef.current.intensity = 1.2;
      sceneRef.current.background = new THREE.Color(0x04060d);
      if (sceneRef.current.fog) (sceneRef.current.fog as THREE.FogExp2).color.setHex(0x04060d);
    } else {
      // Day
      keyLightRef.current.color.setHex(0xffffff);
      keyLightRef.current.intensity = 2.8;
      hemiLightRef.current.color.setHex(0x93c5fd);
      hemiLightRef.current.groundColor.setHex(0x1e293b);
      hemiLightRef.current.intensity = 1.4;
      sceneRef.current.background = new THREE.Color(0x0c1322);
      if (sceneRef.current.fog) (sceneRef.current.fog as THREE.FogExp2).color.setHex(0x0c1322);
    }
  }, [lightingPreset]);

  // Main Three.js Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Detect software WebGL guard
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || (window.innerHeight - 180);

    // 2. Setup Scene, Camera, & Renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.018);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 200);
    camera.position.set(24, 16, 26);
    camera.lookAt(0, 4, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false
    });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 3. Studio PBR Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    pmremGenerator.dispose();

    // 4. Lighting Rig
    // Warm Key Light with tight shadow bounds
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.4);
    keyLight.position.set(18, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 80;
      const d = 26;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    // Cool Hemisphere Fill Light
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.9);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    // 5. Procedural Textures (Grid Floor & Details)
    const createProceduralGridTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0b1120';
        ctx.fillRect(0, 0, 512, 512);

        // Major grid lines
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        for (let i = 0; i <= 512; i += 64) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i, 512);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i);
          ctx.lineTo(512, i);
          ctx.stroke();
        }

        // Concentric circuit rings
        ctx.strokeStyle = '#1e3a8a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(256, 256, 128, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(256, 256, 220, 0, Math.PI * 2);
        ctx.stroke();
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(8, 8);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return texture;
    };

    const gridTexture = createProceduralGridTexture();

    // 6. Ground Plane with Radial Contact Shadow & Decal Grid
    const groundGeo = new THREE.PlaneGeometry(120, 120);
    const groundMat = new THREE.MeshStandardMaterial({
      map: gridTexture,
      roughness: 0.85,
      metalness: 0.2
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    // Central radial contact shadow plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75
    });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.02; // prevent z-fighting
    scene.add(shadowMesh);

    // -------------------------------------------------------------
    // 7. COMPOSITE PROCEDURAL HERO MODEL: "Leadttiva Global HQ Hub"
    // Assembled as a THREE.Group of 10 distinct procedural parts
    // (Pivoted at bottom-center flush with ground, y = 0)
    // -------------------------------------------------------------
    const hubRoot = new THREE.Group();
    hubRoot.position.set(0, 0, 0);

    // Layer 1: Hexagonal Foundation Pedestal (Primary silhouette)
    const baseGeo = new THREE.CylinderGeometry(5.2, 5.8, 1.2, 6);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.85,
      roughness: 0.25
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = 0.6;
    baseMesh.castShadow = !isSoftwareGl;
    baseMesh.receiveShadow = !isSoftwareGl;
    hubRoot.add(baseMesh);

    // Layer 2: Glowing Foundation Trim Ring
    const baseTrimGeo = new THREE.TorusGeometry(5.3, 0.12, 16, 48);
    const baseTrimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      metalness: 0.9,
      roughness: 0.1
    });
    const baseTrim = new THREE.Mesh(baseTrimGeo, baseTrimMat);
    baseTrim.rotation.x = Math.PI / 2;
    baseTrim.position.y = 1.15;
    hubRoot.add(baseTrim);

    // Explodable Tier Container for structural separation
    const tierGroup = new THREE.Group();
    tierGroup.position.set(0, 0, 0);

    // Layer 3: Central Primary Data Tower (Tapered architectural column)
    const towerCoreGeo = new THREE.CylinderGeometry(2.4, 3.2, 6.5, 8);
    const towerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.35
    });
    const towerCore = new THREE.Mesh(towerCoreGeo, towerCoreMat);
    towerCore.position.y = 4.45;
    towerCore.castShadow = !isSoftwareGl;
    tierGroup.add(towerCore);

    // Layer 4: Vertical Solar Glass Fin Arrays (Accent detail)
    const finMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.15
    });
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const finGeo = new THREE.BoxGeometry(0.18, 5.5, 1.2);
      const fin = new THREE.Mesh(finGeo, finMat);
      fin.position.set(Math.cos(angle) * 3.1, 4.45, Math.sin(angle) * 3.1);
      fin.rotation.y = angle;
      fin.castShadow = !isSoftwareGl;
      tierGroup.add(fin);
    }

    // Layer 5: Panoramic Mezzanine Observation Deck (Secondary read)
    const deckGeo = new THREE.CylinderGeometry(4.4, 3.8, 1.0, 12);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.2
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.position.y = 7.7;
    deckMesh.castShadow = !isSoftwareGl;
    tierGroup.add(deckMesh);

    // Layer 6: Observation Glass Ring Band
    const glassBandGeo = new THREE.CylinderGeometry(4.42, 4.42, 0.45, 24);
    const glassBandMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.2,
      roughness: 0.1,
      metalness: 0.9
    });
    const glassBand = new THREE.Mesh(glassBandGeo, glassBandMat);
    glassBand.position.y = 7.7;
    tierGroup.add(glassBand);

    // Layer 7: Telecommunications Transmission Spire (Primary upper)
    const spireGeo = new THREE.ConeGeometry(0.8, 4.5, 8);
    const spireMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.95,
      roughness: 0.15
    });
    const spire = new THREE.ConeGeometry(0.6, 5.0, 8);
    const spireMesh = new THREE.Mesh(spire, spireMat);
    spireMesh.position.y = 10.7;
    spireMesh.castShadow = !isSoftwareGl;
    tierGroup.add(spireMesh);

    // Layer 8: Apex Status Beacon Tip (Accent detail)
    const beaconGeo = new THREE.SphereGeometry(0.4, 16, 16);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.5,
      roughness: 0.1,
      metalness: 0.5
    });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = 13.4;
    tierGroup.add(beacon);

    // Layer 9: Orbiting Holographic Gyro Data Ring 1
    const ring1Geo = new THREE.TorusGeometry(6.4, 0.14, 16, 64);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.5,
      metalness: 0.95,
      roughness: 0.1
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    ring1.position.y = 5.5;
    hubRoot.add(ring1);

    // Layer 10: Counter-Orbiting Gyro Data Ring 2
    const ring2Geo = new THREE.TorusGeometry(7.6, 0.12, 16, 64);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x4f46e5,
      emissiveIntensity: 1.2,
      metalness: 0.95,
      roughness: 0.1
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 4;
    ring2.position.y = 6.2;
    hubRoot.add(ring2);

    // Layer 11: Gimbaled Radar Dish Array on Tower Flank
    const radarGroup = new THREE.Group();
    radarGroup.position.set(2.8, 8.8, 0);
    const radarDishGeo = new THREE.SphereGeometry(0.9, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.4);
    const radarDishMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2,
      side: THREE.DoubleSide
    });
    const radarDish = new THREE.Mesh(radarDishGeo, radarDishMat);
    radarDish.rotation.x = Math.PI / 2;
    radarGroup.add(radarDish);
    const radarFeedGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8);
    const radarFeed = new THREE.Mesh(radarFeedGeo, baseMat);
    radarFeed.position.z = 0.4;
    radarFeed.rotation.x = Math.PI / 2;
    radarGroup.add(radarFeed);
    tierGroup.add(radarGroup);

    hubRoot.add(tierGroup);
    scene.add(hubRoot);

    // -------------------------------------------------------------
    // 8. REGIONAL TERRITORY SATELLITE NODES
    // 3-Part Procedural Satellite Stations for key markets
    // -------------------------------------------------------------
    const nodeGroups: THREE.Group[] = [];

    REGIONAL_TERRITORIES.forEach((territory) => {
      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(...territory.position);

      // Node Foundation Base (Octagonal Pad)
      const nBaseGeo = new THREE.CylinderGeometry(2.0, 2.3, 0.5, 8);
      const nBaseMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.8,
        roughness: 0.3
      });
      const nBase = new THREE.Mesh(nBaseGeo, nBaseMat);
      nBase.position.y = 0.25;
      nBase.castShadow = !isSoftwareGl;
      nBase.receiveShadow = !isSoftwareGl;
      nodeGroup.add(nBase);

      // Node Central Data Pillar
      const nPillarGeo = new THREE.CylinderGeometry(0.8, 1.1, 2.6, 8);
      const nPillarMat = new THREE.MeshStandardMaterial({
        color: territory.color,
        metalness: 0.75,
        roughness: 0.25
      });
      const nPillar = new THREE.Mesh(nPillarGeo, nPillarMat);
      nPillar.position.y = 1.8;
      nPillar.castShadow = !isSoftwareGl;
      nodeGroup.add(nPillar);

      // Node Emissive Crown / Beacon
      const nCrownGeo = new THREE.SphereGeometry(0.55, 16, 16);
      const nCrownMat = new THREE.MeshStandardMaterial({
        color: territory.color,
        emissive: territory.emissiveColor,
        emissiveIntensity: 2.2,
        metalness: 0.5,
        roughness: 0.1
      });
      const nCrown = new THREE.Mesh(nCrownGeo, nCrownMat);
      nCrown.position.y = 3.4;
      nodeGroup.add(nCrown);

      // Node Ground Target Ring Decal
      const ringGeo = new THREE.RingGeometry(2.4, 2.7, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: territory.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.03;
      nodeGroup.add(ringMesh);

      // Connecting energy path line from HQ to node
      const points = [
        new THREE.Vector3(0, 0.5, 0),
        new THREE.Vector3(territory.position[0] * 0.5, 1.8, territory.position[2] * 0.5),
        new THREE.Vector3(...territory.position)
      ];
      const curve = new THREE.QuadraticBezierCurve3(points[0], points[1], points[2]);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.06, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: territory.color,
        emissive: territory.emissiveColor,
        emissiveIntensity: 1.0,
        transparent: true,
        opacity: 0.7,
        metalness: 0.9,
        roughness: 0.2
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(tubeMesh);

      scene.add(nodeGroup);
      nodeGroups.push(nodeGroup);
    });

    animatedGroupsRef.current = {
      ring1,
      ring2,
      beacon,
      radar: radarGroup,
      nodes: nodeGroups,
      tiers: tierGroup
    };

    // -------------------------------------------------------------
    // 9. Interactive Pointer Drag / Orbit & Raycasting
    // -------------------------------------------------------------
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let sphericalTheta = Math.PI / 4;
    let sphericalPhi = Math.PI / 3;
    let sphericalRadius = 38;

    const onPointerDown = (e: MouseEvent) => {
      // Only drag if left click
      if (e.button === 0) {
        isDragging = true;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      sphericalTheta -= deltaX * 0.006;
      sphericalPhi = Math.max(0.15, Math.min(Math.PI / 2.05, sphericalPhi - deltaY * 0.006));

      if (autoRotateRef.current) {
        setAutoRotate(false);
      }

      // Update target pos
      cameraTargetPosRef.current.x = sphericalRadius * Math.sin(sphericalPhi) * Math.sin(sphericalTheta);
      cameraTargetPosRef.current.y = sphericalRadius * Math.cos(sphericalPhi);
      cameraTargetPosRef.current.z = sphericalRadius * Math.sin(sphericalPhi) * Math.cos(sphericalTheta);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      sphericalRadius = Math.max(10, Math.min(75, sphericalRadius + e.deltaY * 0.04));
      cameraTargetPosRef.current.x = sphericalRadius * Math.sin(sphericalPhi) * Math.sin(sphericalTheta);
      cameraTargetPosRef.current.y = sphericalRadius * Math.cos(sphericalPhi);
      cameraTargetPosRef.current.z = sphericalRadius * Math.sin(sphericalPhi) * Math.cos(sphericalTheta);
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    // 10. Lossless 60fps Animation Loop with Exponential Damping
    let frameId = 0;
    let clock = new THREE.Clock();

    function tick() {
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime();

      // Exponential damping for smooth camera glide (1 - Math.exp(-k * dt))
      const dampFactor = 1 - Math.exp(-4.5 * delta);
      camera.position.lerp(cameraTargetPosRef.current, dampFactor);
      _targetLook.lerp(cameraLookTargetRef.current, dampFactor);
      camera.lookAt(_targetLook);

      // Auto-rotation around scene center when active
      if (autoRotateRef.current && !isDragging) {
        sphericalTheta += 0.25 * delta;
        cameraTargetPosRef.current.x = sphericalRadius * Math.sin(sphericalPhi) * Math.sin(sphericalTheta);
        cameraTargetPosRef.current.z = sphericalRadius * Math.sin(sphericalPhi) * Math.cos(sphericalTheta);
      }

      // Procedural animations
      if (animatedGroupsRef.current) {
        const { ring1, ring2, beacon, radar, nodes, tiers } = animatedGroupsRef.current;
        ring1.rotation.z += 0.8 * delta;
        ring2.rotation.z -= 0.6 * delta;
        radar.rotation.y += 1.2 * delta;

        // Beacon glow oscillation
        const glow = 1.8 + Math.sin(time * 3.5) * 0.8;
        if (beacon.material instanceof THREE.MeshStandardMaterial) {
          beacon.material.emissiveIntensity = glow;
        }

        // Exploded view separation interpolation
        const targetExplodedY = explodedRef.current * 4.5;
        tiers.position.y = THREE.MathUtils.damp(tiers.position.y, targetExplodedY, 5, delta);

        // Hover bob on regional nodes
        nodes.forEach((n, idx) => {
          const bob = Math.sin(time * 2 + idx) * 0.12;
          n.children[2].position.y = 3.4 + bob; // bob the crown
        });
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        // Pace loop on software WebGL
        frameId = window.setTimeout(tick, 50);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    // 11. Handle Window Resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || (window.innerHeight - 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 12. Cleanup on Unmount
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);

      // Deep disposal of geometries & materials
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
      gridTexture.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (dom && dom.parentNode) {
        dom.parentNode.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[calc(100vh-140px)] min-h-[620px] bg-[#090d16] rounded-2xl overflow-hidden border-2 border-black dark:border-zinc-800 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.05)]">
      
      {/* 3D WebGL Canvas Stable Ref Container */}
      <div 
        ref={mountRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing select-none" 
      />

      {/* Top Spec & Badge Bar (Unobtrusive) */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-3 pointer-events-none">
        <div className="bg-black/90 dark:bg-zinc-900/90 text-white border-2 border-black dark:border-zinc-700 px-3.5 py-2 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2.5 pointer-events-auto">
          <div className="w-3 h-3 rounded-full bg-cyan-400" />
          <span className="font-mono font-black text-xs uppercase tracking-wider">
            Leadttiva 3D Matrix Hub
          </span>
          <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/40">
            WebGL PBR Studio
          </span>
        </div>

        {selectedNode && (
          <div className="bg-white dark:bg-zinc-900 border-2 border-black dark:border-zinc-700 text-black dark:text-white px-3 py-1.5 rounded-xl shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2 pointer-events-auto text-xs font-mono font-bold animate-fadeIn">
            <MapPin className="w-3.5 h-3.5 text-amber-500" />
            <span>Focused: {selectedNode.name}</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-1">
              {selectedNode.dealValue}
            </span>
          </div>
        )}
      </div>

      {/* Top Right Quick Actions */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={() => setAutoRotate(!autoRotate)}
          className={`px-3 py-2 rounded-xl border-2 border-black dark:border-zinc-700 font-mono text-xs font-black transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1.5 cursor-pointer ${
            autoRotate 
              ? 'bg-cyan-500 text-black' 
              : 'bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
          }`}
          title="Toggle smooth auto-rotation"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          <span>{autoRotate ? 'Orbiting' : 'Paused'}</span>
        </button>

        <button
          type="button"
          onClick={() => applyCameraPreset('orbit')}
          className="bg-zinc-900 hover:bg-zinc-800 text-white border-2 border-black dark:border-zinc-700 px-3 py-2 rounded-xl font-mono text-xs font-bold transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] cursor-pointer"
          title="Reset Camera"
        >
          Reset View
        </button>
      </div>

      {/* Selected Territory Details Card (Pops up when a node is active) */}
      {selectedNode && (
        <div className="absolute top-18 right-4 z-10 w-80 bg-zinc-950/95 text-white border-2 border-black dark:border-zinc-700 p-4 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-3 font-sans">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400">Territory Station</span>
              <h3 className="font-bold text-sm text-cyan-300">{selectedNode.name}</h3>
            </div>
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: `#${selectedNode.color.toString(16)}` }} />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Total Pipeline</span>
              <span className="text-emerald-400 font-black text-sm">{selectedNode.dealValue}</span>
            </div>
            <div className="bg-zinc-900/90 p-2 rounded-lg border border-zinc-800">
              <span className="text-[10px] text-zinc-400 block">Demand Index</span>
              <span className="text-amber-400 font-black text-sm">{selectedNode.demandIndex}/100</span>
            </div>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed">
            High volume of digital migration contracts in {selectedNode.city}. Top target sectors include real estate portals and cloud logistic workflows.
          </p>

          <div className="flex gap-2 pt-1">
            {onNavigateToCRM && (
              <button
                type="button"
                onClick={onNavigateToCRM}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-black py-2 rounded-xl transition-all border border-cyan-400 text-center cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              >
                View in CRM
              </button>
            )}
            {onNavigateToDiscovery && (
              <button
                type="button"
                onClick={onNavigateToDiscovery}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono text-xs font-black py-2 rounded-xl transition-all border border-zinc-600 text-center cursor-pointer"
              >
                Scan Leads
              </button>
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------------------------
          ERGONOMIC COLLAPSIBLE BOTTOM CONTROL DOCK (Zero Viewport Occlusion)
          Pinned to bottom center; <= 15% viewport footprint; solid/rgba surfaces
          ------------------------------------------------------------- */}
      <div 
        className={`absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-4xl transition-all duration-300 ease-in-out ${
          isDockCollapsed ? 'translate-y-[calc(100%-42px)]' : 'translate-y-0'
        }`}
      >
        {/* Toggle Collapse Header Pill */}
        <div className="flex justify-center -mb-2 relative z-30">
          <button
            type="button"
            onClick={() => setIsDockCollapsed(!isDockCollapsed)}
            className="bg-black dark:bg-zinc-900 text-white border-2 border-black dark:border-zinc-700 px-4 py-1 rounded-full font-mono text-[11px] font-black flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-zinc-800 transition-all cursor-pointer"
          >
            {isDockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
                <span>Show 3D Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hide Controls (Zen Mode)</span>
              </>
            )}
          </button>
        </div>

        {/* Dock Controls Body Container (Solid surface, no backdrop-filter) */}
        <div className="bg-[#0b1120] text-white border-3 border-black dark:border-zinc-700 rounded-2xl p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] space-y-3">
          
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            {/* Camera Views Selector */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold mr-1">
                Camera:
              </span>
              <button
                type="button"
                onClick={() => applyCameraPreset('orbit')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'orbit' 
                    ? 'bg-cyan-600 text-white border-cyan-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Global Orbit
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset('hq')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'hq' 
                    ? 'bg-cyan-600 text-white border-cyan-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                HQ Core
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset('dubai')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'dubai' 
                    ? 'bg-amber-600 text-white border-amber-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Dubai
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset('london')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'london' 
                    ? 'bg-blue-600 text-white border-blue-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                London
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset('sf')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'sf' 
                    ? 'bg-emerald-600 text-white border-emerald-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                San Francisco
              </button>
              <button
                type="button"
                onClick={() => applyCameraPreset('sg')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  cameraPreset === 'sg' 
                    ? 'bg-purple-600 text-white border-purple-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Singapore
              </button>
            </div>

            {/* Lighting Mode Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 font-bold mr-1">
                Lighting:
              </span>
              <button
                type="button"
                onClick={() => setLightingPreset('studio')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  lightingPreset === 'studio' 
                    ? 'bg-zinc-200 text-black border-white' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Studio PBR
              </button>
              <button
                type="button"
                onClick={() => setLightingPreset('cyber')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  lightingPreset === 'cyber' 
                    ? 'bg-purple-600 text-white border-purple-400' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Cyber Matrix
              </button>
              <button
                type="button"
                onClick={() => setLightingPreset('day')}
                className={`px-2.5 py-1.5 rounded-lg font-mono text-xs font-bold border transition-all cursor-pointer ${
                  lightingPreset === 'day' 
                    ? 'bg-amber-500 text-black border-amber-300' 
                    : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                Solar Noon
              </button>
            </div>

          </div>

          {/* Exploded View Slider Row */}
          <div className="flex items-center gap-4 pt-1 border-t border-zinc-800/80">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 whitespace-nowrap min-w-36">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Exploded HQ Layers:</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={explodedRatio}
              onChange={(e) => setExplodedRatio(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
            />
            <span className="font-mono text-xs font-bold text-cyan-400 w-12 text-right">
              {Math.round(explodedRatio * 100)}%
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}
