import type {
  BankTransaction,
  DecorThemeId,
  EmoteId,
  InventoryItemId,
  JobId,
  PropertyId,
  VehicleId,
  WeatherMode,
} from './citySystems';

export type CameraPreset = 'desk' | 'window' | 'town' | 'hero';
export type CameraViewMode = 'third' | 'first' | 'second';
export type HeadgearId = 'headphones' | 'cap' | 'beanie' | 'crown';
export type PlayerMode = 'desk' | 'walk' | 'drive';
export type TownZone =
  | 'home'
  | 'street'
  | 'pregame'
  | 'ama2kfest'
  | 'plaza'
  | 'parking'
  | 'beach'
  | 'civic'
  | 'downtown'
  | 'estates';
export type DrinkId = 'none' | 'swisha_punch' | 'pregame_cup' | 'fest_fizz' | 'espresso_cup';
export type PaidVenueId = 'pregame' | 'ama2kfest';
export type VirtualControlKey = 'forward' | 'backward' | 'left' | 'right' | 'boost' | 'brake' | 'jump';
export type WeaponId = 'fists' | 'blaster' | 'smg' | 'shotgun';
export type SkyTheme = 'midnight' | 'sunset' | 'day';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  shortName: string;
  cost: number;
  damage: number;
  cooldownSec: number;
  isRanged: boolean;
  pelletCount: number;
  boltColor: number;
  summary: string;
}

export const WEAPON_CATALOG: WeaponDef[] = [
  {
    id: 'fists',
    name: 'Club Fists',
    shortName: 'Fists',
    cost: 0,
    damage: 26,
    cooldownSec: 0.34,
    isRanged: false,
    pelletCount: 1,
    boltColor: 0xfbbf24,
    summary: 'Fast close-range club brawl punches',
  },
  {
    id: 'blaster',
    name: 'Swisha Neon Blaster',
    shortName: 'Blaster',
    cost: 0,
    damage: 28,
    cooldownSec: 0.36,
    isRanged: true,
    pelletCount: 1,
    boltColor: 0x38bdf8,
    summary: 'Starter neon club shooter · accurate bolts',
  },
  {
    id: 'smg',
    name: 'Ama2k Rapid SMG',
    shortName: 'Rapid SMG',
    cost: 160,
    damage: 19,
    cooldownSec: 0.15,
    isRanged: true,
    pelletCount: 1,
    boltColor: 0xf59e0b,
    summary: 'High-speed rapid blaster for club shootouts',
  },
  {
    id: 'shotgun',
    name: 'VIP Bass Scatter',
    shortName: 'Scatter',
    cost: 360,
    damage: 18,
    cooldownSec: 0.62,
    isRanged: true,
    pelletCount: 3,
    boltColor: 0xf43f5e,
    summary: '3-bolt spread blast · heavy knockback',
  },
];

export type MusicGenreId =
  | 'amapiano'
  | 'sgija'
  | 'afrobeats'
  | 'hiphop'
  | 'house'
  | 'rnb'
  | 'pop'
  | 'lofi'
  | 'rock';

export interface MusicStationDef {
  id: MusicGenreId;
  genre: string;
  stationName: string;
  trackTitle: string;
  bpm: number;
  accentHex: string;
}

export const MUSIC_STATIONS: MusicStationDef[] = [
  {
    id: 'amapiano',
    genre: 'Amapiano',
    stationName: 'SWISHA Yanos FM',
    trackTitle: 'Locked In Log Drum',
    bpm: 114,
    accentHex: '#f59e0b',
  },
  {
    id: 'sgija',
    genre: 'Amapiano Sgija',
    stationName: 'Ama2k Street Bass',
    trackTitle: 'Midnight Sgija Bounce',
    bpm: 116,
    accentHex: '#f97316',
  },
  {
    id: 'afrobeats',
    genre: 'Afrobeats',
    stationName: 'Lagos to Huss Town',
    trackTitle: 'Golden Sunset Groove',
    bpm: 104,
    accentHex: '#10b981',
  },
  {
    id: 'hiphop',
    genre: 'Hip-Hop / Trap',
    stationName: '808 Hustle Radio',
    trackTitle: 'No Sleep 808s',
    bpm: 136,
    accentHex: '#ef4444',
  },
  {
    id: 'house',
    genre: 'House / Gqom',
    stationName: 'Club Pulse 104',
    trackTitle: 'Durban Afterhours',
    bpm: 124,
    accentHex: '#38bdf8',
  },
  {
    id: 'rnb',
    genre: 'R&B / Slow Jam',
    stationName: 'Velvet Night FM',
    trackTitle: 'Late Drive Rhodes',
    bpm: 88,
    accentHex: '#ec4899',
  },
  {
    id: 'pop',
    genre: 'Pop / Dance EDM',
    stationName: 'Main Stage Hits',
    trackTitle: 'Festival Lights Up',
    bpm: 126,
    accentHex: '#a855f7',
  },
  {
    id: 'lofi',
    genre: 'Lo-Fi / Jazz',
    stationName: 'Desk Grind Chill',
    trackTitle: 'Rainy Studio Chords',
    bpm: 80,
    accentHex: '#14b8a6',
  },
  {
    id: 'rock',
    genre: 'Rock / Synthwave',
    stationName: 'Turbo Drive 88',
    trackTitle: 'Neon Highway Riff',
    bpm: 120,
    accentHex: '#6366f1',
  },
];

export interface ConcertNpcProfile {
  id: string;
  name: string;
  role: string;
  venue: 'ama2kfest' | 'pregame';
  greeting: string;
  replies: Array<{
    playerText: string;
    npcResponse: string;
    vibeBonus: number;
    coinTip?: number;
  }>;
}

export const CONCERT_NPC_PROFILES: ConcertNpcProfile[] = [
  {
    id: 'dj_nosleep',
    name: 'DJ_NoSleep',
    role: 'Ama2k Club Headliner DJ',
    venue: 'ama2kfest',
    greeting: 'Yooo welcome inside Ama2k Super-Club! You feeling these Amapiano log drums?',
    replies: [
      {
        playerText: 'Drop heavier Amapiano log drums!!',
        npcResponse: 'SAY LESS!! Cranking the club subwoofers to 11 right now!',
        vibeBonus: 18,
        coinTip: 15,
      },
      {
        playerText: 'Watch out, brawlers are wilding in the pit!',
        npcResponse: 'Haha classic Huss Town club night! Grab your blaster and defend the booth!',
        vibeBonus: 14,
        coinTip: 25,
      },
      {
        playerText: 'This new super-club interior is massive!',
        npcResponse: 'Swisha upgraded the whole building — VIP bar, dance floor, and full parking lot outside!',
        vibeBonus: 16,
      },
    ],
  },
  {
    id: 'tumi_2k',
    name: 'Tumi_2K',
    role: 'Amapiano Dancer',
    venue: 'ama2kfest',
    greeting: 'Ayeee that log drum drop just shook the club floor! Ready to dance or join the brawl?',
    replies: [
      {
        playerText: 'Watch my moves, I am locking in!',
        npcResponse: 'WHOA okay!! Clean footwork, you own this dance floor!',
        vibeBonus: 16,
        coinTip: 10,
      },
      {
        playerText: 'Which drink heals HP at Swisha Bar?',
        npcResponse: 'Any drink heals +35 HP! Swisha VIP Punch and Neon Fizz are top tier!',
        vibeBonus: 12,
      },
      {
        playerText: 'I parked my Swisha GT in the east lot!',
        npcResponse: 'Saw it pulling in! Cleanest ride in Huss Town!',
        vibeBonus: 15,
      },
    ],
  },
  {
    id: 'kabelo_keys',
    name: 'Kabelo_Keys',
    role: 'Club Producer',
    venue: 'ama2kfest',
    greeting: 'Yo I saw your lights on at the studio earlier! Glad you stepped into Ama2k Club!',
    replies: [
      {
        playerText: 'Hustle first, club second!',
        npcResponse: 'Facts! That is how you unlock the VIP Bass Scatter and buy rounds!',
        vibeBonus: 14,
        coinTip: 20,
      },
      {
        playerText: 'What genre hits hardest in the car?',
        npcResponse: 'Switch between Amapiano Sgija and Afrobeats cruising the Uptown Loop!',
        vibeBonus: 12,
      },
      {
        playerText: 'Let us collab on a beat tomorrow!',
        npcResponse: 'Locked in! Pull up with your laptop and we making a Huss Town anthem.',
        vibeBonus: 18,
        coinTip: 15,
      },
    ],
  },
  {
    id: 'zoe_blox',
    name: 'ZoeBlox',
    role: 'VIP Club Regular',
    venue: 'ama2kfest',
    greeting: 'Wait did you just knock out a rival brawler by the VIP booths?! Everyone saw that!',
    replies: [
      {
        playerText: 'Nobody ruins the Ama2k vibe!',
        npcResponse: 'Legendary!! Take these extra coins for keeping the dance floor wild!',
        vibeBonus: 15,
        coinTip: 18,
      },
      {
        playerText: 'Want to cruise the new parking lots later?',
        npcResponse: 'Only if you play Amapiano or R&B on the Swisha stereo!',
        vibeBonus: 16,
      },
      {
        playerText: 'This club is huge inside!',
        npcResponse: 'Right?! Way bigger than before — neon bar, booths, and spotlights!',
        vibeBonus: 12,
      },
    ],
  },
  {
    id: 'naledi_vibe',
    name: 'Naledi',
    role: 'Club Photographer',
    venue: 'ama2kfest',
    greeting: 'Hold up, let me get a photo of your fit under the club lasers! Looking sharp!',
    replies: [
      {
        playerText: 'Make sure the HUSS TOWN sign is in frame!',
        npcResponse: 'Got the shot!! Pure cover art right there!',
        vibeBonus: 17,
        coinTip: 15,
      },
      {
        playerText: 'Snap me holding the Neon Blaster!',
        npcResponse: 'Iconic! Straight out of an action movie!',
        vibeBonus: 15,
      },
      {
        playerText: 'Thanks! Enjoy the club!',
        npcResponse: 'You too — catch you on the dance floor!',
        vibeBonus: 12,
      },
    ],
  },
  {
    id: 'sbu_bass',
    name: 'Sbu_Bass',
    role: 'Sound Engineer',
    venue: 'ama2kfest',
    greeting: 'Feel those subwoofers rattling the club walls? Strictly tuned for Yanos!',
    replies: [
      {
        playerText: 'Bass sounds crystal clear in here!',
        npcResponse: 'Appreciate that! Took all afternoon dialing in the log-drum sub.',
        vibeBonus: 14,
        coinTip: 10,
      },
      {
        playerText: 'Can you hear it from the parking lot?',
        npcResponse: 'Haha yeah all the cars in the East Parking Lot are vibrating!',
        vibeBonus: 15,
      },
      {
        playerText: 'Turn the tempo up!',
        npcResponse: 'Switch your car stereo or DJ deck to House/Gqom or Sgija!',
        vibeBonus: 13,
      },
    ],
  },
  {
    id: 'jayblox99',
    name: 'JayBlox99',
    role: 'Pregame Club Host',
    venue: 'pregame',
    greeting: 'AYOOO welcome inside the new Pregame Club!! Way bigger floor, neon bar & booths!',
    replies: [
      {
        playerText: 'Had to stack coins first!',
        npcResponse: 'Smart move — red cups are 30 coins at the inside bar & heal HP!',
        vibeBonus: 15,
        coinTip: 10,
      },
      {
        playerText: 'Are people fighting inside the club?',
        npcResponse: 'Yeah the rival crew gets rowdy! Tap Punch or Shoot if they start swinging!',
        vibeBonus: 14,
      },
      {
        playerText: 'We heading to Ama2k Club after this!',
        npcResponse: 'Count me in! Grab a car from the West Parking Lot right across the street!',
        vibeBonus: 16,
      },
    ],
  },
  {
    id: 'mia_studs',
    name: 'MiaStuds',
    role: 'Pregame Club DJ',
    venue: 'pregame',
    greeting: 'Welcome to Pregame Club! Want me to keep House spinning or drop Amapiano?',
    replies: [
      {
        playerText: 'Amapiano all night long!',
        npcResponse: 'You already know!! Best warm-up before Ama2k Club!',
        vibeBonus: 16,
      },
      {
        playerText: 'Mix in some Afrobeats and R&B!',
        npcResponse: 'Smooth transition coming right up — love the vibe!',
        vibeBonus: 14,
      },
      {
        playerText: 'Just grabbing a red cup quick!',
        npcResponse: 'Cheers!! Catch you on the floor!',
        vibeBonus: 13,
      },
    ],
  },
];

export const VENUE_ENTRY_FEES: Record<PaidVenueId, { name: string; cost: number; subtitle: string }> = {
  pregame: {
    name: 'Pregame Club Pass',
    cost: 40,
    subtitle: 'Full Pregame Nightclub Interior, DJ, Bar & Club Brawls',
  },
  ama2kfest: {
    name: 'Ama2k Club VIP Pass',
    cost: 120,
    subtitle: 'Massive Ama2k Super-Club, Main Stage, VIP Bar & Arena',
  },
};

export interface DrinkDef {
  id: Exclude<DrinkId, 'none'>;
  name: string;
  location: string;
  cost: number;
  colorHex: string;
  accentHex: string;
  vibeBoost: number;
  healHp: number;
  sipsPerCup: number;
  sipLine: string;
}

export const DRINK_CATALOG: DrinkDef[] = [
  {
    id: 'espresso_cup',
    name: 'Locked-In Cold Brew',
    location: 'Home Desk',
    cost: 15,
    colorHex: '#78350f',
    accentHex: '#fbbf24',
    vibeBoost: 15,
    healHp: 25,
    sipsPerCup: 5,
    sipLine: 'Double shot locked in.',
  },
  {
    id: 'pregame_cup',
    name: 'Red Pregame Cup',
    location: 'Pregame Club Bar',
    cost: 30,
    colorHex: '#ef4444',
    accentHex: '#ffffff',
    vibeBoost: 24,
    healHp: 35,
    sipsPerCup: 5,
    sipLine: 'Pregame cup hits right!',
  },
  {
    id: 'swisha_punch',
    name: 'Swisha VIP Punch',
    location: 'Ama2k Club Bar',
    cost: 50,
    colorHex: '#f59e0b',
    accentHex: '#fef3c7',
    vibeBoost: 30,
    healHp: 45,
    sipsPerCup: 5,
    sipLine: 'Swisha Punch hits different!!',
  },
  {
    id: 'fest_fizz',
    name: 'Ama2k Neon Fizz',
    location: 'Ama2k Club Bar',
    cost: 75,
    colorHex: '#06b6d4',
    accentHex: '#ecfeff',
    vibeBoost: 38,
    healHp: 60,
    sipsPerCup: 6,
    sipLine: 'Full HP & club energy maxed!!',
  },
];

export interface AvatarConfig {
  hoodieColor: string;
  skinTone: string;
  pantsColor: string;
  headgear: HeadgearId;
  shades: boolean;
}

export interface UpgradeDef {
  id: string;
  name: string;
  summary: string;
  baseCost: number;
  costMultiplier: number;
  hussPerClick: number;
  hussPerSec: number;
  maxLevel: number;
  unlocks3DLabel: string;
}

export interface RankDef {
  title: string;
  minLifetimeHuss: number;
  townSummary: string;
}

export interface FomoInvite {
  id: string;
  sender: string;
  location: 'Pregame' | 'Ama2kFest';
  message: string;
  expiresAt: number;
  durationMs: number;
  rewardHuss: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  location?: 'Pregame' | 'Ama2kFest' | 'You';
  text: string;
  fromMe: boolean;
  timestamp: number;
}

export interface FloatingPopup {
  id: number;
  x: number;
  y: number;
  text: string;
  tone: 'gold' | 'emerald' | 'rose' | 'cyan';
}

export interface NearbyPrompt {
  type:
    | 'desk'
    | 'car'
    | 'drink_pregame'
    | 'drink_festival'
    | 'drink_home'
    | 'dance_floor'
    | 'pay_pregame'
    | 'pay_festival'
    | 'talk_npc'
    | 'job_mission'
    | 'bank_atm'
    | 'dealership'
    | 'gas_refuel'
    | 'bistro_food'
    | 'hospital_heal'
    | 'secret_vault'
    | 'sleep_bed'
    | 'pickup_item'
    | 'city_event';
  label: string;
  keyHint: string;
  carIndex?: number;
  npcId?: string;
  pickupId?: string;
  bedX?: number;
  bedZ?: number;
}

export interface NearbyDoorInfo {
  id: 'home' | 'pregame_house' | 'vip_lounge';
  label: string;
  isOpen: boolean;
}

export interface NearbyNpcInfo {
  id: string;
  name: string;
  role: string;
  venue: 'ama2kfest' | 'pregame';
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  camYaw: number;
  missionX: number | null;
  missionZ: number | null;
  cars: Array<{ x: number; z: number }>;
  rivals: Array<{ x: number; z: number; knockedOut: boolean; aggro: boolean }>;
}

export interface WorldHudSnapshot {
  mode: PlayerMode;
  zone: TownZone;
  speedMph: number;
  nearbyPrompt: NearbyPrompt | null;
  nearbyDoor: NearbyDoorInfo | null;
  nearbyNpc: NearbyNpcInfo | null;
  festivalProximity: number;
  pregameProximity: number;
  currentCarName: string | null;
  carHp: number;
  carBurning: boolean;
  carWrecked: boolean;
  playerHp: number;
  maxHp: number;
  playerBleeding: boolean;
  playerBurning: boolean;
  playerDead: boolean;
  deathReason: string | null;
  brawlActive: boolean;
  fuelPercent: number;
  atGasStation: boolean;
  isRefueling: boolean;
  cameraView: CameraViewMode;
  activeEmote: EmoteId;
  isSwimming: boolean;
  isSleeping: boolean;
  isEating: boolean;
  carriedItemLabel: string | null;
  activeEventTitle: string | null;
  activeEventCoords: { x: number; z: number } | null;
  minimap: MinimapSnapshot;
}

export interface GameSaveState {
  playerName: string;
  huss: number;
  lifetimeHuss: number;
  bankBalance: number;
  bankHistory: BankTransaction[];
  hunger: number;
  thirst: number;
  energy: number;
  activeJob: JobId | null;
  jobXp: Partial<Record<JobId, number>>;
  jobsCompleted: number;
  activeMissionIdx: number;
  ownedVehicles: VehicleId[];
  activeVehicleId: VehicleId;
  vehicleCustom: Record<string, { paintHex: string; glowHex: string }>;
  vehicleFuel: number;
  ownedProperties: PropertyId[];
  activePropertyId: PropertyId;
  homeDecor: DecorThemeId;
  unlockedDecor: DecorThemeId[];
  inventory: Partial<Record<InventoryItemId, number>>;
  weatherMode: WeatherMode;
  autoDayNight: boolean;
  lastDailyClaimDay: string;
  dailyStreak: number;
  unlockedAchievements: string[];
  secretPierFound: boolean;
  friendsList: string[];
  activePartyProperty: PropertyId | null;
  totalClicks: number;
  invitesRejected: number;
  invitesFolded: number;
  messagesReplied: number;
  dronesPopped: number;
  drinksHad: number;
  kosCount: number;
  vibeMeter: number;
  heldDrink: DrinkId;
  drinkSipsLeft: number;
  paidVenues: Record<PaidVenueId, boolean>;
  equippedWeapon: WeaponId;
  unlockedWeapons: WeaponId[];
  carRadioStation: MusicGenreId;
  carRadioOn: boolean;
  skyTheme: SkyTheme;
  streak: number;
  bestStreak: number;
  overdriveCharge: number;
  upgrades: Record<string, number>;
  avatar: AvatarConfig;
  soundEnabled: boolean;
  musicEnabled: boolean;
  blindsClosed: boolean;
}

export const AVATAR_HOODIE_SWATCHES = [
  { name: 'Icon Black', hex: '#111827' },
  { name: 'Midnight Onyx', hex: '#1e293b' },
  { name: 'Lock-In Gold', hex: '#d97706' },
  { name: 'Crimson Grind', hex: '#b91c1c' },
  { name: 'Emerald Hustle', hex: '#047857' },
  { name: 'Cobalt Studio', hex: '#1d4ed8' },
  { name: 'Slate Cloud', hex: '#475569' },
];

export const AVATAR_SKIN_SWATCHES = [
  { name: 'Classic Blox', hex: '#f5cd30' },
  { name: 'Warm Sand', hex: '#e8be9e' },
  { name: 'Golden Tan', hex: '#c68e62' },
  { name: 'Rich Cocoa', hex: '#7a4b2a' },
  { name: 'Deep Espresso', hex: '#4b2d1b' },
];

export const UPGRADE_CATALOG: UpgradeDef[] = [
  {
    id: 'espresso',
    name: 'Double Espresso Rig',
    summary: '+2 Coins per click · Zero sleep',
    baseCost: 25,
    costMultiplier: 1.55,
    hussPerClick: 2,
    hussPerSec: 0,
    maxLevel: 10,
    unlocks3DLabel: 'Adds desk espresso cup & mug stack',
  },
  {
    id: 'dual_monitors',
    name: 'Dual Monitor Array',
    summary: '+4 Coins/sec · Live charts & builds',
    baseCost: 65,
    costMultiplier: 1.6,
    hussPerClick: 1,
    hussPerSec: 4,
    maxLevel: 8,
    unlocks3DLabel: 'Spawns extra glowing desk monitors',
  },
  {
    id: 'gaming_chair',
    name: 'Locked-In Ergonomic Throne',
    summary: '+6 Coins per click · 14-hour posture',
    baseCost: 160,
    costMultiplier: 1.65,
    hussPerClick: 6,
    hussPerSec: 2,
    maxLevel: 6,
    unlocks3DLabel: 'Upgrades seat to high-back studio chair',
  },
  {
    id: 'studio_mic',
    name: 'Studio Mic & Ring Light',
    summary: '+14 Coins/sec · Late-night ship logs',
    baseCost: 340,
    costMultiplier: 1.65,
    hussPerClick: 3,
    hussPerSec: 14,
    maxLevel: 6,
    unlocks3DLabel: 'Mounts boom arm mic & warm key light',
  },
  {
    id: 'huss_bot',
    name: 'Blocky Auto-Huss Droid',
    summary: '+36 Coins/sec · Grinds while you party',
    baseCost: 850,
    costMultiplier: 1.7,
    hussPerClick: 0,
    hussPerSec: 36,
    maxLevel: 5,
    unlocks3DLabel: 'Places animated mini Roblox bot on desk',
  },
  {
    id: 'server_rack',
    name: 'Bedroom Server Rack',
    summary: '+95 Coins/sec · Runs while you drive',
    baseCost: 2200,
    costMultiplier: 1.75,
    hussPerClick: 12,
    hussPerSec: 95,
    maxLevel: 5,
    unlocks3DLabel: 'Installs blinking corner server tower',
  },
  {
    id: 'gold_trophy',
    name: 'Golden HussCoin Holo-Vault',
    summary: '+260 Coins/sec · +40/click · Peak lock-in',
    baseCost: 6000,
    costMultiplier: 1.85,
    hussPerClick: 40,
    hussPerSec: 260,
    maxLevel: 5,
    unlocks3DLabel: 'Projects spinning golden HussCoin beacon',
  },
];

export const RANK_LADDER: RankDef[] = [
  {
    title: 'Stay-Home Rookie',
    minLifetimeHuss: 0,
    townSummary: 'Grind coins at your desk to unlock clubs, blasters & drinks across Huss Town.',
  },
  {
    title: 'Midnight Desk Grinder',
    minLifetimeHuss: 200,
    townSummary: 'Amapiano bumps down the boulevard; your keyboard bumps louder.',
  },
  {
    title: 'Club Regular',
    minLifetimeHuss: 1200,
    townSummary: 'Parking the Swisha GT outside Pregame Club & Ama2k Super-Club.',
  },
  {
    title: 'Huss Town Brawler',
    minLifetimeHuss: 5500,
    townSummary: 'Running the club floor, winning brawls, and stacking bounties.',
  },
  {
    title: 'Huss Town Tycoon',
    minLifetimeHuss: 20000,
    townSummary: 'Owning the desk AND buying rounds at every club bar in town.',
  },
  {
    title: 'SWISHA Huss Town Legend',
    minLifetimeHuss: 75000,
    townSummary: 'The whole skyline, clubs, and parking lots run on your name.',
  },
];

export const FOMO_INVITE_TEMPLATES: Array<{
  sender: string;
  location: 'Pregame' | 'Ama2kFest';
  message: string;
}> = [
  {
    sender: 'JayBlox99',
    location: 'Pregame',
    message: 'Pregame Club is packed inside! Park in the West Lot & pull up.',
  },
  {
    sender: 'Kev_2k',
    location: 'Ama2kFest',
    message: 'Club brawl just broke out at Ama2k Club while Amapiano is blasting!!',
  },
  {
    sender: 'MiaStuds',
    location: 'Pregame',
    message: 'Still on the laptop or cruising Uptown Loop in the Swisha GT?',
  },
  {
    sender: 'DJ_NoSleep',
    location: 'Ama2kFest',
    message: 'Ama2k Super-Club dance floor is going crazy! Pull up to the booth.',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'init-1',
    sender: 'JayBlox99',
    location: 'Pregame',
    text: 'Pregame Club is live inside (40 coins pass). West Parking Lot right next door!',
    fromMe: false,
    timestamp: Date.now() - 45000,
  },
  {
    id: 'init-2',
    sender: 'DJ_NoSleep',
    location: 'Ama2kFest',
    text: 'Ama2k Super-Club is open! Live Amapiano, VIP bar, and wild club brawls inside!',
    fromMe: false,
    timestamp: Date.now() - 18000,
  },
];

export const DEFAULT_SAVE_STATE: GameSaveState = {
  playerName: '',
  huss: 250,
  lifetimeHuss: 250,
  bankBalance: 100,
  bankHistory: [
    {
      id: 'init-bank',
      label: 'Swisha Starter Account Bonus',
      amount: 100,
      type: 'reward',
      timestamp: Date.now() - 60000,
    },
  ],
  hunger: 90,
  thirst: 90,
  energy: 95,
  activeJob: null,
  jobXp: {},
  jobsCompleted: 0,
  activeMissionIdx: 0,
  ownedVehicles: ['swisha_gt'],
  activeVehicleId: 'swisha_gt',
  vehicleCustom: {
    swisha_gt: { paintHex: '#f8fafc', glowHex: '#38bdf8' },
  },
  vehicleFuel: 100,
  ownedProperties: ['home_loft'],
  activePropertyId: 'home_loft',
  homeDecor: 'classic',
  unlockedDecor: ['classic'],
  inventory: {
    swisha_burger: 1,
    spring_water: 1,
    gas_can: 1,
  },
  weatherMode: 'clear',
  autoDayNight: false,
  lastDailyClaimDay: '',
  dailyStreak: 0,
  unlockedAchievements: [],
  secretPierFound: false,
  friendsList: ['JayBlox99', 'DJ_NoSleep', 'Tumi_2K'],
  activePartyProperty: null,
  totalClicks: 0,
  invitesRejected: 0,
  invitesFolded: 0,
  messagesReplied: 0,
  dronesPopped: 0,
  drinksHad: 0,
  kosCount: 0,
  vibeMeter: 20,
  heldDrink: 'none',
  drinkSipsLeft: 0,
  paidVenues: {
    pregame: false,
    ama2kfest: false,
  },
  equippedWeapon: 'blaster',
  unlockedWeapons: ['fists', 'blaster'],
  carRadioStation: 'amapiano',
  carRadioOn: true,
  skyTheme: 'day',
  streak: 0,
  bestStreak: 0,
  overdriveCharge: 0,
  upgrades: {},
  avatar: {
    hoodieColor: '#111827',
    skinTone: '#e8be9e',
    pantsColor: '#111827',
    headgear: 'headphones',
    shades: true,
  },
  soundEnabled: true,
  musicEnabled: true,
  blindsClosed: false,
};

export function getUpgradeCost(def: UpgradeDef, currentLevel: number): number {
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}

export function computeHussRates(upgrades: Record<string, number>): {
  baseClick: number;
  basePerSec: number;
} {
  let baseClick = 1;
  let basePerSec = 0;
  for (const def of UPGRADE_CATALOG) {
    const lvl = upgrades[def.id] ?? 0;
    if (lvl > 0) {
      baseClick += def.hussPerClick * lvl;
      basePerSec += def.hussPerSec * lvl;
    }
  }
  return { baseClick, basePerSec };
}

export function getRankForHuss(lifetimeHuss: number): {
  current: RankDef;
  next: RankDef | null;
  progress: number;
  index: number;
} {
  let index = 0;
  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (lifetimeHuss >= RANK_LADDER[i].minLifetimeHuss) {
      index = i;
    }
  }
  const current = RANK_LADDER[index];
  const next = index < RANK_LADDER.length - 1 ? RANK_LADDER[index + 1] : null;
  if (!next) {
    return { current, next: null, progress: 1, index };
  }
  const span = Math.max(1, next.minLifetimeHuss - current.minLifetimeHuss);
  const progress = Math.min(1, Math.max(0, (lifetimeHuss - current.minLifetimeHuss) / span));
  return { current, next, progress, index };
}

export function formatHuss(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(2)}M`;
  if (safe >= 10_000) return `${(safe / 1_000).toFixed(1)}K`;
  return Math.floor(safe).toLocaleString();
}
