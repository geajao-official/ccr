import { useCallback, useEffect, useState } from 'react';
import {
  AlumniMemory,
  CAMPUS_LANDMARKS,
  COLLEGE_INFO,
  CampusLandmark,
  TimeOfDayPreset,
} from './campus/data';
import CampusCanvas, {
  CameraTelemetry,
  ScreenPin,
} from './components/CampusCanvas';
import ControlDock from './components/ControlDock';
import LandmarkDrawer from './components/LandmarkDrawer';
import MiniMap from './components/MiniMap';

const STORAGE_KEY = 'ccr-3d-alumni-memories-v1';

export default function App() {
  const [selectedLandmark, setSelectedLandmark] =
    useState<CampusLandmark | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('overview');
  const [presetVersion, setPresetVersion] = useState<number>(0);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDayPreset>('morning');
  const [walkMode, setWalkMode] = useState<boolean>(false);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showMiniMap, setShowMiniMap] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<CameraTelemetry>({
    x: -42,
    z: 164,
    yaw: -0.25,
  });
  const [pins, setPins] = useState<ScreenPin[]>([]);
  const [memories, setMemories] = useState<AlumniMemory[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AlumniMemory[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // Ignore storage quota errors
    }
  }, [memories]);

  // Keyboard shortcut H to toggle Zen/Cinema Mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((v) => !v);
      } else if (e.key === 'Escape') {
        setSelectedLandmark(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const flyToLandmark = useCallback((lm: CampusLandmark) => {
    setWalkMode(false);
    setActivePresetId(lm.id);
    setPresetVersion((v) => v + 1);
    setSelectedLandmark(lm.id === 'overview' ? null : lm);
  }, []);

  const walkToLandmark = useCallback((lm: CampusLandmark) => {
    setAutoOrbit(false);
    setActivePresetId(lm.id);
    setWalkMode(true);
    setPresetVersion((v) => v + 1);
    setSelectedLandmark(lm);
  }, []);

  const handleSelectFromScene = useCallback((lm: CampusLandmark | null) => {
    if (!lm) {
      setSelectedLandmark(null);
      return;
    }
    setSelectedLandmark(lm);
    setActivePresetId(lm.id);
    setPresetVersion((v) => v + 1);
  }, []);

  const handlePrev = useCallback(() => {
    const idx = CAMPUS_LANDMARKS.findIndex(
      (l) => l.id === (selectedLandmark?.id ?? activePresetId)
    );
    const prevIdx =
      (idx - 1 + CAMPUS_LANDMARKS.length) % CAMPUS_LANDMARKS.length;
    flyToLandmark(CAMPUS_LANDMARKS[prevIdx]);
  }, [activePresetId, flyToLandmark, selectedLandmark]);

  const handleNext = useCallback(() => {
    const idx = CAMPUS_LANDMARKS.findIndex(
      (l) => l.id === (selectedLandmark?.id ?? activePresetId)
    );
    const nextIdx = (idx + 1) % CAMPUS_LANDMARKS.length;
    flyToLandmark(CAMPUS_LANDMARKS[nextIdx]);
  }, [activePresetId, flyToLandmark, selectedLandmark]);

  const handleAddMemory = useCallback(
    (mem: Omit<AlumniMemory, 'id' | 'createdAt'>) => {
      const next: AlumniMemory = {
        ...mem,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      setMemories((prev) => [next, ...prev]);
    },
    []
  );

  const handleDeleteMemory = useCallback((id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#121916] select-none">
      {/* Full-Bleed 3D WebGL Viewport */}
      <CampusCanvas
        selectedLandmarkId={selectedLandmark?.id ?? null}
        activePresetId={activePresetId}
        presetVersion={presetVersion}
        timeOfDay={timeOfDay}
        walkMode={walkMode}
        autoOrbit={autoOrbit}
        showLabels={showLabels && !dockCollapsed}
        onSelectLandmark={handleSelectFromScene}
        onCameraTelemetry={setTelemetry}
        onPinsUpdate={setPins}
      />

      {/* Projected 3D Landmark Pins (semantic DOM buttons, no backdrop-filter) */}
      {showLabels && !dockCollapsed && (
        <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
          {pins.map(
            (pin) =>
              pin.visible && (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => {
                    const lm = CAMPUS_LANDMARKS.find((l) => l.id === pin.id);
                    if (lm) flyToLandmark(lm);
                  }}
                  style={{
                    transform: `translate(${Math.round(pin.x)}px, ${Math.round(pin.y)}px) translate(-50%, -100%)`,
                  }}
                  className={`pointer-events-auto absolute left-0 top-0 flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium shadow-lg transition-colors whitespace-nowrap ${
                    selectedLandmark?.id === pin.id
                      ? 'border-[#e87222] bg-[#e87222] text-[#121916] font-semibold'
                      : 'border-[#f4f1ea]/20 bg-[#121916]/88 text-[#f4f1ea] hover:border-[#e87222]'
                  }`}
                >
                  <span
                    className="inline-block h-1.5 w-1.5 shrink-0 rounded-sm"
                    style={{
                      backgroundColor:
                        selectedLandmark?.id === pin.id
                          ? '#121916'
                          : pin.accentColor,
                    }}
                  />
                  <span>{pin.shortName}</span>
                </button>
              )
          )}
        </div>
      )}

      {/* Minimal Top-Left Identity Badge */}
      <header className="pointer-events-none fixed left-4 top-4 z-20 flex flex-col gap-0.5 rounded-xl border border-[#f4f1ea]/15 bg-[#121916]/90 px-4 py-2.5 shadow-xl">
        <h1 className="font-display text-lg leading-tight text-[#f4f1ea] whitespace-nowrap">
          {COLLEGE_INFO.name}
        </h1>
        <div className="flex items-center gap-1.5 text-[11px] text-[#f4f1ea]/65 whitespace-nowrap">
          <span>{COLLEGE_INFO.acronym}</span>
          <span aria-hidden="true">·</span>
          <span>Estd. 1979</span>
          <span aria-hidden="true">·</span>
          <span>Ashratpur, Rangpur</span>
        </div>
      </header>

      {/* Walk Mode Subtle Helper Banner (top-center, only when walking) */}
      {walkMode && (
        <div className="pointer-events-none fixed left-1/2 top-4 z-20 -translate-x-1/2 rounded-lg border border-[#f4f1ea]/15 bg-[#121916]/92 px-3.5 py-1.5 text-xs text-[#f4f1ea]/85 shadow-lg whitespace-nowrap">
          Drag to look around · WASD or Arrow keys to walk · Hold Shift to jog
        </div>
      )}

      {/* Mini-Map (only visible when toggled on) */}
      {showMiniMap && !dockCollapsed && (
        <div className="pointer-events-none fixed left-4 top-[84px] z-20">
          <MiniMap
            telemetry={telemetry}
            selectedId={selectedLandmark?.id ?? null}
            onSelect={flyToLandmark}
            onClose={() => setShowMiniMap(false)}
          />
        </div>
      )}

      {/* Right-Side Landmark Detail Drawer (only visible when inspecting a landmark) */}
      {selectedLandmark && !dockCollapsed && (
        <div className="pointer-events-none fixed right-4 top-4 z-20">
          <LandmarkDrawer
            landmark={selectedLandmark}
            memories={memories}
            walkMode={walkMode}
            onClose={() => setSelectedLandmark(null)}
            onFlyHere={flyToLandmark}
            onWalkHere={walkToLandmark}
            onPrev={handlePrev}
            onNext={handleNext}
            onAddMemory={handleAddMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        </div>
      )}

      {/* Collapsible Bottom Control Dock */}
      <ControlDock
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((v) => !v)}
        activePresetId={activePresetId}
        onSelectPreset={flyToLandmark}
        timeOfDay={timeOfDay}
        onChangeTime={setTimeOfDay}
        walkMode={walkMode}
        onToggleWalk={() => {
          setWalkMode((w) => {
            const next = !w;
            if (next) setAutoOrbit(false);
            setPresetVersion((v) => v + 1);
            return next;
          });
        }}
        autoOrbit={autoOrbit}
        onToggleAutoOrbit={() => setAutoOrbit((v) => !v)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
        showMiniMap={showMiniMap}
        onToggleMiniMap={() => setShowMiniMap((v) => !v)}
      />
    </div>
  );
}
