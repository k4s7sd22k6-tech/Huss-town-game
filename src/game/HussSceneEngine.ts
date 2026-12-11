import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AvatarConfig,
  CameraPreset,
  CameraViewMode,
  DrinkId,
  NearbyPrompt,
  PaidVenueId,
  PlayerMode,
  SkyTheme,
  TownZone,
  VENUE_ENTRY_FEES,
  VirtualControlKey,
  WEAPON_CATALOG,
  WeaponId,
  WorldHudSnapshot,
} from './types';
import {
  ClubFighterRig,
  createBloxTown,
  createFomoDrone,
  createHustleRoom,
  createPlayerRobloxAvatar,
  DoorRig,
  FomoDroneRig,
  PlayerAvatarRig,
  TownAnimatedRefs,
  UpgradeMeshMap,
} from './robloxModels';
import { CityDistrictRefs, createCityDistricts, WorldPickupKind } from './cityDistricts';
import type { EmoteId, WeatherMode } from './citySystems';
import type { RemotePlayerState } from './multiplayerClient';
import { createSpeechBubbleTexture } from './textures';

export interface EngineCallbacks {
  onHussClick: (screenX: number, screenY: number) => void;
  onDronePop: (screenX: number, screenY: number) => void;
  onDoorToggled: (label: string, isOpen: boolean) => void;
  onNpcClick: (npcId: string) => void;
  onFighterKo: (fighterName: string, bountyCoins: number) => void;
  onPlayerKo: (reason?: string) => void;
  onPlayerAttackSfx: (weaponId: WeaponId) => void;
  onHitSfx: () => void;
  onCrashSfx: (intensity: number) => void;
  onExplosionSfx: () => void;
  onFireCrackleSfx: () => void;
  onWastedSfx: () => void;
  onCarAlert: (message: string, tone: 'rose' | 'gold' | 'emerald' | 'cyan') => void;
  onPickupCollected?: (kind: WorldPickupKind, label: string, value: number) => void;
  onEatSfx?: () => void;
  onSplashSfx?: () => void;
  onSleepTick?: (energyGain: number) => void;
  onSleepSfx?: () => void;
  onClubHussChant?: () => void;
  onCityEventClaimed?: (title: string, rewardCoins: number) => void;
  onHudSnapshot: (snap: WorldHudSnapshot) => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

interface CoinParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

interface ProjectileBolt {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  fromPlayer: boolean;
  ownerTeam: 'player' | 'red' | 'cyan';
  ownerId: string;
  damage: number;
}

interface FxParticle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  growRate: number;
  baseScale: number;
  kind: 'blood' | 'fire' | 'smoke' | 'spark' | 'splash';
}

interface BloodPuddle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  targetScale: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
}

interface CarPhysState {
  hp: number;
  maxHp: number;
  burning: boolean;
  burnTimer: number;
  wrecked: boolean;
  wreckTimer: number;
  velX: number;
  velZ: number;
  smokeAcc: number;
  crashCooldown: number;
  origPaintHex: number | null;
}

interface TrafficCrashState {
  hp: number;
  burning: boolean;
  wrecked: boolean;
  burnTimer: number;
  respawnTimer: number;
  velX: number;
  velZ: number;
  spinVel: number;
  hitActive: boolean;
  smokeAcc: number;
  origLaneZ: number;
}

interface NpcPhysState {
  hp: number;
  knockedDown: boolean;
  dead: boolean;
  timer: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotZ: number;
  rotVelX: number;
  rotVelZ: number;
  bleedAcc: number;
  burnTimer: number;
  homeX: number;
  homeZ: number;
}

export type WarpDestination =
  | 'home'
  | 'pregame'
  | 'ama2kfest'
  | 'plaza'
  | 'parking_west'
  | 'parking_east'
  | 'parking_plaza';

const CAMERA_PRESETS: Record<CameraPreset, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  desk: {
    pos: new THREE.Vector3(3.9, 3.65, 5.4),
    target: new THREE.Vector3(0.45, 1.5, -2.1),
  },
  window: {
    pos: new THREE.Vector3(0.4, 2.8, 1.85),
    target: new THREE.Vector3(0.4, 2.0, -16.0),
  },
  town: {
    pos: new THREE.Vector3(28.0, 22.0, 18.0),
    target: new THREE.Vector3(0.0, 1.8, -36.0),
  },
  hero: {
    pos: new THREE.Vector3(-2.15, 2.75, 2.85),
    target: new THREE.Vector3(0.55, 1.75, -1.05),
  },
};

const DESK_SEAT_POS = new THREE.Vector3(0.55, 0.02, -0.58);
const PREGAME_CENTER = new THREE.Vector3(-27.0, 0, -35.0);
const PREGAME_BAR_POS = new THREE.Vector3(-16.5, 0, -33.8);
const FESTIVAL_CENTER = new THREE.Vector3(27.0, 0, -36.5);
const FESTIVAL_BAR_POS = new THREE.Vector3(38.4, 0, -34.5);

// Non-enterable solid city buildings [minX, maxX, minZ, maxZ]
const CITY_SOLID_BUILDINGS: ReadonlyArray<readonly [number, number, number, number]> = [
  [72.0, 96.5, -111.0, -96.5],  // Huss Hills Mansion
  [-6.5, 6.5, -36.5, -26.5],    // Central Park Fountain Plaza
  [23.2, 36.8, -110.8, -99.2],  // East Hero Blue-Glass HUSS TOWN Tower
  [-36.8, -23.2, -110.8, -99.2],// West Hero Blue-Glass HUSS TOWN Tower
  [-30.8, -19.2, -3.5, 5.9],    // South Cafe
  [19.2, 30.8, -3.5, 5.9],      // Arcade 2K
];

// Walk-inside accessible civic & commercial buildings: [cx, cz, width, depth, doorWidth]
// Front (+Z) doorway is WIDE OPEN for walking avatars while back/left/right walls stay solid!
const ACCESSIBLE_BUILDINGS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [-69, -73.5, 18, 13, 6.2], // Police HQ
  [69, -73.5, 20, 14, 6.4],  // City General Hospital
  [-27, -74, 22, 15, 10.5],  // Huss Motors Dealership
  [27, -74, 20, 13, 6.4],    // Huss National Bank
  [0, -104, 30, 14, 9.6],    // Huss Mall & Bistro
  [-58, -104, 18, 12, 8.8],  // Fire Station 01
  [58, -104, 22, 12, 6.4],   // Huss High School
];

// Solid building collision rectangles for cars [minX, maxX, minZ, maxZ] (cars cannot drive inside hallways)
const CAR_BUILDING_COLLIDERS: ReadonlyArray<readonly [number, number, number, number]> = [
  [-6.2, 6.2, -5.0, 5.0],       // Expanded Home Studio Loft
  [-40.6, -13.4, -48.6, -21.4], // Expanded Pregame Nightclub
  [12.4, 41.6, -51.6, -21.4],   // Expanded Ama2k Super-Club
  [-78.5, -59.5, -80.5, -66.5], // Police HQ
  [58.5, 79.5, -81.0, -66.0],   // City Hospital
  [-38.5, -15.5, -82.0, -66.0], // Huss Motors Dealership
  [16.5, 37.5, -81.0, -67.0],   // Huss National Bank
  [-15.5, 15.5, -111.5, -96.5], // Huss Mall & Bistro
  [-67.5, -48.5, -110.5, -97.5],// Fire Station 01
  [46.5, 69.5, -110.5, -97.5],  // Huss High School
  [-44.5, -23.5, 19.8, 30.2],   // Sunset Beach Villa
  ...CITY_SOLID_BUILDINGS,
];

// Solid 3D interior & exterior world objects [minX, maxX, minZ, maxZ, topY, isBed?]
// Players obey real laws of physics: cannot walk through furniture, desks, counters, pumps, poles, vehicles, or props!
const SOLID_WORLD_OBJECTS: ReadonlyArray<readonly [number, number, number, number, number, boolean?]> = [
  // Home Studio Loft interior furniture (desk, bed, wardrobe, lounge)
  [-1.3, 2.4, -2.55, -0.95, 1.05],
  [-5.3, -3.0, -0.9, 2.0, 0.72, true],
  [-5.45, -3.6, -4.3, -3.0, 2.25],
  [2.2, 4.9, 2.4, 4.1, 0.88],
  // Sunset Beach Villa (solid exterior structure + garage)
  [-44.2, -23.8, 20.0, 30.0, 6.2],
  // Pregame Nightclub DJ booth & bar counter
  [-32.4, -21.6, -47.4, -41.4, 1.4],
  [-18.8, -14.2, -39.5, -28.0, 1.25],
  // Ama2k Super-Club main stage & VIP bar
  [17.6, 36.4, -50.4, -42.6, 1.6],
  [36.0, 40.6, -40.5, -28.5, 1.25],
  // Police HQ dispatch desk & cell bars
  [-74.8, -68.0, -76.5, -74.9, 1.25],
  [-66.0, -60.5, -75.8, -74.8, 4.2],
  // City Hospital reception desk & 2 recovery beds
  [66.2, 71.8, -78.6, -77.2, 1.25],
  [62.1, 64.7, -77.1, -73.0, 0.95, true],
  [73.3, 75.9, -77.1, -73.0, 0.95, true],
  // Huss Motors Dealership sales desk & showroom supercar pedestal
  [-35.9, -31.1, -78.5, -77.1, 1.2],
  [-29.2, -22.4, -77.9, -71.1, 1.45],
  // Huss National Bank marble teller counter
  [19.5, 28.1, -76.7, -75.3, 1.3],
  // Huss Mall & Bistro food counter, boutique racks & patio umbrella tables
  [-10.3, 1.3, -108.1, -106.3, 1.3],
  [4.2, 6.8, -107.9, -106.9, 2.2],
  [8.2, 10.8, -107.9, -106.9, 2.2],
  [-11.2, -9.2, -97.4, -95.4, 1.1],
  [-7.8, -5.8, -97.4, -95.4, 1.1],
  [5.8, 7.8, -97.4, -95.4, 1.1],
  [9.2, 11.2, -97.4, -95.4, 1.1],
  // Fire Station 01 parked Red Fire Engine
  [-61.8, -59.2, -108.4, -102.0, 2.8],
  // Huss High School student desks
  [52.7, 54.9, -105.6, -104.4, 1.0],
  [56.9, 59.1, -105.6, -104.4, 1.0],
  [61.1, 63.3, -105.6, -104.4, 1.0],
  // West Gas Station (-69, 0.7): pump island, 4 canopy pillars & price pylon
  [-74.4, -63.6, -0.1, 1.5, 2.6],
  [-75.6, -74.8, -3.6, -2.8, 5.4],
  [-63.2, -62.4, -3.6, -2.8, 5.4],
  [-75.6, -74.8, 4.2, 5.0, 5.4],
  [-63.2, -62.4, 4.2, 5.0, 5.4],
  [-77.8, -77.0, 5.1, 5.9, 6.0],
  // East Gas Station (69, 0.7): pump island, 4 canopy pillars & price pylon
  [63.6, 74.4, -0.1, 1.5, 2.6],
  [62.4, 63.2, -3.6, -2.8, 5.4],
  [74.8, 75.6, -3.6, -2.8, 5.4],
  [62.4, 63.2, 4.2, 5.0, 5.4],
  [74.8, 75.6, 4.2, 5.0, 5.4],
  [60.2, 61.0, 5.1, 5.9, 6.0],
  // ATM Kiosks
  [20.3, 21.7, -66.1, -64.9, 2.2],
  [4.5, 5.9, -6.4, -5.2, 2.2],
  // Traffic Light Poles at 4 intersection corners
  [-53.0, -52.2, -17.4, -16.6, 6.0],
  [41.0, 41.8, -17.4, -16.6, 6.0],
  [-53.0, -52.2, -62.0, -61.2, 6.0],
  [41.0, 41.8, -62.0, -61.2, 6.0],
  // Golden Beach Streetball Basketball Hoop Poles
  [-9.1, -8.1, 25.4, 26.6, 3.8],
  [8.1, 9.1, 25.4, 26.6, 3.8],
];

const HOME_BED_POS = new THREE.Vector3(-4.15, 0.52, 0.55);

const GAS_STATIONS: ReadonlyArray<{ name: string; x: number; z: number }> = [
  { name: 'Huss Fuel & Mechanic', x: -69, z: 0.7 },
  { name: 'Huss Express Gas', x: 69, z: 0.7 },
];

const LIVE_CITY_EVENTS: ReadonlyArray<{ title: string; x: number; z: number; reward: number }> = [
  { title: 'Golden Cash Drop at Central Park!', x: 0, z: -22.5, reward: 180 },
  { title: 'Beach Treasure Rush at Golden Pier!', x: 24, z: 24.5, reward: 200 },
  { title: 'Supercar Showcase Bonus at Huss Motors!', x: -27, z: -69.5, reward: 175 },
  { title: 'Bistro Food Party at Huss Mall!', x: 0, z: -98, reward: 165 },
  { title: 'Bank Vault Bonus at Huss Bank!', x: 27, z: -69.5, reward: 190 },
];

const HOSPITAL_RESPAWN_POS = new THREE.Vector3(69.0, -0.22, -62.2);

const CAM_ZOOM_LEVELS = [6.4, 9.2, 13.4];

// Zero-GC scratch helpers
const _ndc = new THREE.Vector2();
const _tmpVec = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _lookDesired = new THREE.Vector3();
const _moveDir = new THREE.Vector3();

const BRAWL_TAUNTS = [
  'WATCH YOUR STEP!',
  'RUN IT IN THE CLUB!',
  'SWISHA CREW ONLY!',
  'HOLD THIS BLAST!',
  'CLEAR THE DANCE FLOOR!',
];

export class HussSceneEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clock = new THREE.Clock();
  private raycaster = new THREE.Raycaster();
  private clickableTargets: THREE.Object3D[] = [];

  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private deskLampLight: THREE.PointLight;

  private avatarRig: PlayerAvatarRig;
  private upgrades: UpgradeMeshMap;
  private townAnimated: TownAnimatedRefs;
  private districtRefs: CityDistrictRefs;
  private doors: DoorRig[] = [];
  private frontWallGroup: THREE.Group;
  private fomoDrone: FomoDroneRig;
  private coins: CoinParticle[] = [];
  private bolts: ProjectileBolt[] = [];
  private fxParticles: FxParticle[] = [];
  private bloodPuddles: BloodPuddle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private carPhysics: CarPhysState[] = [];
  private trafficStates: TrafficCrashState[] = [];
  private npcPhysics: NpcPhysState[] = [];

  private isSoftwareGl: boolean;
  private maxAnisotropy: number;
  private frameId = 0;
  private disposed = false;

  // Player Mode & Physics State
  private mode: PlayerMode = 'desk';
  private activeCarIndex = -1;
  private playerPos = DESK_SEAT_POS.clone();
  private playerYaw = Math.PI;
  private playerVelX = 0;
  private playerVelY = 0;
  private playerVelZ = 0;
  private isGrounded = true;
  private isDancing = false;
  private isSwimming = false;
  private isSleeping = false;
  private sleepRegenAcc = 0;
  private eatTimer = 0;
  private eatCrumbAcc = 0;
  private splashAcc = 0;
  private carriedProp: 'none' | 'basketball' | 'boombox' | 'trophy' | 'toolbox' = 'none';
  private carriedItemLabel: string | null = null;
  private wasInClubParty = false;
  private clubChantCooldown = 0;
  private workerChatTimer = 0;
  private activeEventIdx = 0;
  private activeEventClaimed = false;
  private eventCycleTimer = 14;
  private sipTimer = 0;
  private walkAnimTime = 0;
  private keys = new Set<string>();
  private virtualControls = new Set<VirtualControlKey>();
  private analogX = 0;
  private analogY = 0;
  private paidVenues: Record<PaidVenueId, boolean> = { pregame: false, ama2kfest: false };

  // 360° Free-Look Camera State (walk & drive modes)
  private camYaw = 0;
  private camPitch = 0.34;
  private camZoomIdx = 1;
  private cameraView: CameraViewMode = 'third';
  private driveLookOffsetYaw = 0;
  private cameraShake = 0;
  private lookPointerId: number | null = null;
  private lastLookX = 0;
  private lastLookY = 0;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private pointerDragDist = 0;

  // Combat, Bleeding, Burning, Dying & Club Brawl State
  private equippedWeapon: WeaponId = 'blaster';
  private attackCooldown = 0;
  private attackAnimTimer = 0;
  private attackHandToggle = 1;
  private muzzleFlashTimer = 0;
  private playerHp = 100;
  private maxHp = 100;
  private hpRegenDelay = 0;
  private playerBleedingTimer = 0;
  private playerBurningTimer = 0;
  private playerBleedTick = 0;
  private playerBurnFxAcc = 0;
  private playerDead = false;
  private playerDeathTimer = 0;
  private deathReason: string | null = null;
  private trafficHitCooldown = 0;
  private fireSfxCooldown = 0;
  private brawlActive = false;
  private autoBrawlTimer = 6;
  private holdingFire = false;

  // Hustle & Visual State
  private punchTimer = 0;
  private punchHandToggle = 1;
  private headShakeTimer = 0;
  private isOverdrive = false;
  private blindsClosed = false;
  private blindsProgress = 0.08;
  private nextDroneCooldown = 14;
  private lastHudPush = 0;

  // Expanded City-Life Roleplay State
  private vehicleFuel = 100;
  private isRefueling = false;
  private refuelFxAcc = 0;
  private lowFuelWarned = false;
  private emptyFuelWarned = false;
  private activeEmote: EmoteId = 'none';
  private weatherMode: WeatherMode = 'clear';
  private autoDayNight = false;
  private dayNightPhase = 0;
  private currentSkyTheme: SkyTheme = 'midnight';
  private missionTarget: { x: number; z: number; label: string } | null = null;
  private secretFound = false;

  // Real-time WiFi Multiplayer Remote Player 3D Avatars
  private remoteAvatars = new Map<
    string,
    {
      root: THREE.Group;
      leftArm: THREE.Object3D;
      rightArm: THREE.Object3D;
      leftLeg: THREE.Object3D;
      rightLeg: THREE.Object3D;
      voiceRing: THREE.Mesh;
      speechSprite: THREE.Sprite;
      speechTimer: number;
      targetPos: THREE.Vector3;
      targetYaw: number;
      walkPhase: number;
      state: RemotePlayerState;
    }
  >();

  // Camera transition state (desk mode)
  private camTransitionActive = false;
  private camTargetPos = new THREE.Vector3();
  private camTargetLook = new THREE.Vector3();
  private baseFov = 50;

  private boundResize: () => void;
  private boundPointerDown: (e: PointerEvent) => void;
  private boundPointerMove: (e: PointerEvent) => void;
  private boundPointerUp: (e: PointerEvent) => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;
  private resizeObserver: ResizeObserver | null = null;
  private lastHoverCheck = 0;

  constructor(
    container: HTMLElement,
    initialAvatar: AvatarConfig,
    initialUpgrades: Record<string, number>,
    initialBlindsClosed: boolean,
    initialDrink: DrinkId,
    initialPlayerName: string,
    initialPaidVenues: Record<PaidVenueId, boolean>,
    initialWeapon: WeaponId,
    initialSkyTheme: SkyTheme,
    callbacks: EngineCallbacks
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.blindsClosed = initialBlindsClosed;
    this.paidVenues = { ...initialPaidVenues };
    this.equippedWeapon = initialWeapon;

    this.isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy() || 1);

    // Scene + Twilight Atmosphere + Horizon Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);
    this.scene.fog = new THREE.FogExp2(0x0b1120, 0.0068);

    // Studio Environment Reflection (RoomEnvironment via PMREM)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    const aspect =
      (container.clientWidth || window.innerWidth) /
      Math.max(1, container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(this.baseFov, aspect, 0.1, 340);
    this.camera.position.copy(CAMERA_PRESETS.desk.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(CAMERA_PRESETS.desk.target);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.6;
    this.controls.maxDistance = 60;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
    });
    this.controls.update();

    // Warm/Cool Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.82);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffedd5, 1.4);
    this.keyLight.position.set(16, 24, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 96;
    this.keyLight.shadow.camera.left = -36;
    this.keyLight.shadow.camera.right = 36;
    this.keyLight.shadow.camera.top = 36;
    this.keyLight.shadow.camera.bottom = -36;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
    this.rimLight.position.set(-18, 14, -36);
    this.scene.add(this.rimLight);

    this.deskLampLight = new THREE.PointLight(0xfbbf24, 3.2, 11, 1.8);
    this.deskLampLight.position.set(1.65, 2.1, -1.75);
    this.scene.add(this.deskLampLight);

    // Super-Club & Pregame Club Interior Accent Lights
    const festLight = new THREE.PointLight(0xf59e0b, 26, 48, 1.35);
    festLight.position.set(27.0, 6.2, -36.0);
    this.scene.add(festLight);

    const pregameLight = new THREE.PointLight(0xf43f5e, 22, 40, 1.4);
    pregameLight.position.set(-27.0, 5.8, -35.0);
    this.scene.add(pregameLight);

    // Build Room + Avatar + Expanded Huss Town + FOMO Drone
    const { roomGroup, upgrades, homeDoor, frontWallGroup } = createHustleRoom(
      this.maxAnisotropy,
      this.clickableTargets
    );
    this.upgrades = upgrades;
    this.frontWallGroup = frontWallGroup;
    this.scene.add(roomGroup);

    this.avatarRig = createPlayerRobloxAvatar(initialAvatar, this.maxAnisotropy);
    this.avatarRig.root.position.copy(DESK_SEAT_POS);
    this.avatarRig.root.rotation.y = Math.PI;
    this.avatarRig.setDrink(initialDrink);
    this.avatarRig.setWeapon(initialWeapon);
    this.avatarRig.weaponGroup.visible = false; // hidden while seated at desk
    this.avatarRig.setPlayerName(initialPlayerName || 'Player', this.maxAnisotropy);
    this.scene.add(this.avatarRig.root);

    const { townGroup, animated } = createBloxTown(this.maxAnisotropy, this.clickableTargets);
    this.townAnimated = animated;
    this.doors = [homeDoor, ...animated.doors];
    this.scene.add(townGroup);

    const { districtGroup, extraVehicles, refs: districtRefs } = createCityDistricts(
      this.maxAnisotropy,
      this.clickableTargets,
      this.townAnimated.drivableCars.length
    );
    this.townAnimated.drivableCars.push(...extraVehicles);
    this.districtRefs = districtRefs;
    this.scene.add(districtGroup);

    this.fomoDrone = createFomoDrone(this.maxAnisotropy, this.clickableTargets);
    this.scene.add(this.fomoDrone.root);

    // Pre-allocated HussCoin particle pool
    const coinGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.05, 12);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.9,
    });
    for (let i = 0; i < 28; i++) {
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.coins.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.85,
        rotSpeed: 6,
      });
    }

    // Pre-allocated Neon Blaster Bolt Pool (32 bolts for club shootouts!)
    const boltGeo = new THREE.BoxGeometry(0.12, 0.12, 0.85);
    for (let i = 0; i < 32; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const mesh = new THREE.Mesh(boltGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.bolts.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        fromPlayer: false,
        ownerTeam: 'player',
        ownerId: '',
        damage: 20,
      });
    }

    // Pre-allocated Zero-GC FX Particle Pool (Blood, Fire, Smoke & Crash Sparks)
    const fxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < 96; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xdc2626,
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(fxGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.fxParticles.push({
        mesh,
        mat,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        gravity: 9,
        growRate: 0,
        baseScale: 1,
        kind: 'blood',
      });
    }

    // Pre-allocated Ground Blood Puddle Decal Pool (polygonOffset prevents Z-fighting)
    const puddleGeo = new THREE.CircleGeometry(0.68, 16);
    puddleGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x991b1b,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const mesh = new THREE.Mesh(puddleGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.bloodPuddles.push({
        mesh,
        mat,
        life: 0,
        maxLife: 18,
        targetScale: 1,
      });
    }

    // Pre-allocated Car Explosion Shockwave Rings
    const ringGeo = new THREE.RingGeometry(0.65, 1.0, 28);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.shockwaves.push({ mesh, mat, life: 0, maxLife: 0.55 });
    }

    // Initialize Car, Traffic & Pedestrian Physics States
    this.carPhysics = this.townAnimated.drivableCars.map((c) => {
      const paintMat = c.root.userData.paintMat as THREE.MeshStandardMaterial | undefined;
      return {
        hp: 100,
        maxHp: 100,
        burning: false,
        burnTimer: 5.5,
        wrecked: false,
        wreckTimer: 0,
        velX: 0,
        velZ: 0,
        smokeAcc: 0,
        crashCooldown: 0,
        origPaintHex: paintMat ? paintMat.color.getHex() : null,
      };
    });

    this.trafficStates = this.townAnimated.trafficCars.map((tc) => ({
      hp: 85,
      burning: false,
      wrecked: false,
      burnTimer: 4.5,
      respawnTimer: 0,
      velX: 0,
      velZ: 0,
      spinVel: 0,
      hitActive: false,
      smokeAcc: 0,
      origLaneZ: tc.laneZ,
    }));

    this.npcPhysics = this.townAnimated.npcs.map((n) => ({
      hp: 65,
      knockedDown: false,
      dead: false,
      timer: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      rotX: 0,
      rotZ: 0,
      rotVelX: 0,
      rotVelZ: 0,
      bleedAcc: 0,
      burnTimer: 0,
      homeX: n.root.position.x,
      homeZ: n.root.position.z,
    }));

    this.setSkyTheme(initialSkyTheme);
    this.syncUpgrades(initialUpgrades);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.boundResize = this.handleResize.bind(this);
    this.boundPointerDown = this.handlePointerDown.bind(this);
    this.boundPointerMove = this.handlePointerMove.bind(this);
    this.boundPointerUp = this.handlePointerUp.bind(this);
    this.boundKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      this.keys.add(e.code);
      if (this.mode === 'walk' && e.code === 'Space' && this.isGrounded) {
        this.playerVelY = 7.4;
        this.isGrounded = false;
      }
    };
    this.boundKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
    };
    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost();
    };
    this.boundContextRestored = () => {
      this.callbacks.onContextRestored();
    };

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundResize);
    document.addEventListener('fullscreenchange', this.boundResize);
    window.visualViewport?.addEventListener('resize', this.boundResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.boundContextRestored);

    this.clock.start();
    this.tick();
  }

  // === PUBLIC CONTROLS CALLED BY REACT UI ===

  public syncUpgrades(upgrades: Record<string, number>): void {
    this.upgrades.espresso.visible = (upgrades.espresso ?? 0) > 0;
    this.upgrades.dual_monitors.visible = (upgrades.dual_monitors ?? 0) > 0;
    const hasGamingChair = (upgrades.gaming_chair ?? 0) > 0;
    this.upgrades.gaming_chair.visible = hasGamingChair;
    this.upgrades.basic_chair.visible = !hasGamingChair;
    this.upgrades.studio_mic.visible = (upgrades.studio_mic ?? 0) > 0;
    this.upgrades.huss_bot.visible = (upgrades.huss_bot ?? 0) > 0;
    this.upgrades.server_rack.visible = (upgrades.server_rack ?? 0) > 0;
    this.upgrades.gold_trophy.visible = (upgrades.gold_trophy ?? 0) > 0;
  }

  public syncAvatar(config: AvatarConfig): void {
    this.avatarRig.updateConfig(config, this.maxAnisotropy);
  }

  public setPlayerName(name: string): void {
    this.avatarRig.setPlayerName(name || 'Player', this.maxAnisotropy);
  }

  public syncPaidVenues(paid: Record<PaidVenueId, boolean>): void {
    this.paidVenues = { ...paid };
    this.pushHudSnapshot(true);
  }

  public setEquippedWeapon(weapon: WeaponId): void {
    this.equippedWeapon = weapon;
    this.avatarRig.setWeapon(weapon);
    if (this.mode !== 'walk') {
      this.avatarRig.weaponGroup.visible = false;
    }
  }

  public setHoldingFire(active: boolean): void {
    this.holdingFire = active;
    if (active) {
      this.triggerPlayerAttack();
    }
  }

  public setSkyTheme(theme: SkyTheme): void {
    this.currentSkyTheme = theme;
    const fogMult = this.weatherMode === 'fog' ? 2.5 : this.weatherMode === 'rain' ? 1.45 : 1.0;
    if (theme === 'day') {
      this.scene.background = new THREE.Color(0x1d6cf5);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(0x7dd3fc);
        this.scene.fog.density = 0.0022 * fogMult;
      }
      this.hemiLight.color.setHex(0xe0f2fe);
      this.hemiLight.groundColor.setHex(0x3b6e4c);
      this.hemiLight.intensity = 1.45;
      this.keyLight.color.setHex(0xfffbeb);
      this.keyLight.intensity = 2.35;
      this.rimLight.color.setHex(0x7dd3fc);
      this.rimLight.intensity = 0.82;
      this.renderer.toneMappingExposure = 1.18;
      this.townAnimated.skyDomeMat.map = this.townAnimated.daySkyTex;
      this.townAnimated.skyDomeMat.color.setHex(0xffffff);
      this.townAnimated.skyDomeMat.needsUpdate = true;
      this.townAnimated.moonMesh.visible = false;
      this.townAnimated.starInst.visible = false;
    } else if (theme === 'sunset') {
      this.scene.background = new THREE.Color(0x3b1847);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(0x7c2d12);
        this.scene.fog.density = 0.0038 * fogMult;
      }
      this.hemiLight.color.setHex(0xfdba74);
      this.hemiLight.groundColor.setHex(0x1e1b4b);
      this.hemiLight.intensity = 1.08;
      this.keyLight.color.setHex(0xfb923c);
      this.keyLight.intensity = 1.85;
      this.rimLight.color.setHex(0xc084fc);
      this.rimLight.intensity = 0.85;
      this.renderer.toneMappingExposure = 1.12;
      this.townAnimated.skyDomeMat.map = this.townAnimated.sunsetSkyTex;
      this.townAnimated.skyDomeMat.color.setHex(0xffffff);
      this.townAnimated.skyDomeMat.needsUpdate = true;
      this.townAnimated.moonMesh.visible = true;
      this.townAnimated.starInst.visible = true;
    } else {
      // midnight
      this.scene.background = new THREE.Color(0x0b1120);
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(0x0b1120);
        this.scene.fog.density = 0.0056 * fogMult;
      }
      this.hemiLight.color.setHex(0x93c5fd);
      this.hemiLight.groundColor.setHex(0x1e293b);
      this.hemiLight.intensity = 0.85;
      this.keyLight.color.setHex(0xffedd5);
      this.keyLight.intensity = 1.42;
      this.rimLight.color.setHex(0x60a5fa);
      this.rimLight.intensity = 0.65;
      this.renderer.toneMappingExposure = 1.08;
      this.townAnimated.skyDomeMat.map = this.townAnimated.nightSkyTex;
      this.townAnimated.skyDomeMat.color.setHex(0xffffff);
      this.townAnimated.skyDomeMat.needsUpdate = true;
      this.townAnimated.moonMesh.visible = true;
      this.townAnimated.starInst.visible = true;
    }
  }

  public setWeatherMode(mode: WeatherMode): void {
    this.weatherMode = mode;
    this.districtRefs.rainPoints.visible = mode === 'rain';
    this.setSkyTheme(this.currentSkyTheme);
  }

  public setAutoDayNight(enabled: boolean): void {
    this.autoDayNight = enabled;
  }

  public setVehicleFuel(fuel: number): void {
    this.vehicleFuel = THREE.MathUtils.clamp(fuel, 0, 100);
    if (this.vehicleFuel > 22) this.lowFuelWarned = false;
    if (this.vehicleFuel > 4) this.emptyFuelWarned = false;
    this.pushHudSnapshot(true);
  }

  public getVehicleFuel(): number {
    return this.vehicleFuel;
  }

  /** Find nearest gas station within drive-in pump bay radius */
  private getNearestGasStation(pos: THREE.Vector3): { name: string; x: number; z: number } | null {
    for (const st of GAS_STATIONS) {
      if (Math.hypot(pos.x - st.x, pos.z - st.z) < 13.8) {
        return st;
      }
    }
    return null;
  }

  /** Smoothly pump fuel up to 100% at a gas station and repair minor car wear */
  public startRefuelAtGasStation(): boolean {
    const pos =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? this.townAnimated.drivableCars[this.activeCarIndex].root.position
        : this.playerPos;
    const station = this.getNearestGasStation(pos);
    if (!station) {
      this.setVehicleFuel(100);
      this.repairVehicle();
      return true;
    }

    if (this.vehicleFuel >= 99.5) {
      this.repairVehicle();
      this.avatarRig.setSpeech('Tank Full & Tuned!', this.maxAnisotropy);
      this.pushHudSnapshot(true);
      return true;
    }

    if (this.mode !== 'drive') {
      this.setVehicleFuel(100);
      this.repairVehicle();
      this.spawnFxBurst('spark', pos.x, 1.1, pos.z, 8, 3.6);
      this.avatarRig.setSpeech(`Refueled 100% at ${station.name}!`, this.maxAnisotropy);
      this.callbacks.onCarAlert('Tank 100% Full & Repaired!', 'emerald');
      this.pushHudSnapshot(true);
      return true;
    }

    this.isRefueling = true;
    this.refuelFxAcc = 0;
    if (this.activeCarIndex >= 0) {
      this.townAnimated.drivableCars[this.activeCarIndex].speed *= 0.25;
    }
    this.avatarRig.setSpeech(`Pumping Gas at ${station.name}...`, this.maxAnisotropy);
    this.pushHudSnapshot(true);
    return true;
  }

  public customizeVehicle(carIndex: number, paintHex: string, glowHex: string): void {
    const car = this.townAnimated.drivableCars[carIndex];
    if (!car) return;
    const paintMat = car.root.userData.paintMat as THREE.MeshStandardMaterial | undefined;
    const glowMat = car.root.userData.glowMat as THREE.MeshBasicMaterial | undefined;
    const accentMat = car.root.userData.accentMat as THREE.MeshStandardMaterial | undefined;
    if (paintMat) {
      paintMat.color.set(paintHex);
      if (this.carPhysics[carIndex]) {
        this.carPhysics[carIndex].origPaintHex = paintMat.color.getHex();
      }
    }
    if (glowMat) {
      glowMat.color.set(glowHex);
    }
    if (accentMat) {
      accentMat.color.set(glowHex);
      accentMat.emissive.set(glowHex);
    }
  }

  public repairVehicle(carIndex?: number): boolean {
    const idx =
      carIndex !== undefined && carIndex >= 0
        ? carIndex
        : this.activeCarIndex >= 0
          ? this.activeCarIndex
          : 0;
    const car = this.townAnimated.drivableCars[idx];
    const st = this.carPhysics[idx];
    if (!car || !st) return false;
    st.hp = st.maxHp;
    st.burning = false;
    st.burnTimer = 5.5;
    st.wrecked = false;
    st.wreckTimer = 0;
    st.velX = 0;
    st.velZ = 0;
    const paintMat = car.root.userData.paintMat as THREE.MeshStandardMaterial | undefined;
    if (paintMat && st.origPaintHex !== null) {
      paintMat.color.setHex(st.origPaintHex);
    }
    this.pushHudSnapshot(true);
    return true;
  }

  public spawnAndDriveVehicle(carIndex: number): boolean {
    const car = this.townAnimated.drivableCars[carIndex];
    if (!car) return false;
    if (this.mode === 'drive' && this.activeCarIndex === carIndex) return true;
    if (this.mode === 'drive') {
      this.exitCar();
    }
    // Place vehicle cleanly on clear street outside buildings (never inside a room wall!)
    const inHome =
      this.playerPos.x > -6.5 && this.playerPos.x < 6.5 && this.playerPos.z > -5.5 && this.playerPos.z < 5.5;
    const inPregame =
      this.playerPos.x > -41 && this.playerPos.x < -13 && this.playerPos.z > -49 && this.playerPos.z < -21;
    const inAma2k =
      this.playerPos.x > 12 && this.playerPos.x < 42 && this.playerPos.z > -52 && this.playerPos.z < -21;

    if (this.mode === 'desk' || inHome) {
      car.root.position.set(11.4, -0.29, -10.3);
      car.heading = -Math.PI * 0.5;
    } else if (inPregame) {
      car.root.position.set(-27.0, -0.29, -15.5);
      car.heading = Math.PI;
    } else if (inAma2k) {
      car.root.position.set(27.0, -0.29, -15.5);
      car.heading = Math.PI;
    } else {
      let spawnX = THREE.MathUtils.clamp(this.playerPos.x + 3.2, -98, 98);
      let spawnZ = THREE.MathUtils.clamp(this.playerPos.z + 2.2, -108, 24);
      [spawnX, spawnZ] = this.resolveCarCollisions(spawnX, spawnZ, spawnX, spawnZ);
      car.root.position.set(spawnX, -0.29, spawnZ);
      car.heading = this.playerYaw;
    }
    car.root.rotation.y = car.heading;
    car.speed = 0;
    car.steerAngle = 0;
    this.repairVehicle(carIndex);
    return this.enterCar(carIndex);
  }

  public setMissionTarget(x: number | null, z: number | null, label = 'Mission Target'): void {
    if (x === null || z === null) {
      this.missionTarget = null;
      this.districtRefs.missionBeacon.visible = false;
    } else {
      this.missionTarget = { x, z, label };
      this.districtRefs.missionBeacon.position.set(x, -0.24, z);
      this.districtRefs.missionBeacon.visible = true;
    }
    this.pushHudSnapshot(true);
  }

  public setSecretFound(found: boolean): void {
    this.secretFound = found;
    this.districtRefs.secretCrate.visible = !found;
  }

  public getMultiplayerPose(): {
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: PlayerMode;
    carName: string | null;
    isDancing: boolean;
    isSwimming: boolean;
    isSleeping: boolean;
  } {
    const car =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? this.townAnimated.drivableCars[this.activeCarIndex]
        : null;
    return {
      x: car ? car.root.position.x : this.playerPos.x,
      y: car ? car.root.position.y + 0.3 : this.playerPos.y,
      z: car ? car.root.position.z : this.playerPos.z,
      yaw: car ? car.heading : this.playerYaw,
      mode: this.mode,
      carName: car ? car.name : null,
      isDancing: this.isDancing,
      isSwimming: this.isSwimming,
      isSleeping: this.isSleeping,
    };
  }

  private createRemoteAvatarMesh(p: RemotePlayerState) {
    const root = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: p.skinColor || '#e0ac69', roughness: 0.6 });
    const hoodieMat = new THREE.MeshStandardMaterial({ color: p.hoodieColor || '#0ea5e9', roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: p.hairColor || '#1f2937', roughness: 0.75 });

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.34), pantsMat);
    leftLeg.position.set(-0.18, 0.36, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 0.34), pantsMat);
    rightLeg.position.set(0.18, 0.36, 0);
    rightLeg.castShadow = true;

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.42), hoodieMat);
    torso.position.set(0, 1.12, 0);
    torso.castShadow = true;

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.28), hoodieMat);
    leftArm.position.set(-0.52, 1.1, 0);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.7, 0.28), hoodieMat);
    rightArm.position.set(0.52, 1.1, 0);
    rightArm.castShadow = true;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat);
    head.position.set(0, 1.82, 0);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.58), hairMat);
    hair.position.set(0, 2.08, 0);

    // Floating Name Tag Sprite
    const tagTex = createSpeechBubbleTexture(p.name.slice(0, 16), this.maxAnisotropy);
    const tagMat = new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthWrite: false });
    const tagSprite = new THREE.Sprite(tagMat);
    tagSprite.position.set(0, 2.62, 0);
    tagSprite.scale.set(2.4, 0.62, 1);

    // Glowing Green Voice-Over Speaking Ring (visible when friend talks on mic!)
    const voiceRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.06, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x34d399 })
    );
    voiceRing.rotation.x = Math.PI / 2;
    voiceRing.position.set(0, 0.08, 0);
    voiceRing.visible = false;

    // Live Room Chat Speech Bubble Sprite
    const spTex = createSpeechBubbleTexture('', this.maxAnisotropy);
    const spMat = new THREE.SpriteMaterial({ map: spTex, transparent: true, depthWrite: false });
    const speechSprite = new THREE.Sprite(spMat);
    speechSprite.position.set(0, 3.25, 0);
    speechSprite.scale.set(3.2, 0.86, 1);
    speechSprite.visible = false;

    root.add(leftLeg, rightLeg, torso, leftArm, rightArm, head, hair, tagSprite, voiceRing, speechSprite);
    root.position.set(p.x, p.y, p.z);
    root.rotation.y = p.yaw;
    this.scene.add(root);

    return {
      root,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      voiceRing,
      speechSprite,
      speechTimer: 0,
      targetPos: new THREE.Vector3(p.x, p.y, p.z),
      targetYaw: p.yaw,
      walkPhase: 0,
      state: { ...p },
    };
  }

  public syncRemotePlayers(players: RemotePlayerState[]): void {
    const activeIds = new Set(players.map((p) => p.id));
    // Remove disconnected players
    for (const [id, rig] of Array.from(this.remoteAvatars.entries())) {
      if (!activeIds.has(id)) {
        this.scene.remove(rig.root);
        this.remoteAvatars.delete(id);
      }
    }
    // Add or update active players
    for (const p of players) {
      const existing = this.remoteAvatars.get(p.id);
      if (!existing) {
        this.remoteAvatars.set(p.id, this.createRemoteAvatarMesh(p));
      } else {
        existing.targetPos.set(p.x, p.y, p.z);
        existing.targetYaw = p.yaw;
        existing.state = { ...p };
        existing.voiceRing.visible = Boolean(p.speaking);
      }
    }
  }

  public showRemotePlayerChat(playerId: string, text: string): void {
    const rig = this.remoteAvatars.get(playerId);
    if (!rig) return;
    const mat = rig.speechSprite.material as THREE.SpriteMaterial;
    if (mat.map) mat.map.dispose();
    mat.map = createSpeechBubbleTexture(text.slice(0, 26), this.maxAnisotropy);
    mat.needsUpdate = true;
    rig.speechSprite.visible = true;
    rig.speechTimer = 4.5;
  }

  public setEmote(emote: EmoteId): void {
    if (emote !== 'none' && this.mode === 'desk') {
      this.standUpFromDesk();
    } else if (emote !== 'none' && this.mode === 'drive') {
      this.exitCar();
    }
    this.isSleeping = false;
    this.activeEmote = emote;
    this.isDancing = emote === 'dance';
    // If dancing or cheering at a party/club, shout "HUSS! HUSS! HUSS!" audibly!
    if ((emote === 'dance' || emote === 'cheer') && this.isAtClubOrParty()) {
      this.triggerClubChant();
    }
    this.pushHudSnapshot(true);
  }

  /** Audible club/party chant: "HUSS! HUSS! HUSS!" */
  public triggerClubChant(): void {
    this.avatarRig.setSpeech('HUSS! HUSS! HUSS!', this.maxAnisotropy);
    this.callbacks.onClubHussChant?.();
    this.clubChantCooldown = 11.5;
  }

  /** Trigger 3D eating animation with burger in hand, crumbs & crunch sound */
  public triggerEatAnimation(foodName = 'Huss Burger'): void {
    if (this.mode === 'drive') return;
    this.isSleeping = false;
    this.eatTimer = 2.35;
    this.eatCrumbAcc = 0;
    this.avatarRig.foodGroup.visible = true;
    this.avatarRig.setSpeech(`Yum! ${foodName}!`, this.maxAnisotropy);
    this.callbacks.onEatSfx?.();
    this.pushHudSnapshot(true);
  }

  /** Lie down to sleep on a bed (or nap anywhere) to rapidly recover HP & Energy */
  public startSleep(bedX?: number, bedZ?: number): void {
    if (this.playerDead) return;
    if (this.mode === 'drive') this.exitCar();
    if (this.mode === 'desk') this.standUpFromDesk();
    if (typeof bedX === 'number' && typeof bedZ === 'number') {
      this.playerPos.set(bedX, this.groundHeightAt(bedX, bedZ) + 0.62, bedZ);
    }
    this.isSleeping = true;
    this.isDancing = false;
    this.activeEmote = 'none';
    this.sleepRegenAcc = 0;
    this.avatarRig.setSpeech('Zzz... recharging!', this.maxAnisotropy);
    this.callbacks.onSleepSfx?.();
    this.pushHudSnapshot(true);
  }

  public wakeUp(): void {
    if (!this.isSleeping) return;
    this.isSleeping = false;
    this.avatarRig.bodyPivot.rotation.x = 0;
    this.playerPos.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z);
    this.avatarRig.setSpeech('Refreshed & ready!', this.maxAnisotropy);
    this.pushHudSnapshot(true);
  }

  /** Pick up the nearest interactive 3D world item or carryable prop */
  public pickupNearestItem(pickupId?: string): boolean {
    const pos = this.playerPos;
    let target = pickupId
      ? this.districtRefs.worldPickups.find((p) => p.id === pickupId && p.active)
      : null;
    if (!target) {
      let bestDist = 3.4;
      for (const pk of this.districtRefs.worldPickups) {
        if (!pk.active) continue;
        const d = Math.hypot(pos.x - pk.worldPos.x, pos.z - pk.worldPos.z);
        if (d < bestDist) {
          bestDist = d;
          target = pk;
        }
      }
    }
    if (!target) return false;

    target.active = false;
    target.root.visible = false;
    target.respawnTimer = 40;

    if (target.carryable) {
      const propKind = target.kind as 'basketball' | 'boombox' | 'trophy' | 'toolbox';
      this.carriedProp = propKind;
      this.carriedItemLabel = target.label;
      this.avatarRig.setCarriedProp(propKind);
      this.avatarRig.setSpeech(`Picked up ${target.label}!`, this.maxAnisotropy);
    } else {
      if (target.kind === 'burger') {
        this.triggerEatAnimation(target.label);
      } else if (target.kind === 'medkit') {
        this.playerHp = this.maxHp;
        this.playerBleedingTimer = 0;
        this.avatarRig.setSpeech('Medkit used! Full HP!', this.maxAnisotropy);
      } else if (target.kind === 'gas_can') {
        this.vehicleFuel = Math.min(100, this.vehicleFuel + target.value);
        this.avatarRig.setSpeech('Refueled +65%!', this.maxAnisotropy);
      } else {
        this.avatarRig.setSpeech(`Grabbed ${target.label}!`, this.maxAnisotropy);
      }
    }
    this.callbacks.onPickupCollected?.(target.kind, target.label, target.value);
    this.pushHudSnapshot(true);
    return true;
  }

  public dropCarriedProp(): void {
    if (this.carriedProp === 'none') return;
    const droppedLabel = this.carriedItemLabel ?? 'Item';
    const match = this.districtRefs.worldPickups.find((p) => p.kind === this.carriedProp);
    if (match) {
      const dropX = this.playerPos.x + Math.sin(this.playerYaw) * 1.35;
      const dropZ = this.playerPos.z + Math.cos(this.playerYaw) * 1.35;
      match.worldPos.set(dropX, 0, dropZ);
      match.root.position.set(dropX, match.baseY, dropZ);
      match.active = true;
      match.respawnTimer = 0;
      match.root.visible = true;
    }
    this.carriedProp = 'none';
    this.carriedItemLabel = null;
    this.avatarRig.setCarriedProp('none');
    this.avatarRig.setSpeech(`Dropped ${droppedLabel}`, this.maxAnisotropy);
    this.pushHudSnapshot(true);
  }

  public claimActiveCityEvent(): boolean {
    if (this.activeEventClaimed || !this.districtRefs.eventBeacon.visible) return false;
    const ev = LIVE_CITY_EVENTS[this.activeEventIdx];
    this.activeEventClaimed = true;
    this.districtRefs.eventBeacon.visible = false;
    this.eventCycleTimer = 24;
    this.avatarRig.setSpeech(`+${ev.reward} Event Bonus!!`, this.maxAnisotropy);
    this.callbacks.onCityEventClaimed?.(ev.title, ev.reward);
    this.pushHudSnapshot(true);
    return true;
  }

  private isInWater(x: number, z: number): boolean {
    // 1. Golden Beach Turquoise Ocean (z > 39.2)
    if (z > 39.2) return true;
    // 2. Sunset Beach Villa Swimming Pool
    if (x > -41.6 && x < -34.5 && z > 25.0 && z < 29.6) return true;
    // 3. Huss Hills Mansion Infinity Pool
    if (x > 75.5 && x < 83.8 && z > -96.0 && z < -91.2) return true;
    return false;
  }

  private isAtClubOrParty(): boolean {
    const p = this.playerPos;
    const inAma = p.x > 12.2 && p.x < 41.8 && p.z > -51.8 && p.z < -18.5;
    const inPre = p.x > -40.8 && p.x < -13.2 && p.z > -48.8 && p.z < -18.5;
    return inAma || inPre;
  }

  public warpToCoords(x: number, z: number): void {
    if (this.mode === 'drive' && this.activeCarIndex >= 0) {
      const car = this.townAnimated.drivableCars[this.activeCarIndex];
      car.speed = 0;
      car.root.position.set(THREE.MathUtils.clamp(x, -98, 98), -0.28, THREE.MathUtils.clamp(z + 7.5, -110, 26));
      car.heading = Math.PI;
      car.root.rotation.y = car.heading;
      this.driveLookOffsetYaw = 0;
      this.pushHudSnapshot(true);
      return;
    }
    if (this.mode === 'desk') {
      this.standUpFromDesk();
    }
    this.isDancing = false;
    this.activeEmote = 'none';
    this.playerPos.set(THREE.MathUtils.clamp(x, -100, 100), -0.22, THREE.MathUtils.clamp(z + 6.5, -112, 36));
    this.playerYaw = Math.PI;
    this.camYaw = 0;
    this.avatarRig.root.position.copy(this.playerPos);
    this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
    this.pushHudSnapshot(true);
  }

  public nudgeCameraYaw(deltaRad: number): void {
    if (this.mode === 'walk') {
      this.camYaw += deltaRad;
    } else if (this.mode === 'drive') {
      this.driveLookOffsetYaw += deltaRad;
    }
  }

  public resetCameraLook(): void {
    if (this.mode === 'walk') {
      this.camYaw = this.playerYaw + Math.PI;
      this.camPitch = 0.34;
    } else if (this.mode === 'drive') {
      this.driveLookOffsetYaw = 0;
      this.camPitch = 0.3;
    }
  }

  public cycleCameraZoom(): void {
    this.camZoomIdx = (this.camZoomIdx + 1) % CAM_ZOOM_LEVELS.length;
  }

  public cycleCameraView(): CameraViewMode {
    const order: CameraViewMode[] = ['third', 'first', 'second'];
    const next = order[(order.indexOf(this.cameraView) + 1) % order.length];
    this.setCameraView(next);
    return next;
  }

  public setCameraView(view: CameraViewMode): void {
    this.cameraView = view;
    if (view === 'first') {
      this.camPitch = 0.04;
      this.driveLookOffsetYaw = 0;
    } else if (view === 'second') {
      this.camPitch = 0.22;
      this.driveLookOffsetYaw = 0;
    } else {
      this.camPitch = this.mode === 'drive' ? 0.3 : 0.34;
      this.driveLookOffsetYaw = 0;
    }
    this.syncFirstPersonAvatarVisibility();
    this.pushHudSnapshot(true);
  }

  private syncFirstPersonAvatarVisibility(): void {
    const hideHead = this.cameraView === 'first' && this.mode !== 'desk' && !this.playerDead;
    this.avatarRig.headGroup.visible = !hideHead;
  }

  public healPlayer(amount: number): void {
    if (this.playerDead) return;
    this.playerHp = Math.min(this.maxHp, this.playerHp + amount);
    this.playerBleedingTimer = 0;
    this.playerBurningTimer = 0;
    this.pushHudSnapshot(true);
  }

  public toggleClubBrawl(forceOn?: boolean): boolean {
    this.brawlActive = forceOn !== undefined ? forceOn : !this.brawlActive;
    if (this.brawlActive) {
      for (const f of this.townAnimated.clubFighters) {
        if (f.knockedOutTimer <= 0) {
          f.setSpeech(
            BRAWL_TAUNTS[Math.floor(Math.random() * BRAWL_TAUNTS.length)],
            this.maxAnisotropy
          );
        }
      }
    } else {
      for (const f of this.townAnimated.clubFighters) {
        f.aggroPlayer = false;
      }
    }
    this.pushHudSnapshot(true);
    return this.brawlActive;
  }

  public triggerPlayerAttack(): void {
    if (this.mode !== 'walk') return;
    if (this.attackCooldown > 0) return;

    const weapon = WEAPON_CATALOG.find((w) => w.id === this.equippedWeapon) ?? WEAPON_CATALOG[0];
    this.attackCooldown = weapon.cooldownSec;
    this.attackAnimTimer = 0.24;
    this.attackHandToggle *= -1;
    this.isDancing = false;

    // Aim along camera forward direction, with gentle auto-assist to nearby club fighter
    let aimYaw = this.camYaw + Math.PI;
    const lookX = -Math.sin(this.camYaw);
    const lookZ = -Math.cos(this.camYaw);

    let assistTarget: ClubFighterRig | null = null;
    let bestScore = Infinity;
    const maxAssistDist = weapon.isRanged ? 22 : 4.2;

    for (const f of this.townAnimated.clubFighters) {
      if (f.knockedOutTimer > 0) continue;
      const dx = f.pos.x - this.playerPos.x;
      const dz = f.pos.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > maxAssistDist || dist < 0.05) continue;
      const dot = (dx * lookX + dz * lookZ) / dist;
      if (dot > (weapon.isRanged ? 0.55 : -0.15)) {
        const score = dist * (1.35 - dot * 0.5);
        if (score < bestScore) {
          bestScore = score;
          assistTarget = f;
        }
      }
    }

    if (assistTarget) {
      aimYaw = Math.atan2(assistTarget.pos.x - this.playerPos.x, assistTarget.pos.z - this.playerPos.z);
    }

    this.playerYaw = aimYaw;
    this.avatarRig.root.rotation.y = this.playerYaw;
    this.callbacks.onPlayerAttackSfx(weapon.id);

    if (!weapon.isRanged) {
      // Melee Club Fists punch!
      const fwdX = Math.sin(aimYaw);
      const fwdZ = Math.cos(aimYaw);
      for (const f of this.townAnimated.clubFighters) {
        if (f.knockedOutTimer > 0) continue;
        const dx = f.pos.x - this.playerPos.x;
        const dz = f.pos.z - this.playerPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 3.5) {
          const dot = dist > 0.05 ? (dx * fwdX + dz * fwdZ) / dist : 1;
          if (dot > 0.1 || dist < 1.9) {
            this.damageFighter(f, weapon.damage, true, fwdX, fwdZ);
          }
        }
      }
    } else {
      // Ranged Neon Blaster / Rapid SMG / Bass Scatter
      this.muzzleFlashTimer = 0.08;
      this.avatarRig.muzzleFlash.visible = true;
      const count = weapon.pelletCount;
      const spreadStep = count > 1 ? 0.11 : 0;
      const startX = this.playerPos.x + Math.sin(aimYaw) * 0.95;
      const startY = this.playerPos.y + 1.48;
      const startZ = this.playerPos.z + Math.cos(aimYaw) * 0.95;

      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spreadStep;
        const shotYaw = aimYaw + offset;
        this.spawnBolt(
          startX,
          startY,
          startZ,
          Math.sin(shotYaw) * 42,
          Math.cos(shotYaw) * 42,
          weapon.boltColor,
          true,
          'player',
          'player',
          weapon.damage
        );
      }
    }
  }

  private spawnBolt(
    x: number,
    y: number,
    z: number,
    vx: number,
    vz: number,
    colorHex: number,
    fromPlayer: boolean,
    ownerTeam: 'player' | 'red' | 'cyan',
    ownerId: string,
    damage: number
  ): void {
    for (const b of this.bolts) {
      if (b.life <= 0) {
        b.mesh.visible = true;
        b.mesh.position.set(x, y, z);
        b.mesh.rotation.set(0, Math.atan2(vx, vz), 0);
        b.mat.color.setHex(colorHex);
        b.vel.set(vx, 0, vz);
        b.life = 0.95;
        b.fromPlayer = fromPlayer;
        b.ownerTeam = ownerTeam;
        b.ownerId = ownerId;
        b.damage = damage;
        return;
      }
    }
  }

  private damageFighter(
    f: ClubFighterRig,
    dmg: number,
    byPlayer: boolean,
    knockX: number,
    knockZ: number
  ): void {
    if (f.knockedOutTimer > 0) return;
    f.hp = Math.max(0, f.hp - dmg);
    f.pos.x += knockX * 0.55;
    f.pos.z += knockZ * 0.55;
    this.clampFighterToClub(f);
    f.root.position.copy(f.pos);

    if (byPlayer) {
      f.aggroPlayer = true;
      this.brawlActive = true;
      this.callbacks.onHitSfx();
      this.spawnCoinBurst(f.pos.x, f.pos.y + 1.6, f.pos.z, 3);
    }
    // Realistic blood splatter on punches, shots & impacts!
    this.spawnFxBurst('blood', f.pos.x, f.pos.y + 1.35, f.pos.z, 7, 3.8);
    if (dmg >= 22 || f.hp <= 0) {
      this.spawnBloodPuddle(f.pos.x, f.pos.z, f.hp <= 0 ? 1.35 : 0.78);
    }

    if (f.hp <= 0) {
      f.knockedOutTimer = 9.5;
      f.aggroPlayer = false;
      f.root.rotation.x = -Math.PI / 2;
      f.root.position.y = -0.04;
      f.koStarsGroup.visible = true;
      f.setSpeech('BLEEDING OUT!!', this.maxAnisotropy);
      if (byPlayer) {
        this.spawnCoinBurst(f.pos.x, f.pos.y + 1.4, f.pos.z, 10);
        this.callbacks.onFighterKo(f.name, 35);
      }
    } else if (byPlayer && Math.random() < 0.45) {
      f.setSpeech(
        BRAWL_TAUNTS[Math.floor(Math.random() * BRAWL_TAUNTS.length)],
        this.maxAnisotropy
      );
    }
  }

  private clampFighterToClub(f: ClubFighterRig): void {
    if (f.venue === 'pregame') {
      f.pos.x = THREE.MathUtils.clamp(f.pos.x, -36.5, -17.5);
      f.pos.z = THREE.MathUtils.clamp(f.pos.z, -44.5, -25.4);
    } else {
      f.pos.x = THREE.MathUtils.clamp(f.pos.x, 16.5, 37.5);
      f.pos.z = THREE.MathUtils.clamp(f.pos.z, -47.5, -25.4);
    }
  }

  public setVirtualControl(control: VirtualControlKey, active: boolean): void {
    if (active) {
      this.virtualControls.add(control);
      if (control === 'jump' && this.mode === 'walk' && this.isGrounded) {
        this.playerVelY = 7.4;
        this.isGrounded = false;
      }
    } else {
      this.virtualControls.delete(control);
    }
  }

  public setAnalogVector(x: number, y: number): void {
    this.analogX = THREE.MathUtils.clamp(x, -1, 1);
    this.analogY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public clearVirtualControls(): void {
    this.virtualControls.clear();
    this.analogX = 0;
    this.analogY = 0;
    this.holdingFire = false;
  }

  public setHeldDrink(drinkId: DrinkId): void {
    this.avatarRig.setDrink(drinkId);
  }

  public triggerSipAnimation(speechLine?: string): void {
    this.sipTimer = 1.1;
    if (speechLine) {
      this.avatarRig.setSpeech(speechLine, this.maxAnisotropy);
    }
    this.spawnCoinBurst(this.playerPos.x, this.playerPos.y + 2.2, this.playerPos.z, 6);
  }

  public showAvatarSpeech(text: string): void {
    this.avatarRig.setSpeech(text, this.maxAnisotropy);
  }

  public showNpcSpeech(npcId: string, text: string): void {
    const npc = this.townAnimated.talkableNpcs.find((n) => n.id === npcId);
    if (!npc) return;
    npc.setSpeech(text, this.maxAnisotropy);
    const dx = this.playerPos.x - npc.worldPos.x;
    const dz = this.playerPos.z - npc.worldPos.z;
    if (dx * dx + dz * dz > 0.04) {
      npc.root.rotation.y = Math.atan2(dx, dz);
    }
  }

  public setOverdrive(active: boolean): void {
    this.isOverdrive = active;
    if (active && this.mode === 'desk') {
      this.setCameraPreset('hero');
    }
  }

  public setBlindsClosed(closed: boolean): void {
    this.blindsClosed = closed;
  }

  public setCameraPreset(preset: CameraPreset): void {
    if (this.mode !== 'desk') return;
    const p = CAMERA_PRESETS[preset];
    this.camTargetPos.copy(p.pos);
    this.camTargetLook.copy(p.target);
    this.camTransitionActive = true;
  }

  public getMode(): PlayerMode {
    return this.mode;
  }

  public standUpFromDesk(): void {
    if (this.mode === 'walk') return;
    if (this.mode === 'drive') {
      this.exitCar();
      return;
    }
    this.mode = 'walk';
    this.isDancing = false;
    this.camTransitionActive = false;
    this.controls.enabled = false;
    this.playerPos.set(1.85, 0.02, 0.2);
    this.playerYaw = Math.PI * 0.5;
    this.camYaw = -Math.PI * 0.5;
    this.camPitch = 0.34;
    this.scene.add(this.avatarRig.root);
    this.avatarRig.root.position.copy(this.playerPos);
    this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
    this.avatarRig.setWeapon(this.equippedWeapon);
    this.pushHudSnapshot(true);
  }

  public toggleDoorById(id: DoorRig['id']): boolean {
    const door = this.doors.find((d) => d.id === id);
    if (!door) return false;
    door.isOpen = !door.isOpen;
    this.callbacks.onDoorToggled(door.label, door.isOpen);
    this.pushHudSnapshot(true);
    return true;
  }

  public toggleNearestDoor(): boolean {
    let best: DoorRig | null = null;
    let bestDist = 4.9;
    for (const d of this.doors) {
      const dist = Math.hypot(
        this.playerPos.x - d.worldCenter.x,
        this.playerPos.z - d.worldCenter.z
      );
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    if (!best) return false;
    best.isOpen = !best.isOpen;
    this.callbacks.onDoorToggled(best.label, best.isOpen);
    this.pushHudSnapshot(true);
    return true;
  }

  public sitAtDesk(): void {
    if (this.mode === 'drive') {
      this.exitCar();
    }
    this.mode = 'desk';
    this.isDancing = false;
    this.holdingFire = false;
    this.scene.add(this.avatarRig.root);
    this.playerPos.copy(DESK_SEAT_POS);
    this.playerYaw = Math.PI;
    this.avatarRig.root.position.copy(DESK_SEAT_POS);
    this.avatarRig.root.rotation.set(0, Math.PI, 0);
    this.avatarRig.bodyPivot.position.set(0, 0, 0);
    this.avatarRig.headGroup.visible = true;
    this.avatarRig.weaponGroup.visible = false;
    this.controls.enabled = true;
    this.setCameraPreset('desk');
    this.pushHudSnapshot(true);
  }

  public toggleDance(): boolean {
    if (this.mode === 'desk') {
      this.standUpFromDesk();
    } else if (this.mode === 'drive') {
      this.exitCar();
    }
    this.isDancing = !this.isDancing;
    if (this.isDancing && this.isAtClubOrParty()) {
      this.triggerClubChant();
    }
    return this.isDancing;
  }

  public enterCar(preferredIndex?: number): boolean {
    if (this.mode === 'drive') return false;
    let targetIdx = preferredIndex ?? -1;

    if (targetIdx < 0) {
      let bestDist = Infinity;
      this.townAnimated.drivableCars.forEach((car, idx) => {
        const d = this.playerPos.distanceTo(car.root.position);
        if (d < bestDist) {
          bestDist = d;
          targetIdx = idx;
        }
      });
      if (this.mode === 'desk' || bestDist > 14) {
        targetIdx = 0;
      }
    }

    const car = this.townAnimated.drivableCars[targetIdx];
    const st = this.carPhysics[targetIdx];
    if (!car || this.playerDead) return false;
    if (st && st.wrecked) {
      this.callbacks.onCarAlert('This car is wrecked! Repair it or pick another car.', 'rose');
      return false;
    }

    this.mode = 'drive';
    this.activeCarIndex = targetIdx;
    this.isDancing = false;
    this.holdingFire = false;
    this.driveLookOffsetYaw = 0;
    this.camPitch = 0.3;
    this.controls.enabled = false;
    this.camTransitionActive = false;
    this.avatarRig.weaponGroup.visible = false;

    car.seatSocket.add(this.avatarRig.root);
    this.avatarRig.root.position.set(0, 0, 0);
    this.avatarRig.root.rotation.set(0, 0, 0);
    // Lower seated hips cleanly onto the cabin seat cushion so avatar fits completely inside the car roof!
    this.avatarRig.bodyPivot.position.set(0, car.isMotorcycle ? -0.18 : -0.44, 0);
    this.syncFirstPersonAvatarVisibility();
    this.pushHudSnapshot(true);
    return true;
  }

  public exitCar(): boolean {
    if (this.mode !== 'drive' || this.activeCarIndex < 0) return false;
    const car = this.townAnimated.drivableCars[this.activeCarIndex];
    car.speed = 0;
    car.steerAngle = 0;
    car.chassisPivot.rotation.set(0, 0, 0);
    if (car.exhaustFlames) car.exhaustFlames.visible = false;
    if (car.brakeLightMat) car.brakeLightMat.color.setHex(0x991b1b);

    this.scene.add(this.avatarRig.root);
    this.avatarRig.bodyPivot.position.set(0, 0, 0);
    // Test safe exit candidates (driver right, left, rear, front) sized for larger cars!
    const cosH = Math.cos(car.heading);
    const sinH = Math.sin(car.heading);
    const sideStep = car.isMotorcycle ? 1.85 : 3.05;
    const fbStep = car.isMotorcycle ? 2.4 : 4.25;
    const candidates: Array<[number, number]> = [
      [car.root.position.x + cosH * sideStep, car.root.position.z - sinH * sideStep],
      [car.root.position.x - cosH * sideStep, car.root.position.z + sinH * sideStep],
      [car.root.position.x - sinH * fbStep, car.root.position.z - cosH * fbStep],
      [car.root.position.x + sinH * fbStep, car.root.position.z + cosH * fbStep],
    ];
    let exitX = candidates[0][0];
    let exitZ = candidates[0][1];
    for (const [cx, cz] of candidates) {
      const clampedX = THREE.MathUtils.clamp(cx, -102, 102);
      const clampedZ = THREE.MathUtils.clamp(cz, -110, 34);
      const blocked = CAR_BUILDING_COLLIDERS.some(
        ([minX, maxX, minZ, maxZ]) =>
          clampedX > minX + 0.3 && clampedX < maxX - 0.3 && clampedZ > minZ + 0.3 && clampedZ < maxZ - 0.3
      );
      if (!blocked) {
        exitX = clampedX;
        exitZ = clampedZ;
        break;
      }
    }

    const exitY = this.groundHeightAt(exitX, exitZ);
    this.playerPos.set(exitX, exitY, exitZ);
    this.playerYaw = car.heading;
    this.camYaw = car.heading + Math.PI;
    this.camPitch = 0.34;
    this.avatarRig.root.position.copy(this.playerPos);
    this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
    this.avatarRig.setWeapon(this.equippedWeapon);

    this.activeCarIndex = -1;
    this.mode = 'walk';
    this.controls.enabled = false;
    this.pushHudSnapshot(true);
    return true;
  }

  public warpToLocation(dest: WarpDestination): void {
    if (dest === 'home') {
      this.sitAtDesk();
      return;
    }

    if (this.mode === 'drive' && this.activeCarIndex >= 0) {
      const car = this.townAnimated.drivableCars[this.activeCarIndex];
      car.speed = 0;
      if (dest === 'pregame') {
        car.root.position.set(-27.0, -0.28, -16.2);
        car.heading = Math.PI;
      } else if (dest === 'ama2kfest') {
        car.root.position.set(27.0, -0.28, -16.2);
        car.heading = Math.PI;
      } else if (dest === 'parking_west') {
        car.root.position.set(-63.0, -0.28, -32.0);
        car.heading = Math.PI * 0.5;
      } else if (dest === 'parking_east') {
        car.root.position.set(63.0, -0.28, -32.0);
        car.heading = -Math.PI * 0.5;
      } else if (dest === 'parking_plaza') {
        car.root.position.set(0, -0.28, -73.0);
        car.heading = 0;
      } else {
        car.root.position.set(0, -0.28, -56.0);
        car.heading = Math.PI;
      }
      car.root.rotation.y = car.heading;
      this.driveLookOffsetYaw = 0;
      this.pushHudSnapshot(true);
      return;
    }

    // Walk mode arrival
    if (this.mode === 'desk') {
      this.standUpFromDesk();
    }
    this.isDancing = false;

    if (dest === 'pregame') {
      const pgDoor = this.doors.find((d) => d.id === 'pregame_house');
      if (pgDoor) pgDoor.isOpen = true;
      this.playerPos.set(-27.0, -0.22, -27.5);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    } else if (dest === 'ama2kfest') {
      const vipDoor = this.doors.find((d) => d.id === 'vip_lounge');
      if (vipDoor) vipDoor.isOpen = true;
      this.playerPos.set(27.0, -0.22, -27.5);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    } else if (dest === 'parking_west') {
      this.playerPos.set(-63.0, -0.22, -26.0);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    } else if (dest === 'parking_east') {
      this.playerPos.set(63.0, -0.22, -26.0);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    } else if (dest === 'parking_plaza') {
      this.playerPos.set(0, -0.22, -68.0);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    } else {
      this.playerPos.set(0, -0.22, -62.0);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
    }

    this.avatarRig.root.position.copy(this.playerPos);
    this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
    this.pushHudSnapshot(true);
  }

  public triggerHussPulse(burstCount = 4): void {
    this.punchTimer = 0.2;
    this.punchHandToggle *= -1;
    this.spawnCoinBurst(0.55, 1.55, -1.45, burstCount);
  }

  public triggerRejectCelebration(): void {
    this.headShakeTimer = 0.65;
    this.spawnCoinBurst(this.playerPos.x, this.playerPos.y + 2.3, this.playerPos.z, 10);
  }

  public getAvatarScreenPoint(): { x: number; y: number } {
    this.avatarRig.root.getWorldPosition(_tmpVec);
    _tmpVec.y += 2.3;
    _tmpVec.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: rect.left + ((_tmpVec.x + 1) / 2) * rect.width,
      y: rect.top + (-(_tmpVec.y - 1) / 2) * rect.height,
    };
  }

  private spawnCoinBurst(x: number, y: number, z: number, count: number): void {
    let spawned = 0;
    for (const c of this.coins) {
      if (c.life <= 0) {
        c.mesh.visible = true;
        c.mesh.position.set(x + (Math.random() - 0.5) * 0.45, y, z + (Math.random() - 0.5) * 0.35);
        c.vel.set(
          (Math.random() - 0.5) * 2.8,
          3.2 + Math.random() * 2.4,
          (Math.random() - 0.5) * 2.4
        );
        c.life = 0.72 + Math.random() * 0.25;
        c.maxLife = c.life;
        c.rotSpeed = 7 + Math.random() * 6;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  private isInParkingLot(x: number, z: number): boolean {
    const inWest = x >= -74 && x <= -52 && z >= -46 && z <= -20;
    const inEast = x >= 52 && x <= 74 && z >= -46 && z <= -20;
    const inPlaza = x >= -21 && x <= 21 && z >= -84 && z <= -64;
    return inWest || inEast || inPlaza;
  }

  private computeHudSnapshot(): WorldHudSnapshot {
    const pos =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? this.townAnimated.drivableCars[this.activeCarIndex].root.position
        : this.playerPos;

    // Zone classification (synced with expanded Home Studio, Pregame Club & Ama2k Super-Club)
    let zone: TownZone = 'street';
    if (pos.x > -6.2 && pos.x < 6.2 && pos.z > -5.0 && pos.z < 5.0) {
      zone = 'home';
    } else if (pos.z > 14.0) {
      zone = 'beach';
    } else if (pos.x > 12.2 && pos.x < 41.8 && pos.z > -51.8 && pos.z < -18.5) {
      zone = 'ama2kfest';
    } else if (pos.x > -40.8 && pos.x < -13.2 && pos.z > -48.8 && pos.z < -18.5) {
      zone = 'pregame';
    } else if (pos.x > 56 && pos.z < -85) {
      zone = 'estates';
    } else if (Math.abs(pos.x) > 52 && pos.z < -56) {
      zone = 'civic';
    } else if (this.isInParkingLot(pos.x, pos.z)) {
      zone = 'parking';
    } else if (pos.z < -68) {
      zone = 'downtown';
    } else if (pos.z < -56) {
      zone = 'plaza';
    }

    // Proximity audio mix (0..1)
    const festDist = pos.distanceTo(FESTIVAL_CENTER);
    const pregameDist = pos.distanceTo(PREGAME_CENTER);
    const festivalProximity = THREE.MathUtils.clamp(1 - (festDist - 14) / 42, 0.04, 1);
    const pregameProximity = THREE.MathUtils.clamp(1 - (pregameDist - 12) / 36, 0.03, 1);

    // Detect nearest talkable concert/party NPC within 4.8 units
    let nearbyNpc: WorldHudSnapshot['nearbyNpc'] = null;
    let nearestNpcDist = 4.8;
    if (this.mode === 'walk') {
      for (const npc of this.townAnimated.talkableNpcs) {
        const dist = Math.hypot(pos.x - npc.worldPos.x, pos.z - npc.worldPos.z);
        if (dist < nearestNpcDist) {
          nearestNpcDist = dist;
          nearbyNpc = {
            id: npc.id,
            name: npc.name,
            role: npc.role,
            venue: npc.venue,
          };
        }
      }
    }

    // Nearby contextual interaction prompt
    let nearbyPrompt: NearbyPrompt | null = null;
    if (this.mode === 'walk' || this.mode === 'drive') {
      // 0. Live City Event Bonus Beacon
      const activeEv = !this.activeEventClaimed && this.districtRefs.eventBeacon.visible
        ? LIVE_CITY_EVENTS[this.activeEventIdx]
        : null;
      if (activeEv && Math.hypot(pos.x - activeEv.x, pos.z - activeEv.z) < 7.5) {
        nearbyPrompt = {
          type: 'city_event',
          label: `Claim ${activeEv.title} (+${activeEv.reward} Coins!)`,
          keyHint: 'E',
        };
      }
      // 0b. Nearby 3D World Pickup or Carryable Prop (Walk mode)
      else if (this.mode === 'walk') {
        let nearPk: (typeof this.districtRefs.worldPickups)[number] | null = null;
        let nearPkDist = 3.0;
        for (const pk of this.districtRefs.worldPickups) {
          if (!pk.active) continue;
          const d = Math.hypot(pos.x - pk.worldPos.x, pos.z - pk.worldPos.z);
          if (d < nearPkDist) {
            nearPkDist = d;
            nearPk = pk;
          }
        }
        if (nearPk) {
          nearbyPrompt = {
            type: 'pickup_item',
            label: nearPk.carryable ? `Pick Up ${nearPk.label}` : `Collect ${nearPk.label}`,
            keyHint: 'E',
            pickupId: nearPk.id,
          };
        }
      }

      // 0c. Sleep on Home Studio Bed or City Hospital Recovery Beds!
      if (!nearbyPrompt && this.mode === 'walk' && !this.isSleeping) {
        if (Math.hypot(pos.x - HOME_BED_POS.x, pos.z - HOME_BED_POS.z) < 2.8) {
          nearbyPrompt = {
            type: 'sleep_bed',
            label: 'Sleep in Studio Bed (Restore 100% Energy & HP)',
            keyHint: 'E',
            bedX: HOME_BED_POS.x,
            bedZ: HOME_BED_POS.z,
          };
        } else {
          for (const hBed of this.districtRefs.hospitalBeds) {
            if (Math.hypot(pos.x - hBed.x, pos.z - hBed.z) < 2.9) {
              nearbyPrompt = {
                type: 'sleep_bed',
                label: 'Sleep in Hospital Bed (Full Recovery)',
                keyHint: 'E',
                bedX: hBed.x,
                bedZ: hBed.z,
              };
              break;
            }
          }
        }
      }

      // 1. Secret Golden Pier Vault
      if (!nearbyPrompt && !this.secretFound && Math.hypot(pos.x - 34, pos.z - 36.5) < 4.5) {
        nearbyPrompt = {
          type: 'secret_vault',
          label: 'Open Hidden Swisha Pier Vault (+500 Coins!)',
          keyHint: 'E',
        };
      }
      // 2. Active Career Job Mission Beacon
      else if (
        !nearbyPrompt &&
        this.missionTarget &&
        Math.hypot(pos.x - this.missionTarget.x, pos.z - this.missionTarget.z) < 11.5
      ) {
        nearbyPrompt = {
          type: 'job_mission',
          label: `Complete Mission: ${this.missionTarget.label}`,
          keyHint: 'E',
        };
      }
      // 3. Drive-In Gas Station Refueling (ALL 3 City Gas Stations — works inside car AND on foot!)
      else if (!nearbyPrompt && this.getNearestGasStation(pos)) {
        const station = this.getNearestGasStation(pos)!;
        const fuelPct = Math.round(this.vehicleFuel);
        const carDamaged = this.activeCarIndex >= 0 && (this.carPhysics[this.activeCarIndex]?.hp ?? 100) < 99;
        nearbyPrompt = {
          type: 'gas_refuel',
          label: this.isRefueling
            ? `Pumping Gas... ${fuelPct}%`
            : fuelPct < 99 || carDamaged
              ? `Refuel Car at ${station.name} (${fuelPct}% → 100%)`
              : `${station.name} · Tank 100% Full`,
          keyHint: 'E',
        };
      }
      // 4. Paid Club Entry Gates
      else if (!nearbyPrompt && !this.paidVenues.ama2kfest && pos.x > 13 && pos.x < 41 && pos.z < -15.5 && pos.z > -50) {
        nearbyPrompt = {
          type: 'pay_festival',
          label: `Pay Ama2k Club Entry (${VENUE_ENTRY_FEES.ama2kfest.cost} Coins)`,
          keyHint: 'E',
        };
      } else if (!nearbyPrompt && !this.paidVenues.pregame && pos.x > -40 && pos.x < -14 && pos.z < -15.5 && pos.z > -48) {
        nearbyPrompt = {
          type: 'pay_pregame',
          label: `Pay Pregame Club Entry (${VENUE_ENTRY_FEES.pregame.cost} Coins)`,
          keyHint: 'E',
        };
      }
      // 5. Huss Bank / 3D ATM Kiosks
      else if (
        !nearbyPrompt &&
        (Math.hypot(pos.x - 27, pos.z - -74) < 9.5 ||
          this.districtRefs.atmKiosks.some((atm) => Math.hypot(pos.x - atm.x, pos.z - atm.z) < 4.5))
      ) {
        nearbyPrompt = {
          type: 'bank_atm',
          label: 'Open Huss Bank & ATM',
          keyHint: 'E',
        };
      }
      // 6. Huss Motors Dealership
      else if (!nearbyPrompt && Math.hypot(pos.x - -27, pos.z - -74) < 10.5) {
        nearbyPrompt = {
          type: 'dealership',
          label: 'Open Huss Motors (BMW · Ford · Toyota · Benz · RR)',
          keyHint: 'E',
        };
      }
      // 7. City General Hospital Heal
      else if (!nearbyPrompt && Math.hypot(pos.x - 69, pos.z - -73.5) < 9.5) {
        nearbyPrompt = {
          type: 'hospital_heal',
          label: 'Hospital Checkup (Full HP & Energy · 15 Coins)',
          keyHint: 'E',
        };
      }
      // 8. Huss Mall & Bistro Food
      else if (!nearbyPrompt && Math.hypot(pos.x - 0, pos.z - -102) < 11.5) {
        nearbyPrompt = {
          type: 'bistro_food',
          label: 'Order & Eat Huss Bistro Burger (+Hunger & Energy)',
          keyHint: 'E',
        };
      } else if (!nearbyPrompt && this.mode === 'walk') {
        if (nearbyNpc && nearestNpcDist < 4.2) {
          nearbyPrompt = {
            type: 'talk_npc',
            label: `Talk to ${nearbyNpc.name}`,
            keyHint: 'E',
            npcId: nearbyNpc.id,
          };
        } else if (this.paidVenues.ama2kfest && pos.distanceTo(FESTIVAL_BAR_POS) < 5.6) {
          nearbyPrompt = {
            type: 'drink_festival',
            label: 'Buy Swisha VIP Punch (50 Coins · +45 HP)',
            keyHint: 'E',
          };
        } else if (this.paidVenues.pregame && pos.distanceTo(PREGAME_BAR_POS) < 5.6) {
          nearbyPrompt = {
            type: 'drink_pregame',
            label: 'Buy Red Pregame Cup (30 Coins · +35 HP)',
            keyHint: 'E',
          };
        } else if (pos.distanceTo(DESK_SEAT_POS) < 3.6) {
          nearbyPrompt = {
            type: 'desk',
            label: 'Sit Back at Desk',
            keyHint: 'E',
          };
        } else {
          let nearestIdx = -1;
          let nearestDist = 5.6;
          this.townAnimated.drivableCars.forEach((c, idx) => {
            const d = pos.distanceTo(c.root.position);
            if (d < nearestDist) {
              nearestDist = d;
              nearestIdx = idx;
            }
          });
          if (nearestIdx >= 0) {
            nearbyPrompt = {
              type: 'car',
              label: `Drive ${this.townAnimated.drivableCars[nearestIdx].name}`,
              keyHint: 'F',
              carIndex: nearestIdx,
            };
          } else if (
            (zone === 'ama2kfest' && this.paidVenues.ama2kfest) ||
            (zone === 'pregame' && this.paidVenues.pregame)
          ) {
            nearbyPrompt = {
              type: 'dance_floor',
              label: this.isDancing ? 'Stop Dancing' : 'Dance & Chant HUSS!',
              keyHint: 'G',
            };
          }
        }
      }
    }

    // Detect nearest hinged door within 4.8 units
    let nearbyDoor: WorldHudSnapshot['nearbyDoor'] = null;
    if (this.mode === 'walk' || this.mode === 'desk') {
      let bestDist = 4.8;
      for (const d of this.doors) {
        const dist = Math.hypot(pos.x - d.worldCenter.x, pos.z - d.worldCenter.z);
        if (dist < bestDist) {
          bestDist = dist;
          nearbyDoor = { id: d.id, label: d.label, isOpen: d.isOpen };
        }
      }
    }

    const activeCar =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? this.townAnimated.drivableCars[this.activeCarIndex]
        : null;

    const effectiveCamYaw =
      this.mode === 'drive' && activeCar
        ? activeCar.heading + Math.PI + this.driveLookOffsetYaw
        : this.camYaw;

    const activeCarState =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? this.carPhysics[this.activeCarIndex]
        : null;

    return {
      mode: this.mode,
      zone,
      speedMph: activeCar ? Math.round(Math.abs(activeCar.speed) * 3.1) : 0,
      nearbyPrompt,
      nearbyDoor,
      nearbyNpc,
      festivalProximity,
      pregameProximity,
      currentCarName: activeCar ? activeCar.name : null,
      carHp: activeCarState ? Math.round(activeCarState.hp) : 100,
      carBurning: Boolean(activeCarState?.burning),
      carWrecked: Boolean(activeCarState?.wrecked),
      playerHp: Math.round(this.playerHp),
      maxHp: this.maxHp,
      playerBleeding: this.playerBleedingTimer > 0 && !this.playerDead,
      playerBurning: this.playerBurningTimer > 0 && !this.playerDead,
      playerDead: this.playerDead,
      deathReason: this.deathReason,
      brawlActive: this.brawlActive,
      fuelPercent: Math.round(this.vehicleFuel),
      atGasStation: Boolean(this.getNearestGasStation(pos)),
      isRefueling: this.isRefueling,
      cameraView: this.cameraView,
      activeEmote: this.activeEmote,
      isSwimming: this.isSwimming,
      isSleeping: this.isSleeping,
      isEating: this.eatTimer > 0,
      carriedItemLabel: this.carriedItemLabel,
      activeEventTitle:
        !this.activeEventClaimed && this.districtRefs.eventBeacon.visible
          ? LIVE_CITY_EVENTS[this.activeEventIdx].title
          : null,
      activeEventCoords:
        !this.activeEventClaimed && this.districtRefs.eventBeacon.visible
          ? { x: LIVE_CITY_EVENTS[this.activeEventIdx].x, z: LIVE_CITY_EVENTS[this.activeEventIdx].z }
          : null,
      minimap: {
        playerX: pos.x,
        playerZ: pos.z,
        playerYaw: activeCar ? activeCar.heading : this.playerYaw,
        camYaw: effectiveCamYaw,
        missionX: this.missionTarget ? this.missionTarget.x : null,
        missionZ: this.missionTarget ? this.missionTarget.z : null,
        cars: this.townAnimated.drivableCars.map((c) => ({
          x: c.root.position.x,
          z: c.root.position.z,
        })),
        rivals: this.townAnimated.clubFighters.map((f) => ({
          x: f.pos.x,
          z: f.pos.z,
          knockedOut: f.knockedOutTimer > 0,
          aggro: f.aggroPlayer || this.brawlActive,
        })),
      },
    };
  }

  private pushHudSnapshot(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 140) return;
    this.lastHudPush = now;
    this.callbacks.onHudSnapshot(this.computeHudSnapshot());
  }

  private handlePointerDown(e: PointerEvent): void {
    if (e.button !== 0) return;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.pointerDragDist = 0;

    // Begin 360° camera look-around drag in walk or drive mode
    if (this.mode === 'walk' || this.mode === 'drive') {
      this.lookPointerId = e.pointerId;
      this.lastLookX = e.clientX;
      this.lastLookY = e.clientY;
    } else {
      // Desk mode: click immediately (OrbitControls handles drag)
      this.performCanvasTap(e.clientX, e.clientY);
    }
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.lookPointerId === e.pointerId && (this.mode === 'walk' || this.mode === 'drive')) {
      const dx = e.clientX - this.lastLookX;
      const dy = e.clientY - this.lastLookY;
      this.lastLookX = e.clientX;
      this.lastLookY = e.clientY;
      this.pointerDragDist += Math.hypot(dx, dy);

      if (this.mode === 'walk') {
        this.camYaw -= dx * 0.0068;
      } else {
        this.driveLookOffsetYaw -= dx * 0.0068;
      }
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045, 0.06, 1.04);
      return;
    }

    const now = performance.now();
    if (now - this.lastHoverCheck < 80) return;
    this.lastHoverCheck = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableTargets, false);
    const interactive =
      hits.length > 0 &&
      ((hits[0].object.userData.action === 'huss_click' && this.mode === 'desk') ||
        (hits[0].object.userData.action === 'enter_car' && this.mode !== 'drive') ||
        hits[0].object.userData.action === 'toggle_door' ||
        hits[0].object.userData.action === 'talk_npc' ||
        (hits[0].object.userData.action === 'fomo_drone' && this.fomoDrone.active));
    this.renderer.domElement.style.cursor = interactive ? 'pointer' : 'grab';
  }

  private handlePointerUp(e: PointerEvent): void {
    if (this.lookPointerId === e.pointerId) {
      this.lookPointerId = null;
      // Treat quick tap without dragging as a 3D world interaction tap
      if (this.pointerDragDist < 9) {
        this.performCanvasTap(this.pointerDownX, this.pointerDownY);
      }
    }
  }

  private performCanvasTap(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableTargets, false);
    if (hits.length === 0) return;

    const action = hits[0].object.userData.action;
    if (action === 'fomo_drone' && this.fomoDrone.active) {
      this.fomoDrone.active = false;
      this.fomoDrone.root.visible = false;
      this.nextDroneCooldown = 18 + Math.random() * 10;
      this.spawnCoinBurst(
        this.fomoDrone.root.position.x,
        this.fomoDrone.root.position.y,
        this.fomoDrone.root.position.z,
        12
      );
      this.callbacks.onDronePop(clientX, clientY);
    } else if (action === 'huss_click' && this.mode === 'desk') {
      this.callbacks.onHussClick(clientX, clientY);
    } else if (action === 'enter_car' && this.mode !== 'drive') {
      const idx = hits[0].object.userData.carIndex as number;
      this.enterCar(idx);
    } else if (action === 'toggle_door') {
      const doorId = hits[0].object.userData.doorId as DoorRig['id'];
      this.toggleDoorById(doorId);
    } else if (action === 'talk_npc') {
      const npcId = hits[0].object.userData.npcId as string;
      if (npcId) {
        this.callbacks.onNpcClick(npcId);
      }
    }
  }

  private handleResize(): void {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  /** Resolve collisions against expanded enclosed room walls & wider hinged doors */
  private resolveRoomCollisions(prevX: number, prevZ: number, nextX: number, nextZ: number): [number, number] {
    const homeDoor = this.doors.find((d) => d.id === 'home');
    const pgDoor = this.doors.find((d) => d.id === 'pregame_house');
    const vipDoor = this.doors.find((d) => d.id === 'vip_lounge');

    // 1. Expanded Luxury Home Studio Loft (interior x: -5.8..5.8, z: -4.6..4.6; east doorway x=5.8, z: -1.0..1.0)
    const homeDoorOpen = Boolean(homeDoor?.isOpen);
    const inHome = prevX > -5.8 && prevX < 5.8 && prevZ > -4.6 && prevZ < 4.6;
    if (inHome) {
      nextZ = THREE.MathUtils.clamp(nextZ, -4.15, 4.15);
      nextX = Math.max(nextX, -5.3);
      const inHomeDoorGap = nextZ > -0.96 && nextZ < 0.96;
      if (!(homeDoorOpen && inHomeDoorGap)) {
        nextX = Math.min(nextX, 5.32);
      }
    } else if (nextX > -6.2 && nextX < 6.2 && nextZ > -5.0 && nextZ < 5.0) {
      const enteringViaDoor = prevX >= 5.75 && homeDoorOpen && nextZ > -0.96 && nextZ < 0.96;
      if (!enteringViaDoor) {
        if (prevX >= 5.8) nextX = Math.max(nextX, 6.22);
        else if (prevX <= -5.8) nextX = Math.min(nextX, -6.22);
        else if (prevZ >= 4.6) nextZ = Math.max(nextZ, 5.02);
        else if (prevZ <= -4.6) nextZ = Math.min(nextZ, -5.02);
      }
    }

    // 2. Expanded Pregame Nightclub (interior x: -40..-14, z: -48..-22; south doorway x: -28.8..-25.2, z=-22.0)
    const pgDoorOpen = Boolean(pgDoor?.isOpen);
    const inPg = prevX > -40.0 && prevX < -14.0 && prevZ > -48.0 && prevZ < -22.0;
    if (inPg) {
      nextX = THREE.MathUtils.clamp(nextX, -39.4, -14.6);
      nextZ = Math.max(nextZ, -47.4);
      const inPgGap = nextX > -28.75 && nextX < -25.25;
      if (!(pgDoorOpen && inPgGap)) {
        nextZ = Math.min(nextZ, -22.55);
      }
    } else if (nextX > -40.5 && nextX < -13.5 && nextZ > -48.5 && nextZ < -21.5) {
      const enteringPg = prevZ >= -22.0 && pgDoorOpen && nextX > -28.75 && nextX < -25.25;
      if (!enteringPg) {
        if (prevZ >= -22.0) nextZ = Math.max(nextZ, -21.45);
        else if (prevZ <= -48.0) nextZ = Math.min(nextZ, -48.55);
        else if (prevX <= -40.0) nextX = Math.min(nextX, -40.55);
        else nextX = Math.max(nextX, -13.45);
      }
    }

    // 3. Colossal Ama2k Super-Club (interior x: 13..41, z: -51..-22; south doorway x: 25.1..28.9, z=-22.0)
    const vipDoorOpen = Boolean(vipDoor?.isOpen);
    const inAma = prevX > 13.0 && prevX < 41.0 && prevZ > -51.0 && prevZ < -22.0;
    if (inAma) {
      nextX = THREE.MathUtils.clamp(nextX, 13.6, 40.4);
      nextZ = Math.max(nextZ, -50.4);
      const inAmaGap = nextX > 25.15 && nextX < 28.85;
      if (!(vipDoorOpen && inAmaGap)) {
        nextZ = Math.min(nextZ, -22.55);
      }
    } else if (nextX > 12.5 && nextX < 41.5 && nextZ > -51.5 && nextZ < -21.5) {
      const enteringAma = prevZ >= -22.0 && vipDoorOpen && nextX > 25.15 && nextX < 28.85;
      if (!enteringAma) {
        if (prevZ >= -22.0) nextZ = Math.max(nextZ, -21.45);
        else if (prevZ <= -51.0) nextZ = Math.min(nextZ, -51.55);
        else if (prevX <= 13.0) nextX = Math.min(nextX, 12.45);
        else nextX = Math.max(nextX, 41.55);
      }
    }

    // 4. Hollow Walk-Inside Accessible Civic & Commercial Buildings (solid back/left/right walls + open front doorway!)
    const wt = 0.68;
    for (const [cx, cz, w, d, doorW] of ACCESSIBLE_BUILDINGS) {
      const minX = cx - w / 2;
      const maxX = cx + w / 2;
      const minZ = cz - d / 2;
      const maxZ = cz + d / 2;
      const doorHalf = doorW / 2 - 0.35;
      const wasInside = prevX > minX + 0.2 && prevX < maxX - 0.2 && prevZ > minZ + 0.2 && prevZ < maxZ - 0.2;
      if (wasInside) {
        nextX = THREE.MathUtils.clamp(nextX, minX + wt, maxX - wt);
        nextZ = Math.max(nextZ, minZ + wt);
        const inDoorGap = nextX > cx - doorHalf && nextX < cx + doorHalf;
        if (!inDoorGap) {
          nextZ = Math.min(nextZ, maxZ - wt);
        }
      } else if (nextX > minX - 0.52 && nextX < maxX + 0.52 && nextZ > minZ - 0.52 && nextZ < maxZ + 0.52) {
        const enteringViaDoor = prevZ >= maxZ - 0.25 && nextX > cx - doorHalf && nextX < cx + doorHalf;
        if (!enteringViaDoor) {
          if (prevZ >= maxZ) nextZ = Math.max(nextZ, maxZ + 0.52);
          else if (prevZ <= minZ) nextZ = Math.min(nextZ, minZ - 0.52);
          else if (prevX <= minX) nextX = Math.min(nextX, minX - 0.52);
          else nextX = Math.max(nextX, maxX + 0.52);
        }
      }
    }

    // 4b. Non-Enterable Solid City Structures (Towers, Mansion, Fountain, Cafe, Arcade)
    const bPad = 0.58;
    for (const [minX, maxX, minZ, maxZ] of CITY_SOLID_BUILDINGS) {
      const bMinX = minX - bPad;
      const bMaxX = maxX + bPad;
      const bMinZ = minZ - bPad;
      const bMaxZ = maxZ + bPad;
      if (nextX > bMinX && nextX < bMaxX && nextZ > bMinZ && nextZ < bMaxZ) {
        const wasOutX = prevX <= bMinX || prevX >= bMaxX;
        const wasOutZ = prevZ <= bMinZ || prevZ >= bMaxZ;
        if (wasOutX && !wasOutZ) {
          nextX = prevX <= bMinX ? bMinX : bMaxX;
        } else if (wasOutZ && !wasOutX) {
          nextZ = prevZ <= bMinZ ? bMinZ : bMaxZ;
        } else {
          const dxMin = Math.abs(nextX - bMinX);
          const dxMax = Math.abs(bMaxX - nextX);
          const dzMin = Math.abs(nextZ - bMinZ);
          const dzMax = Math.abs(bMaxZ - nextZ);
          const minDist = Math.min(dxMin, dxMax, dzMin, dzMax);
          if (minDist === dxMin) nextX = bMinX;
          else if (minDist === dxMax) nextX = bMaxX;
          else if (minDist === dzMin) nextZ = bMinZ;
          else nextZ = bMaxZ;
        }
      }
    }

    // 4c. Solid 3D Interior & Exterior World Objects (desks, beds, counters, fire engine, gas pumps, villa, ATMs, poles)
    const objPad = 0.44;
    for (const [minX, maxX, minZ, maxZ, topY, isBed] of SOLID_WORLD_OBJECTS) {
      if (isBed && this.isSleeping) continue;
      // Allow walking on top of low objects if jumping above them!
      if (this.playerPos.y >= topY - 0.16) continue;
      const oMinX = minX - objPad;
      const oMaxX = maxX + objPad;
      const oMinZ = minZ - objPad;
      const oMaxZ = maxZ + objPad;
      if (nextX > oMinX && nextX < oMaxX && nextZ > oMinZ && nextZ < oMaxZ) {
        const wasOutX = prevX <= oMinX || prevX >= oMaxX;
        const wasOutZ = prevZ <= oMinZ || prevZ >= oMaxZ;
        if (wasOutX && !wasOutZ) {
          nextX = prevX <= oMinX ? oMinX : oMaxX;
        } else if (wasOutZ && !wasOutX) {
          nextZ = prevZ <= oMinZ ? oMinZ : oMaxZ;
        } else {
          const dxMin = Math.abs(nextX - oMinX);
          const dxMax = Math.abs(oMaxX - nextX);
          const dzMin = Math.abs(nextZ - oMinZ);
          const dzMax = Math.abs(oMaxZ - nextZ);
          const minDist = Math.min(dxMin, dxMax, dzMin, dzMax);
          if (minDist === dxMin) nextX = oMinX;
          else if (minDist === dxMax) nextX = oMaxX;
          else if (minDist === dzMin) nextZ = oMinZ;
          else nextZ = oMaxZ;
        }
      }
    }

    // 5. Solid Parked & Driving Cars — exact Oriented Bounding Box (OBB) collision matching 1.38x cars!
    for (let i = 0; i < this.townAnimated.drivableCars.length; i++) {
      const c = this.townAnimated.drivableCars[i];
      const carTopY = c.isMotorcycle ? 1.25 : 2.15;
      if (this.playerPos.y >= carTopY - 0.18) continue;
      const halfW = c.isMotorcycle ? 0.82 : 1.72;
      const halfL = c.isMotorcycle ? 1.55 : 3.32;
      const dx = nextX - c.root.position.x;
      const dz = nextZ - c.root.position.z;
      const cosH = Math.cos(c.heading);
      const sinH = Math.sin(c.heading);
      // Transform player position into car's local coordinates (car forward is +Z in local frame)
      const localX = dx * cosH - dz * sinH;
      const localZ = dx * sinH + dz * cosH;
      if (Math.abs(localX) < halfW && Math.abs(localZ) < halfL) {
        const penX = halfW - Math.abs(localX);
        const penZ = halfL - Math.abs(localZ);
        let pushLocalX = 0;
        let pushLocalZ = 0;
        if (penX < penZ) {
          pushLocalX = localX >= 0 ? penX : -penX;
        } else {
          pushLocalZ = localZ >= 0 ? penZ : -penZ;
        }
        nextX += pushLocalX * cosH + pushLocalZ * sinH;
        nextZ += -pushLocalX * sinH + pushLocalZ * cosH;
      }
    }

    // 5b. Solid AI Traffic Cars (OBB collision along X axis)
    for (let i = 0; i < this.townAnimated.trafficCars.length; i++) {
      const tc = this.townAnimated.trafficCars[i];
      const dx = nextX - tc.root.position.x;
      const dz = nextZ - tc.root.position.z;
      const halfL = 2.05;
      const halfW = 1.22;
      if (Math.abs(dx) < halfL && Math.abs(dz) < halfW) {
        const penX = halfL - Math.abs(dx);
        const penZ = halfW - Math.abs(dz);
        if (penX < penZ) {
          nextX += dx >= 0 ? penX : -penX;
        } else {
          nextZ += dz >= 0 ? penZ : -penZ;
        }
      }
    }

    return [nextX, nextZ];
  }

  /** Solid person-to-person separation so players and NPCs cannot walk through each other! */
  private resolvePersonCollisions(nextX: number, nextZ: number): [number, number] {
    const minDist = 1.02;
    const minDistSq = minDist * minDist;

    // 1. Sidewalk & Club NPCs
    for (let i = 0; i < this.townAnimated.npcs.length; i++) {
      const st = this.npcPhysics[i];
      if (st && (st.dead || st.knockedDown)) continue;
      const npc = this.townAnimated.npcs[i];
      const dx = nextX - npc.root.position.x;
      const dz = nextZ - npc.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const overlap = minDist - d;
        const nx = dx / d;
        const nz = dz / d;
        nextX += nx * overlap * 0.72;
        nextZ += nz * overlap * 0.72;
        // Gently nudge walking NPC aside so crowds feel alive and physical
        if (npc.behavior === 'walk') {
          npc.root.position.x -= nx * overlap * 0.28;
          npc.root.position.z -= nz * overlap * 0.28;
        }
      }
    }

    // 2. Talkable Concert / Club NPCs
    for (const tNpc of this.townAnimated.talkableNpcs) {
      const dx = nextX - tNpc.worldPos.x;
      const dz = nextZ - tNpc.worldPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const overlap = minDist - d;
        nextX += (dx / d) * overlap;
        nextZ += (dz / d) * overlap;
      }
    }

    // 3. Club Fighters
    for (const f of this.townAnimated.clubFighters) {
      if (f.knockedOutTimer > 0) continue;
      const dx = nextX - f.pos.x;
      const dz = nextZ - f.pos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const overlap = minDist - d;
        const nx = dx / d;
        const nz = dz / d;
        nextX += nx * overlap * 0.65;
        nextZ += nz * overlap * 0.65;
        f.pos.x -= nx * overlap * 0.35;
        f.pos.z -= nz * overlap * 0.35;
        f.root.position.x = f.pos.x;
        f.root.position.z = f.pos.z;
      }
    }

    // 4. Working Building NPCs (solid people inside Police HQ, Hospital, Bank, Mall, School, etc.)
    for (const w of this.districtRefs.workers) {
      const dx = nextX - w.worldPos.x;
      const dz = nextZ - w.worldPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const overlap = minDist - d;
        nextX += (dx / d) * overlap;
        nextZ += (dz / d) * overlap;
      }
    }

    // 5. Solid Multiplayer Friends — cannot phase through connected players!
    for (const rig of this.remoteAvatars.values()) {
      const dx = nextX - rig.root.position.x;
      const dz = nextZ - rig.root.position.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDistSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const overlap = minDist - d;
        nextX += (dx / d) * overlap;
        nextZ += (dz / d) * overlap;
      }
    }

    return [nextX, nextZ];
  }

  /** Smooth slide-along-wall building collision solver for all drivable vehicles */
  private resolveCarCollisions(prevX: number, prevZ: number, nextX: number, nextZ: number): [number, number] {
    const pad = 1.65;
    let x = nextX;
    let z = nextZ;

    for (const [minX, maxX, minZ, maxZ] of CAR_BUILDING_COLLIDERS) {
      const bMinX = minX - pad;
      const bMaxX = maxX + pad;
      const bMinZ = minZ - pad;
      const bMaxZ = maxZ + pad;

      if (x > bMinX && x < bMaxX && z > bMinZ && z < bMaxZ) {
        // Resolve along whichever axis was outside previously so cars smoothly slide along walls!
        const wasOutX = prevX <= bMinX || prevX >= bMaxX;
        const wasOutZ = prevZ <= bMinZ || prevZ >= bMaxZ;
        if (wasOutX && !wasOutZ) {
          x = prevX <= bMinX ? bMinX : bMaxX;
        } else if (wasOutZ && !wasOutX) {
          z = prevZ <= bMinZ ? bMinZ : bMaxZ;
        } else {
          // Corner or spawn overlap: push out along nearest edge
          const dxMin = Math.abs(x - bMinX);
          const dxMax = Math.abs(bMaxX - x);
          const dzMin = Math.abs(z - bMinZ);
          const dzMax = Math.abs(bMaxZ - z);
          const minDist = Math.min(dxMin, dxMax, dzMin, dzMax);
          if (minDist === dxMin) x = bMinX;
          else if (minDist === dxMax) x = bMaxX;
          else if (minDist === dzMin) z = bMinZ;
          else z = bMaxZ;
        }
      }
    }

    return [x, z];
  }

  /** Zero-GC particle burst for Blood, Fire, Smoke, and Metal Crash Sparks */
  private spawnFxBurst(
    kind: FxParticle['kind'],
    x: number,
    y: number,
    z: number,
    count: number,
    speed = 4.5
  ): void {
    let spawned = 0;
    for (const p of this.fxParticles) {
      if (p.life > 0) continue;
      p.kind = kind;
      p.mesh.visible = true;
      p.mesh.position.set(
        x + (Math.random() - 0.5) * 0.45,
        y + (Math.random() - 0.5) * 0.35,
        z + (Math.random() - 0.5) * 0.45
      );
      const ang = Math.random() * Math.PI * 2;
      if (kind === 'blood') {
        const sp = speed * (0.45 + Math.random() * 0.75);
        p.vel.set(Math.cos(ang) * sp, 1.4 + Math.random() * 2.8, Math.sin(ang) * sp);
        p.maxLife = 0.55 + Math.random() * 0.35;
        p.gravity = 12.5;
        p.growRate = -0.35;
        p.baseScale = 0.45 + Math.random() * 0.45;
        p.mat.color.setHex(Math.random() < 0.65 ? 0xdc2626 : 0x991b1b);
        p.mat.opacity = 0.94;
      } else if (kind === 'fire') {
        p.vel.set(
          Math.cos(ang) * speed * 0.45,
          2.2 + Math.random() * 3.4,
          Math.sin(ang) * speed * 0.45
        );
        p.maxLife = 0.42 + Math.random() * 0.32;
        p.gravity = -1.6;
        p.growRate = 1.2;
        p.baseScale = 0.85 + Math.random() * 0.75;
        const r = Math.random();
        p.mat.color.setHex(r < 0.35 ? 0xfef08a : r < 0.75 ? 0xf97316 : 0xef4444);
        p.mat.opacity = 0.9;
      } else if (kind === 'smoke') {
        p.vel.set(
          Math.cos(ang) * speed * 0.35,
          1.7 + Math.random() * 2.2,
          Math.sin(ang) * speed * 0.35
        );
        p.maxLife = 1.0 + Math.random() * 0.75;
        p.gravity = -0.7;
        p.growRate = 2.1;
        p.baseScale = 1.1 + Math.random() * 0.7;
        p.mat.color.setHex(Math.random() < 0.5 ? 0x1f2937 : 0x374151);
        p.mat.opacity = 0.68;
      } else if (kind === 'splash') {
        const sp = speed * (0.4 + Math.random() * 0.7);
        p.vel.set(Math.cos(ang) * sp, 1.5 + Math.random() * 2.2, Math.sin(ang) * sp);
        p.maxLife = 0.42 + Math.random() * 0.25;
        p.gravity = 10.5;
        p.growRate = 0.2;
        p.baseScale = 0.42 + Math.random() * 0.35;
        p.mat.color.setHex(Math.random() < 0.55 ? 0xe0f2fe : 0x38bdf8);
        p.mat.opacity = 0.85;
      } else {
        // Metallic crash sparks
        const sp = speed * (0.7 + Math.random() * 0.85);
        p.vel.set(Math.cos(ang) * sp, 2.5 + Math.random() * 4.2, Math.sin(ang) * sp);
        p.maxLife = 0.35 + Math.random() * 0.28;
        p.gravity = 13.5;
        p.growRate = -0.5;
        p.baseScale = 0.35 + Math.random() * 0.35;
        p.mat.color.setHex(Math.random() < 0.5 ? 0xfef08a : 0xf59e0b);
        p.mat.opacity = 1.0;
      }
      p.life = p.maxLife;
      p.mesh.scale.setScalar(p.baseScale);
      spawned++;
      if (spawned >= count) break;
    }
  }

  private spawnBloodPuddle(x: number, z: number, scale = 1.0): void {
    let target = this.bloodPuddles.find((p) => p.life <= 0);
    if (!target) {
      // Reuse oldest puddle
      target = this.bloodPuddles.reduce((a, b) => (a.life < b.life ? a : b));
    }
    const gY = this.groundHeightAt(x, z);
    target.mesh.visible = true;
    target.mesh.position.set(x, gY + 0.025, z);
    target.mesh.rotation.z = Math.random() * Math.PI * 2;
    target.mesh.scale.setScalar(0.2);
    target.targetScale = scale * (0.85 + Math.random() * 0.45);
    target.maxLife = 18;
    target.life = 18;
    target.mat.opacity = 0.82;
  }

  private spawnShockwave(x: number, z: number): void {
    for (const s of this.shockwaves) {
      if (s.life <= 0) {
        s.mesh.visible = true;
        s.mesh.position.set(x, -0.15, z);
        s.mesh.scale.setScalar(0.4);
        s.life = s.maxLife;
        s.mat.opacity = 0.92;
        return;
      }
    }
  }

  /** Apply crash/blast damage to any drivable vehicle; triggers smoking, engine fire & explosion! */
  private damageDrivableCar(carIdx: number, dmg: number, isBlast = false): void {
    const car = this.townAnimated.drivableCars[carIdx];
    const st = this.carPhysics[carIdx];
    if (!car || !st || st.wrecked || dmg <= 0) return;

    st.hp = Math.max(0, st.hp - dmg);
    const hoodX = car.root.position.x + Math.sin(car.heading) * 1.45;
    const hoodZ = car.root.position.z + Math.cos(car.heading) * 1.45;

    if (!isBlast) {
      this.spawnFxBurst('spark', hoodX, 0.55, hoodZ, 8, 5.5);
    }

    if (st.hp <= 25 && !st.burning && st.hp > 0) {
      st.burning = true;
      st.burnTimer = 5.5;
      this.spawnFxBurst('fire', hoodX, 0.7, hoodZ, 8, 3.2);
      if (this.mode === 'drive' && this.activeCarIndex === carIdx) {
        this.callbacks.onCarAlert('ENGINE ON FIRE!! BAIL OUT NOW!', 'rose');
        this.avatarRig.setSpeech('CAR IS ON FIRE!!', this.maxAnisotropy);
      }
    }

    if (st.hp <= 0) {
      this.detonateDrivableCar(carIdx);
    }
  }

  private detonateDrivableCar(carIdx: number): void {
    const car = this.townAnimated.drivableCars[carIdx];
    const st = this.carPhysics[carIdx];
    if (!car || !st || st.wrecked) return;

    st.hp = 0;
    st.burning = false;
    st.wrecked = true;
    st.wreckTimer = 15.0;
    car.speed = 0;
    if (car.exhaustFlames) car.exhaustFlames.visible = false;

    const ex = car.root.position.x;
    const ez = car.root.position.z;

    // Char the vehicle body dark
    const paintMat = car.root.userData.paintMat as THREE.MeshStandardMaterial | undefined;
    if (paintMat) {
      paintMat.color.setHex(0x1e222b);
    }

    // Massive Fireball + Smoke + Sparks + Shockwave + Shake + Boom SFX
    this.spawnFxBurst('fire', ex, 0.9, ez, 24, 9.5);
    this.spawnFxBurst('smoke', ex, 1.3, ez, 18, 6.0);
    this.spawnFxBurst('spark', ex, 1.0, ez, 16, 11.5);
    this.spawnShockwave(ex, ez);
    this.cameraShake = Math.max(this.cameraShake, 0.95);
    this.callbacks.onExplosionSfx();
    this.callbacks.onCarAlert(`${car.name} EXPLODED!`, 'rose');

    // Blast damage to player (inside car or nearby)
    if (this.mode === 'drive' && this.activeCarIndex === carIdx) {
      this.exitCar();
      this.playerBurningTimer = 5.0;
      this.applyDamageToPlayer(100, 'Car Explosion', true);
    } else if (this.mode === 'walk' && !this.playerDead) {
      const pdx = this.playerPos.x - ex;
      const pdz = this.playerPos.z - ez;
      const pDist = Math.hypot(pdx, pdz);
      if (pDist < 7.8) {
        const falloff = 1 - pDist / 7.8;
        const nx = pDist > 0.1 ? pdx / pDist : 1;
        const nz = pDist > 0.1 ? pdz / pDist : 0;
        this.playerVelX += nx * 13 * falloff;
        this.playerVelZ += nz * 13 * falloff;
        this.playerVelY = Math.max(this.playerVelY, 6.2 * falloff);
        this.isGrounded = false;
        this.playerBurningTimer = Math.max(this.playerBurningTimer, 4.2);
        this.applyDamageToPlayer(Math.round(88 * falloff), 'Car Explosion', true);
      }
    }

    // Blast nearby pedestrians & club fighters
    for (let i = 0; i < this.townAnimated.npcs.length; i++) {
      const npc = this.townAnimated.npcs[i];
      const dx = npc.root.position.x - ex;
      const dz = npc.root.position.z - ez;
      const dist = Math.hypot(dx, dz);
      if (dist < 9.0) {
        const nx = dist > 0.1 ? dx / dist : 1;
        const nz = dist > 0.1 ? dz / dist : 0;
        this.hitNpcWithForce(i, nx * 12, 7.5, nz * 12, 95, true);
      }
    }

    // Chain-damage other parked cars within 6.5m
    for (let j = 0; j < this.townAnimated.drivableCars.length; j++) {
      if (j === carIdx) continue;
      const other = this.townAnimated.drivableCars[j];
      const dist = Math.hypot(other.root.position.x - ex, other.root.position.z - ez);
      if (dist < 6.5) {
        this.damageDrivableCar(j, Math.round(52 * (1 - dist / 6.5)), true);
      }
    }
    this.pushHudSnapshot(true);
  }

  /** Hit a pedestrian NPC with realistic launch, tumble, blood splatter, bleeding & optional fire */
  private hitNpcWithForce(
    idx: number,
    vx: number,
    vy: number,
    vz: number,
    dmg: number,
    ignite = false
  ): void {
    const npc = this.townAnimated.npcs[idx];
    const st = this.npcPhysics[idx];
    if (!npc || !st) return;

    st.hp = Math.max(0, st.hp - dmg);
    st.knockedDown = true;
    st.vx = vx;
    st.vy = Math.max(st.vy, vy);
    st.vz = vz;
    st.rotVelX = (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 5);
    st.rotVelZ = (Math.random() - 0.5) * 8;
    if (ignite) st.burnTimer = Math.max(st.burnTimer, 5.5);

    this.spawnFxBurst('blood', npc.root.position.x, npc.root.position.y + 1.1, npc.root.position.z, 10, 5.2);
    this.spawnBloodPuddle(npc.root.position.x, npc.root.position.z, st.hp <= 0 ? 1.4 : 0.9);

    if (st.hp <= 0) {
      st.dead = true;
      st.timer = 13.0;
    } else {
      st.timer = Math.max(st.timer, 5.5);
    }
  }

  private groundHeightAt(x: number, z: number): number {
    if (x > -5.85 && x < 5.85 && z > -4.65 && z < 4.65) {
      return 0.02;
    }
    return -0.22;
  }

  /** Computes real physical support height (floor + jumpable solid object tops & car roofs) */
  private supportHeightAt(x: number, z: number, curY: number): number {
    let supportY = this.groundHeightAt(x, z);
    const pad = 0.24;
    for (const [minX, maxX, minZ, maxZ, topY] of SOLID_WORLD_OBJECTS) {
      if (curY >= topY - 0.22 && x > minX - pad && x < maxX + pad && z > minZ - pad && z < maxZ + pad) {
        if (topY > supportY) supportY = topY;
      }
    }
    for (let i = 0; i < this.townAnimated.drivableCars.length; i++) {
      const c = this.townAnimated.drivableCars[i];
      const carTopY = c.isMotorcycle ? 1.25 : 2.15;
      if (curY < carTopY - 0.24) continue;
      const halfW = c.isMotorcycle ? 0.72 : 1.55;
      const halfL = c.isMotorcycle ? 1.4 : 3.05;
      const dx = x - c.root.position.x;
      const dz = z - c.root.position.z;
      const cosH = Math.cos(c.heading);
      const sinH = Math.sin(c.heading);
      const localX = dx * cosH - dz * sinH;
      const localZ = dx * sinH + dz * cosH;
      if (Math.abs(localX) < halfW && Math.abs(localZ) < halfL && carTopY > supportY) {
        supportY = carTopY;
      }
    }
    return supportY;
  }

  private tickClubCombat(dt: number, elapsed: number): void {
    // Player timers & passive out-of-combat HP recovery
    if (this.attackCooldown > 0) this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    if (this.attackAnimTimer > 0) this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
      if (this.muzzleFlashTimer <= 0) {
        this.avatarRig.muzzleFlash.visible = false;
      }
    }
    if (this.holdingFire && this.mode === 'walk' && this.attackCooldown <= 0) {
      this.triggerPlayerAttack();
    }

    if (this.hpRegenDelay > 0) {
      this.hpRegenDelay = Math.max(0, this.hpRegenDelay - dt);
    } else if (this.playerHp < this.maxHp) {
      this.playerHp = Math.min(this.maxHp, this.playerHp + 6.5 * dt);
    }

    // Periodic organic club brawls inside the nightclubs so the clubs always feel alive!
    this.autoBrawlTimer -= dt;
    if (this.autoBrawlTimer <= 0) {
      this.autoBrawlTimer = 14;
      // Only auto-skirmish among NPCs without bothering player unless player joins
    }

    // Tick glowing blaster bolts
    for (const b of this.bolts) {
      if (b.life <= 0) continue;
      b.life -= dt;
      b.mesh.position.addScaledVector(b.vel, dt);

      if (b.life <= 0) {
        b.mesh.visible = false;
        continue;
      }

      // Check hits against club fighters
      let consumed = false;
      for (const f of this.townAnimated.clubFighters) {
        if (f.knockedOutTimer > 0 || f.id === b.ownerId) continue;
        if (!b.fromPlayer && f.team === b.ownerTeam) continue;
        const dx = b.mesh.position.x - f.pos.x;
        const dz = b.mesh.position.z - f.pos.z;
        if (dx * dx + dz * dz < 1.1) {
          const speed = Math.hypot(b.vel.x, b.vel.z) || 1;
          this.damageFighter(f, b.damage, b.fromPlayer, b.vel.x / speed, b.vel.z / speed);
          b.life = 0;
          b.mesh.visible = false;
          consumed = true;
          break;
        }
      }
      if (consumed) continue;

      // Check enemy bolts hitting the player in walk mode
      if (!b.fromPlayer && this.mode === 'walk') {
        const dx = b.mesh.position.x - this.playerPos.x;
        const dz = b.mesh.position.z - this.playerPos.z;
        if (dx * dx + dz * dz < 0.9) {
          b.life = 0;
          b.mesh.visible = false;
          this.applyDamageToPlayer(b.damage);
        }
      }
    }

    // Tick rival club fighters & shooters
    const playerInPregame =
      this.mode === 'walk' &&
      this.playerPos.x > -40 &&
      this.playerPos.x < -14 &&
      this.playerPos.z > -48 &&
      this.playerPos.z < -22;
    const playerInAma2k =
      this.mode === 'walk' &&
      this.playerPos.x > 13 &&
      this.playerPos.x < 41 &&
      this.playerPos.z > -51 &&
      this.playerPos.z < -22;

    for (const f of this.townAnimated.clubFighters) {
      if (f.speechTimer > 0) {
        f.speechTimer -= dt;
        if (f.speechTimer <= 0) f.speechSprite.visible = false;
      }

      // Update 3D HP bar scale & billboard toward camera
      const hpRatio = Math.max(0.01, f.hp / f.maxHp);
      f.hpFillMesh.scale.x = hpRatio;
      f.hpFillMesh.parent?.lookAt(this.camera.position);

      // Knocked out recovery
      if (f.knockedOutTimer > 0) {
        f.knockedOutTimer -= dt;
        f.koStarsGroup.rotation.y += dt * 4.5;
        if (f.knockedOutTimer <= 0) {
          f.hp = f.maxHp;
          f.root.rotation.x = 0;
          f.pos.y = -0.22;
          f.root.position.copy(f.pos);
          f.koStarsGroup.visible = false;
          f.setSpeech('BACK UP!', this.maxAnisotropy);
        }
        continue;
      }

      if (f.attackCooldown > 0) f.attackCooldown = Math.max(0, f.attackCooldown - dt);

      const playerInMyClub =
        (f.venue === 'pregame' && playerInPregame) || (f.venue === 'ama2kfest' && playerInAma2k);

      // Choose combat target: aggroed player in same club, or opposing club crew member
      let targetX: number | null = null;
      let targetZ: number | null = null;
      let targetFighter: ClubFighterRig | null = null;
      let targetingPlayer = false;

      if (playerInMyClub && (f.aggroPlayer || (this.brawlActive && Math.hypot(this.playerPos.x - f.pos.x, this.playerPos.z - f.pos.z) < 11))) {
        targetX = this.playerPos.x;
        targetZ = this.playerPos.z;
        targetingPlayer = true;
      } else {
        // Fight opposite team inside the same club!
        let bestDist = Infinity;
        for (const other of this.townAnimated.clubFighters) {
          if (other.id === f.id || other.venue !== f.venue || other.team === f.team || other.knockedOutTimer > 0) {
            continue;
          }
          const d = Math.hypot(other.pos.x - f.pos.x, other.pos.z - f.pos.z);
          if (d < bestDist) {
            bestDist = d;
            targetFighter = other;
            targetX = other.pos.x;
            targetZ = other.pos.z;
          }
        }
      }

      if (targetX !== null && targetZ !== null) {
        const dx = targetX - f.pos.x;
        const dz = targetZ - f.pos.z;
        const dist = Math.hypot(dx, dz);
        const desiredRange = f.hasBlaster ? 7.5 : 2.1;

        f.yaw = Math.atan2(dx, dz);
        f.root.rotation.y = f.yaw;

        if (dist > desiredRange) {
          const moveSpeed = this.brawlActive ? 3.8 : 2.5;
          f.pos.x += (dx / dist) * moveSpeed * dt;
          f.pos.z += (dz / dist) * moveSpeed * dt;
          // Prevent club fighters from walking through each other
          for (const other of this.townAnimated.clubFighters) {
            if (other.id === f.id || other.knockedOutTimer > 0) continue;
            const sdx = f.pos.x - other.pos.x;
            const sdz = f.pos.z - other.pos.z;
            const sdSq = sdx * sdx + sdz * sdz;
            if (sdSq < 0.92 && sdSq > 0.0001) {
              const sd = Math.sqrt(sdSq);
              const push = (0.96 - sd) * 0.5;
              f.pos.x += (sdx / sd) * push;
              f.pos.z += (sdz / sd) * push;
            }
          }
          this.clampFighterToClub(f);
          f.root.position.copy(f.pos);

          const stride = elapsed * 10 + f.wanderAngle;
          f.leftLeg.rotation.x = Math.sin(stride) * 0.55;
          f.rightLeg.rotation.x = -Math.sin(stride) * 0.55;
          f.leftArm.rotation.x = -Math.sin(stride) * 0.45;
          f.rightArm.rotation.x = f.hasBlaster ? -1.45 : Math.sin(stride) * 0.45;
        } else {
          f.leftLeg.rotation.x = 0;
          f.rightLeg.rotation.x = 0;
          f.rightArm.rotation.x = f.hasBlaster ? -1.5 : -1.1 + Math.sin(elapsed * 14) * 0.45;
          f.leftArm.rotation.x = -0.9 - Math.sin(elapsed * 14) * 0.35;

          // Attack when cooldown ready!
          if (f.attackCooldown <= 0) {
            f.attackCooldown = f.hasBlaster
              ? (this.brawlActive ? 1.15 : 2.1) + Math.random() * 0.55
              : (this.brawlActive ? 0.85 : 1.5) + Math.random() * 0.4;

            if (f.hasBlaster) {
              const boltColor = f.team === 'red' ? 0xf43f5e : 0x38bdf8;
              const spread = (Math.random() - 0.5) * 0.14;
              const shotYaw = f.yaw + spread;
              this.spawnBolt(
                f.pos.x + Math.sin(shotYaw) * 0.85,
                f.pos.y + 1.45,
                f.pos.z + Math.cos(shotYaw) * 0.85,
                Math.sin(shotYaw) * 28,
                Math.cos(shotYaw) * 28,
                boltColor,
                false,
                f.team,
                f.id,
                targetingPlayer ? 9 : 14
              );
            } else if (dist < 2.8) {
              if (targetingPlayer) {
                this.applyDamageToPlayer(8);
              } else if (targetFighter) {
                this.damageFighter(targetFighter, 14, false, dx / (dist || 1), dz / (dist || 1));
              }
            }
          }
        }
      }
    }
  }

  private applyDamageToPlayer(dmg: number, reason = 'Club Shootout', causeBleed = true): void {
    if (this.playerDead || dmg <= 0) return;
    this.playerHp = Math.max(0, this.playerHp - dmg);
    this.hpRegenDelay = 5.0;
    this.cameraShake = Math.max(this.cameraShake, Math.min(0.45, dmg * 0.012));
    this.callbacks.onHitSfx();

    // Realistic blood splatter + bleeding on hard impacts/gunshots
    if (causeBleed) {
      this.spawnFxBurst(
        'blood',
        this.playerPos.x,
        this.playerPos.y + 1.35,
        this.playerPos.z,
        Math.min(12, Math.max(4, Math.round(dmg * 0.25))),
        4.2
      );
      if (dmg >= 14 || this.playerHp < 40) {
        this.playerBleedingTimer = Math.max(this.playerBleedingTimer, 6.5);
        this.spawnBloodPuddle(this.playerPos.x, this.playerPos.z, 0.85);
      }
    }

    if (this.playerHp <= 0) {
      // Dramatic WASTED / Dying sequence before Hospital Respawn!
      if (this.mode === 'drive') {
        this.exitCar();
      }
      this.playerDead = true;
      this.playerDeathTimer = 3.6;
      this.deathReason = reason;
      this.holdingFire = false;
      this.isDancing = false;
      this.brawlActive = false;
      for (const f of this.townAnimated.clubFighters) {
        f.aggroPlayer = false;
      }
      this.avatarRig.headGroup.visible = true;
      this.avatarRig.root.rotation.x = -Math.PI / 2;
      this.avatarRig.root.position.y = this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.14;
      this.spawnFxBurst('blood', this.playerPos.x, this.playerPos.y + 0.6, this.playerPos.z, 14, 4.8);
      this.spawnBloodPuddle(this.playerPos.x, this.playerPos.z, 1.55);
      this.avatarRig.setSpeech('CRITICAL INJURY...', this.maxAnisotropy);
      this.callbacks.onWastedSfx();
      this.pushHudSnapshot(true);
    }
  }

  private completeHospitalRespawn(): void {
    const reason = this.deathReason ?? 'Injury';
    this.playerDead = false;
    this.playerDeathTimer = 0;
    this.deathReason = null;
    this.playerHp = this.maxHp;
    this.playerBleedingTimer = 0;
    this.playerBurningTimer = 0;
    this.playerVelX = 0;
    this.playerVelY = 0;
    this.playerVelZ = 0;
    this.mode = 'walk';
    this.playerPos.copy(HOSPITAL_RESPAWN_POS);
    this.playerYaw = 0;
    this.camYaw = Math.PI;
    this.avatarRig.root.position.copy(this.playerPos);
    this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
    this.syncFirstPersonAvatarVisibility();
    this.avatarRig.setSpeech('Discharged from Huss Hospital!', this.maxAnisotropy);
    this.callbacks.onPlayerKo(reason);
    this.pushHudSnapshot(true);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const dt = Math.min(this.clock.getDelta(), 0.1);
    const elapsed = this.clock.getElapsedTime();

    if (this.avatarRig.speechTimer > 0) {
      this.avatarRig.speechTimer -= dt;
      if (this.avatarRig.speechTimer <= 0) {
        this.avatarRig.speechSprite.visible = false;
      }
    }

    if (this.sipTimer > 0) {
      this.sipTimer = Math.max(0, this.sipTimer - dt);
    }
    if (this.trafficHitCooldown > 0) {
      this.trafficHitCooldown = Math.max(0, this.trafficHitCooldown - dt);
    }
    if (this.fireSfxCooldown > 0) {
      this.fireSfxCooldown = Math.max(0, this.fireSfxCooldown - dt);
    }
    this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 8.5, dt);

    // Player Dying / WASTED countdown & overhead dramatic camera
    if (this.playerDead) {
      this.playerDeathTimer -= dt;
      this.avatarRig.root.rotation.x = -Math.PI / 2;
      this.avatarRig.root.position.set(
        this.playerPos.x,
        this.groundHeightAt(this.playerPos.x, this.playerPos.z) + 0.14,
        this.playerPos.z
      );
      if (this.playerBurningTimer > 0) {
        this.playerBurningTimer = Math.max(0, this.playerBurningTimer - dt);
        this.playerBurnFxAcc += dt;
        if (this.playerBurnFxAcc > 0.08) {
          this.playerBurnFxAcc = 0;
          this.spawnFxBurst('fire', this.playerPos.x, this.playerPos.y + 0.45, this.playerPos.z, 2, 1.8);
          this.spawnFxBurst('smoke', this.playerPos.x, this.playerPos.y + 0.7, this.playerPos.z, 1, 1.2);
        }
      }
      const deathOrbit = elapsed * 0.65;
      const pullDist = 5.5 + (3.6 - Math.max(0, this.playerDeathTimer)) * 1.65;
      _camDesired.set(
        this.playerPos.x + Math.sin(deathOrbit) * pullDist,
        this.playerPos.y + 3.8 + (3.6 - Math.max(0, this.playerDeathTimer)) * 1.1,
        this.playerPos.z + Math.cos(deathOrbit) * pullDist
      );
      _lookDesired.set(this.playerPos.x, this.playerPos.y + 0.5, this.playerPos.z);
      this.camera.position.lerp(_camDesired, 1 - Math.exp(-4.5 * dt));
      this.camera.lookAt(_lookDesired);

      if (this.playerDeathTimer <= 0) {
        this.completeHospitalRespawn();
      }
    }

    // Active Player Bleeding & Burning status effects while alive
    if (!this.playerDead && this.mode !== 'desk') {
      if (this.playerBleedingTimer > 0) {
        this.playerBleedingTimer = Math.max(0, this.playerBleedingTimer - dt);
        this.hpRegenDelay = Math.max(this.hpRegenDelay, 2.0);
        this.playerBleedTick += dt;
        if (this.playerBleedTick >= 0.45) {
          this.playerBleedTick = 0;
          this.spawnFxBurst('blood', this.playerPos.x, this.playerPos.y + 1.0, this.playerPos.z, 2, 1.9);
          if (Math.random() < 0.35 && this.mode === 'walk') {
            this.spawnBloodPuddle(this.playerPos.x, this.playerPos.z, 0.52);
          }
          this.playerHp = Math.max(0, this.playerHp - 1.15);
          if (this.playerHp <= 0) {
            this.applyDamageToPlayer(1, 'Bled Out', false);
          }
        }
      }

      if (this.playerBurningTimer > 0) {
        this.playerBurningTimer = Math.max(0, this.playerBurningTimer - dt);
        this.hpRegenDelay = Math.max(this.hpRegenDelay, 3.0);
        this.playerBurnFxAcc += dt;
        if (this.playerBurnFxAcc >= 0.08) {
          this.playerBurnFxAcc = 0;
          this.spawnFxBurst('fire', this.playerPos.x, this.playerPos.y + 1.1, this.playerPos.z, 2, 2.2);
          if (Math.random() < 0.4) {
            this.spawnFxBurst('smoke', this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z, 1, 1.3);
          }
        }
        if (this.fireSfxCooldown <= 0) {
          this.fireSfxCooldown = 0.48;
          this.callbacks.onFireCrackleSfx();
        }
        this.playerHp = Math.max(0, this.playerHp - 6.8 * dt);
        if (this.playerHp <= 0) {
          this.applyDamageToPlayer(1, 'Burned Alive', false);
        }
      }
    }

    // === MODE 1: DESK GRIND MODE ===
    if (this.mode === 'desk' && !this.playerDead) {
      if (this.camTransitionActive) {
        const k = 5.5;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, k, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, k, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, k, dt);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTargetLook.x, k, dt);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTargetLook.y, k, dt);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTargetLook.z, k, dt);

        if (
          this.camera.position.distanceToSquared(this.camTargetPos) < 0.002 &&
          this.controls.target.distanceToSquared(this.camTargetLook) < 0.002
        ) {
          this.camTransitionActive = false;
        }
      }
      this.controls.update();

      this.avatarRig.leftLegPivot.rotation.x = -1.42;
      this.avatarRig.rightLegPivot.rotation.x = -1.42;
      this.avatarRig.bodyPivot.position.y = -0.1;

      const idleTypeSpeed = this.isOverdrive ? 18 : 6.5;
      const idleAmp = this.isOverdrive ? 0.24 : 0.09;
      let leftArmRot = -1.08 + Math.sin(elapsed * idleTypeSpeed) * idleAmp;
      let rightArmRot = -1.08 + Math.cos(elapsed * idleTypeSpeed) * idleAmp;

      if (this.punchTimer > 0) {
        this.punchTimer = Math.max(0, this.punchTimer - dt);
        const kick = Math.sin((this.punchTimer / 0.2) * Math.PI) * 0.42;
        if (this.punchHandToggle > 0) leftArmRot -= kick;
        else rightArmRot -= kick;
        this.avatarRig.torsoMesh.position.y = 1.38 + kick * 0.14;
      } else {
        this.avatarRig.torsoMesh.position.y = 1.38 + Math.sin(elapsed * 3.2) * 0.015;
      }

      this.avatarRig.leftArmPivot.rotation.x = leftArmRot;
      this.avatarRig.rightArmPivot.rotation.x = this.sipTimer > 0 ? -2.25 : rightArmRot;
      this.avatarRig.leftArmPivot.rotation.z = 0.12;
      this.avatarRig.rightArmPivot.rotation.z = -0.12;
    }

    // === MODE 2: FREE-ROAM WALKING, 360° LOOK-AROUND, SOLID COLLISIONS & CLUB COMBAT ===
    else if (this.mode === 'walk' && !this.playerDead) {
      const keyForward =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.virtualControls.has('forward') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.virtualControls.has('backward') ? 1 : 0);
      const keyStrafe =
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.virtualControls.has('right') ? 1 : 0) -
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.virtualControls.has('left') ? 1 : 0);
      const analogMag = Math.hypot(this.analogX, this.analogY);
      const useAnalog = analogMag > 0.12;

      const inputForward = useAnalog ? this.analogY : keyForward;
      const inputRight = useAnalog ? this.analogX : keyStrafe;

      // Camera-relative horizontal movement so pushing UP always walks where you look!
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveWorldX = fwdX * inputForward + rightX * inputRight;
      const moveWorldZ = fwdZ * inputForward + rightZ * inputRight;

      const sprinting =
        this.keys.has('ShiftLeft') ||
        this.keys.has('ShiftRight') ||
        this.virtualControls.has('boost') ||
        (useAnalog && analogMag > 0.88);

      _moveDir.set(moveWorldX, 0, moveWorldZ);
      const rawLen = _moveDir.length();
      const isMoving = rawLen > 0.08;

      let stepX = this.playerVelX * dt;
      let stepZ = this.playerVelZ * dt;
      this.playerVelX = THREE.MathUtils.damp(this.playerVelX, 0, 5.8, dt);
      this.playerVelZ = THREE.MathUtils.damp(this.playerVelZ, 0, 5.8, dt);

      if (isMoving) {
        if (this.isSleeping) this.wakeUp();
        this.isDancing = false;
        this.activeEmote = 'none';
        const speedScale = Math.min(1, rawLen);
        _moveDir.divideScalar(rawLen);
        const injuredFactor = this.playerBleedingTimer > 0 && this.playerHp < 35 ? 0.74 : 1.0;
        const swimFactor = this.isSwimming ? 0.68 : 1.0;
        const walkSpeed =
          (sprinting ? 12.6 : 8.2) * injuredFactor * swimFactor * (useAnalog ? Math.max(0.35, speedScale) : 1);
        stepX += _moveDir.x * walkSpeed * dt;
        stepZ += _moveDir.z * walkSpeed * dt;

        if (this.attackAnimTimer <= 0) {
          const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetYaw - this.playerYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.playerYaw += diff * Math.min(1, dt * 12);
        }
        this.walkAnimTime += dt * (sprinting ? 14 : 10) * (useAnalog ? Math.max(0.45, speedScale) : 1);
      }

      if (!this.isSleeping) {
        let nextX = THREE.MathUtils.clamp(this.playerPos.x + stepX, -104, 104);
        let nextZ = THREE.MathUtils.clamp(this.playerPos.z + stepZ, -116, 78);

        // Enforce paid entry gates outside Pregame Club & Ama2k Super-Club
        if (!this.paidVenues.ama2kfest && nextX > 13.5 && nextX < 40.5 && nextZ < -18.0 && nextZ > -50.0) {
          nextZ = Math.max(nextZ, -17.8);
        }
        if (!this.paidVenues.pregame && nextX > -39.5 && nextX < -14.5 && nextZ < -18.5 && nextZ > -48.0) {
          nextZ = Math.max(nextZ, -18.3);
        }

        // Solid collisions: ALL buildings (hollow accessible interiors!) + parked cars + ALL people
        [nextX, nextZ] = this.resolvePersonCollisions(nextX, nextZ);
        [nextX, nextZ] = this.resolveRoomCollisions(this.playerPos.x, this.playerPos.z, nextX, nextZ);

        this.playerPos.x = nextX;
        this.playerPos.z = nextZ;
      }

      // Swimming detection in Golden Beach ocean & luxury villa/mansion swimming pools!
      const nowInWater = !this.isSleeping && this.isInWater(this.playerPos.x, this.playerPos.z);
      if (nowInWater && !this.isSwimming) {
        this.spawnFxBurst('splash', this.playerPos.x, 0.1, this.playerPos.z, 10, 3.8);
        this.callbacks.onSplashSfx?.();
        this.avatarRig.setSpeech('Swimming time!', this.maxAnisotropy);
      }
      this.isSwimming = nowInWater;

      // Gravity, buoyancy & sleeping height
      if (this.isSleeping) {
        this.playerVelY = 0;
        this.isGrounded = true;
        this.playerHp = Math.min(this.maxHp, this.playerHp + 16 * dt);
        this.playerBleedingTimer = 0;
        this.sleepRegenAcc += dt;
        if (this.sleepRegenAcc >= 0.4) {
          this.sleepRegenAcc = 0;
          this.callbacks.onSleepTick?.(8);
        }
      } else if (this.isSwimming) {
        const waterSurface = this.playerPos.z > 39.2 ? -0.58 : -0.1;
        this.playerPos.y = THREE.MathUtils.damp(
          this.playerPos.y,
          waterSurface + Math.sin(elapsed * 3.2) * 0.08,
          6.5,
          dt
        );
        this.playerVelY = 0;
        this.isGrounded = true;
        this.splashAcc += dt;
        if (isMoving && this.splashAcc >= 0.24) {
          this.splashAcc = 0;
          this.spawnFxBurst('splash', this.playerPos.x, this.playerPos.y + 0.55, this.playerPos.z, 3, 2.2);
          if (Math.random() < 0.35) this.callbacks.onSplashSfx?.();
        }
      } else {
        const gY = this.supportHeightAt(this.playerPos.x, this.playerPos.z, this.playerPos.y);
        this.playerVelY -= 22 * dt;
        this.playerPos.y += this.playerVelY * dt;
        if (this.playerPos.y <= gY) {
          this.playerPos.y = gY;
          this.playerVelY = 0;
          this.isGrounded = true;
        } else {
          this.isGrounded = false;
        }
      }

      // Eating timer & crumb particles
      if (this.eatTimer > 0) {
        this.eatTimer = Math.max(0, this.eatTimer - dt);
        this.eatCrumbAcc += dt;
        if (this.eatCrumbAcc >= 0.35) {
          this.eatCrumbAcc = 0;
          this.spawnFxBurst('spark', this.playerPos.x, this.playerPos.y + 2.0, this.playerPos.z, 2, 1.5);
        }
        if (this.eatTimer <= 0) {
          this.avatarRig.foodGroup.visible = false;
        }
      }

      // Club / Party Audible "HUSS! HUSS! HUSS!" Auto-Chant!
      if (this.clubChantCooldown > 0) {
        this.clubChantCooldown = Math.max(0, this.clubChantCooldown - dt);
      }
      const inClubNow = this.isAtClubOrParty();
      if (inClubNow && (!this.wasInClubParty || this.clubChantCooldown <= 0)) {
        this.triggerClubChant();
      }
      this.wasInClubParty = inClubNow;

      this.avatarRig.root.position.copy(this.playerPos);
      this.avatarRig.root.rotation.set(0, this.playerYaw, 0);
      this.avatarRig.torsoMesh.position.y = 1.38;

      const weaponIsRanged = this.equippedWeapon !== 'fists';
      this.avatarRig.weaponGroup.visible =
        weaponIsRanged &&
        !this.isDancing &&
        !this.isSwimming &&
        !this.isSleeping &&
        this.carriedProp === 'none' &&
        this.activeEmote === 'none';

      // Pose state machine: Sleeping > Swimming > Dancing/Emotes > Walking > Idle
      if (this.isSleeping) {
        this.avatarRig.bodyPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.bodyPivot.rotation.x, -Math.PI / 2, 8, dt);
        this.avatarRig.bodyPivot.position.y = 0.26 + Math.sin(elapsed * 2.2) * 0.03;
        this.avatarRig.leftArmPivot.rotation.x = -0.25;
        this.avatarRig.rightArmPivot.rotation.x = -0.25;
        this.avatarRig.leftArmPivot.rotation.z = 0.2;
        this.avatarRig.rightArmPivot.rotation.z = -0.2;
        this.avatarRig.leftLegPivot.rotation.x = 0;
        this.avatarRig.rightLegPivot.rotation.x = 0;
      } else if (this.isSwimming) {
        const stroke = elapsed * (isMoving ? 7.6 : 3.2);
        this.avatarRig.bodyPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.bodyPivot.rotation.x, 1.24, 7, dt);
        this.avatarRig.bodyPivot.position.y = 0.72 + Math.sin(stroke) * 0.06;
        this.avatarRig.leftArmPivot.rotation.x = -2.4 + Math.sin(stroke) * 1.15;
        this.avatarRig.rightArmPivot.rotation.x = -2.4 - Math.sin(stroke) * 1.15;
        this.avatarRig.leftArmPivot.rotation.z = 0.35;
        this.avatarRig.rightArmPivot.rotation.z = -0.35;
        this.avatarRig.leftLegPivot.rotation.x = Math.sin(stroke * 1.6) * 0.55;
        this.avatarRig.rightLegPivot.rotation.x = -Math.sin(stroke * 1.6) * 0.55;
      } else {
        this.avatarRig.bodyPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.bodyPivot.rotation.x, 0, 10, dt);

        if (this.isDancing || this.activeEmote === 'dance') {
          const beat = elapsed * 8.2;
          this.avatarRig.bodyPivot.position.y = Math.abs(Math.sin(beat)) * 0.24;
          this.avatarRig.leftArmPivot.rotation.x = -2.35 + Math.sin(beat) * 0.55;
          this.avatarRig.rightArmPivot.rotation.x = this.sipTimer > 0 ? -2.25 : -2.35 - Math.sin(beat) * 0.55;
          this.avatarRig.leftArmPivot.rotation.z = 0.45 + Math.cos(beat) * 0.25;
          this.avatarRig.rightArmPivot.rotation.z = -0.45 - Math.cos(beat) * 0.25;
          this.avatarRig.leftLegPivot.rotation.x = Math.sin(beat) * 0.28;
          this.avatarRig.rightLegPivot.rotation.x = -Math.sin(beat) * 0.28;
        } else if (this.activeEmote === 'wave') {
          this.avatarRig.bodyPivot.position.y = 0;
          this.avatarRig.rightArmPivot.rotation.x = -2.65;
          this.avatarRig.rightArmPivot.rotation.z = -0.55 + Math.sin(elapsed * 10) * 0.35;
          this.avatarRig.leftArmPivot.rotation.x = 0;
          this.avatarRig.leftArmPivot.rotation.z = 0.08;
        } else if (this.activeEmote === 'cheer') {
          this.avatarRig.bodyPivot.position.y = Math.abs(Math.sin(elapsed * 9)) * 0.26;
          this.avatarRig.leftArmPivot.rotation.x = -2.8;
          this.avatarRig.rightArmPivot.rotation.x = -2.8;
          this.avatarRig.leftArmPivot.rotation.z = 0.38;
          this.avatarRig.rightArmPivot.rotation.z = -0.38;
        } else if (this.activeEmote === 'salute') {
          this.avatarRig.bodyPivot.position.y = 0;
          this.avatarRig.rightArmPivot.rotation.x = -2.15;
          this.avatarRig.rightArmPivot.rotation.z = 0.42;
          this.avatarRig.leftArmPivot.rotation.x = 0;
          this.avatarRig.leftArmPivot.rotation.z = 0.05;
        } else if (this.activeEmote === 'flex') {
          this.avatarRig.bodyPivot.position.y = 0.05;
          this.avatarRig.leftArmPivot.rotation.x = -1.6;
          this.avatarRig.rightArmPivot.rotation.x = -1.6;
          this.avatarRig.leftArmPivot.rotation.z = 1.15;
          this.avatarRig.rightArmPivot.rotation.z = -1.15;
        } else if (this.activeEmote === 'rest') {
          this.avatarRig.bodyPivot.position.y = -0.34;
          this.avatarRig.leftLegPivot.rotation.x = -1.38;
          this.avatarRig.rightLegPivot.rotation.x = -1.38;
          this.avatarRig.leftArmPivot.rotation.x = -0.55;
          this.avatarRig.rightArmPivot.rotation.x = -0.55;
        } else if (isMoving) {
          const s = Math.sin(this.walkAnimTime);
          this.avatarRig.bodyPivot.position.y = Math.abs(s) * 0.1;
          this.avatarRig.leftLegPivot.rotation.x = s * 0.65;
          this.avatarRig.rightLegPivot.rotation.x = -s * 0.65;
          this.avatarRig.leftArmPivot.rotation.x = this.carriedProp !== 'none' ? -1.2 : -s * 0.55;
          this.avatarRig.rightArmPivot.rotation.x =
            this.carriedProp !== 'none'
              ? -1.2
              : this.sipTimer > 0
                ? -2.25
                : weaponIsRanged
                  ? -1.48
                  : this.avatarRig.drinkCupGroup.visible
                    ? -1.15
                    : s * 0.55;
          this.avatarRig.leftArmPivot.rotation.z = 0.08;
          this.avatarRig.rightArmPivot.rotation.z = -0.08;
        } else {
          this.avatarRig.bodyPivot.position.y = 0;
          this.avatarRig.leftLegPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.leftLegPivot.rotation.x, 0, 10, dt);
          this.avatarRig.rightLegPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.rightLegPivot.rotation.x, 0, 10, dt);
          this.avatarRig.leftArmPivot.rotation.x = THREE.MathUtils.damp(
            this.avatarRig.leftArmPivot.rotation.x,
            this.carriedProp !== 'none' ? -1.2 : 0,
            10,
            dt
          );
          const targetRightArm =
            this.carriedProp !== 'none'
              ? -1.2
              : this.sipTimer > 0
                ? -2.25
                : weaponIsRanged
                  ? -1.52
                  : this.avatarRig.drinkCupGroup.visible
                    ? -1.25
                    : 0;
          this.avatarRig.rightArmPivot.rotation.x = THREE.MathUtils.damp(this.avatarRig.rightArmPivot.rotation.x, targetRightArm, 10, dt);
          this.avatarRig.leftArmPivot.rotation.z = 0.06;
          this.avatarRig.rightArmPivot.rotation.z = -0.06;
        }

        // Lively eating bite arm motion (left arm lifts 3D burger to mouth!)
        if (this.eatTimer > 0) {
          this.avatarRig.leftArmPivot.rotation.x = -2.05 + Math.sin(elapsed * 14) * 0.28;
          this.avatarRig.leftArmPivot.rotation.z = -0.22;
        }
      }

      // Punch / Recoil arm swing animation
      if (this.attackAnimTimer > 0) {
        const swing = Math.sin((this.attackAnimTimer / 0.24) * Math.PI);
        if (!weaponIsRanged) {
          if (this.attackHandToggle > 0) {
            this.avatarRig.rightArmPivot.rotation.x = -1.65 - swing * 0.65;
          } else {
            this.avatarRig.leftArmPivot.rotation.x = -1.65 - swing * 0.65;
          }
        } else {
          this.avatarRig.rightArmPivot.rotation.x = -1.55 - swing * 0.28;
        }
      }

      // 1st Person / 2nd Person / 3rd Person Walk Camera
      this.syncFirstPersonAvatarVisibility();
      if (this.cameraView === 'first') {
        const eyeH = this.isSleeping ? 0.85 : this.isSwimming ? 1.55 : 2.15;
        const lookPitch = THREE.MathUtils.clamp(this.camPitch, -0.75, 0.75);
        const fwdX = -Math.sin(this.camYaw) * Math.cos(lookPitch);
        const fwdY = -Math.sin(lookPitch);
        const fwdZ = -Math.cos(this.camYaw) * Math.cos(lookPitch);
        _camDesired.set(
          this.playerPos.x + fwdX * 0.22,
          this.playerPos.y + eyeH,
          this.playerPos.z + fwdZ * 0.22
        );
        _lookDesired.set(
          _camDesired.x + fwdX * 14,
          _camDesired.y + fwdY * 14,
          _camDesired.z + fwdZ * 14
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-22 * dt));
        this.camera.lookAt(_lookDesired);
      } else if (this.cameraView === 'second') {
        // 2nd Person Camera: positioned in FRONT of the player looking back at their face & avatar!
        const frontDist = 4.6;
        const frontAngle = this.playerYaw;
        const horizDist = Math.cos(this.camPitch) * frontDist;
        const vertHeight = 1.65 + Math.sin(this.camPitch) * frontDist;
        _camDesired.set(
          this.playerPos.x + Math.sin(frontAngle) * horizDist,
          this.playerPos.y + vertHeight,
          this.playerPos.z + Math.cos(frontAngle) * horizDist
        );
        _lookDesired.set(this.playerPos.x, this.playerPos.y + 1.6, this.playerPos.z);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-10 * dt));
        this.camera.lookAt(_lookDesired);
      } else {
        // 3rd Person 360° Free-Look Orbit Chase Camera around Avatar
        const zoomDist = CAM_ZOOM_LEVELS[this.camZoomIdx];
        const horizDist = Math.cos(this.camPitch) * zoomDist;
        const vertHeight = 1.9 + Math.sin(this.camPitch) * zoomDist;
        _camDesired.set(
          this.playerPos.x + Math.sin(this.camYaw) * horizDist,
          this.playerPos.y + vertHeight,
          this.playerPos.z + Math.cos(this.camYaw) * horizDist
        );
        _lookDesired.set(this.playerPos.x, this.playerPos.y + 1.85, this.playerPos.z);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-9.5 * dt));
        this.camera.lookAt(_lookDesired);
      }
    }

    // === MODE 3: MANUAL DRIVING CAR AROUND HUSS TOWN (NATURAL CRASH PHYSICS, CAR-CAR, CAR-PEDESTRIAN & FIRE) ===
    else if (this.mode === 'drive' && this.activeCarIndex >= 0 && !this.playerDead) {
      const car = this.townAnimated.drivableCars[this.activeCarIndex];
      const carState = this.carPhysics[this.activeCarIndex];
      const accelInput =
        (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.virtualControls.has('forward') ? 1 : 0) -
        (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.virtualControls.has('backward') ? 1 : 0);

      const steerInput =
        (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.virtualControls.has('left') ? 1 : 0) -
        (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.virtualControls.has('right') ? 1 : 0);

      const boost =
        this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualControls.has('boost');
      const brake = this.keys.has('Space') || this.virtualControls.has('brake');

      const hasFuel = this.vehicleFuel > 0.2;
      const isMoto = Boolean(car.isMotorcycle || car.root.userData.isMotorcycle);
      const damagedFactor = carState && carState.hp < 45 ? 0.72 : 1.0;
      const maxSpeed = carState?.wrecked
        ? 0
        : !hasFuel
          ? 7.5
          : (boost ? (isMoto ? 38.0 : 34.0) : isMoto ? 26.5 : 23.0) * damagedFactor;

      if (carState?.wrecked) {
        car.speed = THREE.MathUtils.damp(car.speed, 0, 9.5, dt);
      } else if (brake) {
        car.speed = THREE.MathUtils.damp(car.speed, 0, 8.2, dt);
      } else if (Math.abs(accelInput) > 0.05) {
        const accelRate = (!hasFuel ? 10 : boost ? 35 : 24) * damagedFactor;
        car.speed += accelInput * accelRate * dt;
        car.speed = THREE.MathUtils.clamp(car.speed, -13, maxSpeed);
      } else {
        car.speed = THREE.MathUtils.damp(car.speed, 0, 2.6, dt);
      }

      // Smooth animated gas station refueling (halts cleanly if player drives away)
      if (this.isRefueling) {
        const nearPump = this.getNearestGasStation(car.root.position);
        if (!nearPump || Math.abs(car.speed) > 4.2) {
          this.isRefueling = false;
        } else {
          car.speed = THREE.MathUtils.damp(car.speed, 0, 9, dt);
          this.vehicleFuel = Math.min(100, this.vehicleFuel + 68 * dt);
          this.refuelFxAcc += dt;
          if (this.refuelFxAcc >= 0.14) {
            this.refuelFxAcc = 0;
            this.spawnFxBurst('spark', car.root.position.x, 1.0, car.root.position.z, 4, 2.8);
          }
          if (this.vehicleFuel >= 99.8) {
            this.vehicleFuel = 100;
            this.isRefueling = false;
            this.lowFuelWarned = false;
            this.emptyFuelWarned = false;
            this.repairVehicle(this.activeCarIndex);
            this.avatarRig.setSpeech('Tank 100% Full!', this.maxAnisotropy);
            this.callbacks.onCarAlert('Tank 100% Full & Repaired!', 'emerald');
            this.pushHudSnapshot(true);
          }
        }
      }

      // Burn vehicle fuel proportionally to driving speed (gentle so cruising is fun!)
      if (!this.isRefueling && Math.abs(car.speed) > 0.4) {
        this.vehicleFuel = Math.max(0, this.vehicleFuel - Math.abs(car.speed) * dt * (boost ? 0.08 : 0.045));
        if (this.vehicleFuel <= 18 && !this.lowFuelWarned) {
          this.lowFuelWarned = true;
          this.callbacks.onCarAlert('Low Fuel! Pull into HUSS FUEL or HUSS EXPRESS GAS!', 'gold');
        }
        if (this.vehicleFuel <= 0.1 && !this.emptyFuelWarned) {
          this.emptyFuelWarned = true;
          this.callbacks.onCarAlert('Out of Gas! Coast to a Gas Station to Refuel!', 'rose');
        }
      }

      // Smooth front wheel steering angle (visual even when stopped!)
      const targetSteerAngle = steerInput * (isMoto ? 0.42 : 0.46);
      car.steerAngle = THREE.MathUtils.damp(car.steerAngle, targetSteerAngle, 11, dt);

      if (Math.abs(car.speed) > 0.18) {
        const dirSign = car.speed >= 0 ? 1 : -1;
        const speedFactor = Math.min(1, Math.abs(car.speed) / 4.2);
        const turnRate = isMoto ? 1.85 : 1.35 + speedFactor * 1.15;
        car.heading += steerInput * dirSign * turnRate * dt;
      }

      const prevX = car.root.position.x;
      const prevZ = car.root.position.z;
      const vx = Math.sin(car.heading) * car.speed;
      const vz = Math.cos(car.heading) * car.speed;
      let nextX = THREE.MathUtils.clamp(prevX + vx * dt, -106, 106);
      let nextZ = THREE.MathUtils.clamp(prevZ + vz * dt, -114, 26);

      // 1. Solid Building Crashes — real momentum bounce, metallic sparks, car damage & high-speed whiplash!
      const [resolvedX, resolvedZ] = this.resolveCarCollisions(prevX, prevZ, nextX, nextZ);
      const hitWall = Math.abs(resolvedX - nextX) > 0.01 || Math.abs(resolvedZ - nextZ) > 0.01;
      if (hitWall) {
        const impactSpeed = Math.abs(car.speed);
        if (impactSpeed > 5.8 && carState && carState.crashCooldown <= 0) {
          carState.crashCooldown = 0.42;
          const intensity = Math.min(1.15, (impactSpeed - 4.5) / 22);
          this.callbacks.onCrashSfx(intensity);
          this.cameraShake = Math.max(this.cameraShake, intensity * 0.6);
          const carDmg = Math.min(44, (impactSpeed - 4.5) * 2.15);
          this.damageDrivableCar(this.activeCarIndex, carDmg);
          if (impactSpeed > 15.5) {
            const driverDmg = Math.round((impactSpeed - 13.5) * 1.45);
            this.applyDamageToPlayer(driverDmg, 'Fatal Car Crash', impactSpeed > 19);
          }
          car.speed = -car.speed * 0.28;
        } else {
          car.speed *= 0.52;
        }
      }
      nextX = resolvedX;
      nextZ = resolvedZ;

      // 2. Solid Car-to-Parked-Car Collisions (shoves parked cars, deals crash damage to both!)
      for (let j = 0; j < this.townAnimated.drivableCars.length; j++) {
        if (j === this.activeCarIndex) continue;
        const other = this.townAnimated.drivableCars[j];
        const otherSt = this.carPhysics[j];
        const dx = nextX - other.root.position.x;
        const dz = nextZ - other.root.position.z;
        const minSep = isMoto || other.isMotorcycle ? 2.55 : 3.75;
        const dSq = dx * dx + dz * dz;
        if (dSq < minSep * minSep && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const nz = dz / d;
          const overlap = minSep - d;
          nextX += nx * overlap * 0.6;
          nextZ += nz * overlap * 0.6;
          other.root.position.x -= nx * overlap * 0.4;
          other.root.position.z -= nz * overlap * 0.4;

          const impactSpeed = Math.abs(car.speed);
          if (impactSpeed > 4.2 && carState && carState.crashCooldown <= 0) {
            carState.crashCooldown = 0.4;
            const intensity = Math.min(1.1, impactSpeed / 22);
            this.callbacks.onCrashSfx(intensity);
            this.cameraShake = Math.max(this.cameraShake, intensity * 0.55);
            if (otherSt) {
              otherSt.velX -= nx * impactSpeed * 0.72;
              otherSt.velZ -= nz * impactSpeed * 0.72;
            }
            const crashDmg = Math.min(38, (impactSpeed - 3.2) * 1.9);
            this.damageDrivableCar(this.activeCarIndex, crashDmg);
            this.damageDrivableCar(j, crashDmg * 1.1);
            this.spawnFxBurst('spark', (nextX + other.root.position.x) * 0.5, 0.5, (nextZ + other.root.position.z) * 0.5, 10, 6.2);
            if (impactSpeed > 17) {
              this.applyDamageToPlayer(Math.round((impactSpeed - 15) * 1.25), 'Head-On Collision', true);
            }
            car.speed *= 0.25;
          } else {
            car.speed *= 0.45;
          }
        }
      }

      // 3. Solid Car-to-AI-Traffic Collisions (sends traffic cars spinning, smoking, burning & exploding!)
      for (let t = 0; t < this.townAnimated.trafficCars.length; t++) {
        const tc = this.townAnimated.trafficCars[t];
        const ts = this.trafficStates[t];
        if (!ts) continue;
        const dx = nextX - tc.root.position.x;
        const dz = nextZ - tc.root.position.z;
        const minSep = isMoto ? 2.55 : 3.6;
        const dSq = dx * dx + dz * dz;
        if (dSq < minSep * minSep && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const nx = dx / d;
          const nz = dz / d;
          const overlap = minSep - d;
          nextX += nx * overlap * 0.55;
          nextZ += nz * overlap * 0.55;
          tc.root.position.x -= nx * overlap * 0.45;
          tc.root.position.z -= nz * overlap * 0.45;

          const relVx = vx - (ts.hitActive ? ts.velX : tc.direction * tc.speed);
          const relVz = vz - (ts.hitActive ? ts.velZ : 0);
          const relSpeed = Math.hypot(relVx, relVz);

          if (relSpeed > 4.5 && carState && carState.crashCooldown <= 0) {
            carState.crashCooldown = 0.42;
            const intensity = Math.min(1.2, relSpeed / 24);
            this.callbacks.onCrashSfx(intensity);
            this.cameraShake = Math.max(this.cameraShake, intensity * 0.65);

            ts.hitActive = true;
            ts.velX = -nx * Math.max(6, relSpeed * 0.62);
            ts.velZ = -nz * Math.max(6, relSpeed * 0.62);
            ts.spinVel = (Math.random() > 0.5 ? 1 : -1) * Math.min(7.5, relSpeed * 0.28);
            ts.respawnTimer = 11.0;
            ts.hp = Math.max(0, ts.hp - relSpeed * 2.4);
            if (ts.hp <= 28 && !ts.burning && !ts.wrecked) {
              ts.burning = true;
              ts.burnTimer = 4.2;
            }
            this.spawnFxBurst('spark', (nextX + tc.root.position.x) * 0.5, 0.55, (nextZ + tc.root.position.z) * 0.5, 12, 7.2);
            this.damageDrivableCar(this.activeCarIndex, Math.min(42, (relSpeed - 3.5) * 1.75));
            if (relSpeed > 18) {
              this.applyDamageToPlayer(Math.round((relSpeed - 15) * 1.3), 'Highway Traffic Crash', true);
            }
            car.speed *= 0.2;
          } else {
            car.speed *= 0.45;
          }
        }
      }

      // 4. Car-to-Pedestrian Hits — cars hit people, send them flying, bleeding & dying!
      const absSpeed = Math.abs(car.speed);
      if (absSpeed > 2.8) {
        const carFwdX = Math.sin(car.heading) * (car.speed >= 0 ? 1 : -1);
        const carFwdZ = Math.cos(car.heading) * (car.speed >= 0 ? 1 : -1);
        const hitRadius = isMoto ? 1.55 : 2.15;
        for (let i = 0; i < this.townAnimated.npcs.length; i++) {
          const npc = this.townAnimated.npcs[i];
          const nst = this.npcPhysics[i];
          if (!nst || nst.knockedDown || nst.dead) continue;
          const dx = npc.root.position.x - nextX;
          const dz = npc.root.position.z - nextZ;
          if (dx * dx + dz * dz < hitRadius * hitRadius) {
            const launchMag = Math.min(18, absSpeed * 0.92 + 3.5);
            const sideSign = dx * carFwdZ - dz * carFwdX >= 0 ? 1 : -1;
            const lvx = carFwdX * launchMag + -carFwdZ * sideSign * 3.8;
            const lvz = carFwdZ * launchMag + carFwdX * sideSign * 3.8;
            const lvy = Math.min(9.5, 3.6 + absSpeed * 0.32);
            const dmg = absSpeed * 6.5;
            this.hitNpcWithForce(i, lvx, lvy, lvz, dmg, Boolean(carState?.burning));
            this.callbacks.onCrashSfx(Math.min(0.75, absSpeed * 0.035));
            this.cameraShake = Math.max(this.cameraShake, Math.min(0.28, absSpeed * 0.015));
            car.speed *= 0.93;
          }
        }
      }

      car.root.position.x = nextX;
      car.root.position.z = nextZ;
      car.root.position.y = -0.29;
      car.root.rotation.y = car.heading;
      this.playerPos.copy(car.root.position);

      // Visual wheel steering, exact rolling rotation, steering wheel turn & suspension body pitch/roll!
      const wheelSpin = (car.speed * dt) / Math.max(0.25, car.wheelRadius || 0.42);
      for (const w of car.wheels) {
        w.rotation.x += wheelSpin;
      }
      for (const fp of car.frontWheelPivots) {
        fp.rotation.y = car.steerAngle;
      }
      if (car.steeringWheel && !isMoto) {
        car.steeringWheel.rotation.z = -car.steerAngle * 2.1;
      }

      // Realistic chassis lean in turns (stronger on motorcycles) & nose lift/dive on gas/brake
      const speedNorm = Math.min(1, Math.abs(car.speed) / 18);
      const targetRoll = isMoto
        ? -car.steerAngle * 0.72 * speedNorm
        : car.steerAngle * 0.14 * speedNorm;
      const targetPitch = brake
        ? 0.045 * speedNorm
        : accelInput > 0.1
          ? -(boost ? 0.05 : 0.025)
          : 0;
      car.chassisPivot.rotation.z = THREE.MathUtils.damp(car.chassisPivot.rotation.z, targetRoll, 9, dt);
      car.chassisPivot.rotation.x = THREE.MathUtils.damp(car.chassisPivot.rotation.x, targetPitch, 8, dt);

      // Dynamic brake lights & nitro boost exhaust flames
      if (car.brakeLightMat) {
        const brakingNow = brake || car.speed < -0.5;
        car.brakeLightMat.color.setHex(brakingNow ? 0xff2a2a : 0x991b1b);
      }
      if (car.exhaustFlames) {
        const boostingNow = boost && hasFuel && accelInput > 0.1;
        car.exhaustFlames.visible = boostingNow;
        if (boostingNow) {
          const flicker = 0.85 + Math.sin(elapsed * 48) * 0.25;
          car.exhaustFlames.scale.set(1, 1, flicker);
        }
      }

      // Seated driver pose cleanly gripping the steering wheel
      this.avatarRig.leftLegPivot.rotation.x = -1.42;
      this.avatarRig.rightLegPivot.rotation.x = -1.42;
      this.avatarRig.leftArmPivot.rotation.x = isMoto ? -1.18 : -1.22;
      this.avatarRig.rightArmPivot.rotation.x = this.sipTimer > 0 ? -2.25 : isMoto ? -1.18 : -1.22;
      this.avatarRig.leftArmPivot.rotation.z = -0.14 + car.steerAngle * 0.42;
      this.avatarRig.rightArmPivot.rotation.z = 0.14 + car.steerAngle * 0.42;

      // Gently re-center car look offset only when driving fast and not actively dragging
      if (this.lookPointerId === null && Math.abs(car.speed) > 8 && Math.abs(this.driveLookOffsetYaw) > 0.01) {
        this.driveLookOffsetYaw = THREE.MathUtils.damp(this.driveLookOffsetYaw, 0, 1.4, dt);
      }

      // 1st Person (Driver Interior) / 2nd Person (Front Hood Look-Back) / 3rd Person (Chase) Drive Camera
      this.syncFirstPersonAvatarVisibility();
      if (this.cameraView === 'first') {
        const fwdSin = Math.sin(car.heading);
        const fwdCos = Math.cos(car.heading);
        const lookYaw = car.heading - this.driveLookOffsetYaw;
        const seatFwd = isMoto ? 0.05 : 0.15;
        const eyeY = isMoto ? 1.82 : 1.92;
        _camDesired.set(
          car.root.position.x + fwdSin * seatFwd,
          car.root.position.y + eyeY,
          car.root.position.z + fwdCos * seatFwd
        );
        _lookDesired.set(
          _camDesired.x + Math.sin(lookYaw) * 24,
          _camDesired.y - 0.55,
          _camDesired.z + Math.cos(lookYaw) * 24
        );
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-26 * dt));
        this.camera.lookAt(_lookDesired);
      } else if (this.cameraView === 'second') {
        // 2nd Person Drive Cam: glides in FRONT of the car looking back at grille & driver inside!
        const frontDist = isMoto ? 5.2 : 7.6;
        const frontAngle = car.heading + this.driveLookOffsetYaw;
        const horizDist = Math.cos(this.camPitch) * frontDist;
        const vertHeight = 1.75 + Math.sin(this.camPitch) * frontDist;
        _camDesired.set(
          car.root.position.x + Math.sin(frontAngle) * horizDist,
          car.root.position.y + vertHeight,
          car.root.position.z + Math.cos(frontAngle) * horizDist
        );
        _lookDesired.set(car.root.position.x, car.root.position.y + 1.55, car.root.position.z);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-10 * dt));
        this.camera.lookAt(_lookDesired);
      } else {
        const carCamDist = CAM_ZOOM_LEVELS[this.camZoomIdx] + 2.2;
        const orbitAngle = car.heading + Math.PI + this.driveLookOffsetYaw;
        const horizDist = Math.cos(this.camPitch) * carCamDist;
        const vertHeight = 2.35 + Math.sin(this.camPitch) * carCamDist;
        _camDesired.set(
          car.root.position.x + Math.sin(orbitAngle) * horizDist,
          car.root.position.y + vertHeight,
          car.root.position.z + Math.cos(orbitAngle) * horizDist
        );
        _lookDesired.set(car.root.position.x, car.root.position.y + 1.65, car.root.position.z);
        this.camera.position.lerp(_camDesired, 1 - Math.exp(-8.5 * dt));
        this.camera.lookAt(_lookDesired);
      }
    }

    // Run Club Combat, Projectiles & Rival Fighter AI
    this.tickClubCombat(dt, elapsed);

    // Dynamic FOV widening during Overdrive or high-speed driving
    const carSpeed =
      this.mode === 'drive' && this.activeCarIndex >= 0
        ? Math.abs(this.townAnimated.drivableCars[this.activeCarIndex].speed)
        : 0;
    const desiredFov = this.baseFov + (this.isOverdrive ? 6 : 0) + Math.min(11, carSpeed * 0.34);
    if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, desiredFov, 6, dt);
      this.camera.updateProjectionMatrix();
    }

    // Head kinematics & Overdrive aura
    if (this.headShakeTimer > 0) {
      this.headShakeTimer = Math.max(0, this.headShakeTimer - dt);
      this.avatarRig.headGroup.rotation.y = Math.sin(this.headShakeTimer * 28) * 0.36;
    } else {
      this.avatarRig.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.08;
    }
    const auraMat = this.avatarRig.auraRing.material as THREE.MeshBasicMaterial;
    auraMat.opacity = THREE.MathUtils.damp(auraMat.opacity, this.isOverdrive ? 0.65 : 0.0, 7, dt);
    this.avatarRig.auraRing.rotation.z += dt * (this.isOverdrive ? 2.4 : 0.4);

    // Desk LEDs, Blinds, Upgrades
    this.upgrades.deskLedMat.emissiveIntensity = this.isOverdrive
      ? 2.1 + Math.sin(elapsed * 14) * 0.5
      : 1.1;
    this.deskLampLight.intensity = this.isOverdrive ? 4.8 : 3.2;

    // Smoothly swing hinged 3D doors + smart cutaway roofs/walls when inside Home, Pregame Club, or Ama2k Super-Club!
    for (const d of this.doors) {
      const targetAngle = d.isOpen ? d.openAngle : d.closedAngle;
      d.currentAngle = THREE.MathUtils.damp(d.currentAngle, targetAngle, 8.5, dt);
      d.pivot.rotation.y = d.currentAngle;
    }

    const viewingInsideRoom =
      this.mode === 'desk' ||
      (this.playerPos.x > -6.0 && this.playerPos.x < 6.0 && this.playerPos.z > -4.8 && this.playerPos.z < 4.8);
    this.frontWallGroup.visible = !viewingInsideRoom;

    const insidePregameClub =
      this.mode === 'walk' &&
      this.playerPos.x > -40.5 &&
      this.playerPos.x < -13.5 &&
      this.playerPos.z > -48.5 &&
      this.playerPos.z < -21.4;
    this.townAnimated.pregameClubCutaway.visible = !insidePregameClub;

    const insideAma2kClub =
      this.mode === 'walk' &&
      this.playerPos.x > 12.5 &&
      this.playerPos.x < 41.5 &&
      this.playerPos.z > -51.5 &&
      this.playerPos.z < -21.4;
    this.townAnimated.ama2kClubCutaway.visible = !insideAma2kClub;

    const targetBlind = this.blindsClosed ? 1.0 : 0.08;
    this.blindsProgress = THREE.MathUtils.damp(this.blindsProgress, targetBlind, 6.5, dt);
    this.upgrades.blindsMesh.scale.y = this.blindsProgress;

    if (this.upgrades.gold_trophy.visible) {
      this.upgrades.holoCoin.rotation.y += dt * (this.isOverdrive ? 4.2 : 1.8);
      this.upgrades.holoCoin.position.y = 1.72 + Math.sin(elapsed * 2.8) * 0.12;
    }
    if (this.upgrades.huss_bot.visible) {
      this.upgrades.hussBotHead.rotation.y = Math.sin(elapsed * 3.5) * 0.45;
    }

    // === ALL DRIVABLE CARS: SKIDDING IMPULSE, ENGINE SMOKE, FIRE, EXPLOSION & RECOVERY ===
    for (let i = 0; i < this.townAnimated.drivableCars.length; i++) {
      const car = this.townAnimated.drivableCars[i];
      const st = this.carPhysics[i];
      if (!st) continue;
      if (st.crashCooldown > 0) st.crashCooldown = Math.max(0, st.crashCooldown - dt);

      // Apply crash shove impulse to parked/hit vehicles
      if (Math.abs(st.velX) > 0.05 || Math.abs(st.velZ) > 0.05) {
        const px = car.root.position.x;
        const pz = car.root.position.z;
        const nx = THREE.MathUtils.clamp(px + st.velX * dt, -105, 105);
        const nz = THREE.MathUtils.clamp(pz + st.velZ * dt, -113, 25);
        const [rx, rz] = this.resolveCarCollisions(px, pz, nx, nz);
        car.root.position.x = rx;
        car.root.position.z = rz;
        st.velX = THREE.MathUtils.damp(st.velX, 0, 4.2, dt);
        st.velZ = THREE.MathUtils.damp(st.velZ, 0, 4.2, dt);
      }

      const hoodX = car.root.position.x + Math.sin(car.heading) * 1.45;
      const hoodZ = car.root.position.z + Math.cos(car.heading) * 1.45;

      if (st.wrecked) {
        st.smokeAcc += dt;
        if (st.smokeAcc > 0.22) {
          st.smokeAcc = 0;
          this.spawnFxBurst('smoke', hoodX, 0.7, hoodZ, 1, 1.5);
        }
        st.wreckTimer -= dt;
        if (st.wreckTimer <= 0) {
          this.repairVehicle(i);
        }
      } else if (st.burning) {
        st.burnTimer -= dt;
        st.smokeAcc += dt;
        if (st.smokeAcc > 0.08) {
          st.smokeAcc = 0;
          this.spawnFxBurst('fire', hoodX, 0.65, hoodZ, 2, 2.3);
          this.spawnFxBurst('smoke', hoodX, 1.0, hoodZ, 1, 1.6);
        }
        if (this.fireSfxCooldown <= 0) {
          const distToCam = Math.hypot(car.root.position.x - this.playerPos.x, car.root.position.z - this.playerPos.z);
          if (distToCam < 18) {
            this.fireSfxCooldown = 0.45;
            this.callbacks.onFireCrackleSfx();
          }
        }
        // Burn driver if they don't bail out, or nearby walking player
        if (this.mode === 'drive' && this.activeCarIndex === i && !this.playerDead) {
          this.playerBurningTimer = Math.max(this.playerBurningTimer, 1.2);
        } else if (this.mode === 'walk' && !this.playerDead) {
          const dist = Math.hypot(this.playerPos.x - car.root.position.x, this.playerPos.z - car.root.position.z);
          if (dist < 3.4) {
            this.playerBurningTimer = Math.max(this.playerBurningTimer, 2.4);
          }
        }
        if (st.burnTimer <= 0) {
          this.detonateDrivableCar(i);
        }
      } else if (st.hp < 55) {
        st.smokeAcc += dt;
        if (st.smokeAcc > 0.25) {
          st.smokeAcc = 0;
          this.spawnFxBurst('smoke', hoodX, 0.65, hoodZ, 1, 1.3);
        }
      }
    }

    // === HUSS TOWN NPCs (WALKERS, CLUB DANCERS, RAGDOLL CAR-HITS, BLEEDING & BURNING) ===
    for (let i = 0; i < this.townAnimated.npcs.length; i++) {
      const npc = this.townAnimated.npcs[i];
      const st = this.npcPhysics[i];

      if (st && (st.knockedDown || st.dead)) {
        st.timer -= dt;
        st.vy -= 21 * dt;
        let nx = THREE.MathUtils.clamp(npc.root.position.x + st.vx * dt, -102, 102);
        let nz = THREE.MathUtils.clamp(npc.root.position.z + st.vz * dt, -112, 34);
        // Keep launched NPCs from clipping into solid buildings
        [nx, nz] = this.resolveRoomCollisions(npc.root.position.x, npc.root.position.z, nx, nz);
        npc.root.position.x = nx;
        npc.root.position.z = nz;
        npc.root.position.y += st.vy * dt;

        const floorY = this.groundHeightAt(nx, nz) + 0.14;
        if (npc.root.position.y <= floorY) {
          npc.root.position.y = floorY;
          if (Math.abs(st.vy) > 3.2) {
            st.vy = -st.vy * 0.25;
            this.spawnFxBurst('blood', nx, floorY + 0.2, nz, 4, 2.5);
          } else {
            st.vy = 0;
          }
          st.vx = THREE.MathUtils.damp(st.vx, 0, 6.5, dt);
          st.vz = THREE.MathUtils.damp(st.vz, 0, 6.5, dt);
          st.rotX = THREE.MathUtils.damp(st.rotX, -Math.PI / 2, 10, dt);
          st.rotZ = THREE.MathUtils.damp(st.rotZ, 0, 10, dt);
        } else {
          st.rotX += st.rotVelX * dt;
          st.rotZ += st.rotVelZ * dt;
        }
        npc.root.rotation.x = st.rotX;
        npc.root.rotation.z = st.rotZ;

        // Bleeding & burning ticks while down
        st.bleedAcc += dt;
        if (st.bleedAcc > 0.55) {
          st.bleedAcc = 0;
          this.spawnFxBurst('blood', nx, floorY + 0.2, nz, 2, 1.4);
          if (st.burnTimer > 0) {
            this.spawnFxBurst('fire', nx, floorY + 0.35, nz, 2, 1.8);
          }
        }
        if (st.burnTimer > 0) st.burnTimer = Math.max(0, st.burnTimer - dt);

        if (st.timer <= 0) {
          st.hp = 65;
          st.knockedDown = false;
          st.dead = false;
          st.vx = 0;
          st.vy = 0;
          st.vz = 0;
          st.rotX = 0;
          st.rotZ = 0;
          st.burnTimer = 0;
          npc.root.rotation.x = 0;
          npc.root.rotation.z = 0;
          npc.root.position.set(st.homeX, npc.baseY, st.homeZ);
        }
        continue;
      }

      if (npc.behavior === 'walk') {
        const nextX = npc.root.position.x + npc.direction * npc.speed * dt;
        let wrappedX = nextX;
        if (wrappedX > 84) wrappedX = -84;
        if (wrappedX < -84) wrappedX = 84;
        // Solid check so sidewalk NPCs don't walk through parked cars
        let blocked = false;
        for (const c of this.townAnimated.drivableCars) {
          const dx = wrappedX - c.root.position.x;
          const dz = npc.root.position.z - c.root.position.z;
          if (dx * dx + dz * dz < 4.2) {
            blocked = true;
            break;
          }
        }
        if (!blocked) {
          npc.root.position.x = wrappedX;
        } else {
          npc.direction *= -1;
          npc.root.rotation.y = npc.direction > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
        const stride = elapsed * (npc.speed * 3.2) + npc.phase;
        npc.leftLeg.rotation.x = Math.sin(stride) * 0.52;
        npc.rightLeg.rotation.x = -Math.sin(stride) * 0.52;
        npc.leftArm.rotation.x = -Math.sin(stride) * 0.42;
        npc.rightArm.rotation.x = Math.sin(stride) * 0.42;
        npc.root.position.y = npc.baseY + Math.abs(Math.sin(stride)) * 0.09;
      } else {
        const beat = elapsed * 7.8 + npc.phase;
        npc.root.position.y = npc.baseY + Math.abs(Math.sin(beat)) * 0.24;
        npc.leftArm.rotation.x = -2.2 + Math.sin(beat) * 0.6;
        npc.rightArm.rotation.x = -2.2 - Math.sin(beat) * 0.6;
        npc.leftLeg.rotation.x = Math.sin(beat) * 0.22;
        npc.rightLeg.rotation.x = -Math.sin(beat) * 0.22;
      }
    }

    // Animated DJ bouncing in Ama2k Super-Club
    this.townAnimated.djAvatar.position.y = 1.6 + Math.abs(Math.sin(elapsed * 7.8)) * 0.22;

    // === AI TRAFFIC CARS: DRIVING, CRASH PHYSICS, BURNING, EXPLOSIONS & HITTING WALKING PLAYERS ===
    for (let t = 0; t < this.townAnimated.trafficCars.length; t++) {
      const car = this.townAnimated.trafficCars[t];
      const ts = this.trafficStates[t];
      if (!ts) continue;

      if (ts.hitActive) {
        ts.respawnTimer -= dt;
        const px = car.root.position.x;
        const pz = car.root.position.z;
        const nx = THREE.MathUtils.clamp(px + ts.velX * dt, -104, 104);
        const nz = THREE.MathUtils.clamp(pz + ts.velZ * dt, -112, 26);
        const [rx, rz] = this.resolveCarCollisions(px, pz, nx, nz);
        car.root.position.x = rx;
        car.root.position.z = rz;
        car.root.rotation.y += ts.spinVel * dt;
        ts.velX = THREE.MathUtils.damp(ts.velX, 0, 2.8, dt);
        ts.velZ = THREE.MathUtils.damp(ts.velZ, 0, 2.8, dt);
        ts.spinVel = THREE.MathUtils.damp(ts.spinVel, 0, 2.8, dt);

        if (ts.burning && !ts.wrecked) {
          ts.burnTimer -= dt;
          ts.smokeAcc += dt;
          if (ts.smokeAcc > 0.1) {
            ts.smokeAcc = 0;
            this.spawnFxBurst('fire', rx, 0.75, rz, 2, 2.4);
            this.spawnFxBurst('smoke', rx, 1.1, rz, 1, 1.6);
          }
          if (ts.burnTimer <= 0) {
            ts.burning = false;
            ts.wrecked = true;
            this.spawnFxBurst('fire', rx, 0.9, rz, 20, 8.5);
            this.spawnFxBurst('smoke', rx, 1.3, rz, 14, 5.5);
            this.spawnShockwave(rx, rz);
            this.callbacks.onExplosionSfx();
            this.cameraShake = Math.max(this.cameraShake, 0.72);
            if (this.mode === 'walk' && !this.playerDead) {
              const pDist = Math.hypot(this.playerPos.x - rx, this.playerPos.z - rz);
              if (pDist < 7.0) {
                this.playerBurningTimer = Math.max(this.playerBurningTimer, 4.0);
                this.applyDamageToPlayer(Math.round(72 * (1 - pDist / 7.0)), 'Traffic Car Explosion', true);
              }
            }
          }
        } else if (ts.wrecked || ts.hp < 55) {
          ts.smokeAcc += dt;
          if (ts.smokeAcc > 0.25) {
            ts.smokeAcc = 0;
            this.spawnFxBurst('smoke', rx, 0.75, rz, 1, 1.3);
          }
        }

        if (ts.respawnTimer <= 0) {
          ts.hitActive = false;
          ts.hp = 85;
          ts.burning = false;
          ts.wrecked = false;
          ts.burnTimer = 4.5;
          ts.velX = 0;
          ts.velZ = 0;
          ts.spinVel = 0;
          car.root.position.set(car.direction > 0 ? -102 : 102, car.root.position.y, ts.origLaneZ);
          car.root.rotation.y = car.direction > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
        continue;
      }

      // Normal boulevard cruise
      car.root.position.x += car.direction * car.speed * dt;
      if (car.root.position.x > 104) car.root.position.x = -104;
      if (car.root.position.x < -104) car.root.position.x = 104;

      // Traffic cars ACTUALLY HIT walking players who step into moving traffic!
      if (this.mode === 'walk' && !this.playerDead && this.trafficHitCooldown <= 0) {
        const dx = this.playerPos.x - car.root.position.x;
        const dz = this.playerPos.z - car.root.position.z;
        if (Math.abs(dx) < 2.45 && Math.abs(dz) < 1.35) {
          this.trafficHitCooldown = 1.15;
          this.playerVelX = car.direction * (car.speed * 0.85 + 4.5);
          this.playerVelZ = (dz >= 0 ? 1 : -1) * 6.2;
          this.playerVelY = 6.2;
          this.isGrounded = false;
          this.callbacks.onCrashSfx(0.75);
          this.applyDamageToPlayer(Math.round(24 + car.speed * 1.4), 'Hit by Traffic', true);
          this.avatarRig.setSpeech('OUCH!! WATCH THE ROAD!', this.maxAnisotropy);
        }
      }
    }

    // Club Lasers, Disco Balls, Speakers & Pulsing LED Dance Floors
    this.townAnimated.spotBeams.forEach((beam, idx) => {
      beam.rotation.z = Math.sin(elapsed * 1.45 + idx * 1.9) * 0.36;
      beam.rotation.x = Math.cos(elapsed * 1.05 + idx) * 0.18;
    });
    for (const ball of this.townAnimated.discoBalls) {
      ball.rotation.y += dt * 1.35;
    }
    const beatPulse = 1 + Math.pow(Math.abs(Math.sin(elapsed * 7.8)), 4) * 0.085;
    for (const stack of this.townAnimated.speakerStacks) {
      stack.scale.set(beatPulse, 1 + (beatPulse - 1) * 0.5, beatPulse);
    }
    this.townAnimated.pregameWindows.forEach((mat, idx) => {
      mat.emissiveIntensity = 0.95 + Math.sin(elapsed * 4.2 + idx * 1.4) * 0.5;
    });
    this.townAnimated.danceFloorMat.emissive.setHSL((elapsed * 0.14) % 1, 0.88, 0.48);
    this.townAnimated.danceFloorMat.emissiveIntensity = 0.38 + Math.abs(Math.sin(elapsed * 7.8)) * 0.26;

    this.townAnimated.pregameDanceFloorMat.emissive.setHSL(((elapsed * 0.16) + 0.5) % 1, 0.85, 0.48);
    this.townAnimated.pregameDanceFloorMat.emissiveIntensity = 0.36 + Math.abs(Math.cos(elapsed * 7.8)) * 0.24;

    // Talkable concert/party NPC speech bubble timers
    for (const tNpc of this.townAnimated.talkableNpcs) {
      if (tNpc.speechTimer > 0) {
        tNpc.speechTimer -= dt;
        if (tNpc.speechTimer <= 0) {
          tNpc.speechSprite.visible = false;
        }
      }
    }

    // Swisha Park Fountain shimmering water animation
    if (this.townAnimated.fountainWater) {
      const ripple = 1 + Math.sin(elapsed * 5.2) * 0.06;
      this.townAnimated.fountainWater.scale.set(ripple, 1 + Math.cos(elapsed * 6.8) * 0.12, ripple);
    }

    // Clickable FOMO Drone outside bedroom window
    if (this.fomoDrone.active) {
      this.fomoDrone.life -= dt;
      this.fomoDrone.angle += dt * 1.45;
      this.fomoDrone.root.position.set(
        Math.sin(this.fomoDrone.angle) * 2.1,
        2.55 + Math.cos(this.fomoDrone.angle * 2.2) * 0.25,
        -5.35
      );
      this.fomoDrone.root.rotation.y = Math.sin(this.fomoDrone.angle) * 0.4;
      if (this.fomoDrone.life <= 0) {
        this.fomoDrone.active = false;
        this.fomoDrone.root.visible = false;
        this.nextDroneCooldown = 16 + Math.random() * 10;
      }
    } else {
      this.nextDroneCooldown -= dt;
      if (this.nextDroneCooldown <= 0 && !this.blindsClosed && this.mode === 'desk') {
        this.fomoDrone.active = true;
        this.fomoDrone.life = 11;
        this.fomoDrone.angle = 0;
        this.fomoDrone.root.visible = true;
      }
    }

    // 3D HussCoin Particles
    for (const c of this.coins) {
      if (c.life > 0) {
        c.life -= dt;
        c.vel.y -= 9.2 * dt;
        c.mesh.position.addScaledVector(c.vel, dt);
        c.mesh.rotation.y += c.rotSpeed * dt;
        const s = Math.max(0.01, c.life / c.maxLife);
        c.mesh.scale.setScalar(s);
        if (c.life <= 0) c.mesh.visible = false;
      }
    }

    // Zero-GC Blood, Fire, Smoke & Crash Spark Particle Pool
    for (const p of this.fxParticles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const floorY = -0.18;
      if (p.kind === 'blood' && p.mesh.position.y < floorY) {
        p.mesh.position.y = floorY;
        p.vel.set(0, 0, 0);
      } else if (p.kind === 'spark' && p.mesh.position.y < floorY) {
        p.mesh.position.y = floorY;
        p.vel.y = Math.abs(p.vel.y) * 0.35;
        p.vel.x *= 0.65;
        p.vel.z *= 0.65;
      }
      const t = 1 - p.life / p.maxLife;
      const scale = Math.max(0.05, p.baseScale + p.growRate * t);
      p.mesh.scale.setScalar(scale);
      p.mat.opacity = Math.max(0.02, (1 - t) * (p.kind === 'smoke' ? 0.65 : 0.94));
      if (p.kind === 'fire' && t > 0.55) {
        p.mat.color.setHex(0xdc2626);
      }
    }

    // Expanding & fading ground Blood Puddles
    for (const bp of this.bloodPuddles) {
      if (bp.life <= 0) continue;
      bp.life -= dt;
      if (bp.life <= 0) {
        bp.mesh.visible = false;
        continue;
      }
      const curScale = bp.mesh.scale.x;
      const nextScale = THREE.MathUtils.damp(curScale, bp.targetScale, 6.5, dt);
      bp.mesh.scale.setScalar(nextScale);
      bp.mat.opacity = bp.life < 3.5 ? (bp.life / 3.5) * 0.8 : 0.82;
    }

    // Explosion Shockwave Rings
    for (const sw of this.shockwaves) {
      if (sw.life <= 0) continue;
      sw.life -= dt;
      if (sw.life <= 0) {
        sw.mesh.visible = false;
        continue;
      }
      const prog = 1 - sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(0.6 + prog * 11.5);
      sw.mat.opacity = (1 - prog) * 0.9;
    }

    // Apply physical camera shake on crashes, hits & explosions
    if (this.cameraShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.8;
      this.camera.position.z += (Math.random() - 0.5) * this.cameraShake;
    }

    // Modern City Districts Animations: Showroom Turntable, Traffic Lights, Police Sirens, Beach Ocean, Mission Beacon & Rain
    this.districtRefs.showroomCar.rotation.y += dt * 0.65;

    for (const tl of this.districtRefs.trafficLights) {
      const cyc = (elapsed * 0.22 + tl.phaseOffset) % 3;
      tl.redMat.color.setHex(cyc < 1.2 ? 0xef4444 : 0x3f0c0c);
      tl.greenMat.color.setHex(cyc >= 1.2 && cyc < 2.5 ? 0x22c55e : 0x052e16);
      tl.yellowMat.color.setHex(cyc >= 2.5 ? 0xfacc15 : 0x422006);
    }

    const sirenFlip = Math.floor(elapsed * 6.5) % 2 === 0;
    for (const bar of this.districtRefs.policeLightBars) {
      bar.redMat.color.setHex(sirenFlip ? 0xef4444 : 0x450a0a);
      bar.blueMat.color.setHex(sirenFlip ? 0x172554 : 0x3b82f6);
    }

    this.districtRefs.oceanMesh.position.y = -0.25 + Math.sin(elapsed * 1.4) * 0.08;
    for (const pw of this.districtRefs.poolWaters) {
      pw.position.y = 0.25 + Math.sin(elapsed * 2.6) * 0.03;
    }

    if (this.districtRefs.secretCrate.visible) {
      this.districtRefs.secretCrate.rotation.y += dt * 1.2;
      this.districtRefs.secretCrate.position.y = 0.42 + Math.sin(elapsed * 3.1) * 0.14;
    }

    if (this.districtRefs.missionBeacon.visible) {
      this.districtRefs.missionRing.rotation.z += dt * 2.2;
      const pulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
      this.districtRefs.missionRing.scale.set(pulse, pulse, 1);
    }

    // Animate Role-Specific Working Building NPCs inside Police HQ, Hospital, Bank, Dealership, Mall, Fire Station, School & Garage!
    this.workerChatTimer += dt;
    const cycleDialogue = this.workerChatTimer > 5.5;
    if (cycleDialogue) this.workerChatTimer = 0;
    for (const w of this.districtRefs.workers) {
      const t = elapsed * 4.8 + w.phase;
      if (w.action === 'cook_grill') {
        w.rightArm.rotation.x = -1.25 + Math.sin(t * 1.9) * 0.55;
        w.leftArm.rotation.x = -0.8 + Math.cos(t) * 0.18;
      } else if (w.action === 'type_desk' || w.action === 'count_cash') {
        w.leftArm.rotation.x = -1.1 + Math.sin(t * 2.4) * 0.22;
        w.rightArm.rotation.x = -1.1 + Math.cos(t * 2.4) * 0.22;
      } else if (w.action === 'wrench_fix' || w.action === 'inspect_truck') {
        w.rightArm.rotation.x = -1.45 + Math.sin(t * 2.2) * 0.62;
        w.leftArm.rotation.x = -0.7;
      } else if (w.action === 'teach_board' || w.action === 'sell_car') {
        w.rightArm.rotation.x = -1.8 + Math.sin(t * 1.3) * 0.45;
        w.leftArm.rotation.x = -0.5 + Math.cos(t * 1.1) * 0.25;
      } else if (w.action === 'check_patient' || w.action === 'serve_bar') {
        w.rightArm.rotation.x = -1.2 + Math.sin(t * 1.4) * 0.3;
        w.leftArm.rotation.x = -0.95 + Math.cos(t * 1.4) * 0.25;
      } else {
        // guard_patrol
        w.rightArm.rotation.x = -0.6 + Math.sin(t * 0.9) * 0.25;
        w.leftArm.rotation.x = Math.cos(t * 0.9) * 0.15;
      }
      w.head.rotation.y = Math.sin(elapsed * 1.1 + w.phase) * 0.28;

      const distToPlayer = Math.hypot(this.playerPos.x - w.worldPos.x, this.playerPos.z - w.worldPos.z);
      w.speechSprite.visible = distToPlayer < 13.5;
      if (cycleDialogue && distToPlayer < 13.5 && w.phrases.length > 1) {
        w.lastPhraseIndex = (w.lastPhraseIndex + 1) % w.phrases.length;
        const mat = w.speechSprite.material as THREE.SpriteMaterial;
        if (mat.map) mat.map.dispose();
        mat.map = createSpeechBubbleTexture(w.phrases[w.lastPhraseIndex], this.maxAnisotropy);
        mat.needsUpdate = true;
      }
    }

    // Animate 18 Interactive World Pickups & Respawn Timers
    for (const pk of this.districtRefs.worldPickups) {
      if (pk.active) {
        pk.root.rotation.y += dt * 1.65;
        pk.root.position.y = pk.baseY + Math.sin(elapsed * 3.1 + pk.worldPos.x) * 0.14;
      } else if (pk.respawnTimer > 0) {
        pk.respawnTimer -= dt;
        if (pk.respawnTimer <= 0 && this.carriedProp !== pk.kind) {
          pk.active = true;
          pk.root.visible = true;
        }
      }
    }

    // Exciting Rotating Live City Events (Golden Cash Drops, Beach Treasure, Showroom & Bistro Bonuses!)
    this.eventCycleTimer -= dt;
    if (this.eventCycleTimer <= 0) {
      this.activeEventIdx = (this.activeEventIdx + 1) % LIVE_CITY_EVENTS.length;
      this.activeEventClaimed = false;
      const ev = LIVE_CITY_EVENTS[this.activeEventIdx];
      this.districtRefs.eventBeacon.position.set(ev.x, -0.24, ev.z);
      this.districtRefs.eventBeacon.visible = true;
      this.eventCycleTimer = 55;
      this.callbacks.onCarAlert(`LIVE EVENT: ${ev.title} (+${ev.reward} Coins)`, 'emerald');
    }
    if (this.districtRefs.eventBeacon.visible) {
      this.districtRefs.eventRing.rotation.z -= dt * 2.5;
      const evPulse = 1 + Math.sin(elapsed * 5.2) * 0.16;
      this.districtRefs.eventRing.scale.set(evPulse, evPulse, 1);
    }

    if (this.weatherMode === 'rain') {
      const rp = this.districtRefs.rainPositions;
      const cx = this.playerPos.x;
      const cz = this.playerPos.z;
      for (let i = 0; i < rp.length; i += 3) {
        rp[i + 1] -= 28 * dt;
        if (rp[i + 1] < -0.2) {
          rp[i] = cx + (Math.random() - 0.5) * 72;
          rp[i + 1] = 22 + Math.random() * 6;
          rp[i + 2] = cz + (Math.random() - 0.5) * 72;
        }
      }
      const attr = this.districtRefs.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;
    }

    // Drift blocky white 3D clouds gently across the sky
    for (let i = 0; i < this.townAnimated.clouds.length; i++) {
      const c = this.townAnimated.clouds[i];
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 135) {
        c.group.position.x = -135;
      }
    }

    // Patrol the black-and-white Police Helicopter smoothly overhead
    const heli = this.townAnimated.policeHeli;
    heli.angle += dt * 0.24;
    const heliRadius = 46;
    const hx = Math.cos(heli.angle) * heliRadius;
    const hz = -48 + Math.sin(heli.angle) * heliRadius * 0.72;
    heli.root.position.set(hx, 22.8 + Math.sin(elapsed * 1.15) * 0.85, hz);
    const tangentX = -Math.sin(heli.angle) * heliRadius;
    const tangentZ = Math.cos(heli.angle) * heliRadius * 0.72;
    heli.root.rotation.y = Math.atan2(tangentX, tangentZ);
    heli.root.rotation.z = -0.12;
    heli.root.rotation.x = 0.08;
    heli.mainRotor.rotation.y += dt * 24;
    heli.tailRotor.rotation.x += dt * 34;

    if (this.autoDayNight) {
      this.dayNightPhase = (this.dayNightPhase + dt * 0.025) % 3;
      const targetTheme: SkyTheme =
        this.dayNightPhase < 1 ? 'day' : this.dayNightPhase < 2 ? 'sunset' : 'midnight';
      if (targetTheme !== this.currentSkyTheme) {
        this.setSkyTheme(targetTheme);
      }
    }

    // Smoothly interpolate & animate connected WiFi multiplayer friend avatars!
    for (const rig of this.remoteAvatars.values()) {
      const prevX = rig.root.position.x;
      const prevZ = rig.root.position.z;
      rig.root.position.x = THREE.MathUtils.damp(rig.root.position.x, rig.targetPos.x, 10, dt);
      rig.root.position.y = THREE.MathUtils.damp(rig.root.position.y, rig.targetPos.y, 10, dt);
      rig.root.position.z = THREE.MathUtils.damp(rig.root.position.z, rig.targetPos.z, 10, dt);

      let dyaw = rig.targetYaw - rig.root.rotation.y;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      rig.root.rotation.y += dyaw * Math.min(1, dt * 10);

      const moveSpeed = Math.hypot(rig.root.position.x - prevX, rig.root.position.z - prevZ) / Math.max(dt, 0.001);
      if (rig.state.isDancing) {
        const danceSwing = Math.sin(elapsed * 9) * 0.8;
        rig.leftArm.rotation.x = -Math.PI * 0.65 + danceSwing;
        rig.rightArm.rotation.x = -Math.PI * 0.65 - danceSwing;
        rig.leftLeg.rotation.x = Math.sin(elapsed * 9) * 0.25;
        rig.rightLeg.rotation.x = -Math.sin(elapsed * 9) * 0.25;
      } else if (moveSpeed > 0.4) {
        rig.walkPhase += dt * 11;
        const swing = Math.sin(rig.walkPhase) * 0.65;
        rig.leftLeg.rotation.x = swing;
        rig.rightLeg.rotation.x = -swing;
        rig.leftArm.rotation.x = -swing * 0.8;
        rig.rightArm.rotation.x = swing * 0.8;
      } else {
        rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 10, dt);
        rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 10, dt);
        rig.leftArm.rotation.x = THREE.MathUtils.damp(rig.leftArm.rotation.x, 0, 10, dt);
        rig.rightArm.rotation.x = THREE.MathUtils.damp(rig.rightArm.rotation.x, 0, 10, dt);
      }

      if (rig.voiceRing.visible) {
        const s = 1 + Math.sin(elapsed * 12) * 0.14;
        rig.voiceRing.scale.set(s, s, 1);
      }
      if (rig.speechTimer > 0) {
        rig.speechTimer -= dt;
        if (rig.speechTimer <= 0) {
          rig.speechSprite.visible = false;
        }
      }
    }

    this.pushHudSnapshot(false);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('orientationchange', this.boundResize);
    document.removeEventListener('fullscreenchange', this.boundResize);
    window.visualViewport?.removeEventListener('resize', this.boundResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.boundPointerDown);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.boundContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m) {
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.emissiveMap?.dispose();
            m.dispose();
          }
        });
      }
    });
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
