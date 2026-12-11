import * as THREE from 'three';
import { DrivableCarRig } from './robloxModels';
import {
  createMarqueeTexture,
  createNameplateTexture,
  createRoadTexture,
  createSidewalkStoneTexture,
  createSpeechBubbleTexture,
} from './textures';

export interface TrafficLightUnit {
  redMat: THREE.MeshBasicMaterial;
  yellowMat: THREE.MeshBasicMaterial;
  greenMat: THREE.MeshBasicMaterial;
  phaseOffset: number;
}

export interface PoliceLightBar {
  redMat: THREE.MeshBasicMaterial;
  blueMat: THREE.MeshBasicMaterial;
}

export type WorkerActionType =
  | 'type_desk'
  | 'check_patient'
  | 'sell_car'
  | 'count_cash'
  | 'guard_patrol'
  | 'cook_grill'
  | 'serve_bar'
  | 'inspect_truck'
  | 'teach_board'
  | 'wrench_fix';

export interface BuildingWorkerRig {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Mesh;
  speechSprite: THREE.Sprite;
  role: string;
  action: WorkerActionType;
  worldPos: THREE.Vector3;
  baseY: number;
  phase: number;
  phrases: string[];
  lastPhraseIndex: number;
}

export type WorldPickupKind =
  | 'cash'
  | 'briefcase'
  | 'burger'
  | 'medkit'
  | 'gas_can'
  | 'basketball'
  | 'boombox'
  | 'trophy'
  | 'toolbox';

export interface WorldPickupRig {
  id: string;
  kind: WorldPickupKind;
  label: string;
  carryable: boolean;
  root: THREE.Group;
  worldPos: THREE.Vector3;
  baseY: number;
  active: boolean;
  respawnTimer: number;
  value: number;
}

export interface CityDistrictRefs {
  showroomCar: THREE.Group;
  trafficLights: TrafficLightUnit[];
  policeLightBars: PoliceLightBar[];
  oceanMesh: THREE.Mesh;
  poolWaters: THREE.Mesh[];
  secretCrate: THREE.Group;
  missionBeacon: THREE.Group;
  missionRing: THREE.Mesh;
  eventBeacon: THREE.Group;
  eventRing: THREE.Mesh;
  rainPoints: THREE.Points;
  rainPositions: Float32Array;
  atmKiosks: THREE.Vector3[];
  hospitalBeds: THREE.Vector3[];
  workers: BuildingWorkerRig[];
  worldPickups: WorldPickupRig[];
}

function addSignBoard(
  parent: THREE.Object3D,
  title: string,
  subtitle: string,
  accentHex: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  maxAnisotropy: number,
  rotY = 0
): void {
  const tex = createMarqueeTexture(title, subtitle, '#0b1120', accentHex, maxAnisotropy);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.28),
    [
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.85,
        roughness: 0.25,
      }),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }),
    ]
  );
  board.position.set(x, y, z);
  board.rotation.y = rotY;
  parent.add(board);
}

function createPalmTree(x: number, z: number, scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, -0.25, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5334, roughness: 0.88 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });

  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - i * 0.03, 0.28 - i * 0.03, 1.45, 7), trunkMat);
    seg.position.set(i * 0.16, 0.72 + i * 1.35, 0);
    seg.rotation.z = -0.09;
    seg.castShadow = true;
    g.add(seg);
  }

  const topX = 0.55;
  const topY = 5.55;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.58), leafMat);
    frond.position.set(topX + Math.cos(angle) * 1.05, topY - 0.15, Math.sin(angle) * 1.05);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.35;
    frond.castShadow = true;
    g.add(frond);
  }
  return g;
}

/** Build a composite drivable Sport Motorcycle with steering front fork, corner lean, saddle & nitro exhaust */
function createDrivableMotorcycle(
  name: string,
  primaryHex: number,
  glowHex: number,
  x: number,
  z: number,
  heading: number,
  carIndex: number,
  clickableTargets: THREE.Object3D[]
): DrivableCarRig {
  const root = new THREE.Group();
  root.position.set(x, -0.29, z);
  root.rotation.y = heading;

  const chassisPivot = new THREE.Group();
  root.add(chassisPivot);

  const paintMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    roughness: 0.2,
    metalness: 0.65,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.45,
    metalness: 0.5,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.92,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: glowHex,
    transparent: true,
    opacity: 0.85,
  });
  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });

  root.userData.paintMat = paintMat;
  root.userData.glowMat = glowMat;
  root.userData.isMotorcycle = true;

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 3.1),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Center fairing / fuel tank + lower engine block
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 1.05), frameMat);
  engineBlock.position.set(0, 0.48, 0.04);
  chassisPivot.add(engineBlock);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 1.62), paintMat);
  chassis.position.set(0, 0.84, 0.1);
  chassis.castShadow = true;
  chassisPivot.add(chassis);

  // Sculpted rider saddle
  const saddle = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.14, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );
  saddle.position.set(0, 1.08, -0.22);
  chassisPivot.add(saddle);

  // Sport nose fairing & tinted screen
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.78), paintMat);
  nose.position.set(0, 1.02, 0.92);
  nose.rotation.x = 0.22;
  nose.castShadow = true;
  chassisPivot.add(nose);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.4, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, roughness: 0.08, depthWrite: false })
  );
  screen.position.set(0, 1.32, 0.86);
  screen.rotation.x = -0.52;
  chassisPivot.add(screen);

  // Tail cowl, rear brake light & twin exhaust with nitro flames
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.88), paintMat);
  tail.position.set(0, 1.04, -0.92);
  tail.rotation.x = -0.16;
  chassisPivot.add(tail);

  const exhaustFlames = new THREE.Group();
  exhaustFlames.visible = false;
  const fMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
  [-0.27, 0.27].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.85, 8), chromeMat);
    pipe.rotation.x = Math.PI / 2 - 0.15;
    pipe.position.set(ex, 0.58, -0.92);
    chassisPivot.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.65, 8), fMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(ex, 0.64, -1.65);
    exhaustFlames.add(flame);
  });
  chassisPivot.add(exhaustFlames);

  // Underglow strip
  const underglow = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 1.62), glowMat);
  underglow.position.set(0, 0.24, 0);
  chassisPivot.add(underglow);

  // Headlight, light beam & brake light
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.1), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  hl.position.set(0, 0.98, 1.32);
  chassisPivot.add(hl);
  const headlightBeams = new THREE.Group();
  const hBeam = new THREE.Mesh(
    new THREE.ConeGeometry(1.0, 4.8, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false })
  );
  hBeam.rotation.x = -Math.PI / 2;
  hBeam.position.set(0, 0.6, 3.7);
  headlightBeams.add(hBeam);
  chassisPivot.add(headlightBeams);

  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.1), brakeLightMat);
  tl.position.set(0, 1.06, -1.35);
  chassisPivot.add(tl);

  // Articulated Front Steering Fork + Handlebars + Front Wheel
  const wheelRadius = 0.46;
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.28, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.3, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.31, 0.46, 0.06);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.86 });

  const wheels: THREE.Mesh[] = [];
  const frontForkPivot = new THREE.Group();
  frontForkPivot.position.set(0, wheelRadius, 1.06);
  chassisPivot.add(frontForkPivot);

  const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
  frontWheel.castShadow = true;
  frontWheel.add(new THREE.Mesh(rimGeo, glowMat), new THREE.Mesh(spokeGeo, chromeMat));
  wheels.push(frontWheel);
  frontForkPivot.add(frontWheel);

  [-0.2, 0.2].forEach((fx) => {
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.94, 8), chromeMat);
    fork.position.set(fx, 0.4, -0.18);
    fork.rotation.x = -0.32;
    frontForkPivot.add(fork);
  });
  const handlebars = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.08, 8), chromeMat);
  handlebars.rotation.z = Math.PI / 2;
  handlebars.position.set(0, 0.8, -0.36);
  frontForkPivot.add(handlebars);

  // Rear swingarm + rear wheel
  const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
  rearWheel.position.set(0, wheelRadius, -1.04);
  rearWheel.castShadow = true;
  rearWheel.add(new THREE.Mesh(rimGeo, glowMat), new THREE.Mesh(spokeGeo, chromeMat));
  wheels.push(rearWheel);
  chassisPivot.add(rearWheel);

  const seatSocket = new THREE.Group();
  seatSocket.position.set(0, 0.56, -0.2);
  chassisPivot.add(seatSocket);

  const hitProxy = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.75, 3.0),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 0.85;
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
    frontWheelPivots: [frontForkPivot],
    steeringWheel: handlebars,
    brakeLightMat,
    headlightBeams,
    exhaustFlames,
    wheelRadius,
    isMotorcycle: true,
    speed: 0,
    steerAngle: 0,
    heading,
    hitProxy,
  };
}

/** Build a detailed drivable service car (City Taxi or Police Interceptor) with full roof, pillars, recessed cabin, steering wheels & brake lights */
function createServiceCar(
  name: string,
  variant: 'taxi' | 'police',
  x: number,
  z: number,
  heading: number,
  carIndex: number,
  clickableTargets: THREE.Object3D[],
  policeLightBars: PoliceLightBar[]
): DrivableCarRig {
  const root = new THREE.Group();
  root.position.set(x, -0.29, z);
  root.rotation.y = heading;

  const chassisPivot = new THREE.Group();
  root.add(chassisPivot);

  const paintMat = new THREE.MeshStandardMaterial({
    color: variant === 'taxi' ? 0xeab308 : 0x0f172a,
    roughness: 0.24,
    metalness: 0.52,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: variant === 'taxi' ? 0x111827 : 0xf8fafc,
    roughness: 0.34,
    metalness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.52,
    metalness: 0.3,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.9,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: variant === 'taxi' ? 0xfef08a : 0x3b82f6,
    transparent: true,
    opacity: 0.72,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.36,
    roughness: 0.1,
    metalness: 0.6,
    depthWrite: false,
  });
  const brakeLightMat = new THREE.MeshBasicMaterial({ color: 0xb91c1c });

  root.userData.paintMat = paintMat;
  root.userData.glowMat = glowMat;

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 5.25),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const underglow = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.05, 3.85), glowMat);
  underglow.position.y = 0.16;
  chassisPivot.add(underglow);

  // Recessed floor pan + front/rear engine/trunk bays + side doors (open cockpit inside so avatar never clips!)
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 4.4), trimMat);
  floorPan.position.set(0, 0.27, 0);
  chassisPivot.add(floorPan);

  const frontBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 1.48), paintMat);
  frontBody.position.set(0, 0.6, 1.54);
  frontBody.castShadow = true;
  chassisPivot.add(frontBody);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.2, 1.42), paintMat);
  hood.position.set(0, 0.96, 1.44);
  hood.rotation.x = 0.06;
  chassisPivot.add(hood);

  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.64, 1.38), paintMat);
  rearBody.position.set(0, 0.62, -1.58);
  rearBody.castShadow = true;
  chassisPivot.add(rearBody);

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.22, 1.2), paintMat);
  trunk.position.set(0, 1.0, -1.56);
  chassisPivot.add(trunk);

  // Side doors, mirrors & handles
  [-0.96, 0.96].forEach((sx) => {
    const sign = Math.sign(sx);
    const doorSide = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.58, 2.02), doorMat);
    doorSide.position.set(sx, 0.63, -0.04);
    doorSide.castShadow = true;
    chassisPivot.add(doorSide);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.24), chromeMat);
    handle.position.set(sx + sign * 0.14, 0.78, -0.22);
    chassisPivot.add(handle);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.14), paintMat);
    mirror.position.set(sx + sign * 0.24, 1.02, 0.66);
    chassisPivot.add(mirror);
  });

  // === COMPLETE ENCLOSED ROOF + A/B/C PILLARS + FRONT/REAR WINDSHIELD (FIXES FLOATING LIGHTBAR/TAXI SIGN!) ===
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 1.72), paintMat);
  roof.position.set(0, 1.68, -0.24);
  roof.castShadow = true;
  chassisPivot.add(roof);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.72, 0.08), glassMat);
  windshield.position.set(0, 1.32, 0.66);
  windshield.rotation.x = -0.36;
  chassisPivot.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.68, 0.08), glassMat);
  rearGlass.position.set(0, 1.32, -1.12);
  rearGlass.rotation.x = 0.36;
  chassisPivot.add(rearGlass);

  // A-pillars, B-pillars & C-pillars connecting doors solidly to roof
  [-0.88, 0.88].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.11), trimMat);
    aPillar.position.set(px, 1.32, 0.66);
    aPillar.rotation.x = -0.36;
    chassisPivot.add(aPillar);

    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.12), trimMat);
    bPillar.position.set(px, 1.3, -0.22);
    chassisPivot.add(bPillar);

    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.14), paintMat);
    cPillar.position.set(px, 1.32, -1.1);
    cPillar.rotation.x = 0.36;
    chassisPivot.add(cPillar);
  });

  // Interior Dashboard, Bucket Seat & Rotating Steering Wheel
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.36, 0.4), trimMat);
  dash.position.set(0, 0.86, 0.62);
  chassisPivot.add(dash);

  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 1.06, 0.3);
  steeringWheel.rotation.x = 0.35;
  steeringWheel.add(
    new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.036, 8, 16), trimMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.04), chromeMat)
  );
  chassisPivot.add(steeringWheel);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.72), trimMat);
  seatCushion.position.set(0, 0.4, -0.32);
  chassisPivot.add(seatCushion);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.72, 0.14), trimMat);
  seatBack.position.set(0, 0.76, -0.64);
  seatBack.rotation.x = -0.14;
  chassisPivot.add(seatBack);

  // Front Police Push-Bumper or Taxi Chrome Bumper
  if (variant === 'police') {
    const pushBar = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 0.18), trimMat);
    pushBar.position.set(0, 0.56, 2.34);
    chassisPivot.add(pushBar);
  } else {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.18, 0.16), chromeMat);
    bumper.position.set(0, 0.36, 2.32);
    chassisPivot.add(bumper);
  }

  // Roof lightbar / TAXI sign firmly mounted on top of the solid roof!
  if (variant === 'taxi') {
    const roofSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.28, 0.36),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 1.2,
      })
    );
    roofSign.position.set(0, 1.88, -0.2);
    chassisPivot.add(roofSign);
  } else {
    const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.3), trimMat);
    barBase.position.set(0, 1.79, -0.2);
    chassisPivot.add(barBase);
    const leftLight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.28), redMat);
    leftLight.position.set(-0.38, 1.89, -0.2);
    chassisPivot.add(leftLight);
    const rightLight = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.28), blueMat);
    rightLight.position.set(0.38, 1.89, -0.2);
    chassisPivot.add(rightLight);
    policeLightBars.push({ redMat, blueMat });
  }

  // Headlights, Beams, Brake Lights & Dual Exhausts
  const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const headlightBeams = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const exhaustFlames = new THREE.Group();
  exhaustFlames.visible = false;
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });

  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.1), hlMat);
    hl.position.set(lx, 0.68, 2.28);
    chassisPivot.add(hl);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 5.2, 10, 1, true), beamMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(lx, 0.44, 4.85);
    headlightBeams.add(cone);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.1), brakeLightMat);
    tl.position.set(lx, 0.72, -2.27);
    chassisPivot.add(tl);

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.26, 8), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(lx * 0.72, 0.32, -2.3);
    chassisPivot.add(pipe);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 8), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(lx * 0.72, 0.32, -2.74);
    exhaustFlames.add(flame);
  });
  chassisPivot.add(headlightBeams, exhaustFlames);

  // 4 Articulated Wheels (Front wheels steer!)
  const wheelRadius = 0.42;
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.34, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.355, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.365, 0.42, 0.07);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.88 });

  const wheels: THREE.Mesh[] = [];
  const frontWheelPivots: THREE.Group[] = [];
  (
    [
      [-1.08, 1.36, true],
      [1.08, 1.36, true],
      [-1.08, -1.36, false],
      [1.08, -1.36, false],
    ] as Array<[number, number, boolean]>
  ).forEach(([wx, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wheelRadius, wz);
    root.add(pivot);
    if (isFront) frontWheelPivots.push(pivot);

    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    const spokeA = new THREE.Mesh(spokeGeo, trimMat);
    const spokeB = new THREE.Mesh(spokeGeo, trimMat);
    spokeB.rotation.x = Math.PI / 2;
    tire.add(rim, spokeA, spokeB);
    wheels.push(tire);
    pivot.add(tire);
  });

  const seatSocket = new THREE.Group();
  const carScale = 1.38;
  seatSocket.position.set(0, 0.34, -0.2);
  seatSocket.scale.setScalar(1 / carScale);
  chassisPivot.add(seatSocket);

  root.scale.setScalar(carScale);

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
    wheelRadius: wheelRadius * carScale,
    isMotorcycle: false,
    speed: 0,
    steerAngle: 0,
    heading,
    hitProxy,
  };
}

function createAtmKiosk(x: number, z: number, rotY = 0): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, -0.24, z);
  g.rotation.y = rotY;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.25, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 })
  );
  body.position.y = 1.12;
  body.castShadow = true;
  g.add(body);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.3, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x15803d, emissiveIntensity: 0.65 })
  );
  canopy.position.set(0, 2.22, 0.08);
  g.add(canopy);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.52),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  screen.position.set(0, 1.48, 0.49);
  g.add(screen);

  return g;
}

/** Build all new modern HUSS TOWN districts, civic buildings, beach, villas, vehicles & weather */
export function createCityDistricts(
  maxAnisotropy: number,
  clickableTargets: THREE.Object3D[],
  existingCarCount: number
): {
  districtGroup: THREE.Group;
  extraVehicles: DrivableCarRig[];
  refs: CityDistrictRefs;
} {
  const districtGroup = new THREE.Group();
  districtGroup.name = 'HussTownModernDistricts';

  const trafficLights: TrafficLightUnit[] = [];
  const policeLightBars: PoliceLightBar[] = [];
  const poolWaters: THREE.Mesh[] = [];
  const atmKiosks: THREE.Vector3[] = [];

  const workers: BuildingWorkerRig[] = [];
  const worldPickups: WorldPickupRig[] = [];
  const hospitalBeds: THREE.Vector3[] = [];

  // Shared architectural detail materials (reused across all city buildings for crisp FPS)
  const archPlinthMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.12 });
  const archFrameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.6 });
  const archGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.55,
  });
  const archSillMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.65 });
  const archSconceGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const archCeilingGlowMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const archPlanterMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
  const archShrubMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });
  const archHvacMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.52, metalness: 0.35 });
  const archVentMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

  /** Helper: build a detailed walk-inside hollow building shell with framed windows, entrance awning, planters, interior ceiling lights & rooftop HVAC */
  const buildAccessibleShell = (
    parent: THREE.Group,
    w: number,
    h: number,
    d: number,
    doorW: number,
    wallMat: THREE.Material,
    floorColor: number,
    roofMat: THREE.Material,
    wallThick = 0.5
  ) => {
    // Tiled interior floor + exterior architectural stone base plinth
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.24, d),
      new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.72 })
    );
    floor.position.y = 0.12;
    floor.receiveShadow = true;
    parent.add(floor);

    // Solid Back wall (-Z) + exterior stone base trim
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, wallThick), wallMat);
    backWall.position.set(0, h / 2, -d / 2 + wallThick / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    parent.add(backWall);

    const backBase = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.9, 0.18), archPlinthMat);
    backBase.position.set(0, 0.45, -d / 2 - 0.04);
    parent.add(backBase);

    // Solid Left & Right walls (-X / +X) with vertical architectural pilasters & mullioned windows
    [-1, 1].forEach((sideSign) => {
      const wx = sideSign * (w / 2 - wallThick / 2);
      const side = new THREE.Mesh(new THREE.BoxGeometry(wallThick, h, d), wallMat);
      side.position.set(wx, h / 2, 0);
      side.castShadow = true;
      side.receiveShadow = true;
      parent.add(side);

      const sideBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, d + 0.22), archPlinthMat);
      sideBase.position.set(sideSign * (w / 2 + 0.04), 0.45, 0);
      parent.add(sideBase);

      // Framed architectural glass windows along both side walls (1 or 2 stories)
      const sideFloors = h >= 8.2 ? [2.8, 6.2] : [2.8];
      const winCountZ = d >= 13 ? [-3.4, 0, 3.4] : [-2.6, 2.6];
      sideFloors.forEach((wy) => {
        winCountZ.forEach((wz) => {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.05, 2.35), archFrameMat);
          frame.position.set(sideSign * (w / 2 + 0.04), wy, wz);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.78, 2.05), archGlassMat);
          pane.position.set(sideSign * (w / 2 + 0.05), wy, wz);
          const sill = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 2.55), archSillMat);
          sill.position.set(sideSign * (w / 2 + 0.1), wy - 1.05, wz);
          parent.add(frame, pane, sill);
        });
      });

      // Corner structural stone pilasters
      [-d / 2 + 0.35, d / 2 - 0.35].forEach((pz) => {
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.48), archPlinthMat);
        pilaster.position.set(sideSign * (w / 2 + 0.05), h / 2, pz);
        parent.add(pilaster);
      });
    });

    // Front wall (+Z) with WIDE walk-in open doorway, framed glass storefronts & entrance portico!
    const jambW = Math.max(1.2, (w - doorW) / 2);
    [-1, 1].forEach((sideSign) => {
      const jx = sideSign * (w / 2 - jambW / 2);
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(jambW, h, wallThick), wallMat);
      jamb.position.set(jx, h / 2, d / 2 - wallThick / 2);
      jamb.castShadow = true;
      jamb.receiveShadow = true;
      parent.add(jamb);

      // Front base stone plinth on each jamb
      const jBase = new THREE.Mesh(new THREE.BoxGeometry(jambW + 0.1, 0.9, 0.18), archPlinthMat);
      jBase.position.set(jx, 0.45, d / 2 + 0.04);
      parent.add(jBase);

      // Front mullioned storefront & upper-story windows if jamb is wide enough
      if (jambW >= 2.8) {
        const frontWinW = Math.min(3.4, jambW - 1.1);
        const frontFloors = h >= 8.2 ? [2.85, 6.2] : [2.85];
        frontFloors.forEach((wy) => {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(frontWinW, 2.1, 0.18), archFrameMat);
          wFrame.position.set(jx, wy, d / 2 + 0.04);
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(frontWinW - 0.24, 1.82, 0.22), archGlassMat);
          wPane.position.set(jx, wy, d / 2 + 0.05);
          const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.84, 0.24), archFrameMat);
          mullion.position.set(jx, wy, d / 2 + 0.06);
          const wSill = new THREE.Mesh(new THREE.BoxGeometry(frontWinW + 0.22, 0.14, 0.34), archSillMat);
          wSill.position.set(jx, wy - 1.06, d / 2 + 0.12);
          parent.add(wFrame, wPane, mullion, wSill);
        });
      }

      // Warm glowing wall sconce & greenery planter box flanking the entrance
      const edgeX = sideSign * (doorW / 2 + 0.52);
      const sconceBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 0.24), archFrameMat);
      sconceBody.position.set(edgeX, 3.1, d / 2 + 0.12);
      const sconceGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.26), archSconceGlowMat);
      sconceGlow.position.set(edgeX, 3.1, d / 2 + 0.14);
      parent.add(sconceBody, sconceGlow);

      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.68, 0.95), archPlanterMat);
      planter.position.set(sideSign * (doorW / 2 + 0.85), 0.34, d / 2 + 0.62);
      const shrub = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.78), archShrubMat);
      shrub.position.set(sideSign * (doorW / 2 + 0.85), 0.86, d / 2 + 0.62);
      parent.add(planter, shrub);
    });

    // Header lintel above doorway (clearance 4.3m so avatars walk right under!)
    const doorH = 4.3;
    const headerH = Math.max(1.2, h - doorH);
    const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, headerH, wallThick), wallMat);
    header.position.set(0, doorH + headerH / 2, d / 2 - wallThick / 2);
    parent.add(header);

    // Metallic doorway architrave trim + architectural overhang portico canopy
    const doorTopTrim = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.5, 0.24, 0.66), archFrameMat);
    doorTopTrim.position.set(0, doorH + 0.06, d / 2 - 0.1);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(doorW + 1.4, 0.28, 2.2), archFrameMat);
    canopy.position.set(0, doorH + 0.24, d / 2 + 1.0);
    canopy.castShadow = true;
    const canopyUnderLight = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.6, 0.06, 0.42), archSconceGlowMat);
    canopyUnderLight.position.set(0, doorH + 0.09, d / 2 + 1.15);
    parent.add(doorTopTrim, canopy, canopyUnderLight);

    // Glowing welcome mat inside doorway so players instantly spot accessible entrances!
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(doorW - 0.6, 0.06, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
    );
    mat.position.set(0, 0.25, d / 2 - 0.8);
    parent.add(mat);

    // Interior recessed ceiling LED light panels (makes walk-in interiors bright & polished!)
    [-w * 0.24, w * 0.24].forEach((lx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.9), archCeilingGlowMat);
      strip.position.set(lx, h - 0.06, -0.5);
      parent.add(strip);
    });

    // Roof slab + raised perimeter parapet cornice + rooftop HVAC AC units & comms antenna
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.55, d + 0.7), roofMat);
    roof.position.y = h + 0.25;
    roof.castShadow = true;
    parent.add(roof);

    const parapetFront = new THREE.Mesh(new THREE.BoxGeometry(w + 0.76, 0.42, 0.28), archSillMat);
    parapetFront.position.set(0, h + 0.68, d / 2 + 0.22);
    const parapetBack = new THREE.Mesh(new THREE.BoxGeometry(w + 0.76, 0.42, 0.28), archSillMat);
    parapetBack.position.set(0, h + 0.68, -d / 2 - 0.22);
    parent.add(parapetFront, parapetBack);

    // Rooftop HVAC box with dark vent louver + steel comms mast
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 1.8), archHvacMat);
    hvac.position.set(-w * 0.25, h + 1.02, -d * 0.16);
    hvac.castShadow = true;
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.62, 0.1), archVentMat);
    vent.position.set(-w * 0.25, h + 1.04, -d * 0.16 + 0.92);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.8, 6), archHvacMat);
    mast.position.set(w * 0.28, h + 1.85, -d * 0.22);
    parent.add(hvac, vent, mast);
  };

  /** Helper: build an animated role-specific working NPC with nameplate, speech bubble & work tool */
  const addWorkerNpc = (
    nameTag: string,
    role: string,
    action: WorkerActionType,
    worldX: number,
    worldZ: number,
    rotY: number,
    shirtHex: number,
    pantsHex: number,
    skinHex: number,
    hatHex: number | null,
    phrases: string[],
    propType: 'none' | 'spatula' | 'clipboard' | 'wrench' | 'cash' | 'baton' = 'none'
  ) => {
    const root = new THREE.Group();
    root.position.set(worldX, 0.0, worldZ);
    root.rotation.y = rotY;

    const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.62 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.78 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.45 });

    [-0.2, 0.2].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.36), pantsMat);
      leg.position.set(lx, 0.39, 0);
      leg.castShadow = true;
      root.add(leg);
    });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.9, 0.46), shirtMat);
    torso.position.y = 1.24;
    torso.castShadow = true;
    root.add(torso);

    const makeArm = (ax: number) => {
      const p = new THREE.Group();
      p.position.set(ax, 1.62, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), shirtMat);
      sleeve.position.y = -0.18;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), skinMat);
      hand.position.y = -0.54;
      p.add(sleeve, hand);
      return p;
    };
    const leftArm = makeArm(-0.58);
    const rightArm = makeArm(0.58);
    root.add(leftArm, rightArm);

    // Role work prop attached to right hand
    if (propType === 'spatula') {
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, 0.48),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
      );
      handle.position.set(0, -0.68, 0.26);
      rightArm.add(handle);
    } else if (propType === 'clipboard') {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.04, 0.42),
        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
      );
      board.position.set(0, -0.66, 0.24);
      rightArm.add(board);
    } else if (propType === 'wrench') {
      const wr = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.2 })
      );
      wr.position.set(0, -0.68, 0.28);
      rightArm.add(wr);
    } else if (propType === 'cash') {
      const bill = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.06, 0.16),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
      );
      bill.position.set(0, -0.68, 0.2);
      rightArm.add(bill);
    } else if (propType === 'baton') {
      const bat = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.54, 8),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
      );
      bat.rotation.x = Math.PI / 2;
      bat.position.set(0, -0.68, 0.28);
      rightArm.add(bat);
    }

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.56, 14), skinMat);
    head.position.y = 2.02;
    head.castShadow = true;
    root.add(head);

    if (hatHex !== null) {
      const hatMat = new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.48 });
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 12), hatMat);
      brim.position.y = 2.28;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.26, 12), hatMat);
      crown.position.y = 2.42;
      root.add(brim, crown);
    }

    const nameSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createNameplateTexture(nameTag, maxAnisotropy),
        transparent: true,
        depthWrite: false,
      })
    );
    nameSprite.scale.set(2.5, 0.52, 1);
    nameSprite.position.set(0, 2.9, 0);
    root.add(nameSprite);

    const speechSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createSpeechBubbleTexture(phrases[0] ?? role, maxAnisotropy),
        transparent: true,
        depthWrite: false,
      })
    );
    speechSprite.scale.set(3.2, 0.88, 1);
    speechSprite.position.set(0, 3.58, 0);
    root.add(speechSprite);

    districtGroup.add(root);
    workers.push({
      root,
      leftArm,
      rightArm,
      head,
      speechSprite,
      role,
      action,
      worldPos: new THREE.Vector3(worldX, 0, worldZ),
      baseY: 0,
      phase: workers.length * 1.15,
      phrases,
      lastPhraseIndex: 0,
    });
  };

  const plazaTex = createSidewalkStoneTexture(maxAnisotropy);
  plazaTex.repeat.set(16, 16);
  const plazaMat = new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.85 });

  // =========================================================================
  // 1. ACCESSIBLE HUSS TOWN POLICE HQ (x: -69, z: -73.5) — OPEN DOORWAY & DISPATCH
  // =========================================================================
  const pdGroup = new THREE.Group();
  pdGroup.position.set(-69, -0.26, -73.5);
  const pdMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5, metalness: 0.2 });
  const pdTrim = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const deskDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const screenGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  buildAccessibleShell(pdGroup, 18, 8.5, 13, 6.2, pdMat, 0x334155, pdTrim);

  // Interior Dispatch Desk + Dual Police Monitors
  const pdDesk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 1.6), deskDarkMat);
  pdDesk.position.set(-2.4, 0.8, -2.2);
  pdGroup.add(pdDesk);
  [-3.8, -1.2].forEach((mx) => {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.12), screenGlowMat);
    mon.position.set(mx, 1.75, -2.2);
    pdGroup.add(mon);
  });
  // Holding Cell steel bars on right side inside Police HQ
  for (let b = 0; b < 6; b++) {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
    );
    bar.position.set(3.2 + b * 0.95, 2.4, -1.8);
    pdGroup.add(bar);
  }

  const pdRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const pdBlue = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const pdRoofL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.8), pdRed);
  pdRoofL.position.set(-1.5, 9.25, 4.8);
  pdGroup.add(pdRoofL);
  const pdRoofR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.8), pdBlue);
  pdRoofR.position.set(1.5, 9.25, 4.8);
  pdGroup.add(pdRoofR);
  policeLightBars.push({ redMat: pdRed, blueMat: pdBlue });

  addSignBoard(pdGroup, 'POLICE HQ', 'OPEN · DISPATCH & CELLS', '#3b82f6', 11.5, 2.4, 0, 6.6, 6.68, maxAnisotropy);
  districtGroup.add(pdGroup);

  addWorkerNpc('Officer Mike', 'Dispatch', 'type_desk', -71.4, -77.1, 0, 0x1d4ed8, 0x0f172a, 0xf1c27d, 0x1e3a8a, ['All units, stay sharp!', 'Dispatch active 24/7!', 'Need a Police shift?'], 'clipboard');
  addWorkerNpc('Officer Sarah', 'Guard', 'guard_patrol', -63.8, -74.5, -0.35, 0x1d4ed8, 0x0f172a, 0x8d5524, 0x1e3a8a, ['Holding cells secure.', 'Drive safe in Huss Town!'], 'baton');

  // =========================================================================
  // 2. ACCESSIBLE CITY GENERAL HOSPITAL (x: 69, z: -73.5) — RECOVERY BEDS & DOCTORS
  // =========================================================================
  const hospGroup = new THREE.Group();
  hospGroup.position.set(69, -0.26, -73.5);
  const hospWall = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 });
  const hospRed = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65 });

  buildAccessibleShell(hospGroup, 20, 10.5, 14, 6.4, hospWall, 0xe2e8f0, hospWall);

  // Reception Desk + 2 Sleepable Recovery Beds with Vital Sign Monitors
  const recDesk = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 1.4), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 }));
  recDesk.position.set(0, 0.8, -4.4);
  hospGroup.add(recDesk);

  [-5.6, 5.6].forEach((bx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.58, 4.1), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.35 }));
    frame.position.set(bx, 0.54, -1.5);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, 3.85), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
    mattress.position.set(bx, 0.92, -1.5);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.2, 0.72), new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.8 }));
    pillow.position.set(bx, 1.14, -2.9);
    const vital = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.14), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    vital.position.set(bx, 2.0, -3.7);
    hospGroup.add(frame, mattress, pillow, vital);
    hospitalBeds.push(new THREE.Vector3(69 + bx, 0.85, -75.0));
  });

  const erCanopy = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.65, 4.5), hospRed);
  erCanopy.position.set(0, 4.6, 8.6);
  hospGroup.add(erCanopy);
  [-4.2, 4.2].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 4.6, 10), hospWall);
    col.position.set(px, 2.3, 10.4);
    hospGroup.add(col);
  });

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 0.3), hospRed);
  crossV.position.set(0, 8.2, 7.12);
  hospGroup.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 0.3), hospRed);
  crossH.position.set(0, 8.2, 7.12);
  hospGroup.add(crossH);

  addSignBoard(hospGroup, 'CITY HOSPITAL', 'OPEN · HEAL & RECOVERY BEDS', '#ef4444', 11.5, 2.2, 0, 5.8, 7.15, maxAnisotropy);
  districtGroup.add(hospGroup);

  addWorkerNpc('Dr. Maya', 'Surgeon', 'check_patient', 65.8, -75.0, -1.4, 0xf8fafc, 0x0ea5e9, 0xc68642, null, ['Rest on a bed to heal!', 'Vitals looking strong!', 'Stay hydrated out there!'], 'clipboard');
  addWorkerNpc('Nurse Leo', 'ER Triage', 'type_desk', 69.0, -78.9, 0, 0x0ea5e9, 0x0369a1, 0xf1c27d, null, ['Welcome to City Hospital!', 'Free checkups inside!'], 'none');

  // =========================================================================
  // 3. ACCESSIBLE HUSS MOTORS DEALERSHIP (x: -27, z: -74) — WALK-IN SHOWROOM
  // =========================================================================
  const dealerGroup = new THREE.Group();
  dealerGroup.position.set(-27, -0.26, -74);
  const dealerWallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 });
  const dealerRoofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.6 });

  buildAccessibleShell(dealerGroup, 22, 7.4, 15, 10.5, dealerWallMat, 0x1e293b, dealerRoofMat);

  // Sales desk inside dealership
  const salesDesk = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.1, 1.4), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 }));
  salesDesk.position.set(-6.5, 0.8, -3.8);
  dealerGroup.add(salesDesk);

  // Rotating showroom luxury supercar pedestal right inside the showroom!
  const turntable = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.5, 0.32, 20),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55 })
  );
  turntable.position.set(1.2, 0.36, -0.5);
  dealerGroup.add(turntable);

  const showroomCar = new THREE.Group();
  showroomCar.position.set(1.2, 0.54, -0.5);
  const scMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.85, roughness: 0.14 });
  const scBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.58, 4.2), scMat);
  scBody.position.y = 0.46;
  showroomCar.add(scBody);
  const scCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.5, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.8 })
  );
  scCab.position.set(0, 0.92, -0.15);
  showroomCar.add(scCab);
  const scGrille = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.54, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 })
  );
  scGrille.position.set(0, 0.56, 2.12);
  showroomCar.add(scGrille);
  dealerGroup.add(showroomCar);

  addSignBoard(dealerGroup, 'HUSS MOTORS', 'BMW · FORD · TOYOTA · BENZ · RR', '#eab308', 15.5, 2.5, 0, 8.9, 7.6, maxAnisotropy);
  districtGroup.add(dealerGroup);

  addWorkerNpc('Marcus', 'Car Sales', 'sell_car', -33.4, -79.0, 0.4, 0x111827, 0x0f172a, 0x8d5524, null, ['Check out the Rolls-Royce!', 'BMW M4 & G63 in stock!', 'Test drive any car outside!'], 'clipboard');
  addWorkerNpc('Jay', 'Detailer', 'wrench_fix', -22.2, -74.5, -1.2, 0xeab308, 0x1e293b, 0xf1c27d, 0x0f172a, ['Waxing the Supra MK5!', 'Fresh showroom shine!'], 'none');

  // =========================================================================
  // 4. ACCESSIBLE HUSS NATIONAL BANK & VAULT (x: 27, z: -74)
  // =========================================================================
  const bankGroup = new THREE.Group();
  bankGroup.position.set(27, -0.26, -74);
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 });

  buildAccessibleShell(bankGroup, 20, 8.4, 13, 6.4, marbleMat, 0xcbd5e1, goldMat);

  // Marble Teller Counter + Giant Round Steel Bank Vault Door on Back Wall!
  const tellerDesk = new THREE.Mesh(new THREE.BoxGeometry(8.5, 1.2, 1.4), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 }));
  tellerDesk.position.set(-3.2, 0.84, -2.0);
  bankGroup.add(tellerDesk);

  const vaultDoor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.15, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.22 })
  );
  vaultDoor.rotation.x = Math.PI / 2;
  vaultDoor.position.set(5.2, 2.4, -5.8);
  bankGroup.add(vaultDoor);
  const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.1, 8, 16), goldMat);
  vaultWheel.position.set(5.2, 2.4, -5.52);
  bankGroup.add(vaultWheel);

  [-7.5, -4.5, 4.5, 7.5].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 8.2, 12), marbleMat);
    col.position.set(cx, 4.1, 6.8);
    col.castShadow = true;
    bankGroup.add(col);
  });

  addSignBoard(bankGroup, 'HUSS BANK', 'OPEN · VAULT · ATM · TRANSFERS', '#22c55e', 13.5, 2.4, 0, 6.4, 7.1, maxAnisotropy);
  districtGroup.add(bankGroup);

  addWorkerNpc('Teller Chloe', 'Banker', 'count_cash', 23.8, -77.4, 0, 0x16a34a, 0x0f172a, 0xf1c27d, null, ['Deposit coins safely here!', 'Vault balance looking rich!', 'Need a bank transfer?'], 'cash');
  addWorkerNpc('Guard Devon', 'Vault Guard', 'guard_patrol', 32.2, -77.8, -0.4, 0x0f172a, 0x1e293b, 0x5c3818, 0x0f172a, ['Vault is 100% locked down.', 'Keep hands visible!'], 'baton');

  // 2 glowing 3D ATMs (outside Huss Bank & near Home Studio street corner)
  const atm1 = createAtmKiosk(21, -65.5, 0);
  const atm2 = createAtmKiosk(5.2, -5.8, 0);
  districtGroup.add(atm1, atm2);
  atmKiosks.push(new THREE.Vector3(21, 0, -65.5), new THREE.Vector3(5.2, 0, -5.8));

  // =========================================================================
  // 5. ACCESSIBLE HUSS MALL & BISTRO (x: 0, z: -104) — GRILL & FOOD COURT
  // =========================================================================
  const mallGroup = new THREE.Group();
  mallGroup.position.set(0, -0.26, -104);
  const mallWallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.3 });
  const mallRoofMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.35, metalness: 0.4 });

  buildAccessibleShell(mallGroup, 30, 10.5, 14, 9.6, mallWallMat, 0xe2e8f0, mallRoofMat);

  // Sizzling Bistro Grill Counter & Food Display inside Huss Mall!
  const bistroCounter = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 1.2, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 })
  );
  bistroCounter.position.set(-4.5, 0.84, -3.2);
  mallGroup.add(bistroCounter);
  const grillPlate = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.2, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 })
  );
  grillPlate.position.set(-6.5, 1.5, -3.2);
  mallGroup.add(grillPlate);
  // Boutique display racks on East wing
  [5.5, 9.5].forEach((rx) => {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.2, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.45 })
    );
    rack.position.set(rx, 1.35, -3.4);
    mallGroup.add(rack);
  });

  // Huss Bistro patio umbrella tables neatly on the sidewalk (north of Uptown Loop)
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const umbMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.6 });
  [-10.2, -6.8, 6.8, 10.2].forEach((tx) => {
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 12), tableMat);
    tbl.position.set(tx, 1.0, 7.6);
    mallGroup.add(tbl);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), tableMat);
    pole.position.set(tx, 1.4, 7.6);
    mallGroup.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.72, 10), umbMat);
    umb.position.set(tx, 2.95, 7.6);
    mallGroup.add(umb);
  });

  addSignBoard(mallGroup, 'HUSS MALL & BISTRO', 'OPEN · FRESH BURGERS & SHOPS', '#a855f7', 16.5, 2.6, 0, 9.0, 7.25, maxAnisotropy);
  districtGroup.add(mallGroup);

  addWorkerNpc('Chef Rico', 'Head Chef', 'cook_grill', -6.5, -108.6, 0, 0xffffff, 0x111827, 0xc68642, 0xffffff, ['Hot Huss Burgers ready!', 'Order up! Fresh off grill!', 'Grab a bite inside!'], 'spatula');
  addWorkerNpc('Barista Nia', 'Bistro Host', 'serve_bar', -1.8, -108.6, 0, 0xec4899, 0x1e293b, 0x8d5524, null, ['Welcome to Huss Bistro!', 'Try our Power Bowls!'], 'none');

  // =========================================================================
  // 6. ACCESSIBLE FIRE STATION 01 (x: -58, z: -104) — PARKED FIRE ENGINE & CREW
  // =========================================================================
  const fireGroup = new THREE.Group();
  fireGroup.position.set(-58, -0.26, -104);
  const brickRed = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 });
  const bayRoof = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 });

  buildAccessibleShell(fireGroup, 18, 7.8, 12, 8.8, brickRed, 0x475569, bayRoof);

  // Detailed 3D Red Fire Engine parked inside Station Bay!
  const truck = new THREE.Group();
  truck.position.set(-2.5, 0.28, -1.2);
  const ftRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.4 });
  const ftBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.1, 6.4), ftRed);
  ftBody.position.y = 1.35;
  ftBody.castShadow = true;
  const ftLadder = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.32, 5.8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 })
  );
  ftLadder.position.set(0, 2.6, -0.3);
  const ftSiren = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.35), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  ftSiren.position.set(0, 2.55, 2.5);
  truck.add(ftBody, ftLadder, ftSiren);
  fireGroup.add(truck);

  // Brass Fire Pole
  const firePole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 7.2, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18 })
  );
  firePole.position.set(6.2, 3.8, -2.5);
  fireGroup.add(firePole);

  addSignBoard(fireGroup, 'FIRE STATION 01', 'OPEN · ENGINE 01 & RESCUE', '#f97316', 13, 2.2, 0, 6.4, 6.2, maxAnisotropy);
  districtGroup.add(fireGroup);

  addWorkerNpc('Chief Cole', 'Fire Chief', 'inspect_truck', -56.0, -103.8, -1.2, 0xb91c1c, 0x111827, 0xf1c27d, 0xfacc15, ['Engine 01 fueled & ready!', 'Check the fire hoses!'], 'wrench');
  addWorkerNpc('Firefighter Ana', 'Rescue', 'guard_patrol', -52.8, -106.2, -0.4, 0xdc2626, 0x111827, 0xc68642, 0xdc2626, ['Always ready for alarms!', 'Stay fire-safe!'], 'clipboard');

  // =========================================================================
  // 7. ACCESSIBLE HUSS HIGH SCHOOL (x: 58, z: -104) — CLASSROOM & TEACHER
  // =========================================================================
  const schoolGroup = new THREE.Group();
  schoolGroup.position.set(58, -0.26, -104);
  const schoolWall = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.68 });
  const schoolTrim = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });

  buildAccessibleShell(schoolGroup, 22, 7.6, 12, 6.4, schoolWall, 0xfef3c7, schoolTrim);

  // Classroom Chalkboard & Student Desks inside High School!
  const chalkboard = new THREE.Mesh(
    new THREE.BoxGeometry(8.5, 2.6, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.85 })
  );
  chalkboard.position.set(0, 2.8, -5.25);
  schoolGroup.add(chalkboard);

  [-4.2, 0, 4.2].forEach((dx) => {
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.95, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 })
    );
    desk.position.set(dx, 0.72, -1.0);
    schoolGroup.add(desk);
  });

  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 4.4), schoolTrim);
  clockTower.position.set(0, 10.4, 3.6);
  clockTower.castShadow = true;
  schoolGroup.add(clockTower);

  const clockFace = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.2, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 11.1, 5.88);
  schoolGroup.add(clockFace);

  addSignBoard(schoolGroup, 'HUSS HIGH SCHOOL', 'OPEN · CLASSROOMS & CAMPUS', '#06b6d4', 13.5, 2.2, 0, 5.8, 6.25, maxAnisotropy);
  districtGroup.add(schoolGroup);

  addWorkerNpc('Ms. Kim', 'Teacher', 'teach_board', 58.0, -108.2, 0, 0x06b6d4, 0x1e293b, 0xf1c27d, null, ['Class is in session!', 'Today: City Economics 101!', 'Great question, student!'], 'clipboard');
  addWorkerNpc('Student Kai', 'Senior', 'type_desk', 53.8, -104.2, Math.PI, 0xf59e0b, 0x334155, 0xc68642, null, ['Studying for finals!', 'Meet at Huss Bistro later?'], 'none');

  // =========================================================================
  // 8. HUSS FUEL & MECHANIC GARAGE (x: -64, z: -52) + EAST EXPRESS GAS (x: 64, z: 0)
  // =========================================================================
  const buildDriveThroughGasStation = (
    cx: number,
    cz: number,
    title: string,
    subtitle: string,
    canopyHex: number,
    canopyEmissiveHex: number
  ) => {
    const gasGroup = new THREE.Group();
    gasGroup.position.set(cx, -0.26, cz);
    const canopyMat = new THREE.MeshStandardMaterial({
      color: canopyHex,
      emissive: canopyEmissiveHex,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });

    const gasPad = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 13), plazaMat);
    gasPad.position.y = 0.1;
    gasPad.receiveShadow = true;
    gasGroup.add(gasPad);

    // Glowing emerald drive-in FUEL BAY lane strips (front & back of pumps)
    const bayGlowMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72 });
    const bayOutlineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    [-3.6, 3.6].forEach((bz) => {
      const bayPad = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.04, 2.8), bayGlowMat);
      bayPad.position.set(0, 0.21, bz);
      gasGroup.add(bayPad);
      [-1.4, 1.4].forEach((edgeZ) => {
        const line = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.05, 0.12), bayOutlineMat);
        line.position.set(0, 0.22, bz + edgeZ);
        gasGroup.add(line);
      });
    });

    const gasCanopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.9, 10.5), canopyMat);
    gasCanopy.position.y = 5.4;
    gasCanopy.castShadow = true;
    gasGroup.add(gasCanopy);

    // White neon underside canopy strips for visibility day & night
    const underLightMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    [-3.2, 3.2].forEach((lz) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.08, 0.32), underLightMat);
      strip.position.set(0, 4.92, lz);
      gasGroup.add(strip);
    });

    [
      [-6.2, -3.9],
      [6.2, -3.9],
      [-6.2, 3.9],
      [6.2, 3.9],
    ].forEach(([px, pz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.4, 0.65), pillarMat);
      p.position.set(px, 2.7, pz);
      gasGroup.add(p);
    });

    // Raised concrete pump island + 3 double-sided fuel dispensers with hoses & nozzles
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.26, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 })
    );
    island.position.set(0, 0.24, 0);
    gasGroup.add(island);

    const pumpMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 });
    const pumpAccentMat = new THREE.MeshStandardMaterial({ color: canopyHex, roughness: 0.35 });
    const pumpScreen = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const hoseMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 });
    [-3.5, 0, 3.5].forEach((px) => {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.25, 0.82), pumpMat);
      pump.position.set(px, 1.32, 0);
      pump.castShadow = true;
      gasGroup.add(pump);
      const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.88), pumpAccentMat);
      topCap.position.set(px, 2.48, 0);
      gasGroup.add(topCap);
      [-0.42, 0.42].forEach((sz) => {
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.46), pumpScreen);
        scr.position.set(px, 1.72, sz);
        if (sz < 0) scr.rotation.y = Math.PI;
        gasGroup.add(scr);
      });
      // Hanging rubber fuel hose + red nozzle handle on pump side
      const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.15, 6), hoseMat);
      hose.position.set(px + 0.58, 1.35, 0.18);
      hose.rotation.z = 0.12;
      gasGroup.add(hose);
      const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.14), nozzleMat);
      nozzle.position.set(px + 0.58, 1.82, 0.2);
      gasGroup.add(nozzle);
    });

    // Tall illuminated gas price pylon beside the road
    const pylonPole = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.2, 0.45), pillarMat);
    pylonPole.position.set(-8.4, 3.1, 4.8);
    gasGroup.add(pylonPole);
    addSignBoard(gasGroup, 'GAS OPEN', 'REGULAR · NITRO · REPAIR', '#34d399', 4.6, 1.8, -8.4, 5.8, 5.1, maxAnisotropy);

    addSignBoard(gasGroup, title, subtitle, '#fb923c', 12.8, 2.1, 0, 6.45, 5.35, maxAnisotropy);
    districtGroup.add(gasGroup);
  };

  // West Main Flagship Gas & Mechanic Station (clean inside SW block x: -86..-52, z: -6.4..+7.9)
  buildDriveThroughGasStation(-69, 0.7, 'HUSS FUEL', 'DRIVE-IN GAS · NITRO · MECHANIC BAY', 0xf97316, 0xc2410c);
  addWorkerNpc('Mechanic Trey', 'Auto Tech', 'wrench_fix', -63.2, 0.7, -0.9, 0xf97316, 0x1e293b, 0x8d5524, 0x0f172a, ['Pull into the green fuel bay!', 'Need a full tank or tune-up?', 'Refuel right at the pump!'], 'wrench');

  // East Main Blvd Express Gas Station (clean inside SE block x: +52..+86, z: -6.4..+7.9)
  buildDriveThroughGasStation(69, 0.7, 'HUSS EXPRESS GAS', '24/7 DRIVE-IN REFUEL · FULL TANK', 0x0ea5e9, 0x0369a1);
  addWorkerNpc('Attendant Sam', 'Fuel Clerk', 'sell_car', 63.2, 0.7, -1.2, 0x0284c7, 0x1e293b, 0xf1c27d, 0xf59e0b, ['Pull right up to refuel!', 'Tank low? Tap Refuel at the pump!', 'Fastest gas in HUSS TOWN!'], 'none');

  // =========================================================================
  // 9. GOLDEN BEACH, SHIMMERING OCEAN, WOODEN PIER & SECRET VAULT (z: 16..80)
  // =========================================================================
  const sandMesh = new THREE.Mesh(
    new THREE.BoxGeometry(220, 0.28, 26),
    new THREE.MeshStandardMaterial({ color: 0xe7c98f, roughness: 0.92 })
  );
  sandMesh.position.set(0, -0.34, 27);
  sandMesh.receiveShadow = true;
  districtGroup.add(sandMesh);

  const oceanMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 62),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      roughness: 0.16,
      metalness: 0.45,
      transparent: true,
      opacity: 0.88,
    })
  );
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(0, -0.25, 62);
  districtGroup.add(oceanMesh);

  // Wooden Boardwalk Pier at x = 34, z = 19..38
  const pierMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82 });
  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 20), pierMat);
  pierDeck.position.set(34, -0.22, 28.5);
  pierDeck.receiveShadow = true;
  districtGroup.add(pierDeck);

  for (let pz = 20; pz <= 37; pz += 4.2) {
    [-2.5, 2.5].forEach((ox) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.35, 8), pierMat);
      post.position.set(34 + ox, 0.25, pz);
      districtGroup.add(post);
    });
  }

  // Hidden Golden Swisha Vault Crate at end of Golden Beach Pier! (34, 0.35, 36.5)
  const secretCrate = new THREE.Group();
  secretCrate.position.set(34, 0.35, 36.5);
  const crateBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.95, 1.15),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      metalness: 0.88,
      roughness: 0.18,
    })
  );
  crateBox.castShadow = true;
  secretCrate.add(crateBox);
  const crateRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.08, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  crateRing.rotation.x = Math.PI / 2;
  crateRing.position.y = -0.35;
  secretCrate.add(crateRing);
  districtGroup.add(secretCrate);

  // Palm trees & beach umbrellas along Golden Beach
  [-62, -16, 12, 24, 46, 68].forEach((px, i) => {
    districtGroup.add(createPalmTree(px, 20 + (i % 2) * 5, 0.92 + (i % 3) * 0.12));
  });

  // =========================================================================
  // 10. BUYABLE LUXURY HOMES WITH SWIMMING POOLS & GARAGES
  // =========================================================================
  const buildLuxuryProperty = (
    x: number,
    z: number,
    title: string,
    accentHex: string,
    wallColor: number,
    scale = 1
  ) => {
    const g = new THREE.Group();
    g.position.set(x, -0.26, z);
    g.scale.setScalar(scale);

    const wMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.38 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.12 });

    const house = new THREE.Mesh(new THREE.BoxGeometry(13.5, 6.2, 9.5), wMat);
    house.position.set(-1.5, 3.1, 0);
    house.castShadow = true;
    g.add(house);

    const balcony = new THREE.Mesh(new THREE.BoxGeometry(11, 3.2, 1.2), glassMat);
    balcony.position.set(-1.5, 4.4, 4.4);
    g.add(balcony);

    // Attached Garage
    const garage = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 3.8, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 })
    );
    garage.position.set(7.4, 1.9, 0.5);
    garage.castShadow = true;
    g.add(garage);
    const gDoor = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.8, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.4 })
    );
    gDoor.position.set(7.4, 1.45, 4.35);
    g.add(gDoor);

    // Swimming Pool with turquoise shimmering water!
    const poolRim = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.36, 4.8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    poolRim.position.set(-2.2, 0.18, 7.8);
    g.add(poolRim);
    const poolWater = new THREE.Mesh(
      new THREE.BoxGeometry(7.3, 0.28, 3.9),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.55,
        roughness: 0.12,
        metalness: 0.3,
      })
    );
    poolWater.position.set(-2.2, 0.25, 7.8);
    g.add(poolWater);
    poolWaters.push(poolWater);

    addSignBoard(g, title, 'POOL · GARAGE · PARTY DECK', accentHex, 10.5, 1.9, -1.5, 7.3, 4.85, maxAnisotropy);
    districtGroup.add(g);
  };

  buildLuxuryProperty(-36, 25, 'SUNSET BEACH VILLA', '#14b8a6', 0xf8fafc, 0.95);
  buildLuxuryProperty(84, -105, 'HUSS HILLS MANSION', '#fbbf24', 0x1e293b, 1.04);

  // =========================================================================
  // 11. ANIMATED TRAFFIC LIGHTS ON THE 4 SIDEWALK CORNERS OF MAJOR INTERSECTIONS
  // =========================================================================
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

  [
    [-52.6, -17.0, 0],
    [41.4, -17.0, 0],
    [-52.6, -61.6, 1.5],
    [41.4, -61.6, 1.5],
  ].forEach(([tx, tz, offset]) => {
    const tlGroup = new THREE.Group();
    tlGroup.position.set(tx, -0.26, tz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 8), poleMat);
    pole.position.y = 3.1;
    tlGroup.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.18), poleMat);
    arm.position.set(1.4, 5.9, 0);
    tlGroup.add(arm);

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.65, 0.52), boxMat);
    housing.position.set(2.5, 5.2, 0);
    tlGroup.add(housing);

    const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0x422006 });
    const greenMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

    const rLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), redMat);
    rLamp.position.set(2.5, 5.65, 0.28);
    const yLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), yellowMat);
    yLamp.position.set(2.5, 5.2, 0.28);
    const gLamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), greenMat);
    gLamp.position.set(2.5, 4.75, 0.28);

    tlGroup.add(rLamp, yLamp, gLamp);
    trafficLights.push({ redMat, yellowMat, greenMat, phaseOffset: offset });
    districtGroup.add(tlGroup);
  });

  // =========================================================================
  // 12. 3 REAL-WORLD INSPIRED SERVICE / SPORT VEHICLES
  // =========================================================================
  const extraVehicles: DrivableCarRig[] = [
    createDrivableMotorcycle(
      'BMW S1000RR',
      0xe11d48,
      0xfbbf24,
      -22,
      -64.0,
      Math.PI * 0.5,
      existingCarCount,
      clickableTargets
    ),
    createServiceCar(
      'Toyota Camry Taxi',
      'taxi',
      9,
      -64.0,
      -Math.PI * 0.5,
      existingCarCount + 1,
      clickableTargets,
      policeLightBars
    ),
    createServiceCar(
      'Ford Explorer PD Interceptor',
      'police',
      -69,
      -64.0,
      Math.PI * 0.5,
      existingCarCount + 2,
      clickableTargets,
      policeLightBars
    ),
  ];
  for (const v of extraVehicles) {
    districtGroup.add(v.root);
  }

  // =========================================================================
  // 13. 18 INTERACTIVE 3D WORLD PICKUPS & CARRYABLE PROPS ACROSS HUSS TOWN
  // =========================================================================
  const pickupSpecs: Array<{
    id: string;
    kind: WorldPickupKind;
    label: string;
    carryable: boolean;
    x: number;
    z: number;
    value: number;
  }> = [
    { id: 'pk_cash_1', kind: 'cash', label: 'Cash Stack (+55)', carryable: false, x: 9.2, z: 3.4, value: 55 },
    { id: 'pk_cash_2', kind: 'cash', label: 'Cash Stack (+60)', carryable: false, x: -16.0, z: -20.5, value: 60 },
    { id: 'pk_cash_3', kind: 'cash', label: 'Cash Stack (+65)', carryable: false, x: 16.0, z: -20.5, value: 65 },
    { id: 'pk_cash_4', kind: 'cash', label: 'Bank Cash Bundle (+75)', carryable: false, x: 27.0, z: -71.0, value: 75 },
    { id: 'pk_brief_1', kind: 'briefcase', label: 'Golden Briefcase (+125)', carryable: false, x: 0.0, z: -64.0, value: 125 },
    { id: 'pk_brief_2', kind: 'briefcase', label: 'Beach Gold Case (+140)', carryable: false, x: 14.0, z: 26.5, value: 140 },
    { id: 'pk_burger_1', kind: 'burger', label: 'Hot Huss Burger', carryable: false, x: -3.5, z: -98.0, value: 45 },
    { id: 'pk_burger_2', kind: 'burger', label: 'Street Burger', carryable: false, x: 24.0, z: 21.5, value: 45 },
    { id: 'pk_burger_3', kind: 'burger', label: 'Snack Burger', carryable: false, x: -4.2, z: -4.0, value: 45 },
    { id: 'pk_med_1', kind: 'medkit', label: 'Hospital Medkit (+50 HP)', carryable: false, x: 69.0, z: -71.5, value: 50 },
    { id: 'pk_med_2', kind: 'medkit', label: 'Fire Rescue Medkit', carryable: false, x: -55.0, z: -99.5, value: 50 },
    { id: 'pk_gas_1', kind: 'gas_can', label: 'Nitro Gas Can', carryable: false, x: -69.0, z: 4.5, value: 65 },
    { id: 'pk_gas_2', kind: 'gas_can', label: 'Spare Gas Can', carryable: false, x: 15.5, z: -2.0, value: 65 },
    { id: 'pk_ball', kind: 'basketball', label: 'Basketball', carryable: true, x: 0.0, z: 26.0, value: 0 },
    { id: 'pk_boombox', kind: 'boombox', label: 'Beach Boombox', carryable: true, x: 29.0, z: 24.0, value: 0 },
    { id: 'pk_trophy', kind: 'trophy', label: 'Golden Huss Trophy', carryable: true, x: 0.0, z: -101.0, value: 0 },
    { id: 'pk_toolbox', kind: 'toolbox', label: 'Mechanic Toolbox', carryable: true, x: -63.0, z: 4.0, value: 0 },
    { id: 'pk_cash_5', kind: 'cash', label: 'Pier Bonus Cash (+70)', carryable: false, x: 34.0, z: 28.0, value: 70 },
  ];

  const cashGreenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.35, roughness: 0.4 });
  const goldCaseMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 });
  const medWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const redCrossMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const gasRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
  const ringGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.7 });

  pickupSpecs.forEach((spec) => {
    const g = new THREE.Group();
    g.position.set(spec.x, 0.55, spec.z);

    if (spec.kind === 'cash') {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.36), cashGreenMat);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.38), goldCaseMat);
      g.add(stack, band);
    } else if (spec.kind === 'briefcase') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.28), goldCaseMat);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), new THREE.MeshStandardMaterial({ color: 0x111827 }));
      handle.position.y = 0.3;
      g.add(box, handle);
    } else if (spec.kind === 'burger') {
      const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 12), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 }));
      const meat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 12), new THREE.MeshStandardMaterial({ color: 0x5c2d16 }));
      g.add(bun, meat);
    } else if (spec.kind === 'medkit') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.32), medWhiteMat);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.35), redCrossMat);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.35), redCrossMat);
      g.add(box, c1, c2);
    } else if (spec.kind === 'gas_can') {
      const can = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), gasRedMat);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.28, 8), goldCaseMat);
      nozzle.position.set(0.16, 0.38, 0);
      nozzle.rotation.z = -0.4;
      g.add(can, nozzle);
    } else if (spec.kind === 'basketball') {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 }));
      g.add(ball);
    } else if (spec.kind === 'boombox') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.42, 0.3), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 }));
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.32), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      g.add(body, spk);
    } else if (spec.kind === 'trophy') {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.48, 12), goldCaseMat);
      g.add(cup);
    } else {
      const tb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.34), gasRedMat);
      g.add(tb);
    }

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 6, 16), ringGlowMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.45;
    g.add(halo);

    districtGroup.add(g);
    worldPickups.push({
      id: spec.id,
      kind: spec.kind,
      label: spec.label,
      carryable: spec.carryable,
      root: g,
      worldPos: new THREE.Vector3(spec.x, 0, spec.z),
      baseY: 0.55,
      active: true,
      respawnTimer: 0,
      value: spec.value,
    });
  });

  // =========================================================================
  // 14. 3D GPS / JOB MISSION WAYPOINT BEACON & LIVE CITY EVENT BEACON
  // =========================================================================
  const missionBeacon = new THREE.Group();
  missionBeacon.visible = false;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.95, 28, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 14;
  missionBeacon.add(beam);

  const missionRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.16, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  missionRing.rotation.x = Math.PI / 2;
  missionRing.position.y = 0.22;
  missionBeacon.add(missionRing);
  districtGroup.add(missionBeacon);

  const eventBeacon = new THREE.Group();
  eventBeacon.visible = false;
  const evBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 1.15, 32, 12, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  evBeam.position.y = 16;
  eventBeacon.add(evBeam);
  const eventRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.18, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  eventRing.rotation.x = Math.PI / 2;
  eventRing.position.y = 0.26;
  eventBeacon.add(eventRing);
  districtGroup.add(eventBeacon);

  // =========================================================================
  // 15. DYNAMIC 3D WEATHER RAIN SYSTEM (420 FALLING RAIN DROPS)
  // =========================================================================
  const rainCount = 420;
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 76;
    rainPositions[i * 3 + 1] = Math.random() * 26;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 76;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xbae6fd,
    size: 0.24,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.visible = false;
  rainPoints.frustumCulled = false;
  districtGroup.add(rainPoints);

  return {
    districtGroup,
    extraVehicles,
    refs: {
      showroomCar,
      trafficLights,
      policeLightBars,
      oceanMesh,
      poolWaters,
      secretCrate,
      missionBeacon,
      missionRing,
      eventBeacon,
      eventRing,
      rainPoints,
      rainPositions,
      atmKiosks,
      hospitalBeds,
      workers,
      worldPickups,
    },
  };
}
