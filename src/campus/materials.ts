import * as THREE from 'three';

export interface CampusMaterials {
  brick: THREE.MeshStandardMaterial;
  brickDark: THREE.MeshStandardMaterial;
  maroonBrick: THREE.MeshStandardMaterial;
  yellowAcademic: THREE.MeshStandardMaterial;
  oldAcademic: THREE.MeshStandardMaterial;
  stucco: THREE.MeshStandardMaterial;
  stuccoCream: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  auditoriumGrey: THREE.MeshStandardMaterial;
  gamesStoreGrey: THREE.MeshStandardMaterial;
  louverWall: THREE.MeshStandardMaterial;
  paradeRed: THREE.MeshStandardMaterial;
  canteenPink: THREE.MeshStandardMaterial;
  diningOrange: THREE.MeshStandardMaterial;
  hospitalLime: THREE.MeshStandardMaterial;
  roofTile: THREE.MeshStandardMaterial;
  roofSlate: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  asphalt: THREE.MeshStandardMaterial;
  brickPath: THREE.MeshStandardMaterial;
  grassCampus: THREE.MeshStandardMaterial;
  grassOuter: THREE.MeshStandardMaterial;
  grassOval: THREE.MeshStandardMaterial;
  grassFootball: THREE.MeshStandardMaterial;
  cinderTrack: THREE.MeshStandardMaterial;
  poolWater: THREE.MeshPhysicalMaterial;
  poolTile: THREE.MeshStandardMaterial;
  pondWater: THREE.MeshPhysicalMaterial;
  mosqueBrown: THREE.MeshStandardMaterial;
  mosqueWhite: THREE.MeshStandardMaterial;
  crimson: THREE.MeshStandardMaterial;
  ccrOrange: THREE.MeshStandardMaterial;
  houseBlue: THREE.MeshStandardMaterial;
  houseYellow: THREE.MeshStandardMaterial;
  houseGreen: THREE.MeshStandardMaterial;
  courtBasketball: THREE.MeshStandardMaterial;
  courtTennis: THREE.MeshStandardMaterial;
  shahidRed: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  contactShadowTex: THREE.CanvasTexture;
  textures: THREE.Texture[];
  materials: THREE.Material[];
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

function configureTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  textColor: string,
  accentColor: string,
  width = 512,
  height = 128
): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(width, height);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = Math.max(4, height * 0.05);
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.font = `700 ${Math.round(height * 0.34)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(title, width / 2, subtitle ? height * 0.42 : height * 0.5);

  if (subtitle) {
    ctx.fillStyle = accentColor;
    ctx.font = `600 ${Math.round(height * 0.2)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(subtitle, width / 2, height * 0.72);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createFlagTexture(
  kind: 'bd' | 'ccr' | 'blue' | 'yellow' | 'green'
): THREE.CanvasTexture {
  const { c, ctx } = makeCanvas(256, 160);
  if (kind === 'bd') {
    ctx.fillStyle = '#006a4e';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#e8293f';
    ctx.beginPath();
    ctx.arc(112, 80, 44, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ccr') {
    // Exact CCR College Flag from Untitled_c17a6ae6.png:
    // Left vertical orange hoist band (~24%) + Navy Blue / Yellow / Green horizontal stripes
    const hoistW = Math.round(256 * 0.24);
    const stripeH = 160 / 3;
    ctx.fillStyle = '#f57e32';
    ctx.fillRect(0, 0, hoistW, 160);
    ctx.fillStyle = '#181d4c';
    ctx.fillRect(hoistW, 0, 256 - hoistW, stripeH);
    ctx.fillStyle = '#f8ed18';
    ctx.fillRect(hoistW, stripeH, 256 - hoistW, stripeH);
    ctx.fillStyle = '#08b314';
    ctx.fillRect(hoistW, stripeH * 2, 256 - hoistW, 160 - stripeH * 2);
  } else {
    const bg =
      kind === 'blue' ? '#2261b8' : kind === 'yellow' ? '#d99b18' : '#1f7a4c';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(0, 68, 256, 24);
    ctx.beginPath();
    ctx.arc(128, 80, 28, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff8eb';
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCampusMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): CampusMaterials {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Helper brick generator
  const makeBrick = (rBase: number, gBase: number, bBase: number, seed: number) => {
    const bc = makeCanvas(256, 256);
    const bumpC = makeCanvas(256, 256);
    const rng = seededRand(seed);
    const { ctx } = bc;
    const bctx = bumpC.ctx;
    ctx.fillStyle = '#c8bfb2';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#484848';
    bctx.fillRect(0, 0, 256, 256);
    const rows = 16;
    const cols = 8;
    const rh = 256 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw / 2;
      for (let col = -1; col <= cols; col++) {
        const v = rng();
        const rr = Math.round(rBase + (v - 0.5) * 26);
        const gg = Math.round(gBase + (v - 0.5) * 16);
        const bb = Math.round(bBase + (v - 0.5) * 14);
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
        ctx.fillRect(col * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
        const bv = Math.round(178 + (v - 0.5) * 44);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(col * cw + off + 1.5, r * rh + 1.5, cw - 3, rh - 3);
      }
    }
    return {
      map: trackTex(configureTex(bc.c, 3, 2, maxAniso, true)),
      bump: trackTex(configureTex(bumpC.c, 3, 2, maxAniso, false)),
    };
  };

  const kilnBrick = makeBrick(156, 86, 64, 1979);
  const maroonBrickTex = makeBrick(118, 32, 34, 1984);

  // Lime plaster stucco
  const stuccoC = makeCanvas(256, 256);
  {
    const rng = seededRand(2025);
    const { ctx } = stuccoC;
    ctx.fillStyle = '#f0ebe1';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const a = 0.025 + rng() * 0.035;
      ctx.fillStyle =
        rng() > 0.5 ? `rgba(255,253,248,${a})` : `rgba(165,154,138,${a})`;
      ctx.beginPath();
      ctx.arc(rng() * 256, rng() * 256, 2 + rng() * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const stuccoMap = trackTex(configureTex(stuccoC.c, 2, 2, maxAniso, true));

  // Brise-soleil concrete louver pattern
  const louverC = makeCanvas(256, 256);
  {
    const { ctx } = louverC;
    ctx.fillStyle = '#2d353b';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = '#ebe5d8';
      ctx.fillRect(x, 0, 9, 256);
      ctx.fillStyle = '#cbc3b4';
      ctx.fillRect(x + 9, 0, 3, 256);
    }
    for (let y = 0; y < 256; y += 64) {
      ctx.fillStyle = '#ebe5d8';
      ctx.fillRect(0, y, 256, 10);
    }
  }
  const louverMap = trackTex(configureTex(louverC.c, 2, 1, maxAniso, true));

  // Athletics Oval Turf (vertical elongated oval)
  const ovalC = makeCanvas(512, 768);
  {
    const { ctx } = ovalC;
    const stripes = 18;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#4d8a42' : '#407637';
      ctx.fillRect(0, (i * 768) / stripes, 512, 768 / stripes + 1);
    }
    ctx.strokeStyle = 'rgba(248,248,242,0.68)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(256, 384, 210, 325, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(256, 384, 185, 298, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Cricket strip center
    ctx.fillStyle = '#c4ab7d';
    ctx.fillRect(240, 330, 32, 108);
  }
  const ovalMap = trackTex(configureTex(ovalC.c, 1, 1, maxAniso, true));
  ovalMap.wrapS = THREE.ClampToEdgeWrapping;
  ovalMap.wrapT = THREE.ClampToEdgeWrapping;

  // Football Field Turf
  const footC = makeCanvas(512, 512);
  {
    const { ctx } = footC;
    const stripes = 12;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3c8c42' : '#327838';
      ctx.fillRect((i * 512) / stripes, 0, 512 / stripes + 1, 512);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 5;
    ctx.strokeRect(42, 42, 428, 428);
    ctx.beginPath();
    ctx.moveTo(42, 256);
    ctx.lineTo(470, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 256, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(156, 42, 200, 68);
    ctx.strokeRect(156, 402, 200, 68);
  }
  const footMap = trackTex(configureTex(footC.c, 1, 1, maxAniso, true));
  footMap.wrapS = THREE.ClampToEdgeWrapping;
  footMap.wrapT = THREE.ClampToEdgeWrapping;

  // Natural Rangpur Grass
  const grassC = makeCanvas(256, 256);
  {
    const rng = seededRand(404);
    const { ctx } = grassC;
    ctx.fillStyle = '#4f7a3f';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle =
        rng() > 0.45 ? 'rgba(104,142,76,0.14)' : 'rgba(52,82,42,0.15)';
      ctx.beginPath();
      ctx.arc(rng() * 256, rng() * 256, 2 + rng() * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const grassCampusMap = trackTex(configureTex(grassC.c, 14, 14, maxAniso, true));
  const grassOuterMap = trackTex(configureTex(grassC.c, 42, 42, maxAniso, true));

  // Brick path
  const pathC = makeCanvas(256, 256);
  {
    const rng = seededRand(515);
    const { ctx } = pathC;
    ctx.fillStyle = '#9b8370';
    ctx.fillRect(0, 0, 256, 256);
    const s = 16;
    for (let y = 0; y < 256; y += s) {
      for (let x = 0; x < 256; x += s * 2) {
        const off = ((y / s) % 2) * s;
        const sh = Math.round((rng() - 0.5) * 20);
        ctx.fillStyle = `rgb(${152 + sh},${98 + Math.round(sh * 0.6)},${78 + Math.round(sh * 0.5)})`;
        ctx.fillRect((x + off) % 256, y + 1, s * 2 - 2, s - 2);
      }
    }
  }
  const pathMap = trackTex(configureTex(pathC.c, 8, 2, maxAniso, true));

  // Asphalt Road
  const roadC = makeCanvas(256, 256);
  {
    const rng = seededRand(999);
    const { ctx } = roadC;
    ctx.fillStyle = '#38404f';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const v = Math.round(52 + rng() * 26);
      ctx.fillStyle = `rgba(${v},${v + 4},${v + 12},0.35)`;
      ctx.fillRect(rng() * 256, rng() * 256, 2, 2);
    }
  }
  const roadMap = trackTex(configureTex(roadC.c, 1, 10, maxAniso, true));

  // Pool Tiles
  const poolC = makeCanvas(256, 512);
  {
    const { ctx } = poolC;
    ctx.fillStyle = '#1b8ec2';
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#0c3f6e';
    [40, 100, 156, 216].forEach((lx) => {
      ctx.fillRect(lx - 4, 34, 8, 444);
      ctx.fillRect(lx - 14, 34, 28, 6);
      ctx.fillRect(lx - 14, 472, 28, 6);
    });
  }
  const poolTileMap = trackTex(configureTex(poolC.c, 1, 1, maxAniso, true));
  poolTileMap.wrapS = THREE.ClampToEdgeWrapping;
  poolTileMap.wrapT = THREE.ClampToEdgeWrapping;

  // Single crisp vertical N-S Basketball court markings (used 5x side-by-side)
  const bballC = makeCanvas(256, 512);
  {
    const { ctx } = bballC;
    // Deep terracotta-orange playing surface framed by crisp white lines
    ctx.fillStyle = '#9c322b';
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = '#b93f32';
    ctx.fillRect(14, 14, 228, 484);

    ctx.strokeStyle = 'rgba(255,252,245,0.9)';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 228, 484);

    // Half-court line & center circle
    ctx.beginPath();
    ctx.moveTo(14, 256);
    ctx.lineTo(242, 256);
    ctx.stroke();

    ctx.fillStyle = '#235c8f';
    ctx.beginPath();
    ctx.arc(128, 256, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Painted keys & 3-point arcs (top and bottom)
    ctx.fillStyle = '#235c8f';
    ctx.fillRect(86, 14, 84, 108);
    ctx.strokeRect(86, 14, 84, 108);
    ctx.beginPath();
    ctx.arc(128, 122, 34, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 48, 92, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();

    ctx.fillRect(86, 390, 84, 108);
    ctx.strokeRect(86, 390, 84, 108);
    ctx.beginPath();
    ctx.arc(128, 390, 34, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 464, 92, 1.14 * Math.PI, 1.86 * Math.PI);
    ctx.stroke();
  }
  const bballMap = trackTex(configureTex(bballC.c, 1, 1, maxAniso, true));
  bballMap.wrapS = THREE.ClampToEdgeWrapping;
  bballMap.wrapT = THREE.ClampToEdgeWrapping;

  // Single crisp horizontal E-W Tennis court markings (used 2x side-by-side)
  const tennisC = makeCanvas(512, 256);
  {
    const { ctx } = tennisC;
    // Deep court green apron + rich blue inner playing court
    ctx.fillStyle = '#246b47';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#1f5b8f';
    ctx.fillRect(42, 30, 428, 196);

    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 4;
    // Doubles outer rectangle
    ctx.strokeRect(42, 30, 428, 196);
    // Singles inner sidelines
    ctx.beginPath();
    ctx.moveTo(42, 54);
    ctx.lineTo(470, 54);
    ctx.moveTo(42, 202);
    ctx.lineTo(470, 202);
    // Service lines
    ctx.moveTo(148, 54);
    ctx.lineTo(148, 202);
    ctx.moveTo(364, 54);
    ctx.lineTo(364, 202);
    // Center service line
    ctx.moveTo(148, 128);
    ctx.lineTo(364, 128);
    // Center net dashed mark & baseline notches
    ctx.moveTo(256, 22);
    ctx.lineTo(256, 234);
    ctx.moveTo(42, 128);
    ctx.lineTo(54, 128);
    ctx.moveTo(470, 128);
    ctx.lineTo(458, 128);
    ctx.stroke();
  }
  const tennisMap = trackTex(configureTex(tennisC.c, 1, 1, maxAniso, true));
  tennisMap.wrapS = THREE.ClampToEdgeWrapping;
  tennisMap.wrapT = THREE.ClampToEdgeWrapping;

  // Contact shadow
  const shC = makeCanvas(128, 128);
  {
    const { ctx } = shC;
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(12, 18, 14, 0.36)');
    g.addColorStop(0.55, 'rgba(12, 18, 14, 0.14)');
    g.addColorStop(1, 'rgba(12, 18, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const contactShadowTex = trackTex(new THREE.CanvasTexture(shC.c));

  return {
    brick: trackMat(
      new THREE.MeshStandardMaterial({
        map: kilnBrick.map,
        bumpMap: kilnBrick.bump,
        bumpScale: 0.07,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    brickDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x703e2f,
        bumpMap: kilnBrick.bump,
        bumpScale: 0.05,
        roughness: 0.9,
        metalness: 0.02,
      })
    ),
    maroonBrick: trackMat(
      new THREE.MeshStandardMaterial({
        map: maroonBrickTex.map,
        bumpMap: maroonBrickTex.bump,
        bumpScale: 0.08,
        roughness: 0.84,
        metalness: 0.03,
      })
    ),
    yellowAcademic: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6c84a,
        map: stuccoMap,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    oldAcademic: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xdfbe44,
        map: stuccoMap,
        roughness: 0.82,
        metalness: 0.02,
      })
    ),
    stucco: trackMat(
      new THREE.MeshStandardMaterial({
        map: stuccoMap,
        roughness: 0.8,
        metalness: 0.02,
      })
    ),
    stuccoCream: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe5ddd0,
        map: stuccoMap,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    concrete: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbcb7ae,
        roughness: 0.9,
        metalness: 0.03,
      })
    ),
    auditoriumGrey: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6f747a,
        map: stuccoMap,
        roughness: 0.76,
        metalness: 0.08,
      })
    ),
    gamesStoreGrey: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb9bdc2,
        map: stuccoMap,
        roughness: 0.84,
        metalness: 0.04,
      })
    ),
    louverWall: trackMat(
      new THREE.MeshStandardMaterial({
        map: louverMap,
        roughness: 0.72,
        metalness: 0.05,
      })
    ),
    paradeRed: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xba3a32,
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    canteenPink: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6b4c0,
        map: stuccoMap,
        roughness: 0.8,
        metalness: 0.02,
      })
    ),
    diningOrange: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xde8232,
        map: stuccoMap,
        roughness: 0.78,
        metalness: 0.03,
      })
    ),
    hospitalLime: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xa7c957,
        map: stuccoMap,
        roughness: 0.78,
        metalness: 0.02,
      })
    ),
    roofTile: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f4a36,
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    roofSlate: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x525860,
        roughness: 0.68,
        metalness: 0.2,
      })
    ),
    windowGlass: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x385263,
        roughness: 0.16,
        metalness: 0.16,
        reflectivity: 0.85,
        clearcoat: isSoftwareGl ? 0.2 : 0.85,
      })
    ),
    windowGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3c5261,
        emissive: 0xffc87e,
        emissiveIntensity: 0.0,
        roughness: 0.25,
        metalness: 0.1,
      })
    ),
    darkWood: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4e3726,
        roughness: 0.82,
        metalness: 0.03,
      })
    ),
    brass: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xcfa04c,
        roughness: 0.28,
        metalness: 0.86,
      })
    ),
    iron: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x262b30,
        roughness: 0.46,
        metalness: 0.78,
      })
    ),
    asphalt: trackMat(
      new THREE.MeshStandardMaterial({
        map: roadMap,
        roughness: 0.92,
        metalness: 0.02,
      })
    ),
    brickPath: trackMat(
      new THREE.MeshStandardMaterial({
        map: pathMap,
        roughness: 0.9,
        metalness: 0.02,
      })
    ),
    grassCampus: trackMat(
      new THREE.MeshStandardMaterial({
        map: grassCampusMap,
        roughness: 0.95,
        metalness: 0,
      })
    ),
    grassOuter: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8ea378,
        map: grassOuterMap,
        roughness: 0.96,
        metalness: 0,
      })
    ),
    grassOval: trackMat(
      new THREE.MeshStandardMaterial({
        map: ovalMap,
        roughness: 0.92,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    ),
    grassFootball: trackMat(
      new THREE.MeshStandardMaterial({
        map: footMap,
        roughness: 0.92,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    ),
    cinderTrack: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x9c654d,
        roughness: 0.94,
        metalness: 0,
      })
    ),
    poolWater: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x21a2d8,
        roughness: 0.08,
        metalness: 0.08,
        transparent: true,
        opacity: 0.56,
        clearcoat: 1.0,
      })
    ),
    poolTile: trackMat(
      new THREE.MeshStandardMaterial({
        map: poolTileMap,
        roughness: 0.36,
        metalness: 0.04,
      })
    ),
    pondWater: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x285c62,
        roughness: 0.16,
        metalness: 0.14,
        reflectivity: 0.85,
        clearcoat: isSoftwareGl ? 0.3 : 1.0,
      })
    ),
    mosqueBrown: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8a5a42,
        roughness: 0.65,
        metalness: 0.04,
      })
    ),
    mosqueWhite: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4f1ea,
        roughness: 0.72,
        metalness: 0.02,
      })
    ),
    crimson: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc43232,
        roughness: 0.65,
        metalness: 0.04,
      })
    ),
    ccrOrange: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe87222,
        roughness: 0.55,
        metalness: 0.06,
      })
    ),
    houseBlue: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x235ca8,
        roughness: 0.56,
        metalness: 0.06,
      })
    ),
    houseYellow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xcf9419,
        roughness: 0.56,
        metalness: 0.06,
      })
    ),
    houseGreen: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x217047,
        roughness: 0.56,
        metalness: 0.06,
      })
    ),
    courtBasketball: trackMat(
      new THREE.MeshStandardMaterial({
        map: bballMap,
        roughness: 0.84,
        metalness: 0.02,
      })
    ),
    courtTennis: trackMat(
      new THREE.MeshStandardMaterial({
        map: tennisMap,
        roughness: 0.82,
        metalness: 0.02,
      })
    ),
    shahidRed: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc94f55,
        roughness: 0.8,
        metalness: 0.03,
      })
    ),
    lampGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffcf7a,
        emissiveIntensity: 0.25,
        roughness: 0.3,
        metalness: 0.1,
      })
    ),
    contactShadowTex,
    textures,
    materials,
  };
}
