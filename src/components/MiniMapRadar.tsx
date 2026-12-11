import { CITY_POIS } from '../game/citySystems';
import { MinimapSnapshot, TownZone } from '../game/types';

interface MiniMapRadarProps {
  minimap: MinimapSnapshot;
  zone: TownZone;
  brawlActive: boolean;
  onOpenFullMap?: () => void;
}

// Maps expanded world coords (x: -108..108, z: -118..42) into SVG viewBox (0..160, 0..118)
function toMapX(worldX: number): number {
  return ((worldX + 108) / 216) * 160;
}

function toMapY(worldZ: number): number {
  return ((worldZ + 118) / 160) * 118;
}

export function MiniMapRadar({ minimap, zone, brawlActive, onOpenFullMap }: MiniMapRadarProps) {
  const px = toMapX(minimap.playerX);
  const py = toMapY(minimap.playerZ);

  const lookDeg = Math.atan2(-Math.sin(minimap.camYaw), -Math.cos(minimap.camYaw)) * (180 / Math.PI);

  return (
    <button
      type="button"
      onClick={onOpenFullMap}
      aria-label="Huss Town Live Mini-Map (Tap to Open Full City Map)"
      className="fixed top-12 sm:top-14 left-2 sm:left-4 z-20 rounded-xl bg-[#0b1120]/94 border border-white/15 hover:border-amber-400/60 shadow-2xl overflow-hidden w-[138px] sm:w-[166px] text-left cursor-pointer transition-colors"
    >
      <div className="flex items-center justify-between px-2 py-1 border-b border-white/10 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-300">
        <span className="truncate text-amber-400">Huss Town</span>
        <span className={brawlActive ? 'text-rose-400' : 'text-slate-400'}>
          {brawlActive ? 'BRAWL' : zone.toUpperCase()}
        </span>
      </div>

      <svg viewBox="0 0 160 118" className="block w-full h-auto bg-[#0f172a]">
        {/* Ocean & Golden Beach south coast */}
        <rect x="0" y={toMapY(25)} width="160" height="32" fill="#0369a1" fillOpacity="0.65" />
        <rect x="0" y={toMapY(15)} width="160" height={toMapY(25) - toMapY(15)} fill="#d4b374" fillOpacity="0.35" />

        {/* Major Boulevards */}
        <rect x="0" y={toMapY(-13)} width="160" height="4.5" fill="#1e293b" />
        <rect x="0" y={toMapY(-59)} width="160" height="4.5" fill="#1e293b" />
        <rect x="0" y={toMapY(-91)} width="160" height="4.5" fill="#1e293b" />
        <rect x="0" y={toMapY(10)} width="160" height="4" fill="#1e293b" />

        {/* North-South Avenues */}
        <rect x={toMapX(-85)} y="0" width="4.5" height="98" fill="#1e293b" />
        <rect x={toMapX(-49)} y="0" width="4.5" height="98" fill="#1e293b" />
        <rect x={toMapX(43)} y="0" width="4.5" height="98" fill="#1e293b" />
        <rect x={toMapX(79)} y="0" width="4.5" height="98" fill="#1e293b" />

        {/* City POIs */}
        {CITY_POIS.map((poi) => (
          <rect
            key={poi.id}
            x={toMapX(poi.x) - 3.2}
            y={toMapY(poi.z) - 2.6}
            width="6.4"
            height="5.2"
            rx="1"
            fill={poi.color}
            fillOpacity="0.72"
          />
        ))}

        {/* Drivable Vehicles (Gold squares) */}
        {minimap.cars.map((car, idx) => (
          <rect
            key={`car-${idx}`}
            x={toMapX(car.x) - 1.5}
            y={toMapY(car.z) - 1.5}
            width="3"
            height="3"
            rx="0.5"
            fill="#fbbf24"
          />
        ))}

        {/* Club Rival Fighters */}
        {minimap.rivals.map((r, idx) =>
          r.knockedOut ? null : (
            <circle
              key={`rival-${idx}`}
              cx={toMapX(r.x)}
              cy={toMapY(r.z)}
              r="1.7"
              fill={r.aggro ? '#f43f5e' : '#fb923c'}
            />
          )
        )}

        {/* Active GPS / Career Mission Beacon */}
        {minimap.missionX !== null && minimap.missionZ !== null && (
          <g>
            <circle
              cx={toMapX(minimap.missionX)}
              cy={toMapY(minimap.missionZ)}
              r="6.2"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeDasharray="2.5 2"
            />
            <circle
              cx={toMapX(minimap.missionX)}
              cy={toMapY(minimap.missionZ)}
              r="2.2"
              fill="#fbbf24"
            />
          </g>
        )}

        {/* Player Look Cone & Marker */}
        <g transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${(-lookDeg).toFixed(1)})`}>
          <path d="M 0 0 L -6 -14 A 14 14 0 0 1 6 -14 Z" fill="#38bdf8" fillOpacity="0.3" />
          <polygon points="0,-4.4 3.4,3.4 0,1.8 -3.4,3.4" fill="#ffffff" stroke="#0f172a" strokeWidth="0.7" />
        </g>
      </svg>
    </button>
  );
}
