import {
  ChevronDown,
  ChevronUp,
  Footprints,
  Map as MapIcon,
  Moon,
  Orbit,
  Sun,
  Sunrise,
  Sunset,
  Tag,
} from 'lucide-react';
import {
  CAMPUS_LANDMARKS,
  CampusLandmark,
  TimeOfDayPreset,
} from '../campus/data';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePresetId: string;
  onSelectPreset: (lm: CampusLandmark) => void;
  timeOfDay: TimeOfDayPreset;
  onChangeTime: (t: TimeOfDayPreset) => void;
  walkMode: boolean;
  onToggleWalk: () => void;
  autoOrbit: boolean;
  onToggleAutoOrbit: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  showMiniMap: boolean;
  onToggleMiniMap: () => void;
}

const TIME_OPTIONS: Array<{
  id: TimeOfDayPreset;
  label: string;
  Icon: typeof Sun;
}> = [
  { id: 'morning', label: 'Morning', Icon: Sunrise },
  { id: 'midday', label: 'Midday', Icon: Sun },
  { id: 'golden', label: 'Golden', Icon: Sunset },
  { id: 'evening', label: 'Evening', Icon: Moon },
];

export default function ControlDock({
  collapsed,
  onToggleCollapse,
  activePresetId,
  onSelectPreset,
  timeOfDay,
  onChangeTime,
  walkMode,
  onToggleWalk,
  autoOrbit,
  onToggleAutoOrbit,
  showLabels,
  onToggleLabels,
  showMiniMap,
  onToggleMiniMap,
}: ControlDockProps) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(980px,95vw)] -translate-x-1/2 flex-col items-center">
      {/* Collapse Toggle Tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Show controls' : 'Hide controls'}
        className="pointer-events-auto flex items-center gap-1.5 rounded-t-lg border border-b-0 border-[#f4f1ea]/15 bg-[#121916]/94 px-3.5 py-1 text-[11px] font-medium text-[#f4f1ea]/80 transition-colors hover:text-[#f4f1ea] whitespace-nowrap"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            Show Controls
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            Hide Controls
          </>
        )}
      </button>

      {/* Main Dock Container */}
      <div
        className={`pointer-events-auto w-full rounded-xl border border-[#f4f1ea]/15 bg-[#121916]/94 px-3 py-2.5 shadow-2xl transition-all duration-200 ${
          collapsed
            ? 'pointer-events-none translate-y-24 opacity-0 max-h-0 overflow-hidden py-0 border-0'
            : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Row 1: Quick Campus Tour Stop Buttons */}
        <div className="ccr-scroll flex items-center gap-1 overflow-x-auto pb-2">
          {CAMPUS_LANDMARKS.map((lm) => {
            const active = activePresetId === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => onSelectPreset(lm)}
                className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#e87222] text-[#121916] font-semibold'
                    : 'text-[#f4f1ea]/75 hover:bg-[#f4f1ea]/10 hover:text-[#f4f1ea]'
                }`}
              >
                {lm.shortName}
              </button>
            );
          })}
        </div>

        {/* Row 2: Atmosphere, Walk/Orbit, Labels, Mini-Map */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f4f1ea]/10 pt-2">
          {/* Time of Day Segmented Switch */}
          <div className="flex items-center gap-0.5 rounded-lg bg-[#1c2521] p-0.5">
            {TIME_OPTIONS.map(({ id, label, Icon }) => {
              const active = timeOfDay === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTime(id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#f4f1ea] text-[#121916]'
                      : 'text-[#f4f1ea]/70 hover:text-[#f4f1ea]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive View Toggles */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleWalk}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                walkMode
                  ? 'bg-[#e87222] text-[#121916] font-semibold'
                  : 'border border-[#f4f1ea]/15 text-[#f4f1ea]/80 hover:bg-[#f4f1ea]/10'
              }`}
            >
              <Footprints className="h-3.5 w-3.5" />
              <span>{walkMode ? 'Walking (WASD)' : 'Walk Mode'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoOrbit}
              disabled={walkMode}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap disabled:opacity-40 ${
                autoOrbit && !walkMode
                  ? 'bg-[#f4f1ea] text-[#121916]'
                  : 'border border-[#f4f1ea]/15 text-[#f4f1ea]/80 hover:bg-[#f4f1ea]/10'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>Orbit</span>
            </button>

            <button
              type="button"
              onClick={onToggleLabels}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                showLabels
                  ? 'bg-[#f4f1ea] text-[#121916]'
                  : 'border border-[#f4f1ea]/15 text-[#f4f1ea]/80 hover:bg-[#f4f1ea]/10'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              <span>Labels</span>
            </button>

            <button
              type="button"
              onClick={onToggleMiniMap}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                showMiniMap
                  ? 'bg-[#f4f1ea] text-[#121916]'
                  : 'border border-[#f4f1ea]/15 text-[#f4f1ea]/80 hover:bg-[#f4f1ea]/10'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Map</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
