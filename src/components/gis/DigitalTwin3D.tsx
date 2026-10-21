import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useApp } from '../../context/AppContext';
import { Box, Eye, Layers, RotateCcw, Play, Pause, Thermometer, Droplets, Shield } from 'lucide-react';

export const DigitalTwin3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { sectors, setIs3DMode, setSelectedSector } = useApp();

  const [isRotating, setIsRotating] = useState(true);
  const [activeLayer, setActiveLayer] = useState<'heat' | 'flood' | 'all'>('heat');
  const [cameraPreset, setCameraPreset] = useState<'aerial' | 'downtown' | 'river'>('aerial');
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);

  // Mutable refs for animation loop
  const animFrameId = useRef<number>(0);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cityGroupRef = useRef<THREE.Group | null>(null);
  const waterMeshRef = useRef<THREE.Mesh | null>(null);
  const vehicleGroupRef = useRef<THREE.Group | null>(null);

  // Pre-allocated math helpers outside render loop
  const _targetCamPos = useRef(new THREE.Vector3(0, 45, 65));
  const _targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const _currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (!containerRef.current) return;
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Scene & Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090d16);
    scene.fog = new THREE.FogExp2(0x090d16, 0.012);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 400);
    camera.position.set(0, 45, 65);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer with PBR color pipeline
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // 4. Lighting Rig (Warm Key Light, Cool Hemisphere Fill)
    const keyLight = new THREE.DirectionalLight(0xfff3d6, 2.2);
    keyLight.position.set(40, 60, 30);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 150;
    keyLight.shadow.camera.left = -40;
    keyLight.shadow.camera.right = 40;
    keyLight.shadow.camera.top = 40;
    keyLight.shadow.camera.bottom = -40;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 1.2);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 0.8);
    rimLight.position.set(-30, 25, -40);
    scene.add(rimLight);

    // 5. Ground Terrain & Contact Floor
    const groundGeo = new THREE.PlaneGeometry(160, 160);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0c1322,
      roughness: 0.9,
      metalness: 0.1,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Ground Grid Lines
    const gridHelper = new THREE.GridHelper(140, 35, 0x1e293b, 0x0f172a);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // 6. Bow River 3D Corridor
    const riverGeo = new THREE.PlaneGeometry(24, 150, 32, 32);
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      opacity: 0.85,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    riverMesh.rotation.x = -Math.PI / 2;
    riverMesh.rotation.z = Math.PI / 6;
    riverMesh.position.set(-15, 0.05, 0);
    scene.add(riverMesh);
    waterMeshRef.current = riverMesh;

    // 7. Procedural Procedural 3-12 Part City Model Group
    const cityGroup = new THREE.Group();
    cityGroupRef.current = cityGroup;
    scene.add(cityGroup);

    // Procedural Building Generator
    const buildingColors = [
      new THREE.Color(0xef4444), // Critical Heat Core (Downtown)
      new THREE.Color(0xf97316), // Severe Heat
      new THREE.Color(0xeab308), // Elevated Risk
      new THREE.Color(0x06b6d4), // Cooling/Water Oasis
      new THREE.Color(0x10b981), // Green canopy/Low risk
      new THREE.Color(0x1e293b), // Structural dark
    ];

    const blockWidth = 5;
    const blockDepth = 5;

    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        // Skip river path
        const worldX = x * (blockWidth + 2.5);
        const worldZ = z * (blockDepth + 2.5);
        if (worldX > -25 && worldX < -5 && Math.abs(worldZ) < 60) continue;

        // Downtown center elevation
        const distFromCenter = Math.sqrt(worldX * worldX + worldZ * worldZ);
        const isCore = distFromCenter < 22;
        const bHeight = isCore ? 8 + Math.random() * 16 : 3 + Math.random() * 7;

        // Building Group (Composite 3-4 parts: Base Tower, Facade Bevel, Rooftop Mech Unit)
        const building = new THREE.Group();
        building.position.set(worldX, 0, worldZ);

        // Heat rating color
        const heatRating = isCore ? 0.85 : Math.max(0.2, 1 - distFromCenter / 50);
        const color = isCore
          ? buildingColors[0]
          : heatRating > 0.65
          ? buildingColors[1]
          : heatRating > 0.45
          ? buildingColors[2]
          : buildingColors[4];

        // Part 1: Main tower
        const towerGeo = new THREE.BoxGeometry(blockWidth, bHeight, blockDepth);
        towerGeo.translate(0, bHeight / 2, 0); // bottom-center pivot
        const towerMat = new THREE.MeshStandardMaterial({
          color: color,
          roughness: 0.35,
          metalness: 0.6,
          wireframe: false,
        });
        const towerMesh = new THREE.Mesh(towerGeo, towerMat);
        towerMesh.castShadow = true;
        towerMesh.receiveShadow = true;
        building.add(towerMesh);

        // Part 2: Rooftop Mech/HVAC Unit or Helipad
        const roofGeo = new THREE.BoxGeometry(blockWidth * 0.5, 1.2, blockDepth * 0.5);
        roofGeo.translate(0, bHeight + 0.6, 0);
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.2 });
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);
        roofMesh.castShadow = true;
        building.add(roofMesh);

        // Part 3: Soft Contact Shadow Base
        const shadowGeo = new THREE.PlaneGeometry(blockWidth + 1.2, blockDepth + 1.2);
        const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 });
        const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = 0.03;
        building.add(shadowMesh);

        cityGroup.add(building);
      }
    }

    // 8. Procedural Emergency Dispatch Vehicle
    const vehicleGroup = new THREE.Group();
    vehicleGroupRef.current = vehicleGroup;

    // Part 1: Vehicle Chassis
    const chassisGeo = new THREE.BoxGeometry(1.6, 1.0, 3.2);
    chassisGeo.translate(0, 0.7, 0);
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.8, roughness: 0.2 });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.castShadow = true;
    vehicleGroup.add(chassisMesh);

    // Part 2: Emergency Flasher Beacon
    const beaconGeo = new THREE.BoxGeometry(0.8, 0.25, 0.4);
    beaconGeo.translate(0, 1.35, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.0,
    });
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    vehicleGroup.add(beaconMesh);

    vehicleGroup.position.set(10, 0, -30);
    scene.add(vehicleGroup);

    // 9. Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 10. Animation Loop with Exponential Damping
    let clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Smooth camera interpolation
      if (cameraRef.current) {
        cameraRef.current.position.lerp(_targetCamPos.current, 0.05);
        _currentLookAt.current.lerp(_targetLookAt.current, 0.05);
        cameraRef.current.lookAt(_currentLookAt.current);
      }

      // City Gentle Rotation if active
      if (isRotating && cityGroupRef.current) {
        cityGroupRef.current.rotation.y += delta * 0.06;
      }

      // Water gentle wave shimmer
      if (waterMeshRef.current) {
        const mat = waterMeshRef.current.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.8 + Math.sin(time * 2.5) * 0.08;
      }

      // Vehicle route cruising
      if (vehicleGroupRef.current) {
        vehicleGroupRef.current.position.z += delta * 12;
        if (vehicleGroupRef.current.position.z > 50) {
          vehicleGroupRef.current.position.z = -50;
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, [isRotating]);

  // Handle Camera Presets
  const setPreset = (preset: 'aerial' | 'downtown' | 'river') => {
    setCameraPreset(preset);
    if (preset === 'aerial') {
      _targetCamPos.current.set(0, 50, 70);
      _targetLookAt.current.set(0, 0, 0);
    } else if (preset === 'downtown') {
      _targetCamPos.current.set(15, 20, 25);
      _targetLookAt.current.set(0, 5, 0);
    } else if (preset === 'river') {
      _targetCamPos.current.set(-35, 18, 30);
      _targetLookAt.current.set(-15, 0, 0);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[500px] flex-1 bg-[#090D16] border border-slate-800/80 rounded-xl overflow-hidden">
      {/* 3D WebGL Canvas Container */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Top Left Title Overlay */}
      <div className="absolute top-3 left-4 z-10 flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#090D16]/90 border border-slate-700/80 rounded-lg text-slate-300 shadow-xl">
          <Box className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold text-white text-xs">Digital Twin 3D Core</span>
          <span className="text-slate-500">|</span>
          <span className="text-[11px] font-mono text-cyan-300">PBR Studio Spatial Engine</span>
        </div>
      </div>

      {/* Top Right Exit 3D Mode */}
      <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
        <button
          onClick={() => setIs3DMode(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg text-xs shadow-lg transition-all"
        >
          <span>Return to 2D Map</span>
        </button>
      </div>

      {/* Unified Bottom Control Dock (Adheres strictly to threejs skill: <=15% height, center bottom, collapsible) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-2xl">
        <div className="flex justify-center -mb-2">
          <button
            onClick={() => setIsDockCollapsed(!isDockCollapsed)}
            className="px-3 py-1 bg-[#090D16] border border-slate-700/80 rounded-t-md text-[11px] text-slate-300 hover:text-white shadow-md"
          >
            {isDockCollapsed ? '▴ Show Spatial Controls' : '▾ Hide Controls'}
          </button>
        </div>

        {!isDockCollapsed && (
          <div className="p-3 bg-[#090D16]/95 border border-slate-700/80 rounded-xl shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            {/* Camera Presets */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-semibold text-[11px]">Camera:</span>
              <button
                onClick={() => setPreset('aerial')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                  cameraPreset === 'aerial' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                Aerial Orbit
              </button>
              <button
                onClick={() => setPreset('downtown')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                  cameraPreset === 'downtown' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                Downtown UHI
              </button>
              <button
                onClick={() => setPreset('river')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                  cameraPreset === 'river' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                River Plain
              </button>
            </div>

            {/* Rotation Toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsRotating(!isRotating)}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-[11px]"
              >
                {isRotating ? <Pause className="w-3 h-3 text-cyan-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
                <span>{isRotating ? 'Pause Orbit' : 'Resume Orbit'}</span>
              </button>
            </div>

            {/* Quick Sector Select */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Sector Focus:</span>
              <select
                onChange={(e) => {
                  const s = sectors.find((sec) => sec.id === e.target.value);
                  if (s) setSelectedSector(s);
                }}
                className="bg-slate-800 border border-slate-700 rounded px-2 py-0.5 text-xs text-white focus:outline-none"
              >
                {sectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name.split('/')[0]} ({s.riskScore} R)
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
