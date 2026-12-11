import { useMemo, useState } from 'react';
import {
  Award,
  Backpack,
  Briefcase,
  Car,
  Check,
  CloudFog,
  CloudRain,
  Compass,
  Crown,
  Flame,
  Fuel,
  Gift,
  Home,
  Landmark,
  MapPin,
  Navigation,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import {
  ACHIEVEMENT_CATALOG,
  CITY_CREW_RECIPIENTS,
  CITY_POIS,
  CityPoi,
  DECOR_THEMES,
  DecorThemeId,
  EMOTE_LIST,
  EmoteId,
  INVENTORY_CATALOG,
  InventoryItemId,
  JOB_CATALOG,
  JobId,
  PROPERTY_CATALOG,
  PropertyId,
  VEHICLE_CATALOG,
  VEHICLE_GLOW_SWATCHES,
  VEHICLE_PAINT_SWATCHES,
  VehicleId,
  WeatherMode,
} from '../game/citySystems';
import { formatHuss, GameSaveState, WorldHudSnapshot } from '../game/types';

export type HubTab = 'map' | 'jobs' | 'vehicles' | 'homes' | 'bank' | 'inventory' | 'awards';

interface CityHubModalProps {
  initialTab: HubTab;
  save: GameSaveState;
  world: WorldHudSnapshot;
  onClose: () => void;
  onFastTravelPoi: (poi: CityPoi) => void;
  onSetGpsPoi: (poi: CityPoi) => void;
  onSelectJob: (jobId: JobId) => void;
  onCompleteActiveMission: () => void;
  onBuyOrDriveVehicle: (vehicleId: VehicleId) => void;
  onCustomizeVehicle: (vehicleId: VehicleId, paintHex: string, glowHex: string) => void;
  onRefuelVehicle: () => void;
  onBuyOrSelectProperty: (propertyId: PropertyId) => void;
  onApplyDecor: (decorId: DecorThemeId) => void;
  onRestAtHome: () => void;
  onHostHouseParty: (propertyId: PropertyId) => void;
  onBankDeposit: (amount: number) => void;
  onBankWithdraw: (amount: number) => void;
  onSecureTransfer: (recipientName: string, amount: number) => void;
  onBuyInventoryItem: (itemId: InventoryItemId) => void;
  onUseInventoryItem: (itemId: InventoryItemId) => void;
  onTriggerEmote: (emote: EmoteId) => void;
  onClaimDailyReward: () => void;
  onSetWeather: (mode: WeatherMode) => void;
  onToggleAutoDayNight: () => void;
}

const TABS: Array<{ id: HubTab; label: string; icon: typeof Compass }> = [
  { id: 'map', label: 'City Map', icon: Compass },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'homes', label: 'Homes', icon: Home },
  { id: 'bank', label: 'Bank', icon: Landmark },
  { id: 'inventory', label: 'Bag & Emotes', icon: Backpack },
  { id: 'awards', label: 'Awards & World', icon: Trophy },
];

function mapSvgX(worldX: number): number {
  return ((worldX + 108) / 216) * 440;
}

function mapSvgY(worldZ: number): number {
  return ((worldZ + 120) / 168) * 300;
}

export function CityHubModal({
  initialTab,
  save,
  world,
  onClose,
  onFastTravelPoi,
  onSetGpsPoi,
  onSelectJob,
  onCompleteActiveMission,
  onBuyOrDriveVehicle,
  onCustomizeVehicle,
  onRefuelVehicle,
  onBuyOrSelectProperty,
  onApplyDecor,
  onRestAtHome,
  onHostHouseParty,
  onBankDeposit,
  onBankWithdraw,
  onSecureTransfer,
  onBuyInventoryItem,
  onUseInventoryItem,
  onTriggerEmote,
  onClaimDailyReward,
  onSetWeather,
  onToggleAutoDayNight,
}: CityHubModalProps) {
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [selectedPoiId, setSelectedPoiId] = useState<string>('mall_bistro');
  const [customVehicleId, setCustomVehicleId] = useState<VehicleId>(save.activeVehicleId);
  const [transferRecipient, setTransferRecipient] = useState<string>(CITY_CREW_RECIPIENTS[0].name);
  const [transferAmount, setTransferAmount] = useState<number>(50);
  const [transferSecurityArmed, setTransferSecurityArmed] = useState(false);

  const selectedPoi = useMemo(
    () => CITY_POIS.find((p) => p.id === selectedPoiId) ?? CITY_POIS[0],
    [selectedPoiId]
  );

  const activeJobDef = useMemo(
    () => JOB_CATALOG.find((j) => j.id === save.activeJob) ?? null,
    [save.activeJob]
  );

  const activeMission = useMemo(() => {
    if (!activeJobDef) return null;
    return activeJobDef.missions[save.activeMissionIdx % activeJobDef.missions.length];
  }, [activeJobDef, save.activeMissionIdx]);

  const activeMissionPoi = useMemo(() => {
    if (!activeMission) return null;
    return CITY_POIS.find((p) => p.id === activeMission.targetPoiId) ?? null;
  }, [activeMission]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const canClaimDaily = save.lastDailyClaimDay !== todayKey;

  const netWorth = Math.floor(save.huss + save.bankBalance);
  const leaderboard = useMemo(() => {
    const entries = [
      { name: 'SWISHA_Boss', worth: 28500, role: 'City Founder', isPlayer: false },
      { name: 'DJ_NoSleep', worth: 14200, role: 'Ama2k Headliner', isPlayer: false },
      { name: 'JayBlox99', worth: 6800, role: 'Pregame Host', isPlayer: false },
      { name: 'Tumi_2K', worth: 3100, role: 'Club Legend', isPlayer: false },
      { name: 'MiaStuds', worth: 1450, role: 'Downtown DJ', isPlayer: false },
      {
        name: save.playerName || 'SwishaPlayer',
        worth: netWorth,
        role: activeJobDef ? activeJobDef.title : 'Huss Town Citizen',
        isPlayer: true,
      },
    ];
    return entries.sort((a, b) => b.worth - a.worth);
  }, [save.playerName, netWorth, activeJobDef]);

  const activeCustom = save.vehicleCustom[customVehicleId] ?? {
    paintHex:
      VEHICLE_CATALOG.find((v) => v.id === customVehicleId)?.defaultColor ?? '#d97706',
    glowHex:
      VEHICLE_CATALOG.find((v) => v.id === customVehicleId)?.defaultGlow ?? '#38bdf8',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-2 sm:p-4 safe-px">
      <div className="w-full max-w-4xl max-h-[90dvh] rounded-2xl bg-[#0c1220] border border-white/15 shadow-2xl flex flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#090e1a]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="HUSS TOWN Icon"
              className="w-8 h-8 rounded-lg border border-amber-400/40 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-extrabold text-white tracking-tight truncate">
                HUSS TOWN · City Roleplay Hub
              </h2>
              <p className="text-[11px] text-slate-400 font-mono-num truncate">
                Wallet {formatHuss(save.huss)}c · Bank {formatHuss(save.bankBalance)}c · Fuel{' '}
                {world.fuelPercent}%
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close City Hub"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-3 py-2 border-b border-white/10 bg-[#0e1526] overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
          {/* === TAB 1: INTERACTIVE OPEN-WORLD CITY MAP === */}
          {tab === 'map' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-2 rounded-xl bg-[#090f1d] border border-white/10 p-2 overflow-hidden">
                <svg viewBox="0 0 440 300" className="w-full h-auto rounded-lg bg-[#0d1628]">
                  {/* Ocean & Golden Beach south coast */}
                  <rect x="0" y={mapSvgY(26)} width="440" height="65" fill="#0369a1" fillOpacity="0.55" />
                  <rect x="0" y={mapSvgY(15)} width="440" height={mapSvgY(28) - mapSvgY(15)} fill="#d4b374" fillOpacity="0.32" />

                  {/* Road Grid */}
                  <rect x="0" y={mapSvgY(-12)} width="440" height="8" fill="#1e293b" />
                  <rect x="0" y={mapSvgY(-58)} width="440" height="8" fill="#1e293b" />
                  <rect x="0" y={mapSvgY(-92)} width="440" height="8" fill="#1e293b" />
                  <rect x="0" y={mapSvgY(9)} width="440" height="7" fill="#1e293b" />

                  <rect x={mapSvgX(-84)} y="0" width="8" height="250" fill="#1e293b" />
                  <rect x={mapSvgX(-48)} y="0" width="8" height="250" fill="#1e293b" />
                  <rect x={mapSvgX(44)} y="0" width="8" height="250" fill="#1e293b" />
                  <rect x={mapSvgX(80)} y="0" width="8" height="250" fill="#1e293b" />

                  {/* Clickable POIs */}
                  {CITY_POIS.map((poi) => {
                    const cx = mapSvgX(poi.x);
                    const cy = mapSvgY(poi.z);
                    const isSelected = poi.id === selectedPoi.id;
                    return (
                      <g
                        key={poi.id}
                        onClick={() => setSelectedPoiId(poi.id)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 12 : 9}
                          fill={poi.color}
                          fillOpacity={isSelected ? 0.95 : 0.72}
                          stroke={isSelected ? '#ffffff' : '#0f172a'}
                          strokeWidth={isSelected ? 2.2 : 1.2}
                        />
                        <text
                          x={cx}
                          y={cy + 3}
                          textAnchor="middle"
                          fill="#090d16"
                          fontSize="6.5"
                          fontWeight="900"
                        >
                          {poi.shortTag}
                        </text>
                      </g>
                    );
                  })}

                  {/* Active GPS Mission Beacon */}
                  {world.minimap.missionX !== null && world.minimap.missionZ !== null && (
                    <g>
                      <circle
                        cx={mapSvgX(world.minimap.missionX)}
                        cy={mapSvgY(world.minimap.missionZ)}
                        r="15"
                        fill="none"
                        stroke="#fbbf24"
                        strokeWidth="2.2"
                        strokeDasharray="4 3"
                      />
                    </g>
                  )}

                  {/* Player Position */}
                  <circle
                    cx={mapSvgX(world.minimap.playerX)}
                    cy={mapSvgY(world.minimap.playerZ)}
                    r="5.5"
                    fill="#ffffff"
                    stroke="#0284c7"
                    strokeWidth="2"
                  />
                </svg>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
                  <span>Tap any landmark to inspect, set 3D GPS beacon, or fast travel</span>
                  <span className="font-mono-num text-sky-300">14 Districts</span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-900/90 border border-white/10 p-3.5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: selectedPoi.color }}
                    />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {selectedPoi.district}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-extrabold text-white">
                    {selectedPoi.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                    {selectedPoi.description}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSetGpsPoi(selectedPoi);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-400/40 text-xs font-bold text-amber-300 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Set GPS
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onFastTravelPoi(selectedPoi);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Fast Travel
                    </button>
                  </div>
                </div>

                {/* Quick Landmark List */}
                <div className="border-t border-white/10 pt-2.5 max-h-[160px] overflow-y-auto space-y-1">
                  {CITY_POIS.map((poi) => (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() => setSelectedPoiId(poi.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs cursor-pointer ${
                        poi.id === selectedPoi.id
                          ? 'bg-amber-400/15 text-amber-300 font-bold'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{poi.name}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">{poi.district}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: 8 CAREERS, MISSIONS & SALARIES === */}
          {tab === 'jobs' && (
            <div className="space-y-3">
              {activeJobDef && activeMission && activeMissionPoi ? (
                <div className="rounded-xl bg-amber-500/10 border border-amber-400/45 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                      <Briefcase className="w-3.5 h-3.5" />
                      Active Career: {activeJobDef.title} · Level{' '}
                      {1 + Math.floor((save.jobXp[activeJobDef.id] ?? 0) / 100)}
                    </div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      Mission: {activeMission.title}
                    </h3>
                    <p className="text-xs text-slate-300">{activeMission.summary}</p>
                    <p className="text-xs font-mono-num text-emerald-400 font-bold">
                      Destination: {activeMissionPoi.name} · Reward +{activeMission.rewardCoins}{' '}
                      Coins &amp; +{activeMission.xpGain} XP
                    </p>
                  </div>

                  <div className="flex flex-wrap sm:flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onFastTravelPoi(activeMissionPoi);
                        onClose();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/15 text-xs font-bold text-sky-300 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Warp to Mission
                    </button>
                    <button
                      type="button"
                      onClick={onCompleteActiveMission}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Complete Shift (+{activeMission.rewardCoins}c)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3 text-xs text-slate-300">
                  Pick any of the 8 HUSS TOWN careers below to launch live 3D GPS missions and earn
                  salaries directly to your wallet!
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {JOB_CATALOG.map((job) => {
                  const xp = save.jobXp[job.id] ?? 0;
                  const level = 1 + Math.floor(xp / 100);
                  const isActive = save.activeJob === job.id;
                  return (
                    <div
                      key={job.id}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                        isActive
                          ? 'bg-amber-400/12 border-amber-400 text-white'
                          : 'bg-slate-900/90 border-white/10 text-slate-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display text-sm font-extrabold">{job.title}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: job.badgeColor }}
                          />
                        </div>
                        <div className="text-[11px] text-slate-400">{job.department}</div>
                        <p className="mt-1.5 text-[11px] text-slate-300 leading-snug">
                          {job.description}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-white/8">
                        <div className="flex items-center justify-between text-[11px] font-mono-num">
                          <span className="text-amber-400 font-bold">
                            +{job.baseSalary}c / shift
                          </span>
                          <span className="text-slate-400">
                            Lv {level} ({xp % 100}/100 XP)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectJob(job.id)}
                          className={`w-full py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            isActive
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-white'
                          }`}
                        >
                          {isActive ? 'On Duty (Active)' : 'Start Career'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 3: SWISHA MOTORS DEALERSHIP, GARAGE, FUEL & CUSTOMIZER === */}
          {tab === 'vehicles' && (
            <div className="space-y-4">
              {/* Live Fuel & Customizer Bar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white">
                      <Fuel className="w-4 h-4 text-amber-400" />
                      Vehicle Fuel Tank
                    </span>
                    <span
                      className={`font-mono-num text-sm font-extrabold ${
                        world.fuelPercent <= 20 ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {world.fuelPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        world.fuelPercent <= 20 ? 'bg-rose-500' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.max(2, world.fuelPercent)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400">
                      Fuel burns while cruising &amp; boosting
                    </span>
                    <button
                      type="button"
                      onClick={onRefuelVehicle}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      Refuel 100% (20c)
                    </button>
                  </div>
                </div>

                {/* Live 3D Paint & Neon Underglow Customizer */}
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">
                      Paint &amp; Neon Underglow
                    </span>
                    <select
                      value={customVehicleId}
                      onChange={(e) => setCustomVehicleId(e.target.value as VehicleId)}
                      className="px-2 py-1 rounded-md bg-slate-800 border border-white/15 text-[11px] font-bold text-amber-300"
                    >
                      {VEHICLE_CATALOG.filter((v) => save.ownedVehicles.includes(v.id)).map(
                        (v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 w-10">Paint:</span>
                    {VEHICLE_PAINT_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() =>
                          onCustomizeVehicle(customVehicleId, sw.hex, activeCustom.glowHex)
                        }
                        className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                          activeCustom.paintHex === sw.hex
                            ? 'border-white scale-110'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 w-10">Neon:</span>
                    {VEHICLE_GLOW_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() =>
                          onCustomizeVehicle(customVehicleId, activeCustom.paintHex, sw.hex)
                        }
                        className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                          activeCustom.glowHex === sw.hex
                            ? 'border-white scale-110'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Dealership & Garage Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {VEHICLE_CATALOG.map((v) => {
                  const owned = save.ownedVehicles.includes(v.id);
                  const canAfford = save.huss >= v.price;
                  const isActive = save.activeVehicleId === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`rounded-xl border p-3 flex flex-col justify-between gap-2 ${
                        isActive
                          ? 'bg-amber-400/12 border-amber-400'
                          : owned
                            ? 'bg-slate-900 border-emerald-500/35'
                            : 'bg-slate-900/80 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase text-sky-300">
                            {v.category}
                          </span>
                          <span className="font-mono-num text-[11px] font-bold text-slate-400">
                            {v.topSpeedMph} MPH
                          </span>
                        </div>
                        <h4 className="mt-0.5 font-display text-sm font-extrabold text-white">
                          {v.name}
                        </h4>
                        <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                          {v.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onBuyOrDriveVehicle(v.id);
                          if (owned) onClose();
                        }}
                        className={`w-full py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                          owned
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {owned ? 'Spawn & Drive' : `Buy · ${formatHuss(v.price)} Coins`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 4: HOUSES, VILLAS, POOLS, DECOR & HOUSE PARTIES === */}
          {tab === 'homes' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROPERTY_CATALOG.map((prop) => {
                  const owned = save.ownedProperties.includes(prop.id);
                  const isActive = save.activePropertyId === prop.id;
                  const canAfford = save.huss >= prop.price;
                  const isPartyHere = save.activePartyProperty === prop.id;
                  const poi = CITY_POIS.find((p) => p.id === prop.poiId);
                  return (
                    <div
                      key={prop.id}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                        isActive
                          ? 'bg-amber-400/12 border-amber-400'
                          : owned
                            ? 'bg-slate-900 border-emerald-500/35'
                            : 'bg-slate-900/80 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-sky-300 uppercase">
                            {prop.district}
                          </span>
                          <span className="font-mono-num text-[11px] font-bold text-emerald-400">
                            {prop.passiveRent > 0 ? `+${prop.passiveRent}c/sec Rent` : 'Starter Home'}
                          </span>
                        </div>
                        <h4 className="mt-0.5 font-display text-base font-extrabold text-white">
                          {prop.name}
                        </h4>
                        <p className="mt-1 text-xs text-slate-300">{prop.description}</p>
                        <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 font-semibold">
                          <span>{prop.hasGarage ? 'Private Garage' : 'Street Parking'}</span>
                          <span>·</span>
                          <span className={prop.hasPool ? 'text-cyan-300' : ''}>
                            {prop.hasPool ? 'Swimming Pool Included' : 'City View'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onBuyOrSelectProperty(prop.id)}
                          className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold cursor-pointer ${
                            owned
                              ? isActive
                                ? 'bg-slate-800 text-amber-300 border border-amber-400/40'
                                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                              : canAfford
                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {owned
                            ? isActive
                              ? 'Primary Residence'
                              : 'Set Active Home'
                            : `Buy · ${formatHuss(prop.price)} Coins`}
                        </button>

                        {owned && (
                          <>
                            <button
                              type="button"
                              onClick={() => onHostHouseParty(prop.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                                isPartyHere
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-slate-800 hover:bg-slate-700 text-rose-300'
                              }`}
                            >
                              <PartyPopper className="w-3.5 h-3.5" />
                              {isPartyHere ? 'Party Live!' : 'Invite Friends'}
                            </button>
                            {poi && (
                              <button
                                type="button"
                                onClick={() => {
                                  onFastTravelPoi(poi);
                                  onClose();
                                }}
                                className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300 cursor-pointer"
                              >
                                Visit
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Home Decor Customizer & Rest Action */}
              <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-sm font-extrabold text-white">
                      Home Interior Decor &amp; Recovery
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Rest at your property to restore 100% Energy &amp; HP, or customize your decor
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onRestAtHome}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Rest (100% Energy &amp; HP)
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DECOR_THEMES.map((d) => {
                    const unlocked = save.unlockedDecor.includes(d.id);
                    const equipped = save.homeDecor === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onApplyDecor(d.id)}
                        className={`text-left p-2.5 rounded-lg border cursor-pointer ${
                          equipped
                            ? 'bg-amber-400/15 border-amber-400 text-white'
                            : 'bg-slate-950/70 hover:bg-slate-800 border-white/10 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">{d.name}</span>
                          <span
                            className="w-2.5 h-2.5 rounded-sm"
                            style={{ backgroundColor: d.accentHex }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{d.summary}</div>
                        <div className="mt-1 font-mono-num text-[11px] font-bold text-amber-400">
                          {equipped ? 'Equipped' : unlocked ? 'Apply' : `Unlock · ${d.cost}c`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 5: SWISHA NATIONAL BANK, ATMs & SECURE TRANSFERS === */}
          {tab === 'bank' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-400">Cash Wallet</div>
                    <div className="mt-1 font-mono-num text-xl font-extrabold text-amber-400">
                      {formatHuss(save.huss)} <span className="text-xs text-slate-400">Coins</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-900 border border-emerald-500/35 p-3.5">
                    <div className="text-[11px] font-semibold text-slate-400">
                      Huss Bank Account
                    </div>
                    <div className="mt-1 font-mono-num text-xl font-extrabold text-emerald-400">
                      {formatHuss(save.bankBalance)}{' '}
                      <span className="text-xs text-slate-400">Coins</span>
                    </div>
                  </div>
                </div>

                {/* Deposit & Withdraw ATM Controls */}
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-3">
                  <div className="text-xs font-extrabold text-white">ATM Deposit &amp; Withdraw</div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onBankDeposit(50)}
                      className="py-2 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Deposit 50
                    </button>
                    <button
                      type="button"
                      onClick={() => onBankDeposit(250)}
                      className="py-2 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Deposit 250
                    </button>
                    <button
                      type="button"
                      onClick={() => onBankDeposit(Math.floor(save.huss))}
                      className="py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Deposit All
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onBankWithdraw(50)}
                      className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
                    >
                      Withdraw 50
                    </button>
                    <button
                      type="button"
                      onClick={() => onBankWithdraw(250)}
                      className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold cursor-pointer"
                    >
                      Withdraw 250
                    </button>
                    <button
                      type="button"
                      onClick={() => onBankWithdraw(Math.floor(save.bankBalance))}
                      className="py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Withdraw All
                    </button>
                  </div>
                </div>

                {/* Secure Player-to-Player Transfer with Verification Step */}
                <div className="rounded-xl bg-slate-900 border border-sky-400/35 p-3.5 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-300">
                    <ShieldCheck className="w-4 h-4" />
                    Secure Crew Money Transfer
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Recipient
                      </label>
                      <select
                        value={transferRecipient}
                        onChange={(e) => {
                          setTransferRecipient(e.target.value);
                          setTransferSecurityArmed(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-white/15 text-xs font-bold text-white"
                      >
                        {CITY_CREW_RECIPIENTS.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.name} ({r.role})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1">
                        Amount (Coins)
                      </label>
                      <input
                        type="number"
                        min={10}
                        max={5000}
                        step={10}
                        value={transferAmount}
                        onChange={(e) => {
                          setTransferAmount(Math.max(10, Number(e.target.value) || 10));
                          setTransferSecurityArmed(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-white/15 text-xs font-mono-num font-bold text-white"
                      />
                    </div>
                  </div>

                  {!transferSecurityArmed ? (
                    <button
                      type="button"
                      onClick={() => setTransferSecurityArmed(true)}
                      className="w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                    >
                      Verify Transfer ({transferAmount}c to {transferRecipient})
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSecureTransfer(transferRecipient, transferAmount);
                          setTransferSecurityArmed(false);
                        }}
                        className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        Confirm &amp; Send {transferAmount}c
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransferSecurityArmed(false)}
                        className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Bank Ledger */}
              <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 flex flex-col">
                <div className="text-xs font-extrabold text-white mb-2">
                  Recent Bank Activity
                </div>
                <div className="space-y-1.5 overflow-y-auto max-h-[290px]">
                  {save.bankHistory.length === 0 ? (
                    <p className="text-xs text-slate-400">No bank activity recorded yet.</p>
                  ) : (
                    save.bankHistory.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-950/70 border border-white/5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-200 truncate">{tx.label}</div>
                          <div className="text-[10px] text-slate-500 uppercase">{tx.type}</div>
                        </div>
                        <span
                          className={`font-mono-num font-bold shrink-0 ${
                            tx.type === 'withdraw' || tx.type === 'transfer'
                              ? 'text-rose-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {tx.type === 'withdraw' || tx.type === 'transfer' ? '-' : '+'}
                          {formatHuss(tx.amount)}c
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === TAB 6: SURVIVAL NEEDS, INVENTORY & 3D EMOTES === */}
          {tab === 'inventory' && (
            <div className="space-y-4">
              {/* Survival Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { label: 'Hunger', val: Math.round(save.hunger), color: 'bg-amber-400', icon: Utensils },
                  { label: 'Thirst', val: Math.round(save.thirst), color: 'bg-sky-400', icon: Sparkles },
                  { label: 'Energy', val: Math.round(save.energy), color: 'bg-emerald-400', icon: Zap },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl bg-slate-900 border border-white/10 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-amber-300" />
                          {stat.label}
                        </span>
                        <span className="font-mono-num">{stat.val}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full ${stat.color}`}
                          style={{ width: `${Math.max(4, stat.val)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 3D Emotes & Gestures */}
              <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-white">
                    Avatar Emotes &amp; Gestures
                  </span>
                  {world.activeEmote !== 'none' && (
                    <button
                      type="button"
                      onClick={() => onTriggerEmote('none')}
                      className="text-[11px] font-bold text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      Stop Emote
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {EMOTE_LIST.map((em) => {
                    const active = world.activeEmote === em.id;
                    return (
                      <button
                        key={em.id}
                        type="button"
                        onClick={() => {
                          onTriggerEmote(active ? 'none' : em.id);
                          onClose();
                        }}
                        className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                        }`}
                      >
                        {em.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bistro & Gear Inventory */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {INVENTORY_CATALOG.map((item) => {
                  const qty = save.inventory[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl bg-slate-900 border border-white/10 p-3 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-white">{item.name}</span>
                          <span className="font-mono-num text-xs font-bold text-amber-400">
                            ×{qty}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{item.summary}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUseInventoryItem(item.id)}
                          disabled={qty <= 0}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold ${
                            qty > 0
                              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          Use
                        </button>
                        <button
                          type="button"
                          onClick={() => onBuyInventoryItem(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-amber-300 text-xs font-bold cursor-pointer"
                        >
                          Buy ({item.cost}c)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === TAB 7: DAILY REWARDS, ACHIEVEMENTS, LEADERBOARD, WEATHER & SECRET MISSION === */}
          {tab === 'awards' && (
            <div className="space-y-4">
              {/* Top Row: Daily Reward + Weather & Day/Night */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-amber-500/10 border border-amber-400/45 p-3.5 flex flex-col justify-between gap-2.5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                      <Gift className="w-4 h-4" />
                      Daily Hustler Reward · Streak {save.dailyStreak} Days
                    </div>
                    <p className="mt-1 text-xs text-slate-300">
                      Claim daily Huss Coins + bonus streak coins every day you log into HUSS TOWN.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClaimDailyReward}
                    disabled={!canClaimDaily}
                    className={`w-full py-2 rounded-lg text-xs font-extrabold ${
                      canClaimDaily
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-emerald-400 cursor-default'
                    }`}
                  >
                    {canClaimDaily
                      ? `Claim Daily Chest (+${150 + save.dailyStreak * 25} Coins)`
                      : 'Today’s Reward Claimed! Come Back Tomorrow'}
                  </button>
                </div>

                {/* Weather & Dynamic Day/Night Controls */}
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2.5">
                  <div className="text-xs font-extrabold text-white">
                    Dynamic Weather &amp; Day/Night Cycle
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'clear', label: 'Clear', icon: Sun },
                        { id: 'rain', label: 'Rain', icon: CloudRain },
                        { id: 'fog', label: 'Fog', icon: CloudFog },
                      ] as const
                    ).map((w) => {
                      const Icon = w.icon;
                      const active = save.weatherMode === w.id;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onSetWeather(w.id)}
                          className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                            active
                              ? 'bg-sky-400 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={onToggleAutoDayNight}
                    className={`w-full py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      save.autoDayNight
                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    Auto Day &amp; Night Cycle: {save.autoDayNight ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Seasonal Event + Secret Beach Pier Mission */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900 border border-purple-400/35 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-purple-300">
                    <Flame className="w-4 h-4" />
                    Seasonal Event: Summer Amapiano Block Party
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Double club vibe inside Ama2k Super-Club &amp; Golden Beach Pier all season!
                  </p>
                </div>
                <div className="rounded-xl bg-slate-900 border border-amber-400/35 p-3.5">
                  <div className="flex items-center justify-between text-xs font-extrabold text-amber-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Crown className="w-4 h-4" />
                      Secret Location Mission
                    </span>
                    <span>{save.secretPierFound ? 'FOUND!' : 'UNDISCOVERED'}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    {save.secretPierFound
                      ? 'You discovered the Hidden Golden Swisha Vault at the end of Golden Beach Pier (+500 Coins)!'
                      : 'Clue: Walk out to the very end of the wooden pier on Golden Beach (South Coast) to claim a +500 Coin vault!'}
                  </p>
                </div>
              </div>

              {/* Achievements & City Leaderboard */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Award className="w-4 h-4 text-amber-400" />
                    Achievements ({save.unlockedAchievements.length}/{ACHIEVEMENT_CATALOG.length})
                  </div>
                  <div className="space-y-1.5">
                    {ACHIEVEMENT_CATALOG.map((ach) => {
                      const done = save.unlockedAchievements.includes(ach.id);
                      return (
                        <div
                          key={ach.id}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-xs ${
                            done
                              ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200'
                              : 'bg-slate-950/60 border-white/6 text-slate-400'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100">{ach.title}</div>
                            <div className="text-[11px] text-slate-400">{ach.description}</div>
                          </div>
                          <span className="font-mono-num text-[11px] font-extrabold text-amber-400 shrink-0">
                            {done ? 'Unlocked' : `+${ach.rewardCoins}c`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-900 border border-white/10 p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Users className="w-4 h-4 text-sky-400" />
                    HUSS TOWN Net Worth Leaderboard
                  </div>
                  <div className="space-y-1.5">
                    {leaderboard.map((row, idx) => (
                      <div
                        key={row.name}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs ${
                          row.isPlayer
                            ? 'bg-amber-400/18 border border-amber-400/50 text-white font-bold'
                            : 'bg-slate-950/60 border border-white/5 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-num text-amber-400 font-extrabold w-5">
                            #{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate">{row.name}</div>
                            <div className="text-[10px] text-slate-400">{row.role}</div>
                          </div>
                        </div>
                        <span className="font-mono-num font-bold text-emerald-400 shrink-0">
                          {formatHuss(row.worth)}c
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
