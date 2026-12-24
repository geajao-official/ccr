import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMPUS_LANDMARKS,
  CampusLandmark,
  TimeOfDayPreset,
} from '../campus/data';
import { createCampusMaterials } from '../campus/materials';
import { buildCampusBuildings } from '../campus/buildings';
import { buildCampusEnvironment } from '../campus/environment';

export interface CameraTelemetry {
  x: number;
  z: number;
  yaw: number;
}

export interface ScreenPin {
  id: string;
  shortName: string;
  accentColor: string;
  x: number;
  y: number;
  visible: boolean;
}

interface CampusCanvasProps {
  selectedLandmarkId: string | null;
  activePresetId: string;
  presetVersion: number;
  timeOfDay: TimeOfDayPreset;
  walkMode: boolean;
  autoOrbit: boolean;
  showLabels: boolean;
  onSelectLandmark: (landmark: CampusLandmark | null) => void;
  onCameraTelemetry: (t: CameraTelemetry) => void;
  onPinsUpdate: (pins: ScreenPin[]) => void;
}

interface LightingConfig {
  sky: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  exposure: number;
  windowGlow: number;
  lampGlow: number;
  pointLightIntensity: number;
}

const LIGHTING_PRESETS: Record<TimeOfDayPreset, LightingConfig> = {
  morning: {
    sky: 0xcfe2f2,
    fogDensity: 0.0021,
    sunColor: 0xffe4bc,
    sunIntensity: 2.35,
    sunPos: [145, 78, 95],
    hemiSky: 0x9ec8f0,
    hemiGround: 0x5c6848,
    hemiIntensity: 0.85,
    rimColor: 0xc8e0ff,
    rimIntensity: 0.45,
    exposure: 1.08,
    windowGlow: 0.0,
    lampGlow: 0.15,
    pointLightIntensity: 0,
  },
  midday: {
    sky: 0xbdd8f0,
    fogDensity: 0.0018,
    sunColor: 0xfff5e4,
    sunIntensity: 2.65,
    sunPos: [65, 160, 88],
    hemiSky: 0xb0d4f5,
    hemiGround: 0x62734e,
    hemiIntensity: 0.95,
    rimColor: 0xd9ecff,
    rimIntensity: 0.4,
    exposure: 1.1,
    windowGlow: 0.0,
    lampGlow: 0.0,
    pointLightIntensity: 0,
  },
  golden: {
    sky: 0xe6b58f,
    fogDensity: 0.0026,
    sunColor: 0xffa863,
    sunIntensity: 2.5,
    sunPos: [-165, 42, 65],
    hemiSky: 0xdca58d,
    hemiGround: 0x4b4232,
    hemiIntensity: 0.72,
    rimColor: 0x8ea9d8,
    rimIntensity: 0.55,
    exposure: 1.06,
    windowGlow: 0.48,
    lampGlow: 0.85,
    pointLightIntensity: 24,
  },
  evening: {
    sky: 0x1b263b,
    fogDensity: 0.0031,
    sunColor: 0x8fb0e0,
    sunIntensity: 0.72,
    sunPos: [-95, 110, -80],
    hemiSky: 0x2c4268,
    hemiGround: 0x1c211d,
    hemiIntensity: 0.65,
    rimColor: 0x5c7da8,
    rimIntensity: 0.4,
    exposure: 1.02,
    windowGlow: 1.65,
    lampGlow: 2.6,
    pointLightIntensity: 85,
  },
};

// Module-scope scratch math objects (zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export default function CampusCanvas({
  selectedLandmarkId,
  activePresetId,
  presetVersion,
  timeOfDay,
  walkMode,
  autoOrbit,
  showLabels,
  onSelectLandmark,
  onCameraTelemetry,
  onPinsUpdate,
}: CampusCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  // Refs synced from props so React updates never re-create WebGLRenderer
  const callbacksRef = useRef({
    onSelectLandmark,
    onCameraTelemetry,
    onPinsUpdate,
  });
  callbacksRef.current = { onSelectLandmark, onCameraTelemetry, onPinsUpdate };

  const stateRef = useRef({
    selectedLandmarkId,
    timeOfDay,
    walkMode,
    autoOrbit,
    showLabels,
    targetCamPos: new THREE.Vector3(-42, 162, 164),
    targetLookAt: new THREE.Vector3(0, 0, 2),
    isTransitioning: false,
    walkYaw: 0,
    walkPitch: -0.04,
    keys: new Set<string>(),
    lastPresetKey: '',
    prevWalkMode: false,
  });

  stateRef.current.selectedLandmarkId = selectedLandmarkId;
  stateRef.current.timeOfDay = timeOfDay;
  stateRef.current.walkMode = walkMode;
  stateRef.current.autoOrbit = autoOrbit;
  stateRef.current.showLabels = showLabels;

  // Trigger camera transition whenever preset changes
  useEffect(() => {
    const key = `${activePresetId}:${presetVersion}:${walkMode ? 'walk' : 'orbit'}`;
    if (key === stateRef.current.lastPresetKey) return;
    stateRef.current.lastPresetKey = key;

    const lm =
      CAMPUS_LANDMARKS.find((l) => l.id === activePresetId) ??
      CAMPUS_LANDMARKS[0];

    if (walkMode) {
      stateRef.current.targetCamPos.set(lm.walkPos.x, lm.walkPos.y, lm.walkPos.z);
      stateRef.current.targetLookAt.set(
        lm.walkLookAt.x,
        lm.walkLookAt.y,
        lm.walkLookAt.z
      );
      const dx = lm.walkLookAt.x - lm.walkPos.x;
      const dz = lm.walkLookAt.z - lm.walkPos.z;
      const dy = lm.walkLookAt.y - lm.walkPos.y;
      stateRef.current.walkYaw = Math.atan2(-dx, -dz);
      stateRef.current.walkPitch = THREE.MathUtils.clamp(
        Math.atan2(dy, Math.hypot(dx, dz)),
        -0.45,
        0.55
      );
    } else {
      stateRef.current.targetCamPos.set(
        lm.cameraPos.x,
        lm.cameraPos.y,
        lm.cameraPos.z
      );
      stateRef.current.targetLookAt.set(
        lm.cameraTarget.x,
        lm.cameraTarget.y,
        lm.cameraTarget.z
      );
    }
    stateRef.current.isTransitioning = true;
    stateRef.current.prevWalkMode = walkMode;
  }, [activePresetId, presetVersion, walkMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_PRESETS.morning.exposure;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      handleContextRestored
    );

    const scene = new THREE.Scene();
    const initLight = LIGHTING_PRESETS[stateRef.current.timeOfDay];
    scene.background = new THREE.Color(initLight.sky);
    scene.fog = new THREE.FogExp2(initLight.sky, initLight.fogDensity);

    // Mandatory studio environment reflection map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.4, 950);
    camera.position.set(-42, 162, 164);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 12;
    controls.maxDistance = 300;
    controls.target.set(0, 0, 2);
    controls.update();

    controls.addEventListener('start', () => {
      stateRef.current.isTransitioning = false;
    });

    // 3-Point Warm/Cool Lighting Rig
    const hemi = new THREE.HemisphereLight(
      initLight.hemiSky,
      initLight.hemiGround,
      initLight.hemiIntensity
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      initLight.sunColor,
      initLight.sunIntensity
    );
    sun.position.set(...initLight.sunPos);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -145;
    sun.shadow.camera.right = 145;
    sun.shadow.camera.top = 135;
    sun.shadow.camera.bottom = -135;
    sun.shadow.camera.near = 20;
    sun.shadow.camera.far = 420;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(
      initLight.rimColor,
      initLight.rimIntensity
    );
    rim.position.set(120, 65, -140);
    scene.add(rim);

    // Evening accent point lights (Main Gate, Academic Block Clock Tower, Mosque, Roundabout)
    const accentLights: THREE.PointLight[] = [
      new THREE.PointLight(0xffcb82, 0, 65, 1.4),
      new THREE.PointLight(0xffd28c, 0, 52, 1.5),
      new THREE.PointLight(0xc9f0dc, 0, 48, 1.5),
      new THREE.PointLight(0xffc97d, 0, 42, 1.6),
    ];
    accentLights[0].position.set(-2, 15, -45); // New Academic
    accentLights[1].position.set(-108, 9, 24); // Main Gate
    accentLights[2].position.set(18.5, 12, 2); // Mosque
    accentLights[3].position.set(-2, 14, 51); // 3-Storey H-Houses
    accentLights.forEach((l) => scene.add(l));

    // Build Procedural Materials, Buildings & Environment
    const mats = createCampusMaterials(renderer, isSoftwareGl);
    const buildings = buildCampusBuildings(mats);
    const env = buildCampusEnvironment(mats);

    scene.add(env.group);
    scene.add(buildings.group);

    // Highlight beacon ring shown beneath currently selected landmark
    const highlightRingGeo = new THREE.RingGeometry(4.2, 5.1, 40);
    highlightRingGeo.rotateX(-Math.PI / 2);
    const highlightRingMat = new THREE.MeshBasicMaterial({
      color: 0xe87222,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const highlightRing = new THREE.Mesh(highlightRingGeo, highlightRingMat);
    highlightRing.position.y = 0.22;
    highlightRing.visible = false;
    scene.add(highlightRing);

    const hitProxies = [...buildings.hitProxies, ...env.hitProxies];
    hitProxies.forEach((p) => scene.add(p));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting setup (strictly layer 1 invisible proxy boxes)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const ndc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let isDraggingWalk = false;
    let lastWalkPointer = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (stateRef.current.walkMode) {
        isDraggingWalk = true;
        lastWalkPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.walkMode && isDraggingWalk) {
        const dx = e.clientX - lastWalkPointer.x;
        const dy = e.clientY - lastWalkPointer.y;
        lastWalkPointer = { x: e.clientX, y: e.clientY };
        stateRef.current.walkYaw -= dx * 0.0045;
        stateRef.current.walkPitch = THREE.MathUtils.clamp(
          stateRef.current.walkPitch - dy * 0.0035,
          -0.55,
          0.6
        );
        stateRef.current.isTransitioning = false;
        return;
      }

      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      renderer.domElement.style.cursor =
        hits.length > 0 ? 'pointer' : stateRef.current.walkMode ? 'grab' : 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      isDraggingWalk = false;
      const moved = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (moved > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.landmarkId as string;
        const lm = CAMPUS_LANDMARKS.find((l) => l.id === id) ?? null;
        if (lm) {
          callbacksRef.current.onSelectLandmark(lm);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      stateRef.current.keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.code);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Fountain particle life tracker
    const pAttr = env.fountainParticles.geometry.attributes
      .position as THREE.BufferAttribute;
    const pCount = pAttr.count;
    const pAge = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) pAge[i] = (i / pCount) * 1.4;

    // Animation loop state
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastUiBroadcast = 0;
    const skyColorTarget = new THREE.Color();
    const sunColorTarget = new THREE.Color();
    const hemiSkyTarget = new THREE.Color();
    const hemiGroundTarget = new THREE.Color();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(dt: number) {
      elapsed += dt;
      const st = stateRef.current;

      // 1. Smoothly blend Time-of-Day atmosphere
      const lp = LIGHTING_PRESETS[st.timeOfDay];
      const lFactor = 1 - Math.exp(-3.2 * dt);
      skyColorTarget.setHex(lp.sky);
      sunColorTarget.setHex(lp.sunColor);
      hemiSkyTarget.setHex(lp.hemiSky);
      hemiGroundTarget.setHex(lp.hemiGround);

      (scene.background as THREE.Color).lerp(skyColorTarget, lFactor);
      const fog = scene.fog as THREE.FogExp2;
      fog.color.lerp(skyColorTarget, lFactor);
      fog.density = THREE.MathUtils.lerp(fog.density, lp.fogDensity, lFactor);

      sun.color.lerp(sunColorTarget, lFactor);
      sun.intensity = THREE.MathUtils.lerp(sun.intensity, lp.sunIntensity, lFactor);
      sun.position.x = THREE.MathUtils.lerp(sun.position.x, lp.sunPos[0], lFactor);
      sun.position.y = THREE.MathUtils.lerp(sun.position.y, lp.sunPos[1], lFactor);
      sun.position.z = THREE.MathUtils.lerp(sun.position.z, lp.sunPos[2], lFactor);

      hemi.color.lerp(hemiSkyTarget, lFactor);
      hemi.groundColor.lerp(hemiGroundTarget, lFactor);
      hemi.intensity = THREE.MathUtils.lerp(hemi.intensity, lp.hemiIntensity, lFactor);
      rim.intensity = THREE.MathUtils.lerp(rim.intensity, lp.rimIntensity, lFactor);
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        renderer.toneMappingExposure,
        lp.exposure,
        lFactor
      );

      mats.windowGlow.emissiveIntensity = THREE.MathUtils.lerp(
        mats.windowGlow.emissiveIntensity,
        lp.windowGlow,
        lFactor
      );
      mats.lampGlow.emissiveIntensity = THREE.MathUtils.lerp(
        mats.lampGlow.emissiveIntensity,
        lp.lampGlow,
        lFactor
      );
      for (let i = 0; i < accentLights.length; i++) {
        accentLights[i].intensity = THREE.MathUtils.lerp(
          accentLights[i].intensity,
          lp.pointLightIntensity,
          lFactor
        );
      }

      // 2. Highlight ring on selected landmark
      const sel = st.selectedLandmarkId
        ? CAMPUS_LANDMARKS.find((l) => l.id === st.selectedLandmarkId)
        : null;
      if (sel && sel.id !== 'overview') {
        highlightRing.visible = true;
        highlightRing.position.set(sel.position.x, 0.22, sel.position.z);
        const rad = sel.footprint
          ? Math.max(sel.footprint.w, sel.footprint.d) * 0.62
          : 8;
        highlightRing.scale.setScalar(rad / 4.65);
        highlightRingMat.color.set(sel.accentColor);
      } else {
        highlightRing.visible = false;
      }

      // 3. Camera Navigation (Walk vs Orbit)
      controls.enabled = !st.walkMode;
      if (st.walkMode) {
        if (st.isTransitioning) {
          const cf = 1 - Math.exp(-5.0 * dt);
          camera.position.lerp(st.targetCamPos, cf);
          if (camera.position.distanceTo(st.targetCamPos) < 0.2) {
            st.isTransitioning = false;
          }
        }
        // WASD / Arrow walking movement
        _forward.set(-Math.sin(st.walkYaw), 0, -Math.cos(st.walkYaw));
        _right.crossVectors(_forward, _worldUp).normalize();
        let moveF = 0;
        let moveR = 0;
        if (st.keys.has('KeyW') || st.keys.has('ArrowUp')) moveF += 1;
        if (st.keys.has('KeyS') || st.keys.has('ArrowDown')) moveF -= 1;
        if (st.keys.has('KeyD') || st.keys.has('ArrowRight')) moveR += 1;
        if (st.keys.has('KeyA') || st.keys.has('ArrowLeft')) moveR -= 1;

        if (moveF !== 0 || moveR !== 0) {
          const speed = st.keys.has('ShiftLeft') ? 22 : 11;
          _vecA
            .set(0, 0, 0)
            .addScaledVector(_forward, moveF)
            .addScaledVector(_right, moveR)
            .normalize()
            .multiplyScalar(speed * dt);
          camera.position.add(_vecA);
          camera.position.x = THREE.MathUtils.clamp(camera.position.x, -124, 108);
          camera.position.z = THREE.MathUtils.clamp(camera.position.z, -86, 86);
          st.isTransitioning = false;
        }
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.75, 1 - Math.exp(-8 * dt));
        _vecB.set(
          -Math.sin(st.walkYaw) * Math.cos(st.walkPitch),
          Math.sin(st.walkPitch),
          -Math.cos(st.walkYaw) * Math.cos(st.walkPitch)
        );
        _vecC.copy(camera.position).add(_vecB);
        camera.lookAt(_vecC);
      } else {
        controls.autoRotate = st.autoOrbit && !st.isTransitioning && !isSoftwareGl;
        controls.autoRotateSpeed = 0.55;
        if (st.isTransitioning) {
          const cf = 1 - Math.exp(-4.2 * dt);
          camera.position.lerp(st.targetCamPos, cf);
          controls.target.lerp(st.targetLookAt, cf);
          if (
            camera.position.distanceTo(st.targetCamPos) < 0.35 &&
            controls.target.distanceTo(st.targetLookAt) < 0.25
          ) {
            st.isTransitioning = false;
          }
        }
        controls.update();
      }

      // 4. Animate flags gently rippling in the Rangpur breeze
      for (let i = 0; i < buildings.flags.length; i++) {
        const fl = buildings.flags[i];
        const attr = fl.mesh.geometry.attributes.position as THREE.BufferAttribute;
        const base = fl.basePositions;
        for (let v = 0; v < attr.count; v++) {
          const bx = base[v * 3];
          const by = base[v * 3 + 1];
          const factor = bx / 2.6;
          const wave = Math.sin(elapsed * 4.2 - bx * 2.1 + fl.phase) * 0.22 * factor;
          attr.setXYZ(v, bx, by + Math.sin(elapsed * 2.1 + bx) * 0.03 * factor, wave);
        }
        attr.needsUpdate = true;
      }

      // 5. Animate Garden fountain spray
      for (let i = 0; i < pCount; i++) {
        pAge[i] += dt;
        if (pAge[i] > 1.35) pAge[i] = 0;
        const t = pAge[i];
        const vx = env.fountainBaseVel[i * 3];
        const vy = env.fountainBaseVel[i * 3 + 1];
        const vz = env.fountainBaseVel[i * 3 + 2];
        pAttr.setXYZ(
          i,
          60 + vx * t,
          Math.max(0.8, 2.5 + vy * t - 4.8 * t * t),
          -55 + vz * t
        );
      }
      pAttr.needsUpdate = true;

      // 6. Animate campus road vehicles
      for (let i = 0; i < env.vehicles.length; i++) {
        const v = env.vehicles[i];
        if (v.axis === 'z') {
          v.group.position.z += v.dir * v.speed * dt;
          if (v.dir === 1 && v.group.position.z > v.max) v.group.position.z = v.min;
          if (v.dir === -1 && v.group.position.z < v.min) v.group.position.z = v.max;
        } else {
          v.group.position.x += v.dir * v.speed * dt;
          if (v.dir === 1 && v.group.position.x > v.max) v.group.position.x = v.min;
          if (v.dir === -1 && v.group.position.x < v.min) v.group.position.x = v.max;
        }
      }

      // 7. Glide birds gently overhead
      env.birdsGroup.rotation.y += dt * 0.14;
      env.birdsGroup.position.y = 42 + Math.sin(elapsed * 0.4) * 2.2;

      // 8. Broadcast throttled camera telemetry & projected 2D landmark pins (~14fps)
      const nowMs = performance.now();
      if (nowMs - lastUiBroadcast > 70) {
        lastUiBroadcast = nowMs;
        camera.getWorldDirection(_vecA);
        const yaw = Math.atan2(_vecA.x, -_vecA.z);
        callbacksRef.current.onCameraTelemetry({
          x: camera.position.x,
          z: camera.position.z,
          yaw,
        });

        if (st.showLabels) {
          const host = mountRef.current;
          const cw = host ? host.clientWidth || window.innerWidth : window.innerWidth;
          const ch = host ? host.clientHeight || window.innerHeight : window.innerHeight;
          const pins: ScreenPin[] = [];
          for (let i = 0; i < CAMPUS_LANDMARKS.length; i++) {
            const lm = CAMPUS_LANDMARKS[i];
            if (lm.id === 'overview') continue;
            _vecB.set(lm.position.x, lm.position.y + 3.2, lm.position.z);
            _vecB.project(camera);
            const inFront = _vecB.z >= -1 && _vecB.z <= 1;
            const sx = (_vecB.x * 0.5 + 0.5) * cw;
            const sy = (-_vecB.y * 0.5 + 0.5) * ch;
            const onScreen =
              inFront && sx >= 28 && sx <= cw - 28 && sy >= 56 && sy <= ch - 96;
            pins.push({
              id: lm.id,
              shortName: lm.shortName,
              accentColor: lm.accentColor,
              x: sx,
              y: sy,
              visible: onScreen,
            });
          }
          callbacksRef.current.onPinsUpdate(pins);
        } else {
          callbacksRef.current.onPinsUpdate([]);
        }
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      updateScene(dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        handleContextRestored
      );
      controls.dispose();
      highlightRingGeo.dispose();
      highlightRingMat.dispose();
      buildings.disposables.geometries.forEach((g) => g.dispose());
      buildings.disposables.textures.forEach((t) => t.dispose());
      env.disposables.geometries.forEach((g) => g.dispose());
      mats.textures.forEach((t) => t.dispose());
      mats.materials.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mountRef} className="h-full w-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#121916] text-[#f4f1ea]">
          <div className="max-w-sm text-center">
            <h2 className="font-display text-2xl">Graphics context paused</h2>
            <p className="mt-2 text-sm text-[#f4f1ea]/70">
              Your browser temporarily paused the 3D view. Restoring automatically…
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
