import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Zap,
  Flame,
  Camera,
  ShoppingBag,
  User,
  Wine,
  Car,
  Footprints,
  Monitor,
  Music,
  EyeOff,
  Eye,
  RotateCcw,
  Volume2,
  DoorOpen,
  DoorClosed,
  Ticket,
  Check,
  Disc3,
  MessageCircle,
  Smartphone,
  Power,
  Swords,
  Sun,
  Moon,
  Sunset,
  ParkingCircle,
  Compass,
  Briefcase,
  Home,
  Landmark,
  Backpack,
  Trophy,
} from 'lucide-react';
import type { HubTab } from './CityHubModal';
import {
  AVATAR_HOODIE_SWATCHES,
  AVATAR_SKIN_SWATCHES,
  AvatarConfig,
  CameraPreset,
  DRINK_CATALOG,
  DrinkId,
  formatHuss,
  GameSaveState,
  getRankForHuss,
  getUpgradeCost,
  HeadgearId,
  MUSIC_STATIONS,
  MusicGenreId,
  PaidVenueId,
  SkyTheme,
  UPGRADE_CATALOG,
  VENUE_ENTRY_FEES,
  WEAPON_CATALOG,
  WeaponId,
  WorldHudSnapshot,
} from '../game/types';
import { WarpDestination } from '../game/HussSceneEngine';

export type DockTab = 'play' | 'combat' | 'music' | 'party' | 'upgrades' | 'avatar';

interface BottomDockProps {
  save: GameSaveState;
  world: WorldHudSnapshot;
  unreadTexts: number;
  clickGain: number;
  hussPerSec: number;
  streakMultiplier: number;
  overdriveTimeLeft: number;
  activePreset: CameraPreset;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenPhone: () => void;
  onOpenHub: (tab: HubTab) => void;
  onHussClick: () => void;
  onActivateOverdrive: () => void;
  onStandUp: () => void;
  onSitAtDesk: () => void;
  onToggleDoor: () => void;
  onTalkNpc: (npcId: string) => void;
  onEnterCar: (carIdx?: number) => void;
  onExitCar: () => void;
  onHonkHorn: () => void;
  onToggleDance: () => void;
  onPayVenue: (venue: PaidVenueId) => void;
  onGrabDrink: (drinkId: Exclude<DrinkId, 'none'>) => void;
  onSipDrink: () => void;
  onBuyOrEquipWeapon: (weaponId: WeaponId) => void;
  onToggleBrawl: () => void;
  onSelectSkyTheme: (theme: SkyTheme) => void;
  onWarp: (dest: WarpDestination) => void;
  onSelectMusicStation: (station: MusicGenreId) => void;
  onToggleCarRadio: () => void;
  onBuyUpgrade: (upgradeId: string) => void;
  onUpdateAvatar: (patch: Partial<AvatarConfig>) => void;
  onUpdateName: (name: string) => void;
  onSelectCamera: (preset: CameraPreset) => void;
  onToggleBlinds: () => void;
  onToggleMusic: () => void;
  onResetSave: () => void;
}

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'desk', label: 'Desk' },
  { id: 'window', label: 'Window' },
  { id: 'town', label: 'Town' },
  { id: 'hero', label: 'Close-Up' },
];

const HEADGEAR_OPTIONS: Array<{ id: HeadgearId; label: string }> = [
  { id: 'headphones', label: 'Headphones' },
  { id: 'cap', label: 'Back Cap' },
  { id: 'beanie', label: 'Beanie' },
  { id: 'crown', label: 'Gold Crown' },
];

export function BottomDock({
  save,
  world,
  unreadTexts,
  clickGain,
  hussPerSec,
  streakMultiplier,
  overdriveTimeLeft,
  activePreset,
  collapsed,
  onToggleCollapse,
  onOpenPhone,
  onOpenHub,
  onHussClick,
  onActivateOverdrive,
  onStandUp,
  onSitAtDesk,
  onToggleDoor,
  onTalkNpc,
  onEnterCar,
  onExitCar,
  onHonkHorn,
  onToggleDance,
  onPayVenue,
  onGrabDrink,
  onSipDrink,
  onBuyOrEquipWeapon,
  onToggleBrawl,
  onSelectSkyTheme,
  onWarp,
  onSelectMusicStation,
  onToggleCarRadio,
  onBuyUpgrade,
  onUpdateAvatar,
  onUpdateName,
  onSelectCamera,
  onToggleBlinds,
  onToggleMusic,
  onResetSave,
}: BottomDockProps) {
  const [activeTab, setActiveTab] = useState<DockTab>('play');
  const [confirmReset, setConfirmReset] = useState(false);

  const isOverdrive = overdriveTimeLeft > 0;
  const overdriveReady = save.overdriveCharge >= 100 && !isOverdrive;
  const rankInfo = getRankForHuss(save.lifetimeHuss);
  const heldDrinkDef = DRINK_CATALOG.find((d) => d.id === save.heldDrink) ?? null;
  const activeStationDef =
    MUSIC_STATIONS.find((s) => s.id === save.carRadioStation) ?? MUSIC_STATIONS[0];

  const affordableCount = UPGRADE_CATALOG.filter((def) => {
    const lvl = save.upgrades[def.id] ?? 0;
    return lvl < def.maxLevel && save.huss >= getUpgradeCost(def, lvl);
  }).length;

  const quickDrink =
    world.zone === 'pregame'
      ? DRINK_CATALOG.find((d) => d.id === 'pregame_cup')!
      : world.zone === 'home'
        ? DRINK_CATALOG.find((d) => d.id === 'espresso_cup')!
        : DRINK_CATALOG.find((d) => d.id === 'swisha_punch')!;

  return (
    <div
      className="pointer-events-none fixed bottom-2 left-1/2 z-20 w-[min(960px,96vw)] transition-transform duration-300 ease-out safe-px"
      style={{
        transform: collapsed ? 'translate(-50%, calc(100% - 26px))' : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand Handle */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-1 text-xs font-medium text-slate-300 hover:text-white bg-[#0d121f]/95 border border-b-0 border-white/12 rounded-t-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Show Dock (H)
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Hide Dock (H)
            </>
          )}
        </button>
      </div>

      {/* Main Dock Panel */}
      <div className="pointer-events-auto rounded-xl bg-[#0d121f]/95 border border-white/12 shadow-2xl overflow-hidden">
        {/* Top Row: Segmented Tabs + Quick Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:py-2 border-b border-white/8">
          <div className="flex items-center gap-1 p-0.5 sm:p-1 bg-slate-900 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'play'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Play
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('combat')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'combat'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              Armory &amp; Sky
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('music')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'music'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Disc3 className="w-3.5 h-3.5" />
              Music
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('party')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'party'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wine className="w-3.5 h-3.5" />
              Clubs &amp; Drinks
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('upgrades')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'upgrades'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Upgrades{affordableCount > 0 ? ` (${affordableCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('avatar')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'avatar'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Avatar
            </button>
            <button
              type="button"
              onClick={onOpenPhone}
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:py-1.5 text-xs font-semibold rounded-md text-sky-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Phone{unreadTexts > 0 ? ` (${unreadTexts})` : ''}
            </button>
          </div>

          {world.mode === 'desk' ? (
            <div className="flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-slate-400 hidden sm:block mr-0.5" />
              {CAMERA_OPTIONS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCamera(cam.id)}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePreset === cam.id
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onToggleBlinds}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ml-1 ${
                  save.blindsClosed
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                }`}
              >
                {save.blindsClosed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{save.blindsClosed ? 'Blinds Shut' : 'Blinds'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onWarp('ama2kfest')}
                className="px-2.5 py-1 text-xs font-medium text-amber-300 bg-slate-800 hover:bg-slate-700 rounded-md whitespace-nowrap cursor-pointer"
              >
                {save.paidVenues.ama2kfest ? 'Ama2k Club' : `Ama2k (${VENUE_ENTRY_FEES.ama2kfest.cost}c)`}
              </button>
              <button
                type="button"
                onClick={() => onWarp('pregame')}
                className="px-2.5 py-1 text-xs font-medium text-rose-300 bg-slate-800 hover:bg-slate-700 rounded-md whitespace-nowrap cursor-pointer"
              >
                {save.paidVenues.pregame ? 'Pregame Club' : `Pregame (${VENUE_ENTRY_FEES.pregame.cost}c)`}
              </button>
              <button
                type="button"
                onClick={onSitAtDesk}
                className="px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md whitespace-nowrap cursor-pointer"
              >
                Home Desk
              </button>
            </div>
          )}
        </div>

        {/* City Roleplay Hub Quick-Launch Row + Live Survival Needs */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 border-b border-white/8 bg-slate-950/60">
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: 'map', label: 'Map', icon: Compass },
                { id: 'jobs', label: 'Jobs', icon: Briefcase },
                { id: 'vehicles', label: 'Vehicles', icon: Car },
                { id: 'homes', label: 'Homes', icon: Home },
                { id: 'bank', label: 'Bank', icon: Landmark },
                { id: 'inventory', label: 'Bag & Emotes', icon: Backpack },
                { id: 'awards', label: 'Awards', icon: Trophy },
              ] as const
            ).map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => onOpenHub(btn.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-200 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Icon className="w-3 h-3 text-amber-400" />
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2.5 text-[11px] font-mono-num text-slate-300 shrink-0">
            <span>
              Food <strong className="text-amber-400">{Math.round(save.hunger)}%</strong>
            </span>
            <span>
              Water <strong className="text-sky-400">{Math.round(save.thirst)}%</strong>
            </span>
            <span>
              Energy <strong className="text-emerald-400">{Math.round(save.energy)}%</strong>
            </span>
            <span>
              Bank <strong className="text-emerald-300">{formatHuss(save.bankBalance)}c</strong>
            </span>
          </div>
        </div>

        {/* Active Tab Body */}
        <div className="p-2.5 sm:p-3 landscape-dock-body">
          {/* === TAB 1: PLAY === */}
          {activeTab === 'play' && (
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2">
              {world.mode === 'desk' && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={onHussClick}
                      className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 active:scale-[0.97] text-slate-950 font-display font-extrabold text-sm sm:text-base tracking-tight transition-transform cursor-pointer whitespace-nowrap shrink-0 shadow-lg"
                    >
                      HUSS! +{formatHuss(clickGain)} Coins
                    </button>

                    <button
                      type="button"
                      onClick={onActivateOverdrive}
                      disabled={!overdriveReady}
                      className={`relative overflow-hidden px-3 py-2 sm:py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                        isOverdrive
                          ? 'bg-emerald-500 text-slate-950'
                          : overdriveReady
                            ? 'bg-slate-100 hover:bg-white text-slate-950 cursor-pointer'
                            : 'bg-slate-800/90 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" />
                        {isOverdrive
                          ? `5× OVERDRIVE (${overdriveTimeLeft.toFixed(1)}s)`
                          : overdriveReady
                            ? 'Overdrive [Q]'
                            : `Overdrive ${Math.floor(save.overdriveCharge)}%`}
                      </span>
                      {!isOverdrive && !overdriveReady && (
                        <span
                          className="absolute inset-y-0 left-0 bg-amber-500/20"
                          style={{ width: `${Math.min(100, save.overdriveCharge)}%` }}
                        />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onStandUp}
                      className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Footprints className="w-4 h-4 text-sky-400" />
                      Stand Up &amp; Walk
                    </button>

                    {world.nearbyDoor && (
                      <button
                        type="button"
                        onClick={onToggleDoor}
                        className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/35 text-amber-300 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {world.nearbyDoor.isOpen ? (
                          <DoorClosed className="w-4 h-4" />
                        ) : (
                          <DoorOpen className="w-4 h-4" />
                        )}
                        {world.nearbyDoor.isOpen ? 'Close' : 'Open'} Door [O]
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onEnterCar(0)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Car className="w-4 h-4 text-amber-400" />
                      Drive Swisha GT
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-300 shrink-0">
                    <div>
                      <div className="text-slate-400">Streak</div>
                      <div className="font-mono-num text-sm font-bold text-amber-400">
                        {streakMultiplier.toFixed(1)}× ({save.streak})
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400">Passive</div>
                      <div className="font-mono-num text-sm font-bold text-slate-100">
                        +{formatHuss(hussPerSec)}/s
                      </div>
                    </div>
                  </div>
                </>
              )}

              {world.mode === 'walk' && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => onEnterCar()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      <Car className="w-4 h-4" />
                      Drive Car [F]
                    </button>
                    {world.nearbyNpc && (
                      <button
                        type="button"
                        onClick={() => onTalkNpc(world.nearbyNpc!.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Talk to {world.nearbyNpc.name} [E]
                      </button>
                    )}
                    {world.nearbyDoor && (
                      <button
                        type="button"
                        onClick={onToggleDoor}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        {world.nearbyDoor.isOpen ? (
                          <DoorClosed className="w-4 h-4" />
                        ) : (
                          <DoorOpen className="w-4 h-4" />
                        )}
                        {world.nearbyDoor.isOpen ? 'Close' : 'Open'} {world.nearbyDoor.label} [O]
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onToggleDance}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <Music className="w-4 h-4" />
                      Dance [G]
                    </button>
                    {heldDrinkDef && save.drinkSipsLeft > 0 ? (
                      <button
                        type="button"
                        onClick={onSipDrink}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Wine className="w-4 h-4" />
                        Sip (+{heldDrinkDef.healHp} HP · {save.drinkSipsLeft}) [R]
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onGrabDrink(quickDrink.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Wine className="w-4 h-4 text-rose-400" />
                        Buy {quickDrink.name} ({quickDrink.cost}c)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onSitAtDesk}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <Monitor className="w-4 h-4 text-amber-400" />
                      Home Desk
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-400 shrink-0">
                    Drag screen to look 360° · J Shoot/Punch · T Swap Weapon
                  </div>
                </>
              )}

              {world.mode === 'drive' && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="px-3 py-1 rounded-xl bg-slate-900 border border-white/10">
                      <div className="text-[10px] text-slate-400">{world.currentCarName ?? 'Car'}</div>
                      <div className="font-mono-num text-base font-extrabold text-amber-400 leading-tight">
                        {world.speedMph} <span className="text-xs font-medium text-slate-400">MPH</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('music')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/35 text-amber-300 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <Disc3 className="w-4 h-4" />
                      {save.carRadioOn ? activeStationDef.genre : 'Radio Off'}
                    </button>
                    <button
                      type="button"
                      onClick={onHonkHorn}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-amber-400" />
                      Honk [B]
                    </button>
                    <button
                      type="button"
                      onClick={onExitCar}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      <Footprints className="w-4 h-4" />
                      Exit Car [F]
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-400 shrink-0">
                    Drag screen to look around · Park in West, East, or Plaza Lots
                  </div>
                </>
              )}
            </div>
          )}

          {/* === TAB 2: CLUB COMBAT ARMORY, SKY THEME & PARKING WARPS === */}
          {activeTab === 'combat' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/8 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-num text-emerald-400 font-bold">
                    HP {world.playerHp}/{world.maxHp}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num text-amber-400 font-bold">
                    Club KOs: {save.kosCount} (+35c bounty each)
                  </span>
                  <button
                    type="button"
                    onClick={onToggleBrawl}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      world.brawlActive
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-800 hover:bg-slate-700 text-rose-300 border border-rose-500/35'
                    }`}
                  >
                    {world.brawlActive ? 'Calm Club Brawl' : 'Trigger Club Brawl'}
                  </button>
                </div>

                {/* Sky Theme Selector */}
                <div className="flex items-center gap-1">
                  <span className="text-[11px] text-slate-400 mr-1">Sky:</span>
                  {(
                    [
                      { id: 'midnight', label: 'Night', icon: Moon },
                      { id: 'sunset', label: 'Sunset', icon: Sunset },
                      { id: 'day', label: 'Day', icon: Sun },
                    ] as const
                  ).map((sky) => {
                    const Icon = sky.icon;
                    const active = save.skyTheme === sky.id;
                    return (
                      <button
                        key={sky.id}
                        type="button"
                        onClick={() => onSelectSkyTheme(sky.id)}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        {sky.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weapon Armory */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {WEAPON_CATALOG.map((w) => {
                  const unlocked = save.unlockedWeapons.includes(w.id);
                  const equipped = save.equippedWeapon === w.id;
                  const canAfford = save.huss >= w.cost;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onBuyOrEquipWeapon(w.id)}
                      className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                        equipped
                          ? 'bg-amber-400/18 border-amber-400 text-white'
                          : unlocked
                            ? 'bg-slate-900 hover:bg-slate-800 border-white/12 text-slate-100'
                            : canAfford
                              ? 'bg-slate-900 hover:bg-slate-800 border-sky-400/50 text-slate-100'
                              : 'bg-slate-900/55 border-white/8 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold truncate">{w.name}</span>
                        {equipped && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{w.summary}</div>
                      <div
                        className={`mt-1 font-mono-num text-[11px] font-bold ${
                          equipped
                            ? 'text-amber-400'
                            : unlocked
                              ? 'text-emerald-400'
                              : canAfford
                                ? 'text-sky-300'
                                : 'text-rose-400'
                        }`}
                      >
                        {equipped ? 'Equipped' : unlocked ? 'Tap to Equip' : `Unlock · ${w.cost} Coins`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Parking Lot Quick Travel */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
                <span className="inline-flex items-center gap-1 text-sky-300 font-semibold mr-1">
                  <ParkingCircle className="w-3.5 h-3.5" />
                  Parking Lots:
                </span>
                <button
                  type="button"
                  onClick={() => onWarp('parking_west')}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer"
                >
                  West Lot (Pregame)
                </button>
                <button
                  type="button"
                  onClick={() => onWarp('parking_east')}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer"
                >
                  East Lot (Ama2k)
                </button>
                <button
                  type="button"
                  onClick={() => onWarp('parking_plaza')}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer"
                >
                  Downtown Plaza Lot
                </button>
              </div>
            </div>
          )}

          {/* === TAB 3: CAR STEREO & CLUB MUSIC === */}
          {activeTab === 'music' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/8 text-xs">
                <div className="flex items-center gap-2">
                  <Disc3
                    className="w-4 h-4 shrink-0"
                    style={{ color: save.carRadioOn ? activeStationDef.accentHex : '#64748b' }}
                  />
                  <span className="text-slate-200 font-semibold">
                    Now Tuned:{' '}
                    <strong className="text-amber-400">
                      {activeStationDef.genre} — {activeStationDef.stationName}
                    </strong>{' '}
                    ({activeStationDef.bpm} BPM)
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleCarRadio}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      save.carRadioOn
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    Car Stereo: {save.carRadioOn ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMusic}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      save.musicEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    {save.musicEnabled ? 'Audio On' : 'Muted'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-5 gap-1.5 sm:gap-2">
                {MUSIC_STATIONS.map((st) => {
                  const selected = save.carRadioStation === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectMusicStation(st.id)}
                      className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold leading-tight truncate">
                          {st.genre}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: selected ? '#0f172a' : st.accentHex,
                          }}
                        />
                      </div>
                      <div
                        className={`text-[10px] truncate mt-0.5 ${
                          selected ? 'text-slate-900/85 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {st.stationName} · {st.bpm} BPM
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 4: NIGHTCLUB PASSES & HEALING DRINKS === */}
          {activeTab === 'party' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/8 text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-num text-slate-200">
                    Vibe: <strong className="text-emerald-400">{Math.round(save.vibeMeter)}%</strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono-num text-amber-400 font-bold">
                    {formatHuss(save.huss)} Coins
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onWarp('plaza')}
                    className="px-2.5 py-1 text-xs font-semibold text-slate-100 bg-slate-700 hover:bg-slate-600 rounded-md cursor-pointer"
                  >
                    Huss Plaza (Free)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(['pregame', 'ama2kfest'] as PaidVenueId[]).map((venueId) => {
                  const fee = VENUE_ENTRY_FEES[venueId];
                  const isPaid = save.paidVenues[venueId];
                  const canAfford = save.huss >= fee.cost;
                  return (
                    <button
                      key={venueId}
                      type="button"
                      onClick={() => (isPaid ? onWarp(venueId) : onPayVenue(venueId))}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        isPaid
                          ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/20'
                          : canAfford
                            ? 'bg-slate-900 border-amber-400/55 text-white hover:bg-slate-800'
                            : 'bg-slate-900/60 border-white/10 text-slate-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          {isPaid ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Ticket className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className="truncate">{fee.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">{fee.subtitle}</div>
                      </div>
                      <span
                        className={`font-mono-num text-xs font-extrabold whitespace-nowrap shrink-0 ${
                          isPaid
                            ? 'text-emerald-400'
                            : canAfford
                              ? 'text-amber-400'
                              : 'text-rose-400'
                        }`}
                      >
                        {isPaid ? 'Paid · Enter' : `Pay ${fee.cost} Coins`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DRINK_CATALOG.map((drink) => {
                  const isHolding = save.heldDrink === drink.id && save.drinkSipsLeft > 0;
                  const canAfford = save.huss >= drink.cost;
                  return (
                    <button
                      key={drink.id}
                      type="button"
                      onClick={() => (isHolding ? onSipDrink() : onGrabDrink(drink.id))}
                      className={`text-left p-2 rounded-lg border transition-colors cursor-pointer ${
                        isHolding
                          ? 'bg-slate-800 border-emerald-400 text-white'
                          : canAfford
                            ? 'bg-slate-900 hover:bg-slate-800 border-white/12 text-slate-100'
                            : 'bg-slate-900/55 border-white/8 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold leading-tight">{drink.name}</span>
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-white/25"
                          style={{ backgroundColor: drink.colorHex }}
                        />
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        +{drink.healHp} HP · +{drink.vibeBoost}% Vibe
                      </div>
                      <div
                        className={`mt-1 font-mono-num text-[11px] font-bold ${
                          isHolding
                            ? 'text-emerald-400'
                            : canAfford
                              ? 'text-amber-400'
                              : 'text-rose-400'
                        }`}
                      >
                        {isHolding
                          ? `Sip (${save.drinkSipsLeft} left) [R]`
                          : `Buy · ${drink.cost} Coins`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 5: STUDIO UPGRADES === */}
          {activeTab === 'upgrades' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[175px] overflow-y-auto pr-1">
              {UPGRADE_CATALOG.map((def) => {
                const lvl = save.upgrades[def.id] ?? 0;
                const maxed = lvl >= def.maxLevel;
                const cost = getUpgradeCost(def, lvl);
                const canAfford = !maxed && save.huss >= cost;

                return (
                  <button
                    key={def.id}
                    type="button"
                    onClick={() => onBuyUpgrade(def.id)}
                    disabled={!canAfford}
                    className={`text-left p-2.5 rounded-lg border transition-colors flex flex-col justify-between gap-1 ${
                      maxed
                        ? 'bg-slate-900/70 border-emerald-500/30 text-slate-400 cursor-default'
                        : canAfford
                          ? 'bg-slate-900 hover:bg-slate-800 border-amber-500/50 text-slate-100 cursor-pointer'
                          : 'bg-slate-900/50 border-white/8 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100 leading-tight">
                        {def.name}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                        Lv {lvl}/{def.maxLevel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 leading-snug">{def.summary}</div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/6">
                      <span className="text-[11px] text-slate-500 truncate">
                        {def.unlocks3DLabel}
                      </span>
                      <span
                        className={`font-mono-num text-xs font-bold shrink-0 ${
                          maxed ? 'text-emerald-400' : canAfford ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      >
                        {maxed ? 'Maxed' : `${formatHuss(cost)} Coins`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* === TAB 6: AVATAR CUSTOMIZER, NAME & STATS === */}
          {activeTab === 'avatar' && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                <div>
                  <label
                    htmlFor="dock-name-input"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Character Name
                  </label>
                  <input
                    id="dock-name-input"
                    type="text"
                    value={save.playerName}
                    onChange={(e) => onUpdateName(e.target.value.slice(0, 18))}
                    placeholder="SwishaPlayer"
                    maxLength={18}
                    className="w-full px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 border border-white/15 rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-1">Hoodie Fit</div>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_HOODIE_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        onClick={() => onUpdateAvatar({ hoodieColor: s.hex })}
                        aria-label={s.name}
                        title={s.name}
                        className={`w-7 h-7 rounded-md border-2 transition-transform cursor-pointer ${
                          save.avatar.hoodieColor === s.hex
                            ? 'border-amber-400 scale-110'
                            : 'border-white/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-1">Roblox Skin Tone</div>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_SKIN_SWATCHES.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        onClick={() => onUpdateAvatar({ skinTone: s.hex })}
                        aria-label={s.name}
                        title={s.name}
                        className={`w-7 h-7 rounded-md border-2 transition-transform cursor-pointer ${
                          save.avatar.skinTone === s.hex
                            ? 'border-amber-400 scale-110'
                            : 'border-white/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-1">Headgear &amp; Shades</div>
                  <div className="flex flex-wrap gap-1.5">
                    {HEADGEAR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateAvatar({ headgear: opt.id })}
                        className={`px-2 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                          save.avatar.headgear === opt.id
                            ? 'bg-amber-400 text-slate-950 font-semibold'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => onUpdateAvatar({ shades: !save.avatar.shades })}
                      className={`px-2 py-1 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                        save.avatar.shades
                          ? 'bg-slate-100 text-slate-950 font-semibold'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {save.avatar.shades ? 'Shades: On' : 'Shades: Off'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/8 text-xs text-slate-400">
                <div className="font-mono-num">
                  Rank: <span className="text-slate-100 font-semibold">{rankInfo.current.title}</span> ·
                  KOs: {save.kosCount} · Drinks: {save.drinksHad} · Best Streak: {save.bestStreak}
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-md cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Save
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onResetSave();
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-md cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1 text-xs text-slate-300 bg-slate-800 rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
