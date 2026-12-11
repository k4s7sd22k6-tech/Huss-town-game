import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Disc3,
  DoorClosed,
  DoorOpen,
  Eye,
  Flame,
  Footprints,
  Fuel,
  Gauge,
  Hand,
  Megaphone,
  MessageCircle,
  Mic,
  MicOff,
  Minus,
  Moon,
  Move,
  Music,
  PackageMinus,
  Plus,
  Power,
  RotateCcw,
  Settings,
  Swords,
  Utensils,
  Volume2,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import {
  ControlLayoutState,
  ControlOffset,
  ControlSlotId,
  DEFAULT_CONTROL_LAYOUT,
} from '../game/controlLayout';
import {
  MUSIC_STATIONS,
  MusicGenreId,
  VirtualControlKey,
  WEAPON_CATALOG,
  WeaponId,
  WorldHudSnapshot,
} from '../game/types';

interface OnScreenControlsProps {
  world: WorldHudSnapshot;
  dockCollapsed: boolean;
  carRadioStation: MusicGenreId;
  carRadioOn: boolean;
  equippedWeapon: WeaponId;
  inPartyOrClub: boolean;
  controlLayout: ControlLayoutState;
  editingLayout: boolean;
  voiceEnabled: boolean;
  micMuted: boolean;
  speakingSelf: boolean;
  onUpdateControlLayout: (next: ControlLayoutState) => void;
  onSetEditingLayout: (editing: boolean) => void;
  onOpenSettings: () => void;
  onToggleVoiceMic: () => void;
  onAnalogChange: (x: number, y: number) => void;
  onVirtualControl: (key: VirtualControlKey, active: boolean) => void;
  onHoldFire: (active: boolean) => void;
  onCycleWeapon: () => void;
  onToggleBrawl: () => void;
  onResetCameraLook: () => void;
  onCycleCameraZoom: () => void;
  onCycleCameraView: () => void;
  onToggleDoor: () => void;
  onTalkNpc: (npcId: string) => void;
  onInteract: () => void;
  onEnterCar: () => void;
  onExitCar: () => void;
  onRefuelCar: () => void;
  onQuickEat: () => void;
  onToggleSleep: () => void;
  onDropProp: () => void;
  onClubChant: () => void;
  onHonkHorn: () => void;
  onToggleDance: () => void;
  onSelectCarStation: (station: MusicGenreId) => void;
  onToggleCarRadio: () => void;
}

interface HoldButtonProps {
  controlKey: VirtualControlKey;
  onControl: (key: VirtualControlKey, active: boolean) => void;
  className?: string;
  activeClassName?: string;
  ariaLabel: string;
  children: ReactNode;
}

function HoldButton({
  controlKey,
  onControl,
  className = '',
  activeClassName = 'bg-amber-400 text-slate-950 border-amber-300 scale-95',
  ariaLabel,
  children,
}: HoldButtonProps) {
  const [pressed, setPressed] = useState(false);

  const release = () => {
    setPressed(false);
    onControl(controlKey, false);
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        e.preventDefault();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture unsupported
        }
        setPressed(true);
        onControl(controlKey, true);
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        release();
      }}
      onPointerCancel={release}
      onLostPointerCapture={release}
      className={`touch-none select-none transition-transform cursor-pointer border ${
        pressed ? activeClassName : className
      }`}
    >
      {children}
    </button>
  );
}

interface AnalogStickProps {
  label: string;
  onChange: (x: number, y: number) => void;
}

function AnalogStick({ label, onChange }: AnalogStickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    const normX = Math.max(-1, Math.min(1, dx / maxR));
    const normY = Math.max(-1, Math.min(1, -dy / maxR));

    setKnob({ x: dx, y: dy, active: true });
    onChange(normX, normY);
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onChange(0, 0);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    activePointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    resetStick();
  };

  return (
    <div className="flex flex-col items-center gap-1 touch-none select-none">
      <div
        ref={baseRef}
        role="slider"
        aria-label={label}
        aria-valuenow={Math.round(Math.hypot(knob.x, knob.y))}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={resetStick}
        onLostPointerCapture={resetStick}
        className={`analog-base relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#0d121f]/88 border-2 shadow-2xl flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing ${
          knob.active ? 'border-amber-400/80' : 'border-white/20'
        }`}
      >
        <div className="pointer-events-none absolute inset-3 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute inset-x-5 top-1/2 h-px bg-white/10 -translate-y-1/2" />
        <div className="pointer-events-none absolute inset-y-5 left-1/2 w-px bg-white/10 -translate-x-1/2" />

        <div
          className={`pointer-events-none w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 shadow-xl flex items-center justify-center ${
            knob.active
              ? 'bg-amber-400 border-amber-200 text-slate-950'
              : 'bg-slate-800/95 border-amber-400/60 text-amber-300'
          }`}
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
          }}
        >
          <div
            className={`w-4 h-4 rounded-full ${
              knob.active ? 'bg-slate-950/30' : 'bg-amber-400/35'
            }`}
          />
        </div>
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
        {label}
      </span>
    </div>
  );
}

interface DraggableControlClusterProps {
  slotId: ControlSlotId;
  label: string;
  offset: ControlOffset;
  scale: number;
  opacity: number;
  originClass: string;
  editing: boolean;
  onMove: (slotId: ControlSlotId, next: ControlOffset) => void;
  children: ReactNode;
}

function DraggableControlCluster({
  slotId,
  label,
  offset,
  scale,
  opacity,
  originClass,
  editing,
  onMove,
  children,
}: DraggableControlClusterProps) {
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const clampOffset = (nx: number, ny: number): ControlOffset => {
    const maxW = typeof window !== 'undefined' ? Math.max(240, window.innerWidth * 0.72) : 520;
    const maxH = typeof window !== 'undefined' ? Math.max(200, window.innerHeight * 0.65) : 420;
    return {
      x: Math.max(-maxW, Math.min(maxW, Math.round(nx))),
      y: Math.max(-maxH, Math.min(180, Math.round(ny))),
    };
  };

  return (
    <div
      className={`pointer-events-auto relative touch-none select-none ${originClass}`}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
        opacity: editing ? 1 : opacity,
      }}
    >
      {children}

      {editing && (
        <div
          role="button"
          tabIndex={0}
          aria-label={`Drag to reposition ${label}`}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            dragStartRef.current = {
              pointerId: e.pointerId,
              startX: e.clientX,
              startY: e.clientY,
              origX: offset.x,
              origY: offset.y,
            };
            setDragging(true);
          }}
          onPointerMove={(e) => {
            const st = dragStartRef.current;
            if (!st || st.pointerId !== e.pointerId) return;
            e.preventDefault();
            e.stopPropagation();
            onMove(slotId, clampOffset(st.origX + (e.clientX - st.startX), st.origY + (e.clientY - st.startY)));
          }}
          onPointerUp={(e) => {
            if (dragStartRef.current?.pointerId === e.pointerId) {
              dragStartRef.current = null;
              setDragging(false);
            }
          }}
          onPointerCancel={() => {
            dragStartRef.current = null;
            setDragging(false);
          }}
          className={`absolute -inset-2 z-30 rounded-2xl border-2 border-dashed flex items-start justify-center pt-1.5 transition-colors touch-none select-none ${
            dragging
              ? 'border-emerald-300 bg-emerald-500/20 cursor-grabbing'
              : 'border-amber-300/90 bg-amber-400/12 hover:bg-amber-400/20 cursor-grab'
          }`}
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-950/92 border border-amber-300/60 text-[10px] font-extrabold uppercase tracking-wide text-amber-300 shadow">
            <Move className="w-3 h-3" />
            Drag {label}
          </span>
        </div>
      )}
    </div>
  );
}

export function OnScreenControls({
  world,
  dockCollapsed,
  carRadioStation,
  carRadioOn,
  equippedWeapon,
  inPartyOrClub,
  controlLayout: layout,
  editingLayout,
  voiceEnabled,
  micMuted,
  speakingSelf,
  onUpdateControlLayout,
  onSetEditingLayout,
  onOpenSettings,
  onToggleVoiceMic,
  onAnalogChange,
  onVirtualControl,
  onHoldFire,
  onCycleWeapon,
  onToggleBrawl,
  onResetCameraLook,
  onCycleCameraZoom,
  onCycleCameraView,
  onToggleDoor,
  onTalkNpc,
  onInteract,
  onEnterCar,
  onExitCar,
  onRefuelCar,
  onQuickEat,
  onToggleSleep,
  onDropProp,
  onClubChant,
  onHonkHorn,
  onToggleDance,
  onSelectCarStation,
  onToggleCarRadio,
}: OnScreenControlsProps) {
  const [showRadioPanel, setShowRadioPanel] = useState(false);
  const [firePressed, setFirePressed] = useState(false);

  const handleMoveCluster = (slotId: ControlSlotId, next: ControlOffset) => {
    onUpdateControlLayout({
      ...layout,
      offsets: {
        ...layout.offsets,
        [slotId]: next,
      },
    });
  };

  const handleAdjustScale = (delta: number) => {
    onUpdateControlLayout({
      ...layout,
      scale: Math.round(Math.max(0.75, Math.min(1.25, layout.scale + delta)) * 20) / 20,
    });
  };

  const handleSwapSides = () => {
    onUpdateControlLayout({
      ...layout,
      swapped: !layout.swapped,
      offsets: DEFAULT_CONTROL_LAYOUT.offsets,
    });
  };

  const handleResetLayout = () => {
    onUpdateControlLayout(DEFAULT_CONTROL_LAYOUT);
  };

  const cameraViewLabel =
    world.cameraView === 'first'
      ? '1st Person'
      : world.cameraView === 'second'
        ? '2nd Person'
        : '3rd Person';

  if (world.mode === 'desk') return null;

  const bottomOffsetClass = dockCollapsed
    ? 'bottom-10 sm:bottom-11 landscape-controls-bottom-collapsed'
    : 'bottom-[195px] sm:bottom-[165px] landscape-controls-bottom-open';

  const editToolbar = editingLayout ? (
    <div className="pointer-events-none fixed top-14 sm:top-16 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]">
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-[#0b1120]/96 border-2 border-amber-400/75 shadow-2xl">
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300 pr-1">
          <Move className="w-3.5 h-3.5" />
          Drag Controls to Move
        </span>
        <div className="flex items-center gap-1 bg-slate-900 rounded-lg px-1.5 py-0.5 border border-white/10">
          <button
            type="button"
            onClick={() => handleAdjustScale(-0.05)}
            aria-label="Shrink Controls"
            className="p-1 rounded hover:bg-slate-800 text-slate-200 cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-[10px] font-mono-num font-bold text-white min-w-[34px] text-center">
            {Math.round(layout.scale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleAdjustScale(0.05)}
            aria-label="Enlarge Controls"
            className="p-1 rounded hover:bg-slate-800 text-slate-200 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
        <button
          type="button"
          onClick={handleSwapSides}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-[11px] font-bold text-sky-300 cursor-pointer"
        >
          <ArrowLeftRight className="w-3 h-3" />
          Swap L/R
        </button>
        <button
          type="button"
          onClick={handleResetLayout}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
        <button
          type="button"
          onClick={() => onSetEditingLayout(false)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          Save Layout
        </button>
      </div>
    </div>
  ) : null;

  const stationIndex = Math.max(
    0,
    MUSIC_STATIONS.findIndex((s) => s.id === carRadioStation)
  );
  const currentStation = MUSIC_STATIONS[stationIndex] ?? MUSIC_STATIONS[0];
  const weaponDef = WEAPON_CATALOG.find((w) => w.id === equippedWeapon) ?? WEAPON_CATALOG[0];

  const cycleStation = (delta: number) => {
    const nextIdx = (stationIndex + delta + MUSIC_STATIONS.length) % MUSIC_STATIONS.length;
    onSelectCarStation(MUSIC_STATIONS[nextIdx].id);
  };

  // === MANUAL DRIVING: STEERING BUTTONS + ON-DEMAND CAR RADIO + 360 LOOK + PEDALS ===
  if (world.mode === 'drive') {
    return (
      <>
        {showRadioPanel && (
          <div className="pointer-events-none fixed top-12 sm:top-14 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 max-w-[94vw]">
            <div className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0d121f]/95 border border-amber-400/45 shadow-xl">
              <button
                type="button"
                onClick={onToggleCarRadio}
                aria-label={carRadioOn ? 'Turn Car Radio Off' : 'Turn Car Radio On'}
                className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                  carRadioOn
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => cycleStation(-1)}
                aria-label="Previous Music Genre"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-center gap-2 px-2 py-0.5 text-left min-w-[130px] sm:min-w-[185px]">
                <Disc3
                  className="w-4 h-4 shrink-0"
                  style={{ color: carRadioOn ? currentStation.accentHex : '#64748b' }}
                />
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px] sm:text-xs font-extrabold text-white truncate">
                    {carRadioOn ? currentStation.genre : 'Car Radio Off'}
                  </div>
                  <div className="text-[10px] text-amber-300/90 truncate">
                    {carRadioOn
                      ? `${currentStation.stationName} · ${currentStation.bpm} BPM`
                      : 'Tap power or pick genre'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => cycleStation(1)}
                aria-label="Next Music Genre"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowRadioPanel(false)}
                aria-label="Close Car Radio"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pointer-events-auto w-[min(430px,92vw)] p-2 rounded-xl bg-[#0d121f]/96 border border-white/15 shadow-2xl grid grid-cols-3 gap-1.5">
              {MUSIC_STATIONS.map((st) => {
                const selected = st.id === carRadioStation && carRadioOn;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onSelectCarStation(st.id);
                      setShowRadioPanel(false);
                    }}
                    className={`px-2 py-1.5 rounded-lg text-left border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-400 text-slate-950 border-amber-200 font-extrabold'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-white/10'
                    }`}
                  >
                    <div className="text-[11px] font-bold leading-tight truncate">{st.genre}</div>
                    <div
                      className={`text-[9px] truncate ${
                        selected ? 'text-slate-900/80' : 'text-slate-400'
                      }`}
                    >
                      {st.stationName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {editToolbar}

        <div
          className={`pointer-events-none fixed inset-x-3 sm:inset-x-6 ${bottomOffsetClass} z-20 flex items-end justify-between gap-3 transition-all duration-300 safe-px ${
            layout.swapped ? 'flex-row-reverse' : ''
          }`}
        >
          <DraggableControlCluster
            slotId="driveLeft"
            label="Steering"
            offset={layout.offsets.driveLeft}
            scale={layout.scale}
            opacity={layout.opacity}
            originClass={layout.swapped ? 'origin-bottom-right' : 'origin-bottom-left'}
            editing={editingLayout}
            onMove={handleMoveCluster}
          >
          <div className="flex flex-col items-start gap-2 touch-none select-none">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowRadioPanel((v) => !v)}
                aria-label="Toggle Car Radio"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold shadow-lg cursor-pointer touch-none select-none ${
                  showRadioPanel
                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : carRadioOn
                      ? 'bg-[#0d121f]/92 hover:bg-slate-800 border-amber-400/45 text-amber-300'
                      : 'bg-[#0d121f]/92 hover:bg-slate-800 border-white/15 text-slate-300'
                }`}
              >
                <Disc3 className="w-3.5 h-3.5" />
                Radio
              </button>
              <button
                type="button"
                onClick={onHonkHorn}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 active:scale-95 border border-white/15 text-xs font-bold text-amber-300 shadow-lg cursor-pointer touch-none select-none"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Horn
              </button>
              <div className="px-2.5 py-1.5 rounded-xl bg-[#0d121f]/92 border border-white/12 text-xs font-mono-num font-bold text-amber-400 shadow-lg">
                {world.speedMph} MPH
              </div>
              <div
                className={`px-2 py-1.5 rounded-xl bg-[#0d121f]/92 border text-xs font-mono-num font-bold shadow-lg ${
                  world.fuelPercent <= 20
                    ? 'border-rose-500/60 text-rose-400'
                    : 'border-white/12 text-emerald-400'
                }`}
              >
                Fuel {world.fuelPercent}%
              </div>
              <div
                className={`px-2 py-1.5 rounded-xl bg-[#0d121f]/92 border text-xs font-mono-num font-bold shadow-lg ${
                  world.carWrecked
                    ? 'border-rose-500 bg-rose-950/90 text-rose-300'
                    : world.carBurning
                      ? 'border-orange-400 bg-orange-950/90 text-orange-300'
                      : world.carHp <= 45
                        ? 'border-amber-400/60 text-amber-300'
                        : 'border-white/12 text-sky-300'
                }`}
              >
                {world.carWrecked
                  ? 'WRECKED'
                  : world.carBurning
                    ? 'ON FIRE!'
                    : `Car ${world.carHp}%`}
              </div>
              <button
                type="button"
                onClick={onCycleCameraView}
                title="Switch 1st / 2nd / 3rd Person Camera (V)"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold shadow-lg cursor-pointer ${
                  world.cameraView !== 'third'
                    ? 'bg-sky-400 border-sky-200 text-slate-950'
                    : 'bg-[#0d121f]/92 hover:bg-slate-800 border-sky-400/45 text-sky-300'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                {cameraViewLabel}
              </button>
              <button
                type="button"
                onClick={onResetCameraLook}
                title="Center Car Camera (C)"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 border border-white/15 text-[11px] font-semibold text-slate-200 shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Center
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                title="Change Controls in Settings"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 border border-amber-400/40 text-[11px] font-bold text-amber-300 shadow-lg cursor-pointer"
              >
                <Settings className="w-3 h-3" />
                Controls
              </button>
              {voiceEnabled && (
                <button
                  type="button"
                  onClick={onToggleVoiceMic}
                  className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl border text-[11px] font-extrabold shadow-lg cursor-pointer ${
                    micMuted
                      ? 'bg-rose-600 border-rose-300 text-white'
                      : speakingSelf
                        ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                        : 'bg-emerald-600/95 border-emerald-300/60 text-white'
                  }`}
                >
                  {micMuted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                  {micMuted ? 'Muted' : 'Mic'}
                </button>
              )}
            </div>

            <div className="flex items-end gap-2">
              <HoldButton
                controlKey="left"
                onControl={onVirtualControl}
                ariaLabel="Steer Left"
                className={`${
                  layout.driveStyle === 'split'
                    ? 'w-20 h-18 sm:w-24 sm:h-20'
                    : 'w-16 h-16 sm:w-20 sm:h-18'
                } rounded-2xl bg-[#0d121f]/94 border-white/20 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl`}
                activeClassName={`${
                  layout.driveStyle === 'split'
                    ? 'w-20 h-18 sm:w-24 sm:h-20'
                    : 'w-16 h-16 sm:w-20 sm:h-18'
                } rounded-2xl bg-amber-400 border-amber-200 text-slate-950 flex flex-col items-center justify-center gap-0.5 shadow-xl scale-95`}
              >
                <ArrowLeft className="w-6 h-6 sm:w-7 sm:h-7" />
                <span className="text-[10px] font-extrabold uppercase">Left</span>
              </HoldButton>
              <HoldButton
                controlKey="right"
                onControl={onVirtualControl}
                ariaLabel="Steer Right"
                className={`${
                  layout.driveStyle === 'split'
                    ? 'w-20 h-18 sm:w-24 sm:h-20'
                    : 'w-16 h-16 sm:w-20 sm:h-18'
                } rounded-2xl bg-[#0d121f]/94 border-white/20 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl`}
                activeClassName={`${
                  layout.driveStyle === 'split'
                    ? 'w-20 h-18 sm:w-24 sm:h-20'
                    : 'w-16 h-16 sm:w-20 sm:h-18'
                } rounded-2xl bg-amber-400 border-amber-200 text-slate-950 flex flex-col items-center justify-center gap-0.5 shadow-xl scale-95`}
              >
                <ArrowRight className="w-6 h-6 sm:w-7 sm:h-7" />
                <span className="text-[10px] font-extrabold uppercase">Right</span>
              </HoldButton>
            </div>
          </div>
          </DraggableControlCluster>

          <DraggableControlCluster
            slotId="driveRight"
            label="Pedals"
            offset={layout.offsets.driveRight}
            scale={layout.scale}
            opacity={layout.opacity}
            originClass={layout.swapped ? 'origin-bottom-left' : 'origin-bottom-right'}
            editing={editingLayout}
            onMove={handleMoveCluster}
          >
          <div className="flex flex-col items-end gap-2 touch-none select-none">
            {world.atGasStation && (
              <button
                type="button"
                onClick={onRefuelCar}
                disabled={world.isRefueling}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold shadow-xl whitespace-nowrap cursor-pointer active:scale-95 ${
                  world.isRefueling
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                    : world.fuelPercent < 99 || world.carHp < 99
                      ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                      : 'bg-[#0d121f]/95 border-emerald-400/50 text-emerald-300'
                }`}
              >
                <Fuel className="w-4 h-4 shrink-0" />
                {world.isRefueling
                  ? `Pumping Gas... ${world.fuelPercent}%`
                  : world.fuelPercent < 99 || world.carHp < 99
                    ? `Refuel Car (${world.fuelPercent}% → 100%)`
                    : 'Gas Station · Tank Full'}
              </button>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCycleCameraZoom}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 border border-white/15 text-slate-200 text-xs font-bold shadow-lg cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Zoom
              </button>
              <HoldButton
                controlKey="boost"
                onControl={onVirtualControl}
                ariaLabel="Nitro Boost"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0d121f]/92 border-sky-400/40 text-sky-300 text-xs font-bold shadow-lg"
                activeClassName="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-400 border-sky-200 text-slate-950 text-xs font-bold shadow-lg scale-95"
              >
                <Zap className="w-3.5 h-3.5" />
                Boost
              </HoldButton>
              <button
                type="button"
                onClick={() => {
                  setShowRadioPanel(false);
                  onExitCar();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 text-xs font-extrabold shadow-lg cursor-pointer touch-none select-none"
              >
                <Footprints className="w-3.5 h-3.5" />
                Exit Car
              </button>
            </div>

            <div className="flex items-end gap-1.5 sm:gap-2">
              <HoldButton
                controlKey="backward"
                onControl={onVirtualControl}
                ariaLabel="Reverse"
                className="w-13 h-13 sm:w-16 sm:h-14 rounded-2xl bg-[#0d121f]/92 border-white/18 text-slate-200 flex flex-col items-center justify-center gap-0.5 shadow-xl"
              >
                <ArrowDown className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-[10px] font-bold uppercase">Rev</span>
              </HoldButton>
              <HoldButton
                controlKey="brake"
                onControl={onVirtualControl}
                ariaLabel="Brake"
                className="w-13 h-13 sm:w-16 sm:h-14 rounded-2xl bg-[#0d121f]/92 border-rose-500/45 text-rose-300 flex flex-col items-center justify-center gap-0.5 shadow-xl"
                activeClassName="w-13 h-13 sm:w-16 sm:h-14 rounded-2xl bg-rose-500 border-rose-300 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl scale-95"
              >
                <span className="text-[11px] font-extrabold uppercase">Stop</span>
                <span className="text-[9px] font-semibold">Brake</span>
              </HoldButton>
              <HoldButton
                controlKey="forward"
                onControl={onVirtualControl}
                ariaLabel="Accelerate Gas"
                className="w-15 h-18 sm:w-20 sm:h-20 rounded-2xl bg-emerald-600/95 border-emerald-400/70 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl"
                activeClassName="w-15 h-18 sm:w-20 sm:h-20 rounded-2xl bg-emerald-400 border-emerald-200 text-slate-950 flex flex-col items-center justify-center gap-0.5 shadow-xl scale-95"
              >
                <Gauge className="w-5 h-5 sm:w-6 sm:h-6" />
                <span className="text-xs font-extrabold uppercase">Gas</span>
              </HoldButton>
            </div>
          </div>
          </DraggableControlCluster>
        </div>
      </>
    );
  }

  // === FREE-ROAM WALKING: ANALOG + 360° LOOK + CLUB COMBAT + DOORS ===
  const door = world.nearbyDoor;
  const npc = world.nearbyNpc;
  const showGenericInteract =
    world.nearbyPrompt && world.nearbyPrompt.type !== 'talk_npc';
  const insideClub = world.zone === 'pregame' || world.zone === 'ama2kfest';

  const releaseFire = () => {
    setFirePressed(false);
    onHoldFire(false);
  };

  return (
    <>
    {editToolbar}
    <div
      className={`pointer-events-none fixed inset-x-3 sm:inset-x-6 ${bottomOffsetClass} z-20 flex items-end justify-between gap-3 transition-all duration-300 safe-px ${
        layout.swapped ? 'flex-row-reverse' : ''
      }`}
    >
      {/* Left Cluster: Virtual Analog Joystick (or D-Pad) + Sprint + Camera Look Controls */}
      <DraggableControlCluster
        slotId="walkLeft"
        label="Walk Move"
        offset={layout.offsets.walkLeft}
        scale={layout.scale}
        opacity={layout.opacity}
        originClass={layout.swapped ? 'origin-bottom-right' : 'origin-bottom-left'}
        editing={editingLayout}
        onMove={handleMoveCluster}
      >
      <div className="flex flex-col items-start gap-1.5 touch-none select-none">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onCycleCameraView}
            title="Switch 1st / 2nd / 3rd Person Camera (V)"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-extrabold shadow cursor-pointer ${
              world.cameraView !== 'third'
                ? 'bg-sky-400 border-sky-200 text-slate-950'
                : 'bg-[#0d121f]/90 hover:bg-slate-800 border-sky-400/45 text-sky-300'
            }`}
          >
            <Camera className="w-3 h-3" />
            {cameraViewLabel}
          </button>
          <button
            type="button"
            onClick={onCycleCameraZoom}
            title="Cycle Camera Zoom"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d121f]/90 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-200 shadow cursor-pointer"
          >
            <Eye className="w-3 h-3 text-sky-400" />
            Zoom
          </button>
          <button
            type="button"
            onClick={onResetCameraLook}
            title="Reset Look Behind Avatar (C)"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d121f]/90 hover:bg-slate-800 border border-white/15 text-[10px] font-bold text-slate-300 shadow cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Center
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            title="Change Controls in Settings"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d121f]/90 hover:bg-slate-800 border border-amber-400/40 text-[10px] font-bold text-amber-300 shadow cursor-pointer"
          >
            <Settings className="w-3 h-3" />
            Controls
          </button>
          {voiceEnabled && (
            <button
              type="button"
              onClick={onToggleVoiceMic}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-extrabold shadow cursor-pointer ${
                micMuted
                  ? 'bg-rose-600 border-rose-300 text-white'
                  : speakingSelf
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                    : 'bg-emerald-600/95 border-emerald-300/60 text-white'
              }`}
            >
              {micMuted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
              {micMuted ? 'Muted' : 'Mic Live'}
            </button>
          )}
          {world.isSwimming && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-950/95 border border-sky-400/70 text-[10px] font-extrabold uppercase tracking-wide text-sky-300 shadow">
              <Waves className="w-3 h-3" />
              Swimming
            </span>
          )}
          {world.isSleeping && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-950/95 border border-indigo-400/70 text-[10px] font-extrabold uppercase tracking-wide text-indigo-300 shadow">
              <Moon className="w-3 h-3" />
              Sleeping
            </span>
          )}
          {world.playerBleeding && (
            <span className="inline-flex items-center px-2 py-1 rounded-lg bg-rose-950/95 border border-rose-500/70 text-[10px] font-extrabold uppercase tracking-wide text-rose-300 shadow">
              Bleeding
            </span>
          )}
          {world.playerBurning && (
            <span className="inline-flex items-center px-2 py-1 rounded-lg bg-orange-950/95 border border-orange-400/70 text-[10px] font-extrabold uppercase tracking-wide text-orange-300 shadow">
              Burning
            </span>
          )}
        </div>

        <div className="flex items-end gap-2">
          {layout.walkStyle === 'buttons' ? (
            <div className="flex flex-col items-center gap-1.5">
              <HoldButton
                controlKey="forward"
                onControl={onVirtualControl}
                ariaLabel="Walk Forward"
                className="w-12 h-12 rounded-xl bg-[#0d121f]/94 border-white/20 text-white flex items-center justify-center shadow-xl"
              >
                <ArrowUp className="w-5 h-5" />
              </HoldButton>
              <div className="flex items-center gap-1.5">
                <HoldButton
                  controlKey="left"
                  onControl={onVirtualControl}
                  ariaLabel="Walk Left"
                  className="w-12 h-12 rounded-xl bg-[#0d121f]/94 border-white/20 text-white flex items-center justify-center shadow-xl"
                >
                  <ArrowLeft className="w-5 h-5" />
                </HoldButton>
                <HoldButton
                  controlKey="backward"
                  onControl={onVirtualControl}
                  ariaLabel="Walk Back"
                  className="w-12 h-12 rounded-xl bg-[#0d121f]/94 border-white/20 text-white flex items-center justify-center shadow-xl"
                >
                  <ArrowDown className="w-5 h-5" />
                </HoldButton>
                <HoldButton
                  controlKey="right"
                  onControl={onVirtualControl}
                  ariaLabel="Walk Right"
                  className="w-12 h-12 rounded-xl bg-[#0d121f]/94 border-white/20 text-white flex items-center justify-center shadow-xl"
                >
                  <ArrowRight className="w-5 h-5" />
                </HoldButton>
              </div>
            </div>
          ) : (
            <AnalogStick label="Move · Drag Screen to Look" onChange={onAnalogChange} />
          )}

          <HoldButton
            controlKey="boost"
            onControl={onVirtualControl}
            ariaLabel="Sprint"
            className="mb-5 px-2.5 h-10 rounded-xl bg-[#0d121f]/92 border-sky-400/40 text-sky-300 text-xs font-bold flex items-center gap-1 shadow-lg"
            activeClassName="mb-5 px-2.5 h-10 rounded-xl bg-sky-400 border-sky-200 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-lg scale-95"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Run</span>
          </HoldButton>
        </div>
      </div>
      </DraggableControlCluster>

      {/* Right Cluster: Talk NPC, Interact, Club Brawl, Combat Shoot/Punch, Door, Jump/Drive/Dance */}
      <DraggableControlCluster
        slotId="walkRight"
        label="Action Buttons"
        offset={layout.offsets.walkRight}
        scale={layout.scale}
        opacity={layout.opacity}
        originClass={layout.swapped ? 'origin-bottom-left' : 'origin-bottom-right'}
        editing={editingLayout}
        onMove={handleMoveCluster}
      >
      <div className="flex flex-col items-end gap-1.5 sm:gap-2 touch-none select-none">
        {npc && (
          <button
            type="button"
            onClick={() => onTalkNpc(npc.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-95 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            Talk to {npc.name}
          </button>
        )}

        {showGenericInteract && world.nearbyPrompt && (
          <button
            type="button"
            onClick={onInteract}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 text-xs font-extrabold shadow-xl cursor-pointer whitespace-nowrap"
          >
            <Hand className="w-3.5 h-3.5 shrink-0" />
            {world.nearbyPrompt.label}
          </button>
        )}

        {/* Combat Row: Club Brawl Toggle + Weapon Swap + Big Punch/Shoot Trigger */}
        <div className="flex items-center gap-1.5">
          {insideClub && (
            <button
              type="button"
              onClick={onToggleBrawl}
              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-extrabold shadow-lg cursor-pointer whitespace-nowrap ${
                world.brawlActive
                  ? 'bg-rose-600 border-rose-300 text-white'
                  : 'bg-[#0d121f]/92 border-rose-500/45 text-rose-300 hover:bg-slate-800'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              {world.brawlActive ? 'Brawl On' : 'Start Brawl'}
            </button>
          )}

          <button
            type="button"
            onClick={onCycleWeapon}
            title="Switch Weapon (T)"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 border border-white/18 text-amber-300 text-xs font-bold shadow-lg cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            {weaponDef.shortName}
          </button>

          <button
            type="button"
            aria-label={weaponDef.isRanged ? 'Shoot Blaster' : 'Punch'}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // ignore
              }
              setFirePressed(true);
              onHoldFire(true);
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              releaseFire();
            }}
            onPointerCancel={releaseFire}
            onLostPointerCapture={releaseFire}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-extrabold shadow-xl touch-none select-none cursor-pointer transition-transform ${
              firePressed
                ? 'bg-rose-400 border-white text-slate-950 scale-95'
                : 'bg-rose-600 hover:bg-rose-500 border-rose-300/70 text-white'
            }`}
          >
            <Crosshair className="w-4 h-4 shrink-0" />
            {weaponDef.isRanged ? 'SHOOT' : 'PUNCH'}
          </button>
        </div>

        {/* Dedicated Open / Close Door Control */}
        <button
          type="button"
          onClick={onToggleDoor}
          disabled={!door}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold shadow-xl whitespace-nowrap transition-transform ${
            door
              ? door.isOpen
                ? 'bg-slate-800 hover:bg-slate-700 active:scale-95 border-amber-400/60 text-amber-300 cursor-pointer'
                : 'bg-amber-400 hover:bg-amber-300 active:scale-95 border-amber-200 text-slate-950 cursor-pointer'
              : 'bg-[#0d121f]/80 border-white/10 text-slate-500 cursor-not-allowed'
          }`}
        >
          {door?.isOpen ? (
            <DoorClosed className="w-4 h-4 shrink-0" />
          ) : (
            <DoorOpen className="w-4 h-4 shrink-0" />
          )}
          <span>
            {door
              ? door.isOpen
                ? `Close ${door.label}`
                : `Open ${door.label}`
              : 'Door'}
          </span>
        </button>

        {/* Life Actions Row: Eat, Sleep/Wake, Drop Carried Prop, Club HUSS! Chant */}
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {inPartyOrClub && (
            <button
              type="button"
              onClick={onClubChant}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-95 border border-amber-200 text-slate-950 text-xs font-extrabold shadow-lg cursor-pointer whitespace-nowrap"
            >
              <Megaphone className="w-3.5 h-3.5" />
              HUSS!
            </button>
          )}
          {world.carriedItemLabel && (
            <button
              type="button"
              onClick={onDropProp}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 active:scale-95 border border-cyan-400/45 text-cyan-300 text-xs font-bold shadow-lg cursor-pointer whitespace-nowrap"
            >
              <PackageMinus className="w-3.5 h-3.5" />
              Drop {world.carriedItemLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onQuickEat}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 active:scale-95 border border-emerald-400/40 text-emerald-300 text-xs font-bold shadow-lg cursor-pointer"
          >
            <Utensils className="w-3.5 h-3.5" />
            <span>{world.isEating ? 'Eating...' : 'Eat'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSleep}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl active:scale-95 border text-xs font-bold shadow-lg cursor-pointer ${
              world.isSleeping
                ? 'bg-indigo-400 border-indigo-200 text-slate-950 font-extrabold'
                : 'bg-[#0d121f]/92 hover:bg-slate-800 border-indigo-400/40 text-indigo-300'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>{world.isSleeping ? 'Wake Up' : 'Sleep'}</span>
          </button>
        </div>

        {/* Dance + Drive + Jump Row */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleDance}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 active:scale-95 border border-white/15 text-sky-300 text-xs font-bold shadow-lg cursor-pointer"
          >
            <Music className="w-3.5 h-3.5" />
            <span>Dance</span>
          </button>
          <button
            type="button"
            onClick={onEnterCar}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-[#0d121f]/92 hover:bg-slate-800 active:scale-95 border border-amber-400/40 text-amber-300 text-xs font-bold shadow-lg cursor-pointer"
          >
            <Car className="w-3.5 h-3.5" />
            <span>Drive</span>
          </button>
          <HoldButton
            controlKey="jump"
            onControl={onVirtualControl}
            ariaLabel="Jump"
            className="px-3 sm:px-3.5 py-2 rounded-xl bg-[#0d121f]/92 border-white/20 text-white text-xs font-extrabold shadow-lg"
          >
            Jump
          </HoldButton>
        </div>
      </div>
      </DraggableControlCluster>
    </div>
    </>
  );
}
