import * as THREE from 'three';
import { CampusMaterials } from './materials';

export interface MovingVehicle {
  group: THREE.Group;
  axis: 'x' | 'z';
  dir: 1 | -1;
  speed: number;
  min: number;
  max: number;
}

export interface EnvironmentResult {
  group: THREE.Group;
  hitProxies: THREE.Mesh[];
  fountainParticles: THREE.Points;
  fountainBaseVel: Float32Array;
  vehicles: MovingVehicle[];
  birdsGroup: THREE.Group;
  lampBulbMeshes: THREE.Mesh[];
  pondWaterMeshes: THREE.Mesh[];
  disposables: {
    geometries: THREE.BufferGeometry[];
  };
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface ExclusionBox {
  x1: number;
  x2: number;
  z1: number;
  z2: number;
}

const TREE_EXCLUSIONS: ExclusionBox[] = [
  // Roads (with small clearance margin)
  { x1: -115, x2: 114, z1: -88.5, z2: -75.5 }, // Top road
  { x1: -107.5, x2: -96.5, z1: -88, z2: 88 }, // Far-left road
  { x1: -33, x2: -25, z1: -86, z2: 28 }, // Mid-left road
  { x1: -115, x2: 33, z1: 19, z2: 29 }, // Main Gate road
  { x1: 24, x2: 34, z1: -86, z2: 86 }, // Central road
  { x1: -107, x2: 110, z1: 77, z2: 87 }, // Bottom road
  { x1: 26, x2: 110, z1: -34, z2: -24 }, // Athletics top road
  { x1: 98, x2: 110, z1: -34, z2: 86 }, // Far-right road
  { x1: 26, x2: 61, z1: 58, z2: 66 }, // Hospital stub horizontal
  { x1: 52, x2: 61, z1: 58, z2: 86 }, // Hospital stub vertical
  // Buildings & fields
  { x1: -96, x2: -32, z1: -74, z2: -16 }, // Football main
  { x1: -96, x2: -78, z1: -18, z2: 18 }, // Football lower-left leg
  { x1: -76, x2: -48, z1: -14, z2: 19 }, // Games Store
  { x1: -27, x2: 22, z1: -74, z2: -17 }, // New Academic + Auditorium
  { x1: -46, x2: 11, z1: -17, z2: 15 }, // Parade + Basketball
  { x1: 11, x2: 26, z1: -17, z2: 21 }, // Mosque
  { x1: -96, x2: -30, z1: 32, z2: 76 }, // Old Academic
  { x1: -27, x2: 23, z1: 31, z2: 77 }, // H-Houses + Canteen + Dining
  { x1: 35, x2: 54, z1: 66, z2: 79 }, // Hospital
  { x1: 74, x2: 95, z1: 57, z2: 80 }, // Swimming Pool
  { x1: 38, x2: 94, z1: -22, z2: 56 }, // Athletics Ground
  { x1: 42, x2: 78, z1: -70, z2: -40 }, // Garden center plaza (custom trees added inside)
];

function isClearForTree(x: number, z: number): boolean {
  for (let i = 0; i < TREE_EXCLUSIONS.length; i++) {
    const b = TREE_EXCLUSIONS[i];
    if (x >= b.x1 && x <= b.x2 && z >= b.z1 && z <= b.z2) return false;
  }
  return true;
}

export function buildCampusEnvironment(
  mats: CampusMaterials
): EnvironmentResult {
  const group = new THREE.Group();
  const hitProxies: THREE.Mesh[] = [];
  const lampBulbMeshes: THREE.Mesh[] = [];
  const pondWaterMeshes: THREE.Mesh[] = [];
  const vehicles: MovingVehicle[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const addFlatRect = (
    w: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    receiveShadow = true
  ) => {
    const geo = trackGeo(new THREE.PlaneGeometry(w, d));
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.receiveShadow = receiveShadow;
    group.add(m);
    return m;
  };

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true
  ) => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    return mesh;
  };

  const addHitProxy = (
    id: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number
  ) => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(geo, mat);
    proxy.position.set(x, y, z);
    proxy.layers.set(1);
    proxy.userData.landmarkId = id;
    hitProxies.push(proxy);
  };

  // ===========================================================================
  // 1. TERRAIN — Outer Rangpur Plain + Campus Lawn Base
  // ===========================================================================
  addFlatRect(680, 620, mats.grassOuter, 0, -0.08, 0);
  addFlatRect(222, 178, mats.grassCampus, 0, -0.02, 0);

  // ===========================================================================
  // 2. EXACT BLUE ROAD GRID (matching user's uploaded map 1-to-1)
  // ===========================================================================
  const roadColorLineMat = new THREE.MeshStandardMaterial({
    color: 0xd9d3c3,
    roughness: 0.85,
  });
  mats.materials.push(roadColorLineMat);

  const addRoad = (cx: number, cz: number, w: number, d: number, y = 0.04) => {
    // Curb edge slightly wider beneath asphalt
    addFlatRect(w + 0.9, d + 0.9, mats.concrete, cx, y - 0.02, cz);
    addFlatRect(w, d, mats.asphalt, cx, y, cz);
  };

  // 1. Top horizontal road: x: -110 -> +110, z = -82 (w=220, d=9)
  addRoad(0, -82, 222, 9, 0.045);
  // 2. Far-left vertical road: x = -102, z: -82 -> +82 (w=7, d=168)
  addRoad(-102, 0, 7, 168, 0.045);
  // 3. Middle-left vertical road: x = -29, z: -82 -> +24 (w=4.5, d=106)
  addRoad(-29, -29, 4.5, 106, 0.055);
  // 4. Main Gate horizontal road: x: -110 -> +29, z = +24 (w=140, d=6.5)
  addRoad(-40.5, 24, 140, 6.5, 0.048);
  // 5. Central vertical road: x = +29, z: -82 -> +82 (w=6.5, d=168)
  addRoad(29, 0, 6.5, 168, 0.048);
  // 6. Bottom horizontal road: x: -102 -> +106, z = +82 (w=212, d=6.5)
  addRoad(2, 82, 212, 6.5, 0.045);
  // 7. Athletics top horizontal road: x: +29 -> +106, z = -29 (w=78, d=5.5)
  addRoad(67.5, -29, 78, 5.5, 0.046);
  // 8. Far-right vertical road: x = +104, z: -29 -> +82 (w=7.5, d=116)
  addRoad(104, 26.5, 7.5, 116, 0.045);
  // 9. Hospital L-stub road: horiz x: +29 -> +56, z = +62; vert x = +56, z: +62 -> +82
  addRoad(42.5, 62, 28, 5, 0.046);
  addRoad(56, 72, 5, 22, 0.046);

  // Subtle dashed road centerlines (InstancedMesh for efficiency)
  const dashGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.02, 0.22));
  const dashes: Array<{ x: number; z: number; rot: number }> = [];
  for (let x = -104; x <= 104; x += 6) {
    dashes.push({ x, z: -82, rot: 0 });
    dashes.push({ x, z: 82, rot: 0 });
  }
  for (let x = -104; x <= 22; x += 6) dashes.push({ x, z: 24, rot: 0 });
  for (let z = -74; z <= 74; z += 6) {
    dashes.push({ x: -102, z, rot: Math.PI / 2 });
    dashes.push({ x: 29, z, rot: Math.PI / 2 });
  }
  for (let z = -24; z <= 76; z += 6) dashes.push({ x: 104, z, rot: Math.PI / 2 });
  for (let x = 35; x <= 98; x += 6) dashes.push({ x, z: -29, rot: 0 });

  const dashMesh = new THREE.InstancedMesh(dashGeo, roadColorLineMat, dashes.length);
  const dummy = new THREE.Object3D();
  dashes.forEach((d, i) => {
    dummy.position.set(d.x, 0.06, d.z);
    dummy.rotation.set(0, d.rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dashMesh.setMatrixAt(i, dummy.matrix);
  });
  dashMesh.instanceMatrix.needsUpdate = true;
  group.add(dashMesh);

  // ===========================================================================
  // 3. L-SHAPED FOOTBALL GROUND — Upper-left (-64, -42)
  //    Upper: x:-94..-34 (60), z:-72..-18 (54)
  //    Lower-left extension: x:-94..-80 (14), z:-18..+16 (34)
  // ===========================================================================
  {
    const grassLegMat = new THREE.MeshStandardMaterial({
      color: 0x35823b,
      roughness: 0.92,
    });
    mats.materials.push(grassLegMat);

    addFlatRect(60, 54, mats.grassFootball, -64, 0.05, -45);
    addFlatRect(14, 35, grassLegMat, -87, 0.048, -1.5);

    // Goalposts (north and south of main pitch)
    const addGoal = (gx: number, gz: number) => {
      const gg = new THREE.Group();
      gg.position.set(gx, 0, gz);
      addBox(gg, 0.18, 2.4, 0.18, mats.stuccoCream, -3.6, 1.2, 0);
      addBox(gg, 0.18, 2.4, 0.18, mats.stuccoCream, 3.6, 1.2, 0);
      addBox(gg, 7.38, 0.18, 0.18, mats.stuccoCream, 0, 2.4, 0);
      // Simple rear net frame
      addBox(gg, 0.1, 2.2, 1.6, mats.iron, -3.6, 1.1, gz < -45 ? -0.8 : 0.8);
      addBox(gg, 0.1, 2.2, 1.6, mats.iron, 3.6, 1.1, gz < -45 ? -0.8 : 0.8);
      group.add(gg);
    };
    addGoal(-64, -67.5);
    addGoal(-64, -22.5);

    addHitProxy('football-ground', -64, 1.5, -42, 60, 3.5, 54);
  }

  // ===========================================================================
  // 4. FORMAL CAMPUS GARDEN — Top-right (60, -55), 44×34
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(60, 0, -55);
    group.add(g);

    const lushGardenMat = new THREE.MeshStandardMaterial({
      color: 0x3b8c42,
      roughness: 0.94,
    });
    const flowerRedMat = new THREE.MeshStandardMaterial({
      color: 0xd9483b,
      roughness: 0.86,
    });
    const flowerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6ab2c,
      roughness: 0.86,
    });
    mats.materials.push(lushGardenMat, flowerRedMat, flowerGoldMat);

    // Base border & lawn
    addBox(g, 44.8, 0.35, 34.8, mats.stuccoCream, 0, 0.17, 0, false, true);
    addFlatRect(43.2, 33.2, lushGardenMat, 60, 0.36, -55);

    // Cross brick paths
    addBox(g, 43.2, 0.08, 3.4, mats.brickPath, 0, 0.38, 0, false, true);
    addBox(g, 3.4, 0.08, 33.2, mats.brickPath, 0, 0.38, 0, false, true);

    // Central octagonal reflection basin & fountain
    const rimGeo = trackGeo(new THREE.CylinderGeometry(5.6, 5.9, 0.65, 16));
    const rim = new THREE.Mesh(rimGeo, mats.stuccoCream);
    rim.position.set(0, 0.68, 0);
    rim.castShadow = true;
    g.add(rim);

    const waterGeo = trackGeo(new THREE.CylinderGeometry(4.9, 4.9, 0.15, 24));
    const water = new THREE.Mesh(waterGeo, mats.pondWater);
    water.position.set(0, 0.92, 0);
    g.add(water);
    pondWaterMeshes.push(water);

    const pedGeo = trackGeo(new THREE.CylinderGeometry(0.9, 1.35, 1.9, 12));
    const ped = new THREE.Mesh(pedGeo, mats.stuccoCream);
    ped.position.set(0, 1.5, 0);
    g.add(ped);

    const bowlGeo = trackGeo(new THREE.CylinderGeometry(2.1, 0.7, 0.45, 16));
    const bowl = new THREE.Mesh(bowlGeo, mats.stuccoCream);
    bowl.position.set(0, 2.35, 0);
    g.add(bowl);

    // 4 Flowerbed quadrants
    [
      [-12, -8.5, flowerRedMat],
      [12, -8.5, flowerGoldMat],
      [-12, 8.5, flowerGoldMat],
      [12, 8.5, flowerRedMat],
    ].forEach(([fx, fz, fMat]) => {
      addBox(g, 11.5, 0.25, 6.2, mats.stuccoCream, fx as number, 0.48, fz as number);
      addBox(g, 10.7, 0.28, 5.4, fMat as THREE.Material, fx as number, 0.62, fz as number);
    });

    // 4 Wooden garden benches
    [
      [-7.2, -1.6, 0],
      [7.2, 1.6, 0],
      [1.6, -7.2, Math.PI / 2],
      [-1.6, 7.2, Math.PI / 2],
    ].forEach(([bx, bz, rot]) => {
      const bg = new THREE.Group();
      bg.position.set(bx as number, 0.42, bz as number);
      bg.rotation.y = rot as number;
      addBox(bg, 2.2, 0.14, 0.65, mats.darkWood, 0, 0.48, 0);
      addBox(bg, 2.2, 0.42, 0.12, mats.darkWood, 0, 0.72, -0.26);
      addBox(bg, 0.12, 0.45, 0.55, mats.iron, -0.85, 0.22, 0);
      addBox(bg, 0.12, 0.45, 0.55, mats.iron, 0.85, 0.22, 0);
      g.add(bg);
    });

    addHitProxy('garden', 60, 1.8, -55, 44, 4, 34);
  }

  // Animated fountain spray particles centered on Garden basin (60, 2.5, -55)
  const pCount = 120;
  const pPos = new Float32Array(pCount * 3);
  const fountainBaseVel = new Float32Array(pCount * 3);
  const rngF = seededRand(777);
  for (let i = 0; i < pCount; i++) {
    const ang = rngF() * Math.PI * 2;
    const spd = 1.2 + rngF() * 1.4;
    fountainBaseVel[i * 3] = Math.cos(ang) * spd;
    fountainBaseVel[i * 3 + 1] = 4.6 + rngF() * 1.6;
    fountainBaseVel[i * 3 + 2] = Math.sin(ang) * spd;
    pPos[i * 3] = 60;
    pPos[i * 3 + 1] = 2.5;
    pPos[i * 3 + 2] = -55;
  }
  const fGeo = trackGeo(new THREE.BufferGeometry());
  fGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const fMat = new THREE.PointsMaterial({
    color: 0xdff6ff,
    size: 0.36,
    transparent: true,
    opacity: 0.8,
  });
  mats.materials.push(fMat);
  const fountainParticles = new THREE.Points(fGeo, fMat);
  group.add(fountainParticles);

  // ===========================================================================
  // 5. ATHLETICS GROUND — Vertical right green oval (66, 17), 52×74
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(66, 0, 17);
    group.add(g);

    const outerLawnMat = new THREE.MeshStandardMaterial({
      color: 0x35823b,
      roughness: 0.94,
    });
    mats.materials.push(outerLawnMat);

    // Base rectangular green plot
    addFlatRect(52, 74, outerLawnMat, 66, 0.04, 17);

    // Cinder running track oval (ring via Shape + hole)
    const trackShape = new THREE.Shape();
    trackShape.absellipse(0, 0, 23.5, 33.5, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, 18.2, 27.6, 0, Math.PI * 2, true, 0);
    trackShape.holes.push(hole);

    const trackGeoShape = trackGeo(new THREE.ShapeGeometry(trackShape, 48));
    trackGeoShape.rotateX(-Math.PI / 2);
    const trackMesh = new THREE.Mesh(trackGeoShape, mats.cinderTrack);
    trackMesh.position.y = 0.07;
    trackMesh.receiveShadow = true;
    g.add(trackMesh);

    // Infield turf oval with crisp stripes & cricket pitch
    const infieldGeo = trackGeo(new THREE.PlaneGeometry(37.5, 56));
    infieldGeo.rotateX(-Math.PI / 2);
    const infield = new THREE.Mesh(infieldGeo, mats.grassOval);
    infield.position.y = 0.06;
    infield.receiveShadow = true;
    g.add(infield);

    // Compact shaded spectator stand on west edge facing oval
    addBox(g, 3.6, 0.55, 16.5, mats.concrete, -24.2, 0.275, 0);
    addBox(g, 2.4, 0.9, 15.8, mats.stuccoCream, -24.6, 0.95, 0);
    addBox(g, 4.4, 0.3, 17.2, mats.ccrOrange, -24.2, 3.55, 0);
    for (let sz = -7.5; sz <= 7.5; sz += 5.0) {
      addBox(g, 0.26, 3.2, 0.26, mats.iron, -22.8, 1.9, sz);
      addBox(g, 0.26, 3.2, 0.26, mats.iron, -25.6, 1.9, sz);
    }

    addHitProxy('athletics-ground', 66, 1.5, 17, 52, 3.5, 74);
  }

  // ===========================================================================
  // 6. PERIMETER BOUNDARY WALL (gaps at 2nd Gate & Main Gate)
  // ===========================================================================
  {
    const addWallRun = (x1: number, z1: number, x2: number, z2: number) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      const ang = Math.atan2(z2 - z1, x2 - x1);
      const wMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(len, 2.4, 0.45)),
        mats.stuccoCream
      );
      wMesh.position.set(cx, 1.2, cz);
      wMesh.rotation.y = -ang;
      wMesh.castShadow = true;
      wMesh.receiveShadow = true;
      group.add(wMesh);

      const cap = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(len, 0.25, 0.6)),
        mats.brick
      );
      cap.position.set(cx, 2.48, cz);
      cap.rotation.y = -ang;
      group.add(cap);
    };

    // North perimeter wall
    addWallRun(-109, -88.5, 110, -88.5);
    // East perimeter wall
    addWallRun(110, -88.5, 110, 88);
    // South perimeter wall
    addWallRun(-109, 88, 110, 88);
    // West perimeter wall (open at 2nd Gate z:-88..-76 & Main Gate z:18..31)
    addWallRun(-109, -76, -109, 18);
    addWallRun(-109, 31, -109, 88);
  }

  // ===========================================================================
  // 7. CAMPUS STREET LAMPS
  // ===========================================================================
  const lampCoords: Array<[number, number]> = [
    [-90, 20], [-70, 20], [-50, 20], [-34, 20], [-14, 20], [8, 20], [24, 20],
    [-80, -77], [-48, -77], [-12, -77], [24, -77], [60, -77], [92, -77],
    [33.5, -56], [33.5, -18], [33.5, 12], [33.5, 42], [33.5, 70],
    [-70, 78], [-32, 78], [2, 78], [72, 78],
  ];
  lampCoords.forEach(([lx, lz]) => {
    addBox(group, 0.2, 5.2, 0.2, mats.iron, lx, 2.6, lz, false, false);
    addBox(group, 0.9, 0.14, 0.22, mats.iron, lx, 5.2, lz, false, false);
    const bulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.28, 8, 6)),
      mats.lampGlow
    );
    bulb.position.set(lx, 5.05, lz);
    group.add(bulb);
    lampBulbMeshes.push(bulb);
  });

  // ===========================================================================
  // 8. INSTANCED BENGAL TREES (Rain Trees, Royal Palms, Krishna Chura)
  // ===========================================================================
  const rngT = seededRand(197907);
  const rainTrees: Array<{ x: number; z: number; s: number }> = [];
  const palmTrees: Array<{ x: number; z: number; s: number }> = [];
  const krishnaTrees: Array<{ x: number; z: number; s: number }> = [];

  // Hand-placed avenue palms along Main Gate avenue and Garden corners
  const avenuePalms: Array<[number, number]> = [
    [-95, 19.2], [-82, 19.2], [-44, 19.2], [-18, 19.2], [4, 19.2],
    [41, -70], [79, -70], [41, -40], [79, -40],
  ];
  avenuePalms.forEach(([px, pz]) => {
    palmTrees.push({ x: px, z: pz, s: 0.9 + rngT() * 0.25 });
  });

  // Hand-placed lush trees inside Garden perimeter
  const gardenTrees: Array<[number, number]> = [
    [43, -64], [77, -64], [43, -46], [77, -46],
  ];
  gardenTrees.forEach(([gx, gz]) => {
    krishnaTrees.push({ x: gx, z: gz, s: 0.85 + rngT() * 0.25 });
  });

  // Natural perimeter & lawn trees strictly outside exclusion zones
  for (let i = 0; i < 420; i++) {
    const x = -148 + rngT() * 296;
    const z = -124 + rngT() * 248;
    // Skip right under the exact edge of walls
    if (Math.abs(Math.abs(x) - 109) < 2.2 || Math.abs(Math.abs(z) - 88) < 2.2) {
      continue;
    }
    if (!isClearForTree(x, z)) continue;
    const roll = rngT();
    const s = 0.78 + rngT() * 0.62;
    if (roll < 0.62) rainTrees.push({ x, z, s });
    else if (roll < 0.82) krishnaTrees.push({ x, z, s });
    else palmTrees.push({ x, z, s });
  }

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c4636,
    roughness: 0.92,
  });
  const rainFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x2d6a36,
    roughness: 0.88,
  });
  const krishnaFoliageMat = new THREE.MeshStandardMaterial({
    color: 0xc9422c,
    roughness: 0.84,
  });
  const palmFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x3f8242,
    roughness: 0.86,
  });
  mats.materials.push(trunkMat, rainFoliageMat, krishnaFoliageMat, palmFoliageMat);

  // Rain trees
  if (rainTrees.length > 0) {
    const tGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.52, 4.6, 7));
    const cGeo = trackGeo(new THREE.IcosahedronGeometry(3.4, 1));
    const tMesh = new THREE.InstancedMesh(tGeo, trunkMat, rainTrees.length);
    const cMesh = new THREE.InstancedMesh(cGeo, rainFoliageMat, rainTrees.length);
    rainTrees.forEach((tr, i) => {
      dummy.position.set(tr.x, 2.3 * tr.s, tr.z);
      dummy.rotation.set(0, tr.x, 0);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tr.x, 5.4 * tr.s, tr.z);
      dummy.scale.set(tr.s * 1.15, tr.s * 0.72, tr.s * 1.15);
      dummy.updateMatrix();
      cMesh.setMatrixAt(i, dummy.matrix);
    });
    tMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
    group.add(tMesh, cMesh);
  }

  // Krishna Chura flowering trees
  if (krishnaTrees.length > 0) {
    const tGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.45, 4.1, 7));
    const cGeo = trackGeo(new THREE.IcosahedronGeometry(3.1, 1));
    const tMesh = new THREE.InstancedMesh(tGeo, trunkMat, krishnaTrees.length);
    const cMesh = new THREE.InstancedMesh(cGeo, krishnaFoliageMat, krishnaTrees.length);
    krishnaTrees.forEach((tr, i) => {
      dummy.position.set(tr.x, 2.05 * tr.s, tr.z);
      dummy.rotation.set(0, tr.z, 0);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tr.x, 4.7 * tr.s, tr.z);
      dummy.scale.set(tr.s * 1.25, tr.s * 0.62, tr.s * 1.2);
      dummy.updateMatrix();
      cMesh.setMatrixAt(i, dummy.matrix);
    });
    tMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
    group.add(tMesh, cMesh);
  }

  // Royal Palms
  if (palmTrees.length > 0) {
    const tGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 8.6, 7));
    const cGeo = trackGeo(new THREE.ConeGeometry(2.5, 2.8, 7));
    const tMesh = new THREE.InstancedMesh(tGeo, mats.stuccoCream, palmTrees.length);
    const cMesh = new THREE.InstancedMesh(cGeo, palmFoliageMat, palmTrees.length);
    palmTrees.forEach((tr, i) => {
      dummy.position.set(tr.x, 4.3 * tr.s, tr.z);
      dummy.rotation.set(0, tr.x + tr.z, 0);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.updateMatrix();
      tMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tr.x, 8.7 * tr.s, tr.z);
      dummy.rotation.set(Math.PI * 0.04, tr.x, 0);
      dummy.scale.set(tr.s, tr.s * 0.65, tr.s);
      dummy.updateMatrix();
      cMesh.setMatrixAt(i, dummy.matrix);
    });
    tMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
    group.add(tMesh, cMesh);
  }

  // ===========================================================================
  // 9. MOVING CAMPUS VEHICLES (along top horizontal & left/right roads)
  // ===========================================================================
  const buildVehicle = (colorHex: number, isBus = false) => {
    const vg = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.42,
      metalness: 0.28,
    });
    mats.materials.push(bodyMat);
    if (isBus) {
      addBox(vg, 6.2, 2.3, 2.3, bodyMat, 0, 1.55, 0);
      addBox(vg, 5.8, 0.75, 2.36, mats.windowGlass, 0, 1.95, 0, false, false);
    } else {
      addBox(vg, 3.8, 0.85, 1.85, bodyMat, 0, 0.75, 0);
      addBox(vg, 2.0, 0.72, 1.65, bodyMat, -0.15, 1.45, 0);
      addBox(vg, 1.85, 0.56, 1.7, mats.windowGlass, -0.15, 1.45, 0, false, false);
    }
    return vg;
  };

  // Top road eastbound & westbound
  const v1 = buildVehicle(0xe87222, true);
  v1.position.set(-40, 0, -80.0);
  group.add(v1);
  vehicles.push({ group: v1, axis: 'x', dir: 1, speed: 9.5, min: -102, max: 102 });

  const v2 = buildVehicle(0xf4f1ea, false);
  v2.position.set(55, 0, -84.0);
  v2.rotation.y = Math.PI;
  group.add(v2);
  vehicles.push({ group: v2, axis: 'x', dir: -1, speed: 12, min: -102, max: 102 });

  // Central vertical road car
  const v3 = buildVehicle(0x28568f, false);
  v3.position.set(30.6, 0, -10);
  v3.rotation.y = Math.PI / 2;
  group.add(v3);
  vehicles.push({ group: v3, axis: 'z', dir: 1, speed: 8.0, min: -74, max: 74 });

  // ===========================================================================
  // 10. SOARING BIRDS OVERHEAD
  // ===========================================================================
  const birdsGroup = new THREE.Group();
  birdsGroup.position.set(0, 44, 0);
  const birdMat = new THREE.MeshBasicMaterial({
    color: 0x222629,
    side: THREE.DoubleSide,
  });
  mats.materials.push(birdMat);
  for (let i = 0; i < 9; i++) {
    const bg = new THREE.Group();
    const ang = (i / 9) * Math.PI * 2;
    const rad = 34 + (i % 3) * 18;
    bg.position.set(Math.cos(ang) * rad, (i % 3) * 2.5, Math.sin(ang) * rad);
    bg.rotation.y = -ang;
    const wL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 0.25)), birdMat);
    wL.position.x = -0.5;
    wL.rotation.set(-Math.PI / 2, 0, 0.28);
    const wR = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 0.25)), birdMat);
    wR.position.x = 0.5;
    wR.rotation.set(-Math.PI / 2, 0, -0.28);
    bg.add(wL, wR);
    birdsGroup.add(bg);
  }
  group.add(birdsGroup);

  return {
    group,
    hitProxies,
    fountainParticles,
    fountainBaseVel,
    vehicles,
    birdsGroup,
    lampBulbMeshes,
    pondWaterMeshes,
    disposables: { geometries },
  };
}
