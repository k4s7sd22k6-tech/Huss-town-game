export type JobId =
  | 'police'
  | 'doctor'
  | 'taxi'
  | 'mechanic'
  | 'delivery'
  | 'restaurant'
  | 'business'
  | 'firefighter';

export type WeatherMode = 'clear' | 'rain' | 'fog';

export type EmoteId = 'none' | 'dance' | 'wave' | 'cheer' | 'salute' | 'flex' | 'rest';

export type PropertyId = 'home_loft' | 'downtown_apt' | 'beach_villa' | 'swisha_mansion';

export type DecorThemeId = 'classic' | 'neon_studio' | 'gold_luxury' | 'tropical_resort';

export type VehicleId =
  | 'swisha_gt'
  | 'streetbike'
  | 'city_taxi'
  | 'police_cruiser'
  | 'pregame_cruiser'
  | 'cybersuv'
  | 'delivery_van'
  | 'apex_hyper';

export type InventoryItemId =
  | 'swisha_burger'
  | 'street_tacos'
  | 'energy_bowl'
  | 'spring_water'
  | 'gas_can';

export interface CityPoi {
  id: string;
  name: string;
  district: string;
  x: number;
  z: number;
  color: string;
  shortTag: string;
  description: string;
}

export const CITY_POIS: CityPoi[] = [
  {
    id: 'home',
    name: 'Home Studio Loft',
    district: 'South Central',
    x: 0,
    z: 0,
    color: '#10b981',
    shortTag: 'HOME',
    description: 'Your starter locked-in studio desk, wardrobe & bed',
  },
  {
    id: 'pregame',
    name: 'Pregame Nightclub',
    district: 'West Entertainment',
    x: -27,
    z: -35,
    color: '#f43f5e',
    shortTag: 'PRE',
    description: 'Indoor nightclub, DJ deck, red cup bar & club brawls',
  },
  {
    id: 'ama2kfest',
    name: 'Ama2k Super-Club',
    district: 'East Entertainment',
    x: 27,
    z: -36.5,
    color: '#f59e0b',
    shortTag: 'AMA2K',
    description: 'Massive Amapiano super-club, VIP bar & main stage',
  },
  {
    id: 'police_hq',
    name: 'Huss Town Police HQ',
    district: 'Civic West',
    x: -69,
    z: -73.5,
    color: '#3b82f6',
    shortTag: 'PD',
    description: 'Police station, dispatch desk & patrol cruisers',
  },
  {
    id: 'hospital',
    name: 'City General Hospital',
    district: 'Civic East',
    x: 69,
    z: -73.5,
    color: '#ef4444',
    shortTag: 'HOSP',
    description: 'Emergency center, medical heal & doctor shifts',
  },
  {
    id: 'fire_station',
    name: 'Fire Station 01',
    district: 'North Civic',
    x: -58,
    z: -104,
    color: '#f97316',
    shortTag: 'FIRE',
    description: 'Firefighter headquarters & rescue dispatch',
  },
  {
    id: 'dealership',
    name: 'Huss Motors Dealership',
    district: 'Downtown Plaza',
    x: -27,
    z: -74,
    color: '#eab308',
    shortTag: 'CARS',
    description: 'Buy supercars, motorcycles & customize neon paint',
  },
  {
    id: 'bank',
    name: 'Huss National Bank',
    district: 'Downtown Financial',
    x: 27,
    z: -74,
    color: '#22c55e',
    shortTag: 'BANK',
    description: 'Deposit coins, withdraw cash & secure crew transfers',
  },
  {
    id: 'mall_bistro',
    name: 'Huss Mall & Bistro',
    district: 'Uptown Mall',
    x: 0,
    z: -104,
    color: '#a855f7',
    shortTag: 'MALL',
    description: 'Shopping gallery, restaurant meals & business hub',
  },
  {
    id: 'school',
    name: 'Huss High School',
    district: 'North East',
    x: 58,
    z: -104,
    color: '#06b6d4',
    shortTag: 'SCHL',
    description: 'Modern city campus, courtyard & clock tower',
  },
  {
    id: 'gas_station',
    name: 'Huss Fuel & Mechanic',
    district: 'South West',
    x: -69,
    z: 0.7,
    color: '#fb923c',
    shortTag: 'FUEL',
    description: 'Drive-in gas pumps to refuel cars & mechanic repair bay',
  },
  {
    id: 'gas_station_east',
    name: 'Huss Express Gas',
    district: 'South East',
    x: 69,
    z: 0.7,
    color: '#f97316',
    shortTag: 'GAS',
    description: '24/7 East Main drive-through gas station & nitro pumps',
  },
  {
    id: 'beach_pier',
    name: 'Golden Beach & Pier',
    district: 'South Coast',
    x: 34,
    z: 22,
    color: '#38bdf8',
    shortTag: 'BEACH',
    description: 'Sandy beach, turquoise ocean, palms & secret pier crate',
  },
  {
    id: 'beach_villa',
    name: 'Sunset Beach Villa',
    district: 'Coastal Homes',
    x: -36,
    z: 25,
    color: '#14b8a6',
    shortTag: 'VILLA',
    description: 'Buyable beachfront villa with private pool & garage',
  },
  {
    id: 'swisha_mansion',
    name: 'Huss Hills Mansion',
    district: 'North Estates',
    x: 84,
    z: -105,
    color: '#fbbf24',
    shortTag: 'VIP',
    description: 'Luxury estate with swimming pool, garage & party deck',
  },
];

export interface JobMissionTemplate {
  title: string;
  targetPoiId: string;
  rewardCoins: number;
  xpGain: number;
  summary: string;
}

export interface JobDef {
  id: JobId;
  title: string;
  department: string;
  baseSalary: number;
  badgeColor: string;
  description: string;
  missions: JobMissionTemplate[];
}

export const JOB_CATALOG: JobDef[] = [
  {
    id: 'police',
    title: 'Police Officer',
    department: 'Huss Town PD',
    baseSalary: 110,
    badgeColor: '#3b82f6',
    description: 'Patrol downtown, respond to club disturbances & keep streets safe.',
    missions: [
      {
        title: 'Respond to Ama2k Club Disturbance',
        targetPoiId: 'ama2kfest',
        rewardCoins: 140,
        xpGain: 35,
        summary: 'Head to Ama2k Super-Club entrance to check in with security.',
      },
      {
        title: 'Patrol Huss National Bank',
        targetPoiId: 'bank',
        rewardCoins: 130,
        xpGain: 30,
        summary: 'Inspect the bank vault perimeter and verify ATM security.',
      },
      {
        title: 'Coastal Pier Night Watch',
        targetPoiId: 'beach_pier',
        rewardCoins: 150,
        xpGain: 40,
        summary: 'Sweep Golden Beach boardwalk and log your patrol.',
      },
    ],
  },
  {
    id: 'doctor',
    title: 'Doctor',
    department: 'City General Hospital',
    baseSalary: 125,
    badgeColor: '#ef4444',
    description: 'Respond to medical calls, deliver first aid & heal citizens.',
    missions: [
      {
        title: 'Club First-Aid Response',
        targetPoiId: 'pregame',
        rewardCoins: 145,
        xpGain: 35,
        summary: 'Deliver med-kit to Pregame Club after a wild club brawl.',
      },
      {
        title: 'Campus Health Check',
        targetPoiId: 'school',
        rewardCoins: 135,
        xpGain: 30,
        summary: 'Visit Huss High School nurse station with medical supplies.',
      },
      {
        title: 'Hospital Emergency Shift',
        targetPoiId: 'hospital',
        rewardCoins: 155,
        xpGain: 40,
        summary: 'Report to City General Hospital ER bay to complete shift.',
      },
    ],
  },
  {
    id: 'taxi',
    title: 'Taxi Driver',
    department: 'Huss Cab Co.',
    baseSalary: 95,
    badgeColor: '#eab308',
    description: 'Pick up passengers across districts and drop them off fast.',
    missions: [
      {
        title: 'Mall to Beach Express Fare',
        targetPoiId: 'beach_pier',
        rewardCoins: 120,
        xpGain: 30,
        summary: 'Drop off your VIP passenger at Golden Beach & Pier.',
      },
      {
        title: 'Ama2k Club VIP Drop-off',
        targetPoiId: 'ama2kfest',
        rewardCoins: 125,
        xpGain: 32,
        summary: 'Drive your party crew right up to Ama2k Super-Club.',
      },
      {
        title: 'Huss Mall Pickup',
        targetPoiId: 'mall_bistro',
        rewardCoins: 115,
        xpGain: 28,
        summary: 'Meet shoppers waiting outside Huss Mall entrance.',
      },
    ],
  },
  {
    id: 'mechanic',
    title: 'Mechanic',
    department: 'Huss Fuel & Garage',
    baseSalary: 105,
    badgeColor: '#f97316',
    description: 'Repair roadside breakdowns, tune engines & inspect dealership rides.',
    missions: [
      {
        title: 'Showroom Supercar Tune-Up',
        targetPoiId: 'dealership',
        rewardCoins: 135,
        xpGain: 34,
        summary: 'Calibrate turbochargers at Huss Motors Dealership.',
      },
      {
        title: 'Fuel Station Pit Inspection',
        targetPoiId: 'gas_station',
        rewardCoins: 125,
        xpGain: 30,
        summary: 'Service the hydraulic lift and fuel pumps at Huss Fuel.',
      },
      {
        title: 'Beach Villa Garage Call',
        targetPoiId: 'beach_villa',
        rewardCoins: 145,
        xpGain: 36,
        summary: 'Fix a stalled luxury coupe at Sunset Beach Villa.',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery Driver',
    department: 'Swisha Express',
    baseSalary: 90,
    badgeColor: '#14b8a6',
    description: 'Deliver hot meals and VIP packages around every neighborhood.',
    missions: [
      {
        title: 'Deliver Bistro Order to Home Block',
        targetPoiId: 'home',
        rewardCoins: 110,
        xpGain: 28,
        summary: 'Drop off a hot Huss Bistro package near South Central.',
      },
      {
        title: 'VIP Mansion Parcel Drop',
        targetPoiId: 'swisha_mansion',
        rewardCoins: 150,
        xpGain: 38,
        summary: 'Deliver express crates to Huss Hills Mansion gate.',
      },
      {
        title: 'Police Station Coffee Run',
        targetPoiId: 'police_hq',
        rewardCoins: 120,
        xpGain: 30,
        summary: 'Bring espresso boxes to Huss Town Police HQ.',
      },
    ],
  },
  {
    id: 'restaurant',
    title: 'Restaurant Worker',
    department: 'Huss Bistro',
    baseSalary: 95,
    badgeColor: '#ec4899',
    description: 'Serve hungry citizens, prep gourmet burgers & cater events.',
    missions: [
      {
        title: 'Bistro Dinner Rush Shift',
        targetPoiId: 'mall_bistro',
        rewardCoins: 120,
        xpGain: 30,
        summary: 'Check in at Huss Mall & Bistro to cook the dinner rush.',
      },
      {
        title: 'Cater Pregame Club Lounge',
        targetPoiId: 'pregame',
        rewardCoins: 135,
        xpGain: 34,
        summary: 'Deliver party platters to the Pregame Club lounge.',
      },
      {
        title: 'Beachfront Food Stand',
        targetPoiId: 'beach_pier',
        rewardCoins: 130,
        xpGain: 32,
        summary: 'Restock street tacos along Golden Beach boardwalk.',
      },
    ],
  },
  {
    id: 'business',
    title: 'Business Owner',
    department: 'Swisha Holdings',
    baseSalary: 145,
    badgeColor: '#fbbf24',
    description: 'Collect store revenues, close real estate deals & expand your empire.',
    missions: [
      {
        title: 'Collect Mall Retail Revenue',
        targetPoiId: 'mall_bistro',
        rewardCoins: 165,
        xpGain: 40,
        summary: 'Audit boutique earnings inside Huss Mall.',
      },
      {
        title: 'Deposit Profits at Huss Bank',
        targetPoiId: 'bank',
        rewardCoins: 155,
        xpGain: 36,
        summary: 'Meet the branch manager at Huss National Bank.',
      },
      {
        title: 'Inspect Dealership Fleet',
        targetPoiId: 'dealership',
        rewardCoins: 170,
        xpGain: 42,
        summary: 'Approve new exotic imports at Huss Motors.',
      },
    ],
  },
  {
    id: 'firefighter',
    title: 'Firefighter',
    department: 'Huss Town Fire Dept',
    baseSalary: 120,
    badgeColor: '#dc2626',
    description: 'Respond to fire alarms, run safety drills & protect the city.',
    missions: [
      {
        title: 'Fire Station Gear Check',
        targetPoiId: 'fire_station',
        rewardCoins: 135,
        xpGain: 32,
        summary: 'Inspect hoses and rescue truck at Fire Station 01.',
      },
      {
        title: 'School Fire Safety Drill',
        targetPoiId: 'school',
        rewardCoins: 140,
        xpGain: 35,
        summary: 'Verify alarm sprinklers at Huss High School.',
      },
      {
        title: 'Fuel Station Hazmat Check',
        targetPoiId: 'gas_station',
        rewardCoins: 155,
        xpGain: 40,
        summary: 'Clear safety sensors at Huss Fuel & Mechanic.',
      },
    ],
  },
];

export interface VehicleCatalogItem {
  id: VehicleId;
  name: string;
  category: 'Car' | 'Motorcycle' | 'Service' | 'Supercar';
  price: number;
  topSpeedMph: number;
  fuelCapacity: number;
  defaultColor: string;
  defaultGlow: string;
  engineCarIndex: number;
  description: string;
}

export const VEHICLE_CATALOG: VehicleCatalogItem[] = [
  {
    id: 'swisha_gt',
    name: 'BMW M4 Competition',
    category: 'Car',
    price: 0,
    topSpeedMph: 102,
    fuelCapacity: 100,
    defaultColor: '#f8fafc',
    defaultGlow: '#38bdf8',
    engineCarIndex: 0,
    description: 'Pearl white twin-turbo coupe with iconic kidney grille & carbon roof.',
  },
  {
    id: 'streetbike',
    name: 'BMW S1000RR',
    category: 'Motorcycle',
    price: 220,
    topSpeedMph: 118,
    fuelCapacity: 80,
    defaultColor: '#e11d48',
    defaultGlow: '#fbbf24',
    engineCarIndex: 6,
    description: 'Razor-sharp German superbike built for carving city boulevards.',
  },
  {
    id: 'city_taxi',
    name: 'Toyota Camry Taxi',
    category: 'Service',
    price: 180,
    topSpeedMph: 84,
    fuelCapacity: 120,
    defaultColor: '#eab308',
    defaultGlow: '#fef08a',
    engineCarIndex: 7,
    description: 'Reliable yellow Toyota city cab with glowing TAXI roof beacon.',
  },
  {
    id: 'police_cruiser',
    name: 'Ford Explorer PD Interceptor',
    category: 'Service',
    price: 340,
    topSpeedMph: 108,
    fuelCapacity: 115,
    defaultColor: '#0f172a',
    defaultGlow: '#3b82f6',
    engineCarIndex: 8,
    description: 'Heavy-duty Ford police interceptor with push-bar & red/blue sirens.',
  },
  {
    id: 'pregame_cruiser',
    name: 'Ford Mustang GT 5.0',
    category: 'Car',
    price: 260,
    topSpeedMph: 106,
    fuelCapacity: 100,
    defaultColor: '#dc2626',
    defaultGlow: '#f43f5e',
    engineCarIndex: 1,
    description: 'Roaring V8 American muscle fastback with racing stripes & triple taillights.',
  },
  {
    id: 'delivery_van',
    name: 'Mercedes-Benz G63 AMG',
    category: 'Car',
    price: 460,
    topSpeedMph: 98,
    fuelCapacity: 140,
    defaultColor: '#111827',
    defaultGlow: '#38bdf8',
    engineCarIndex: 3,
    description: 'Obsidian G-Wagon SUV with Panamericana star grille, side exhausts & spare wheel.',
  },
  {
    id: 'cybersuv',
    name: 'Rolls-Royce Phantom',
    category: 'Supercar',
    price: 680,
    topSpeedMph: 104,
    fuelCapacity: 145,
    defaultColor: '#f8fafc',
    defaultGlow: '#fbbf24',
    engineCarIndex: 4,
    description: 'Ultra-luxury two-tone Phantom with Pantheon chrome grille & Spirit of Ecstasy.',
  },
  {
    id: 'apex_hyper',
    name: 'Toyota Supra MK5 GR',
    category: 'Supercar',
    price: 540,
    topSpeedMph: 122,
    fuelCapacity: 110,
    defaultColor: '#06b6d4',
    defaultGlow: '#fbbf24',
    engineCarIndex: 2,
    description: 'Widebody turbo sports coupe with 3-intake front aero & ducktail wing.',
  },
];

export const VEHICLE_PAINT_SWATCHES = [
  { name: 'Swisha Gold', hex: '#d97706' },
  { name: 'Crimson Red', hex: '#dc2626' },
  { name: 'Emerald GT', hex: '#059669' },
  { name: 'Electric Blue', hex: '#2563eb' },
  { name: 'Midnight Onyx', hex: '#1e293b' },
  { name: 'Pearl White', hex: '#e2e8f0' },
  { name: 'Royal Violet', hex: '#7c3aed' },
];

export const VEHICLE_GLOW_SWATCHES = [
  { name: 'Ice Cyan', hex: '#38bdf8' },
  { name: 'Gold Glow', hex: '#fbbf24' },
  { name: 'Hot Rose', hex: '#f43f5e' },
  { name: 'Neon Mint', hex: '#34d399' },
  { name: 'Ultra Violet', hex: '#a855f7' },
];

export interface PropertyDef {
  id: PropertyId;
  name: string;
  district: string;
  price: number;
  hasPool: boolean;
  hasGarage: boolean;
  poiId: string;
  passiveRent: number;
  description: string;
}

export const PROPERTY_CATALOG: PropertyDef[] = [
  {
    id: 'home_loft',
    name: 'Home Studio Loft',
    district: 'South Central',
    price: 0,
    hasPool: false,
    hasGarage: true,
    poiId: 'home',
    passiveRent: 0,
    description: 'Your original locked-in studio bedroom & driveway.',
  },
  {
    id: 'downtown_apt',
    name: 'Downtown Sky Apartment',
    district: 'Downtown Plaza',
    price: 450,
    hasPool: false,
    hasGarage: true,
    poiId: 'mall_bistro',
    passiveRent: 6,
    description: 'Modern glass high-rise suite above Huss Mall.',
  },
  {
    id: 'beach_villa',
    name: 'Sunset Beach Villa',
    district: 'Coastal Homes',
    price: 950,
    hasPool: true,
    hasGarage: true,
    poiId: 'beach_villa',
    passiveRent: 14,
    description: 'Oceanfront villa with turquoise swimming pool & 2-car garage.',
  },
  {
    id: 'swisha_mansion',
    name: 'Huss Hills Mansion',
    district: 'North Estates',
    price: 2200,
    hasPool: true,
    hasGarage: true,
    poiId: 'swisha_mansion',
    passiveRent: 32,
    description: 'Flagship hilltop mansion with infinity pool, garage & rooftop party deck.',
  },
];

export const DECOR_THEMES: Array<{
  id: DecorThemeId;
  name: string;
  cost: number;
  accentHex: string;
  summary: string;
}> = [
  { id: 'classic', name: 'Classic Studio', cost: 0, accentHex: '#64748b', summary: 'Clean modern wood & slate finish' },
  { id: 'neon_studio', name: 'Neon Penthouse', cost: 180, accentHex: '#38bdf8', summary: 'LED ceiling strips & cyan ambient walls' },
  { id: 'gold_luxury', name: 'Swisha Gold Suite', cost: 360, accentHex: '#fbbf24', summary: 'Marble accents & brushed gold lighting' },
  { id: 'tropical_resort', name: 'Tropical Villa', cost: 280, accentHex: '#10b981', summary: 'Warm coastal palms & turquoise lounge' },
];

export interface InventoryItemDef {
  id: InventoryItemId;
  name: string;
  cost: number;
  hungerRestore: number;
  thirstRestore: number;
  energyRestore: number;
  hpRestore: number;
  fuelRestore: number;
  summary: string;
}

export const INVENTORY_CATALOG: InventoryItemDef[] = [
  {
    id: 'swisha_burger',
    name: 'Swisha Bistro Burger',
    cost: 20,
    hungerRestore: 45,
    thirstRestore: 0,
    energyRestore: 10,
    hpRestore: 15,
    fuelRestore: 0,
    summary: '+45 Hunger · +15 HP',
  },
  {
    id: 'street_tacos',
    name: 'Beach Street Tacos',
    cost: 15,
    hungerRestore: 32,
    thirstRestore: 5,
    energyRestore: 8,
    hpRestore: 10,
    fuelRestore: 0,
    summary: '+32 Hunger · +8 Energy',
  },
  {
    id: 'energy_bowl',
    name: 'Locked-In Power Bowl',
    cost: 30,
    hungerRestore: 35,
    thirstRestore: 15,
    energyRestore: 45,
    hpRestore: 20,
    fuelRestore: 0,
    summary: '+45 Energy · +35 Hunger',
  },
  {
    id: 'spring_water',
    name: 'Chilled Spring Water',
    cost: 10,
    hungerRestore: 0,
    thirstRestore: 50,
    energyRestore: 10,
    hpRestore: 10,
    fuelRestore: 0,
    summary: '+50 Thirst · +10 Energy',
  },
  {
    id: 'gas_can',
    name: 'Portable Nitro Gas Can',
    cost: 35,
    hungerRestore: 0,
    thirstRestore: 0,
    energyRestore: 0,
    hpRestore: 0,
    fuelRestore: 65,
    summary: '+65% Vehicle Fuel anywhere',
  },
];

export interface BankTransaction {
  id: string;
  label: string;
  amount: number;
  type: 'deposit' | 'withdraw' | 'transfer' | 'salary' | 'reward';
  timestamp: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
}

export const ACHIEVEMENT_CATALOG: AchievementDef[] = [
  {
    id: 'first_job',
    title: 'First Paycheck',
    description: 'Complete your first Huss Town career mission',
    rewardCoins: 100,
  },
  {
    id: 'homeowner',
    title: 'City Homeowner',
    description: 'Purchase an apartment, beach villa, or mansion',
    rewardCoins: 250,
  },
  {
    id: 'collector',
    title: 'Garage Collector',
    description: 'Own at least 2 vehicles (cars or motorcycle)',
    rewardCoins: 200,
  },
  {
    id: 'banker',
    title: 'Smart Saver',
    description: 'Deposit 300+ Coins into Huss National Bank',
    rewardCoins: 150,
  },
  {
    id: 'club_champ',
    title: 'Club Heavyweight',
    description: 'Score 3 KOs in club brawls',
    rewardCoins: 250,
  },
  {
    id: 'secret_pier',
    title: 'Golden Pier Hunter',
    description: 'Find the Hidden Swisha Vault on Golden Beach Pier',
    rewardCoins: 500,
  },
];

export const CITY_CREW_RECIPIENTS = [
  { id: 'jayblox99', name: 'JayBlox99', role: 'Pregame Host' },
  { id: 'dj_nosleep', name: 'DJ_NoSleep', role: 'Ama2k Headliner' },
  { id: 'tumi_2k', name: 'Tumi_2K', role: 'Amapiano Dancer' },
  { id: 'mia_studs', name: 'MiaStuds', role: 'City DJ' },
  { id: 'kabelo_keys', name: 'Kabelo_Keys', role: 'Club Producer' },
];

export const EMOTE_LIST: Array<{ id: Exclude<EmoteId, 'none'>; label: string }> = [
  { id: 'wave', label: 'Wave' },
  { id: 'dance', label: 'Dance' },
  { id: 'cheer', label: 'Cheer' },
  { id: 'salute', label: 'Salute' },
  { id: 'flex', label: 'Flex' },
  { id: 'rest', label: 'Rest' },
];
