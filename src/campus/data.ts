export type LandmarkCategory =
  | 'academic'
  | 'residential'
  | 'ceremonial'
  | 'sports'
  | 'facilities'
  | 'nature';

export type TimeOfDayPreset = 'morning' | 'midday' | 'golden' | 'evening';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CampusLandmark {
  id: string;
  name: string;
  shortName: string;
  category: LandmarkCategory;
  subtitle: string;
  description: string;
  highlights: string[];
  accentColor: string;
  position: Vec3Tuple;
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  walkPos: Vec3Tuple;
  walkLookAt: Vec3Tuple;
  footprint?: { w: number; d: number };
  yearNote?: string;
}

export interface AlumniMemory {
  id: string;
  landmarkId: string;
  author: string;
  batch: string;
  house: 'Omar Faruque' | 'Titumir' | 'Birshrestho Jahangir' | 'Visitor';
  note: string;
  createdAt: string;
}

export const COLLEGE_INFO = {
  name: 'Rangpur Cadet College',
  acronym: 'CCR',
  established: '1 July 1979',
  area: '36.75 Acres',
  motto: 'Knowledge is Power',
  colorName: 'Orange',
  colorHex: '#e87222',
  coordinates: '25°42′45″N 89°15′32″E',
  location: 'Ashratpur, Rangpur Sadar, Bangladesh',
  alumniBody: 'ROCA (Rangpur Old Cadets Association)',
  referenceMapUrl: '/assets/aistudio/New_Bitmap_image_5b1cb047.bmp',
};

/**
 * Exact 1-to-1 coordinate mapping from the user's attached campus map diagram:
 * Map Left (-X = -110)  : Main Gate (lower-left) & 2nd Gate (top-left)
 * Map Top  (-Z = -86)   : 2nd Gate Road, Football, New Academic & Garden
 * Map Mid  (Z ~ -15..24): Games Store, Parade Ground + Basketball, Mosque, Main Gate Road
 * Map Bot  (+Z = +84)   : Old Academic, 3-Storey H-Houses, Canteen, Dining Hall, Hospital, Swimming Pool
 * Map Right(+X = +108)  : Garden, Athletics Ground & Swimming Pool
 */
export const CAMPUS_LANDMARKS: CampusLandmark[] = [
  {
    id: 'overview',
    name: 'Campus Overview',
    shortName: 'Overview',
    category: 'ceremonial',
    subtitle: 'Matched to Your CCR Campus Map',
    description:
      'Built directly from your campus map: 2nd Gate sits at the top-left road, Main Gate at the left middle road, Football & Games Store upper-left, U-shaped New Academic wrapping the Auditorium upper-center, Garden upper-right, Parade Ground + Basketball & Mosque mid-center, Old Academic bottom-left, 3-storey H-shaped Houses with Canteen & Dining Hall bottom-center, and Athletics Ground, Hospital & Swimming Pool on the right.',
    highlights: [
      'U-shaped New Academic wrapping the central Auditorium',
      'Large Old Academic block south of the Main Gate road',
      '3-storey H-shaped residential Houses block',
      'Football, Parade+Basketball & Athletics Grounds',
    ],
    accentColor: '#e87222',
    position: { x: 0, y: 12, z: 2 },
    cameraPos: { x: -42, y: 162, z: 164 },
    cameraTarget: { x: 0, y: 0, z: 2 },
    walkPos: { x: -94, y: 1.75, z: 24 },
    walkLookAt: { x: 0, y: 5, z: 24 },
    yearNote: 'Exact Map',
  },
  {
    id: 'main-gate',
    name: 'Main Gate',
    shortName: 'Main Gate',
    category: 'ceremonial',
    subtitle: 'Primary Western Entrance Road',
    description:
      'Main entrance positioned along the left road leading straight east between Games Store & Parade Ground (north) and Old Academic Building & 3-storey Houses (south), right up to the Mosque and central road.',
    highlights: [
      'Directly feeds the horizontal Main Gate avenue',
      'Flanked by guard rooms & barrier gate',
      'Clear line of sight to the Mosque & central intersection',
    ],
    accentColor: '#e87222',
    position: { x: -108, y: 8, z: 24 },
    cameraPos: { x: -146, y: 18, z: 42 },
    cameraTarget: { x: -98, y: 4, z: 24 },
    walkPos: { x: -120, y: 1.75, z: 24 },
    walkLookAt: { x: -60, y: 4, z: 24 },
    footprint: { w: 8, d: 18 },
  },
  {
    id: 'second-gate',
    name: '2nd Gate',
    shortName: '2nd Gate',
    category: 'ceremonial',
    subtitle: 'Top-Left Northern Perimeter Entrance',
    description:
      'Secondary gate positioned at the top-left corner where the horizontal northern campus road meets the outer left road beside the Football Ground.',
    highlights: [
      'Located at the north-west corner junction',
      'Opens onto the full-width top campus road',
      'Quick access to Football, New Academic & Garden',
    ],
    accentColor: '#3a57b5',
    position: { x: -107, y: 7, z: -82 },
    cameraPos: { x: -144, y: 18, z: -60 },
    cameraTarget: { x: -96, y: 3, z: -82 },
    walkPos: { x: -94, y: 1.75, z: -82 },
    walkLookAt: { x: -40, y: 3.5, z: -82 },
    footprint: { w: 10, d: 12 },
  },
  {
    id: 'new-academic',
    name: 'New Academic Building',
    shortName: 'New Academic',
    category: 'academic',
    subtitle: 'C/U-Shaped 3-Storey Modernist Block',
    description:
      'Three-storey C-shaped academic complex flanking the central Auditorium on its north, west, and south sides. Features shaded recessed corridors, overhanging chajja rain slabs, louvered windows, and flat parapet roofs.',
    highlights: [
      'Exact C/U-shaped footprint wrapping the Auditorium',
      '3-storey cream & warm ochre institutional design',
      'Faces the Parade Ground + Basketball courts south & Garden east',
    ],
    accentColor: '#e0b822',
    position: { x: -2, y: 12, z: -45 },
    cameraPos: { x: 46, y: 34, z: -12 },
    cameraTarget: { x: -2, y: 6, z: -45 },
    walkPos: { x: 24, y: 1.75, z: -45 },
    walkLookAt: { x: 0, y: 6, z: -45 },
    footprint: { w: 46, d: 54 },
  },
  {
    id: 'old-academic',
    name: 'Old Academic Building',
    shortName: 'Old Academic',
    category: 'academic',
    subtitle: '2-Storey H-Shaped Heritage Block',
    description:
      'Historic 2-storey H-shaped academic building directly south of the Main Gate road and west of the H-shaped Houses. Its two long north–south wings open toward the Main Gate avenue and the Shaheed Minar lawn between the Academic block and the Houses.',
    highlights: [
      'True 2-storey H-shaped footprint matching the campus layout',
      'Two long wings oriented beside the Main Gate & Houses sides',
      'Central entrance bridge opening to north & south lawns',
    ],
    accentColor: '#d9b11e',
    position: { x: -70, y: 9.5, z: 54 },
    cameraPos: { x: -102, y: 30, z: 98 },
    cameraTarget: { x: -70, y: 4.5, z: 54 },
    walkPos: { x: -70, y: 1.75, z: 29.5 },
    walkLookAt: { x: -70, y: 4.5, z: 54 },
    footprint: { w: 48, d: 40 },
  },
  {
    id: 'auditorium',
    name: 'College Auditorium',
    shortName: 'Auditorium',
    category: 'facilities',
    subtitle: 'Central Hall inside New Academic Courtyard',
    description:
      'Nestled directly inside the C-shaped courtyard of the New Academic Building. Hosts cultural evenings, inter-house debates, dramatics, assemblies, and ROCA alumni events.',
    highlights: [
      'Surrounded north, west & south by New Academic wings',
      'Charcoal-grey modernist acoustic shell with vertical fins',
      'Glazed eastern foyer opening toward the central road',
    ],
    accentColor: '#7a7e84',
    position: { x: 6, y: 11, z: -45 },
    cameraPos: { x: 42, y: 24, z: -30 },
    cameraTarget: { x: 6, y: 5, z: -45 },
    walkPos: { x: 24, y: 1.75, z: -45 },
    walkLookAt: { x: 6, y: 5, z: -45 },
    footprint: { w: 22, d: 16 },
  },
  {
    id: 'parade-basketball',
    name: 'Parade Ground & Basketball',
    shortName: 'Parade / Courts',
    category: 'sports',
    subtitle: '5 Basketball Courts · 2 Tennis Courts · Parade Deck',
    description:
      'Wide terracotta-red ceremonial plaza south of the New Academic Building and north of the Main Gate road. Combines the open Parade Ground drill apron on the west side with 5 regulation basketball courts (north row) and 2 tennis courts (south row).',
    highlights: [
      '5 crisp side-by-side basketball courts with 10 hoops',
      '2 hardcourt tennis courts with center nets & posts',
      'Open red parade drill deck & saluting dais on the west',
    ],
    accentColor: '#c92a2a',
    position: { x: -17, y: 5, z: -1 },
    cameraPos: { x: -24, y: 34, z: 32 },
    cameraTarget: { x: -11, y: 1.5, z: -1 },
    walkPos: { x: -17, y: 1.75, z: 16 },
    walkLookAt: { x: -10, y: 2.5, z: -2 },
    footprint: { w: 54, d: 28 },
  },
  {
    id: 'mosque',
    name: 'Campus Mosque',
    shortName: 'Mosque',
    category: 'ceremonial',
    subtitle: 'East of Parade Ground & Beside Central Road',
    description:
      'Elongated north–south mosque placed directly between the Parade Ground + Basketball courts (west) and the central vertical road (east). Features a white fluted dome, sage-brown trim, twin slender minarets, and ablution courtyard.',
    highlights: [
      'Matches the vertical brown block on your map',
      'Central fluted dome with brass crescent finial',
      'Twin octagonal minarets & arched eastern verandah',
    ],
    accentColor: '#8d5b3e',
    position: { x: 18.5, y: 14, z: 2 },
    cameraPos: { x: 48, y: 24, z: 24 },
    cameraTarget: { x: 18.5, y: 6, z: 2 },
    walkPos: { x: 29, y: 1.75, z: 2 },
    walkLookAt: { x: 18.5, y: 7, z: 2 },
    footprint: { w: 11, d: 34 },
  },
  {
    id: 'houses-block',
    name: 'Cadet Houses (3-Storey H-Block)',
    shortName: 'Houses (H-Block)',
    category: 'residential',
    subtitle: 'Top: OFH (Blue) · Mid: TH (Yellow) · Ground: BJH (Green)',
    description:
      'The unmistakable 3-storey H-shaped residential complex directly east of the Shaheed Minar and Old Academic Building. Each floor houses a separate cadet house: Ground Floor is Birshrestho Jahangir House (BJH — Green), Middle Floor is Titumir House (TH — Yellow), and Top Floor is Omar Faruque House (OFH — Blue).',
    highlights: [
      'Ground Floor: Birshrestho Jahangir House (BJH — Green)',
      'Middle Floor: Titumir House (TH — Yellow)',
      'Top Floor: Omar Faruque House (OFH — Blue)',
      'Maroon & white H-shaped facade with iconic red CCR roof sign',
    ],
    accentColor: '#7a1920',
    position: { x: -2, y: 13, z: 51 },
    cameraPos: { x: -40, y: 28, z: 96 },
    cameraTarget: { x: -2, y: 5.5, z: 51 },
    walkPos: { x: -2, y: 1.75, z: 28 },
    walkLookAt: { x: -2, y: 6, z: 51 },
    footprint: { w: 46, d: 42 },
  },
  {
    id: 'shahid-minar',
    name: 'Central Shaheed Minar',
    shortName: 'Shaheed Minar',
    category: 'ceremonial',
    subtitle: 'Between H-Shaped Old Academic & H-Shaped Houses',
    description:
      'CCR’s iconic Shaheed Minar placed squarely in the green courtyard between the 2-storey H-shaped Old Academic Building (west) and the 3-storey H-shaped Houses (east). Features a 4-tier stepped red octagonal platform, five white arched pillar frames with the taller 4-pillar central frame, and the crimson sun disc framed in front of the three colored House floors.',
    highlights: [
      'Positioned centrally between H Old Academic & H Houses',
      '4-tier stepped red octagonal platform & connecting walkways',
      'Central 4-pillar tall white frame with forward-leaning crown',
      'Backed directly by BJH (Green), TH (Yellow) & OFH (Blue) floors',
    ],
    accentColor: '#c92a2a',
    position: { x: -35.5, y: 7, z: 54 },
    cameraPos: { x: -45.2, y: 7.2, z: 43.5 },
    cameraTarget: { x: -34.5, y: 3.1, z: 54 },
    walkPos: { x: -44.2, y: 1.75, z: 54 },
    walkLookAt: { x: -33, y: 3.4, z: 54 },
    footprint: { w: 11, d: 17 },
  },
  {
    id: 'dining-hall',
    name: 'Dining Hall (Cadet Mess)',
    shortName: 'Dining Hall',
    category: 'facilities',
    subtitle: 'Single-Storey Mess Hall Beside Hospital Road',
    description:
      'Single-storey central cadet mess hall positioned along the southern road right across the central vertical road from the Hospital (IR), east of the College Canteen.',
    highlights: [
      '1-storey institutional orange-cream mess hall',
      'Positioned close to the central road & Hospital',
      'Direct covered portico facing the Houses courtyard',
    ],
    accentColor: '#e87e1e',
    position: { x: 17.2, y: 5, z: 73.5 },
    cameraPos: { x: 20, y: 18, z: 100 },
    cameraTarget: { x: 17.2, y: 2.2, z: 73.5 },
    walkPos: { x: 17.2, y: 1.75, z: 82 },
    walkLookAt: { x: 17.2, y: 2.5, z: 73.5 },
    footprint: { w: 16, d: 9 },
  },
  {
    id: 'canteen',
    name: 'College Canteen',
    shortName: 'Canteen',
    category: 'facilities',
    subtitle: 'South Courtyard Beside H-Houses & Dining Hall',
    description:
      'Compact pink-cream canteen positioned directly west of the Dining Hall at the foot of the H-shaped Houses west courtyard.',
    highlights: [
      'Matches the small pink square on your map',
      'Easy step-out from Houses & Old Academic',
      'Shaded verandah overhang & seating apron',
    ],
    accentColor: '#e8a2b4',
    position: { x: -6.5, y: 6, z: 72.5 },
    cameraPos: { x: -12, y: 16, z: 96 },
    cameraTarget: { x: -6.5, y: 2.5, z: 72.5 },
    walkPos: { x: -6.5, y: 1.75, z: 81 },
    walkLookAt: { x: -6.5, y: 2.5, z: 72.5 },
    footprint: { w: 7, d: 7 },
  },
  {
    id: 'games-store',
    name: 'Games Store',
    shortName: 'Games Store',
    category: 'facilities',
    subtitle: 'Nestled Between Football Field & Main Gate Road',
    description:
      'Light-grey utility and sports equipment store tucked neatly inside the bottom-left notch of the Football Ground, directly north of the Main Gate road.',
    highlights: [
      'Matches the grey square north of Main Gate on your map',
      'Immediate access to Football & Parade/Basketball grounds',
      'Concrete institutional roof with roll-up bay doors',
    ],
    accentColor: '#b0b5bb',
    position: { x: -62, y: 6, z: 2.5 },
    cameraPos: { x: -92, y: 18, z: 32 },
    cameraTarget: { x: -62, y: 3, z: 2.5 },
    walkPos: { x: -62, y: 1.75, z: 20 },
    walkLookAt: { x: -62, y: 3, z: 2.5 },
    footprint: { w: 24, d: 28 },
  },
  {
    id: 'football-ground',
    name: 'Football Ground',
    shortName: 'Football',
    category: 'sports',
    subtitle: 'Large L-Shaped North-West Field',
    description:
      'Expansive green L-shaped field spanning the upper-left quadrant beside the 2nd Gate road and wrapping south around the Games Store.',
    highlights: [
      'Exact L-shaped green footprint from your map',
      'Ceremonial 2-flag stand (BD & CCR flags) on the east front',
      'Mowed grass stripes, white touchlines & goalposts',
    ],
    accentColor: '#258a40',
    position: { x: -64, y: 5, z: -42 },
    cameraPos: { x: -116, y: 40, z: -12 },
    cameraTarget: { x: -64, y: 1, z: -42 },
    walkPos: { x: -92, y: 1.75, z: -42 },
    walkLookAt: { x: -50, y: 2, z: -42 },
    footprint: { w: 60, d: 56 },
  },
  {
    id: 'garden',
    name: 'Campus Garden',
    shortName: 'Garden',
    category: 'nature',
    subtitle: 'North-East Botanical Courtyard',
    description:
      'Lush rectangular garden occupying the upper-right quadrant east of the central road and north of the Athletics Ground road, featuring cross brick paths, central gazebo planter, flowering gulmohar, palms, and rain trees.',
    highlights: [
      'Exact top-right green Garden block from your map',
      'Formal cross-axis brick paths & central gazebo',
      'Shaded benches surrounded by Bengal trees & blooms',
    ],
    accentColor: '#2b9448',
    position: { x: 60, y: 5, z: -55 },
    cameraPos: { x: 108, y: 28, z: -26 },
    cameraTarget: { x: 60, y: 1, z: -55 },
    walkPos: { x: 40, y: 1.75, z: -55 },
    walkLookAt: { x: 68, y: 2.5, z: -55 },
    footprint: { w: 44, d: 34 },
  },
  {
    id: 'athletics-ground',
    name: 'Athletics Ground',
    shortName: 'Athletics',
    category: 'sports',
    subtitle: 'Large Eastern Oval & Running Track',
    description:
      'CCR’s grand vertical athletics field occupying the eastern side between the central road and outer right road. Features a cinder running oval surrounding a mowed green turf infield, cricket strip, and goalposts.',
    highlights: [
      'Exact tall green Athletics Ground block on your map',
      'Perimeter cinder running track & mowed infield stripes',
      'Covered spectator stand along the west edge',
    ],
    accentColor: '#248f42',
    position: { x: 66, y: 5, z: 17 },
    cameraPos: { x: 132, y: 38, z: 46 },
    cameraTarget: { x: 66, y: 1, z: 17 },
    walkPos: { x: 40, y: 1.75, z: 17 },
    walkLookAt: { x: 76, y: 2, z: 17 },
    footprint: { w: 52, d: 74 },
  },
  {
    id: 'hospital',
    name: 'Hospital (IR)',
    shortName: 'Hospital',
    category: 'facilities',
    subtitle: 'Medical Inspection Room · South-East',
    description:
      'Clean white-and-lime medical facility situated immediately east of the central vertical road and directly across from the Dining Hall, framed by the short service stub road.',
    highlights: [
      'Exact lime-green block below Athletics Ground',
      'Red medical cross portico emblem',
      'Dedicated ambulance stub driveway off central road',
    ],
    accentColor: '#98c42d',
    position: { x: 44.5, y: 6, z: 72.5 },
    cameraPos: { x: 48, y: 18, z: 98 },
    cameraTarget: { x: 44.5, y: 2.5, z: 72.5 },
    walkPos: { x: 44.5, y: 1.75, z: 62 },
    walkLookAt: { x: 44.5, y: 2.5, z: 72.5 },
    footprint: { w: 15, d: 9 },
  },
  {
    id: 'swimming-pool',
    name: 'Swimming Pool',
    shortName: 'Swimming Pool',
    category: 'sports',
    subtitle: 'South-East Aquatic Complex',
    description:
      'Enclosed training pool located in the bottom-right corner directly south of the Athletics Ground and west of the far-right vertical road. Features tiled lane lines, starting blocks, water reflections, and a deck pavilion.',
    highlights: [
      'Exact purple corner block on your map',
      '25m tiled pool basin with 4 lane markers & coping',
      'Sun deck apron & poolside changing wall',
    ],
    accentColor: '#8d3da8',
    position: { x: 84.5, y: 5, z: 68.5 },
    cameraPos: { x: 118, y: 22, z: 94 },
    cameraTarget: { x: 84.5, y: 1.5, z: 68.5 },
    walkPos: { x: 68, y: 1.75, z: 68.5 },
    walkLookAt: { x: 84.5, y: 1.5, z: 68.5 },
    footprint: { w: 17, d: 19 },
  },
];

export const CATEGORY_LABELS: Record<LandmarkCategory, string> = {
  ceremonial: 'Ceremonial',
  academic: 'Academic',
  residential: 'Houses',
  sports: 'Sports',
  facilities: 'Facilities',
  nature: 'Garden',
};
