import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Footprints,
  Trash2,
  X,
} from 'lucide-react';
import {
  AlumniMemory,
  CATEGORY_LABELS,
  CampusLandmark,
} from '../campus/data';

interface LandmarkDrawerProps {
  landmark: CampusLandmark;
  memories: AlumniMemory[];
  walkMode: boolean;
  onClose: () => void;
  onFlyHere: (lm: CampusLandmark) => void;
  onWalkHere: (lm: CampusLandmark) => void;
  onPrev: () => void;
  onNext: () => void;
  onAddMemory: (mem: Omit<AlumniMemory, 'id' | 'createdAt'>) => void;
  onDeleteMemory: (id: string) => void;
}

export default function LandmarkDrawer({
  landmark,
  memories,
  walkMode,
  onClose,
  onFlyHere,
  onWalkHere,
  onPrev,
  onNext,
  onAddMemory,
  onDeleteMemory,
}: LandmarkDrawerProps) {
  const [author, setAuthor] = useState('');
  const [batch, setBatch] = useState('');
  const [house, setHouse] = useState<AlumniMemory['house']>('Omar Faruque');
  const [note, setNote] = useState('');
  const [showForm, setShowForm] = useState(false);

  const localMemories = memories.filter((m) => m.landmarkId === landmark.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    onAddMemory({
      landmarkId: landmark.id,
      author: author.trim() || 'Former Cadet',
      batch: batch.trim() || 'ROCA',
      house,
      note: note.trim(),
    });
    setAuthor('');
    setBatch('');
    setNote('');
    setShowForm(false);
  };

  return (
    <aside className="pointer-events-auto flex max-h-[calc(100vh-148px)] w-[min(340px,92vw)] flex-col overflow-hidden rounded-xl border border-[#f4f1ea]/15 bg-[#121916]/94 shadow-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#f4f1ea]/10 px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#f4f1ea]/60">
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-sm"
              style={{ backgroundColor: landmark.accentColor }}
            />
            <span>{CATEGORY_LABELS[landmark.category]}</span>
            {landmark.yearNote && (
              <>
                <span aria-hidden="true">·</span>
                <span>{landmark.yearNote}</span>
              </>
            )}
          </div>
          <h2 className="font-display mt-1 text-xl leading-tight text-[#f4f1ea]">
            {landmark.name}
          </h2>
          <p className="mt-0.5 text-xs text-[#f4f1ea]/65">{landmark.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close landmark details"
          className="rounded-md p-1.5 text-[#f4f1ea]/60 transition-colors hover:bg-[#f4f1ea]/10 hover:text-[#f4f1ea]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="ccr-scroll flex-1 overflow-y-auto px-4 py-3.5">
        <p className="text-[13px] leading-relaxed text-[#f4f1ea]/82">
          {landmark.description}
        </p>

        {/* Action Row */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFlyHere(landmark)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#e87222] px-3 py-2 text-xs font-semibold text-[#121916] transition-colors hover:bg-[#f08338] whitespace-nowrap"
          >
            <Compass className="h-3.5 w-3.5" />
            {walkMode ? 'Orbit View' : 'Focus Here'}
          </button>
          <button
            type="button"
            onClick={() => onWalkHere(landmark)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#f4f1ea]/20 bg-[#f4f1ea]/5 px-3 py-2 text-xs font-medium text-[#f4f1ea] transition-colors hover:bg-[#f4f1ea]/12 whitespace-nowrap"
          >
            <Footprints className="h-3.5 w-3.5" />
            Street View
          </button>
        </div>

        {/* Highlights */}
        <div className="mt-4 border-t border-[#f4f1ea]/10 pt-3.5">
          <h3 className="text-xs font-semibold text-[#f4f1ea]/70">
            Architectural & Campus Highlights
          </h3>
          <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#f4f1ea]/78">
            {landmark.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#e87222]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Alumni Memory Wall (Local Persistence) */}
        <div className="mt-4 border-t border-[#f4f1ea]/10 pt-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#f4f1ea]/70">
              Alumni Memories ({localMemories.length})
            </h3>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="text-xs font-medium text-[#e87222] transition-colors hover:text-[#ff9c54]"
            >
              {showForm ? 'Cancel' : 'Add Note'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleSubmit} className="mt-2.5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Name / Cadet No."
                  className="rounded-md border border-[#f4f1ea]/15 bg-[#1b2420] px-2.5 py-1.5 text-xs text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 focus:border-[#e87222] focus:outline-none"
                />
                <input
                  type="text"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  placeholder="Intake / Batch"
                  className="rounded-md border border-[#f4f1ea]/15 bg-[#1b2420] px-2.5 py-1.5 text-xs text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 focus:border-[#e87222] focus:outline-none"
                />
              </div>
              <select
                value={house}
                onChange={(e) =>
                  setHouse(e.target.value as AlumniMemory['house'])
                }
                className="w-full rounded-md border border-[#f4f1ea]/15 bg-[#1b2420] px-2.5 py-1.5 text-xs text-[#f4f1ea] focus:border-[#e87222] focus:outline-none"
              >
                <option value="Omar Faruque">Omar Faruque House (Blue)</option>
                <option value="Titumir">Titumir House (Yellow)</option>
                <option value="Birshrestho Jahangir">
                  Birshrestho Jahangir House (Green)
                </option>
                <option value="Visitor">Visitor / Student</option>
              </select>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Share a memory from this spot at CCR..."
                className="w-full resize-none rounded-md border border-[#f4f1ea]/15 bg-[#1b2420] px-2.5 py-1.5 text-xs text-[#f4f1ea] placeholder:text-[#f4f1ea]/40 focus:border-[#e87222] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-[#f4f1ea] px-3 py-1.5 text-xs font-semibold text-[#121916] transition-colors hover:bg-white"
              >
                Pin Memory to Campus
              </button>
            </form>
          )}

          {localMemories.length === 0 ? (
            <p className="mt-2 text-xs text-[#f4f1ea]/45">
              No notes pinned here yet. Saved locally in your browser.
            </p>
          ) : (
            <div className="mt-2.5 space-y-2">
              {localMemories.map((m) => (
                <div
                  key={m.id}
                  className="rounded-lg border border-[#f4f1ea]/10 bg-[#1a231f] p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-[11px] text-[#f4f1ea]/65">
                      <span className="font-semibold text-[#f4f1ea]">
                        {m.author}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{m.batch}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{m.house}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(m.id)}
                      aria-label="Delete memory"
                      className="text-[#f4f1ea]/40 transition-colors hover:text-[#e05656]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#f4f1ea]/85">
                    {m.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Tour Navigation */}
      <div className="flex items-center justify-between border-t border-[#f4f1ea]/10 px-4 py-2.5">
        <button
          type="button"
          onClick={onPrev}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#f4f1ea]/75 transition-colors hover:bg-[#f4f1ea]/10 hover:text-[#f4f1ea]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#f4f1ea]/75 transition-colors hover:bg-[#f4f1ea]/10 hover:text-[#f4f1ea]"
        >
          Next Stop
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
