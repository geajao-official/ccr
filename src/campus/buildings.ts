import * as THREE from 'three';
import {
  CampusMaterials,
  createFlagTexture,
  createSignTexture,
} from './materials';

export interface FlagHandle {
  mesh: THREE.Mesh;
  basePositions: Float32Array;
  phase: number;
}

export interface BuildingsResult {
  group: THREE.Group;
  hitProxies: THREE.Mesh[];
  flags: FlagHandle[];
  lampPositions: THREE.Vector3[];
  disposables: {
    geometries: THREE.BufferGeometry[];
    textures: THREE.Texture[];
  };
}

export function buildCampusBuildings(mats: CampusMaterials): BuildingsResult {
  const group = new THREE.Group();
  const hitProxies: THREE.Mesh[] = [];
  const flags: FlagHandle[] = [];
  const lampPositions: THREE.Vector3[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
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

  const addContactShadow = (
    parent: THREE.Object3D,
    w: number,
    d: number,
    x: number,
    z: number
  ) => {
    const geo = trackGeo(new THREE.PlaneGeometry(w + 6, d + 6));
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      map: mats.contactShadowTex,
      transparent: true,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, 0.04, z);
    parent.add(m);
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

  const addSign = (
    parent: THREE.Object3D,
    title: string,
    subtitle: string,
    bg: string,
    fg: string,
    accent: string,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    rotY = 0
  ) => {
    const tex = trackTex(createSignTexture(title, subtitle, bg, fg, accent));
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      metalness: 0.08,
    });
    const geo = trackGeo(new THREE.PlaneGeometry(w, h));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    parent.add(mesh);
  };

  const addFlag = (
    parent: THREE.Object3D,
    kind: 'bd' | 'ccr' | 'blue' | 'yellow' | 'green',
    x: number,
    baseY: number,
    z: number,
    poleHeight = 10,
    phase = 0
  ) => {
    const poleGeo = trackGeo(
      new THREE.CylinderGeometry(0.08, 0.13, poleHeight, 8)
    );
    const pole = new THREE.Mesh(poleGeo, mats.stuccoCream);
    pole.position.set(x, baseY + poleHeight / 2, z);
    pole.castShadow = true;
    parent.add(pole);

    const finialGeo = trackGeo(new THREE.SphereGeometry(0.18, 10, 8));
    const finial = new THREE.Mesh(finialGeo, mats.brass);
    finial.position.set(x, baseY + poleHeight + 0.15, z);
    parent.add(finial);

    const fGeo = trackGeo(new THREE.PlaneGeometry(2.6, 1.55, 8, 4));
    fGeo.translate(1.3, 0, 0);
    const fTex = trackTex(createFlagTexture(kind));
    const fMat = new THREE.MeshStandardMaterial({
      map: fTex,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0,
    });
    const flagMesh = new THREE.Mesh(fGeo, fMat);
    flagMesh.position.set(x + 0.08, baseY + poleHeight - 0.85, z);
    flagMesh.castShadow = true;
    parent.add(flagMesh);

    const basePositions = new Float32Array(
      (fGeo.attributes.position as THREE.BufferAttribute).array
    );
    flags.push({ mesh: flagMesh, basePositions, phase });
  };

  // Multi-storey institutional wing helper with cream slabs, louvers & warm evening windows
  const addModernistWing = (
    parent: THREE.Object3D,
    w: number,
    d: number,
    x: number,
    z: number,
    floors: number,
    wallMat: THREE.Material,
    trimMat: THREE.Material,
    floorH = 3.6,
    orientAxis: 'x' | 'z' = 'x'
  ) => {
    const totalH = floors * floorH + 0.45;
    addContactShadow(parent, w, d, x, z);

    // Ground plinth
    addBox(parent, w + 0.6, 0.55, d + 0.6, mats.concrete, x, 0.275, z);
    // Main core body
    addBox(parent, w, totalH, d, wallMat, x, 0.55 + totalH / 2, z);

    // Overhanging concrete chajja floor slabs & parapet lip
    for (let f = 1; f <= floors; f++) {
      const sy = 0.55 + f * floorH;
      addBox(parent, w + 0.85, 0.34, d + 0.85, trimMat, x, sy, z);
    }
    // Parapet cap
    const topY = 0.55 + totalH;
    addBox(parent, w + 0.4, 0.55, d + 0.4, trimMat, x, topY + 0.25, z);
    addBox(parent, w - 0.8, 0.14, d - 0.8, mats.concrete, x, topY + 0.06, z, false, true);

    // Louvered & glazed window bands per floor along long facades
    for (let f = 0; f < floors; f++) {
      const wy = 0.55 + f * floorH + floorH * 0.52;
      const wh = floorH * 0.52;
      if (orientAxis === 'x') {
        const span = w - 2.6;
        // Front & back window ribbons
        addBox(parent, span, wh, 0.22, mats.windowGlow, x, wy, z + d / 2 + 0.02, false, false);
        addBox(parent, span, wh, 0.22, mats.windowGlow, x, wy, z - d / 2 - 0.02, false, false);
        // Vertical brise-soleil mullions
        const count = Math.max(3, Math.floor(span / 4.2));
        for (let i = 0; i <= count; i++) {
          const mx = x - span / 2 + (i * span) / count;
          addBox(parent, 0.32, wh + 0.25, 0.48, trimMat, mx, wy, z + d / 2 + 0.12, false, false);
          addBox(parent, 0.32, wh + 0.25, 0.48, trimMat, mx, wy, z - d / 2 - 0.12, false, false);
        }
        // End facade louver accents
        addBox(parent, 0.2, wh, d * 0.52, mats.louverWall, x + w / 2 + 0.02, wy, z, false, false);
        addBox(parent, 0.2, wh, d * 0.52, mats.louverWall, x - w / 2 - 0.02, wy, z, false, false);
      } else {
        const span = d - 2.6;
        addBox(parent, 0.22, wh, span, mats.windowGlow, x + w / 2 + 0.02, wy, z, false, false);
        addBox(parent, 0.22, wh, span, mats.windowGlow, x - w / 2 - 0.02, wy, z, false, false);
        const count = Math.max(3, Math.floor(span / 4.2));
        for (let i = 0; i <= count; i++) {
          const mz = z - span / 2 + (i * span) / count;
          addBox(parent, 0.48, wh + 0.25, 0.32, trimMat, x + w / 2 + 0.12, wy, mz, false, false);
          addBox(parent, 0.48, wh + 0.25, 0.32, trimMat, x - w / 2 - 0.12, wy, mz, false, false);
        }
        addBox(parent, w * 0.52, wh, 0.2, mats.louverWall, x, wy, z + d / 2 + 0.02, false, false);
        addBox(parent, w * 0.52, wh, 0.2, mats.louverWall, x, wy, z - d / 2 - 0.02, false, false);
      }
    }

    return topY;
  };

  // Rooftop stair mumty + overhead tank helper
  const addRoofDetails = (
    parent: THREE.Object3D,
    x: number,
    roofY: number,
    z: number,
    addTank = true
  ) => {
    addBox(parent, 3.8, 2.3, 3.2, mats.stuccoCream, x, roofY + 1.15, z);
    addBox(parent, 4.2, 0.25, 3.6, mats.concrete, x, roofY + 2.38, z);
    if (addTank) {
      const tankGeo = trackGeo(new THREE.CylinderGeometry(1.05, 1.05, 1.4, 12));
      const tank = new THREE.Mesh(tankGeo, mats.iron);
      tank.position.set(x + 4.2, roofY + 1.3, z);
      tank.castShadow = true;
      parent.add(tank);
      addBox(parent, 0.22, 0.85, 0.22, mats.iron, x + 3.6, roofY + 0.42, z - 0.5);
      addBox(parent, 0.22, 0.85, 0.22, mats.iron, x + 4.8, roofY + 0.42, z - 0.5);
      addBox(parent, 0.22, 0.85, 0.22, mats.iron, x + 3.6, roofY + 0.42, z + 0.5);
      addBox(parent, 0.22, 0.85, 0.22, mats.iron, x + 4.8, roofY + 0.42, z + 0.5);
    }
  };

  // ===========================================================================
  // 1. MAIN GATE — Left middle road (-108, 24)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-108, 0, 24);
    group.add(g);

    // Twin main gate piers flanking the horizontal road (z: -4.2 and +4.2)
    addBox(g, 2.4, 7.6, 2.4, mats.brick, 0, 3.8, -5.2);
    addBox(g, 2.7, 0.55, 2.7, mats.stuccoCream, 0, 7.75, -5.2);
    addBox(g, 2.4, 7.6, 2.4, mats.brick, 0, 3.8, 5.2);
    addBox(g, 2.7, 0.55, 2.7, mats.stuccoCream, 0, 7.75, 5.2);

    // Overhead modernist portal arch slab spanning Main Gate road
    addBox(g, 3.1, 1.85, 13.8, mats.stuccoCream, 0, 7.45, 0);
    addBox(g, 3.3, 0.35, 14.3, mats.ccrOrange, 0, 8.45, 0);

    // Signage facing west (outside) and east (inside)
    addSign(
      g,
      'RANGPUR CADET COLLEGE',
      'MAIN GATE · ESTD. 1979',
      '#1e2621',
      '#f4f1ea',
      '#e87222',
      10.8,
      1.55,
      -1.58,
      7.45,
      0,
      -Math.PI / 2
    );
    addSign(
      g,
      'KNOWLEDGE IS POWER',
      'CCR · MAIN GATE',
      '#1e2621',
      '#f4f1ea',
      '#e87222',
      9.4,
      1.35,
      1.58,
      7.45,
      0,
      Math.PI / 2
    );

    // Guard house beside south pier
    addBox(g, 4.2, 3.2, 4.4, mats.stuccoCream, 1.2, 1.6, 8.4);
    addBox(g, 4.8, 0.35, 5.0, mats.ccrOrange, 1.2, 3.3, 8.4);
    addBox(g, 0.16, 1.2, 2.2, mats.windowGlow, -0.92, 1.9, 8.4, false, false);

    // Guard wing north
    addBox(g, 3.2, 2.8, 2.6, mats.stuccoCream, 1.2, 1.4, -7.8);
    addBox(g, 3.6, 0.3, 3.0, mats.brick, 1.2, 2.9, -7.8);

    // Security boom barrier & iron gate leaves (partially open)
    addBox(g, 0.18, 0.18, 5.6, mats.crimson, -1.6, 1.15, -1.4);
    addBox(g, 0.25, 1.25, 0.25, mats.iron, -1.6, 0.62, -4.1);
    addBox(g, 0.14, 2.6, 3.0, mats.iron, 1.2, 1.3, -2.5);
    addBox(g, 0.14, 2.6, 3.0, mats.iron, 1.2, 1.3, 2.5);

    // Brass gate pillar globes
    [-5.2, 5.2].forEach((pz) => {
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.4, 12, 10)),
        mats.lampGlow
      );
      bulb.position.set(0, 8.35, pz);
      g.add(bulb);
    });
    lampPositions.push(new THREE.Vector3(-108, 9, 24));
    addHitProxy('main-gate', -108, 4.8, 24, 10, 10, 20);
  }

  // ===========================================================================
  // 2. 2ND GATE — Top-left corner (-107, -82)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-107, 0, -82);
    group.add(g);

    addBox(g, 2.2, 6.2, 2.0, mats.brick, 0, 3.1, -5.8);
    addBox(g, 2.2, 6.2, 2.0, mats.brick, 0, 3.1, 5.8);
    addBox(g, 2.6, 1.5, 14.2, mats.stuccoCream, 0, 5.9, 0);
    addBox(g, 2.8, 0.3, 14.6, mats.iron, 0, 6.75, 0);

    addSign(
      g,
      '2ND GATE',
      'RANGPUR CADET COLLEGE',
      '#1e2621',
      '#f4f1ea',
      '#e87222',
      8.8,
      1.25,
      -1.33,
      5.9,
      0,
      -Math.PI / 2
    );

    // Small guard cabin
    addBox(g, 3.6, 2.9, 3.4, mats.stuccoCream, 1.8, 1.45, 8.2);
    addBox(g, 4.0, 0.3, 3.8, mats.brickDark, 1.8, 3.0, 8.2);
    addBox(g, 0.16, 1.0, 1.8, mats.windowGlow, -0.02, 1.7, 8.2, false, false);

    // Boom barrier
    addBox(g, 0.16, 0.16, 6.5, mats.crimson, -1.2, 1.1, -1.6);
    addHitProxy('second-gate', -107, 4, -82, 10, 8.5, 16);
  }

  // ===========================================================================
  // 3. NEW ACADEMIC BUILDING — 3-Storey C/U-shape wrapping Auditorium
  //    North: x:-24..+20, z:-72..-56 (44x16)
  //    West:  x:-24..-9,  z:-56..-34 (15x22)
  //    South: x:-24..+20, z:-34..-19 (44x15)
  // ===========================================================================
  {
    const g = new THREE.Group();
    group.add(g);

    const nRoof = addModernistWing(g, 44, 16, -2, -64, 3, mats.yellowAcademic, mats.stuccoCream, 3.55, 'x');
    addModernistWing(g, 15, 22, -16.5, -45, 3, mats.yellowAcademic, mats.stuccoCream, 3.55, 'z');
    const sRoof = addModernistWing(g, 44, 15, -2, -26.5, 3, mats.yellowAcademic, mats.stuccoCream, 3.55, 'x');

    // Courtyard paved walkway apron around Auditorium
    addBox(g, 36, 0.14, 24, mats.brickPath, 8, 0.07, -45, false, true);

    // South portico facing Parade Ground + Courts
    addBox(g, 10.5, 4.0, 2.2, mats.stuccoCream, -2, 2.0, -18.0);
    addBox(g, 11.4, 0.45, 2.8, mats.ccrOrange, -2, 4.15, -18.0);
    addSign(
      g,
      'NEW ACADEMIC BUILDING',
      'THREE-STOREY COMPLEX',
      '#1e2621',
      '#f4f1ea',
      '#e6c84a',
      9.4,
      1.35,
      -2,
      12.35,
      -18.92,
      0
    );

    // Ceremonial 2-Flag Stand (BD + CCR College Flag) — placed in the east front of Football Ground
    // facing New Academic Building across the central-west campus road
    addBox(g, 2.6, 0.24, 6.2, mats.brick, -36.2, 0.12, -45);
    addBox(g, 2.1, 0.22, 5.5, mats.stuccoCream, -36.2, 0.35, -45);
    addBox(g, 1.65, 0.18, 4.8, mats.ccrOrange, -36.2, 0.55, -45);
    addFlag(g, 'bd', -36.2, 0.64, -46.5, 11.4, 0.0);
    addFlag(g, 'ccr', -36.2, 0.64, -43.5, 11.4, 1.15);

    // Rooftop details
    addRoofDetails(g, -14, nRoof, -64, true);
    addRoofDetails(g, 11, sRoof, -26.5, false);

    addHitProxy('new-academic', -2, 6.2, -45, 46, 13, 54);
  }

  // ===========================================================================
  // 4. AUDITORIUM — Charcoal grey hall inside New Academic courtyard (6, -45)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(6, 0, -45);
    group.add(g);

    addContactShadow(g, 22, 16, 0, 0);
    // Plinth & main acoustic shell
    addBox(g, 22.6, 0.6, 16.6, mats.concrete, 0, 0.3, 0);
    addBox(g, 21.6, 8.6, 15.2, mats.auditoriumGrey, 0, 4.9, 0);

    // Elevated stage fly-tower on west side
    addBox(g, 6.2, 11.2, 11.6, mats.auditoriumGrey, -7.2, 6.0, 0);
    addBox(g, 6.6, 0.45, 12.2, mats.roofSlate, -7.2, 11.7, 0);

    // Pitched acoustic roof cap
    addBox(g, 22.4, 0.65, 16.2, mats.roofSlate, 0, 9.45, 0);
    addBox(g, 19.6, 0.55, 13.0, mats.concrete, 0.8, 9.95, 0);

    // Vertical acoustic concrete fins along north & south flanks
    for (let fx = -6.5; fx <= 8.5; fx += 2.5) {
      addBox(g, 0.45, 8.0, 0.75, mats.stuccoCream, fx, 4.9, 7.85);
      addBox(g, 0.45, 8.0, 0.75, mats.stuccoCream, fx, 4.9, -7.85);
    }

    // Glazed eastern foyer facing central road
    addBox(g, 1.4, 5.2, 10.6, mats.windowGlow, 10.6, 3.2, 0, false, false);
    addBox(g, 3.6, 0.4, 12.0, mats.stuccoCream, 11.4, 5.8, 0);
    addBox(g, 0.3, 5.4, 0.3, mats.iron, 12.6, 3.0, -5.0);
    addBox(g, 0.3, 5.4, 0.3, mats.iron, 12.6, 3.0, 5.0);

    addSign(
      g,
      'AUDITORIUM',
      'CULTURAL & ASSEMBLY HALL',
      '#24282e',
      '#f4f1ea',
      '#a8b0ba',
      7.4,
      1.25,
      10.95,
      7.45,
      0,
      Math.PI / 2
    );

    addHitProxy('auditorium', 6, 5.5, -45, 23, 12, 17);
  }

  // ===========================================================================
  // 5. OLD ACADEMIC BUILDING — 2-Storey H-Shaped Heritage Block (-70, 54)
  //    Bounds: x: -94..-46 (48), z: +34..+74 (40)
  //    Two long N-S wings facing Main Gate side (west) & Houses/Shaheed Minar (east)
  // ===========================================================================
  {
    const g = new THREE.Group();
    group.add(g);

    // West long wing (Main Gate side): x:-94..-84 (10x40)
    addModernistWing(g, 10, 40, -89, 54, 2, mats.oldAcademic, mats.stuccoCream, 3.85, 'z');
    // East long wing (Houses & Shaheed Minar side): x:-56..-46 (10x40)
    const rE = addModernistWing(g, 10, 40, -51, 54, 2, mats.oldAcademic, mats.stuccoCream, 3.85, 'z');
    // Central connecting bridge: x:-84..-56 (28x10)
    addModernistWing(g, 28, 10, -70, 54, 2, mats.oldAcademic, mats.stuccoCream, 3.85, 'x');

    // North & south landscaped courtyard lawns inside the H arms
    addBox(g, 28, 0.14, 15, mats.grassCampus, -70, 0.07, 41.5, false, true);
    addBox(g, 28, 0.14, 15, mats.grassCampus, -70, 0.07, 66.5, false, true);
    addBox(g, 3.2, 0.18, 22, mats.brickPath, -70, 0.09, 39, false, true);
    addBox(g, 3.2, 0.18, 15, mats.brickPath, -70, 0.09, 66.5, false, true);

    // North main entrance portico on central bridge facing Main Gate road
    addBox(g, 9.4, 4.1, 2.6, mats.stuccoCream, -70, 2.05, 47.8);
    addBox(g, 10.2, 0.45, 3.2, mats.brick, -70, 4.32, 47.8);

    addSign(
      g,
      'OLD ACADEMIC BUILDING',
      '2-STOREY H-BLOCK',
      '#1e2621',
      '#f4f1ea',
      '#e6c84a',
      10.4,
      1.35,
      -70,
      9.15,
      48.88,
      Math.PI
    );

    addRoofDetails(g, -51, rE, 42, true);
    addHitProxy('old-academic', -70, 4.8, 54, 48, 10, 40);
  }

  // ===========================================================================
  // 6. PARADE GROUND + 5 BASKETBALL COURTS + 2 TENNIS COURTS — Red block (-17, -1)
  //    Bounds: x: -44..+9 (53), z: -15..+13 (28)
  // ===========================================================================
  {
    const g = new THREE.Group();
    group.add(g);

    // West section: Open Ceremonial Parade Ground drill apron (x: -44..-31.5 -> 12.5x28)
    addBox(g, 12.9, 0.12, 28.4, mats.concrete, -37.75, 0.06, -1, false, true);
    addBox(g, 12.5, 0.18, 28, mats.paradeRed, -37.75, 0.09, -1, false, true);

    // Subtle crisp parade drill formation lines
    for (let dz = -10; dz <= 8; dz += 4.5) {
      addBox(g, 7.6, 0.02, 0.14, mats.stuccoCream, -36.5, 0.19, dz, false, true);
    }

    // White saluting dais on west parade edge
    addBox(g, 3.0, 0.52, 7.8, mats.stuccoCream, -42.4, 0.34, -1);
    addBox(g, 2.5, 0.14, 7.2, mats.ccrOrange, -42.4, 0.65, -1);

    // East section: 5 Basketball Courts (north row) + 2 Tennis Courts (south row)
    addBox(g, 35.9, 0.12, 28.4, mats.concrete, -8.75, 0.06, -1, false, true);
    addBox(g, 35.5, 0.18, 28, mats.paradeRed, -8.75, 0.09, -1, false, true);

    // Helper for multi-part basketball hoop oriented along Z axis (for N-S courts)
    const addHoopNS = (hx: number, hz: number, facingZ: number) => {
      const hg = new THREE.Group();
      hg.position.set(hx, 0.18, hz);
      // Pole
      addBox(hg, 0.14, 2.85, 0.14, mats.iron, 0, 1.425, 0);
      // Support arm
      addBox(hg, 0.11, 0.11, 0.85, mats.iron, 0, 2.55, facingZ * 0.42);
      // Backboard
      addBox(hg, 1.32, 0.82, 0.09, mats.stuccoCream, 0, 2.65, facingZ * 0.84);
      // Rim ring
      const rimGeo = trackGeo(new THREE.TorusGeometry(0.18, 0.025, 6, 14));
      rimGeo.rotateX(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, mats.ccrOrange);
      rim.position.set(0, 2.4, facingZ * 1.08);
      hg.add(rim);
      g.add(hg);
    };

    // --- 5 Basketball Courts side-by-side (North row: z center = -8.1) ---
    const bCourtW = 5.9;
    const bCourtD = 11.4;
    const bGap = 0.95;
    const bTotalW = 5 * bCourtW + 4 * bGap;
    const bStartX = -8.75 - bTotalW / 2 + bCourtW / 2;
    const bCenterZ = -8.1;

    for (let i = 0; i < 5; i++) {
      const cx = bStartX + i * (bCourtW + bGap);
      const cg = trackGeo(new THREE.PlaneGeometry(bCourtW, bCourtD));
      cg.rotateX(-Math.PI / 2);
      const cm = new THREE.Mesh(cg, mats.courtBasketball);
      cm.position.set(cx, 0.205, bCenterZ);
      cm.receiveShadow = true;
      g.add(cm);

      // North & South hoops on each of the 5 basketball courts (10 hoops total)
      addHoopNS(cx, bCenterZ - bCourtD / 2 - 0.18, 1);
      addHoopNS(cx, bCenterZ + bCourtD / 2 + 0.18, -1);
    }

    // --- 2 Tennis Courts side-by-side (South row: z center = +6.3) ---
    const tCourtW = 15.6;
    const tCourtD = 8.4;
    const tGap = 1.8;
    const tTotalW = 2 * tCourtW + tGap;
    const tStartX = -8.75 - tTotalW / 2 + tCourtW / 2;
    const tCenterZ = 6.3;

    const tennisNetMat = new THREE.MeshStandardMaterial({
      color: 0x1c1f22,
      roughness: 0.9,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    mats.materials.push(tennisNetMat);

    for (let i = 0; i < 2; i++) {
      const cx = tStartX + i * (tCourtW + tGap);
      const tg = trackGeo(new THREE.PlaneGeometry(tCourtW, tCourtD));
      tg.rotateX(-Math.PI / 2);
      const tm = new THREE.Mesh(tg, mats.courtTennis);
      tm.position.set(cx, 0.205, tCenterZ);
      tm.receiveShadow = true;
      g.add(tm);

      // Tennis net running N-S across the center of each E-W court
      addBox(g, 0.11, 0.92, 0.11, mats.iron, cx, 0.64, tCenterZ - 3.55);
      addBox(g, 0.11, 0.92, 0.11, mats.iron, cx, 0.64, tCenterZ + 3.55);
      // Net mesh
      addBox(g, 0.04, 0.72, 7.0, tennisNetMat, cx, 0.56, tCenterZ, false, false);
      // White top net tape
      addBox(g, 0.08, 0.08, 7.08, mats.stuccoCream, cx, 0.94, tCenterZ, false, false);
    }

    // Connecting red pedestrian apron across the internal service road
    addBox(g, 5.2, 0.09, 28, mats.paradeRed, -29, 0.045, -1, false, true);

    addHitProxy('parade-basketball', -17, 2.2, -1, 53, 5, 28);
  }

  // ===========================================================================
  // 7. MOSQUE — Elongated vertical brown-accented block (18.5, 2)
  //    Bounds: x: +13..+24 (11), z: -15..+19 (34)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(18.5, 0, 2);
    group.add(g);

    addContactShadow(g, 12, 34, 0, 0);
    // Raised plinth & wuzu patio
    addBox(g, 11.4, 0.55, 34, mats.concrete, 0, 0.275, 0);
    // Main prayer hall body
    addBox(g, 9.2, 6.4, 24.5, mats.mosqueWhite, 0, 3.75, -1.5);
    // Warm brown parapet & decorative horizontal frieze (matches brown legend!)
    addBox(g, 9.8, 0.95, 25.2, mats.mosqueBrown, 0, 7.15, -1.5);
    addBox(g, 9.5, 0.35, 24.9, mats.mosqueWhite, 0, 7.75, -1.5);

    // Arched east verandah colonnade facing central road
    addBox(g, 1.8, 0.35, 24.5, mats.mosqueBrown, 4.9, 4.6, -1.5);
    for (let z = -12.5; z <= 9.5; z += 4.4) {
      addBox(g, 0.38, 4.1, 0.38, mats.mosqueWhite, 5.3, 2.55, z);
    }

    // Side recessed window niches
    for (let z = -11; z <= 8; z += 4.75) {
      addBox(g, 0.22, 3.1, 2.1, mats.windowGlow, -4.62, 3.6, z, false, false);
      addBox(g, 0.22, 3.1, 2.1, mats.windowGlow, 4.62, 3.6, z, false, false);
    }

    // Central octagonal drum & fluted LatheGeometry onion dome
    const drumGeo = trackGeo(new THREE.CylinderGeometry(3.4, 3.65, 1.8, 12));
    const drum = new THREE.Mesh(drumGeo, mats.mosqueBrown);
    drum.position.set(0, 8.65, -1.5);
    drum.castShadow = true;
    g.add(drum);

    const domePts = [
      new THREE.Vector2(0.0, 4.4),
      new THREE.Vector2(0.35, 3.9),
      new THREE.Vector2(1.4, 3.35),
      new THREE.Vector2(2.65, 2.55),
      new THREE.Vector2(3.45, 1.5),
      new THREE.Vector2(3.62, 0.6),
      new THREE.Vector2(3.25, 0.0),
    ];
    const domeGeo = trackGeo(new THREE.LatheGeometry(domePts, 24));
    const dome = new THREE.Mesh(domeGeo, mats.mosqueWhite);
    dome.position.set(0, 9.45, -1.5);
    dome.castShadow = true;
    g.add(dome);

    // Brass finial + crescent
    const spikeGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.14, 1.9, 8));
    const spike = new THREE.Mesh(spikeGeo, mats.brass);
    spike.position.set(0, 14.4, -1.5);
    g.add(spike);
    const cresGeo = trackGeo(new THREE.TorusGeometry(0.45, 0.08, 8, 18, Math.PI * 1.45));
    const cres = new THREE.Mesh(cresGeo, mats.brass);
    cres.position.set(0, 15.25, -1.5);
    cres.rotation.z = Math.PI * 0.28;
    g.add(cres);

    // Twin slender octagonal minarets (north-east & south-east)
    [-14.2, 13.8].forEach((mz) => {
      const mBase = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.95, 1.25, 12.2, 8)),
        mats.mosqueWhite
      );
      mBase.position.set(3.8, 6.4, mz);
      mBase.castShadow = true;
      g.add(mBase);

      const balc = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.45, 1.15, 0.55, 8)),
        mats.mosqueBrown
      );
      balc.position.set(3.8, 11.4, mz);
      g.add(balc);

      const cap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.7, 0.85, 2.2, 8)),
        mats.mosqueWhite
      );
      cap.position.set(3.8, 13.2, mz);
      g.add(cap);

      const miniDome = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.78, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65)),
        mats.mosqueBrown
      );
      miniDome.position.set(3.8, 14.2, mz);
      g.add(miniDome);

      const mf = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.03, 0.07, 1.2, 6)),
        mats.brass
      );
      mf.position.set(3.8, 15.1, mz);
      g.add(mf);
    });

    // Ablution (Wuzu) tiled reflecting strip on south side
    addBox(g, 8.2, 0.45, 5.2, mats.concrete, -0.4, 0.5, 13.2);
    addBox(g, 6.4, 0.2, 3.6, mats.poolTile, -0.4, 0.65, 13.2, false, true);

    addHitProxy('mosque', 18.5, 7.5, 2, 12, 16, 35);
  }

  // ===========================================================================
  // 8. HOUSES — Iconic 3-Storey H-Shaped Residential Block
  //    Divided strictly BY FLOOR (matching image_724a75ca.png):
  //      Ground Floor (1st): Birshrestho Jahangir House (BJH) — GREEN
  //      Middle Floor (2nd): Titumir House (TH)               — YELLOW
  //      Top Floor    (3rd): Omar Faruque House (OFH)         — BLUE
  //    West wing: x:-25..-14, z:+33..+75 (11x42)
  //    East wing: x:+11..+21, z:+33..+67 (10x34)
  //    Bridge:    x:-14..+11, z:+44..+54 (25x10)
  //    Stem:      x:-5..+4,   z:+54..+68 (9x14)
  // ===========================================================================
  {
    const g = new THREE.Group();
    group.add(g);

    const floorH = 3.65;
    // Helper that wraps a house wing in BJH (Green ground), TH (Yellow mid), OFH (Blue top)
    const addFloorCodedHouseWing = (
      w: number,
      d: number,
      x: number,
      z: number,
      orientAxis: 'x' | 'z'
    ) => {
      const topY = addModernistWing(g, w, d, x, z, 3, mats.mosqueWhite, mats.stuccoCream, floorH, orientAxis);

      // Maroon parapet cap lip (honors the dark-maroon Houses map legend)
      addBox(g, w + 0.52, 0.36, d + 0.52, mats.maroonBrick, x, topY + 0.58, z);

      // Color-coded horizontal floor bands on ALL sides of the wing:
      // floor 0 (ground) = BJH Green, floor 1 (mid) = TH Yellow, floor 2 (top) = OFH Blue
      const floorMats: THREE.Material[] = [
        mats.houseGreen,
        mats.houseYellow,
        mats.houseBlue,
      ];
      floorMats.forEach((fMat, f) => {
        const bandY = 0.55 + f * floorH + 0.62;
        addBox(g, w + 0.24, 1.05, d + 0.24, fMat, x, bandY, z, false, false);
        // Subtle crisp color fascia right beneath each floor slab overhang
        const edgeY = 0.55 + (f + 1) * floorH - 0.16;
        addBox(g, w + 0.9, 0.24, d + 0.9, fMat, x, edgeY, z, false, false);
      });

      return topY;
    };

    const wRoof = addFloorCodedHouseWing(11, 42, -19.5, 54, 'z');
    const eRoof = addFloorCodedHouseWing(10, 34, 16, 50, 'z');
    const cRoof = addFloorCodedHouseWing(25, 10, -1.5, 49, 'x');
    addFloorCodedHouseWing(9, 14, -0.5, 61, 'z');

    // Clear floor-by-floor House signage on West facade facing Shaheed Minar (like image_724a75ca.png)
    addSign(
      g,
      'OMAR FARUQUE HOUSE',
      'OFH · TOP FLOOR (BLUE)',
      '#154b8a',
      '#f4f8ff',
      '#8bc2ff',
      11.0,
      1.0,
      -25.18,
      0.55 + 2 * floorH + 2.9,
      54,
      -Math.PI / 2
    );
    addSign(
      g,
      'TITUMIR HOUSE',
      'TH · MIDDLE FLOOR (YELLOW)',
      '#8c6607',
      '#fffbe6',
      '#f5d142',
      10.4,
      1.0,
      -25.18,
      0.55 + 1 * floorH + 2.9,
      54,
      -Math.PI / 2
    );
    addSign(
      g,
      'BIRSHRESTHO JAHANGIR HOUSE',
      'BJH · GROUND FLOOR (GREEN)',
      '#115230',
      '#f2fff7',
      '#68d69a',
      11.6,
      1.0,
      -25.18,
      0.55 + 0 * floorH + 2.9,
      54,
      -Math.PI / 2
    );

    // Compact floor signage on North facade facing Main Gate road
    addSign(
      g,
      'OFH · BLUE',
      'TOP FLOOR',
      '#154b8a',
      '#f4f8ff',
      '#8bc2ff',
      6.8,
      0.9,
      -19.5,
      0.55 + 2 * floorH + 2.8,
      32.82,
      Math.PI
    );
    addSign(
      g,
      'TH · YELLOW',
      'MIDDLE FLOOR',
      '#8c6607',
      '#fffbe6',
      '#f5d142',
      6.8,
      0.9,
      -19.5,
      0.55 + 1 * floorH + 2.8,
      32.82,
      Math.PI
    );
    addSign(
      g,
      'BJH · GREEN',
      'GROUND FLOOR',
      '#115230',
      '#f2fff7',
      '#68d69a',
      6.8,
      0.9,
      -19.5,
      0.55 + 0 * floorH + 2.8,
      32.82,
      Math.PI
    );

    // Restored north & south courtyard plazas inside the H-Houses arms
    addBox(g, 24, 0.12, 10, mats.brickPath, -1.5, 0.06, 38.5, false, true);
    addBox(g, 14, 0.12, 14, mats.brickPath, -9.5, 0.06, 61, false, true);
    addBox(g, 8, 0.12, 14, mats.brickPath, 7.5, 0.06, 61, false, true);

    // Iconic red rooftop "CCR" signage facing West (above Shaheed Minar) & North
    addSign(
      g,
      'CCR',
      '',
      '#d93c28',
      '#fff8eb',
      '#ff9e42',
      5.4,
      1.75,
      -23.5,
      wRoof + 1.65,
      54,
      -Math.PI / 2
    );
    addSign(
      g,
      'CCR',
      '',
      '#d93c28',
      '#fff8eb',
      '#ff9e42',
      5.2,
      1.65,
      -19.5,
      wRoof + 1.65,
      34.5,
      Math.PI
    );

    // Three House flags on rooftop (Blue OFH, Yellow TH, Green BJH)
    addFlag(g, 'blue', -19.5, wRoof, 41, 7.0, 0.4);
    addFlag(g, 'yellow', -1.5, cRoof, 49, 7.6, 1.5);
    addFlag(g, 'green', 16, eRoof, 36, 7.0, 2.7);

    addRoofDetails(g, -19.5, wRoof, 64, true);
    addRoofDetails(g, 16, eRoof, 58, true);

    addHitProxy('houses-block', -2, 6.5, 51, 46, 13.5, 43);
  }

  // ===========================================================================
  // 8B. CENTRAL SHAHEED MINAR — Centered between H-Shaped Old Academic (-46)
  //     and H-Shaped Houses (-25), facing West (-X) with Houses behind it
  //     Modeled faithfully after uploaded image_724a75ca.png
  // ===========================================================================
  {
    const sm = new THREE.Group();
    sm.position.set(-35.5, 0, 54);
    // Rotate so monument front faces West (-X) toward Old Academic H-Building
    // while the 3-floor BJH/TH/OFH Houses rise straight behind it (East +X)
    sm.rotation.y = Math.PI / 2;
    group.add(sm);

    // Red tiled approach walkways:
    // West toward Old Academic East wing (local -Z maps to world -X)
    addBox(sm, 3.6, 0.08, 6.2, mats.shahidRed, 0, 0.04, -7.8, false, true);
    // East toward Houses West wing (local +Z maps to world +X)
    addBox(sm, 3.6, 0.08, 6.0, mats.shahidRed, 0, 0.04, 7.8, false, true);
    // Front north-south promenade strip parallel to monument (local X axis)
    addBox(sm, 24.0, 0.07, 1.6, mats.shahidRed, 0, 0.035, -6.2, false, true);

    // Helper for elongated octagonal stepped podium tier
    const makeOctagonTier = (halfW: number, halfD: number, chamfer: number, height: number, yBase: number) => {
      const s = new THREE.Shape();
      s.moveTo(-halfW + chamfer, -halfD);
      s.lineTo(halfW - chamfer, -halfD);
      s.lineTo(halfW, -halfD + chamfer);
      s.lineTo(halfW, halfD - chamfer);
      s.lineTo(halfW - chamfer, halfD);
      s.lineTo(-halfW + chamfer, halfD);
      s.lineTo(-halfW, halfD - chamfer);
      s.lineTo(-halfW, -halfD + chamfer);
      s.closePath();

      const geo = trackGeo(
        new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false })
      );
      geo.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(geo, mats.shahidRed);
      m.position.y = yBase + height;
      m.castShadow = true;
      m.receiveShadow = true;
      sm.add(m);
    };

    // 4-tier stepped red octagonal platform (matching photo steps)
    makeOctagonTier(8.2, 4.9, 1.9, 0.24, 0.0);
    makeOctagonTier(7.6, 4.35, 1.75, 0.24, 0.24);
    makeOctagonTier(7.0, 3.8, 1.6, 0.24, 0.48);
    makeOctagonTier(6.4, 3.25, 1.45, 0.24, 0.72);

    const deckY = 0.96;

    // Crimson red circular sun disc behind center tall frame
    const sunDiscMat = new THREE.MeshStandardMaterial({
      color: 0xd11d24,
      roughness: 0.62,
      metalness: 0.02,
    });
    mats.materials.push(sunDiscMat);
    const discGeo = trackGeo(new THREE.CylinderGeometry(2.05, 2.05, 0.22, 32));
    discGeo.rotateX(Math.PI / 2);
    const disc = new THREE.Mesh(discGeo, sunDiscMat);
    disc.position.set(0, deckY + 2.25, 0.9);
    disc.castShadow = true;
    sm.add(disc);

    // Helper for a white Shaheed Minar frame with crisp dark trim edge
    const trimEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c2d,
      roughness: 0.75,
    });
    mats.materials.push(trimEdgeMat);

    const addFrame = (
      cx: number,
      cz: number,
      pillarOffsetsX: number[],
      height: number,
      pillarW: number,
      pillarD: number,
      tiltForward = false
    ) => {
      const fg = new THREE.Group();
      fg.position.set(cx, deckY, cz);
      const minX = Math.min(...pillarOffsetsX);
      const maxX = Math.max(...pillarOffsetsX);
      const beamW = maxX - minX + pillarW;

      pillarOffsetsX.forEach((ox) => {
        addBox(fg, pillarW, height, pillarD, mats.mosqueWhite, ox, height / 2, 0);
        addBox(fg, 0.04, height, pillarD + 0.03, trimEdgeMat, ox - pillarW / 2, height / 2, 0, false, false);
        addBox(fg, 0.04, height, pillarD + 0.03, trimEdgeMat, ox + pillarW / 2, height / 2, 0, false, false);
      });

      if (tiltForward) {
        const capGroup = new THREE.Group();
        capGroup.position.set((minX + maxX) / 2, height - 0.05, 0);
        capGroup.rotation.x = -0.32;
        addBox(capGroup, beamW + 0.08, 0.65, pillarD + 0.14, mats.mosqueWhite, 0, 0.3, -0.06);
        addBox(capGroup, beamW + 0.1, 0.07, pillarD + 0.18, trimEdgeMat, 0, 0.63, -0.06, false, false);
        fg.add(capGroup);
      } else {
        addBox(fg, beamW + 0.04, 0.38, pillarD + 0.04, mats.mosqueWhite, (minX + maxX) / 2, height + 0.16, 0);
        addBox(fg, beamW + 0.08, 0.05, pillarD + 0.08, trimEdgeMat, (minX + maxX) / 2, height + 0.36, 0, false, false);
      }

      sm.add(fg);
    };

    // Center tall 4-pillar portal frame (exact structure from image_724a75ca.png)
    addFrame(0, 0.25, [-1.42, -0.47, 0.47, 1.42], 3.95, 0.34, 0.42, true);
    // Mid-left & mid-right medium twin-pillar frames
    addFrame(-3.1, 0.0, [-0.52, 0.52], 3.2, 0.3, 0.36, false);
    addFrame(3.1, 0.0, [-0.52, 0.52], 3.2, 0.3, 0.36, false);
    // Far-left & far-right short twin-pillar frames
    addFrame(-5.1, -0.25, [-0.46, 0.46], 2.55, 0.27, 0.32, false);
    addFrame(5.1, -0.25, [-0.46, 0.46], 2.55, 0.27, 0.32, false);

    addHitProxy('shahid-minar', -35.5, 3.2, 54, 11, 7, 17);
  }

  // ===========================================================================
  // 9. CANTEEN — Pink square at bottom-left of H-Houses courtyard (-6.5, 72.5)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-6.5, 0, 72.5);
    group.add(g);

    addContactShadow(g, 7.5, 7.5, 0, 0);
    addBox(g, 7.2, 0.35, 7.2, mats.concrete, 0, 0.175, 0);
    addBox(g, 6.6, 3.8, 6.6, mats.canteenPink, 0, 2.25, 0);
    addBox(g, 7.4, 0.4, 7.4, mats.stuccoCream, 0, 4.3, 0);
    addBox(g, 4.2, 1.4, 0.18, mats.windowGlow, 0, 2.1, -3.32, false, false);
    addBox(g, 4.8, 0.2, 1.2, mats.crimson, 0, 3.05, -3.7);

    // Two little outdoor tables north of canteen
    [-2.0, 2.0].forEach((tx) => {
      const tTop = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.65, 0.65, 0.1, 10)),
        mats.stuccoCream
      );
      tTop.position.set(tx, 0.85, -4.6);
      g.add(tTop);
      const tLeg = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.82, 8)),
        mats.iron
      );
      tLeg.position.set(tx, 0.42, -4.6);
      g.add(tLeg);
    });

    addSign(
      g,
      'CANTEEN',
      'CADET TUCK SHOP',
      '#5b2434',
      '#fff5f8',
      '#f2b6c6',
      4.8,
      0.85,
      0,
      3.8,
      3.34,
      0
    );

    addHitProxy('canteen', -6.5, 2.5, 72.5, 8, 5, 8);
  }

  // ===========================================================================
  // 10. DINING HALL — Single-storey orange hall shifted east toward Hospital (17.2, 73.5)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(17.2, 0, 73.5);
    group.add(g);

    addContactShadow(g, 16.5, 9.5, 0, 0);
    // Low 1-floor plinth & orange masonry walls
    addBox(g, 16.2, 0.35, 9.2, mats.concrete, 0, 0.175, 0);
    addBox(g, 15.5, 3.55, 8.6, mats.diningOrange, 0, 2.125, 0);
    // Crisp flat single-storey concrete cornice roof overhang (no 2nd floor monitor)
    addBox(g, 16.4, 0.38, 9.5, mats.stuccoCream, 0, 4.05, 0);
    addBox(g, 15.8, 0.18, 8.9, mats.roofTile, 0, 4.3, 0, false, true);

    // Single-floor ribbon window bays
    addBox(g, 12.8, 1.45, 0.2, mats.windowGlow, 0, 2.25, 4.32, false, false);
    addBox(g, 12.8, 1.45, 0.2, mats.windowGlow, 0, 2.25, -4.32, false, false);

    // Covered north portico facing Houses courtyard
    addBox(g, 5.2, 0.26, 1.7, mats.stuccoCream, 0, 3.15, -5.0);
    addBox(g, 0.26, 3.15, 0.26, mats.stuccoCream, -2.2, 1.575, -5.65);
    addBox(g, 0.26, 3.15, 0.26, mats.stuccoCream, 2.2, 1.575, -5.65);

    addSign(
      g,
      'DINING HALL',
      'CADET MESS · 1 FLOOR',
      '#5b2e0b',
      '#fff8eb',
      '#f2a65a',
      6.6,
      0.98,
      0,
      3.55,
      4.34,
      0
    );

    addHitProxy('dining-hall', 17.2, 2.6, 73.5, 16.5, 5.5, 10);
  }

  // ===========================================================================
  // 11. GAMES STORE — Light grey block north of Main Gate road (-62, 2.5)
  //     Bounds: x: -74..-50 (24), z: -12..+17 (29)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-62, 0, 2.5);
    group.add(g);

    addContactShadow(g, 24.5, 29, 0, 0);
    addBox(g, 24.2, 0.45, 28.4, mats.concrete, 0, 0.225, 0);
    addBox(g, 23.2, 5.2, 27.4, mats.gamesStoreGrey, 0, 3.05, 0);
    addBox(g, 23.8, 0.45, 28.0, mats.stuccoCream, 0, 5.8, 0);
    addBox(g, 22.0, 0.22, 26.2, mats.roofSlate, 0, 6.08, 0, false, true);

    // Structural pilasters
    [-9.5, -3.2, 3.2, 9.5].forEach((px) => {
      addBox(g, 0.5, 5.3, 27.8, mats.stuccoCream, px, 3.0, 0);
    });

    // Wide bay roll-up doors facing south (Main Gate road) & east (Parade Ground)
    addBox(g, 4.4, 3.2, 0.22, mats.iron, -6.3, 2.0, 13.75);
    addBox(g, 4.4, 3.2, 0.22, mats.iron, 6.3, 2.0, 13.75);
    addBox(g, 0.22, 3.2, 4.6, mats.iron, 11.65, 2.0, -5.5);
    addBox(g, 0.22, 3.2, 4.6, mats.iron, 11.65, 2.0, 5.5);

    // High clerestory ribbon
    addBox(g, 19.2, 0.85, 0.2, mats.windowGlow, 0, 4.5, 13.72, false, false);
    addBox(g, 19.2, 0.85, 0.2, mats.windowGlow, 0, 4.5, -13.72, false, false);

    addSign(
      g,
      'GAMES STORE',
      'SPORTS EQUIPMENT DEPOT',
      '#2c3138',
      '#f4f1ea',
      '#b9bdc2',
      8.4,
      1.25,
      0,
      4.9,
      13.78,
      0
    );

    addHitProxy('games-store', -62, 3.2, 2.5, 24, 7, 28);
  }

  // ===========================================================================
  // 12. HOSPITAL (IR) — Lime-green medical block (44.5, 72.5)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(44.5, 0, 72.5);
    group.add(g);

    addContactShadow(g, 15.5, 9.5, 0, 0);
    addBox(g, 15.4, 0.4, 9.4, mats.concrete, 0, 0.2, 0);
    addBox(g, 14.6, 4.4, 8.6, mats.mosqueWhite, 0, 2.6, 0);
    // Bold lime-green trim & base band matching the map legend
    addBox(g, 15.0, 0.95, 9.0, mats.hospitalLime, 0, 4.95, 0);
    addBox(g, 14.8, 0.75, 8.8, mats.hospitalLime, 0, 0.75, 0);

    // Ambulance portico canopy facing north stub road
    addBox(g, 5.4, 0.38, 2.8, mats.hospitalLime, 0, 3.6, -5.4);
    addBox(g, 0.28, 3.5, 0.28, mats.mosqueWhite, -2.3, 1.85, -6.5);
    addBox(g, 0.28, 3.5, 0.28, mats.mosqueWhite, 2.3, 1.85, -6.5);

    // 3D Red Medical Cross emblems (north facade + roof)
    addBox(g, 1.4, 0.42, 0.16, mats.crimson, 0, 4.95, -4.55);
    addBox(g, 0.42, 1.4, 0.16, mats.crimson, 0, 4.95, -4.55);
    addBox(g, 2.6, 0.2, 0.8, mats.crimson, 0, 5.52, 0);
    addBox(g, 0.8, 0.2, 2.6, mats.crimson, 0, 5.52, 0);

    // Clean window strips
    addBox(g, 11.4, 1.45, 0.18, mats.windowGlow, 0, 2.7, -4.32, false, false);
    addBox(g, 11.4, 1.45, 0.18, mats.windowGlow, 0, 2.7, 4.32, false, false);

    addSign(
      g,
      'HOSPITAL (IR)',
      'MEDICAL INSPECTION ROOM',
      '#284214',
      '#f8fff0',
      '#a7c957',
      6.6,
      1.05,
      0,
      4.2,
      -4.55,
      Math.PI
    );

    addHitProxy('hospital', 44.5, 3, 72.5, 16, 6.5, 10);
  }

  // ===========================================================================
  // 13. SWIMMING POOL — Purple corner block bottom-right (84.5, 68.5)
  //     Bounds: x: +76..+93 (17), z: +59..+78 (19)
  // ===========================================================================
  {
    const g = new THREE.Group();
    g.position.set(84.5, 0, 68.5);
    group.add(g);

    const purpleWallMat = new THREE.MeshStandardMaterial({
      color: 0x8d3da8,
      roughness: 0.72,
      metalness: 0.04,
    });
    const purpleCopingMat = new THREE.MeshStandardMaterial({
      color: 0x6f2d87,
      roughness: 0.65,
      metalness: 0.06,
    });
    mats.materials.push(purpleWallMat, purpleCopingMat);

    // Sun deck slab
    addBox(g, 17.6, 0.36, 19.6, mats.concrete, 0, 0.18, 0, false, true);
    // Low purple perimeter privacy wall matching legend color!
    addBox(g, 17.6, 1.55, 0.45, purpleWallMat, 0, 0.95, -9.6);
    addBox(g, 17.6, 1.55, 0.45, purpleWallMat, 0, 0.95, 9.6);
    addBox(g, 0.45, 1.55, 19.6, purpleWallMat, -8.6, 0.95, 0);
    addBox(g, 0.45, 1.55, 19.6, purpleWallMat, 8.6, 0.95, 0);
    // Coping outer rim & tiled basin floor + translucent water
    addBox(g, 12.2, 0.16, 14.6, purpleCopingMat, 0, 0.42, -0.8, false, true);
    addBox(g, 10.8, 0.12, 13.2, mats.poolTile, 0, 0.5, -0.8, false, true);
    const waterGeo = trackGeo(new THREE.PlaneGeometry(10.6, 13.0));
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, mats.poolWater);
    water.position.set(0, 0.62, -0.8);
    g.add(water);

    // 4 Starting blocks on north end
    [-3.4, -1.15, 1.15, 3.4].forEach((bx) => {
      addBox(g, 0.65, 0.45, 0.65, mats.stuccoCream, bx, 0.72, -7.85);
      addBox(g, 0.72, 0.1, 0.72, mats.ccrOrange, bx, 0.96, -7.85);
    });

    // Small filtration/changing pavilion along south wall
    addBox(g, 11.4, 2.75, 2.6, mats.mosqueWhite, 0, 1.65, 7.8);
    addBox(g, 12.0, 0.35, 3.1, purpleWallMat, 0, 3.12, 7.8);

    addSign(
      g,
      'SWIMMING POOL',
      'CCR AQUATIC COMPLEX',
      '#3a144a',
      '#faf5ff',
      '#c77ee0',
      6.4,
      1.0,
      0,
      2.65,
      6.48,
      Math.PI
    );

    addHitProxy('swimming-pool', 84.5, 1.8, 68.5, 18, 4, 20);
  }

  return {
    group,
    hitProxies,
    flags,
    lampPositions,
    disposables: { geometries, textures },
  };
}
