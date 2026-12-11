import { useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  CloudRain,
  Disc3,
  Eye,
  Gamepad2,
  Move,
  Music,
  RotateCcw,
  Settings,
  Sliders,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ControlLayoutState,
  ControlSlotId,
  DEFAULT_CONTROL_LAYOUT,
  DriveControlStyle,
  WalkControlStyle,
} from '../game/controlLayout';
import { CameraViewMode } from '../game/types';
import { WeatherMode } from '../game/citySystems';

interface SettingsModalProps {
  layout: ControlLayoutState;
  cameraView: CameraViewMode;
  musicEnabled: boolean;
  soundEnabled: boolean;
  carRadioOn: boolean;
  autoDayNight: boolean;
  weatherMode: WeatherMode;
  canLiveDrag: boolean;
  onUpdateLayout: (next: ControlLayoutState) => void;
  onStartLiveDrag: () => void;
  onSelectCameraView: (view: CameraViewMode) => void;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onToggleCarRadio: () => void;
  onToggleAutoDayNight: () => void;
  onSelectWeather: (mode: WeatherMode) => void;
  onClose: () => void;
}

const SLOT_META: Array<{ id: ControlSlotId; label: string; hint: string }> = [
  { id: 'walkLeft', label: 'Walk Move (Analog / D-Pad)', hint: 'Left side walking movement cluster' },
  { id: 'walkRight', label: 'Walk Actions (Jump / Punch / Door)', hint: 'Right side walking action buttons' },
  { id: 'driveLeft', label: 'Drive Steering & Speed', hint: 'Left side Left/Right steering & car HUD' },
  { id: 'driveRight', label: 'Drive Pedals (Gas / Brake / Rev)', hint: 'Right side Gas, Brake, Reverse & Boost' },
];

export function SettingsModal({
  layout,
  cameraView,
  musicEnabled,
  soundEnabled,
  carRadioOn,
  autoDayNight,
  weatherMode,
  canLiveDrag,
  onUpdateLayout,
  onStartLiveDrag,
  onSelectCameraView,
  onToggleMusic,
  onToggleSound,
  onToggleCarRadio,
  onToggleAutoDayNight,
  onSelectWeather,
  onClose,
}: SettingsModalProps) {
  const [tab, setTab] = useState<'controls' | 'audio'>('controls');
  const [activeSlot, setActiveSlot] = useState<ControlSlotId>('walkLeft');

  const curOffset = layout.offsets[activeSlot];

  const updateSlotOffset = (slotId: ControlSlotId, axis: 'x' | 'y', value: number) => {
    onUpdateLayout({
      ...layout,
      offsets: {
        ...layout.offsets,
        [slotId]: {
          ...layout.offsets[slotId],
          [axis]: value,
        },
      },
    });
  };

  const applyPreset = (preset: 'default' | 'lefthand' | 'compact' | 'large') => {
    if (preset === 'default') {
      onUpdateLayout(DEFAULT_CONTROL_LAYOUT);
    } else if (preset === 'lefthand') {
      onUpdateLayout({
        ...DEFAULT_CONTROL_LAYOUT,
        swapped: true,
        walkStyle: layout.walkStyle,
        driveStyle: layout.driveStyle,
      });
    } else if (preset === 'compact') {
      onUpdateLayout({
        ...layout,
        scale: 0.85,
        opacity: 0.85,
      });
    } else if (preset === 'large') {
      onUpdateLayout({
        ...layout,
        scale: 1.15,
        opacity: 1,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-5">
      <div className="w-full max-w-2xl max-h-[88dvh] rounded-2xl bg-[#0d121f] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#111827]">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-white leading-tight">
                Game Settings &amp; Controls
              </h2>
              <p className="text-[11px] text-slate-400">
                Customize control style, button positions, size, camera &amp; audio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-4 pt-3 pb-2 border-b border-white/10">
          <button
            type="button"
            onClick={() => setTab('controls')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              tab === 'controls'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Controls &amp; Camera
          </button>
          <button
            type="button"
            onClick={() => setTab('audio')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              tab === 'audio'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Audio &amp; World
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {tab === 'controls' ? (
            <>
              {/* Camera Perspective Selector */}
              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Camera className="w-4 h-4 text-sky-400" />
                  Camera View (Press V in Game)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['third', '3rd Person', 'Behind avatar & car'],
                      ['first', '1st Person', 'Eye-level & driver seat'],
                      ['second', '2nd Person', 'Front selfie / hood view'],
                    ] as const
                  ).map(([view, title, desc]) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => onSelectCameraView(view)}
                      className={`p-2 rounded-xl border text-left cursor-pointer transition-colors ${
                        cameraView === view
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-slate-950/80 border-white/10 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{title}</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Control Style: Walk & Drive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2">
                  <div className="text-xs font-extrabold text-white">Walking Control Style</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['analog', 'Analog Stick'],
                        ['buttons', 'D-Pad Buttons'],
                      ] as Array<[WalkControlStyle, string]>
                    ).map(([style, label]) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => onUpdateLayout({ ...layout, walkStyle: style })}
                        className={`px-2.5 py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                          layout.walkStyle === style
                            ? 'bg-amber-400 border-amber-200 text-slate-950 font-extrabold'
                            : 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2">
                  <div className="text-xs font-extrabold text-white">Driving Control Style</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['buttons', 'Compact Buttons'],
                        ['split', 'Large Racing Pads'],
                      ] as Array<[DriveControlStyle, string]>
                    ).map(([style, label]) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => onUpdateLayout({ ...layout, driveStyle: style })}
                        className={`px-2.5 py-2 rounded-lg border text-xs font-bold cursor-pointer ${
                          layout.driveStyle === style
                            ? 'bg-amber-400 border-amber-200 text-slate-950 font-extrabold'
                            : 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Presets + Swap + Live Drag */}
              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-white">Layout Presets &amp; Size</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateLayout({
                          ...layout,
                          swapped: !layout.swapped,
                          offsets: DEFAULT_CONTROL_LAYOUT.offsets,
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                        layout.swapped
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-slate-800 border-white/15 text-sky-300 hover:bg-slate-700'
                      }`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      {layout.swapped ? 'Left-Handed On' : 'Swap L / R Sides'}
                    </button>
                    {canLiveDrag && (
                      <button
                        type="button"
                        onClick={onStartLiveDrag}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-extrabold cursor-pointer"
                      >
                        <Move className="w-3.5 h-3.5" />
                        Drag On Screen
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyPreset('default')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-100 cursor-pointer"
                  >
                    Default
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('lefthand')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-100 cursor-pointer"
                  >
                    Left-Handed
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('compact')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-100 cursor-pointer"
                  >
                    Compact 85%
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('large')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-100 cursor-pointer"
                  >
                    Large 115%
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>Control Size</span>
                      <span className="font-mono-num text-amber-300">{Math.round(layout.scale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={75}
                      max={125}
                      step={5}
                      value={Math.round(layout.scale * 100)}
                      onChange={(e) =>
                        onUpdateLayout({ ...layout, scale: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3 h-3 text-sky-400" />
                        Control Opacity
                      </span>
                      <span className="font-mono-num text-sky-300">{Math.round(layout.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={100}
                      step={5}
                      value={Math.round(layout.opacity * 100)}
                      onChange={(e) =>
                        onUpdateLayout({ ...layout, opacity: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              {/* Exact Control Cluster Position Sliders */}
              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-white">
                    Move Individual Control Positions (X / Y)
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateLayout(DEFAULT_CONTROL_LAYOUT)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-[11px] font-bold text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset All
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {SLOT_META.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setActiveSlot(slot.id)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer text-left ${
                        activeSlot === slot.id
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {slot.label.split(' (')[0]}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950/75 rounded-xl p-3 border border-white/10">
                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>Horizontal Offset (Left / Right)</span>
                      <span className="font-mono-num text-emerald-300">{curOffset.x}px</span>
                    </div>
                    <input
                      type="range"
                      min={-240}
                      max={240}
                      step={5}
                      value={curOffset.x}
                      onChange={(e) => updateSlotOffset(activeSlot, 'x', Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </label>

                  <label className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                      <span>Vertical Offset (Up / Down)</span>
                      <span className="font-mono-num text-emerald-300">{curOffset.y}px</span>
                    </div>
                    <input
                      type="range"
                      min={-260}
                      max={120}
                      step={5}
                      value={curOffset.y}
                      onChange={(e) => updateSlotOffset(activeSlot, 'y', Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {/* Audio Controls */}
              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2.5">
                <div className="text-xs font-extrabold text-white">Sound &amp; Music</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      musicEnabled
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-slate-950 border-white/10 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Music className="w-4 h-4" />
                      Club Music
                    </span>
                    <span>{musicEnabled ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      soundEnabled
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-white/10 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      Sound FX
                    </span>
                    <span>{soundEnabled ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleCarRadio}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      carRadioOn
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950 border-white/10 text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Disc3 className="w-4 h-4" />
                      Car Radio
                    </span>
                    <span>{carRadioOn ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              {/* Environment / Weather */}
              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-white">World Time &amp; Weather</div>
                  <button
                    type="button"
                    onClick={onToggleAutoDayNight}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      autoDayNight
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-slate-800 border-white/10 text-slate-300'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    Auto Day/Night: {autoDayNight ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['clear', 'Sunny Clear'],
                      ['rain', 'Rain Storm'],
                      ['fog', 'City Fog'],
                    ] as Array<[WeatherMode, string]>
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSelectWeather(mode)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        weatherMode === mode
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-slate-950 border-white/10 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {mode === 'rain' ? <CloudRain className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-white/10 bg-[#111827]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
