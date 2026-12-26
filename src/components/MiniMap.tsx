import { useState } from 'react';
import { X } from 'lucide-react';
import {
  CAMPUS_LANDMARKS,
  COLLEGE_INFO,
  CampusLandmark,
} from '../campus/data';
import { CameraTelemetry } from './CampusCanvas';

interface MiniMapProps {
  telemetry: CameraTelemetry;
  selectedId: string | null;
  onSelect: (lm: CampusLandmark) => void;
  onClose: () => void;
}

// World bounds mapped to SVG (viewBox 0 0 280 220)
// x: -116 .. +116 (232m), z: -92 .. +92 (184m)
const X_MIN = -116;
const X_MAX = 116;
const Z_MIN = -92;
const Z_MAX = 92;

function toMap(wx: number, wz: number) {
  return {
    mx: ((wx - X_MIN) / (X_MAX - X_MIN)) * 280,
    my: ((wz - Z_MIN) / (Z_MAX - Z_MIN)) * 220,
  };
}

function mapRect(x1: number, z1: number, x2: number, z2: number) {
  const tl = toMap(x1, z1);
  const br = toMap(x2, z2);
  return { x: tl.mx, y: tl.my, width: br.mx - tl.mx, height: br.my - tl.my };
}

export default function MiniMap({
  telemetry,
  selectedId,
  onSelect,
  onClose,
}: MiniMapProps) {
  const [view, setView] = useState<'live' | 'reference'>('live');
  const cam = toMap(telemetry.x, telemetry.z);
  const rotDeg = (telemetry.yaw * 180) / Math.PI;

  const clickableLandmarks = CAMPUS_LANDMARKS.filter((l) => l.id !== 'overview');

  return (
    <div className="pointer-events-auto w-[306px] rounded-xl border border-[#f4f1ea]/15 bg-[#121916]/94 p-3 shadow-2xl">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 rounded-md bg-[#1c2521] p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setView('live')}
            className={`rounded px-2 py-0.5 font-medium transition-colors ${
              view === 'live'
                ? 'bg-[#f4f1ea] text-[#121916]'
                : 'text-[#f4f1ea]/65 hover:text-[#f4f1ea]'
            }`}
          >
            Live Map
          </button>
          <button
            type="button"
            onClick={() => setView('reference')}
            className={`rounded px-2 py-0.5 font-medium transition-colors ${
              view === 'reference'
                ? 'bg-[#f4f1ea] text-[#121916]'
                : 'text-[#f4f1ea]/65 hover:text-[#f4f1ea]'
            }`}
          >
            Reference
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mini-map"
          className="rounded-md p-1 text-[#f4f1ea]/60 transition-colors hover:bg-[#f4f1ea]/10 hover:text-[#f4f1ea]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {view === 'reference' ? (
        <div className="overflow-hidden rounded-lg border border-[#f4f1ea]/15 bg-white">
          <img
            src={COLLEGE_INFO.referenceMapUrl}
            alt="CCR Campus Blueprint Reference Map"
            className="h-[208px] w-full object-contain"
          />
        </div>
      ) : (
        <svg
          viewBox="0 0 280 220"
          className="h-[208px] w-full rounded-lg border border-[#f4f1ea]/10 bg-[#1a221e]"
        >
          {/* Blue Road Grid (matching exact legend) */}
          <rect {...mapRect(-111, -86.5, 111, -77.5)} fill="#3b5bdb" />
          <rect {...mapRect(-105.5, -86, -98.5, 85)} fill="#3b5bdb" />
          <rect {...mapRect(-31.2, -82, -26.8, 25)} fill="#3b5bdb" />
          <rect {...mapRect(-111, 20.8, 29, 27.2)} fill="#3b5bdb" />
          <rect {...mapRect(25.8, -82, 32.2, 85)} fill="#3b5bdb" />
          <rect {...mapRect(-105, 78.8, 107, 85.2)} fill="#3b5bdb" />
          <rect {...mapRect(29, -31.8, 106, -26.2)} fill="#3b5bdb" />
          <rect {...mapRect(100.2, -31.8, 107.8, 85)} fill="#3b5bdb" />
          <rect {...mapRect(29, 59.5, 58.5, 64.5)} fill="#3b5bdb" />
          <rect {...mapRect(53.5, 60, 58.5, 82)} fill="#3b5bdb" />

          {/* Gates */}
          <rect {...mapRect(-112, -87, -104, -77)} rx={1.5} fill="#0e1114" stroke="#f4f1ea" strokeWidth={0.7} />
          <rect {...mapRect(-113, 19, -104, 29)} rx={1.5} fill="#0e1114" stroke="#f4f1ea" strokeWidth={0.7} />

          {/* Football Ground (L-shaped green) */}
          <rect {...mapRect(-94, -72, -34, -18)} fill="#258a40" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-94, -18, -80, 16)} fill="#258a40" stroke="#111" strokeWidth={0.7} />
          {/* Ceremonial 2-Flag Stand (east front in Football Ground) */}
          <rect {...mapRect(-37.6, -48.2, -34.8, -41.8)} fill="#e87222" stroke="#fff" strokeWidth={0.5} />

          {/* Games Store (light grey) */}
          <rect {...mapRect(-74, -12, -50, 17)} fill="#b9bdc2" stroke="#111" strokeWidth={0.7} />

          {/* New Academic (yellow C-shape) */}
          <rect {...mapRect(-24, -72, 20, -56)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-24, -56, -9, -34)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-24, -34, 20, -19)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />

          {/* Auditorium (dark grey inside New Academic) */}
          <rect {...mapRect(-5, -53, 17, -37)} fill="#6f747a" stroke="#111" strokeWidth={0.7} />

          {/* Parade Ground + 5 Basketball + 2 Tennis Courts (red) */}
          <rect {...mapRect(-44, -15, 9, 13)} fill="#d62828" stroke="#111" strokeWidth={0.7} opacity={0.92} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`bb-${i}`} {...mapRect(-20.8 + i * 4.9, -6.5, -16.3 + i * 4.9, 4.5)} fill="#b93f32" stroke="#fff" strokeWidth={0.4} />
          ))}
          <rect {...mapRect(-26.3, -6.5, -21.2, 4.5)} fill="#1f5b8f" stroke="#fff" strokeWidth={0.45} />
          <rect {...mapRect(3.7, -6.5, 8.8, 4.5)} fill="#1f5b8f" stroke="#fff" strokeWidth={0.45} />

          {/* Re-draw mid-left vertical road segment over red box like original blueprint */}
          <rect {...mapRect(-31.2, -16, -26.8, 15)} fill="#3b5bdb" opacity={0.85} />

          {/* Mosque (brown vertical) */}
          <rect {...mapRect(13, -15, 24, 19)} fill="#9c6644" stroke="#111" strokeWidth={0.7} />

          {/* Garden (green top-right) */}
          <rect {...mapRect(38, -72, 82, -38)} fill="#2b9448" stroke="#111" strokeWidth={0.7} />

          {/* Athletics Ground (green tall right) */}
          <rect {...mapRect(40, -20, 92, 54)} fill="#248f42" stroke="#111" strokeWidth={0.7} />
          <ellipse
            cx={toMap(66, 17).mx}
            cy={toMap(66, 17).my}
            rx={24}
            ry={32}
            fill="none"
            stroke="#c98e6b"
            strokeWidth={2}
            opacity={0.75}
          />

          {/* Old Academic: east-west H without its south-west leg */}
          <rect {...mapRect(-75, 34, -46, 44)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-94, 64, -46, 74)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-75, 44, -65, 64)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />
          <rect {...mapRect(-94, 44, -75, 64)} fill="#f2d024" stroke="#111" strokeWidth={0.7} />

          {/* 3-Storey H-Shaped Houses (floor-coded BJH Green / TH Yellow / OFH Blue) */}
          <rect {...mapRect(-25, 33, -14, 75)} fill="#7a1218" stroke="#111" strokeWidth={0.6} />
          <rect {...mapRect(11, 33, 21, 67)} fill="#7a1218" stroke="#111" strokeWidth={0.6} />
          <rect {...mapRect(-14, 44, 11, 54)} fill="#7a1218" stroke="#111" strokeWidth={0.6} />
          <rect {...mapRect(-5, 54, 4, 68)} fill="#7a1218" stroke="#111" strokeWidth={0.6} />

          {/* Shahid Minar (between H Academic and H House) */}
          <rect {...mapRect(-40.5, 45.8, -30.5, 62.2)} fill="#c94f55" stroke="#fff" strokeWidth={0.55} />

          {/* Canteen (pink) */}
          <rect {...mapRect(-10, 69, -3, 76)} fill="#f4b6c2" stroke="#111" strokeWidth={0.6} />

          {/* Dining Hall (orange, shifted east toward Hospital) */}
          <rect {...mapRect(9.5, 69, 25, 78)} fill="#e87e1e" stroke="#111" strokeWidth={0.6} />

          {/* Hospital (lime green) */}
          <rect {...mapRect(37, 68, 52, 77)} fill="#a7c957" stroke="#111" strokeWidth={0.6} />

          {/* Swimming Pool (purple) */}
          <rect {...mapRect(76, 59, 93, 78)} fill="#9b42b8" stroke="#111" strokeWidth={0.6} />

          {/* Subtle Clickable Hit Targets + Labels */}
          {clickableLandmarks.map((lm) => {
            const p = toMap(lm.position.x, lm.position.z);
            const active = selectedId === lm.id;
            return (
              <g
                key={lm.id}
                className="cursor-pointer"
                onClick={() => onSelect(lm)}
              >
                <circle
                  cx={p.mx}
                  cy={p.my}
                  r={active ? 6.2 : 4.2}
                  fill={active ? '#fff8eb' : 'transparent'}
                  stroke={active ? '#e87222' : 'transparent'}
                  strokeWidth={2}
                />
                <circle
                  cx={p.mx}
                  cy={p.my}
                  r={active ? 2.8 : 2.1}
                  fill={active ? '#e87222' : '#fff8eb'}
                  fillOpacity={active ? 1 : 0.72}
                />
                <title>{lm.name}</title>
              </g>
            );
          })}

          {/* Live Camera Cone */}
          <g
            transform={`translate(${Math.min(272, Math.max(8, cam.mx))}, ${Math.min(212, Math.max(8, cam.my))}) rotate(${rotDeg})`}
          >
            <polygon
              points="0,0 -10,-22 10,-22"
              fill="#e87222"
              fillOpacity={0.3}
            />
            <circle
              cx={0}
              cy={0}
              r={3.2}
              fill="#fff8eb"
              stroke="#e87222"
              strokeWidth={1.6}
            />
          </g>
        </svg>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-[#f4f1ea]/55">
        <span>{view === 'live' ? 'Click any dot to fly there' : 'Uploaded CCR Blueprint'}</span>
        <span className="tabular-nums">Exact Match</span>
      </div>
    </div>
  );
}
