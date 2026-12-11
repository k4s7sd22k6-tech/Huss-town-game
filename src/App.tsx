import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Smartphone,
  WifiOff,
  Heart,
  Compass,
  Maximize2,
  Minimize2,
  Settings,
  Users,
} from 'lucide-react';
import { HussSceneEngine, WarpDestination } from './game/HussSceneEngine';
import { hussAudio } from './game/audio';
import {
  clearPersistedState,
  loadPersistedSave,
  savePersistedState,
} from './game/storage';
import {
  ControlLayoutState,
  loadControlLayout,
  saveControlLayout,
} from './game/controlLayout';
import {
  HussMultiplayerClient,
  MultiplayerChatMessage,
  MultiplayerLobbyInfo,
  RemotePlayerState,
} from './game/multiplayerClient';
import {
  AvatarConfig,
  CameraPreset,
  CameraViewMode,
  ChatMessage,
  computeHussRates,
  CONCERT_NPC_PROFILES,
  DEFAULT_SAVE_STATE,
  DRINK_CATALOG,
  DrinkId,
  FloatingPopup,
  FOMO_INVITE_TEMPLATES,
  FomoInvite,
  formatHuss,
  GameSaveState,
  getRankForHuss,
  getUpgradeCost,
  INITIAL_CHAT_MESSAGES,
  MUSIC_STATIONS,
  MusicGenreId,
  PaidVenueId,
  SkyTheme,
  TownZone,
  UPGRADE_CATALOG,
  VENUE_ENTRY_FEES,
  VirtualControlKey,
  WEAPON_CATALOG,
  WeaponId,
  WorldHudSnapshot,
} from './game/types';
import {
  ACHIEVEMENT_CATALOG,
  CITY_POIS,
  CityPoi,
  DECOR_THEMES,
  DecorThemeId,
  EmoteId,
  INVENTORY_CATALOG,
  InventoryItemId,
  JOB_CATALOG,
  JobId,
  PROPERTY_CATALOG,
  PropertyId,
  VEHICLE_CATALOG,
  VehicleId,
  WeatherMode,
} from './game/citySystems';
import { BottomDock } from './components/BottomDock';
import { CityHubModal, HubTab } from './components/CityHubModal';
import { ConcertChatModal } from './components/ConcertChatModal';
import { MiniMapRadar } from './components/MiniMapRadar';
import { MultiplayerModal } from './components/MultiplayerModal';
import { OnScreenControls } from './components/OnScreenControls';
import { PocketPhoneDrawer } from './components/PocketPhoneDrawer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { SwishaIntroScreen } from './components/SwishaIntroScreen';

const ZONE_LABELS: Record<TownZone, string> = {
  home: 'Home Studio',
  street: 'Huss Town Blvd',
  pregame: 'Pregame Club',
  ama2kfest: 'Ama2k Super-Club',
  plaza: 'Huss Plaza',
  parking: 'Parking Lot',
  beach: 'Golden Beach',
  civic: 'Civic District',
  downtown: 'Downtown Plaza',
  estates: 'Huss Estates',
};

const FRIEND_AUTO_RESPONSES = [
  { sender: 'JayBlox99', location: 'Pregame' as const, reply: 'Bet!! Park in the West Lot & pull up inside Pregame Club!' },
  { sender: 'DJ_NoSleep', location: 'Ama2kFest' as const, reply: 'SAY LESS! Dropping the heavy Amapiano log-drum beat inside Ama2k Club!' },
  { sender: 'Kev_2k', location: 'Ama2kFest' as const, reply: 'Club brawl just popped off by the VIP bar, bring your Neon Blaster!' },
  { sender: 'MiaStuds', location: 'Pregame' as const, reply: 'Bro really balancing the hustle AND running Huss Town!' },
];

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [hubTab, setHubTab] = useState<HubTab | null>(null);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [save, setSave] = useState<GameSaveState>(loadPersistedSave);
  const [activePreset, setActivePreset] = useState<CameraPreset>('desk');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [cinemaFullscreen, setCinemaFullscreen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [npcLastLine, setNpcLastLine] = useState('');
  const [overdriveEndsAt, setOverdriveEndsAt] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeInvite, setActiveInvite] = useState<FomoInvite | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [unreadTexts, setUnreadTexts] = useState(1);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);
  const [webglError, setWebglError] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [multiplayerOpen, setMultiplayerOpen] = useState(false);
  const [controlLayout, setControlLayout] = useState<ControlLayoutState>(loadControlLayout);
  const [editingControlLayout, setEditingControlLayout] = useState(false);

  // Same-WiFi Multiplayer & Live WebRTC Voice Chat state
  const [mpConnected, setMpConnected] = useState(false);
  const [mpRoomId, setMpRoomId] = useState<string | null>(null);
  const [mpRemotePlayers, setMpRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [mpChatMessages, setMpChatMessages] = useState<MultiplayerChatMessage[]>([]);
  const [mpLobbyInfo, setMpLobbyInfo] = useState<MultiplayerLobbyInfo | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [speakingSelf, setSpeakingSelf] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [world, setWorld] = useState<WorldHudSnapshot>({
    mode: 'desk',
    zone: 'home',
    cameraView: 'third',
    speedMph: 0,
    nearbyPrompt: null,
    nearbyDoor: null,
    nearbyNpc: null,
    festivalProximity: 0.08,
    pregameProximity: 0.08,
    currentCarName: null,
    carHp: 100,
    carBurning: false,
    carWrecked: false,
    playerHp: 100,
    maxHp: 100,
    playerBleeding: false,
    playerBurning: false,
    playerDead: false,
    deathReason: null,
    brawlActive: false,
    fuelPercent: 100,
    atGasStation: false,
    isRefueling: false,
    activeEmote: 'none',
    isSwimming: false,
    isSleeping: false,
    isEating: false,
    carriedItemLabel: null,
    activeEventTitle: null,
    activeEventCoords: null,
    minimap: {
      playerX: 0.55,
      playerZ: -0.58,
      playerYaw: Math.PI,
      camYaw: 0,
      missionX: null,
      missionZ: null,
      cars: [],
      rivals: [],
    },
  });

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HussSceneEngine | null>(null);
  const mpClientRef = useRef<HussMultiplayerClient | null>(null);
  const popupIdRef = useRef(1);
  const saveRef = useRef(save);
  saveRef.current = save;
  const worldRef = useRef(world);
  worldRef.current = world;
  const overdriveEndsAtRef = useRef(overdriveEndsAt);
  overdriveEndsAtRef.current = overdriveEndsAt;

  // Persist HUD control layout changes from Settings or live on-screen dragging
  const handleUpdateControlLayout = useCallback((next: ControlLayoutState) => {
    setControlLayout(next);
    saveControlLayout(next);
  }, []);

  // Initialize Real WebSocket + WebRTC Voice Multiplayer Client
  useEffect(() => {
    const client = new HussMultiplayerClient({
      onStatusChange: (connected, roomId) => {
        setMpConnected(connected);
        setMpRoomId(roomId);
      },
      onPlayersChange: (players) => {
        setMpRemotePlayers(players);
        engineRef.current?.syncRemotePlayers(players);
      },
      onChatMessage: (msg) => {
        setMpChatMessages((prev) => [...prev.slice(-30), msg]);
        engineRef.current?.showRemotePlayerChat(msg.senderId, msg.text);
      },
      onVoiceStateChange: (on, muted, speaking, err) => {
        setVoiceEnabled(on);
        setMicMuted(muted);
        setSpeakingSelf(speaking);
        setVoiceError(err);
      },
    });
    mpClientRef.current = client;
    return () => {
      client.dispose();
      mpClientRef.current = null;
    };
  }, []);

  // Stream local player pose to connected WiFi multiplayer room at ~12Hz
  useEffect(() => {
    if (!mpConnected || !mpRoomId) return;
    const id = window.setInterval(() => {
      const pose = engineRef.current?.getMultiplayerPose();
      if (pose) {
        mpClientRef.current?.sendPlayerUpdate(pose);
      }
    }, 85);
    return () => window.clearInterval(id);
  }, [mpConnected, mpRoomId]);

  const handleRefreshLobbyInfo = useCallback(() => {
    void mpClientRef.current?.fetchLobbyInfo().then((info) => {
      if (info) setMpLobbyInfo(info);
    });
  }, []);

  const handleJoinMultiplayerRoom = useCallback((roomCode: string) => {
    const pose = engineRef.current?.getMultiplayerPose() ?? {
      x: 0.55,
      y: 0.02,
      z: -0.58,
      yaw: Math.PI,
      mode: 'walk' as const,
      carName: null,
    };
    const curSave = saveRef.current;
    mpClientRef.current?.joinRoom({
      roomId: roomCode,
      name: curSave.playerName || 'SwishaPlayer',
      x: pose.x,
      y: pose.y,
      z: pose.z,
      yaw: pose.yaw,
      mode: pose.mode,
      carName: pose.carName,
      skinColor: curSave.avatar.skinTone,
      hoodieColor: curSave.avatar.hoodieColor,
      hairColor: curSave.avatar.pantsColor || '#1f2937',
    });
  }, []);

  const handleLeaveMultiplayerRoom = useCallback(() => {
    mpClientRef.current?.leaveRoom();
    engineRef.current?.syncRemotePlayers([]);
  }, []);

  const handleEnableVoiceChat = useCallback(() => {
    void mpClientRef.current?.enableVoiceChat();
  }, []);

  const handleStopVoiceChat = useCallback(() => {
    mpClientRef.current?.stopVoiceChat();
  }, []);

  const handleToggleVoiceMic = useCallback(() => {
    mpClientRef.current?.toggleMicMute();
  }, []);

  const handleToggleSpeakerMute = useCallback(() => {
    setSpeakerMuted((prev) => {
      const next = !prev;
      mpClientRef.current?.setSpeakerMuted(next);
      return next;
    });
  }, []);

  const handleSendMultiplayerChat = useCallback((text: string) => {
    mpClientRef.current?.sendChat(text);
    engineRef.current?.showAvatarSpeech(text);
  }, []);

  // Offline / Online listener for 100% offline PWA playability
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Sync browser Fullscreen API state (standard + WebKit)
  useEffect(() => {
    const readFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
      setIsNativeFullscreen(active);
      if (!active) {
        setCinemaFullscreen(false);
      }
      window.dispatchEvent(new Event('resize'));
    };
    document.addEventListener('fullscreenchange', readFs);
    document.addEventListener('webkitfullscreenchange', readFs);
    return () => {
      document.removeEventListener('fullscreenchange', readFs);
      document.removeEventListener('webkitfullscreenchange', readFs);
    };
  }, []);

  const isFullscreenActive = isNativeFullscreen || cinemaFullscreen;

  const enterFullscreen = useCallback(async () => {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    setCinemaFullscreen(true);
    setDockCollapsed(true);
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Embedded iframes or iOS Safari may block native Fullscreen API — cinema full-screen mode stays active!
    }
    window.setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
  }, []);

  const exitFullscreen = useCallback(async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    setCinemaFullscreen(false);
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitFullscreenElement && doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore exit errors
    }
    window.setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (isFullscreenActive) {
      void exitFullscreen();
    } else {
      void enterFullscreen();
    }
  }, [isFullscreenActive, enterFullscreen, exitFullscreen]);

  const { baseClick, basePerSec } = useMemo(
    () => computeHussRates(save.upgrades),
    [save.upgrades]
  );

  const isOverdrive = overdriveEndsAt > nowMs;
  const overdriveTimeLeft = Math.max(0, (overdriveEndsAt - nowMs) / 1000);
  const streakMultiplier = 1 + Math.min(save.streak, 40) * 0.05;
  const overdriveMult = isOverdrive ? 5 : 1;
  const clickGain = Math.max(1, Math.round(baseClick * streakMultiplier * overdriveMult));
  const hussPerSec = Math.round(basePerSec * overdriveMult);
  const rankInfo = useMemo(() => getRankForHuss(save.lifetimeHuss), [save.lifetimeHuss]);

  const activeNpcProfile = useMemo(
    () => CONCERT_NPC_PROFILES.find((n) => n.id === activeNpcId) ?? null,
    [activeNpcId]
  );

  const spawnPopup = useCallback(
    (x: number, y: number, text: string, tone: FloatingPopup['tone'] = 'gold') => {
      const id = popupIdRef.current++;
      setPopups((prev) => [...prev.slice(-14), { id, x, y, text, tone }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 920);
    },
    []
  );

  // Sync audio, music & multi-genre car stereo radio
  useEffect(() => {
    hussAudio.setEnabled(save.soundEnabled);
  }, [save.soundEnabled]);

  useEffect(() => {
    hussAudio.setMusicEnabled(save.musicEnabled);
  }, [save.musicEnabled]);

  useEffect(() => {
    hussAudio.setCarRadio(world.mode === 'drive', save.carRadioStation, save.carRadioOn);
  }, [world.mode, save.carRadioStation, save.carRadioOn]);

  // Persist save reliably on every update AND on page close/hide/background
  useEffect(() => {
    savePersistedState(save);
  }, [save]);

  useEffect(() => {
    const flushSave = () => {
      savePersistedState(saveRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushSave();
        engineRef.current?.clearVirtualControls();
      }
    };
    const onBlur = () => {
      flushSave();
      engineRef.current?.clearVirtualControls();
    };
    window.addEventListener('beforeunload', flushSave);
    window.addEventListener('pagehide', flushSave);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', flushSave);
      window.removeEventListener('pagehide', flushSave);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Clear stuck controls & auto-collapse dock in short landscape mode when walking/driving
  useEffect(() => {
    engineRef.current?.clearVirtualControls();
    if (world.mode !== 'desk' && window.innerHeight <= 540) {
      setDockCollapsed(true);
    }
    if (world.mode !== 'walk') {
      setActiveNpcId(null);
    }
  }, [world.mode]);

  // Core Huss Click handler
  const performHussClick = useCallback(
    (screenX?: number, screenY?: number) => {
      const cur = saveRef.current;
      const rates = computeHussRates(cur.upgrades);
      const overdriveNow = overdriveEndsAtRef.current > Date.now();
      const sMult = 1 + Math.min(cur.streak, 40) * 0.05;
      const gain = Math.max(1, Math.round(rates.baseClick * sMult * (overdriveNow ? 5 : 1)));

      setSave((prev) => {
        const nextStreak = prev.streak + 1;
        return {
          ...prev,
          huss: prev.huss + gain,
          lifetimeHuss: prev.lifetimeHuss + gain,
          totalClicks: prev.totalClicks + 1,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          overdriveCharge: overdriveNow
            ? prev.overdriveCharge
            : Math.min(100, prev.overdriveCharge + 4.5),
        };
      });

      engineRef.current?.triggerHussPulse(overdriveNow ? 7 : 3);
      hussAudio.playHussClick(cur.streak, overdriveNow);

      const fallbackPt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.45,
      };
      const px = screenX ?? fallbackPt.x + (Math.random() - 0.5) * 70;
      const py = screenY ?? fallbackPt.y - 24 + (Math.random() - 0.5) * 30;
      spawnPopup(
        px,
        py,
        overdriveNow ? `HUSS! +${formatHuss(gain)}` : `+${formatHuss(gain)} Coins`,
        'gold'
      );
    },
    [spawnPopup]
  );

  // Pop 3D FOMO Party Drone
  const handleDronePop = useCallback(
    (screenX: number, screenY: number) => {
      const cur = saveRef.current;
      const rates = computeHussRates(cur.upgrades);
      const reward = Math.max(35, Math.round((rates.baseClick * 18 + rates.basePerSec * 4) * 1.5));

      setSave((prev) => ({
        ...prev,
        huss: prev.huss + reward,
        lifetimeHuss: prev.lifetimeHuss + reward,
        dronesPopped: prev.dronesPopped + 1,
        streak: prev.streak + 5,
        bestStreak: Math.max(prev.bestStreak, prev.streak + 5),
        overdriveCharge: Math.min(100, prev.overdriveCharge + 28),
      }));

      hussAudio.playDronePop();
      spawnPopup(screenX, screenY, `NO FOMO! +${formatHuss(reward)} Coins`, 'emerald');
    },
    [spawnPopup]
  );

  // Door Open/Close feedback
  const handleDoorToggled = useCallback(
    (label: string, isOpen: boolean) => {
      hussAudio.playDoorToggle(isOpen);
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      };
      spawnPopup(pt.x, pt.y - 26, `${label} ${isOpen ? 'Opened' : 'Closed'}`, 'cyan');
    },
    [spawnPopup]
  );

  // Club Brawl KO bounty callback
  const handleFighterKo = useCallback(
    (fighterName: string, bountyCoins: number) => {
      hussAudio.playKoFanfare();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss + bountyCoins,
        lifetimeHuss: prev.lifetimeHuss + bountyCoins,
        kosCount: prev.kosCount + 1,
        vibeMeter: Math.min(100, prev.vibeMeter + 12),
      }));
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.36,
      };
      spawnPopup(pt.x, pt.y - 34, `KO ${fighterName}! +${bountyCoins} Coins`, 'gold');
    },
    [spawnPopup]
  );

  const handlePlayerKo = useCallback(
    (reason?: string) => {
      hussAudio.playHitImpact();
      const bill = saveRef.current.huss >= 20 ? 20 : 0;
      if (bill > 0) {
        setSave((prev) => ({
          ...prev,
          huss: Math.max(0, prev.huss - bill),
          energy: 100,
        }));
      }
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.34,
        `${reason || 'WASTED'} · Discharged from Huss Hospital${bill > 0 ? ' (-20c)' : ''}`,
        'rose'
      );
    },
    [spawnPopup]
  );

  const handlePlayerAttackSfx = useCallback((weaponId: WeaponId) => {
    if (weaponId === 'fists') {
      hussAudio.playPunch();
    } else {
      hussAudio.playBlasterShot(weaponId === 'shotgun');
    }
  }, []);

  const handleHitSfx = useCallback(() => {
    hussAudio.playHitImpact();
  }, []);

  const handleCrashSfx = useCallback((intensity: number) => {
    hussAudio.playCrashImpact(intensity);
  }, []);

  const handleExplosionSfx = useCallback(() => {
    hussAudio.playExplosion();
  }, []);

  const handleFireCrackleSfx = useCallback(() => {
    hussAudio.playFireCrackle();
  }, []);

  const handleWastedSfx = useCallback(() => {
    hussAudio.playWastedTone();
  }, []);

  const handleCarAlert = useCallback(
    (message: string, tone: 'gold' | 'rose' | 'cyan' | 'emerald') => {
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.3, message, tone);
    },
    [spawnPopup]
  );

  const handlePickupCollected = useCallback(
    (kind: string, label: string, value: number) => {
      hussAudio.playPickupChime();
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.36,
      };
      if (kind === 'cash' || kind === 'briefcase') {
        setSave((prev) => ({
          ...prev,
          huss: prev.huss + value,
          lifetimeHuss: prev.lifetimeHuss + value,
        }));
        spawnPopup(pt.x, pt.y - 30, `${label}! +${value} Coins`, 'gold');
      } else if (kind === 'burger') {
        setSave((prev) => ({
          ...prev,
          hunger: Math.min(100, prev.hunger + 35),
          energy: Math.min(100, prev.energy + 12),
        }));
        spawnPopup(pt.x, pt.y - 30, `Ate ${label}! +Hunger`, 'emerald');
      } else if (kind === 'medkit') {
        spawnPopup(pt.x, pt.y - 30, `${label}: Full HP Restored!`, 'emerald');
      } else if (kind === 'gas_can') {
        setSave((prev) => ({
          ...prev,
          vehicleFuel: Math.min(100, prev.vehicleFuel + value),
        }));
        spawnPopup(pt.x, pt.y - 30, `${label}: +${value}% Fuel!`, 'cyan');
      } else {
        spawnPopup(pt.x, pt.y - 30, `Picked up ${label}`, 'cyan');
      }
    },
    [spawnPopup]
  );

  const handleEatSfx = useCallback(() => {
    hussAudio.playEatCrunch();
  }, []);

  const handleSplashSfx = useCallback(() => {
    hussAudio.playWaterSplash();
  }, []);

  const handleSleepTick = useCallback((energyGain: number) => {
    setSave((prev) => ({
      ...prev,
      energy: Math.min(100, prev.energy + energyGain),
    }));
  }, []);

  const handleSleepSfx = useCallback(() => {
    hussAudio.playSleepChime();
  }, []);

  const handleClubHussChant = useCallback(() => {
    hussAudio.playHussChant();
    const pt = engineRef.current?.getAvatarScreenPoint() ?? {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.34,
    };
    spawnPopup(pt.x, pt.y - 38, 'HUSS! HUSS! HUSS!', 'gold');
  }, [spawnPopup]);

  const handleCityEventClaimed = useCallback(
    (title: string, rewardCoins: number) => {
      hussAudio.playKoFanfare();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss + rewardCoins,
        lifetimeHuss: prev.lifetimeHuss + rewardCoins,
      }));
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.28,
        `${title} +${rewardCoins} Coins!`,
        'gold'
      );
    },
    [spawnPopup]
  );

  // Open Concert / Party NPC Dialogue
  const handleOpenNpcChat = useCallback((npcId: string) => {
    const profile = CONCERT_NPC_PROFILES.find((n) => n.id === npcId);
    if (!profile) return;
    setPhoneOpen(false);
    setActiveNpcId(profile.id);
    setNpcLastLine(profile.greeting);
    hussAudio.playFomoPing();
    engineRef.current?.showNpcSpeech(profile.id, profile.greeting);
  }, []);

  // Handle HUD + Proximity Music Snapshot from 3D Engine
  const handleHudSnapshot = useCallback((snap: WorldHudSnapshot) => {
    setWorld(snap);
    hussAudio.setZoneMix(snap.festivalProximity, snap.pregameProximity);
    hussAudio.updateCarEngine(snap.mode === 'drive', snap.speedMph / 65);
  }, []);

  const clickHandlerRef = useRef(performHussClick);
  clickHandlerRef.current = performHussClick;
  const droneHandlerRef = useRef(handleDronePop);
  droneHandlerRef.current = handleDronePop;
  const doorHandlerRef = useRef(handleDoorToggled);
  doorHandlerRef.current = handleDoorToggled;
  const npcHandlerRef = useRef(handleOpenNpcChat);
  npcHandlerRef.current = handleOpenNpcChat;
  const koHandlerRef = useRef(handleFighterKo);
  koHandlerRef.current = handleFighterKo;
  const playerKoRef = useRef(handlePlayerKo);
  playerKoRef.current = handlePlayerKo;
  const attackSfxRef = useRef(handlePlayerAttackSfx);
  attackSfxRef.current = handlePlayerAttackSfx;
  const hitSfxRef = useRef(handleHitSfx);
  hitSfxRef.current = handleHitSfx;
  const crashSfxRef = useRef(handleCrashSfx);
  crashSfxRef.current = handleCrashSfx;
  const explosionSfxRef = useRef(handleExplosionSfx);
  explosionSfxRef.current = handleExplosionSfx;
  const fireCrackleSfxRef = useRef(handleFireCrackleSfx);
  fireCrackleSfxRef.current = handleFireCrackleSfx;
  const wastedSfxRef = useRef(handleWastedSfx);
  wastedSfxRef.current = handleWastedSfx;
  const carAlertRef = useRef(handleCarAlert);
  carAlertRef.current = handleCarAlert;
  const pickupHandlerRef = useRef(handlePickupCollected);
  pickupHandlerRef.current = handlePickupCollected;
  const eatSfxRef = useRef(handleEatSfx);
  eatSfxRef.current = handleEatSfx;
  const splashSfxRef = useRef(handleSplashSfx);
  splashSfxRef.current = handleSplashSfx;
  const sleepTickRef = useRef(handleSleepTick);
  sleepTickRef.current = handleSleepTick;
  const sleepSfxRef = useRef(handleSleepSfx);
  sleepSfxRef.current = handleSleepSfx;
  const clubChantRef = useRef(handleClubHussChant);
  clubChantRef.current = handleClubHussChant;
  const cityEventRef = useRef(handleCityEventClaimed);
  cityEventRef.current = handleCityEventClaimed;
  const hudHandlerRef = useRef(handleHudSnapshot);
  hudHandlerRef.current = handleHudSnapshot;

  // Mount Three.js HussSceneEngine once inside isolated ref container
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let engine: HussSceneEngine | null = null;
    try {
      engine = new HussSceneEngine(
        mount,
        saveRef.current.avatar,
        saveRef.current.upgrades,
        saveRef.current.blindsClosed,
        saveRef.current.heldDrink,
        saveRef.current.playerName || 'SwishaPlayer',
        saveRef.current.paidVenues,
        saveRef.current.equippedWeapon,
        saveRef.current.skyTheme,
        {
          onHussClick: (x, y) => clickHandlerRef.current(x, y),
          onDronePop: (x, y) => droneHandlerRef.current(x, y),
          onDoorToggled: (label, isOpen) => doorHandlerRef.current(label, isOpen),
          onNpcClick: (npcId) => npcHandlerRef.current(npcId),
          onFighterKo: (name, bounty) => koHandlerRef.current(name, bounty),
          onPlayerKo: (reason) => playerKoRef.current(reason),
          onPlayerAttackSfx: (w) => attackSfxRef.current(w),
          onHitSfx: () => hitSfxRef.current(),
          onCrashSfx: (intensity) => crashSfxRef.current(intensity),
          onExplosionSfx: () => explosionSfxRef.current(),
          onFireCrackleSfx: () => fireCrackleSfxRef.current(),
          onWastedSfx: () => wastedSfxRef.current(),
          onCarAlert: (message, tone) => carAlertRef.current(message, tone),
          onPickupCollected: (kind, label, value) => pickupHandlerRef.current(kind, label, value),
          onEatSfx: () => eatSfxRef.current(),
          onSplashSfx: () => splashSfxRef.current(),
          onSleepTick: (gain) => sleepTickRef.current(gain),
          onSleepSfx: () => sleepSfxRef.current(),
          onClubHussChant: () => clubChantRef.current(),
          onCityEventClaimed: (title, reward) => cityEventRef.current(title, reward),
          onHudSnapshot: (snap) => hudHandlerRef.current(snap),
          onContextLost: () => setWebglError(true),
          onContextRestored: () => setWebglError(false),
        }
      );
      engineRef.current = engine;
    } catch {
      setWebglError(true);
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
      hussAudio.stopEngine();
    };
  }, []);

  // Sync game save settings into 3D Engine
  useEffect(() => {
    engineRef.current?.syncUpgrades(save.upgrades);
  }, [save.upgrades]);

  useEffect(() => {
    engineRef.current?.syncAvatar(save.avatar);
  }, [save.avatar]);

  useEffect(() => {
    engineRef.current?.setPlayerName(save.playerName || 'SwishaPlayer');
  }, [save.playerName]);

  useEffect(() => {
    engineRef.current?.syncPaidVenues(save.paidVenues);
  }, [save.paidVenues]);

  useEffect(() => {
    engineRef.current?.setBlindsClosed(save.blindsClosed);
  }, [save.blindsClosed]);

  useEffect(() => {
    engineRef.current?.setHeldDrink(save.heldDrink);
  }, [save.heldDrink]);

  useEffect(() => {
    engineRef.current?.setEquippedWeapon(save.equippedWeapon);
  }, [save.equippedWeapon]);

  useEffect(() => {
    engineRef.current?.setSkyTheme(save.skyTheme);
  }, [save.skyTheme]);

  useEffect(() => {
    engineRef.current?.setOverdrive(isOverdrive);
    hussAudio.setOverdrive(isOverdrive);
  }, [isOverdrive]);

  // Sync weather, auto day/night, secret pier vault, saved fuel & custom vehicle paint/glow into 3D Engine
  useEffect(() => {
    engineRef.current?.setWeatherMode(save.weatherMode);
  }, [save.weatherMode]);

  useEffect(() => {
    engineRef.current?.setAutoDayNight(save.autoDayNight);
  }, [save.autoDayNight]);

  useEffect(() => {
    engineRef.current?.setSecretFound(save.secretPierFound);
  }, [save.secretPierFound]);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setVehicleFuel(saveRef.current.vehicleFuel);
    for (const v of VEHICLE_CATALOG) {
      const cust = saveRef.current.vehicleCustom[v.id];
      if (cust) {
        eng.customizeVehicle(v.engineCarIndex, cust.paintHex, cust.glowHex);
      }
    }
  }, [showIntro]);

  // Sync active career mission 3D GPS beacon
  useEffect(() => {
    const job = JOB_CATALOG.find((j) => j.id === save.activeJob);
    if (!job) {
      engineRef.current?.setMissionTarget(null, null);
      return;
    }
    const mission = job.missions[save.activeMissionIdx % job.missions.length];
    const poi = CITY_POIS.find((p) => p.id === mission.targetPoiId);
    if (poi) {
      engineRef.current?.setMissionTarget(poi.x, poi.z, mission.title);
    }
  }, [save.activeJob, save.activeMissionIdx]);

  // Auto-unlock Achievements & award bonus Coins!
  useEffect(() => {
    const checks: Array<{ id: string; met: boolean }> = [
      { id: 'first_job', met: save.jobsCompleted >= 1 },
      { id: 'homeowner', met: save.ownedProperties.length >= 2 },
      { id: 'collector', met: save.ownedVehicles.length >= 2 },
      { id: 'banker', met: save.bankBalance >= 300 },
      { id: 'club_champ', met: save.kosCount >= 3 },
      { id: 'secret_pier', met: save.secretPierFound },
    ];
    const newlyUnlocked = checks.filter(
      (c) => c.met && !save.unlockedAchievements.includes(c.id)
    );
    if (newlyUnlocked.length === 0) return;

    let bonus = 0;
    const titles: string[] = [];
    for (const item of newlyUnlocked) {
      const def = ACHIEVEMENT_CATALOG.find((a) => a.id === item.id);
      if (def) {
        bonus += def.rewardCoins;
        titles.push(def.title);
      }
    }

    hussAudio.playKoFanfare();
    setSave((prev) => ({
      ...prev,
      huss: prev.huss + bonus,
      lifetimeHuss: prev.lifetimeHuss + bonus,
      unlockedAchievements: [
        ...prev.unlockedAchievements,
        ...newlyUnlocked.map((n) => n.id),
      ],
    }));
    spawnPopup(
      window.innerWidth * 0.5,
      window.innerHeight * 0.28,
      `Achievement: ${titles[0]} (+${bonus}c)!`,
      'gold'
    );
  }, [
    save.jobsCompleted,
    save.ownedProperties.length,
    save.ownedVehicles.length,
    save.bankBalance,
    save.kosCount,
    save.secretPierFound,
    save.unlockedAchievements,
    spawnPopup,
  ]);

  // Passive Huss/sec + Property Rent + Gentle Survival Decay + Fuel Save Sync
  useEffect(() => {
    let tickCount = 0;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      tickCount++;

      const cur = saveRef.current;
      const rates = computeHussRates(cur.upgrades);
      const propertyRentPerSec = PROPERTY_CATALOG.reduce(
        (sum, p) => (cur.ownedProperties.includes(p.id) ? sum + p.passiveRent : sum),
        0
      );
      const inPartyZone =
        (worldRef.current.zone === 'ama2kfest' && cur.paidVenues.ama2kfest) ||
        (worldRef.current.zone === 'pregame' && cur.paidVenues.pregame);

      const mult = overdriveEndsAtRef.current > now ? 5 : 1;
      const passiveDelta = (rates.basePerSec * mult + propertyRentPerSec) / 10;
      const partyBonus = inPartyZone ? 0.35 : 0;
      const syncNeeds = tickCount % 20 === 0 && !showIntro;

      if (passiveDelta > 0 || partyBonus > 0 || syncNeeds) {
        const liveFuel = engineRef.current?.getVehicleFuel() ?? cur.vehicleFuel;
        setSave((prev) => ({
          ...prev,
          huss: prev.huss + passiveDelta + partyBonus,
          lifetimeHuss: prev.lifetimeHuss + passiveDelta + partyBonus,
          vibeMeter: inPartyZone ? Math.min(100, prev.vibeMeter + 0.15) : prev.vibeMeter,
          hunger: syncNeeds ? Math.max(15, prev.hunger - 0.18) : prev.hunger,
          thirst: syncNeeds ? Math.max(15, prev.thirst - 0.24) : prev.thirst,
          energy: syncNeeds ? Math.max(15, prev.energy - 0.14) : prev.energy,
          vehicleFuel: syncNeeds ? Math.round(liveFuel) : prev.vehicleFuel,
        }));
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [showIntro]);

  // Quiet, less frequent incoming texts -> delivered ONLY to Pocket Phone
  useEffect(() => {
    if (showIntro) return;
    const spawnInterval = window.setInterval(() => {
      setActiveInvite((existing) => {
        if (existing) return existing;
        const cur = saveRef.current;
        const rates = computeHussRates(cur.upgrades);
        const tpl =
          FOMO_INVITE_TEMPLATES[Math.floor(Math.random() * FOMO_INVITE_TEMPLATES.length)];
        const durationMs = 24000;
        const rewardHuss = Math.max(
          25,
          Math.round(rates.baseClick * 14 + rates.basePerSec * 3.5 + 15)
        );
        hussAudio.playFomoPing();
        setChatMessages((prev) => [
          ...prev.slice(-24),
          {
            id: `in-${Date.now()}`,
            sender: tpl.sender,
            location: tpl.location,
            text: tpl.message,
            fromMe: false,
            timestamp: Date.now(),
          },
        ]);
        setUnreadTexts((u) => u + 1);
        return {
          id: `${Date.now()}`,
          sender: tpl.sender,
          location: tpl.location,
          message: tpl.message,
          durationMs,
          expiresAt: Date.now() + durationMs,
          rewardHuss,
        };
      });
    }, 72000);

    return () => window.clearInterval(spawnInterval);
  }, [showIntro]);

  useEffect(() => {
    if (!activeInvite) return;
    if (nowMs >= activeInvite.expiresAt) {
      setActiveInvite(null);
    }
  }, [activeInvite, nowMs]);

  const appendMyReplyAndFriendResponse = useCallback(
    (replyText: string, targetSender?: string, targetLoc?: 'Pregame' | 'Ama2kFest') => {
      hussAudio.playTextSent();
      engineRef.current?.showAvatarSpeech(replyText);

      setChatMessages((prev) => [
        ...prev.slice(-24),
        {
          id: `me-${Date.now()}`,
          sender: saveRef.current.playerName || 'You',
          location: 'You',
          text: replyText,
          fromMe: true,
          timestamp: Date.now(),
        },
      ]);

      setSave((prev) => ({
        ...prev,
        messagesReplied: prev.messagesReplied + 1,
      }));

      window.setTimeout(() => {
        const lower = replyText.toLowerCase();
        const playerLabel = saveRef.current.playerName || 'bro';
        let friendReply =
          FRIEND_AUTO_RESPONSES[Math.floor(Math.random() * FRIEND_AUTO_RESPONSES.length)];
        if (lower.includes('huss') || lower.includes('lock') || lower.includes('stay') || lower.includes('home')) {
          friendReply = {
            sender: targetSender ?? 'JayBlox99',
            location: targetLoc ?? 'Pregame',
            reply: `Respect the grind ${playerLabel}, stack coins and pull up to the club later!`,
          };
        } else if (lower.includes('omw') || lower.includes('pull') || lower.includes('car') || lower.includes('drive')) {
          friendReply = {
            sender: targetSender ?? 'DJ_NoSleep',
            location: targetLoc ?? 'Ama2kFest',
            reply: `LETSS GOOO ${playerLabel}! Park in the East Lot & blast Amapiano!`,
          };
        } else if (lower.includes('drink') || lower.includes('cup') || lower.includes('swisha')) {
          friendReply = {
            sender: targetSender ?? 'MiaStuds',
            location: targetLoc ?? 'Pregame',
            reply: 'Swisha VIP Punch heals +45 HP at the club bar!',
          };
        }

        hussAudio.playFomoPing();
        setChatMessages((prev) => [
          ...prev.slice(-24),
          {
            id: `fr-${Date.now()}`,
            sender: friendReply.sender,
            location: friendReply.location,
            text: friendReply.reply,
            fromMe: false,
            timestamp: Date.now(),
          },
        ]);
      }, 1200);
    },
    []
  );

  const handleReplyToInvite = useCallback(
    (replyText: string, intent: 'stay_huss' | 'pull_up' | 'drink' | 'custom') => {
      if (!activeInvite) return;
      const invite = activeInvite;
      setActiveInvite(null);
      appendMyReplyAndFriendResponse(replyText, invite.sender, invite.location);

      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.38,
      };

      if (intent === 'stay_huss' || intent === 'custom') {
        const reward =
          intent === 'stay_huss' ? invite.rewardHuss : Math.round(invite.rewardHuss * 0.75);
        hussAudio.playRejectWin();
        engineRef.current?.triggerRejectCelebration();
        setSave((prev) => {
          const nextStreak = prev.streak + 5;
          return {
            ...prev,
            huss: prev.huss + reward,
            lifetimeHuss: prev.lifetimeHuss + reward,
            invitesRejected: prev.invitesRejected + 1,
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            overdriveCharge: Math.min(100, prev.overdriveCharge + 20),
          };
        });
        spawnPopup(pt.x, pt.y - 28, `REPLIED! +${formatHuss(reward)} Coins`, 'emerald');
      } else if (intent === 'pull_up') {
        setPhoneOpen(false);
        hussAudio.playCarDoor();
        engineRef.current?.enterCar(0);
        spawnPopup(pt.x, pt.y - 28, `DRIVING TO ${invite.location.toUpperCase()}!`, 'cyan');
      } else if (intent === 'drink') {
        setSave((prev) => ({
          ...prev,
          vibeMeter: Math.min(100, prev.vibeMeter + 14),
        }));
        spawnPopup(pt.x, pt.y - 28, '+14% CLUB VIBE!', 'cyan');
      }
    },
    [activeInvite, appendMyReplyAndFriendResponse, spawnPopup]
  );

  // Talk to Concert / Club NPC handlers
  const handleSelectNpcReply = useCallback(
    (replyIdx: number) => {
      const npc = CONCERT_NPC_PROFILES.find((n) => n.id === activeNpcId);
      if (!npc) return;
      const choice = npc.replies[replyIdx];
      if (!choice) return;

      hussAudio.playTextSent();
      engineRef.current?.showAvatarSpeech(choice.playerText);
      setNpcLastLine(choice.npcResponse);
      engineRef.current?.showNpcSpeech(npc.id, choice.npcResponse);

      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.4,
      };

      setSave((prev) => ({
        ...prev,
        huss: prev.huss + (choice.coinTip ?? 0),
        lifetimeHuss: prev.lifetimeHuss + (choice.coinTip ?? 0),
        vibeMeter: Math.min(100, prev.vibeMeter + choice.vibeBonus),
        messagesReplied: prev.messagesReplied + 1,
      }));

      if (choice.coinTip) {
        hussAudio.playRejectWin();
        spawnPopup(pt.x, pt.y - 28, `+${choice.coinTip} Coins · +${choice.vibeBonus}% Vibe`, 'emerald');
      } else {
        spawnPopup(pt.x, pt.y - 28, `+${choice.vibeBonus}% Club Vibe!`, 'cyan');
      }
    },
    [activeNpcId, spawnPopup]
  );

  const handleSendNpcCustom = useCallback(
    (text: string) => {
      const npc = CONCERT_NPC_PROFILES.find((n) => n.id === activeNpcId);
      if (!npc) return;

      hussAudio.playTextSent();
      engineRef.current?.showAvatarSpeech(text);

      const lower = text.toLowerCase();
      const playerName = saveRef.current.playerName || 'friend';
      let reply = `Ayeee ${playerName}, loving the energy inside ${
        npc.venue === 'ama2kfest' ? 'Ama2k Club' : 'Pregame Club'
      }!`;
      if (lower.includes('amapiano') || lower.includes('yanos') || lower.includes('log')) {
        reply = 'AMAPIANO TO THE WORLD!! Log drums rattling the whole club tonight!';
      } else if (lower.includes('fight') || lower.includes('brawl') || lower.includes('shoot')) {
        reply = 'Wild club brawl tonight!! Tap SHOOT or PUNCH and watch your HP!';
      } else if (lower.includes('drink') || lower.includes('bar') || lower.includes('cup')) {
        reply = 'Hit the inside club bar — cold drinks restore your HP right away!';
      } else if (lower.includes('car') || lower.includes('park')) {
        reply = 'Plenty of parking spots in the West, East, and Downtown Plaza lots!';
      }

      setNpcLastLine(reply);
      engineRef.current?.showNpcSpeech(npc.id, reply);
      setSave((prev) => ({
        ...prev,
        vibeMeter: Math.min(100, prev.vibeMeter + 10),
        messagesReplied: prev.messagesReplied + 1,
      }));
    },
    [activeNpcId]
  );

  const handleSelectMusicStation = useCallback(
    (station: MusicGenreId) => {
      const def = MUSIC_STATIONS.find((s) => s.id === station);
      setSave((prev) => ({
        ...prev,
        carRadioStation: station,
        carRadioOn: true,
        musicEnabled: true,
      }));
      hussAudio.unlock();
      hussAudio.setFestivalGenre(station);
      hussAudio.setCarRadio(worldRef.current.mode === 'drive', station, true);

      if (def) {
        const pt = engineRef.current?.getAvatarScreenPoint() ?? {
          x: window.innerWidth * 0.5,
          y: window.innerHeight * 0.38,
        };
        spawnPopup(pt.x, pt.y - 32, `Playing ${def.genre} · ${def.stationName}`, 'cyan');
      }
    },
    [spawnPopup]
  );

  const handleRequestDjGenre = useCallback(
    (genre: MusicGenreId) => {
      const def = MUSIC_STATIONS.find((s) => s.id === genre);
      handleSelectMusicStation(genre);
      if (activeNpcId && def) {
        const line = `Switching the club deck to ${def.genre} (${def.bpm} BPM) right now! Let's go!!`;
        setNpcLastLine(line);
        engineRef.current?.showNpcSpeech(activeNpcId, line);
      }
    },
    [activeNpcId, handleSelectMusicStation]
  );

  // Unlock / Equip Club Combat Weapons
  const handleBuyOrEquipWeapon = useCallback(
    (weaponId: WeaponId) => {
      const def = WEAPON_CATALOG.find((w) => w.id === weaponId);
      if (!def) return;
      const cur = saveRef.current;
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.4,
      };

      if (cur.unlockedWeapons.includes(weaponId)) {
        setSave((prev) => ({ ...prev, equippedWeapon: weaponId }));
        engineRef.current?.setEquippedWeapon(weaponId);
        spawnPopup(pt.x, pt.y - 28, `Equipped ${def.name}`, 'cyan');
        return;
      }

      if (cur.huss < def.cost) {
        const needed = Math.ceil(def.cost - cur.huss);
        spawnPopup(pt.x, pt.y - 28, `Need ${formatHuss(needed)} more Coins for ${def.name}`, 'rose');
        return;
      }

      hussAudio.playUpgrade();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - def.cost,
        unlockedWeapons: [...prev.unlockedWeapons, weaponId],
        equippedWeapon: weaponId,
      }));
      engineRef.current?.setEquippedWeapon(weaponId);
      spawnPopup(pt.x, pt.y - 28, `Unlocked ${def.name}! -${def.cost} Coins`, 'emerald');
    },
    [spawnPopup]
  );

  const handleCycleWeapon = useCallback(() => {
    const unlocked = saveRef.current.unlockedWeapons;
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(saveRef.current.equippedWeapon);
    const nextWeapon = unlocked[(idx + 1) % unlocked.length];
    const def = WEAPON_CATALOG.find((w) => w.id === nextWeapon);
    setSave((prev) => ({ ...prev, equippedWeapon: nextWeapon }));
    engineRef.current?.setEquippedWeapon(nextWeapon);
    if (def) {
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.4,
      };
      spawnPopup(pt.x, pt.y - 28, `Weapon: ${def.name}`, 'cyan');
    }
  }, [spawnPopup]);

  const handleToggleBrawl = useCallback(() => {
    const nowOn = engineRef.current?.toggleClubBrawl();
    const pt = engineRef.current?.getAvatarScreenPoint() ?? {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.38,
    };
    spawnPopup(
      pt.x,
      pt.y - 30,
      nowOn ? 'CLUB BRAWL STARTED!!' : 'Club Brawl Calmed Down',
      nowOn ? 'rose' : 'emerald'
    );
  }, [spawnPopup]);

  const handleSelectSkyTheme = useCallback(
    (theme: SkyTheme) => {
      setSave((prev) => ({ ...prev, skyTheme: theme }));
      engineRef.current?.setSkyTheme(theme);
    },
    []
  );

  // Pay Huss Coins for Pregame Club or Ama2k Super-Club entry
  const handlePayVenue = useCallback(
    (venue: PaidVenueId): boolean => {
      const fee = VENUE_ENTRY_FEES[venue];
      const cur = saveRef.current;
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.4,
      };

      if (cur.paidVenues[venue]) {
        engineRef.current?.warpToLocation(venue);
        return true;
      }

      if (cur.huss < fee.cost) {
        const needed = Math.ceil(fee.cost - cur.huss);
        spawnPopup(pt.x, pt.y - 32, `Need ${formatHuss(needed)} more Coins! Grind at desk`, 'rose');
        return false;
      }

      const nextPaid = { ...cur.paidVenues, [venue]: true };
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - fee.cost,
        paidVenues: { ...prev.paidVenues, [venue]: true },
      }));
      engineRef.current?.syncPaidVenues(nextPaid);
      hussAudio.playUpgrade();
      engineRef.current?.showAvatarSpeech(`Paid ${fee.cost} Coins · ${fee.name}!`);
      spawnPopup(pt.x, pt.y - 32, `${fee.name} Paid! -${fee.cost} Coins`, 'emerald');
      return true;
    },
    [spawnPopup]
  );

  // Quick-travel warp (enforces paid club entry fees)
  const handleWarp = useCallback(
    (dest: WarpDestination) => {
      if (dest === 'pregame' || dest === 'ama2kfest') {
        if (!saveRef.current.paidVenues[dest]) {
          const paidNow = handlePayVenue(dest);
          if (!paidNow) return;
        }
      }
      engineRef.current?.warpToLocation(dest);
    },
    [handlePayVenue]
  );

  // Buy a drink with Huss Coins (also heals HP!)
  const handleGrabDrink = useCallback(
    (drinkId: Exclude<DrinkId, 'none'>) => {
      const def = DRINK_CATALOG.find((d) => d.id === drinkId);
      if (!def) return;
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      };

      if (saveRef.current.huss < def.cost) {
        const needed = Math.ceil(def.cost - saveRef.current.huss);
        spawnPopup(pt.x, pt.y - 30, `Need ${formatHuss(needed)} more Coins for ${def.name}`, 'rose');
        return;
      }

      hussAudio.playDrinkSip();
      engineRef.current?.setHeldDrink(drinkId);
      engineRef.current?.triggerSipAnimation(def.sipLine);
      engineRef.current?.healPlayer(def.healHp);

      setSave((prev) => ({
        ...prev,
        huss: prev.huss - def.cost,
        heldDrink: drinkId,
        drinkSipsLeft: Math.max(1, def.sipsPerCup - 1),
        drinksHad: prev.drinksHad + 1,
        vibeMeter: Math.min(100, prev.vibeMeter + def.vibeBoost),
      }));

      spawnPopup(pt.x, pt.y - 30, `${def.name} · +${def.healHp} HP`, 'cyan');
    },
    [spawnPopup]
  );

  const handleSipDrink = useCallback(() => {
    const cur = saveRef.current;
    if (cur.heldDrink === 'none' || cur.drinkSipsLeft <= 0) {
      const fallbackDrink: Exclude<DrinkId, 'none'> =
        worldRef.current.zone === 'pregame'
          ? 'pregame_cup'
          : worldRef.current.zone === 'home'
            ? 'espresso_cup'
            : 'swisha_punch';
      handleGrabDrink(fallbackDrink);
      return;
    }

    const def = DRINK_CATALOG.find((d) => d.id === cur.heldDrink);
    if (!def) return;

    const remaining = cur.drinkSipsLeft - 1;
    hussAudio.playDrinkSip();
    engineRef.current?.triggerSipAnimation(remaining > 0 ? def.sipLine : 'Finished my cup!');
    engineRef.current?.healPlayer(Math.round(def.healHp * 0.6));

    setSave((prev) => ({
      ...prev,
      drinksHad: prev.drinksHad + 1,
      drinkSipsLeft: remaining,
      heldDrink: remaining > 0 ? prev.heldDrink : 'none',
      vibeMeter: Math.min(100, prev.vibeMeter + Math.round(def.vibeBoost * 0.45)),
    }));

    const pt = engineRef.current?.getAvatarScreenPoint() ?? {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.42,
    };
    spawnPopup(
      pt.x,
      pt.y - 30,
      remaining > 0 ? `Sip +HP (${remaining} left)` : `Finished ${def.name}!`,
      'cyan'
    );
  }, [handleGrabDrink, spawnPopup]);

  const handleActivateOverdrive = useCallback(() => {
    if (saveRef.current.overdriveCharge < 100 || overdriveEndsAtRef.current > Date.now()) {
      return;
    }
    setSave((prev) => ({ ...prev, overdriveCharge: 0 }));
    setOverdriveEndsAt(Date.now() + 12000);
    if (worldRef.current.mode === 'desk') setActivePreset('hero');
    hussAudio.playUpgrade();
    spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'HUSS OVERDRIVE 5×!', 'gold');
  }, [spawnPopup]);

  const handleBuyUpgrade = useCallback(
    (upgradeId: string) => {
      const def = UPGRADE_CATALOG.find((u) => u.id === upgradeId);
      if (!def) return;
      const curLvl = saveRef.current.upgrades[upgradeId] ?? 0;
      if (curLvl >= def.maxLevel) return;
      const cost = getUpgradeCost(def, curLvl);
      if (saveRef.current.huss < cost) return;

      setSave((prev) => ({
        ...prev,
        huss: prev.huss - cost,
        upgrades: {
          ...prev.upgrades,
          [upgradeId]: curLvl + 1,
        },
      }));
      hussAudio.playUpgrade();
      engineRef.current?.triggerHussPulse(8);
      const pt = engineRef.current?.getAvatarScreenPoint() ?? {
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.42,
      };
      spawnPopup(pt.x, pt.y - 36, `${def.name} Lv ${curLvl + 1}`, 'emerald');
    },
    [spawnPopup]
  );

  const handleEnterCar = useCallback((carIdx?: number) => {
    if (engineRef.current?.enterCar(carIdx)) {
      setDockCollapsed(true);
      hussAudio.playCarDoor();
      hussAudio.setCarRadio(true, saveRef.current.carRadioStation, saveRef.current.carRadioOn);
    }
  }, []);

  const handleExitCar = useCallback(() => {
    if (engineRef.current?.exitCar()) {
      hussAudio.playCarDoor();
      hussAudio.setCarRadio(false, saveRef.current.carRadioStation, saveRef.current.carRadioOn);
    }
  }, []);

  const handleToggleNearestDoor = useCallback(() => {
    engineRef.current?.toggleNearestDoor();
  }, []);

  const handleVirtualControl = useCallback((key: VirtualControlKey, active: boolean) => {
    engineRef.current?.setVirtualControl(key, active);
  }, []);

  const handleAnalogChange = useCallback((x: number, y: number) => {
    engineRef.current?.setAnalogVector(x, y);
  }, []);

  const handleHoldFire = useCallback((active: boolean) => {
    engineRef.current?.setHoldingFire(active);
  }, []);

  // === CITY-LIFE ROLEPLAY HANDLERS ===
  const handleFastTravelPoi = useCallback(
    (poi: CityPoi) => {
      if (poi.id === 'home') {
        engineRef.current?.sitAtDesk();
        return;
      }
      if (poi.id === 'pregame' || poi.id === 'ama2kfest') {
        handleWarp(poi.id);
        return;
      }
      engineRef.current?.warpToCoords(poi.x, poi.z);
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Arrived at ${poi.name}`, 'cyan');
    },
    [handleWarp, spawnPopup]
  );

  const handleSetGpsPoi = useCallback(
    (poi: CityPoi) => {
      engineRef.current?.setMissionTarget(poi.x, poi.z, poi.name);
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `GPS Set: ${poi.name}`, 'gold');
    },
    [spawnPopup]
  );

  const handleSelectJob = useCallback(
    (jobId: JobId) => {
      const def = JOB_CATALOG.find((j) => j.id === jobId);
      if (!def) return;
      hussAudio.playUpgrade();
      setSave((prev) => ({ ...prev, activeJob: jobId, activeMissionIdx: 0 }));
      engineRef.current?.showAvatarSpeech(`On Duty: ${def.title}!`);
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.35, `Career Started: ${def.title}`, 'emerald');
    },
    [spawnPopup]
  );

  const handleCompleteActiveMission = useCallback(() => {
    const cur = saveRef.current;
    const job = JOB_CATALOG.find((j) => j.id === cur.activeJob);
    if (!job) return;
    const mission = job.missions[cur.activeMissionIdx % job.missions.length];
    const levelBonus = Math.floor((cur.jobXp[job.id] ?? 0) / 100) * 15;
    const totalPay = mission.rewardCoins + levelBonus;

    hussAudio.playKoFanfare();
    setSave((prev) => ({
      ...prev,
      huss: prev.huss + totalPay,
      lifetimeHuss: prev.lifetimeHuss + totalPay,
      jobsCompleted: prev.jobsCompleted + 1,
      activeMissionIdx: (prev.activeMissionIdx + 1) % job.missions.length,
      jobXp: { ...prev.jobXp, [job.id]: (prev.jobXp[job.id] ?? 0) + mission.xpGain },
      energy: Math.max(15, prev.energy - 8),
      bankHistory: [
        {
          id: `sal-${Date.now()}`,
          label: `${job.title}: ${mission.title}`,
          amount: totalPay,
          type: 'salary',
          timestamp: Date.now(),
        },
        ...prev.bankHistory.slice(0, 19),
      ],
    }));
    engineRef.current?.showAvatarSpeech(`Shift Complete! +${totalPay} Coins!`);
    spawnPopup(
      window.innerWidth * 0.5,
      window.innerHeight * 0.34,
      `Mission Complete! +${totalPay} Coins`,
      'emerald'
    );
  }, [spawnPopup]);

  const handleBuyOrDriveVehicle = useCallback(
    (vehicleId: VehicleId) => {
      const def = VEHICLE_CATALOG.find((v) => v.id === vehicleId);
      if (!def) return;
      const cur = saveRef.current;
      const owned = cur.ownedVehicles.includes(vehicleId);

      if (!owned) {
        if (cur.huss < def.price) {
          spawnPopup(
            window.innerWidth * 0.5,
            window.innerHeight * 0.36,
            `Need ${formatHuss(def.price - cur.huss)} more Coins`,
            'rose'
          );
          return;
        }
        hussAudio.playUpgrade();
        setSave((prev) => ({
          ...prev,
          huss: prev.huss - def.price,
          ownedVehicles: [...prev.ownedVehicles, vehicleId],
          activeVehicleId: vehicleId,
          vehicleFuel: 100,
        }));
        engineRef.current?.setVehicleFuel(100);
        spawnPopup(
          window.innerWidth * 0.5,
          window.innerHeight * 0.36,
          `Purchased ${def.name}!`,
          'emerald'
        );
        return;
      }

      setSave((prev) => ({ ...prev, activeVehicleId: vehicleId }));
      const cust = cur.vehicleCustom[vehicleId];
      if (cust) {
        engineRef.current?.customizeVehicle(def.engineCarIndex, cust.paintHex, cust.glowHex);
      }
      if (engineRef.current?.spawnAndDriveVehicle(def.engineCarIndex)) {
        setDockCollapsed(true);
        hussAudio.playCarDoor();
        hussAudio.setCarRadio(true, cur.carRadioStation, cur.carRadioOn);
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Driving ${def.name}`, 'cyan');
      }
    },
    [spawnPopup]
  );

  const handleCustomizeVehicle = useCallback(
    (vehicleId: VehicleId, paintHex: string, glowHex: string) => {
      const def = VEHICLE_CATALOG.find((v) => v.id === vehicleId);
      if (!def) return;
      setSave((prev) => ({
        ...prev,
        vehicleCustom: {
          ...prev.vehicleCustom,
          [vehicleId]: { paintHex, glowHex },
        },
      }));
      engineRef.current?.customizeVehicle(def.engineCarIndex, paintHex, glowHex);
      hussAudio.playHussClick(2, false);
    },
    []
  );

  const handleRefuelVehicle = useCallback(() => {
    const curFuel = Math.round(engineRef.current?.getVehicleFuel() ?? saveRef.current.vehicleFuel);
    const carDamaged = worldRef.current.carHp < 99;
    if (curFuel >= 99 && !carDamaged) {
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.34, 'Tank is already 100% Full!', 'cyan');
      return;
    }
    const fuelMissing = Math.max(0, 100 - curFuel);
    const baseCost = Math.min(20, Math.max(carDamaged ? 10 : 5, Math.ceil(fuelMissing * 0.25)));
    const actualCost = saveRef.current.huss >= baseCost ? baseCost : Math.floor(saveRef.current.huss);

    if (actualCost > 0) {
      setSave((prev) => ({ ...prev, huss: Math.max(0, prev.huss - actualCost), vehicleFuel: 100 }));
    } else {
      setSave((prev) => ({ ...prev, vehicleFuel: 100 }));
    }

    hussAudio.playFuelPump();
    if (worldRef.current.atGasStation) {
      engineRef.current?.startRefuelAtGasStation();
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.34,
        `Refueling Car to 100%${actualCost > 0 ? ` (-${actualCost}c)` : ' (Free Top-Up)'}`,
        'emerald'
      );
    } else {
      engineRef.current?.setVehicleFuel(100);
      engineRef.current?.repairVehicle();
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.34,
        `Tank Full & Repaired 100%!${actualCost > 0 ? ` -${actualCost}c` : ''}`,
        'emerald'
      );
    }
  }, [spawnPopup]);

  const handleBuyOrSelectProperty = useCallback(
    (propertyId: PropertyId) => {
      const prop = PROPERTY_CATALOG.find((p) => p.id === propertyId);
      if (!prop) return;
      const cur = saveRef.current;
      if (cur.ownedProperties.includes(propertyId)) {
        setSave((prev) => ({ ...prev, activePropertyId: propertyId }));
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Active Home: ${prop.name}`, 'cyan');
        return;
      }
      if (cur.huss < prop.price) {
        spawnPopup(
          window.innerWidth * 0.5,
          window.innerHeight * 0.36,
          `Need ${formatHuss(prop.price - cur.huss)} more Coins`,
          'rose'
        );
        return;
      }
      hussAudio.playKoFanfare();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - prop.price,
        ownedProperties: [...prev.ownedProperties, propertyId],
        activePropertyId: propertyId,
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Bought ${prop.name}!`, 'emerald');
    },
    [spawnPopup]
  );

  const handleApplyDecor = useCallback(
    (decorId: DecorThemeId) => {
      const def = DECOR_THEMES.find((d) => d.id === decorId);
      if (!def) return;
      const cur = saveRef.current;
      if (cur.unlockedDecor.includes(decorId)) {
        setSave((prev) => ({ ...prev, homeDecor: decorId }));
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Decor: ${def.name}`, 'cyan');
        return;
      }
      if (cur.huss < def.cost) {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Need ${def.cost} Coins`, 'rose');
        return;
      }
      hussAudio.playUpgrade();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - def.cost,
        unlockedDecor: [...prev.unlockedDecor, decorId],
        homeDecor: decorId,
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Unlocked ${def.name}!`, 'emerald');
    },
    [spawnPopup]
  );

  const handleRestAtHome = useCallback(() => {
    setSave((prev) => ({ ...prev, energy: 100, hunger: Math.max(prev.hunger, 80), thirst: Math.max(prev.thirst, 80) }));
    engineRef.current?.healPlayer(100);
    hussAudio.playRejectWin();
    spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'Rested! 100% Energy & HP', 'emerald');
  }, [spawnPopup]);

  const handleHostHouseParty = useCallback(
    (propertyId: PropertyId) => {
      const prop = PROPERTY_CATALOG.find((p) => p.id === propertyId);
      if (!prop) return;
      hussAudio.playKoFanfare();
      setSave((prev) => ({
        ...prev,
        activePartyProperty: propertyId,
        vibeMeter: Math.min(100, prev.vibeMeter + 25),
      }));
      engineRef.current?.triggerClubChant();
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.34,
        `House Party at ${prop.name}! HUSS! HUSS! HUSS!`,
        'gold'
      );
    },
    [spawnPopup]
  );

  const handleBankDeposit = useCallback(
    (amount: number) => {
      const amt = Math.min(Math.floor(saveRef.current.huss), Math.max(0, Math.floor(amount)));
      if (amt <= 0) {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'No cash in wallet to deposit', 'rose');
        return;
      }
      hussAudio.playUpgrade();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - amt,
        bankBalance: prev.bankBalance + amt,
        bankHistory: [
          { id: `dep-${Date.now()}`, label: 'ATM Cash Deposit', amount: amt, type: 'deposit', timestamp: Date.now() },
          ...prev.bankHistory.slice(0, 19),
        ],
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Deposited +${formatHuss(amt)}c`, 'emerald');
    },
    [spawnPopup]
  );

  const handleBankWithdraw = useCallback(
    (amount: number) => {
      const amt = Math.min(Math.floor(saveRef.current.bankBalance), Math.max(0, Math.floor(amount)));
      if (amt <= 0) {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'Bank balance is empty', 'rose');
        return;
      }
      hussAudio.playUpgrade();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss + amt,
        bankBalance: prev.bankBalance - amt,
        bankHistory: [
          { id: `wdr-${Date.now()}`, label: 'ATM Cash Withdrawal', amount: amt, type: 'withdraw', timestamp: Date.now() },
          ...prev.bankHistory.slice(0, 19),
        ],
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Withdrew ${formatHuss(amt)}c`, 'cyan');
    },
    [spawnPopup]
  );

  const handleSecureTransfer = useCallback(
    (recipientName: string, amount: number) => {
      const amt = Math.max(10, Math.floor(amount));
      const cur = saveRef.current;
      if (cur.bankBalance + cur.huss < amt) {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'Insufficient funds for transfer', 'rose');
        return;
      }
      const fromBank = Math.min(cur.bankBalance, amt);
      const fromWallet = amt - fromBank;
      hussAudio.playTextSent();
      setSave((prev) => ({
        ...prev,
        bankBalance: prev.bankBalance - fromBank,
        huss: prev.huss - fromWallet,
        vibeMeter: Math.min(100, prev.vibeMeter + 12),
        bankHistory: [
          {
            id: `tx-${Date.now()}`,
            label: `Verified Transfer to ${recipientName}`,
            amount: amt,
            type: 'transfer',
            timestamp: Date.now(),
          },
          ...prev.bankHistory.slice(0, 19),
        ],
      }));
      spawnPopup(
        window.innerWidth * 0.5,
        window.innerHeight * 0.35,
        `Sent ${formatHuss(amt)}c to ${recipientName}!`,
        'emerald'
      );
    },
    [spawnPopup]
  );

  const handleBuyInventoryItem = useCallback(
    (itemId: InventoryItemId) => {
      const def = INVENTORY_CATALOG.find((i) => i.id === itemId);
      if (!def) return;
      if (saveRef.current.huss < def.cost) {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Need ${def.cost} Coins`, 'rose');
        return;
      }
      hussAudio.playUpgrade();
      setSave((prev) => ({
        ...prev,
        huss: prev.huss - def.cost,
        inventory: { ...prev.inventory, [itemId]: (prev.inventory[itemId] ?? 0) + 1 },
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `Bought ${def.name}`, 'cyan');
    },
    [spawnPopup]
  );

  const handleUseInventoryItem = useCallback(
    (itemId: InventoryItemId) => {
      const def = INVENTORY_CATALOG.find((i) => i.id === itemId);
      const qty = saveRef.current.inventory[itemId] ?? 0;
      if (!def || qty <= 0) return;

      if (def.hungerRestore > 0) {
        engineRef.current?.triggerEatAnimation(def.name);
      } else {
        hussAudio.playDrinkSip();
        engineRef.current?.showAvatarSpeech(`Used ${def.name}!`);
      }
      if (def.hpRestore > 0) {
        engineRef.current?.healPlayer(def.hpRestore);
      }
      if (def.fuelRestore > 0) {
        const nextFuel = Math.min(100, (engineRef.current?.getVehicleFuel() ?? 50) + def.fuelRestore);
        engineRef.current?.setVehicleFuel(nextFuel);
      }
      setSave((prev) => ({
        ...prev,
        hunger: Math.min(100, prev.hunger + def.hungerRestore),
        thirst: Math.min(100, prev.thirst + def.thirstRestore),
        energy: Math.min(100, prev.energy + def.energyRestore),
        vehicleFuel:
          def.fuelRestore > 0
            ? Math.min(100, prev.vehicleFuel + def.fuelRestore)
            : prev.vehicleFuel,
        inventory: { ...prev.inventory, [itemId]: Math.max(0, qty - 1) },
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, `${def.name}: ${def.summary}`, 'emerald');
    },
    [spawnPopup]
  );

  const handleQuickEat = useCallback(() => {
    const inv = saveRef.current.inventory;
    const foodIds: InventoryItemId[] = ['swisha_burger', 'street_tacos', 'energy_bowl'];
    const available = foodIds.find((id) => (inv[id] ?? 0) > 0);
    if (available) {
      handleUseInventoryItem(available);
      return;
    }
    engineRef.current?.triggerEatAnimation('Street Burger');
    setSave((prev) => ({
      ...prev,
      hunger: Math.min(100, prev.hunger + 30),
      energy: Math.min(100, prev.energy + 12),
    }));
    spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'Eating Huss Burger · +30 Hunger!', 'emerald');
  }, [handleUseInventoryItem, spawnPopup]);

  const handleToggleSleep = useCallback(() => {
    if (worldRef.current.isSleeping) {
      engineRef.current?.wakeUp();
    } else {
      engineRef.current?.startSleep();
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.36, 'Sleeping · Restoring Energy & HP', 'cyan');
    }
  }, [spawnPopup]);

  const handleTriggerClubChant = useCallback(() => {
    engineRef.current?.triggerClubChant();
  }, []);

  const handleClaimDailyReward = useCallback(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    if (saveRef.current.lastDailyClaimDay === todayKey) return;
    const reward = 150 + saveRef.current.dailyStreak * 25;
    hussAudio.playKoFanfare();
    setSave((prev) => ({
      ...prev,
      huss: prev.huss + reward,
      lifetimeHuss: prev.lifetimeHuss + reward,
      lastDailyClaimDay: todayKey,
      dailyStreak: prev.dailyStreak + 1,
      bankHistory: [
        {
          id: `day-${Date.now()}`,
          label: `Daily Streak Reward (Day ${prev.dailyStreak + 1})`,
          amount: reward,
          type: 'reward',
          timestamp: Date.now(),
        },
        ...prev.bankHistory.slice(0, 19),
      ],
    }));
    spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.32, `Daily Chest: +${reward} Coins!`, 'gold');
  }, [spawnPopup]);

  const handleClaimSecretPier = useCallback(() => {
    if (saveRef.current.secretPierFound) return;
    hussAudio.playKoFanfare();
    engineRef.current?.setSecretFound(true);
    setSave((prev) => ({
      ...prev,
      huss: prev.huss + 500,
      lifetimeHuss: prev.lifetimeHuss + 500,
      secretPierFound: true,
    }));
    engineRef.current?.showAvatarSpeech('FOUND THE SECRET GOLDEN SWISHA VAULT!!');
    spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.3, 'SECRET VAULT! +500 Coins!', 'gold');
  }, [spawnPopup]);

  const handleNearbyInteract = useCallback(() => {
    const prompt = worldRef.current.nearbyPrompt;
    if (!prompt) {
      if (worldRef.current.nearbyNpc) {
        handleOpenNpcChat(worldRef.current.nearbyNpc.id);
        return;
      }
      if (worldRef.current.nearbyDoor) {
        engineRef.current?.toggleNearestDoor();
      }
      return;
    }
    if (prompt.type === 'city_event') {
      engineRef.current?.claimActiveCityEvent();
    } else if (prompt.type === 'pickup_item') {
      engineRef.current?.pickupNearestItem(prompt.pickupId);
    } else if (prompt.type === 'sleep_bed') {
      engineRef.current?.startSleep(prompt.bedX, prompt.bedZ);
    } else if (prompt.type === 'secret_vault') {
      handleClaimSecretPier();
    } else if (prompt.type === 'job_mission') {
      handleCompleteActiveMission();
    } else if (prompt.type === 'gas_refuel') {
      handleRefuelVehicle();
    } else if (prompt.type === 'bank_atm') {
      setHubTab('bank');
    } else if (prompt.type === 'dealership') {
      setHubTab('vehicles');
    } else if (prompt.type === 'bistro_food') {
      engineRef.current?.triggerEatAnimation('Huss Bistro Burger');
      setSave((prev) => ({
        ...prev,
        hunger: Math.min(100, prev.hunger + 40),
        energy: Math.min(100, prev.energy + 20),
      }));
      spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.35, 'Bistro Meal Served! +40 Hunger', 'emerald');
    } else if (prompt.type === 'hospital_heal') {
      if (saveRef.current.huss >= 15) {
        setSave((prev) => ({ ...prev, huss: prev.huss - 15, energy: 100 }));
        engineRef.current?.healPlayer(100);
        hussAudio.playRejectWin();
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.35, 'Hospital Checkup: Full HP & Energy!', 'emerald');
      } else {
        spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.35, 'Need 15 Coins for Hospital Checkup', 'rose');
      }
    } else if (prompt.type === 'talk_npc' && prompt.npcId) {
      handleOpenNpcChat(prompt.npcId);
    } else if (prompt.type === 'pay_pregame') {
      handlePayVenue('pregame');
    } else if (prompt.type === 'pay_festival') {
      handlePayVenue('ama2kfest');
    } else if (prompt.type === 'desk') {
      engineRef.current?.sitAtDesk();
    } else if (prompt.type === 'drink_festival') {
      handleGrabDrink('swisha_punch');
    } else if (prompt.type === 'drink_pregame') {
      handleGrabDrink('pregame_cup');
    } else if (prompt.type === 'drink_home') {
      handleGrabDrink('espresso_cup');
    } else if (prompt.type === 'car') {
      handleEnterCar(prompt.carIndex);
    } else if (prompt.type === 'dance_floor') {
      engineRef.current?.toggleDance();
    }
  }, [
    handleClaimSecretPier,
    handleCompleteActiveMission,
    handleRefuelVehicle,
    handleOpenNpcChat,
    handlePayVenue,
    handleGrabDrink,
    handleEnterCar,
    spawnPopup,
  ]);

  const handleTogglePhone = useCallback(() => {
    setPhoneOpen((open) => {
      const next = !open;
      if (next) {
        setUnreadTexts(0);
        setActiveNpcId(null);
      }
      return next;
    });
  }, []);

  const handleStartGame = useCallback(
    (chosenName: string) => {
      const cleanName = chosenName.trim().slice(0, 18) || 'SwishaPlayer';
      setSave((prev) => {
        const next = { ...prev, playerName: cleanName };
        savePersistedState(next);
        return next;
      });
      setShowIntro(false);
      void enterFullscreen();
      hussAudio.unlock();
      hussAudio.setFestivalGenre(saveRef.current.carRadioStation);
      engineRef.current?.setPlayerName(cleanName);
      engineRef.current?.showAvatarSpeech(`Welcome to HUSS TOWN, ${cleanName}!`);
    },
    [enterFullscreen]
  );

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (showIntro) return;

      if (e.code === 'Escape') {
        setActiveNpcId(null);
        setPhoneOpen(false);
        setHubTab(null);
        return;
      }
      if (e.code === 'KeyM') {
        setHubTab((cur) => (cur === 'map' ? null : 'map'));
        return;
      }

      const mode = worldRef.current.mode;

      if (e.code === 'Space' && mode === 'desk') {
        e.preventDefault();
        performHussClick();
      } else if (e.code === 'KeyJ' && mode === 'walk') {
        engineRef.current?.triggerPlayerAttack();
      } else if (e.code === 'KeyT' && mode === 'walk') {
        handleCycleWeapon();
      } else if (e.code === 'KeyV' && mode !== 'desk') {
        const nextView = engineRef.current?.cycleCameraView();
        if (nextView) {
          const label =
            nextView === 'first'
              ? '1st Person Camera'
              : nextView === 'second'
                ? '2nd Person Camera'
                : '3rd Person Camera';
          spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.25, label, 'cyan');
        }
      } else if (e.code === 'KeyC' && mode !== 'desk') {
        engineRef.current?.resetCameraLook();
      } else if (e.code === 'KeyQ' && mode === 'desk') {
        handleActivateOverdrive();
      } else if (e.code === 'KeyO') {
        handleToggleNearestDoor();
      } else if (e.code === 'KeyE') {
        if (worldRef.current.nearbyPrompt) {
          handleNearbyInteract();
        } else if (worldRef.current.nearbyNpc) {
          handleOpenNpcChat(worldRef.current.nearbyNpc.id);
        } else if (worldRef.current.nearbyDoor) {
          handleToggleNearestDoor();
        }
      } else if (e.code === 'KeyF' && e.shiftKey) {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.code === 'KeyF') {
        if (mode === 'drive') {
          handleExitCar();
        } else {
          handleEnterCar(worldRef.current.nearbyPrompt?.carIndex);
        }
      } else if (e.code === 'KeyR') {
        handleSipDrink();
      } else if (e.code === 'KeyG') {
        engineRef.current?.toggleDance();
      } else if (e.code === 'KeyP') {
        handleTogglePhone();
      } else if (e.code === 'KeyB' && mode === 'drive') {
        hussAudio.playHorn();
      } else if (e.code === 'KeyH') {
        setDockCollapsed((c) => !c);
      } else if (mode === 'desk') {
        if (e.key === '1') {
          setActivePreset('desk');
          engineRef.current?.setCameraPreset('desk');
        } else if (e.key === '2') {
          setActivePreset('window');
          engineRef.current?.setCameraPreset('window');
        } else if (e.key === '3') {
          setActivePreset('town');
          engineRef.current?.setCameraPreset('town');
        } else if (e.key === '4') {
          setActivePreset('hero');
          engineRef.current?.setCameraPreset('hero');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showIntro,
    performHussClick,
    handleCycleWeapon,
    handleActivateOverdrive,
    handleToggleNearestDoor,
    handleNearbyInteract,
    handleOpenNpcChat,
    handleEnterCar,
    handleExitCar,
    handleSipDrink,
    handleTogglePhone,
    handleToggleFullscreen,
  ]);

  const displayPlayerName = save.playerName || 'SwishaPlayer';

  return (
    <div className="fixed inset-0 w-[100dvw] h-[100dvh] overflow-hidden bg-[#0b1120] select-none">
      {/* Isolated WebGL 3D Canvas — Edge-to-Edge Full Screen */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* SWISHA Start Screen with Official Crown Hustler Icon & Character Name Picker */}
      {showIntro && (
        <SwishaIntroScreen
          initialName={save.playerName}
          savedCoins={save.huss}
          onStart={handleStartGame}
        />
      )}

      {/* HUSS TOWN Modern City Roleplay Hub Modal */}
      {!showIntro && hubTab && (
        <CityHubModal
          initialTab={hubTab}
          save={save}
          world={world}
          onClose={() => setHubTab(null)}
          onFastTravelPoi={handleFastTravelPoi}
          onSetGpsPoi={handleSetGpsPoi}
          onSelectJob={handleSelectJob}
          onCompleteActiveMission={handleCompleteActiveMission}
          onBuyOrDriveVehicle={handleBuyOrDriveVehicle}
          onCustomizeVehicle={handleCustomizeVehicle}
          onRefuelVehicle={handleRefuelVehicle}
          onBuyOrSelectProperty={handleBuyOrSelectProperty}
          onApplyDecor={handleApplyDecor}
          onRestAtHome={handleRestAtHome}
          onHostHouseParty={handleHostHouseParty}
          onBankDeposit={handleBankDeposit}
          onBankWithdraw={handleBankWithdraw}
          onSecureTransfer={handleSecureTransfer}
          onBuyInventoryItem={handleBuyInventoryItem}
          onUseInventoryItem={handleUseInventoryItem}
          onTriggerEmote={(emote: EmoteId) => engineRef.current?.setEmote(emote)}
          onClaimDailyReward={handleClaimDailyReward}
          onSetWeather={(mode: WeatherMode) => setSave((prev) => ({ ...prev, weatherMode: mode }))}
          onToggleAutoDayNight={() =>
            setSave((prev) => ({ ...prev, autoDayNight: !prev.autoDayNight }))
          }
        />
      )}

      {/* Game Settings & Full Control Customization Modal */}
      {!showIntro && settingsOpen && (
        <SettingsModal
          layout={controlLayout}
          cameraView={world.cameraView}
          musicEnabled={save.musicEnabled}
          soundEnabled={save.soundEnabled}
          carRadioOn={save.carRadioOn}
          autoDayNight={save.autoDayNight}
          weatherMode={save.weatherMode}
          canLiveDrag={world.mode !== 'desk'}
          onUpdateLayout={handleUpdateControlLayout}
          onStartLiveDrag={() => {
            setSettingsOpen(false);
            setEditingControlLayout(true);
          }}
          onSelectCameraView={(view: CameraViewMode) => {
            engineRef.current?.setCameraView(view);
          }}
          onToggleMusic={() => setSave((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))}
          onToggleSound={() => setSave((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          onToggleCarRadio={() => setSave((prev) => ({ ...prev, carRadioOn: !prev.carRadioOn }))}
          onToggleAutoDayNight={() =>
            setSave((prev) => ({ ...prev, autoDayNight: !prev.autoDayNight }))
          }
          onSelectWeather={(mode: WeatherMode) =>
            setSave((prev) => ({ ...prev, weatherMode: mode }))
          }
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* Same-WiFi Multiplayer & Live WebRTC Voice Chat Modal */}
      {!showIntro && multiplayerOpen && (
        <MultiplayerModal
          connected={mpConnected}
          roomId={mpRoomId}
          playerName={displayPlayerName}
          remotePlayers={mpRemotePlayers}
          chatMessages={mpChatMessages}
          voiceEnabled={voiceEnabled}
          micMuted={micMuted}
          speakerMuted={speakerMuted}
          speakingSelf={speakingSelf}
          voiceError={voiceError}
          lobbyInfo={mpLobbyInfo}
          onRefreshLobby={handleRefreshLobbyInfo}
          onJoinRoom={handleJoinMultiplayerRoom}
          onLeaveRoom={handleLeaveMultiplayerRoom}
          onEnableVoice={handleEnableVoiceChat}
          onStopVoice={handleStopVoiceChat}
          onToggleMicMute={handleToggleVoiceMic}
          onToggleSpeakerMute={handleToggleSpeakerMute}
          onSendChat={handleSendMultiplayerChat}
          onClose={() => setMultiplayerOpen(false)}
        />
      )}

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0b1120] p-6 text-center">
          <h2 className="font-display text-2xl font-bold text-amber-400">
            3D Viewport Unavailable
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            WebGL context paused or unsupported. You can still grind Coins and check your phone
            using the controls below.
          </p>
        </div>
      )}

      {/* Minimal Top HUD Bar — sleek floating strip in Full Screen mode */}
      <header
        className={`pointer-events-none fixed top-0 inset-x-0 z-20 flex items-center justify-between gap-2 sm:gap-3 safe-header landscape-header transition-colors ${
          isFullscreenActive
            ? 'py-1.5 bg-gradient-to-b from-[#0b1120]/80 via-[#0b1120]/45 to-transparent'
            : 'py-2 bg-[#0b1120]/92 border-b border-white/10'
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 min-w-0 shrink-0">
          <span className="font-display text-xs sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap">
            HUSS TOWN
          </span>
          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">·</span>
          <span className="text-xs font-semibold text-amber-300 truncate max-w-[90px] sm:max-w-[125px] hidden sm:inline">
            {displayPlayerName}
          </span>
          {!isOnline && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-bold text-emerald-300 whitespace-nowrap">
              <WifiOff className="w-3 h-3" />
              Offline
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-slate-300 overflow-hidden">
          <div className="whitespace-nowrap shrink-0">
            <span className="font-mono-num font-bold text-amber-400 text-xs sm:text-base">
              {formatHuss(save.huss)}
            </span>{' '}
            <span className="text-slate-400">Coins</span>
          </div>

          {world.mode === 'walk' && (
            <>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <div className="inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <Heart
                  className={`w-3.5 h-3.5 ${
                    world.playerHp <= 35 ? 'text-rose-400 fill-rose-400' : 'text-emerald-400 fill-emerald-400'
                  }`}
                />
                <span
                  className={`font-mono-num text-xs font-bold ${
                    world.playerHp <= 35 ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  {world.playerHp}
                </span>
              </div>
            </>
          )}

          <span aria-hidden="true" className="text-slate-600 hidden sm:inline">·</span>
          <div className="font-mono-num text-slate-200 whitespace-nowrap shrink-0 hidden sm:block">
            +{formatHuss(hussPerSec)}/s
          </div>
          <span aria-hidden="true" className="text-slate-600 hidden md:inline">·</span>
          <div className="text-slate-200 font-medium whitespace-nowrap shrink-0 hidden md:block">
            {ZONE_LABELS[world.zone]}
          </div>
          <span aria-hidden="true" className="text-slate-600 hidden lg:inline">·</span>
          <div className="text-slate-400 truncate hidden lg:block">
            {rankInfo.current.title} · KOs {save.kosCount}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setHubTab('map')}
            title="Open HUSS TOWN City Hub & Map (M)"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>City Hub</span>
          </button>

          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={handleTogglePhone}
            aria-label="Open Huss Town Phone Texts"
            className={`relative inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              phoneOpen
                ? 'bg-amber-400 text-slate-950'
                : unreadTexts > 0 || activeInvite
                  ? 'bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30'
                  : 'text-slate-200 bg-slate-800/90 hover:bg-slate-700'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Phone</span>
            {(unreadTexts > 0 || activeInvite) && !phoneOpen && (
              <span className="font-mono-num text-[10px] font-extrabold px-1 rounded bg-amber-400 text-slate-950">
                {Math.max(1, unreadTexts)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSave((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))}
            className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              save.musicEnabled
                ? 'text-amber-300 bg-slate-800/90 hover:bg-slate-700'
                : 'text-slate-400 bg-slate-900 hover:bg-slate-800'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{save.musicEnabled ? 'Music' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSave((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/90 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {save.soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{save.soundEnabled ? 'SFX' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMultiplayerOpen(true)}
            title="Same-WiFi Multiplayer & Live Voice Chat"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-extrabold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mpConnected && mpRoomId
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'bg-sky-500/20 border border-sky-400/50 text-sky-200 hover:bg-sky-500/30'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {mpConnected && mpRoomId ? `WiFi (${mpRemotePlayers.length + 1})` : 'Multiplayer'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Game Settings & Controls"
            aria-label="Open Settings"
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-bold text-slate-200 bg-slate-800/90 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden md:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreenActive ? 'Exit Full Screen (Shift+F)' : 'Play Full Screen (Shift+F)'}
            aria-label={isFullscreenActive ? 'Exit Full Screen' : 'Enter Full Screen'}
            className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFullscreenActive
                ? 'bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/35'
                : 'text-slate-200 bg-slate-800/90 hover:bg-slate-700'
            }`}
          >
            {isFullscreenActive ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{isFullscreenActive ? 'Exit Full' : 'Full Screen'}</span>
          </button>
        </div>
      </header>

      {/* Live Huss Town Mini-Map Radar (when roaming or driving) */}
      {!showIntro && world.mode !== 'desk' && !activeNpcProfile && !hubTab && (
        <MiniMapRadar
          minimap={world.minimap}
          zone={world.zone}
          brawlActive={world.brawlActive}
          onOpenFullMap={() => setHubTab('map')}
        />
      )}

      {/* Pocket Phone Drawer */}
      {!showIntro && phoneOpen && (
        <PocketPhoneDrawer
          playerName={displayPlayerName}
          messages={chatMessages}
          activeInvite={activeInvite}
          nowMs={nowMs}
          onReplyInvite={handleReplyToInvite}
          onSendChatText={(txt) => appendMyReplyAndFriendResponse(txt)}
          onClose={() => setPhoneOpen(false)}
        />
      )}

      {/* Concert / Club NPC Dialogue Modal */}
      {!showIntro && activeNpcProfile && (
        <ConcertChatModal
          npc={activeNpcProfile}
          lastLine={npcLastLine || activeNpcProfile.greeting}
          activeGenre={save.carRadioStation}
          onSelectReply={handleSelectNpcReply}
          onSendCustom={handleSendNpcCustom}
          onRequestGenre={handleRequestDjGenre}
          onClose={() => setActiveNpcId(null)}
        />
      )}

      {/* Contextual 3D Proximity Action Prompt (works in Walk AND Drive at Gas Stations / Events / Missions) */}
      {!showIntro &&
        !activeNpcProfile &&
        world.nearbyPrompt &&
        (world.mode !== 'drive' ||
          world.nearbyPrompt.type === 'gas_refuel' ||
          world.nearbyPrompt.type === 'city_event' ||
          world.nearbyPrompt.type === 'job_mission') && (
          <div className="pointer-events-none fixed top-12 sm:top-14 left-1/2 -translate-x-1/2 z-20">
            <button
              type="button"
              onClick={handleNearbyInteract}
              className={`pointer-events-auto px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap cursor-pointer shadow-xl ${
                world.nearbyPrompt.type === 'gas_refuel'
                  ? 'bg-emerald-950/95 border-emerald-400/70 text-emerald-300 hover:bg-emerald-900'
                  : 'bg-[#0d121f]/95 border-amber-400/50 text-amber-300 hover:bg-slate-800'
              }`}
            >
              Press [{world.nearbyPrompt.keyHint}] — {world.nearbyPrompt.label}
            </button>
          </div>
        )}

      {/* Live City Event GPS Badge (when roaming/driving and no conflicting top prompt) */}
      {!showIntro &&
        !activeNpcProfile &&
        !hubTab &&
        world.mode !== 'desk' &&
        world.activeEventTitle &&
        world.activeEventCoords &&
        (!world.nearbyPrompt || world.mode === 'drive' && world.nearbyPrompt.type !== 'gas_refuel' && world.nearbyPrompt.type !== 'city_event') && (
          <div className="pointer-events-none fixed top-12 sm:top-14 left-1/2 -translate-x-1/2 z-15">
            <button
              type="button"
              onClick={() => {
                if (!world.activeEventCoords) return;
                engineRef.current?.setMissionTarget(
                  world.activeEventCoords.x,
                  world.activeEventCoords.z,
                  world.activeEventTitle || 'City Event'
                );
                spawnPopup(
                  window.innerWidth * 0.5,
                  window.innerHeight * 0.28,
                  `GPS Guided to ${world.activeEventTitle}`,
                  'gold'
                );
              }}
              className="pointer-events-auto px-3 py-1 rounded-lg bg-[#0d121f]/92 border border-emerald-400/50 text-[11px] font-extrabold text-emerald-300 hover:bg-slate-800 cursor-pointer shadow-lg whitespace-nowrap"
            >
              LIVE EVENT: {world.activeEventTitle} · Tap for GPS
            </button>
          </div>
        )}

      {/* Floating Popups */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        {popups.map((p) => (
          <div
            key={p.id}
            className={`animate-float-huss fixed font-display font-extrabold text-sm sm:text-xl tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
              p.tone === 'emerald'
                ? 'text-emerald-400'
                : p.tone === 'rose'
                  ? 'text-rose-400'
                  : p.tone === 'cyan'
                    ? 'text-sky-400'
                    : 'text-amber-400'
            }`}
            style={{ left: p.x, top: p.y }}
          >
            {p.text}
          </div>
        ))}
      </div>

      {/* Bleeding & Burning Screen-Edge Vignette (no backdrop-filter over WebGL) */}
      {!showIntro && (world.playerBleeding || world.playerBurning) && !world.playerDead && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-15 transition-opacity duration-200"
          style={{
            boxShadow: world.playerBurning
              ? 'inset 0 0 85px 24px rgba(249, 115, 22, 0.52), inset 0 0 38px 10px rgba(220, 38, 38, 0.45)'
              : 'inset 0 0 76px 20px rgba(220, 38, 38, 0.45)',
          }}
        />
      )}

      {/* Dramatic WASTED / Critical Injury Overlay during Hospital Respawn */}
      {!showIntro && world.playerDead && (
        <div className="pointer-events-none fixed inset-0 z-35 flex flex-col items-center justify-center bg-[#190408]/68 px-6 text-center">
          <div className="px-7 py-5 rounded-2xl bg-[#0d1018]/92 border-2 border-rose-500/75 shadow-2xl max-w-md">
            <div className="font-display text-4xl sm:text-6xl font-black tracking-[0.16em] text-rose-500 drop-shadow-[0_4px_16px_rgba(244,63,94,0.55)]">
              WASTED
            </div>
            <p className="mt-2 font-display text-sm sm:text-base font-bold text-white">
              {world.deathReason || 'Critical Injury'}
            </p>
            <p className="mt-1.5 text-xs font-semibold text-amber-300">
              Ambulance rushing you to Huss City Hospital...
            </p>
          </div>
        </div>
      )}

      {/* On-Screen Analog Stick, 360° Camera, Club Combat, Doors, Refueling & Life Controls */}
      {!showIntro && world.mode !== 'desk' && !activeNpcProfile && !world.playerDead && (
        <OnScreenControls
          world={world}
          dockCollapsed={dockCollapsed}
          carRadioStation={save.carRadioStation}
          carRadioOn={save.carRadioOn}
          equippedWeapon={save.equippedWeapon}
          inPartyOrClub={
            world.zone === 'pregame' ||
            world.zone === 'ama2kfest' ||
            Boolean(save.activePartyProperty)
          }
          controlLayout={controlLayout}
          editingLayout={editingControlLayout}
          voiceEnabled={voiceEnabled}
          micMuted={micMuted}
          speakingSelf={speakingSelf}
          onUpdateControlLayout={handleUpdateControlLayout}
          onSetEditingLayout={setEditingControlLayout}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleVoiceMic={handleToggleVoiceMic}
          onAnalogChange={handleAnalogChange}
          onVirtualControl={handleVirtualControl}
          onHoldFire={handleHoldFire}
          onCycleWeapon={handleCycleWeapon}
          onToggleBrawl={handleToggleBrawl}
          onResetCameraLook={() => engineRef.current?.resetCameraLook()}
          onCycleCameraZoom={() => engineRef.current?.cycleCameraZoom()}
          onCycleCameraView={() => {
            const nextView = engineRef.current?.cycleCameraView();
            if (nextView) {
              const label =
                nextView === 'first'
                  ? '1st Person Camera'
                  : nextView === 'second'
                    ? '2nd Person Camera'
                    : '3rd Person Camera';
              spawnPopup(window.innerWidth * 0.5, window.innerHeight * 0.25, label, 'cyan');
            }
          }}
          onToggleDoor={handleToggleNearestDoor}
          onTalkNpc={handleOpenNpcChat}
          onInteract={handleNearbyInteract}
          onEnterCar={() => handleEnterCar(world.nearbyPrompt?.carIndex)}
          onExitCar={handleExitCar}
          onRefuelCar={handleRefuelVehicle}
          onQuickEat={handleQuickEat}
          onToggleSleep={handleToggleSleep}
          onDropProp={() => engineRef.current?.dropCarriedProp()}
          onClubChant={handleTriggerClubChant}
          onHonkHorn={() => hussAudio.playHorn()}
          onToggleDance={() => engineRef.current?.toggleDance()}
          onSelectCarStation={handleSelectMusicStation}
          onToggleCarRadio={() =>
            setSave((prev) => ({ ...prev, carRadioOn: !prev.carRadioOn }))
          }
        />
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {!showIntro && !activeNpcProfile && (
        <BottomDock
          save={save}
          world={world}
          unreadTexts={unreadTexts}
          clickGain={clickGain}
          hussPerSec={hussPerSec}
          streakMultiplier={streakMultiplier}
          overdriveTimeLeft={overdriveTimeLeft}
          activePreset={activePreset}
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          onOpenPhone={handleTogglePhone}
          onOpenHub={(t) => setHubTab(t)}
          onHussClick={() => performHussClick()}
          onActivateOverdrive={handleActivateOverdrive}
          onStandUp={() => engineRef.current?.standUpFromDesk()}
          onSitAtDesk={() => engineRef.current?.sitAtDesk()}
          onToggleDoor={handleToggleNearestDoor}
          onTalkNpc={handleOpenNpcChat}
          onEnterCar={handleEnterCar}
          onExitCar={handleExitCar}
          onHonkHorn={() => hussAudio.playHorn()}
          onToggleDance={() => engineRef.current?.toggleDance()}
          onPayVenue={handlePayVenue}
          onGrabDrink={handleGrabDrink}
          onSipDrink={handleSipDrink}
          onBuyOrEquipWeapon={handleBuyOrEquipWeapon}
          onToggleBrawl={handleToggleBrawl}
          onSelectSkyTheme={handleSelectSkyTheme}
          onWarp={handleWarp}
          onSelectMusicStation={handleSelectMusicStation}
          onToggleCarRadio={() =>
            setSave((prev) => ({ ...prev, carRadioOn: !prev.carRadioOn }))
          }
          onBuyUpgrade={handleBuyUpgrade}
          onUpdateAvatar={(patch: Partial<AvatarConfig>) =>
            setSave((prev) => ({ ...prev, avatar: { ...prev.avatar, ...patch } }))
          }
          onUpdateName={(name) => setSave((prev) => ({ ...prev, playerName: name }))}
          onSelectCamera={(preset) => {
            setActivePreset(preset);
            engineRef.current?.setCameraPreset(preset);
          }}
          onToggleBlinds={() => setSave((prev) => ({ ...prev, blindsClosed: !prev.blindsClosed }))}
          onToggleMusic={() => setSave((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))}
          onResetSave={() => {
            clearPersistedState();
            setSave(DEFAULT_SAVE_STATE);
            setOverdriveEndsAt(0);
            setActiveInvite(null);
            setActiveNpcId(null);
            setPhoneOpen(false);
            setChatMessages(INITIAL_CHAT_MESSAGES);
            engineRef.current?.syncPaidVenues(DEFAULT_SAVE_STATE.paidVenues);
            engineRef.current?.setEquippedWeapon(DEFAULT_SAVE_STATE.equippedWeapon);
            engineRef.current?.setSkyTheme(DEFAULT_SAVE_STATE.skyTheme);
            engineRef.current?.setPlayerName('SwishaPlayer');
            engineRef.current?.sitAtDesk();
          }}
        />
      )}
    </div>
  );
}
