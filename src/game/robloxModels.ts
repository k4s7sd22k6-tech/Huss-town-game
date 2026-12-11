import * as THREE from 'three';
import {
  AvatarConfig,
  CONCERT_NPC_PROFILES,
  DRINK_CATALOG,
  DrinkId,
  HeadgearId,
  WeaponId,
} from './types';
import {
  createAvatarFaceTexture,
  createContactShadowTexture,
  createDaySkyTexture,
  createHoodieTexture,
  createHussTowerGlassTexture,
  createIntersectionAsphaltTexture,
  createMarqueeTexture,
  createMonitorScreenTexture,
  createNameplateTexture,
  createNaturalGrassTexture,
  createRoadTexture,
  createServerRackTexture,
  createSidewalkStoneTexture,
  createSpeechBubbleTexture,
  createStudTexture,
  createSunsetSkyTexture,
  createTwilightSkyTexture,
  createWelcomeSignTexture,
  createWoodFloorTexture,
} from './textures';

export interface PlayerAvatarRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  torsoMesh: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  headgearSlots: Record<HeadgearId, THREE.Group>;
  faceMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  hoodieMat: THREE.MeshStandardMaterial;
  auraRing: THREE.Mesh;
  drinkCupGroup: THREE.Group;
  drinkCupMat: THREE.MeshStandardMaterial;
  drinkRimMat: THREE.MeshStandardMaterial;
  foodGroup: THREE.Group;
  carryPropGroup: THREE.Group;
  weaponGroup: THREE.Group;
  muzzleFlash: THREE.Mesh;
  speechSprite: THREE.Sprite;
  nameplateSprite: THREE.Sprite;
  speechTimer: number;
  setSpeech: (text: string, maxAnisotropy: number) => void;
  setPlayerName: (name: string, maxAnisotropy: number) => void;
  setDrink: (drinkId: DrinkId) => void;
  setCarriedProp: (prop: 'none' | 'basketball' | 'boombox' | 'trophy' | 'toolbox') => void;
  setWeapon: (weaponId: WeaponId) => void;
  updateConfig: (config: AvatarConfig, maxAnisotropy: number) => void;
}

export interface UpgradeMeshMap {
  espresso: THREE.Group;
  dual_monitors: THREE.Group;
  gaming_chair: THREE.Group;
  basic_chair: THREE.Group;
  studio_mic: THREE.Group;
  huss_bot: THREE.Group;
  hussBotHead: THREE.Group;
  server_rack: THREE.Group;
  gold_trophy: THREE.Group;
  holoCoin: THREE.Mesh;
  blindsMesh: THREE.Mesh;
  deskLedMat: THREE.MeshStandardMaterial;
}

export interface TownNpcRig {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  behavior: 'walk' | 'dance';
  laneZ: number;
  speed: number;
  direction: number;
  phase: number;
  baseY: number;
}

export interface TrafficCarRig {
  root: THREE.Group;
  laneZ: number;
  speed: number;
  direction: number;
}

export interface DrivableCarRig {
  name: string;
  root: THREE.Group;
  chassisPivot: THREE.Group;
  seatSocket: THREE.Group;
  wheels: THREE.Mesh[];
  frontWheelPivots: THREE.Group[];
  steeringWheel?: THREE.Object3D;
  brakeLightMat?: THREE.MeshBasicMaterial;
  headlightBeams?: THREE.Group;
  exhaustFlames?: THREE.Group;
  wheelRadius: number;
  isMotorcycle?: boolean;
  speed: number;
  steerAngle: number;
  heading: number;
  hitProxy: THREE.Mesh;
}

export interface DoorRig {
  id: 'home' | 'pregame_house' | 'vip_lounge';
  label: string;
  pivot: THREE.Group;
  worldCenter: THREE.Vector3;
  isOpen: boolean;
  closedAngle: number;
  openAngle: number;
  currentAngle: number;
  hitProxy: THREE.Mesh;
}

export interface TalkableNpcRig {
  id: string;
  name: string;
  role: string;
  venue: 'ama2kfest' | 'pregame';
  root: THREE.Group;
  worldPos: THREE.Vector3;
  speechSprite: THREE.Sprite;
  speechTimer: number;
  setSpeech: (text: string, maxAnisotropy: number) => void;
}

export interface ClubFighterRig {
  id: string;
  name: string;
  venue: 'pregame' | 'ama2kfest';
  team: 'red' | 'cyan';
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  homePos: THREE.Vector3;
  pos: THREE.Vector3;
  yaw: number;
  hp: number;
  maxHp: number;
  hpFillMesh: THREE.Mesh;
  koStarsGroup: THREE.Group;
  speechSprite: THREE.Sprite;
  speechTimer: number;
  knockedOutTimer: number;
  attackCooldown: number;
  aggroPlayer: boolean;
  hasBlaster: boolean;
  wanderAngle: number;
  wanderTimer: number;
  setSpeech: (text: string, maxAnisotropy: number) => void;
}

export interface TownAnimatedRefs {
  npcs: TownNpcRig[];
  talkableNpcs: TalkableNpcRig[];
  clubFighters: ClubFighterRig[];
  trafficCars: TrafficCarRig[];
  drivableCars: DrivableCarRig[];
  doors: DoorRig[];
  spotBeams: THREE.Mesh[];
  speakerStacks: THREE.Group[];
  pregameWindows: THREE.MeshStandardMaterial[];
  danceFloorMat: THREE.MeshStandardMaterial;
  pregameDanceFloorMat: THREE.MeshStandardMaterial;
  djAvatar: THREE.Group;
  fountainWater: THREE.Mesh | null;
  pregameClubCutaway: THREE.Group;
  ama2kClubCutaway: THREE.Group;
  discoBalls: THREE.Mesh[];
  skyDomeMat: THREE.MeshBasicMaterial;
  daySkyTex: THREE.CanvasTexture;
  sunsetSkyTex: THREE.CanvasTexture;
  nightSkyTex: THREE.CanvasTexture;
  moonMesh: THREE.Mesh;
  starInst: THREE.InstancedMesh;
  clouds: Array<{ group: THREE.Group; baseX: number; speed: number }>;
  policeHeli: {
    root: THREE.Group;
    mainRotor: THREE.Group;
    tailRotor: THREE.Group;
    angle: number;
  };
}

export interface FomoDroneRig {
  root: THREE.Group;
  hitProxy: THREE.Mesh;
  active: boolean;
  angle: number;
  life: number;
}

/** Build a composite multi-part R6 Roblox player avatar that can sit, walk, drive, dance & hold drinks */
export function createPlayerRobloxAvatar(
  config: AvatarConfig,
  maxAnisotropy: number
): PlayerAvatarRig {
  const root = new THREE.Group();
  root.name = 'PlayerAvatar';

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.skinTone),
    roughness: 0.42,
    metalness: 0.04,
  });

  const faceTex = createAvatarFaceTexture(config.skinTone, true, config.shades, maxAnisotropy);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.36,
    metalness: 0.05,
  });

  const hoodieTex = createHoodieTexture(config.hoodieColor, maxAnisotropy);
  const hoodieMat = new THREE.MeshStandardMaterial({
    map: hoodieTex,
    roughness: 0.72,
    metalness: 0.04,
  });

  const hoodiePlainMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.hoodieColor),
    roughness: 0.74,
    metalness: 0.04,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.pantsColor),
    roughness: 0.8,
    metalness: 0.02,
  });

  const sneakerMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.45,
    metalness: 0.1,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.22,
    metalness: 0.82,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
  });

  // Articulated standing/sitting Legs (hip pivot at y = 0.86)
  const makeLeg = (xOff: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.86, 0);

    const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.42), pantsMat);
    legMesh.position.set(0, -0.36, 0);
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.56), sneakerMat);
    shoe.position.set(0, -0.77, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);

    return pivot;
  };

  const leftLegPivot = makeLeg(-0.24);
  const rightLegPivot = makeLeg(0.24);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  // Torso (chunky R6 block with front/back hoodie texture)
  const torsoGeo = new THREE.BoxGeometry(0.96, 1.02, 0.52);
  const torsoMats = [
    hoodiePlainMat,
    hoodiePlainMat,
    hoodiePlainMat,
    hoodiePlainMat,
    hoodieMat, // front
    hoodieMat, // back
  ];
  const torsoMesh = new THREE.Mesh(torsoGeo, torsoMats);
  torsoMesh.position.set(0, 1.38, 0);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyPivot.add(torsoMesh);

  // Hood collar at back of neck
  const hoodCollar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.36), hoodiePlainMat);
  hoodCollar.position.set(0, 1.88, -0.18);
  hoodCollar.castShadow = true;
  bodyPivot.add(hoodCollar);

  // Articulated Arms
  const makeArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.68, 1.78, 0.02);

    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.72, 0.38), hoodiePlainMat);
    sleeve.position.set(0, -0.26, 0);
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.4), goldAccentMat);
    cuff.position.set(0, -0.62, 0);
    pivot.add(cuff);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.32), skinMat);
    hand.position.set(0, -0.76, 0);
    hand.castShadow = true;
    pivot.add(hand);

    return pivot;
  };

  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);
  bodyPivot.add(leftArmPivot, rightArmPivot);

  // 3D Drink Cup attached to right hand (visible when holding a drink!)
  const drinkCupGroup = new THREE.Group();
  drinkCupGroup.position.set(0, -0.84, 0.22);
  drinkCupGroup.rotation.x = Math.PI * 0.5;
  drinkCupGroup.visible = false;

  const drinkCupMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    roughness: 0.32,
    metalness: 0.12,
  });
  const drinkRimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.1,
  });

  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.32, 14), drinkCupMat);
  drinkCupGroup.add(cupBody);
  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 8, 16), drinkRimMat);
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 0.16;
  drinkCupGroup.add(cupRim);
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  straw.position.set(0.04, 0.22, 0);
  straw.rotation.z = -0.22;
  drinkCupGroup.add(straw);
  rightArmPivot.add(drinkCupGroup);

  // 3D Layered Burger / Food Mesh attached to left hand (shown during eating animation!)
  const foodGroup = new THREE.Group();
  foodGroup.position.set(0, -0.84, 0.24);
  foodGroup.visible = false;
  const bunMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.72 });
  const pattyMat = new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.85 });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 });
  const bunBot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.07, 12), bunMat);
  bunBot.position.y = -0.07;
  const patty = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 12), pattyMat);
  patty.position.y = -0.01;
  const cheese = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.28), cheeseMat);
  cheese.position.y = 0.03;
  cheese.rotation.y = 0.4;
  const lettuce = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.17, 0.03, 10), lettuceMat);
  lettuce.position.y = 0.055;
  const bunTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    bunMat
  );
  bunTop.position.y = 0.065;
  foodGroup.add(bunBot, patty, cheese, lettuce, bunTop);
  leftArmPivot.add(foodGroup);

  // 3D Carryable World Props Container held in front of chest when player picks up items
  const carryPropGroup = new THREE.Group();
  carryPropGroup.position.set(0, 1.32, 0.68);
  carryPropGroup.visible = false;

  const carryBasketball = new THREE.Group();
  const bballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 })
  );
  const bballSeam = new THREE.Mesh(
    new THREE.TorusGeometry(0.242, 0.014, 6, 18),
    new THREE.MeshBasicMaterial({ color: 0x111827 })
  );
  carryBasketball.add(bballMesh, bballSeam);
  carryBasketball.visible = false;

  const carryBoombox = new THREE.Group();
  const bbBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.34, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.45 })
  );
  const bbSpkMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.85,
  });
  [-0.2, 0.2].forEach((sx) => {
    const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), bbSpkMat);
    spk.rotation.x = Math.PI / 2;
    spk.position.set(sx, 0, 0.12);
    carryBoombox.add(spk);
  });
  const carryMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.72,
  });
  const bbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.05), carryMetalMat);
  bbHandle.position.y = 0.22;
  carryBoombox.add(bbBody, bbHandle);
  carryBoombox.visible = false;

  const carryTrophy = new THREE.Group();
  const trCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.1, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.88, roughness: 0.18 })
  );
  trCup.position.y = 0.12;
  const trBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.24), carryMetalMat);
  trBase.position.y = -0.1;
  carryTrophy.add(trCup, trBase);
  carryTrophy.visible = false;

  const carryToolbox = new THREE.Group();
  const tbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.28, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.35 })
  );
  const tbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.05), carryMetalMat);
  tbHandle.position.y = 0.18;
  carryToolbox.add(tbBox, tbHandle);
  carryToolbox.visible = false;

  carryPropGroup.add(carryBasketball, carryBoombox, carryTrophy, carryToolbox);
  bodyPivot.add(carryPropGroup);

  // 3D Roblox Neon Blaster / SMG / Scatter Weapon attached to right hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.78, 0.34);
  weaponGroup.visible = false;

  const wBodyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.28,
    metalness: 0.72,
  });
  const wGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  const wGrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.14), wBodyMat);
  wGrip.position.set(0, -0.06, -0.06);
  wGrip.rotation.x = 0.22;
  weaponGroup.add(wGrip);

  const wBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.17, 0.56), wBodyMat);
  wBarrel.position.set(0, 0.08, 0.16);
  weaponGroup.add(wBarrel);

  const wNeonStrip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.44), wGlowMat);
  wNeonStrip.position.set(0, 0.11, 0.18);
  weaponGroup.add(wNeonStrip);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  muzzleFlash.position.set(0, 0.08, 0.52);
  muzzleFlash.visible = false;
  weaponGroup.add(muzzleFlash);
  rightArmPivot.add(weaponGroup);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.26, 0);

  const headCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.64, 24), skinMat);
  headCyl.castShadow = true;
  headGroup.add(headCyl);

  const headTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.39, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    skinMat
  );
  headTop.scale.y = 0.28;
  headTop.position.y = 0.32;
  headGroup.add(headTop);

  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.54), faceMat);
  facePlane.position.set(0, 0.0, 0.395);
  headGroup.add(facePlane);

  // Spiky dark-brown Roblox voxel hair tufts matching the HUSS TOWN app icon avatar
  const hairGroup = new THREE.Group();
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.78,
    metalness: 0.04,
  });
  const hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.82), hairMat);
  hairCap.position.set(0, 0.31, -0.02);
  hairGroup.add(hairCap);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.44, 0.22), hairMat);
  hairBack.position.set(0, 0.08, -0.34);
  hairGroup.add(hairBack);
  const spikeOffsets: Array<[number, number, number, number, number]> = [
    [-0.24, 0.46, 0.14, 0.25, 0.22],
    [0.0, 0.49, 0.18, 0.18, 0.0],
    [0.24, 0.46, 0.14, 0.25, -0.22],
    [-0.28, 0.45, -0.18, -0.28, 0.28],
    [0.0, 0.48, -0.22, -0.34, 0.0],
    [0.28, 0.45, -0.18, -0.28, -0.28],
    [-0.36, 0.28, -0.14, -0.15, 0.45],
    [0.36, 0.28, -0.14, -0.15, -0.45],
  ];
  spikeOffsets.forEach(([sx, sy, sz, rx, rz]) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 4), hairMat);
    tuft.position.set(sx, sy, sz);
    tuft.rotation.set(rx, 0.3, rz);
    hairGroup.add(tuft);
  });
  headGroup.add(hairGroup);

  // Headgear Slots
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.28,
    metalness: 0.65,
  });
  const glowAmberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.3,
  });

  const headphonesGroup = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.055, 10, 24, Math.PI), darkMetalMat);
  band.position.y = 0.05;
  headphonesGroup.add(band);
  [-0.43, 0.43].forEach((sx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 16), darkMetalMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(sx, 0.02, 0);
    headphonesGroup.add(cup);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), glowAmberMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(sx + (sx > 0 ? 0.075 : -0.075), 0.02, 0);
    headphonesGroup.add(ring);
  });

  const capGroup = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.05 });
  const capDome = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.42, 0.26, 20), capMat);
  capDome.position.y = 0.29;
  capGroup.add(capDome);
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.38), goldAccentMat);
  capBrim.position.set(0, 0.18, -0.34);
  capGroup.add(capBrim);
  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldAccentMat);
  capButton.position.y = 0.43;
  capGroup.add(capButton);

  const beanieGroup = new THREE.Group();
  const beanieMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.88, metalness: 0.0 });
  const beanieMain = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.43, 0.38, 20), beanieMat);
  beanieMain.position.y = 0.33;
  beanieGroup.add(beanieMain);
  const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.08, 10, 22), beanieMat);
  beanieCuff.rotation.x = Math.PI / 2;
  beanieCuff.position.y = 0.18;
  beanieGroup.add(beanieCuff);
  const beaniePatch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.06), goldAccentMat);
  beaniePatch.position.set(0, 0.19, 0.46);
  beanieGroup.add(beaniePatch);

  const crownGroup = new THREE.Group();
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.18, 8), goldAccentMat);
  crownBase.position.y = 0.42;
  crownGroup.add(crownBase);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), goldAccentMat);
    spike.position.set(Math.cos(a) * 0.32, 0.59, Math.sin(a) * 0.32);
    crownGroup.add(spike);
  }

  const headgearSlots: Record<HeadgearId, THREE.Group> = {
    headphones: headphonesGroup,
    cap: capGroup,
    beanie: beanieGroup,
    crown: crownGroup,
  };
  Object.values(headgearSlots).forEach((g) => headGroup.add(g));
  bodyPivot.add(headGroup);

  // Player Speech Bubble Sprite (shown when replying to texts or sipping drinks!)
  const speechSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ transparent: true, depthWrite: false })
  );
  speechSprite.scale.set(3.2, 0.92, 1);
  speechSprite.position.set(0, 3.8, 0);
  speechSprite.visible = false;
  root.add(speechSprite);

  // Roblox-style floating Player Nameplate above head
  const nameplateSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createNameplateTexture('Player', maxAnisotropy),
      transparent: true,
      depthWrite: false,
    })
  );
  nameplateSprite.scale.set(2.35, 0.52, 1);
  nameplateSprite.position.set(0, 3.12, 0);
  root.add(nameplateSprite);

  // Overdrive golden aura ring
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.05, 32),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.04;
  root.add(auraRing);

  const rig: PlayerAvatarRig = {
    root,
    bodyPivot,
    headGroup,
    torsoMesh,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    headgearSlots,
    faceMat,
    skinMat,
    hoodieMat,
    auraRing,
    drinkCupGroup,
    drinkCupMat,
    drinkRimMat,
    foodGroup,
    carryPropGroup,
    weaponGroup,
    muzzleFlash,
    speechSprite,
    nameplateSprite,
    speechTimer: 0,
    setSpeech: (text: string, aniso: number) => {
      const mat = speechSprite.material as THREE.SpriteMaterial;
      if (mat.map) mat.map.dispose();
      const shortText = text.length > 26 ? `${text.slice(0, 24)}…` : text;
      mat.map = createSpeechBubbleTexture(shortText, aniso);
      mat.needsUpdate = true;
      speechSprite.visible = true;
      rig.speechTimer = 3.8;
    },
    setPlayerName: (name: string, aniso: number) => {
      const mat = nameplateSprite.material as THREE.SpriteMaterial;
      if (mat.map) mat.map.dispose();
      mat.map = createNameplateTexture(name, aniso);
      mat.needsUpdate = true;
    },
    setDrink: (drinkId: DrinkId) => {
      if (drinkId === 'none') {
        drinkCupGroup.visible = false;
        return;
      }
      const def = DRINK_CATALOG.find((d) => d.id === drinkId);
      if (def) {
        drinkCupMat.color.set(def.colorHex);
        drinkRimMat.color.set(def.accentHex);
        drinkCupGroup.visible = true;
      }
    },
    setCarriedProp: (prop: 'none' | 'basketball' | 'boombox' | 'trophy' | 'toolbox') => {
      carryBasketball.visible = prop === 'basketball';
      carryBoombox.visible = prop === 'boombox';
      carryTrophy.visible = prop === 'trophy';
      carryToolbox.visible = prop === 'toolbox';
      carryPropGroup.visible = prop !== 'none';
    },
    setWeapon: (weaponId: WeaponId) => {
      if (weaponId === 'fists') {
        weaponGroup.visible = false;
        return;
      }
      weaponGroup.visible = true;
      if (weaponId === 'blaster') {
        wGlowMat.color.setHex(0x38bdf8);
        wGlowMat.emissive.setHex(0x38bdf8);
        wBarrel.scale.set(1, 1, 1);
      } else if (weaponId === 'smg') {
        wGlowMat.color.setHex(0xf59e0b);
        wGlowMat.emissive.setHex(0xf59e0b);
        wBarrel.scale.set(1.05, 1.1, 1.32);
      } else {
        wGlowMat.color.setHex(0xf43f5e);
        wGlowMat.emissive.setHex(0xf43f5e);
        wBarrel.scale.set(1.35, 1.25, 1.45);
      }
    },
    updateConfig: (cfg: AvatarConfig, aniso: number) => {
      skinMat.color.set(cfg.skinTone);
      hoodiePlainMat.color.set(cfg.hoodieColor);
      pantsMat.color.set(cfg.pantsColor);

      if (faceMat.map) faceMat.map.dispose();
      faceMat.map = createAvatarFaceTexture(cfg.skinTone, true, cfg.shades, aniso);
      faceMat.needsUpdate = true;

      if (hoodieMat.map) hoodieMat.map.dispose();
      hoodieMat.map = createHoodieTexture(cfg.hoodieColor, aniso);
      hoodieMat.needsUpdate = true;

      (Object.keys(headgearSlots) as HeadgearId[]).forEach((k) => {
        headgearSlots[k].visible = k === cfg.headgear;
      });
      hairGroup.visible = cfg.headgear !== 'cap' && cfg.headgear !== 'beanie';
    },
  };

  rig.updateConfig(config, maxAnisotropy);
  return rig;
}

/** Build a hinged 3D Roblox door with frame, brass handle, and clickable proxy */
function createHingedDoor(
  id: DoorRig['id'],
  label: string,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  doorColor: number,
  orientation: 'east_wall' | 'south_wall',
  clickableTargets: THREE.Object3D[]
): { container: THREE.Group; doorRig: DoorRig } {
  const container = new THREE.Group();
  container.position.set(x, y, z);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f1420, roughness: 0.45, metalness: 0.3 });
  const leafMat = new THREE.MeshStandardMaterial({ color: doorColor, roughness: 0.55, metalness: 0.1 });
  const knobMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.85 });

  // Pivot sits at hinge edge of the doorway
  const pivot = new THREE.Group();
  if (orientation === 'east_wall') {
    // Door spans Z from -width/2 to +width/2; hinge at z = -width/2
    pivot.position.set(0, 0, -width / 2);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.14, height, width), leafMat);
    panel.position.set(0, height / 2, width / 2);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivot.add(panel);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.17, height - 0.36, width - 0.34), frameMat);
    trim.position.set(0, height / 2, width / 2);
    pivot.add(trim);

    [-0.1, 0.1].forEach((kx) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), knobMat);
      knob.position.set(kx, height * 0.46, width - 0.24);
      pivot.add(knob);
    });

    const hitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, height, width + 0.3),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.set(0, height / 2, width / 2);
    hitProxy.userData.action = 'toggle_door';
    hitProxy.userData.doorId = id;
    pivot.add(hitProxy);
    clickableTargets.push(hitProxy);

    container.add(pivot);
    return {
      container,
      doorRig: {
        id,
        label,
        pivot,
        worldCenter: new THREE.Vector3(x, y + 1, z),
        isOpen: false,
        closedAngle: 0,
        openAngle: -Math.PI * 0.52,
        currentAngle: 0,
        hitProxy,
      },
    };
  } else {
    // Door spans X from -width/2 to +width/2; hinge at x = -width/2
    pivot.position.set(-width / 2, 0, 0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.14), leafMat);
    panel.position.set(width / 2, height / 2, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivot.add(panel);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(width - 0.34, height - 0.36, 0.17), frameMat);
    trim.position.set(width / 2, height / 2, 0);
    pivot.add(trim);

    [-0.1, 0.1].forEach((kz) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), knobMat);
      knob.position.set(width - 0.24, height * 0.46, kz);
      pivot.add(knob);
    });

    const hitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.3, height, 0.85),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.set(width / 2, height / 2, 0);
    hitProxy.userData.action = 'toggle_door';
    hitProxy.userData.doorId = id;
    pivot.add(hitProxy);
    clickableTargets.push(hitProxy);

    container.add(pivot);
    return {
      container,
      doorRig: {
        id,
        label,
        pivot,
        worldCenter: new THREE.Vector3(x, y + 1, z),
        isOpen: false,
        closedAngle: 0,
        openAngle: -Math.PI * 0.52,
        currentAngle: 0,
        hitProxy,
      },
    };
  }
}

/** Build the enclosed 3D Roblox bedroom & upgradable hustle studio with hinged porch door */
export function createHustleRoom(
  maxAnisotropy: number,
  clickableTargets: THREE.Object3D[]
): { roomGroup: THREE.Group; upgrades: UpgradeMeshMap; homeDoor: DoorRig; frontWallGroup: THREE.Group } {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'HustleRoom';

  const woodTex = createWoodFloorTexture(maxAnisotropy);
  const floorMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.62,
    metalness: 0.06,
  });

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x1e2536,
    roughness: 0.85,
    metalness: 0.02,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f1420,
    roughness: 0.5,
    metalness: 0.25,
  });

  const deskWoodMat = new THREE.MeshStandardMaterial({
    color: 0x262f42,
    roughness: 0.45,
    metalness: 0.15,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.28,
    metalness: 0.72,
  });

  const deskLedMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.2,
    roughness: 0.3,
    metalness: 0.1,
  });

  // Floor slab (MUCH BIGGER Luxury Home Studio Loft: 11.6m x 9.2m, grounded cleanly at y = 0)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.32, 9.4), floorMat);
  floor.position.set(0, -0.16, 0);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Baseboard molding trim along interior walls
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 0.08), trimMat);
  baseBack.position.set(0, 0.08, -4.42);
  roomGroup.add(baseBack);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 8.9), trimMat);
  baseLeft.position.set(-5.62, 0.08, 0);
  roomGroup.add(baseLeft);

  // Expanded Walk-out Porch Deck on right side (+X) leading out to driveway & street
  const porchTex = createStudTexture('#334155', '#475569', 'rgba(0,0,0,0.25)', maxAnisotropy, 4, 5);
  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.24, 6.8),
    new THREE.MeshStandardMaterial({ map: porchTex, roughness: 0.72 })
  );
  porch.position.set(7.25, -0.2, -0.4);
  porch.receiveShadow = true;
  roomGroup.add(porch);

  // Porch Welcome Mat
  const welcomeMat = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.04, 1.9),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 })
  );
  welcomeMat.position.set(6.55, -0.06, 0);
  roomGroup.add(welcomeMat);

  // Glowing driveway mat leading toward parked Huss GT Coupe (x = 11.4, z = -2.5)
  const drivewayPad = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.08, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 })
  );
  drivewayPad.position.set(11.4, -0.28, -2.5);
  drivewayPad.receiveShadow = true;
  roomGroup.add(drivewayPad);

  // Larger plush geometric studio rug under main desk & lounge
  const rugTex = createStudTexture('#1d273b', '#27344f', 'rgba(0,0,0,0.22)', maxAnisotropy, 7, 5);
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.04, 3.8),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92, metalness: 0.0 })
  );
  rug.position.set(0.65, 0.02, -0.8);
  rug.receiveShadow = true;
  roomGroup.add(rug);

  // Lounge area rug (South-East / South-Center)
  const loungeRug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.04, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.94 })
  );
  loungeRug.position.set(1.6, 0.02, 2.35);
  loungeRug.receiveShadow = true;
  roomGroup.add(loungeRug);

  const shadowTex = createContactShadowTexture();
  const deskShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.6),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  deskShadow.rotation.x = -Math.PI / 2;
  deskShadow.position.set(0.55, 0.045, -1.35);
  roomGroup.add(deskShadow);

  // Back wall (z = -4.6) with HUGE 7.6m panoramic window looking out onto Huss Town (-Z)
  const backLeft = new THREE.Mesh(new THREE.BoxGeometry(2.1, 5.0, 0.34), wallMat);
  backLeft.position.set(-4.85, 2.5, -4.6);
  backLeft.receiveShadow = true;
  roomGroup.add(backLeft);

  const backRight = new THREE.Mesh(new THREE.BoxGeometry(2.1, 5.0, 0.34), wallMat);
  backRight.position.set(4.85, 2.5, -4.6);
  backRight.receiveShadow = true;
  roomGroup.add(backRight);

  const backBottom = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.05, 0.34), wallMat);
  backBottom.position.set(0, 0.525, -4.6);
  backBottom.receiveShadow = true;
  roomGroup.add(backBottom);

  const backTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.85, 0.34), wallMat);
  backTop.position.set(0, 4.575, -4.6);
  roomGroup.add(backTop);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 0.48), trimMat);
  sill.position.set(0, 1.08, -4.6);
  roomGroup.add(sill);

  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 0.46), trimMat);
  topFrame.position.set(0, 4.16, -4.6);
  roomGroup.add(topFrame);

  [-3.8, -1.25, 1.25, 3.8].forEach((xPos) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.08, 0.15), trimMat);
    mullion.position.set(xPos, 2.62, -4.6);
    roomGroup.add(mullion);
  });

  const glassPane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.52, 3.02),
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.08,
      roughness: 0.08,
      metalness: 0.2,
      depthWrite: false,
    })
  );
  glassPane.position.set(0, 2.62, -4.6);
  glassPane.renderOrder = 3;
  roomGroup.add(glassPane);

  // Motorized blinds spanning the expanded panoramic window
  const blindsTex = createStudTexture('#1e293b', '#334155', 'rgba(0,0,0,0.3)', maxAnisotropy, 8, 5);
  const blindsGeo = new THREE.BoxGeometry(7.56, 3.04, 0.06);
  blindsGeo.translate(0, -1.52, 0);
  const blindsMesh = new THREE.Mesh(
    blindsGeo,
    new THREE.MeshStandardMaterial({ map: blindsTex, roughness: 0.65, metalness: 0.1 })
  );
  blindsMesh.position.set(0, 4.13, -4.38);
  blindsMesh.scale.y = 0.08;
  roomGroup.add(blindsMesh);

  // Left Wall (x = -5.8)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.0, 9.4), wallMat);
  leftWall.position.set(-5.8, 2.5, 0);
  leftWall.receiveShadow = true;
  roomGroup.add(leftWall);

  // Enclosed Right Wall (X = +5.8) with Wider Framed Doorway (Z: -1.05 to +1.05) & Hinged Door!
  const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.0, 3.65), wallMat);
  rightWallBack.position.set(5.8, 2.5, -2.875);
  rightWallBack.receiveShadow = true;
  roomGroup.add(rightWallBack);

  const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.0, 3.65), wallMat);
  rightWallFront.position.set(5.8, 2.5, 2.875);
  rightWallFront.receiveShadow = true;
  roomGroup.add(rightWallFront);

  const rightWallHeader = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.82, 2.2), wallMat);
  rightWallHeader.position.set(5.8, 4.09, 0);
  roomGroup.add(rightWallHeader);

  // Door frame posts on Right Wall
  [-1.08, 1.08].forEach((dz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.16, 0.14), trimMat);
    post.position.set(5.8, 1.58, dz);
    roomGroup.add(post);
  });
  const homeDoorTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 2.28), trimMat);
  homeDoorTop.position.set(5.8, 3.16, 0);
  roomGroup.add(homeDoorTop);

  // Wider Hinged Home Studio Door at x = 5.8
  const { container: homeDoorMesh, doorRig: homeDoor } = createHingedDoor(
    'home',
    'Home Door',
    5.8,
    0,
    0,
    2.04,
    3.08,
    0xb45309,
    'east_wall',
    clickableTargets
  );
  roomGroup.add(homeDoorMesh);

  // Enclosed Front Wall (Z = +4.6, automatically hidden when viewing inside Home Studio)
  const frontWallGroup = new THREE.Group();
  const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.0, 0.34), wallMat);
  frontWallLeft.position.set(-3.8, 2.5, 4.6);
  frontWallGroup.add(frontWallLeft);
  const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.0, 0.34), wallMat);
  frontWallRight.position.set(3.8, 2.5, 4.6);
  frontWallGroup.add(frontWallRight);
  const frontWallLow = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 0.34), wallMat);
  frontWallLow.position.set(0, 0.75, 4.6);
  frontWallGroup.add(frontWallLow);
  const frontWallHigh = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 0.34), wallMat);
  frontWallHigh.position.set(0, 4.45, 4.6);
  frontWallGroup.add(frontWallHigh);
  const frontGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.4),
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.1,
      roughness: 0.1,
      depthWrite: false,
    })
  );
  frontGlass.position.set(0, 2.7, 4.6);
  frontWallGroup.add(frontGlass);

  // Pitched modern exterior roof over expanded Home Studio (hidden cleanly when inside)
  const homeRoof = new THREE.Mesh(
    new THREE.ConeGeometry(8.9, 2.9, 4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 })
  );
  homeRoof.rotation.y = Math.PI / 4;
  homeRoof.position.set(0, 6.42, 0);
  frontWallGroup.add(homeRoof);
  roomGroup.add(frontWallGroup);

  // Exterior Porch Lantern, Mailbox & Lush Front Garden Bushes
  const lanternBulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.38, 0.28),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  lanternBulb.position.set(6.08, 3.0, 1.5);
  roomGroup.add(lanternBulb);

  const mailboxGroup = new THREE.Group();
  mailboxGroup.position.set(7.6, -0.32, -5.6);
  const mbPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), trimMat);
  mbPost.position.y = 0.58;
  mailboxGroup.add(mbPost);
  const mbBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.28, 0.56),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.4 })
  );
  mbBox.position.y = 1.24;
  mailboxGroup.add(mbBox);
  roomGroup.add(mailboxGroup);

  const gardenBushMat = new THREE.MeshStandardMaterial({ color: 0x1f5c39, roughness: 0.86 });
  [
    [-4.6, -5.3],
    [-2.4, -5.3],
    [2.4, -5.3],
    [4.6, -5.3],
    [6.5, 3.4],
  ].forEach(([bx, bz], i) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + (i % 2) * 0.14, 1), gardenBushMat);
    bush.scale.set(1.25, 0.82, 1.1);
    bush.position.set(bx, 0.08, bz);
    roomGroup.add(bush);
  });

  // Ambient Neon LED Strip & Wooden Acoustic Slats along Left Wall
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 8.6), deskLedMat);
  ledStrip.position.set(-5.6, 4.45, 0);
  roomGroup.add(ledStrip);

  const slatMat = new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.65 });
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.8, 0.18), slatMat);
    slat.position.set(-5.6, 2.0, -3.7 + i * 0.32);
    roomGroup.add(slat);
  }

  // Framed HUSS Wall Poster
  const posterTex = createMarqueeTexture('HUSS', 'HUSS HUSS HUSS', '#0f172a', '#f59e0b', maxAnisotropy);
  const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.35, 2.45), trimMat);
  posterFrame.position.set(-5.6, 2.85, 0.6);
  roomGroup.add(posterFrame);
  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.28, 1.18),
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.4, metalness: 0.05 })
  );
  posterFace.rotation.y = Math.PI / 2;
  posterFace.position.set(-5.55, 2.85, 0.6);
  roomGroup.add(posterFace);

  // === NEW DETAIL 1: FLOATING SNEAKER & VINYL DISPLAY WALL (Left Wall South) ===
  const shelfWoodMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.25 });
  const sneakerColors = [0xef4444, 0xf59e0b, 0x38bdf8, 0xa855f7, 0x10b981, 0xf8fafc];
  [1.55, 2.35].forEach((sy, rowIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.1), shelfWoodMat);
    shelf.position.set(-5.42, sy, 3.15);
    roomGroup.add(shelf);
    for (let s = 0; s < 3; s++) {
      const shoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.44),
        new THREE.MeshStandardMaterial({
          color: sneakerColors[(rowIdx * 3 + s) % sneakerColors.length],
          roughness: 0.35,
        })
      );
      shoe.position.set(-5.4, sy + 0.13, 2.5 + s * 0.65);
      roomGroup.add(shoe);
    }
  });

  // === NEW DETAIL 2: STUDIO MINI-KITCHENETTE & ESPRESSO BAR (Back-Left Corner) ===
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(-4.35, 0, -3.55);
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 1.15), trimMat);
  counterBase.position.y = 0.525;
  counterBase.castShadow = true;
  kitchenGroup.add(counterBase);
  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.42, 0.1, 1.24),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.12 })
  );
  counterTop.position.y = 1.09;
  kitchenGroup.add(counterTop);
  // Sleek Mini-Fridge beside counter
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.85, 0.98),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.24, metalness: 0.72 })
  );
  fridge.position.set(-0.72, 0.925, -0.04);
  fridge.castShadow = true;
  kitchenGroup.add(fridge);
  const fridgeGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.4, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  fridgeGlow.position.set(-0.32, 0.96, 0.47);
  kitchenGroup.add(fridgeGlow);
  // Microwave & Snack Jar on Counter
  const microwave = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.45), darkMetalMat);
  microwave.position.set(0.55, 1.33, -0.15);
  kitchenGroup.add(microwave);
  const microWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.22, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  microWin.position.set(0.48, 1.33, 0.08);
  kitchenGroup.add(microWin);
  // 2 Barstools at Kitchenette
  [-0.1, 0.78].forEach((bx) => {
    const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 10), darkMetalMat);
    sPole.position.set(bx, 0.36, 0.92);
    kitchenGroup.add(sPole);
    const sTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.09, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 })
    );
    sTop.position.set(bx, 0.74, 0.92);
    kitchenGroup.add(sTop);
  });
  roomGroup.add(kitchenGroup);

  // === NEW DETAIL 3: KING-SIZE PLATFORM BED WITH NIGHTSTANDS & WARM LAMPS (Left Center) ===
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-4.15, 0, 0.55);
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.42, 2.95), trimMat);
  bedFrame.position.y = 0.21;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.3, 2.75),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
  );
  mattress.position.y = 0.55;
  bedGroup.add(mattress);
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(2.32, 0.33, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.85 })
  );
  blanket.position.set(0, 0.57, 0.44);
  blanket.castShadow = true;
  bedGroup.add(blanket);
  const throwAccent = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.35, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 })
  );
  throwAccent.position.set(0, 0.58, 1.05);
  bedGroup.add(throwAccent);
  [-0.56, 0.56].forEach((px) => {
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.22, 0.54),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 })
    );
    pillow.position.set(px, 0.76, -0.94);
    bedGroup.add(pillow);
  });
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.35, 0.18), trimMat);
  headboard.position.set(0, 0.68, -1.46);
  bedGroup.add(headboard);
  // Warm Bedside Nightstand + Lamp next to Bed
  const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.62), deskWoodMat);
  nightstand.position.set(1.62, 0.31, -1.12);
  bedGroup.add(nightstand);
  const nsLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.8 })
  );
  nsLampShade.position.set(1.62, 0.86, -1.12);
  bedGroup.add(nsLampShade);
  roomGroup.add(bedGroup);

  // === NEW DETAIL 4: LUXURY LOUNGE CORNER (SECTIONAL SOFA, COFFEE TABLE, 65" TV & FLOOR LAMP) ===
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(1.65, 0, 2.35);
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x263147, roughness: 0.82 });
  // L-shaped Sofa facing South-East TV console
  const sofaMain = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.56, 1.05), sofaMat);
  sofaMain.position.set(-0.4, 0.28, -0.85);
  sofaMain.castShadow = true;
  loungeGroup.add(sofaMain);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.82, 0.24), sofaMat);
  sofaBack.position.set(-0.4, 0.72, -1.28);
  loungeGroup.add(sofaBack);
  const sofaChaise = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 2.1), sofaMat);
  sofaChaise.position.set(-1.48, 0.28, -0.32);
  sofaChaise.castShadow = true;
  loungeGroup.add(sofaChaise);
  // Colorful Throw Pillows
  [
    [-1.2, 0.74, -1.04, 0xf59e0b],
    [-0.1, 0.74, -1.04, 0x38bdf8],
    [0.85, 0.74, -1.04, 0xf43f5e],
  ].forEach(([px, py, pz, col]) => {
    const p = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.36, 0.16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 })
    );
    p.position.set(px, py, pz);
    p.rotation.y = 0.2;
    loungeGroup.add(p);
  });
  // Modern Glass & Wood Coffee Table
  const coffeeBase = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.38, 0.82), trimMat);
  coffeeBase.position.set(0.15, 0.19, 0.32);
  loungeGroup.add(coffeeBase);
  const coffeeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.64, 0.06, 0.94),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32, roughness: 0.08 })
  );
  coffeeGlass.position.set(0.15, 0.42, 0.32);
  loungeGroup.add(coffeeGlass);
  // 65" Smart TV + Media Console + Game Console against East-South side
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.58, 2.5), trimMat);
  tvConsole.position.set(3.45, 0.29, 0.35);
  tvConsole.castShadow = true;
  loungeGroup.add(tvConsole);
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.38, 2.32), darkMetalMat);
  tvFrame.position.set(3.65, 1.55, 0.35);
  loungeGroup.add(tvFrame);
  const tvTex = createMarqueeTexture('HUSS TV', 'LIVE YANOS & CLIPS', '#0f172a', '#38bdf8', maxAnisotropy);
  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.16, 1.2),
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissiveMap: tvTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.18,
    })
  );
  tvScreen.rotation.y = -Math.PI / 2;
  tvScreen.position.set(3.59, 1.55, 0.35);
  loungeGroup.add(tvScreen);
  // Tall Designer Arc Floor Lamp
  const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.35, 10), darkMetalMat);
  fPole.position.set(1.55, 1.18, -1.25);
  loungeGroup.add(fPole);
  const fGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  fGlow.position.set(1.55, 2.4, -1.25);
  loungeGroup.add(fGlow);
  roomGroup.add(loungeGroup);

  // Indoor Potted Corner Plants for warm natural interior life
  const potMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
  [
    [-5.0, -3.9],
    [4.9, -3.9],
    [-4.9, 3.8],
  ].forEach(([px, pz]) => {
    const plant = new THREE.Group();
    plant.position.set(px, 0, pz);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 12), potMat);
    pot.position.y = 0.28;
    plant.add(pot);
    for (let l = 0; l < 4; l++) {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 1), leafMat);
      const a = (l / 4) * Math.PI * 2;
      leaf.position.set(Math.cos(a) * 0.22, 0.78 + (l % 2) * 0.24, Math.sin(a) * 0.22);
      plant.add(leaf);
    }
    roomGroup.add(plant);
  });

  // === MAIN HUSTLE DESK ===
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0.55, 0, -1.65);

  const tabletop = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.14, 1.28), deskWoodMat);
  tabletop.position.y = 1.16;
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  const deskGlow = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.04, 0.04), deskLedMat);
  deskGlow.position.set(0, 1.14, 0.64);
  deskGroup.add(deskGlow);

  [-1.46, 1.46].forEach((lx) => {
    const legFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 1.12), darkMetalMat);
    legFrame.position.set(lx, 0.56, 0);
    legFrame.castShadow = true;
    deskGroup.add(legFrame);
  });

  const matPad = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.02, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  matPad.position.set(0, 1.24, 0.18);
  deskGroup.add(matPad);

  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.54), darkMetalMat);
  laptopBase.position.set(0, 1.27, 0.08);
  laptopBase.castShadow = true;
  deskGroup.add(laptopBase);

  const laptopScreenPivot = new THREE.Group();
  laptopScreenPivot.position.set(0, 1.29, -0.18);
  laptopScreenPivot.rotation.x = -0.22;
  const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.045), darkMetalMat);
  laptopLid.position.y = 0.28;
  laptopLid.castShadow = true;
  laptopScreenPivot.add(laptopLid);

  const laptopScreenTex = createMonitorScreenTexture('code', maxAnisotropy);
  const laptopDisplay = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.48),
    new THREE.MeshStandardMaterial({
      map: laptopScreenTex,
      emissiveMap: laptopScreenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    })
  );
  laptopDisplay.position.set(0, 0.28, 0.026);
  laptopScreenPivot.add(laptopDisplay);
  deskGroup.add(laptopScreenPivot);

  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.28, 1.23, -0.25);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 16), darkMetalMat);
  lampGroup.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.68, 10), darkMetalMat);
  lampStem.position.set(0, 0.34, 0);
  lampStem.rotation.z = 0.18;
  lampGroup.add(lampStem);
  const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.24, 16), darkMetalMat);
  lampHead.position.set(-0.14, 0.64, 0);
  lampHead.rotation.z = 0.65;
  lampGroup.add(lampHead);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  lampBulb.position.set(-0.18, 0.58, 0);
  lampGroup.add(lampBulb);
  deskGroup.add(lampGroup);

  const deskHitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.5, 2.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  deskHitProxy.position.set(0, 1.45, 0.45);
  deskHitProxy.userData.action = 'huss_click';
  deskGroup.add(deskHitProxy);
  clickableTargets.push(deskHitProxy);
  roomGroup.add(deskGroup);

  // === DYNAMIC 3D UPGRADE MESHES ===
  const basicChair = new THREE.Group();
  basicChair.position.set(0.55, 0, -0.55);
  const stoolSeat = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.88), trimMat);
  stoolSeat.position.y = 0.72;
  stoolSeat.castShadow = true;
  basicChair.add(stoolSeat);
  const stoolPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.72, 12), darkMetalMat);
  stoolPost.position.y = 0.36;
  basicChair.add(stoolPost);
  const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.08, 5), darkMetalMat);
  stoolBase.position.y = 0.04;
  basicChair.add(stoolBase);
  roomGroup.add(basicChair);

  const espressoGroup = new THREE.Group();
  espressoGroup.position.set(-0.55, 1.23, -1.6);
  const esMachine = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.52, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.25, metalness: 0.65 })
  );
  esMachine.position.set(-0.16, 0.26, -0.15);
  esMachine.castShadow = true;
  espressoGroup.add(esMachine);
  const esChrome = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.16, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.92 })
  );
  esChrome.position.set(-0.16, 0.38, 0.04);
  espressoGroup.add(esChrome);
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.08, 0.18, 14),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.1 })
  );
  mug.position.set(0.24, 0.09, 0.18);
  mug.castShadow = true;
  espressoGroup.add(mug);
  espressoGroup.visible = false;
  roomGroup.add(espressoGroup);

  const dualMonitors = new THREE.Group();
  dualMonitors.position.set(0.55, 1.23, -1.92);
  const chartTex = createMonitorScreenTexture('chart', maxAnisotropy);
  const termTex = createMonitorScreenTexture('terminal', maxAnisotropy);
  const makeMonitor = (x: number, rotY: number, tex: THREE.CanvasTexture) => {
    const g = new THREE.Group();
    g.position.set(x, 0, 0);
    g.rotation.y = rotY;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.1), darkMetalMat);
    stand.position.y = 0.22;
    g.add(stand);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.68, 0.07), darkMetalMat);
    frame.position.set(0, 0.62, 0.03);
    frame.castShadow = true;
    g.add(frame);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.6),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: 0.95,
        roughness: 0.18,
      })
    );
    screen.position.set(0, 0.62, 0.068);
    g.add(screen);
    return g;
  };
  dualMonitors.add(makeMonitor(-0.92, 0.28, chartTex));
  dualMonitors.add(makeMonitor(0.92, -0.28, termTex));
  dualMonitors.visible = false;
  roomGroup.add(dualMonitors);

  const gamingChair = new THREE.Group();
  gamingChair.position.set(0.55, 0, -0.55);
  const chairLeather = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.15 });
  const chairGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45 });
  const gBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 0.1, 5), darkMetalMat);
  gBase.position.y = 0.05;
  gamingChair.add(gBase);
  const gPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.68, 12), darkMetalMat);
  gPost.position.y = 0.38;
  gamingChair.add(gPost);
  const gSeat = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.18, 1.02), chairLeather);
  gSeat.position.y = 0.72;
  gSeat.castShadow = true;
  gamingChair.add(gSeat);
  const gBack = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.65, 0.2), chairLeather);
  gBack.position.set(0, 1.56, 0.46);
  gBack.castShadow = true;
  gamingChair.add(gBack);
  [-0.5, 0.5].forEach((sx) => {
    const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.52, 0.26), chairGold);
    bolster.position.set(sx, 1.54, 0.42);
    gamingChair.add(bolster);
  });
  gamingChair.visible = false;
  roomGroup.add(gamingChair);

  const studioMic = new THREE.Group();
  studioMic.position.set(1.75, 1.23, -1.35);
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.85, 8), darkMetalMat);
  arm1.position.set(-0.18, 0.42, 0.1);
  arm1.rotation.z = 0.42;
  studioMic.add(arm1);
  const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 14), darkMetalMat);
  micBody.position.set(-0.46, 0.78, 0.22);
  micBody.rotation.z = 1.1;
  studioMic.add(micBody);
  const ringPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.25, 10), darkMetalMat);
  ringPole.position.set(0.32, 0.62, -0.35);
  studioMic.add(ringPole);
  const ringHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.035, 12, 28),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  ringHalo.position.set(0.32, 1.32, -0.35);
  ringHalo.rotation.y = -0.35;
  studioMic.add(ringHalo);
  studioMic.visible = false;
  roomGroup.add(studioMic);

  const hussBot = new THREE.Group();
  hussBot.position.set(-0.62, 1.23, -1.25);
  const botGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.78 });
  const botBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.26), botGold);
  botBody.position.y = 0.28;
  botBody.castShadow = true;
  hussBot.add(botBody);
  [-0.1, 0.1].forEach((lx) => {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.14), darkMetalMat);
    bLeg.position.set(lx, 0.08, 0);
    hussBot.add(bLeg);
  });
  const hussBotHead = new THREE.Group();
  hussBotHead.position.y = 0.58;
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.26), darkMetalMat);
  hussBotHead.add(bHead);
  const bVisor = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  bVisor.position.set(0, 0.02, 0.13);
  hussBotHead.add(bVisor);
  const bAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), botGold);
  bAntenna.position.y = 0.2;
  hussBotHead.add(bAntenna);
  hussBot.add(hussBotHead);
  hussBot.visible = false;
  roomGroup.add(hussBot);

  const serverRack = new THREE.Group();
  serverRack.position.set(4.5, 0, -3.2);
  const rackTex = createServerRackTexture(maxAnisotropy);
  const rackBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.75, 0.95), darkMetalMat);
  rackBody.position.y = 1.375;
  rackBody.castShadow = true;
  serverRack.add(rackBody);
  const rackFront = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 2.55),
    new THREE.MeshStandardMaterial({
      map: rackTex,
      emissiveMap: rackTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.75,
      roughness: 0.35,
    })
  );
  rackFront.position.set(0, 1.38, 0.485);
  serverRack.add(rackFront);
  serverRack.visible = false;
  roomGroup.add(serverRack);

  const goldTrophy = new THREE.Group();
  goldTrophy.position.set(4.35, 0, -1.35);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 1.0, 8), trimMat);
  pedestal.position.y = 0.5;
  pedestal.castShadow = true;
  goldTrophy.add(pedestal);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 24), deskLedMat);
  padRing.rotation.x = Math.PI / 2;
  padRing.position.y = 1.02;
  goldTrophy.add(padRing);
  const holoCoin = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.7,
      roughness: 0.14,
      metalness: 0.95,
    })
  );
  holoCoin.position.y = 1.72;
  holoCoin.castShadow = true;
  goldTrophy.add(holoCoin);
  goldTrophy.visible = false;
  roomGroup.add(goldTrophy);

  return {
    roomGroup,
    upgrades: {
      espresso: espressoGroup,
      dual_monitors: dualMonitors,
      gaming_chair: gamingChair,
      basic_chair: basicChair,
      studio_mic: studioMic,
      huss_bot: hussBot,
      hussBotHead,
      server_rack: serverRack,
      gold_trophy: goldTrophy,
      holoCoin,
      blindsMesh,
      deskLedMat,
    },
    homeDoor,
    frontWallGroup,
  };
}

/** Create a crisp procedural HUSS license plate CanvasTexture */
function createLicensePlateTexture(plateText: string, bgHex = '#0f172a', fgHex = '#fbbf24'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.fillStyle = fgHex;
  ctx.font = '900 44px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plateText, 128, 52);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type CarBrandStyle =
  | 'bmw_m4'
  | 'ford_mustang'
  | 'toyota_supra'
  | 'benz_g63'
  | 'rolls_royce'
  | 'benz_amg';

/** Build a detailed, grounded real-world inspired vehicle (BMW, Ford, Toyota, Mercedes-Benz, Rolls-Royce) with signature grilles, body silhouettes, emblems, roofs & steering wheels */
function createDrivableCar(
  name: string,
  primaryHex: number,
  accentHex: number,
  x: number,
  z: number,
  heading: number,
  carIndex: number,
  clickableTargets: THREE.Object3D[],
  brandStyle: CarBrandStyle = 'bmw_m4'
): DrivableCarRig {
  const isSuv = brandStyle === 'benz_g63';
  const isRolls = brandStyle === 'rolls_royce';
  const isCoupeRoof = brandStyle === 'bmw_m4' || brandStyle === 'ford_mustang' || brandStyle === 'toyota_supra' || brandStyle === 'benz_amg';

  const root = new THREE.Group();
  root.position.set(x, -0.29, z);
  root.rotation.y = heading;

  // Soft radial contact shadow directly beneath tires so car never floats
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(isSuv ? 3.15 : 2.95, isRolls ? 5.85 : 5.25),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  // Chassis pivot allows subtle suspension pitch (accel/brake) & cornering roll
  const chassisPivot = new THREE.Group();
  root.add(chassisPivot);

  const paintMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    roughness: isRolls ? 0.14 : 0.2,
    metalness: isRolls ? 0.72 : 0.62,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.48,
    metalness: 0.34,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: isRolls ? 0x3b1f18 : 0x161d2e,
    roughness: 0.78,
    metalness: 0.08,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.14,
    metalness: 0.94,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.55,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.78,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    metalness: 0.65,
    depthWrite: false,
  });

  root.userData.paintMat = paintMat;
  root.userData.glowMat = glowMat;
  root.userData.accentMat = accentMat;

  const bodyLen = isRolls ? 4.95 : 4.35;
  const frontZ = isRolls ? 1.76 : 1.54;
  const rearZ = isRolls ? -1.78 : -1.58;
  const noseZ = isRolls ? 2.55 : 2.28;
  const tailZ = isRolls ? -2.54 : -2.27;
  const bodyLift = isSuv ? 0.14 : 0;

  // Neon underglow frame beneath rocker sills
  const underglow = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, bodyLen - 0.5), glowMat);
  underglow.position.y = 0.16;
  chassisPivot.add(underglow);

  // === RECESSED COCKPIT TUB (ZERO AVATAR LEG CLIPPING!) ===
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, bodyLen), trimMat);
  floorPan.position.set(0, 0.27 + bodyLift * 0.5, 0);
  floorPan.castShadow = true;
  floorPan.receiveShadow = true;
  chassisPivot.add(floorPan);

  // Left & Right sculpted doors + side skirts + wing mirrors
  [-0.96, 0.96].forEach((sx) => {
    const sign = Math.sign(sx);
    const doorHeight = isSuv ? 0.76 : isRolls ? 0.68 : 0.56;
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, doorHeight, isRolls ? 2.38 : 2.05), paintMat);
    sideWall.position.set(sx, 0.62 + bodyLift + (doorHeight - 0.56) * 0.4, -0.04);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    chassisPivot.add(sideWall);

    // Lower rocker skirt / G-Wagon running boards
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(isSuv ? 0.44 : 0.32, 0.14, isRolls ? 2.65 : 2.35),
      isSuv ? chromeMat : trimMat
    );
    skirt.position.set(sx + sign * (isSuv ? 0.08 : 0.02), 0.28 + bodyLift * 0.4, -0.02);
    chassisPivot.add(skirt);

    // Mercedes G63 iconic side-exit twin chrome exhaust tips!
    if (isSuv) {
      [-0.25, 0.05].forEach((ez) => {
        const sidePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 8), chromeMat);
        sidePipe.rotation.z = Math.PI / 2;
        sidePipe.position.set(sx + sign * 0.24, 0.28, ez - 0.5);
        chassisPivot.add(sidePipe);
      });
    }

    // Rolls-Royce brushed silver coachline trim along doors
    if (isRolls) {
      const coachLine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 3.8), chromeMat);
      coachLine.position.set(sx + sign * 0.15, 0.84, 0);
      chassisPivot.add(coachLine);
    }

    // Door handle (chrome)
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.24), chromeMat);
    handle.position.set(sx + sign * 0.15, 0.76 + bodyLift, isRolls ? 0.08 : -0.25);
    chassisPivot.add(handle);

    // Side intake vent (Sports coupes)
    if (!isRolls) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.42), trimMat);
      vent.position.set(sx + sign * 0.14, 0.58 + bodyLift, -0.82);
      chassisPivot.add(vent);
    }

    // Wing mirrors
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), trimMat);
    stalk.position.set(sx + sign * 0.16, 0.98 + bodyLift, 0.68);
    chassisPivot.add(stalk);
    const mirrorCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.15, 0.16),
      brandStyle === 'bmw_m4' ? trimMat : paintMat
    );
    mirrorCap.position.set(sx + sign * 0.28, 1.02 + bodyLift, 0.66);
    chassisPivot.add(mirrorCap);

    // Sculpted fenders / G-Wagon flared boxy arches
    [isRolls ? 1.54 : 1.36, isRolls ? -1.54 : -1.36].forEach((wz) => {
      const fender = new THREE.Mesh(
        new THREE.BoxGeometry(isSuv ? 0.42 : 0.34, 0.24, 1.12),
        isSuv ? trimMat : paintMat
      );
      fender.position.set(sx + sign * (isSuv ? 0.06 : 0.02), 0.9 + bodyLift, wz);
      fender.castShadow = true;
      chassisPivot.add(fender);
      const archInner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.98), trimMat);
      archInner.position.set(sx - sign * 0.04, 0.56 + bodyLift, wz);
      chassisPivot.add(archInner);
    });
  });

  // === FRONT ENGINE BAY, HOOD, AND SIGNATURE REAL-WORLD BRAND GRILLES ===
  const frontBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.12, isSuv ? 0.78 : isRolls ? 0.72 : 0.56, isRolls ? 1.72 : 1.48),
    paintMat
  );
  frontBody.position.set(0, 0.6 + bodyLift + (isSuv ? 0.08 : 0), frontZ);
  frontBody.castShadow = true;
  frontBody.receiveShadow = true;
  chassisPivot.add(frontBody);

  // Hood (Rolls-Royce gets iconic two-tone brushed silver hood; Mustang gets twin stripes & power bulge)
  const hoodMat = isRolls ? chromeMat : paintMat;
  const hood = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.18, isRolls ? 1.66 : 1.46),
    hoodMat
  );
  hood.position.set(0, (isSuv ? 1.18 : isRolls ? 1.06 : 0.91), frontZ - 0.1);
  hood.rotation.x = isSuv || isRolls ? 0.02 : 0.09;
  hood.castShadow = true;
  chassisPivot.add(hood);

  if (brandStyle === 'ford_mustang') {
    // Classic Ford Mustang twin racing stripes + aggressive hood power scoop
    [-0.26, 0.26].forEach((sx) => {
      const mStripe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.19, 1.48), accentMat);
      mStripe.position.set(sx, 0.92, frontZ - 0.1);
      mStripe.rotation.x = 0.09;
      chassisPivot.add(mStripe);
    });
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.13, 0.56), trimMat);
    scoop.position.set(0, 1.02, 1.24);
    chassisPivot.add(scoop);
  } else if (brandStyle === 'toyota_supra') {
    // Toyota Supra sculpted center hood ridge + twin fender vents
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.32), paintMat);
    ridge.position.set(0, 0.98, 1.4);
    ridge.rotation.x = 0.09;
    chassisPivot.add(ridge);
  } else if (brandStyle === 'benz_g63') {
    // G-Wagon hood-mounted turn signal pods!
    [-0.86, 0.86].forEach((gx) => {
      const pod = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.12, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      pod.position.set(gx, 1.28, 1.88);
      chassisPivot.add(pod);
    });
  }

  // Front splitter / chrome bumper
  const frontSplitter = new THREE.Mesh(
    new THREE.BoxGeometry(2.18, isSuv ? 0.22 : 0.11, 0.36),
    isRolls ? chromeMat : trimMat
  );
  frontSplitter.position.set(0, 0.28 + bodyLift * 0.5, noseZ - 0.03);
  chassisPivot.add(frontSplitter);

  // === SIGNATURE BRAND FRONT GRILLE & EMBLEM ===
  if (brandStyle === 'bmw_m4') {
    // BMW M4 Competition: Iconic dual vertical Kidney Grilles + M tri-color accent!
    [-0.24, 0.24].forEach((kx) => {
      const kidneyBorder = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.09), chromeMat);
      kidneyBorder.position.set(kx, 0.58, noseZ);
      chassisPivot.add(kidneyBorder);
      const kidneyInner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.11), trimMat);
      kidneyInner.position.set(kx, 0.58, noseZ + 0.01);
      chassisPivot.add(kidneyInner);
    });
    // BMW Roundel badge on nose
    const roundel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    roundel.rotation.x = Math.PI / 2;
    roundel.position.set(0, 0.88, noseZ - 0.04);
    chassisPivot.add(roundel);
  } else if (brandStyle === 'ford_mustang') {
    // Ford Mustang GT: Wide hexagonal black honeycomb grille + silver galloping pony bar
    const mGrille = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.32, 0.09), trimMat);
    mGrille.position.set(0, 0.58, noseZ);
    chassisPivot.add(mGrille);
    const pony = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.12), chromeMat);
    pony.position.set(0, 0.58, noseZ + 0.02);
    chassisPivot.add(pony);
  } else if (brandStyle === 'toyota_supra') {
    // Toyota Supra MK5: Aggressive 3-section F1-inspired front bumper intakes
    [-0.68, 0, 0.68].forEach((ix, idx) => {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(idx === 1 ? 0.62 : 0.44, 0.28, 0.1), trimMat);
      intake.position.set(ix, 0.46, noseZ);
      chassisPivot.add(intake);
    });
    const tBadge = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 14), chromeMat);
    tBadge.position.set(0, 0.82, noseZ - 0.02);
    chassisPivot.add(tBadge);
  } else if (brandStyle === 'benz_g63' || brandStyle === 'benz_amg') {
    // Mercedes-Benz AMG Panamericana vertical-slat grille + iconic 3-pointed star!
    const gY = isSuv ? 0.78 : 0.56;
    const mGrille = new THREE.Mesh(new THREE.BoxGeometry(1.26, isSuv ? 0.44 : 0.32, 0.1), trimMat);
    mGrille.position.set(0, gY, noseZ);
    chassisPivot.add(mGrille);
    for (let s = -4; s <= 4; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.035, isSuv ? 0.38 : 0.26, 0.12), chromeMat);
      slat.position.set(s * 0.12, gY, noseZ + 0.01);
      chassisPivot.add(slat);
    }
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 8, 16), chromeMat);
    starRing.position.set(0, gY, noseZ + 0.05);
    chassisPivot.add(starRing);
    for (let a = 0; a < 3; a++) {
      const ang = (a / 3) * Math.PI * 2 + Math.PI / 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), chromeMat);
      spoke.position.set(Math.cos(ang) * 0.06, gY + Math.sin(ang) * 0.06, noseZ + 0.05);
      spoke.rotation.z = ang - Math.PI / 2;
      chassisPivot.add(spoke);
    }
  } else if (brandStyle === 'rolls_royce') {
    // Rolls-Royce Phantom: Monumental vertical chrome Pantheon grille + Spirit of Ecstasy hood ornament!
    const pantheon = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.14), chromeMat);
    pantheon.position.set(0, 0.72, noseZ);
    chassisPivot.add(pantheon);
    for (let s = -3; s <= 3; s++) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.16), trimMat);
      vane.position.set(s * 0.11, 0.72, noseZ + 0.01);
      chassisPivot.add(vane);
    }
    // Spirit of Ecstasy flying lady ornament atop grille
    const spiritBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.08, 8), chromeMat);
    spiritBase.position.set(0, 1.12, noseZ - 0.04);
    chassisPivot.add(spiritBase);
    const spiritWings = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 6), chromeMat);
    spiritWings.position.set(0, 1.26, noseZ - 0.08);
    spiritWings.rotation.x = -0.35;
    chassisPivot.add(spiritWings);
  }

  // === WINDSHIELD, PILLARS & BRAND-SPECIFIC ROOF SILHOUETTES ===
  const wsPitch = isSuv ? -0.14 : isRolls ? -0.34 : -0.46;
  const wsY = isSuv ? 1.52 : isRolls ? 1.38 : 1.24;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.74, isSuv ? 0.78 : 0.72, 0.07), glassMat);
  windshield.position.set(0, wsY, 0.66);
  windshield.rotation.x = wsPitch;
  chassisPivot.add(windshield);

  [-0.88, 0.88].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, isSuv ? 0.82 : 0.78, 0.12), trimMat);
    aPillar.position.set(px, wsY, 0.66);
    aPillar.rotation.x = wsPitch;
    chassisPivot.add(aPillar);
  });

  if (isSuv) {
    // Mercedes-Benz G63 AMG full boxy tall SUV cabin + roof LED lightbar + rear spare wheel!
    const gRoof = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 2.72), paintMat);
    gRoof.position.set(0, 1.94, -0.68);
    gRoof.castShadow = true;
    chassisPivot.add(gRoof);
    [-0.9, 0.9].forEach((px) => {
      const bPil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.14), paintMat);
      bPil.position.set(px, 1.52, -0.35);
      chassisPivot.add(bPil);
      const cPil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.28), paintMat);
      cPil.position.set(px, 1.52, -1.92);
      chassisPivot.add(cPil);
    });
    const ledBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.12, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
    );
    ledBar.position.set(0, 2.06, 0.56);
    chassisPivot.add(ledBar);
    // Iconic G-Wagon tailgate-mounted spare tire with chrome cover!
    const spareTire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.28, 16),
      new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.82 })
    );
    spareTire.rotation.x = Math.PI / 2;
    spareTire.position.set(0, 1.06, tailZ - 0.14);
    chassisPivot.add(spareTire);
    const spareCover = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14), chromeMat);
    spareCover.rotation.x = Math.PI / 2;
    spareCover.position.set(0, 1.06, tailZ - 0.15);
    chassisPivot.add(spareCover);
  } else if (isRolls) {
    // Rolls-Royce Phantom regal enclosed sedan roof + thick privacy C-pillars
    const rrRoof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.13, 2.25), chromeMat);
    rrRoof.position.set(0, 1.72, -0.45);
    rrRoof.castShadow = true;
    chassisPivot.add(rrRoof);
    [-0.88, 0.88].forEach((px) => {
      const cPil = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.56), paintMat);
      cPil.position.set(px, 1.38, -1.36);
      chassisPivot.add(cPil);
    });
  } else if (isCoupeRoof) {
    // Sleek coupe roof (BMW M4 carbon roof / Supra double-bubble / Mustang fastback / AMG GT)
    const coupeRoofMat = brandStyle === 'bmw_m4' || brandStyle === 'benz_amg' ? trimMat : paintMat;
    const coupeRoof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 1.56), coupeRoofMat);
    coupeRoof.position.set(0, 1.56, -0.32);
    coupeRoof.castShadow = true;
    chassisPivot.add(coupeRoof);
    [-0.84, 0.84].forEach((px) => {
      const cPil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.16), paintMat);
      cPil.position.set(px, 1.26, -1.18);
      cPil.rotation.x = 0.44;
      chassisPivot.add(cPil);
    });
  }

  // === REAR ENGINE DECK, DIFFUSER, QUAD/TWIN EXHAUSTS & LICENSE PLATE ===
  const rearBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.12, isSuv ? 0.82 : isRolls ? 0.72 : 0.62, isRolls ? 1.56 : 1.38),
    paintMat
  );
  rearBody.position.set(0, 0.64 + bodyLift + (isSuv ? 0.06 : 0), rearZ);
  rearBody.castShadow = true;
  rearBody.receiveShadow = true;
  chassisPivot.add(rearBody);

  if (!isSuv) {
    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 1.24), paintMat);
    rearDeck.position.set(0, isRolls ? 1.06 : 1.0, rearZ + 0.06);
    rearDeck.castShadow = true;
    chassisPivot.add(rearDeck);
  }

  // Rear diffuser & real-world brand license plate
  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 0.16), trimMat);
  rearDiffuser.position.set(0, 0.34 + bodyLift * 0.4, tailZ + 0.01);
  chassisPivot.add(rearDiffuser);

  const plateCodes: Record<CarBrandStyle, string> = {
    bmw_m4: 'BMW M4',
    ford_mustang: 'FORD GT',
    toyota_supra: 'SUPRA GR',
    benz_g63: 'BENZ G63',
    rolls_royce: 'RR PHNTM',
    benz_amg: 'AMG GT63',
  };
  const plateMat = new THREE.MeshBasicMaterial({ map: createLicensePlateTexture(plateCodes[brandStyle]) });
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.24), plateMat);
  plateMesh.position.set(0, 0.58 + bodyLift * 0.5, tailZ - 0.02);
  plateMesh.rotation.y = Math.PI;
  chassisPivot.add(plateMesh);

  // Quad/Dual Chrome Exhaust Pipes + Nitro Boost Flames
  const exhaustFlames = new THREE.Group();
  exhaustFlames.visible = false;
  const flameOuterMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  const flameInnerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
  const exhaustXs =
    brandStyle === 'bmw_m4' || brandStyle === 'benz_amg'
      ? [-0.62, -0.44, 0.44, 0.62]
      : [-0.54, 0.54];
  exhaustXs.forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.3, 10), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.34 + bodyLift * 0.35, tailZ - 0.05);
    chassisPivot.add(pipe);

    const fOuter = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.82, 8), flameOuterMat);
    fOuter.rotation.x = -Math.PI / 2;
    fOuter.position.set(ex, 0.34 + bodyLift * 0.35, tailZ - 0.55);
    exhaustFlames.add(fOuter);

    const fInner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.5, 8), flameInnerMat);
    fInner.rotation.x = -Math.PI / 2;
    fInner.position.set(ex, 0.34 + bodyLift * 0.35, tailZ - 0.4);
    exhaustFlames.add(fInner);
  });
  chassisPivot.add(exhaustFlames);

  // Brand-appropriate Spoiler (GT Wing on AMG / Ducktail on Supra / Lip on BMW & Mustang / Clean on Rolls & G63)
  if (brandStyle === 'benz_amg') {
    [-0.68, 0.68].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.38, 0.2), trimMat);
      strut.position.set(sx, 1.26, -1.96);
      chassisPivot.add(strut);
    });
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.09, 0.38), trimMat);
    wing.position.set(0, 1.46, -2.02);
    wing.castShadow = true;
    chassisPivot.add(wing);
  } else if (brandStyle === 'toyota_supra' || brandStyle === 'bmw_m4' || brandStyle === 'ford_mustang') {
    const lip = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 0.14, 0.24),
      brandStyle === 'toyota_supra' ? paintMat : trimMat
    );
    lip.position.set(0, 1.14, -2.14);
    lip.rotation.x = 0.26;
    chassisPivot.add(lip);
  }

  // === INTERIOR COCKPIT: DASHBOARD, GAUGE CLUSTER, BUCKET SEAT & ROTATING STEERING WHEEL ===
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.38, 0.42), interiorMat);
  dash.position.set(0, 0.84 + bodyLift * 0.5, 0.62);
  chassisPivot.add(dash);

  const gaugeScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.16, 0.04),
    new THREE.MeshBasicMaterial({ color: isRolls ? 0xfbbf24 : 0x38bdf8 })
  );
  gaugeScreen.position.set(0, 0.94 + bodyLift * 0.5, 0.4);
  chassisPivot.add(gaugeScreen);

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 1.06 + bodyLift * 0.5, 0.28);
  steeringWheel.rotation.x = 0.38;
  steeringWheel.add(
    new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.036, 8, 18), trimMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.04), chromeMat)
  );
  chassisPivot.add(steeringWheel);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.72), interiorMat);
  seatCushion.position.set(0, 0.4 + bodyLift * 0.5, -0.32);
  chassisPivot.add(seatCushion);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.76, 0.14), interiorMat);
  seatBack.position.set(0, 0.78 + bodyLift * 0.5, -0.64);
  seatBack.rotation.x = -0.15;
  chassisPivot.add(seatBack);

  const seatSocket = new THREE.Group();
  // Car root is scaled up 1.38x so people fit comfortably inside; inversely scale seatSocket so avatar stays natural human size!
  seatSocket.position.set(0, 0.34 + bodyLift * 0.45, -0.2);
  seatSocket.scale.setScalar(1 / 1.38);
  chassisPivot.add(seatSocket);

  // === SIGNATURE HEADLIGHTS, FORWARD LIGHT CONES & DYNAMIC BRAKE LIGHTS ===
  const headMat = new THREE.MeshBasicMaterial({ color: brandStyle === 'bmw_m4' || isRolls ? 0xf8fafc : 0xfef9c3 });
  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });
  const headlightBeams = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.11,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  [-0.72, 0.72].forEach((lx) => {
    if (brandStyle === 'benz_g63') {
      // Iconic round G-Wagon halo LED headlights!
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 16), headMat);
      halo.position.set(lx, 0.82, noseZ + 0.02);
      chassisPivot.add(halo);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), headMat);
      lens.position.set(lx, 0.82, noseZ + 0.01);
      chassisPivot.add(lens);
    } else {
      const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.08), chromeMat);
      hlBezel.position.set(lx, 0.7 + bodyLift * 0.4, noseZ - 0.01);
      chassisPivot.add(hlBezel);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.1), headMat);
      hl.position.set(lx, 0.7 + bodyLift * 0.4, noseZ + 0.01);
      chassisPivot.add(hl);
    }

    // Forward road beam cone
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.4, 12, 1, true), beamMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(lx, 0.44, noseZ + 2.65);
    headlightBeams.add(cone);

    // Signature Taillights (Mustang iconic triple-bar vertical lights vs sleek LEDs)
    if (brandStyle === 'ford_mustang') {
      [-0.16, 0, 0.16].forEach((bx) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.1), brakeLightMat);
        bar.position.set(lx + bx, 0.74, tailZ);
        chassisPivot.add(bar);
      });
    } else {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.1), brakeLightMat);
      tl.position.set(lx, 0.74 + bodyLift * 0.5, tailZ);
      chassisPivot.add(tl);
    }
  });
  chassisPivot.add(headlightBeams);

  // === 4 ARTICULATED WHEELS (FRONT WHEELS STEER + REALISTIC ALLOY / ROLLS DISC RIMS) ===
  const wheelRadius = isSuv ? 0.48 : isRolls ? 0.45 : 0.42;
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.35, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.88, metalness: 0.04 });
  const rimOuterGeo = new THREE.CylinderGeometry(wheelRadius * 0.65, wheelRadius * 0.65, 0.365, 16);
  rimOuterGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.375, wheelRadius * 1.05, 0.07);
  const hubGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.385, 10);
  hubGeo.rotateZ(Math.PI / 2);
  const caliperMat = new THREE.MeshStandardMaterial({
    color: brandStyle === 'bmw_m4' ? 0x2563eb : brandStyle === 'benz_amg' ? 0xf59e0b : 0xef4444,
    roughness: 0.35,
    metalness: 0.4,
  });

  const wheels: THREE.Mesh[] = [];
  const frontWheelPivots: THREE.Group[] = [];
  const wheelZ = isRolls ? 1.54 : 1.36;

  const wheelCoords: Array<[number, number, boolean]> = [
    [-1.08, wheelZ, true],
    [1.08, wheelZ, true],
    [-1.08, -wheelZ, false],
    [1.08, -wheelZ, false],
  ];

  wheelCoords.forEach(([wx, wz, isFront]) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, wheelRadius, wz);
    root.add(steerPivot);
    if (isFront) frontWheelPivots.push(steerPivot);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), caliperMat);
    caliper.position.set(-Math.sign(wx) * 0.04, 0.04, -0.14);
    steerPivot.add(caliper);

    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimOuterGeo, chromeMat);
    tire.add(rim);

    if (!isRolls) {
      const spokeA = new THREE.Mesh(spokeGeo, trimMat);
      const spokeB = new THREE.Mesh(spokeGeo, trimMat);
      spokeB.rotation.x = Math.PI / 2;
      tire.add(spokeA, spokeB);
    }
    const hub = new THREE.Mesh(hubGeo, isRolls ? chromeMat : trimMat);
    tire.add(hub);

    wheels.push(tire);
    steerPivot.add(tire);
  });

  // Scale car up 1.38x so it looks beefy and avatars sit completely inside the roomy cabin!
  root.scale.setScalar(1.38);

  // Clickable proxy so user can click a car directly to drive it
  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.0, 4.9),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.0;
  hitProxy.userData.action = 'enter_car';
  hitProxy.userData.carIndex = carIndex;
  root.add(hitProxy);
  clickableTargets.push(hitProxy);

  return {
    name,
    root,
    chassisPivot,
    seatSocket,
    wheels,
    frontWheelPivots,
    steeringWheel,
    brakeLightMat,
    headlightBeams,
    exhaustFlames,
    wheelRadius: wheelRadius * 1.38,
    isMotorcycle: false,
    speed: 0,
    steerAngle: 0,
    heading,
    hitProxy,
  };
}

/** Build a simplified multi-part Roblox NPC */
function createTownNpc(
  shirtColor: number,
  pantsColor: number,
  skinColor: number,
  hatColor: number | null,
  speechText: string | null,
  maxAnisotropy: number
): Omit<TownNpcRig, 'behavior' | 'laneZ' | 'speed' | 'direction' | 'phase' | 'baseY'> {
  const root = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.45 });

  const makeLeg = (x: number) => {
    const p = new THREE.Group();
    p.position.set(x, 0.78, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.36), pantsMat);
    m.position.y = -0.39;
    m.castShadow = true;
    p.add(m);
    return p;
  };
  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);
  root.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.88, 0.44), shirtMat);
  torso.position.y = 1.22;
  torso.castShadow = true;
  root.add(torso);

  const makeArm = (x: number) => {
    const p = new THREE.Group();
    p.position.set(x, 1.6, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.74, 0.3), skinMat);
    m.position.y = -0.34;
    m.castShadow = true;
    p.add(m);
    return p;
  };
  const leftArm = makeArm(-0.58);
  const rightArm = makeArm(0.58);
  root.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.54, 14), skinMat);
  head.position.y = 1.98;
  head.castShadow = true;
  root.add(head);

  if (hatColor !== null) {
    const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.5 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), hatMat);
    brim.position.y = 2.24;
    root.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.24, 12), hatMat);
    crown.position.y = 2.38;
    root.add(crown);
  }

  if (speechText) {
    const bubbleTex = createSpeechBubbleTexture(speechText, maxAnisotropy);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: bubbleTex,
        transparent: true,
        depthWrite: false,
      })
    );
    sprite.scale.set(2.9, 0.84, 1);
    sprite.position.set(0, 3.05, 0);
    root.add(sprite);
  }

  return { root, leftArm, rightArm, leftLeg, rightLeg };
}

/** Build a Party / Festival Drink Bar Booth with stacked glowing cups */
function createDrinkBarBooth(
  title: string,
  subtitle: string,
  accentHex: string,
  cupColor: number,
  maxAnisotropy: number
): THREE.Group {
  const bar = new THREE.Group();
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.3 });
  const counterTop = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.45 });
  const neonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 1.5), darkMat);
  base.position.y = 0.58;
  base.castShadow = true;
  bar.add(base);

  const top = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.14, 1.75), counterTop);
  top.position.y = 1.22;
  bar.add(top);

  const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 0.08), neonMat);
  glowStrip.position.set(0, 1.1, 0.78);
  bar.add(glowStrip);

  // Two posts + overhead illuminated sign
  [-2.0, 2.0].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.0, 0.16), darkMat);
    post.position.set(px, 1.5, -0.5);
    bar.add(post);
  });
  const signTex = createMarqueeTexture(title, subtitle, '#090d16', accentHex, maxAnisotropy);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 1.1, 0.18),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
    })
  );
  sign.position.set(0, 3.25, -0.45);
  bar.add(sign);

  // Row of blocky drink cups on the counter
  const cupMat = new THREE.MeshStandardMaterial({ color: cupColor, roughness: 0.3 });
  for (let i = -3; i <= 3; i++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.28, 10), cupMat);
    cup.position.set(i * 0.52, 1.43, 0.22);
    bar.add(cup);
  }

  return bar;
}

/** Build a paved Parking Lot with crisp white stall markings, wheel stops, floodlights, sign & parked cars */
function createParkingLot(
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
  label: string,
  maxAnisotropy: number
): THREE.Group {
  const lot = new THREE.Group();
  lot.position.set(centerX, -0.32, centerZ);

  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.86 });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, depth), asphaltMat);
  pad.position.y = 0.045;
  pad.receiveShadow = true;
  lot.add(pad);

  const borderMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const stopMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });

  // Curbs on 3 sides (open entrance facing main street)
  const backCurb = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, 0.35), borderMat);
  backCurb.position.set(0, 0.14, -depth / 2 + 0.18);
  lot.add(backCurb);
  [-width / 2 + 0.18, width / 2 - 0.18].forEach((cx) => {
    const sideCurb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, depth), borderMat);
    sideCurb.position.set(cx, 0.14, 0);
    lot.add(sideCurb);
  });

  // Painted parking stalls along left & right edges (or top & bottom for wide plaza lot)
  const isWide = width > depth;
  const stallCount = isWide ? Math.floor((width - 4) / 3.4) : Math.floor((depth - 4) / 3.6);
  const parkedColors = [0x3b82f6, 0xef4444, 0x10b981, 0xa855f7, 0xf97316, 0x64748b, 0xeab308];

  for (let i = 0; i <= stallCount; i++) {
    if (isWide) {
      const sx = -width / 2 + 2.2 + i * 3.4;
      [-depth / 2 + 2.8, depth / 2 - 2.8].forEach((sz, rowIdx) => {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 4.4), lineMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(sx, 0.1, sz);
        lot.add(stripe);
        if (i < stallCount) {
          const stop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.22), stopMat);
          stop.position.set(sx + 1.7, 0.12, rowIdx === 0 ? -depth / 2 + 1.0 : depth / 2 - 1.0);
          lot.add(stop);
        }
      });
    } else {
      const sz = -depth / 2 + 2.2 + i * 3.6;
      [-width / 2 + 2.8, width / 2 - 2.8].forEach((sx, colIdx) => {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.16), lineMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(sx, 0.1, sz);
        lot.add(stripe);
        if (i < stallCount) {
          const stop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 2.1), stopMat);
          stop.position.set(colIdx === 0 ? -width / 2 + 1.0 : width / 2 - 1.0, 0.12, sz + 1.8);
          lot.add(stop);
        }
      });
    }
  }

  // Decorative Parked Cars inside selected stalls so lots look alive (leaving open stalls for player!)
  const addParkedCar = (px: number, pz: number, rotY: number, colorHex: number) => {
    const c = new THREE.Group();
    c.position.set(px, 0.08, pz);
    c.rotation.y = rotY;
    const bMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3, metalness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.68, 3.5), bMat);
    body.position.y = 0.56;
    body.castShadow = true;
    c.add(body);
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.56, 1.85),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.18, metalness: 0.6 })
    );
    cab.position.set(0, 1.12, -0.15);
    c.add(cab);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    [
      [-0.86, 1.05],
      [0.86, 1.05],
      [-0.86, -1.05],
      [0.86, -1.05],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 10), wMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.32, wz);
      c.add(wheel);
    });
    lot.add(c);
  };

  if (isWide) {
    [0, 2, 4, 7, 9].forEach((idx, k) => {
      if (idx < stallCount) {
        const px = -width / 2 + 3.9 + idx * 3.4;
        addParkedCar(px, -depth / 2 + 2.8, 0, parkedColors[k % parkedColors.length]);
      }
    });
  } else {
    [0, 2, 4].forEach((idx, k) => {
      if (idx < stallCount) {
        const pz = -depth / 2 + 4.0 + idx * 3.6;
        addParkedCar(-width / 2 + 2.9, pz, Math.PI / 2, parkedColors[k % parkedColors.length]);
      }
    });
    [1, 3].forEach((idx, k) => {
      if (idx < stallCount) {
        const pz = -depth / 2 + 4.0 + idx * 3.6;
        addParkedCar(width / 2 - 2.9, pz, -Math.PI / 2, parkedColors[(k + 3) % parkedColors.length]);
      }
    });
  }

  // Glowing P PARKING Sign at Entrance
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.7 });
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.4, 8), poleMat);
  signPost.position.set(-width / 2 + 1.2, 2.2, depth / 2 - 0.8);
  lot.add(signPost);

  const pTex = createMarqueeTexture('P PARKING', label, '#0f172a', '#38bdf8', maxAnisotropy);
  const pSign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.45, 0.22),
    new THREE.MeshStandardMaterial({
      map: pTex,
      emissiveMap: pTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
    })
  );
  pSign.position.set(-width / 2 + 1.2, 4.5, depth / 2 - 0.8);
  lot.add(pSign);

  // Corner Lot Floodlight Pole
  const lightPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.2, 8), poleMat);
  lightPole.position.set(width / 2 - 1.2, 3.1, -depth / 2 + 1.2);
  lot.add(lightPole);
  const floodBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.25, 0.5),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  floodBar.position.set(width / 2 - 1.2, 6.2, -depth / 2 + 1.2);
  lot.add(floodBar);

  return lot;
}

/** Build the HUGE expanded HUSS TOWN with 3 Parking Lots, Bigger Pregame Club & Ama2k Super-Club Interiors, Uptown Towers & Club Fighters */
export function createBloxTown(
  maxAnisotropy: number,
  clickableTargets: THREE.Object3D[]
): { townGroup: THREE.Group; animated: TownAnimatedRefs } {
  const townGroup = new THREE.Group();
  townGroup.name = 'HussTown';

  const daySkyTex = createDaySkyTexture(maxAnisotropy);
  const sunsetSkyTex = createSunsetSkyTexture(maxAnisotropy);
  const nightSkyTex = createTwilightSkyTexture(maxAnisotropy);

  const skyDomeMat = new THREE.MeshBasicMaterial({
    map: daySkyTex,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });

  const pregameClubCutaway = new THREE.Group();
  const ama2kClubCutaway = new THREE.Group();

  // Placeholder moon & stars refs initialized cleanly below
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  moonMesh.position.set(-34, 38, -125);
  moonMesh.visible = false;

  const starCount = 130;
  const starInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.24, 0.24, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }),
    starCount
  );
  starInst.visible = false;

  // === FLYING BLACK-AND-WHITE POLICE HELICOPTER (Matching HUSS TOWN App Icon) ===
  const heliRoot = new THREE.Group();
  heliRoot.position.set(-28, 23, -38);
  const heliBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.32,
    metalness: 0.45,
  });
  const heliWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.35,
    metalness: 0.15,
  });
  const heliGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.55,
  });

  const heliBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 4.1), heliBlackMat);
  heliRoot.add(heliBody);
  const heliWhiteStripe = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.62, 2.3), heliWhiteMat);
  heliWhiteStripe.position.set(0, -0.05, 0.15);
  heliRoot.add(heliWhiteStripe);
  const heliCockpit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.92, 1.45), heliGlassMat);
  heliCockpit.position.set(0, 0.18, 1.65);
  heliCockpit.rotation.x = 0.22;
  heliRoot.add(heliCockpit);
  const heliNose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.05), heliBlackMat);
  heliNose.position.set(0, -0.35, 2.25);
  heliRoot.add(heliNose);
  const heliTailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 4.3), heliBlackMat);
  heliTailBoom.position.set(0, 0.18, -3.9);
  heliRoot.add(heliTailBoom);
  const heliTailFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.65, 0.85), heliBlackMat);
  heliTailFin.position.set(0, 0.65, -5.85);
  heliRoot.add(heliTailFin);
  // Twin landing skids
  [-0.95, 0.95].forEach((sx) => {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 3.6), heliBlackMat);
    skid.position.set(sx, -1.28, 0.25);
    heliRoot.add(skid);
    [-0.85, 0.95].forEach((sz) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.12), heliBlackMat);
      strut.position.set(sx * 0.85, -0.96, sz);
      heliRoot.add(strut);
    });
  });
  // Police flashing red/blue belly beacons
  const redLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.32),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  redLight.position.set(-0.55, -0.82, 1.1);
  heliRoot.add(redLight);
  const blueLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  blueLight.position.set(0.55, -0.82, 1.1);
  heliRoot.add(blueLight);

  // Main spinning rotor
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 1.18, 0.1);
  const rotorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), heliBlackMat);
  rotorMast.position.y = -0.22;
  mainRotor.add(rotorMast);
  const bladeA = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.36), heliBlackMat);
  const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 8.6), heliBlackMat);
  mainRotor.add(bladeA, bladeB);
  heliRoot.add(mainRotor);

  // Tail spinning rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.28, 0.72, -5.85);
  const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.65, 0.2), heliWhiteMat);
  tailRotor.add(tBlade);
  heliRoot.add(tailRotor);
  townGroup.add(heliRoot);

  // === FLOATING 3D BLOCKY WHITE VOXEL CLOUDS (Matching HUSS TOWN App Icon) ===
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.28,
    roughness: 0.9,
    metalness: 0.0,
  });
  const clouds: Array<{ group: THREE.Group; baseX: number; speed: number }> = [];
  const cloudSpecs: Array<[number, number, number, number, number]> = [
    [-68, 34, -48, 1.35, 0.85],
    [-26, 36, -64, 1.5, 0.7],
    [18, 39, -56, 1.45, 0.92],
    [62, 33, -44, 1.25, 0.8],
    [-85, 31, -18, 1.15, 0.65],
    [-12, 33, -24, 1.1, 0.75],
    [42, 37, -22, 1.3, 0.88],
    [-54, 41, -98, 1.65, 0.62],
    [8, 43, -104, 1.75, 0.78],
    [74, 38, -94, 1.55, 0.72],
    [-34, 30, 8, 1.1, 0.82],
    [32, 32, 6, 1.2, 0.68],
    [98, 35, -62, 1.4, 0.74],
    [-102, 36, -74, 1.45, 0.84],
  ];
  cloudSpecs.forEach(([cx, cy, cz, scale, speed], idx) => {
    const cg = new THREE.Group();
    const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.8, 4.2), cloudMat);
    cg.add(mainBlock);
    const wingA = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.5, 3.2), cloudMat);
    wingA.position.set(2.9, -0.15, 1.2);
    cg.add(wingA);
    const wingB = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 3.0), cloudMat);
    wingB.position.set(-2.6, 0.1, -0.9);
    cg.add(wingB);
    if (idx % 2 === 0) {
      const topStep = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 2.6), cloudMat);
      topStep.position.set(0.4, 1.2, 0.1);
      cg.add(topStep);
    }
    cg.scale.setScalar(scale);
    cg.position.set(cx, cy, cz);
    townGroup.add(cg);
    clouds.push({ group: cg, baseX: cx, speed });
  });

  const animated: TownAnimatedRefs = {
    npcs: [],
    talkableNpcs: [],
    clubFighters: [],
    trafficCars: [],
    drivableCars: [],
    doors: [],
    spotBeams: [],
    speakerStacks: [],
    pregameWindows: [],
    danceFloorMat: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    }),
    pregameDanceFloorMat: new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      emissive: 0xf43f5e,
      emissiveIntensity: 0.35,
      roughness: 0.35,
    }),
    djAvatar: new THREE.Group(),
    fountainWater: null,
    pregameClubCutaway,
    ama2kClubCutaway,
    discoBalls: [],
    skyDomeMat,
    daySkyTex,
    sunsetSkyTex,
    nightSkyTex,
    moonMesh,
    starInst,
    clouds,
    policeHeli: {
      root: heliRoot,
      mainRotor,
      tailRotor,
      angle: 2.35,
    },
  };

  // Expanded Sky Dome (radius 250 for bigger city!)
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(250, 28, 20), skyDomeMat);
  skyDome.position.set(0, 10, -45);
  townGroup.add(skyDome);

  // Massive natural meadow grass ground extending seamlessly across 360x360
  const grassTex = createNaturalGrassTexture(maxAnisotropy, 52, 52);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.34, -48);
  ground.receiveShadow = true;
  townGroup.add(ground);

  // Rolling natural distant hills framing the bigger Huss Town skyline
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x122b22, roughness: 0.94 });
  [
    [-110, -135, 44, 15],
    [-38, -142, 52, 18],
    [40, -138, 48, 16],
    [115, -128, 44, 14],
    [-125, -45, 40, 12],
    [125, -42, 42, 13],
  ].forEach(([hx, hz, hr, hh]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 16, 10), hillMat);
    hill.scale.set(1.35, hh / hr, 0.85);
    hill.position.set(hx, -3.0, hz);
    townGroup.add(hill);
  });

  // === PROPERLY ENGINEERED ZERO-OVERLAP 4x4 MODERN CITY ROAD GRID ===
  // Every road goes cleanly AROUND city blocks — zero roads cut through any building, zero curbs cross intersections!
  const roadTexEW = createRoadTexture(maxAnisotropy);
  roadTexEW.repeat.set(14, 1);
  const roadMatEW = new THREE.MeshStandardMaterial({ map: roadTexEW, roughness: 0.82 });

  const roadTexNS = createRoadTexture(maxAnisotropy);
  roadTexNS.repeat.set(9, 1);
  const roadMatNS = new THREE.MeshStandardMaterial({ map: roadTexNS, roughness: 0.82 });

  const interTex = createIntersectionAsphaltTexture(maxAnisotropy);
  const interMat = new THREE.MeshStandardMaterial({
    map: interTex,
    roughness: 0.82,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 4 Wide 4-Lane East-West Boulevards: Coastal Blvd (+13.0), Main Blvd (-11.5), Club Pkwy (-56.0), Uptown Loop (-90.5)
  const ewRoadZs = [13.0, -11.5, -56.0, -90.5];
  ewRoadZs.forEach((rz) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(192, 9.6), roadMatEW);
    r.rotation.x = -Math.PI / 2;
    r.position.set(0, -0.3, rz);
    r.receiveShadow = true;
    townGroup.add(r);
  });

  // 4 Wide 4-Lane North-South Avenues: Outer West (-91.2), West Ave (-47.0), East Ave (+47.0), Outer East (+91.2)
  // Span cleanly from Uptown Loop (-95.3) to Coastal Blvd (+17.8) — never spilling onto beach sand or into Uptown buildings!
  const nsRoadXs = [-91.2, -47.0, 47.0, 91.2];
  nsRoadXs.forEach((rx) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(113.1, 9.6), roadMatNS);
    r.rotation.x = -Math.PI / 2;
    r.rotation.z = Math.PI / 2;
    r.position.set(rx, -0.296, -38.75);
    r.receiveShadow = true;
    townGroup.add(r);
  });

  // 16 Clean Asphalt Intersection Junction Pads where every Avenue meets every Boulevard
  nsRoadXs.forEach((ix) => {
    ewRoadZs.forEach((iz) => {
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 10.0), interMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(ix, -0.291, iz);
      pad.receiveShadow = true;
      townGroup.add(pad);
    });
  });

  // Crisp Wide Zebra Crosswalks positioned cleanly outside major intersections
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  [-40.2, 0.0, 40.2].forEach((cx) => {
    [-11.5, -56.0].forEach((cz) => {
      for (let s = -4; s <= 4; s++) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.52), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(cx, -0.284, cz + s * 1.02);
        townGroup.add(stripe);
      }
    });
  });

  // Properly Segmented Stone Sidewalks & Raised Concrete Curbs (STOP cleanly at every intersection!)
  const sidewalkTexEW = createSidewalkStoneTexture(maxAnisotropy, 16, 1);
  const sidewalkMatEW = new THREE.MeshStandardMaterial({ map: sidewalkTexEW, roughness: 0.82 });
  const sidewalkTexNS = createSidewalkStoneTexture(maxAnisotropy, 1, 14);
  const sidewalkMatNS = new THREE.MeshStandardMaterial({ map: sidewalkTexNS, roughness: 0.82 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.82 });

  // E-W block spans cleanly BETWEEN the 4 N-S avenues ([-86.2..-52.0], [-42.0..+42.0], [+52.0..+86.2])
  const ewBlockSpans: Array<[number, number]> = [
    [-69.1, 34.2],
    [0.0, 84.0],
    [69.1, 34.2],
  ];
  const ewSidewalkRows: Array<[number, number]> = [
    [18.85, -1.05],  // Coastal Blvd South sidewalk (facing beach)
    [7.15, 1.05],    // Coastal Blvd North sidewalk
    [-5.65, -1.05],  // Main Blvd South sidewalk
    [-17.35, 1.05],  // Main Blvd North sidewalk
    [-50.15, -1.05], // Club Pkwy South sidewalk
    [-61.85, 1.05],  // Club Pkwy North sidewalk
    [-84.65, -1.05], // Uptown Loop South sidewalk
    [-96.35, 1.05],  // Uptown Loop North sidewalk
  ];
  ewSidewalkRows.forEach(([sz, curbOff]) => {
    ewBlockSpans.forEach(([cx, len]) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 2.1), sidewalkMatEW);
      sw.position.set(cx, -0.285, sz);
      sw.receiveShadow = true;
      townGroup.add(sw);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.24), curbMat);
      curb.position.set(cx, -0.265, sz + curbOff);
      townGroup.add(curb);
    });
  });

  // N-S block spans cleanly BETWEEN the 4 E-W boulevards ([-84.6..-61.8], [-50.1..-17.3], [-5.6..+7.1])
  const nsBlockSpans: Array<[number, number]> = [
    [0.75, 12.8],
    [-33.75, 32.8],
    [-73.25, 22.8],
  ];
  const nsSidewalkCols: Array<[number, number]> = [
    [-85.35, -1.05],
    [-52.85, 1.05],
    [-41.15, -1.05],
    [41.15, 1.05],
    [52.85, -1.05],
    [85.35, 1.05],
  ];
  nsSidewalkCols.forEach(([sx, curbOff]) => {
    nsBlockSpans.forEach(([cz, len]) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, len), sidewalkMatNS);
      sw.position.set(sx, -0.285, cz);
      sw.receiveShadow = true;
      townGroup.add(sw);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, len), curbMat);
      curb.position.set(sx + curbOff, -0.265, cz);
      townGroup.add(curb);
    });
  });

  // Streetlamps with warm glowing halos cleanly on the wide sidewalks
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.72 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  const lampHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  [-62, -38, -18, 0, 18, 38, 62].forEach((sx) => {
    [-15.7, -50.6, -85.1].forEach((sz) => {
      const lamp = new THREE.Group();
      lamp.position.set(sx, -0.24, sz);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 8), poleMat);
      base.position.y = 0.22;
      lamp.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.6, 8), poleMat);
      pole.position.y = 2.3;
      lamp.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.25), poleMat);
      arm.position.set(0, 4.55, 0.56);
      lamp.add(arm);
      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.5), bulbMat);
      fixture.position.set(0, 4.44, 1.08);
      lamp.add(fixture);
      const halo = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.9, 12, 1, true), lampHaloMat);
      halo.position.set(0, 2.4, 1.08);
      lamp.add(halo);
      townGroup.add(lamp);
    });
  });

  const redSig = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const amberSig = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const greenSig = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  [
    [-40.6, -15.8, 0],
    [40.6, -15.8, Math.PI],
    [-40.6, -50.6, 0],
    [42.2, -52.2, Math.PI],
  ].forEach(([tx, tz, rot]) => {
    const tl = new THREE.Group();
    tl.position.set(tx, -0.24, tz);
    tl.rotation.y = rot;
    const tPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 8), poleMat);
    tPost.position.y = 2.6;
    tl.add(tPost);
    const tArm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.14), poleMat);
    tArm.position.set(-1.2, 5.05, 0);
    tl.add(tArm);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 0.35), poleMat);
    housing.position.set(-2.2, 4.65, 0);
    tl.add(housing);
    [
      [4.95, redSig],
      [4.65, amberSig],
      [4.35, greenSig],
    ].forEach(([ly, mat]) => {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat as THREE.Material);
      lens.position.set(-2.2, ly as number, 0.18);
      tl.add(lens);
    });
    townGroup.add(tl);
  });

  // === CENTRAL SWISHA GREEN PARK WITH 3D FOUNTAIN & BENCHES (x = 0, z = -31.5) ===
  const parkGroup = new THREE.Group();
  parkGroup.position.set(0, -0.32, -31.5);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.78 });

  const parkPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(6.2, 6.5, 0.14, 24),
    new THREE.MeshStandardMaterial({ map: sidewalkTexEW, roughness: 0.85 })
  );
  parkPlaza.position.y = 0.07;
  parkPlaza.receiveShadow = true;
  parkGroup.add(parkPlaza);

  const fountainRim = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.62, 18), stoneMat);
  fountainRim.position.y = 0.38;
  fountainRim.castShadow = true;
  parkGroup.add(fountainRim);

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.35,
  });
  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.12, 18), waterMat);
  waterPool.position.y = 0.64;
  parkGroup.add(waterPool);

  const fountainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 1.85, 12), stoneMat);
  fountainStem.position.y = 1.25;
  parkGroup.add(fountainStem);
  const fountainTopBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.45, 0.36, 14), stoneMat);
  fountainTopBowl.position.y = 2.05;
  parkGroup.add(fountainTopBowl);
  const waterSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 1.35, 10), waterMat);
  waterSpout.position.y = 1.55;
  animated.fountainWater = waterSpout;
  parkGroup.add(waterSpout);

  const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.82 });
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ang) => {
    const bench = new THREE.Group();
    bench.position.set(Math.sin(ang) * 4.5, 0.14, Math.cos(ang) * 4.5);
    bench.rotation.y = ang + Math.PI;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.58), woodBenchMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    bench.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.48, 0.08), woodBenchMat);
    back.position.set(0, 0.78, -0.24);
    back.rotation.x = -0.15;
    bench.add(back);
    [-0.75, 0.75].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.46), poleMat);
      leg.position.set(lx, 0.24, 0);
      bench.add(leg);
    });
    parkGroup.add(bench);
  });

  for (let i = 0; i < 8; i++) {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 0.08, 10), stoneMat);
    step.position.set(i % 2 === 0 ? -0.35 : 0.35, 0.04, 6.8 + i * 1.35);
    parkGroup.add(step);
  }
  townGroup.add(parkGroup);

  // === 1. COLOSSAL ENCLOSED PREGAME NIGHTCLUB (world x: -40..-14, z: -48..-22, 26m x 26m club!) ===
  const pregameArea = new THREE.Group();
  pregameArea.position.set(-27.0, -0.32, -35.0);

  // Front Red-Carpet Entrance Patio with Gold Velvet Rope Stanchions (world z: -22..-15)
  const pgPatio = new THREE.Mesh(
    new THREE.BoxGeometry(26, 0.12, 7.2),
    new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.78 })
  );
  pgPatio.position.set(0, 0.06, 16.4);
  pgPatio.receiveShadow = true;
  pregameArea.add(pgPatio);

  const pgCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.14, 7.0),
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.85 })
  );
  pgCarpet.position.set(0, 0.07, 16.3);
  pregameArea.add(pgCarpet);

  const goldStanchionMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.9 });
  const velvetRopeMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.75 });
  [-2.5, 2.5].forEach((sx) => {
    [13.8, 16.4, 19.0].forEach((sz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.05, 8), goldStanchionMat);
      post.position.set(sx, 0.62, sz);
      pregameArea.add(post);
    });
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.2, 8), velvetRopeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.set(sx, 0.92, 16.4);
    pregameArea.add(rope);
  });

  // Interior Dark Club Floor (26x26)
  const pgClubFloor = new THREE.Mesh(
    new THREE.BoxGeometry(26.2, 0.14, 26.2),
    new THREE.MeshStandardMaterial({ color: 0x131122, roughness: 0.52, metalness: 0.22 })
  );
  pgClubFloor.position.set(0, 0.08, 0);
  pgClubFloor.receiveShadow = true;
  pregameArea.add(pgClubFloor);

  // Larger Illuminated Pulsing Club Dance Floor + Glowing Outer Rim inside Pregame Club
  const pgDanceTex = createStudTexture('#1e1b4b', '#312e81', 'rgba(0,0,0,0.35)', maxAnisotropy, 9, 8);
  animated.pregameDanceFloorMat.map = pgDanceTex;
  const pgDanceFloor = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.16, 12.6), animated.pregameDanceFloorMat);
  pgDanceFloor.position.set(-0.6, 0.1, 1.2);
  pgDanceFloor.receiveShadow = true;
  pregameArea.add(pgDanceFloor);

  // Overhead Glowing Neon Halo Truss around Disco Ball
  const pgHalo = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.12, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
  );
  pgHalo.rotation.x = Math.PI / 2;
  pgHalo.position.set(-0.6, 6.85, 1.2);
  pregameArea.add(pgHalo);

  // Interior Elevated Pregame DJ Booth + Turntables + Glowing Equalizer LED Wall
  const pgDjStage = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 1.15, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 })
  );
  pgDjStage.position.set(0, 0.58, -9.8);
  pregameArea.add(pgDjStage);

  const pgDjDesk = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.2, 1.25),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.65 })
  );
  pgDjDesk.position.set(0, 1.72, -8.5);
  pregameArea.add(pgDjDesk);
  const pgDjNeon = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.18, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
  );
  pgDjNeon.position.set(0, 2.25, -7.85);
  pregameArea.add(pgDjNeon);

  // Dual Turntable Platters on DJ Desk
  [-1.1, 1.1].forEach((tx) => {
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 14), goldStanchionMat);
    deck.position.set(tx, 2.36, -8.5);
    pregameArea.add(deck);
  });

  // Glowing Equalizer Bar Wall behind Pregame DJ
  const eqColorsPg = [0xf43f5e, 0xa855f7, 0x38bdf8, 0xf59e0b];
  for (let i = -4; i <= 4; i++) {
    const eqH = 1.4 + ((Math.abs(i) * 3 + 2) % 4) * 0.72;
    const eqBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, eqH, 0.16),
      new THREE.MeshBasicMaterial({ color: eqColorsPg[Math.abs(i) % eqColorsPg.length] })
    );
    eqBar.position.set(i * 0.96, 1.6 + eqH / 2, -12.45);
    pregameArea.add(eqBar);
  }

  // Inside Pregame Club Dual Speaker Stacks
  [-7.2, 7.2].forEach((sx) => {
    const pSpeaker = new THREE.Group();
    pSpeaker.position.set(sx, 0.14, -9.6);
    const pCab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.0, 1.6), poleMat);
    pCab.position.y = 2.0;
    pSpeaker.add(pCab);
    [1.1, 2.8].forEach((cy) => {
      const pCone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.64, 0.64, 0.16, 14),
        new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 })
      );
      pCone.rotation.x = Math.PI / 2;
      pCone.position.set(0, cy, 0.82);
      pSpeaker.add(pCone);
    });
    animated.speakerStacks.push(pSpeaker);
    pregameArea.add(pSpeaker);
  });

  // Inside Pregame Neon Club Bar (east interior wall) + 5 Chrome Barstools
  const pregameBar = createDrinkBarBooth('PREGAME BAR', '30 COINS · HEALS HP [E]', '#f43f5e', 0xef4444, maxAnisotropy);
  pregameBar.position.set(10.5, 0.12, 1.2);
  pregameBar.rotation.y = -Math.PI / 2;
  pregameArea.add(pregameBar);

  for (let s = -2; s <= 2; s++) {
    const stoolPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.85, 8), goldStanchionMat);
    stoolPole.position.set(8.6, 0.52, 1.2 + s * 1.15);
    pregameArea.add(stoolPole);
    const stoolSeat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
    );
    stoolSeat.position.set(8.6, 0.98, 1.2 + s * 1.15);
    pregameArea.add(stoolSeat);
  }

  // NEW DETAIL: 3D Pool / Billiards Table + 2 Glowing Arcade Cabinets in North-East Lounge!
  const poolTable = new THREE.Group();
  poolTable.position.set(9.4, 0.14, -5.8);
  const ptBase = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.72, 4.1), new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.5 }));
  ptBase.position.y = 0.52;
  poolTable.add(ptBase);
  const ptFelt = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 3.75), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 }));
  ptFelt.position.y = 0.92;
  poolTable.add(ptFelt);
  [
    [0, 0.5, 0xfef08a],
    [-0.2, 0.2, 0xef4444],
    [0.2, 0.2, 0x3b82f6],
    [0, -0.4, 0xf8fafc],
  ].forEach(([bx, bz, col]) => {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.18 }));
    ball.position.set(bx, 1.02, bz);
    poolTable.add(ball);
  });
  pregameArea.add(poolTable);

  // 2 Retro Arcade Cabinets along South-East wall
  [
    [11.4, 7.6, 0x38bdf8],
    [11.4, 9.6, 0xa855f7],
  ].forEach(([ax, az, glowCol]) => {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 1.25), poleMat);
    cab.position.set(ax, 1.24, az);
    pregameArea.add(cab);
    const scr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.92), new THREE.MeshBasicMaterial({ color: glowCol }));
    scr.position.set(ax - 0.56, 1.56, az);
    pregameArea.add(scr);
  });

  // 4 Velvet VIP Booths + Tables + Glowing Bottle Ice Buckets along West Interior Wall
  const velvetRedMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.75 });
  [-7.5, -2.5, 2.5, 7.5].forEach((bz) => {
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 3.8), velvetRedMat);
    sofa.position.set(-11.2, 0.62, bz);
    pregameArea.add(sofa);
    const tbl = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.68, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 })
    );
    tbl.position.set(-9.1, 0.44, bz);
    pregameArea.add(tbl);
    const tblGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.08, 2.24),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    tblGlow.position.set(-9.1, 0.8, bz);
    pregameArea.add(tblGlow);
    // Silver Champagne Ice Bucket on each VIP table
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.34, 10), goldStanchionMat);
    bucket.position.set(-9.1, 1.0, bz);
    pregameArea.add(bucket);
  });

  // Spinning Disco Ball hanging inside Pregame Club
  const pgDisco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.1, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xf43f5e, emissiveIntensity: 0.55, roughness: 0.1, metalness: 0.95 })
  );
  pgDisco.position.set(-0.6, 6.85, 1.2);
  animated.discoBalls.push(pgDisco);
  pregameArea.add(pgDisco);

  // Pregame Club Walls (26m x 26m, 8.2m tall; Front Wall + Roof in pregameClubCutaway!)
  const brickTex = createStudTexture('#22293e', '#313c59', 'rgba(0,0,0,0.28)', maxAnisotropy, 8, 5);
  const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.78 });

  const pgBack = new THREE.Mesh(new THREE.BoxGeometry(26.6, 8.2, 0.45), brickMat);
  pgBack.position.set(0, 4.1, -13.0);
  pregameArea.add(pgBack);

  const pgLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.2, 26.4), brickMat);
  pgLeft.position.set(-13.1, 4.1, 0);
  pregameArea.add(pgLeft);

  const pgRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.2, 26.4), brickMat);
  pgRight.position.set(13.1, 4.1, 0);
  pregameArea.add(pgRight);

  // Neon interior wall strips
  const pgWallStrip = new THREE.Mesh(
    new THREE.BoxGeometry(24.5, 0.2, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
  );
  pgWallStrip.position.set(0, 6.4, -12.7);
  pregameArea.add(pgWallStrip);

  // Cutaway South Front Wall + Roof (hides automatically when player walks inside Pregame Club!)
  const pgFrontL = new THREE.Mesh(new THREE.BoxGeometry(11.3, 8.2, 0.45), brickMat);
  pgFrontL.position.set(-7.55, 4.1, 13.0);
  pregameClubCutaway.add(pgFrontL);
  const pgFrontR = new THREE.Mesh(new THREE.BoxGeometry(11.3, 8.2, 0.45), brickMat);
  pgFrontR.position.set(7.55, 4.1, 13.0);
  pregameClubCutaway.add(pgFrontR);
  const pgFrontHdr = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.4, 0.45), brickMat);
  pgFrontHdr.position.set(0, 6.0, 13.0);
  pregameClubCutaway.add(pgFrontHdr);

  const pgRoof = new THREE.Mesh(
    new THREE.BoxGeometry(27.2, 0.48, 27.0),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.75 })
  );
  pgRoof.position.set(0, 8.35, 0);
  pregameClubCutaway.add(pgRoof);

  // Pulsing Club Windows on Front Facade
  const winColors = [0xf43f5e, 0x38bdf8, 0xf59e0b, 0xa855f7];
  [
    [-8.6, 5.2],
    [-4.6, 5.2],
    [4.6, 5.2],
    [8.6, 5.2],
    [-7.8, 2.2],
    [7.8, 2.2],
  ].forEach(([wx, wy], idx) => {
    const wMat = new THREE.MeshStandardMaterial({
      color: winColors[idx % winColors.length],
      emissive: winColors[idx % winColors.length],
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    animated.pregameWindows.push(wMat);
    const wMesh = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.65, 0.16), wMat);
    wMesh.position.set(wx, wy, 13.24);
    pregameClubCutaway.add(wMesh);
  });

  // Glowing PREGAME CLUB Rooftop Sign
  const pregameSignTex = createMarqueeTexture('PREGAME CLUB', 'PASS: 40 COINS · POOL · BAR · BRAWLS', '#1e1b4b', '#f43f5e', maxAnisotropy);
  const pregameSign = new THREE.Mesh(
    new THREE.BoxGeometry(13.6, 2.4, 0.28),
    new THREE.MeshStandardMaterial({
      map: pregameSignTex,
      emissiveMap: pregameSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.0,
    })
  );
  pregameSign.position.set(0, 9.8, 13.0);
  pregameClubCutaway.add(pregameSign);
  pregameArea.add(pregameClubCutaway);

  // Wide Hinged Pregame Club Entrance Door (world coords x: -27.0, z: -22.0)
  const { container: pgDoorMesh, doorRig: pgDoor } = createHingedDoor(
    'pregame_house',
    'Pregame Club Door',
    -27.0,
    -0.2,
    -22.0,
    3.5,
    3.6,
    0xe11d48,
    'south_wall',
    clickableTargets
  );
  animated.doors.push(pgDoor);
  townGroup.add(pgDoorMesh);
  townGroup.add(pregameArea);

  // === 2. COLOSSAL AMA2K SUPER-CLUB & NIGHTCLUB ARENA (world x: 13..41, z: -51..-22, 28m x 29m!) ===
  const festGroup = new THREE.Group();
  festGroup.position.set(27.0, -0.32, -36.5);

  const trussMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.78 });

  // Outdoor Festival Entry Archway facing Main Boulevard (world z ~ -16.5)
  [-7.0, 7.0].forEach((ax) => {
    const aPost = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), trussMat);
    aPost.position.set(ax, 3.1, 20.0);
    festGroup.add(aPost);
  });
  const archSignTex = createMarqueeTexture('AMA2K CLUB', 'VIP PASS: 120 COINS · LIVE YANOS', '#090d16', '#f59e0b', maxAnisotropy);
  const archBanner = new THREE.Mesh(
    new THREE.BoxGeometry(14.6, 2.2, 0.34),
    new THREE.MeshStandardMaterial({
      map: archSignTex,
      emissiveMap: archSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.05,
    })
  );
  archBanner.position.set(0, 6.0, 20.0);
  festGroup.add(archBanner);

  // Courtyard Paving + Red Carpet between Archway & Club Doors
  const festCourtyard = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.12, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x1a2030, roughness: 0.76 })
  );
  festCourtyard.position.set(0, 0.06, 17.5);
  festCourtyard.receiveShadow = true;
  festGroup.add(festCourtyard);

  const amaCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.14, 6.0),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.82 })
  );
  amaCarpet.position.set(0, 0.07, 17.5);
  festGroup.add(amaCarpet);

  // Super-Club Interior Floor (28m x 29m)
  const clubMainFloor = new THREE.Mesh(
    new THREE.BoxGeometry(28.4, 0.14, 29.4),
    new THREE.MeshStandardMaterial({ color: 0x0f1320, roughness: 0.46, metalness: 0.25 })
  );
  clubMainFloor.position.set(0, 0.08, 0);
  clubMainFloor.receiveShadow = true;
  festGroup.add(clubMainFloor);

  // Colossal Illuminated Club LED Dance Arena inside Ama2k Super-Club!
  const danceTex = createStudTexture('#1e293b', '#334155', 'rgba(0,0,0,0.35)', maxAnisotropy, 11, 9);
  animated.danceFloorMat.map = danceTex;
  const danceFloor = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.16, 14.5), animated.danceFloorMat);
  danceFloor.position.set(-0.4, 0.1, 2.4);
  danceFloor.receiveShadow = true;
  festGroup.add(danceFloor);

  // Central VIP Illuminated Stage Catwalk Runway jutting out from the Main Stage!
  const catwalk = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.78, 5.4),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.5 })
  );
  catwalk.position.set(0, 0.42, -3.5);
  festGroup.add(catwalk);
  [-1.62, 1.62].forEach((cx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 5.4), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    strip.position.set(cx, 0.82, -3.5);
    festGroup.add(strip);
  });

  // Elevated Mega Concert Stage inside the North End of Ama2k Club
  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(21.6, 1.6, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.48, metalness: 0.38 })
  );
  stageDeck.position.set(0, 0.8, -9.8);
  stageDeck.receiveShadow = true;
  festGroup.add(stageDeck);

  // Glowing LED Stage Edge Strips + Dual CO2 Cryo-Jet Cannons
  const stageEdgeLed = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.16, 0.14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  stageEdgeLed.position.set(0, 1.56, -5.96);
  festGroup.add(stageEdgeLed);

  [-4.4, 4.4].forEach((cx) => {
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.8, 10), trussMat);
    cannon.position.set(cx, 1.98, -6.4);
    cannon.rotation.x = 0.22;
    festGroup.add(cannon);
  });

  // Interior Stage Truss & Mega Banner
  [-9.6, 9.6].forEach((tx) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.2, 0.7), trussMat);
    pillar.position.set(tx, 4.6, -6.2);
    festGroup.add(pillar);
  });
  const topTruss = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.7, 0.7), trussMat);
  topTruss.position.set(0, 9.2, -6.2);
  festGroup.add(topTruss);

  const stageSignTex = createMarqueeTexture('AMA2K SUPER-CLUB', 'HUSS TOWN MAIN STAGE', '#090d16', '#38bdf8', maxAnisotropy);
  const stageBanner = new THREE.Mesh(
    new THREE.BoxGeometry(16.2, 2.4, 0.3),
    new THREE.MeshStandardMaterial({
      map: stageSignTex,
      emissiveMap: stageSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.1,
    })
  );
  stageBanner.position.set(0, 8.0, -5.9);
  festGroup.add(stageBanner);

  const stageBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(18.0, 6.0, 0.3),
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x2563eb,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    })
  );
  stageBackdrop.position.set(0, 4.6, -13.7);
  festGroup.add(stageBackdrop);

  // Giant Stage LED Equalizer Columns framing Video Wall
  for (let i = -5; i <= 5; i++) {
    const barH = 1.8 + ((Math.abs(i) * 5 + 1) % 4) * 0.95;
    const eqCol = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, barH, 0.16),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf59e0b : 0x38bdf8 })
    );
    eqCol.position.set(i * 1.48, 1.8 + barH / 2, -13.45);
    festGroup.add(eqCol);
  }

  // DJ Booth & Animated DJ Avatar inside Ama2k Club
  const djTable = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 1.3, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.65 })
  );
  djTable.position.set(0, 2.2, -8.2);
  festGroup.add(djTable);
  const djDeckGlow = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.18, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  djDeckGlow.position.set(0, 2.8, -7.42);
  festGroup.add(djDeckGlow);

  const djBuilt = createTownNpc(0xf59e0b, 0x0f172a, 0xc68e62, 0x38bdf8, 'TURN IT UP!!', maxAnisotropy);
  djBuilt.root.position.set(0, 1.6, -9.6);
  animated.djAvatar = djBuilt.root;
  festGroup.add(djBuilt.root);

  // Massive 3-Tier Concert Speaker Towers
  const speakerConeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.5 });
  [-8.0, 8.0].forEach((sx) => {
    const stack = new THREE.Group();
    stack.position.set(sx, 1.6, -7.4);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.8, 1.8), poleMat);
    cab.position.y = 2.4;
    stack.add(cab);
    [1.0, 2.4, 3.8].forEach((cy) => {
      const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 16), speakerConeMat);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(0, cy, 0.92);
      stack.add(woofer);
    });
    animated.speakerStacks.push(stack);
    festGroup.add(stack);
  });

  // Sweeping Club Laser Spotlights
  const beamColors = [0xf59e0b, 0x38bdf8, 0xf43f5e];
  [-7.2, 0, 7.2].forEach((bx, idx) => {
    const coneGeo = new THREE.ConeGeometry(3.2, 26, 16, 1, true);
    coneGeo.translate(0, 13, 0);
    const beam = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({
        color: beamColors[idx % beamColors.length],
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.set(bx, 1.7, -7.0);
    animated.spotBeams.push(beam);
    festGroup.add(beam);
  });

  // Giant Spinning Disco Ball + Overhead Neon Truss Ring in Center of Ama2k Club
  const amaDisco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, 1),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.58, roughness: 0.1, metalness: 0.95 })
  );
  amaDisco.position.set(0, 8.6, 2.2);
  animated.discoBalls.push(amaDisco);
  festGroup.add(amaDisco);

  const amaHalo = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.14, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  amaHalo.rotation.x = Math.PI / 2;
  amaHalo.position.set(0, 8.6, 2.2);
  festGroup.add(amaHalo);

  // Interactive HUSS VIP CLUB DRINK BAR (world x ~ 38.4, z ~ -34.5) + 6 Chrome Barstools + Cocktail High-Tops
  const festBar = createDrinkBarBooth('HUSS VIP BAR', '50c PUNCH · HEALS HP [E]', '#f59e0b', 0xf59e0b, maxAnisotropy);
  festBar.position.set(11.4, 0.12, 2.0);
  festBar.rotation.y = -Math.PI / 2;
  festGroup.add(festBar);

  for (let s = -2; s <= 3; s++) {
    const bPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.88, 8), goldStanchionMat);
    bPole.position.set(9.4, 0.52, 1.4 + s * 1.15);
    festGroup.add(bPole);
    const bTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    bTop.position.set(9.4, 1.0, 1.4 + s * 1.15);
    festGroup.add(bTop);
  }

  // Cocktail High-Top Tables in South-East Lounge
  [
    [10.2, 9.6],
    [7.2, 10.6],
  ].forEach(([tx, tz]) => {
    const htPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 1.15, 10), poleMat);
    htPole.position.set(tx, 0.68, tz);
    festGroup.add(htPole);
    const htTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.1, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.35 })
    );
    htTop.position.set(tx, 1.28, tz);
    festGroup.add(htTop);
  });

  // VIP Photo-Op Backdrop near South-West Entry Foyer
  const photoTex = createMarqueeTexture('AMA2K HUSS', 'VIP PHOTO WALL', '#1e1b4b', '#fbbf24', maxAnisotropy);
  const photoWall = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 3.4, 0.24),
    new THREE.MeshStandardMaterial({
      map: photoTex,
      emissiveMap: photoTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
    })
  );
  photoWall.position.set(-7.6, 1.85, 12.6);
  festGroup.add(photoWall);

  // 4 Gold/Navy VIP Lounge Booths + Champagne Buckets + Glowing Neon Pillars along West Wall
  const vipLeatherMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.58 });
  [-4.6, 0.4, 5.4, 10.0].forEach((bz) => {
    const booth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.08, 4.0), vipLeatherMat);
    booth.position.set(-12.2, 0.64, bz);
    festGroup.add(booth);
    const bTbl = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.68, 2.3),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.6 })
    );
    bTbl.position.set(-10.0, 0.44, bz);
    festGroup.add(bTbl);
    const bGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.44, 0.08, 2.34),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    bGlow.position.set(-10.0, 0.8, bz);
    festGroup.add(bGlow);
    const champ = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 10), goldStanchionMat);
    champ.position.set(-10.0, 1.02, bz);
    festGroup.add(champ);
  });

  // Super-Club Walls (28m x 29m, 10.4m tall; South Front Wall + Roof in ama2kClubCutaway!)
  const clubWallMat = new THREE.MeshStandardMaterial({ color: 0x161d2e, roughness: 0.68, metalness: 0.18 });
  const aBack = new THREE.Mesh(new THREE.BoxGeometry(28.8, 10.4, 0.45), clubWallMat);
  aBack.position.set(0, 5.2, -14.5);
  festGroup.add(aBack);
  const aLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 10.4, 29.4), clubWallMat);
  aLeft.position.set(-14.2, 5.2, 0);
  festGroup.add(aLeft);
  const aRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 10.4, 29.4), clubWallMat);
  aRight.position.set(14.2, 5.2, 0);
  festGroup.add(aRight);

  // Cutaway South Front Wall + Roof (hides automatically when player walks inside Ama2k Club!)
  const aFrontL = new THREE.Mesh(new THREE.BoxGeometry(12.2, 10.4, 0.45), clubWallMat);
  aFrontL.position.set(-8.1, 5.2, 14.5);
  ama2kClubCutaway.add(aFrontL);
  const aFrontR = new THREE.Mesh(new THREE.BoxGeometry(12.2, 10.4, 0.45), clubWallMat);
  aFrontR.position.set(8.1, 5.2, 14.5);
  ama2kClubCutaway.add(aFrontR);
  const aFrontHdr = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.4, 0.45), clubWallMat);
  aFrontHdr.position.set(0, 7.2, 14.5);
  ama2kClubCutaway.add(aFrontHdr);

  const aRoof = new THREE.Mesh(
    new THREE.BoxGeometry(29.4, 0.48, 30.0),
    new THREE.MeshStandardMaterial({ color: 0x0b101c, roughness: 0.7 })
  );
  aRoof.position.set(0, 10.55, 0);
  ama2kClubCutaway.add(aRoof);

  const clubRoofSignTex = createMarqueeTexture('AMA2K SUPER-CLUB', 'OPEN DOOR [O] · CATWALK · BRAWL · VIP BAR', '#090d16', '#f59e0b', maxAnisotropy);
  const clubRoofSign = new THREE.Mesh(
    new THREE.BoxGeometry(16.0, 2.6, 0.32),
    new THREE.MeshStandardMaterial({
      map: clubRoofSignTex,
      emissiveMap: clubRoofSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 1.05,
    })
  );
  clubRoofSign.position.set(0, 12.1, 14.5);
  ama2kClubCutaway.add(clubRoofSign);
  festGroup.add(ama2kClubCutaway);

  // Wide Hinged Ama2k Club Entrance Door (world coords x: 27.0, z: -22.0)
  const { container: vipDoorMesh, doorRig: vipDoor } = createHingedDoor(
    'vip_lounge',
    'Ama2k Club Door',
    27.0,
    -0.2,
    -22.0,
    3.6,
    3.8,
    0xf59e0b,
    'south_wall',
    clickableTargets
  );
  animated.doors.push(vipDoor);
  townGroup.add(vipDoorMesh);
  townGroup.add(festGroup);

  // === 3. THREE PAVED PARKING LOTS ACROSS HUSS TOWN (CLEAN INSIDE BLOCKS) ===
  // 1) Pregame West Parking Lot (clean inside West block x: -86..-52, z: -51..-17)
  townGroup.add(createParkingLot(-69, -33.5, 24, 26, 'PREGAME CLUB LOT', maxAnisotropy));
  // 2) Ama2k East Parking Lot (clean inside East block x: +52..+86, z: -51..-17)
  townGroup.add(createParkingLot(69, -33.5, 24, 26, 'AMA2K CLUB LOT', maxAnisotropy));
  // 3) Downtown Plaza Parking Lot (fits cleanly between Huss Motors & Huss Bank!)
  townGroup.add(createParkingLot(0, -73.5, 20, 18, 'DOWNTOWN PLAZA LOT', maxAnisotropy));

  // === 4. GOLDEN BEACH STREETBALL BASKETBALL COURT (x = 0, z = 26, south of Coastal Blvd) ===
  const courtGroup = new THREE.Group();
  courtGroup.position.set(0, -0.32, 26);
  const courtPad = new THREE.Mesh(
    new THREE.BoxGeometry(20, 0.1, 14),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.8 })
  );
  courtPad.position.y = 0.05;
  courtGroup.add(courtPad);
  const keyPaint = new THREE.Mesh(
    new THREE.BoxGeometry(16.5, 0.11, 10.5),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 })
  );
  keyPaint.position.y = 0.055;
  courtGroup.add(keyPaint);
  [-8.6, 8.6].forEach((hx) => {
    const hPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.8, 8), poleMat);
    hPole.position.set(hx, 1.9, 0);
    courtGroup.add(hPole);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.25, 1.9),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
    );
    board.position.set(hx + (hx > 0 ? -0.4 : 0.4), 3.4, 0);
    courtGroup.add(board);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(hx + (hx > 0 ? -0.78 : 0.78), 3.05, 0);
    courtGroup.add(rim);
  });
  townGroup.add(courtGroup);

  // === 5. SOUTH COMMERCIAL BLOCKS (CLEANLY FLANKING HOME STUDIO LOFT) ===
  const plazaBuildings = [
    { x: -25, z: 1.2, w: 11, h: 8, d: 9, color: 0x1e293b, sign: 'SOUTH CAFE', sub: 'ESPRESSO BAR', accent: '#10b981' },
    { x: 25, z: 1.2, w: 11, h: 9, d: 9, color: 0x272038, sign: 'ARCADE 2K', sub: 'HUSS TOWN LOUNGE', accent: '#ec4899' },
  ];

  plazaBuildings.forEach((b) => {
    const bg = new THREE.Group();
    bg.position.set(b.x, -0.34, b.z);
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(b.w, b.h, b.d),
      new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.72, metalness: 0.15 })
    );
    body.position.y = b.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    bg.add(body);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.35, 0.42, b.d + 0.35), poleMat);
    parapet.position.y = b.h + 0.15;
    bg.add(parapet);
    const acBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 1.8), stoneMat);
    acBox.position.set(-b.w * 0.24, b.h + 0.7, -1.2);
    bg.add(acBox);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(b.w * 0.72, 0.22, 1.65),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(b.accent), roughness: 0.55 })
    );
    awning.position.set(0, 3.05, b.d / 2 + 0.75);
    awning.rotation.x = 0.18;
    bg.add(awning);

    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 2.5, 0.16),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    doorGlass.position.set(0, 1.35, b.d / 2 + 0.05);
    bg.add(doorGlass);

    const sTex = createMarqueeTexture(b.sign, b.sub, '#090d16', b.accent, maxAnisotropy);
    const sMesh = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(b.w - 1, 10.5), 2.3, 0.3),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissiveMap: sTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.95,
      })
    );
    sMesh.position.set(0, b.h + 1.45, b.d / 2 - 0.2);
    bg.add(sMesh);

    const warmWinMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const accentWinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(b.accent) });
    for (let row = 1; row < Math.floor(b.h / 2.9); row++) {
      for (let col = -1; col <= 1; col++) {
        const w = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 1.15, 0.14),
          (row + col) % 2 === 0 ? warmWinMat : accentWinMat
        );
        w.position.set(col * 3.0, 1.4 + row * 2.85, b.d / 2 + 0.05);
        bg.add(w);
      }
    }
    townGroup.add(bg);
  });

  // === 5B. SIGNATURE BLUE-GLASS "HUSS TOWN" SKYSCRAPERS WITH WARM GOLDEN LED FLOOR STRIPS (Icon Match) ===
  const blueGlassTex = createHussTowerGlassTexture(maxAnisotropy);
  const blueGlassMat = new THREE.MeshStandardMaterial({
    map: blueGlassTex,
    roughness: 0.16,
    metalness: 0.58,
  });
  const towerFrameMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.45,
  });
  const goldLedStripMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const hussSignTex = createMarqueeTexture('HUSS TOWN', 'CENTRAL TOWER', '#0b1120', '#facc15', maxAnisotropy);
  const hussSignMat = new THREE.MeshStandardMaterial({
    map: hussSignTex,
    emissiveMap: hussSignTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.9,
  });

  const buildIconSkyscraper = (tx: number, tz: number, tw: number, th: number, td: number) => {
    const tower = new THREE.Group();
    tower.position.set(tx, -0.34, tz);

    const glassCore = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), blueGlassMat);
    glassCore.position.y = th / 2;
    glassCore.castShadow = true;
    glassCore.receiveShadow = true;
    tower.add(glassCore);

    // Charcoal vertical corner pillars
    const pillarOffsets: Array<[number, number]> = [
      [-tw / 2, -td / 2],
      [tw / 2, -td / 2],
      [-tw / 2, td / 2],
      [tw / 2, td / 2],
    ];
    pillarOffsets.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, th + 0.6, 0.95), towerFrameMat);
      pillar.position.set(px, th / 2 + 0.2, pz);
      tower.add(pillar);
    });

    // Warm golden glowing horizontal LED floor strips + charcoal ledges
    const bandFloors = [0.28, 0.54, 0.78, 0.98];
    bandFloors.forEach((frac) => {
      const y = th * frac;
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.65, 0.55, td + 0.65), towerFrameMat);
      ledge.position.y = y;
      tower.add(ledge);
      const led = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.74, 0.22, td + 0.74), goldLedStripMat);
      led.position.y = y + 0.14;
      tower.add(led);
    });

    // Stepped modern crown with warm golden crown glow
    const crown = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.72, 2.6, td * 0.72), towerFrameMat);
    crown.position.y = th + 1.3;
    tower.add(crown);
    const crownLed = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.75, 0.26, td * 0.75), goldLedStripMat);
    crownLed.position.y = th + 2.2;
    tower.add(crownLed);

    // Crisp dark "HUSS TOWN" billboard mounted on the upper front facade
    const signBox = new THREE.Mesh(new THREE.BoxGeometry(Math.min(tw * 0.8, 8.6), 3.0, 0.42), hussSignMat);
    signBox.position.set(0, th * 0.84, td / 2 + 0.28);
    tower.add(signBox);

    townGroup.add(tower);
  };

  // Hero Iconic Blue-Glass Skyscrapers cleanly flanking Huss Mall & Bistro with zero overlap!
  buildIconSkyscraper(30.0, -105.0, 13.0, 34.0, 11.0);
  buildIconSkyscraper(-30.0, -105.0, 12.5, 28.0, 10.5);
  buildIconSkyscraper(0.0, -120.0, 16.0, 42.0, 12.0);

  // === 5C. GREEN "WELCOME TO HUSS TOWN" STREET SIGN (Icon Match) ===
  const welcomeSignGroup = new THREE.Group();
  welcomeSignGroup.position.set(-8.8, -0.34, -16.1);
  welcomeSignGroup.rotation.y = 0.26;
  const signPoleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.6 });
  [-1.15, 1.15].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 3.8, 8), signPoleMat);
    post.position.set(px, 1.9, 0);
    post.castShadow = true;
    welcomeSignGroup.add(post);
  });
  const welcomeTex = createWelcomeSignTexture(maxAnisotropy);
  const welcomeBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 1.58, 0.16),
    [
      signPoleMat,
      signPoleMat,
      signPoleMat,
      signPoleMat,
      new THREE.MeshStandardMaterial({ map: welcomeTex, roughness: 0.35 }),
      new THREE.MeshStandardMaterial({ map: welcomeTex, roughness: 0.35 }),
    ]
  );
  welcomeBoard.position.set(0, 3.15, 0);
  welcomeBoard.castShadow = true;
  welcomeSignGroup.add(welcomeBoard);
  townGroup.add(welcomeSignGroup);

  // === 5D. VIBRANT BLOCKY VOXEL PALM TREES & WOODEN PARK BENCHES ALONG MAIN BOULEVARD (Icon Match) ===
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x9a5b32, roughness: 0.88 });
  const palmTrunkDarkMat = new THREE.MeshStandardMaterial({ color: 0x7c4320, roughness: 0.9 });
  const palmLeafDarkMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
  const palmLeafBrightMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.68 });
  const voxelPalmCoords: Array<[number, number]> = [
    [-14.5, -17.8],
    [-4.5, -17.8],
    [6.5, -17.8],
    [16.5, -17.8],
    [-26.0, -3.5],
    [22.0, -3.5],
    [-36.0, -17.8],
    [36.0, -17.8],
    [-16.0, -49.2],
    [16.0, -49.2],
    [-12.0, -63.0],
    [12.0, -63.0],
    [-6.0, -25.0],
    [6.0, -25.0],
    [-6.0, -37.5],
    [6.0, -37.5],
  ];
  voxelPalmCoords.forEach(([px, pz], idx) => {
    const palm = new THREE.Group();
    palm.position.set(px, -0.34, pz);
    const segments = 5 + (idx % 2);
    for (let s = 0; s < segments; s++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(0.58 - s * 0.03, 0.88, 0.58 - s * 0.03),
        s % 2 === 0 ? palmTrunkMat : palmTrunkDarkMat
      );
      seg.position.y = 0.44 + s * 0.86;
      seg.castShadow = true;
      palm.add(seg);
    }
    const topY = segments * 0.86;
    const crownCore = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.5), palmLeafDarkMat);
    crownCore.position.y = topY + 0.35;
    palm.add(crownCore);
    const crownCap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.6, 1.1), palmLeafBrightMat);
    crownCap.position.y = topY + 0.95;
    palm.add(crownCap);
    // 4 stepped blocky voxel fronds
    [
      [1.35, 0],
      [-1.35, 0],
      [0, 1.35],
      [0, -1.35],
    ].forEach(([fx, fz]) => {
      const frondA = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.25), palmLeafBrightMat);
      frondA.position.set(fx, topY + 0.25, fz);
      palm.add(frondA);
      const frondTip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), palmLeafDarkMat);
      frondTip.position.set(fx * 1.55, topY - 0.15, fz * 1.55);
      palm.add(frondTip);
    });
    townGroup.add(palm);
  });

  // Warm Wooden Sidewalk Park Benches matching the app icon
  const benchWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.78 });
  const benchLegMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.55 });
  const benchCoords: Array<[number, number, number]> = [
    [-1.2, -17.0, 0],
    [11.5, -17.0, 0],
    [-19.5, -17.0, 0],
    [28.5, -17.0, 0],
    [-8.5, -3.7, Math.PI],
    [16.5, -3.7, Math.PI],
    [-7.0, -31.5, Math.PI / 2],
    [7.0, -31.5, -Math.PI / 2],
  ];
  benchCoords.forEach(([bx, bz, rotY]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, -0.22, bz);
    bench.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.64), benchWoodMat);
    seat.position.y = 0.5;
    seat.castShadow = true;
    bench.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.12), benchWoodMat);
    back.position.set(0, 0.85, -0.26);
    back.rotation.x = -0.15;
    bench.add(back);
    [-0.85, 0.85].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.56), benchLegMat);
      leg.position.set(lx, 0.25, 0);
      bench.add(leg);
    });
    townGroup.add(bench);
  });

  // === 6. SIX REAL-WORLD INSPIRED DRIVABLE CARS PARKED ACROSS HUSS TOWN ===
  const carFleet: Array<[string, number, number, number, number, number, CarBrandStyle]> = [
    ['BMW M4 Competition', 0xf8fafc, 0x38bdf8, 11.4, -2.5, Math.PI, 'bmw_m4'],
    ['Ford Mustang GT 5.0', 0xdc2626, 0xf8fafc, -57.0, -25.0, Math.PI / 2, 'ford_mustang'],
    ['Toyota Supra MK5 GR', 0x06b6d4, 0xf59e0b, 57.0, -25.0, -Math.PI / 2, 'toyota_supra'],
    ['Mercedes-Benz G63 AMG', 0x111827, 0x38bdf8, 8.5, -69.5, 0, 'benz_g63'],
    ['Rolls-Royce Phantom', 0xf8fafc, 0xfbbf24, 57.0, -37.0, -Math.PI / 2, 'rolls_royce'],
    ['Mercedes-Benz AMG GT63', 0xf97316, 0x111827, -57.0, -37.0, Math.PI / 2, 'benz_amg'],
  ];
  carFleet.forEach(([name, bodyHex, stripeHex, cx, cz, heading, style], idx) => {
    const car = createDrivableCar(name, bodyHex, stripeHex, cx, cz, heading, idx, clickableTargets, style);
    animated.drivableCars.push(car);
    townGroup.add(car.root);
  });

  // === 7. NATURAL MULTI-TIER COMPOSITE TREES & SHRUBS ===
  const treeCoords: Array<[number, number]> = [];
  for (let i = 0; i < 42; i++) {
    treeCoords.push([-102 + i * 5.0, -114 - (i % 4) * 4.5]);
  }
  for (let i = 0; i < 24; i++) {
    treeCoords.push([-92 - (i % 4) * 4.8, 16 - i * 5.0]);
    treeCoords.push([92 + (i % 4) * 4.8, 16 - i * 5.0]);
  }
  const urbanTrees: Array<[number, number]> = [
    [-12, -3.5],
    [16, -3.5],
    [-8.5, -24],
    [8.5, -24],
    [-8.5, -39],
    [8.5, -39],
    [-12, -49],
    [12, -49],
    [-40, -64],
    [40, -64],
    [-76, -18],
    [76, -18],
    [-76, -48],
    [76, -48],
  ];
  urbanTrees.forEach((pt) => treeCoords.push(pt));

  const treeCount = treeCoords.length;
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 2.8, 8);
  trunkGeo.translate(0, 1.4, 0);
  const trunkInst = new THREE.InstancedMesh(
    trunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x4e3625, roughness: 0.92 }),
    treeCount
  );

  const crownGeoA = new THREE.DodecahedronGeometry(1.55, 1);
  crownGeoA.translate(0, 3.3, 0);
  const crownGeoB = new THREE.DodecahedronGeometry(1.25, 1);
  crownGeoB.translate(0.55, 4.15, 0.35);
  const crownGeoC = new THREE.DodecahedronGeometry(1.12, 1);
  crownGeoC.translate(-0.45, 4.35, -0.3);

  const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86 });
  const crownInstA = new THREE.InstancedMesh(crownGeoA, foliageMat, treeCount);
  const crownInstB = new THREE.InstancedMesh(crownGeoB, foliageMat, treeCount);
  const crownInstC = new THREE.InstancedMesh(crownGeoC, foliageMat, treeCount);

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  for (let i = 0; i < treeCount; i++) {
    const [tx, tz] = treeCoords[i];
    const sc = 0.84 + ((i * 19) % 36) / 100;
    dummy.position.set(tx, -0.34, tz);
    dummy.scale.set(sc, sc * (0.94 + (i % 3) * 0.11), sc);
    dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    crownInstA.setMatrixAt(i, dummy.matrix);
    crownInstB.setMatrixAt(i, dummy.matrix);
    crownInstC.setMatrixAt(i, dummy.matrix);

    const hue = 0.33 + (i % 5) * 0.015;
    const sat = 0.38 + (i % 3) * 0.07;
    const lit = 0.16 + (i % 4) * 0.032;
    tint.setHSL(hue, sat, lit);
    crownInstA.setColorAt(i, tint);
    tint.setHSL(hue + 0.012, sat, lit + 0.035);
    crownInstB.setColorAt(i, tint);
    tint.setHSL(hue - 0.01, sat, lit + 0.055);
    crownInstC.setColorAt(i, tint);
  }
  [trunkInst, crownInstA, crownInstB, crownInstC].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  });
  townGroup.add(trunkInst, crownInstA, crownInstB, crownInstC);

  // Roadside Bushes & Flower Shrubs
  const bushCount = 72;
  const bushGeo = new THREE.DodecahedronGeometry(0.62, 1);
  bushGeo.scale(1.2, 0.78, 1.15);
  bushGeo.translate(0, 0.36, 0);
  const bushInst = new THREE.InstancedMesh(
    bushGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }),
    bushCount
  );
  for (let i = 0; i < bushCount; i++) {
    let bx: number;
    let bz: number;
    if (i < 24) {
      bx = -70 + i * 6.0;
      bz = i % 2 === 0 ? -4.2 : -16.4;
    } else if (i < 48) {
      bx = -70 + (i - 24) * 6.0;
      bz = i % 2 === 0 ? -50.2 : -62.2;
    } else {
      const ang = ((i - 48) / 24) * Math.PI * 2;
      bx = Math.cos(ang) * (7.0 + (i % 3) * 0.6);
      bz = -31.5 + Math.sin(ang) * (7.0 + (i % 3) * 0.6);
    }
    const sc = 0.75 + ((i * 13) % 45) / 100;
    dummy.position.set(bx, -0.34, bz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, i * 0.6, 0);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
    if (i % 7 === 0) {
      tint.setHSL(0.92, 0.55, 0.42);
    } else if (i % 11 === 0) {
      tint.setHSL(0.11, 0.65, 0.46);
    } else {
      tint.setHSL(0.35 + (i % 4) * 0.016, 0.44, 0.2 + (i % 3) * 0.04);
    }
    bushInst.setColorAt(i, tint);
  }
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  bushInst.computeBoundingSphere();
  townGroup.add(bushInst);

  // === 8. ANIMATED ROBLOX NPCs (Walkers + Talkable Club People + RIVAL CLUB FIGHTERS/SHOOTERS!) ===
  const npcShirts = [0xf43f5e, 0x3b82f6, 0x10b981, 0xa855f7, 0xf97316, 0xec4899, 0x06b6d4, 0xeab308];
  const npcSkins = [0xf5cd30, 0xe8be9e, 0xc68e62, 0x7a4b2a];
  const walkSpeech = ['ama2k club lit!!', 'amapiano!!', 'club brawl!!', 'huss town!!'];

  for (let i = 0; i < 16; i++) {
    const npc = createTownNpc(
      npcShirts[i % npcShirts.length],
      0x1e293b,
      npcSkins[i % npcSkins.length],
      i % 2 === 0 ? npcShirts[(i + 3) % npcShirts.length] : null,
      i < walkSpeech.length ? walkSpeech[i] : null,
      maxAnisotropy
    );
    const laneChoices = [-5.8, -14.8, -51.5, -87.5];
    const laneZ = laneChoices[i % laneChoices.length] + ((i % 3) - 1) * 0.35;
    const startX = -70 + i * 9.5;
    const direction = i % 3 === 0 ? -1 : 1;
    const speed = 1.65 + (i % 4) * 0.42;

    npc.root.position.set(startX, -0.22, laneZ);
    npc.root.rotation.y = direction > 0 ? Math.PI / 2 : -Math.PI / 2;
    townGroup.add(npc.root);

    animated.npcs.push({
      ...npc,
      behavior: 'walk',
      laneZ,
      speed,
      direction,
      phase: i * 0.9,
      baseY: -0.22,
    });
  }

  // Interactive Talkable Clubgoers inside Ama2k Super-Club & Pregame Club
  const registerTalkableNpc = (
    profileIndex: number,
    worldX: number,
    worldY: number,
    worldZ: number,
    rotY: number,
    shirtHex: number,
    skinHex: number,
    hatHex: number | null,
    initialBubble: string | null
  ) => {
    const profile = CONCERT_NPC_PROFILES[profileIndex];
    if (!profile) return;
    const npc = createTownNpc(shirtHex, 0x0f172a, skinHex, hatHex, null, maxAnisotropy);
    npc.root.position.set(worldX, worldY, worldZ);
    npc.root.rotation.y = rotY;

    const npSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNameplateTexture(profile.name, maxAnisotropy),
        transparent: true,
        depthWrite: false,
      })
    );
    npSprite.scale.set(2.15, 0.48, 1);
    npSprite.position.set(0, 2.75, 0);
    npc.root.add(npSprite);

    const speechSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: initialBubble ? createSpeechBubbleTexture(initialBubble, maxAnisotropy) : undefined,
        transparent: true,
        depthWrite: false,
      })
    );
    speechSprite.scale.set(3.0, 0.85, 1);
    speechSprite.position.set(0, 3.5, 0);
    speechSprite.visible = Boolean(initialBubble);
    npc.root.add(speechSprite);

    const hitProxy = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.8, 1.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitProxy.position.y = 1.35;
    hitProxy.userData.action = 'talk_npc';
    hitProxy.userData.npcId = profile.id;
    npc.root.add(hitProxy);
    clickableTargets.push(hitProxy);

    townGroup.add(npc.root);

    animated.npcs.push({
      ...npc,
      behavior: 'dance',
      laneZ: worldZ,
      speed: 0,
      direction: 1,
      phase: profileIndex * 0.9,
      baseY: worldY,
    });

    const talkRig: TalkableNpcRig = {
      id: profile.id,
      name: profile.name,
      role: profile.role,
      venue: profile.venue,
      root: npc.root,
      worldPos: new THREE.Vector3(worldX, worldY, worldZ),
      speechSprite,
      speechTimer: initialBubble ? 8 : 0,
      setSpeech: (text: string, aniso: number) => {
        const mat = speechSprite.material as THREE.SpriteMaterial;
        if (mat.map) mat.map.dispose();
        const clipped = text.length > 28 ? `${text.slice(0, 26)}…` : text;
        mat.map = createSpeechBubbleTexture(clipped, aniso);
        mat.needsUpdate = true;
        speechSprite.visible = true;
        talkRig.speechTimer = 5.5;
      },
    };
    animated.talkableNpcs.push(talkRig);
  };

  // 6 Talkable Club People inside the massive Ama2k Super-Club
  registerTalkableNpc(0, 27.0, -0.18, -40.8, 0, 0xf59e0b, 0xc68e62, 0x38bdf8, 'YANOS CLUB!!');
  registerTalkableNpc(1, 21.8, -0.18, -32.2, Math.PI * 0.75, 0xec4899, 0x7a4b2a, 0xf59e0b, 'LOG DRUMS!!');
  registerTalkableNpc(2, 31.4, -0.18, -31.8, -Math.PI * 0.75, 0x38bdf8, 0xc68e62, null, 'TALK TO ME!');
  registerTalkableNpc(3, 22.8, -0.18, -37.2, Math.PI * 0.85, 0xa855f7, 0xe8be9e, 0xf43f5e, null);
  registerTalkableNpc(4, 30.8, -0.18, -37.6, -Math.PI * 0.85, 0x10b981, 0x7a4b2a, 0x1e293b, null);
  registerTalkableNpc(5, 33.8, -0.18, -34.2, -Math.PI * 0.5, 0xf97316, 0xf5cd30, 0x0f172a, null);

  // 2 Talkable Club Hosts inside the massive Pregame Club
  registerTalkableNpc(6, -29.8, -0.18, -31.5, 0.35, 0xf43f5e, 0xc68e62, 0xf59e0b, 'WELCOME IN!!');
  registerTalkableNpc(7, -26.8, -0.18, -39.5, 0, 0x3b82f6, 0xe8be9e, null, 'PREGAME DJ!');

  // === 8 RIVAL CLUB BRAWLERS / SHOOTERS (Fight & shoot each other + battle the player inside clubs!) ===
  const fighterConfigs: Array<{
    id: string;
    name: string;
    venue: 'pregame' | 'ama2kfest';
    team: 'red' | 'cyan';
    x: number;
    z: number;
    hasBlaster: boolean;
  }> = [
    // Pregame Club Brawl Crew (3)
    { id: 'pg_brawler_1', name: 'ClubBrawler', venue: 'pregame', team: 'red', x: -31.5, z: -36.5, hasBlaster: false },
    { id: 'pg_shooter_1', name: 'Rival_Killa', venue: 'pregame', team: 'cyan', x: -22.2, z: -36.8, hasBlaster: true },
    { id: 'pg_shooter_2', name: 'PartyCrasher', venue: 'pregame', team: 'red', x: -25.0, z: -29.2, hasBlaster: true },
    // Ama2k Super-Club Brawl Crew (5)
    { id: 'a2k_brawler_1', name: 'VIP_Enforcer', venue: 'ama2kfest', team: 'red', x: 22.5, z: -29.0, hasBlaster: false },
    { id: 'a2k_shooter_1', name: 'NeonSniper', venue: 'ama2kfest', team: 'cyan', x: 31.5, z: -29.5, hasBlaster: true },
    { id: 'a2k_brawler_2', name: 'ClubShark', venue: 'ama2kfest', team: 'red', x: 24.5, z: -34.5, hasBlaster: true },
    { id: 'a2k_shooter_2', name: 'Yanos_Rogue', venue: 'ama2kfest', team: 'cyan', x: 29.5, z: -35.2, hasBlaster: true },
    { id: 'a2k_boss', name: 'ClubBoss_2K', venue: 'ama2kfest', team: 'red', x: 27.0, z: -31.0, hasBlaster: true },
  ];

  const hpBgMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const koStarMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const rivalGunBodyMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.7 });

  fighterConfigs.forEach((fc, idx) => {
    const shirtHex = fc.team === 'red' ? 0xdc2626 : 0x0284c7;
    const hatHex = fc.team === 'red' ? 0xf59e0b : 0x38bdf8;
    const npc = createTownNpc(shirtHex, 0x0f172a, npcSkins[idx % npcSkins.length], hatHex, null, maxAnisotropy);
    npc.root.position.set(fc.x, -0.18, fc.z);

    // Give blaster fighters a visible neon blaster in their right arm
    if (fc.hasBlaster) {
      const gun = new THREE.Group();
      gun.position.set(0, -0.75, 0.32);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.5), rivalGunBodyMat);
      gun.add(barrel);
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.05, 0.38),
        new THREE.MeshBasicMaterial({ color: fc.team === 'red' ? 0xf43f5e : 0x38bdf8 })
      );
      strip.position.y = 0.04;
      gun.add(strip);
      npc.rightArm.add(gun);
    }

    // Nameplate
    const npSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNameplateTexture(fc.name, maxAnisotropy),
        transparent: true,
        depthWrite: false,
      })
    );
    npSprite.scale.set(2.05, 0.44, 1);
    npSprite.position.set(0, 2.72, 0);
    npc.root.add(npSprite);

    // 3D Health Bar above fighter
    const hpBg = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.14), hpBgMat);
    hpBg.position.set(0, 2.42, 0);
    npc.root.add(hpBg);
    const hpFillMat = new THREE.MeshBasicMaterial({
      color: fc.team === 'red' ? 0xf43f5e : 0x38bdf8,
      side: THREE.DoubleSide,
    });
    const hpFillMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.09), hpFillMat);
    hpFillMesh.position.set(0, 2.42, 0.01);
    npc.root.add(hpFillMesh);

    // Spinning KO Stars (visible when knocked out!)
    const koStarsGroup = new THREE.Group();
    koStarsGroup.position.set(0, 1.35, 0);
    koStarsGroup.visible = false;
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), koStarMat);
      star.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
      koStarsGroup.add(star);
    }
    npc.root.add(koStarsGroup);

    // Dynamic Fighter Speech Bubble
    const speechSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthWrite: false })
    );
    speechSprite.scale.set(2.8, 0.78, 1);
    speechSprite.position.set(0, 3.35, 0);
    speechSprite.visible = false;
    npc.root.add(speechSprite);

    townGroup.add(npc.root);

    const fighterRig: ClubFighterRig = {
      id: fc.id,
      name: fc.name,
      venue: fc.venue,
      team: fc.team,
      root: npc.root,
      leftArm: npc.leftArm,
      rightArm: npc.rightArm,
      leftLeg: npc.leftLeg,
      rightLeg: npc.rightLeg,
      homePos: new THREE.Vector3(fc.x, -0.18, fc.z),
      pos: new THREE.Vector3(fc.x, -0.18, fc.z),
      yaw: idx % 2 === 0 ? 0 : Math.PI,
      hp: 100,
      maxHp: 100,
      hpFillMesh,
      koStarsGroup,
      speechSprite,
      speechTimer: 0,
      knockedOutTimer: 0,
      attackCooldown: 0.8 + (idx % 4) * 0.45,
      aggroPlayer: false,
      hasBlaster: fc.hasBlaster,
      wanderAngle: idx * 1.3,
      wanderTimer: 1.5,
      setSpeech: (text: string, aniso: number) => {
        const mat = speechSprite.material as THREE.SpriteMaterial;
        if (mat.map) mat.map.dispose();
        mat.map = createSpeechBubbleTexture(text.slice(0, 24), aniso);
        mat.needsUpdate = true;
        speechSprite.visible = true;
        fighterRig.speechTimer = 3.2;
      },
    };
    animated.clubFighters.push(fighterRig);
  });

  // === 9. AI TRAFFIC CARS CRUISING THE EXPANDED BOULEVARDS ===
  const carColors = [0x2563eb, 0x10b981, 0xa855f7, 0xf97316, 0xec4899, 0x06b6d4];
  for (let i = 0; i < 6; i++) {
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: carColors[i % carColors.length],
      roughness: 0.28,
      metalness: 0.45,
    });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 1.56), bodyMat);
    chassis.position.y = 0.58;
    chassis.castShadow = true;
    car.add(chassis);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.62, 1.38),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.6 })
    );
    cabin.position.set(-0.15, 1.2, 0);
    car.add(cabin);
    const headLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.22, 1.26),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    headLight.position.set(1.62, 0.56, 0);
    car.add(headLight);
    const tailLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.2, 1.26),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    tailLight.position.set(-1.62, 0.56, 0);
    car.add(tailLight);

    const dir = i % 2 === 0 ? 1 : -1;
    const roadChoices = [-11.5, -56.0, -90.5];
    const baseRoad = roadChoices[Math.floor(i / 2) % roadChoices.length];
    const laneZ = baseRoad + (dir > 0 ? 2.1 : -2.1);
    car.position.set(-78 + i * 30, -0.28, laneZ);
    car.rotation.y = dir > 0 ? 0 : Math.PI;
    townGroup.add(car);

    animated.trafficCars.push({
      root: car,
      laneZ,
      speed: 6.4 + i * 0.85,
      direction: dir,
    });
  }

  // Crescent Moon + Instanced Night Stars (shown at sunset/midnight, hidden during sunny day)
  townGroup.add(moonMesh);

  for (let i = 0; i < starCount; i++) {
    dummy.position.set(((i * 61) % 240) - 120, 18 + ((i * 29) % 36), -110 - ((i * 19) % 28));
    const s = 0.6 + (i % 3) * 0.45;
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    starInst.setMatrixAt(i, dummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  starInst.computeBoundingSphere();
  townGroup.add(starInst);

  return { townGroup, animated };
}

/** Clickable 3D FOMO Party Drone outside the bedroom window */
export function createFomoDrone(
  maxAnisotropy: number,
  clickableTargets: THREE.Object3D[]
): FomoDroneRig {
  const root = new THREE.Group();
  root.visible = false;

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.36, 0.82),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.4,
    })
  );
  root.add(hull);

  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  [
    [-0.5, -0.5],
    [-0.5, 0.5],
    [0.5, -0.5],
    [0.5, 0.5],
  ].forEach(([rx, rz]) => {
    const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 12), rotorMat);
    prop.position.set(rx, 0.22, rz);
    root.add(prop);
  });

  const bannerTex = createSpeechBubbleTexture('AMA2KFEST? CLICK!', maxAnisotropy);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: bannerTex, transparent: true, depthWrite: false })
  );
  sprite.scale.set(2.5, 0.72, 1);
  sprite.position.y = 0.85;
  root.add(sprite);

  const hitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.userData.action = 'fomo_drone';
  root.add(hitProxy);
  clickableTargets.push(hitProxy);

  return {
    root,
    hitProxy,
    active: false,
    angle: 0,
    life: 0,
  };
}
