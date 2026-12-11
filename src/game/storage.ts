import { DEFAULT_SAVE_STATE, GameSaveState } from './types';

// Canonical persistent key + legacy keys so coins NEVER reset across updates or reloads
const PRIMARY_KEY = 'huss_huss_huss_bloxtown_save';
const LEGACY_KEYS = ['huss_huss_huss_bloxtown_save_v2', 'huss_huss_huss_bloxtown_save_v1'];

function safeNum(val: unknown, fallback: number, min = 0): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, n);
}

export function loadPersistedSave(): GameSaveState {
  if (typeof window === 'undefined') return DEFAULT_SAVE_STATE;
  try {
    let raw = window.localStorage.getItem(PRIMARY_KEY);
    if (!raw) {
      for (const key of LEGACY_KEYS) {
        const legacy = window.localStorage.getItem(key);
        if (legacy) {
          raw = legacy;
          break;
        }
      }
    }
    if (!raw) return DEFAULT_SAVE_STATE;

    const parsed = JSON.parse(raw) as Partial<GameSaveState>;
    const sanitized: GameSaveState = {
      ...DEFAULT_SAVE_STATE,
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName.slice(0, 20) : '',
      huss: safeNum(parsed.huss, DEFAULT_SAVE_STATE.huss),
      lifetimeHuss: safeNum(parsed.lifetimeHuss, safeNum(parsed.huss, DEFAULT_SAVE_STATE.huss)),
      bankBalance: safeNum(parsed.bankBalance, 0),
      bankHistory: Array.isArray(parsed.bankHistory) ? parsed.bankHistory.slice(-20) : [],
      hunger: Math.min(100, safeNum(parsed.hunger, 88)),
      thirst: Math.min(100, safeNum(parsed.thirst, 88)),
      energy: Math.min(100, safeNum(parsed.energy, 92)),
      activeJob: parsed.activeJob ?? null,
      jobXp: parsed.jobXp && typeof parsed.jobXp === 'object' ? { ...parsed.jobXp } : {},
      jobsCompleted: Math.floor(safeNum(parsed.jobsCompleted, 0)),
      activeMissionIdx: Math.floor(safeNum(parsed.activeMissionIdx, 0)),
      ownedVehicles:
        Array.isArray(parsed.ownedVehicles) && parsed.ownedVehicles.length > 0
          ? Array.from(new Set(['swisha_gt', ...parsed.ownedVehicles]))
          : ['swisha_gt'],
      activeVehicleId: parsed.activeVehicleId ?? 'swisha_gt',
      vehicleCustom:
        parsed.vehicleCustom && typeof parsed.vehicleCustom === 'object'
          ? { ...DEFAULT_SAVE_STATE.vehicleCustom, ...parsed.vehicleCustom }
          : { ...DEFAULT_SAVE_STATE.vehicleCustom },
      vehicleFuel: Math.min(100, safeNum(parsed.vehicleFuel, 100)),
      ownedProperties:
        Array.isArray(parsed.ownedProperties) && parsed.ownedProperties.length > 0
          ? Array.from(new Set(['home_loft', ...parsed.ownedProperties]))
          : ['home_loft'],
      activePropertyId: parsed.activePropertyId ?? 'home_loft',
      homeDecor: parsed.homeDecor ?? 'classic',
      unlockedDecor:
        Array.isArray(parsed.unlockedDecor) && parsed.unlockedDecor.length > 0
          ? Array.from(new Set(['classic', ...parsed.unlockedDecor]))
          : ['classic'],
      inventory:
        parsed.inventory && typeof parsed.inventory === 'object'
          ? { ...DEFAULT_SAVE_STATE.inventory, ...parsed.inventory }
          : { ...DEFAULT_SAVE_STATE.inventory },
      weatherMode: parsed.weatherMode ?? 'clear',
      autoDayNight: Boolean(parsed.autoDayNight),
      lastDailyClaimDay: typeof parsed.lastDailyClaimDay === 'string' ? parsed.lastDailyClaimDay : '',
      dailyStreak: Math.floor(safeNum(parsed.dailyStreak, 0)),
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? Array.from(new Set(parsed.unlockedAchievements))
        : [],
      secretPierFound: Boolean(parsed.secretPierFound),
      friendsList:
        Array.isArray(parsed.friendsList) && parsed.friendsList.length > 0
          ? parsed.friendsList
          : DEFAULT_SAVE_STATE.friendsList,
      activePartyProperty: parsed.activePartyProperty ?? null,
      totalClicks: Math.floor(safeNum(parsed.totalClicks, 0)),
      invitesRejected: Math.floor(safeNum(parsed.invitesRejected, 0)),
      invitesFolded: Math.floor(safeNum(parsed.invitesFolded, 0)),
      messagesReplied: Math.floor(safeNum(parsed.messagesReplied, 0)),
      dronesPopped: Math.floor(safeNum(parsed.dronesPopped, 0)),
      drinksHad: Math.floor(safeNum(parsed.drinksHad, 0)),
      kosCount: Math.floor(safeNum(parsed.kosCount, 0)),
      vibeMeter: Math.min(100, safeNum(parsed.vibeMeter, 20)),
      heldDrink: parsed.heldDrink ?? 'none',
      drinkSipsLeft: Math.floor(
        safeNum(parsed.drinkSipsLeft, parsed.heldDrink && parsed.heldDrink !== 'none' ? 3 : 0)
      ),
      paidVenues: {
        pregame: Boolean(parsed.paidVenues?.pregame),
        ama2kfest: Boolean(parsed.paidVenues?.ama2kfest),
      },
      equippedWeapon: parsed.equippedWeapon ?? 'blaster',
      unlockedWeapons:
        Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0
          ? Array.from(new Set(['fists', 'blaster', ...parsed.unlockedWeapons]))
          : ['fists', 'blaster'],
      carRadioStation: parsed.carRadioStation ?? 'amapiano',
      carRadioOn: parsed.carRadioOn !== false,
      skyTheme: parsed.skyTheme ?? 'day',
      streak: Math.floor(safeNum(parsed.streak, 0)),
      bestStreak: Math.floor(safeNum(parsed.bestStreak, 0)),
      overdriveCharge: Math.min(100, safeNum(parsed.overdriveCharge, 0)),
      upgrades:
        parsed.upgrades && typeof parsed.upgrades === 'object' ? { ...parsed.upgrades } : {},
      avatar: {
        ...DEFAULT_SAVE_STATE.avatar,
        ...(parsed.avatar && typeof parsed.avatar === 'object' ? parsed.avatar : {}),
      },
      soundEnabled: parsed.soundEnabled !== false,
      musicEnabled: parsed.musicEnabled !== false,
      blindsClosed: Boolean(parsed.blindsClosed),
    };

    // One-time visual refresh to match the sunny daytime HUSS TOWN app icon
    const ICON_VISUAL_FLAG = 'huss_town_icon_graphics_v1';
    if (!window.localStorage.getItem(ICON_VISUAL_FLAG)) {
      sanitized.skyTheme = 'day';
      if (sanitized.vehicleCustom.swisha_gt?.paintHex === '#d97706') {
        sanitized.vehicleCustom.swisha_gt = {
          ...sanitized.vehicleCustom.swisha_gt,
          paintHex: '#f8fafc',
        };
      }
      if (sanitized.avatar.hoodieColor === '#1e293b') {
        sanitized.avatar.hoodieColor = '#111827';
      }
      window.localStorage.setItem(ICON_VISUAL_FLAG, '1');
    }

    window.localStorage.setItem(PRIMARY_KEY, JSON.stringify(sanitized));
    return sanitized;
  } catch {
    return DEFAULT_SAVE_STATE;
  }
}

export function savePersistedState(state: GameSaveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRIMARY_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PRIMARY_KEY);
    for (const key of LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}
