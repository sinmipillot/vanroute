// VanRoute data layer — localStorage-backed for demo. Swap for backend later.

export type UserRole = "customer" | "driver";

export type TimeSlot = "morning" | "afternoon" | "anytime";

export interface Job {
  id: string;
  customerName: string;
  pickupPostcode: string;
  deliveryPostcode: string;
  items: string;
  size?: "small" | "medium" | "large";
  photos?: string[]; // data URLs
  date: string; // YYYY-MM-DD
  time?: TimeSlot;
  notes?: string;
  status: "matching" | "shared" | "booked" | "completed";
  createdAt: number;
  driverId?: string;
  returnAvailable?: boolean;
  tripStartedAt?: number;
  tripDurationMs?: number;
}


export interface JobDraft {
  customerName?: string;
  pickupPostcode: string;
  deliveryPostcode: string;
  items: string;
  size: "small" | "medium" | "large";
  photos: string[];
  date: string;
  time: TimeSlot;
  notes?: string;
}

const DRAFT_KEY = "vanroute:draft";
export function saveDraft(d: JobDraft) {
  if (typeof window !== "undefined") sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
}
export function getDraft(): JobDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as JobDraft) : null;
  } catch {
    return null;
  }
}
export function clearDraft() {
  if (typeof window !== "undefined") sessionStorage.removeItem(DRAFT_KEY);
}

const JOBS_KEY = "vanroute:jobs:v3";
const ROLE_KEY = "vanroute:role";


// --- Pricing ---
// Simple deterministic "distance" estimate by hashing postcode area letters.
// Real app would use a routing API.
function postcodeArea(pc: string) {
  // UK postcode area = leading letters only (SE18 → "SE", B1 → "B", M14 → "M").
  const s = pc.trim().toUpperCase();
  const m = s.match(/^[A-Z]+/);
  return m ? m[0] : s.slice(0, 2);
}

export function estimateDistanceMiles(pickup: string, delivery: string) {
  const a = postcodeArea(pickup);
  const b = postcodeArea(delivery);
  if (!a || !b) return 0;
  if (a === b) return 22;
  // Common UK long-haul corridors anchored to realistic mileage.
  // Keys use postcode area letters (London = N/E/SE/SW/W/WC/EC/NW).
  const known: Record<string, number> = {
    "N>B": 120, "B>N": 120, "E>B": 120, "B>E": 120,
    "SE>B": 122, "B>SE": 122, "SW>B": 124, "B>SW": 124,
    "W>B": 121, "B>W": 121, "NW>B": 122, "B>NW": 122,
    "N>M": 200, "M>N": 200, "E>M": 202, "M>E": 202,
    "SE>M": 205, "M>SE": 205, "SW>M": 208, "M>SW": 208,
    "E>BS": 120, "BS>E": 120, "SW>BS": 118, "BS>SW": 118,
    "SE>BS": 120, "BS>SE": 120,
    "M>B": 90, "B>M": 90,
  };
  const hit = known[`${a}>${b}`];
  if (hit) return hit;
  let h = 0;
  for (const ch of a + b) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return 70 + (h % 180); // 70 – 250 mi
}

// --- Pricing (realistic UK man-and-van rates) ---
// Solo van: handling + per-mile, designed so London→Birmingham (~120mi) ≈ £315.
export function basePrice(miles: number) {
  const raw = 80 + miles * 1.95;
  return Math.round(raw / 5) * 5;
}

// Fixed shared prices for popular UK corridors (per customer, assumes shared van).
// Headline price = 4 sharers + Flexible (3–6d) window. Combined with the
// FIXED_SHARER_ADJ and FLEX_MULT tables below this produces (per customer):
//   Best Price (7+d, 3–4 sharers):  £99  – £125
//   Flexible   (3–6d, 3–4 sharers): £129 – £145
//   ASAP       (≤2d, 3–4 sharers):  £155 – £175
// Aggressively undercuts AnyVan-style competitors on the London↔X corridors.
// Fixed shared prices for popular UK corridors (per customer, assumes shared van).
// Headline = 4 sharers + Flexible (3–6d). Combined with FIXED_SHARER_ADJ and
// FLEX_MULT this yields (per customer) on London↔X corridors:
//   Best Price (7+d, 3–4 sharers):  £105 – £125
//   Flexible   (3–6d, 3–4 sharers): £135 – £149
//   ASAP       (≤2d, 3–4 sharers):  £159 – £175
// Corridor pricing is the primary engine — mileage fallback only fires for
// truly unknown routes and is capped at £0.60/mi (see PER_MILE_BY_SHARERS).
const FIXED_ROUTES: Record<string, { price: number; label: string; miles: number }> = {
  // London ↔ Birmingham (all London areas)
  "B<>N":   { price: 140, label: "London ↔ Birmingham", miles: 120 },
  "B<>E":   { price: 140, label: "London ↔ Birmingham", miles: 120 },
  "B<>SE":  { price: 140, label: "London ↔ Birmingham", miles: 122 },
  "B<>SW":  { price: 140, label: "London ↔ Birmingham", miles: 124 },
  "B<>W":   { price: 140, label: "London ↔ Birmingham", miles: 121 },
  "B<>NW":  { price: 140, label: "London ↔ Birmingham", miles: 122 },
  "B<>WC":  { price: 140, label: "London ↔ Birmingham", miles: 121 },
  "B<>EC":  { price: 140, label: "London ↔ Birmingham", miles: 121 },
  // London ↔ Manchester
  "M<>N":   { price: 140, label: "London ↔ Manchester", miles: 200 },
  "M<>E":   { price: 140, label: "London ↔ Manchester", miles: 202 },
  "M<>SE":  { price: 140, label: "London ↔ Manchester", miles: 205 },
  "M<>SW":  { price: 140, label: "London ↔ Manchester", miles: 208 },
  "M<>W":   { price: 140, label: "London ↔ Manchester", miles: 204 },
  "M<>NW":  { price: 140, label: "London ↔ Manchester", miles: 203 },
  // London ↔ Bristol
  "BS<>E":  { price: 140, label: "London ↔ Bristol",    miles: 120 },
  "BS<>SW": { price: 140, label: "London ↔ Bristol",    miles: 118 },
  "BS<>SE": { price: 140, label: "London ↔ Bristol",    miles: 120 },
  "BS<>W":  { price: 140, label: "London ↔ Bristol",    miles: 119 },
  // London ↔ Leeds / Liverpool
  "LS<>N":  { price: 140, label: "London ↔ Leeds",      miles: 195 },
  "LS<>E":  { price: 140, label: "London ↔ Leeds",      miles: 197 },
  "L<>N":   { price: 140, label: "London ↔ Liverpool",  miles: 210 },
  "L<>E":   { price: 140, label: "London ↔ Liverpool",  miles: 212 },
  // London ↔ Colchester (short corridor)
  "CO<>E":  { price: 72,  label: "London ↔ Colchester", miles: 62  },
  "CO<>N":  { price: 72,  label: "London ↔ Colchester", miles: 60  },
  // Inter-regional
  "B<>M":   { price: 118, label: "Birmingham ↔ Manchester", miles: 90 },
  "B<>LS":  { price: 122, label: "Birmingham ↔ Leeds",      miles: 115 },
  "LS<>M":  { price: 88,  label: "Manchester ↔ Leeds",      miles: 50 },
};


function fixedRouteKey(pickup: string, delivery: string) {
  const a = postcodeArea(pickup);
  const b = postcodeArea(delivery);
  if (!a || !b) return "";
  return a < b ? `${a}<>${b}` : `${b}<>${a}`;
}

export function getFixedRoute(pickup: string, delivery: string) {
  return FIXED_ROUTES[fixedRouteKey(pickup, delivery)];
}

// Sharer-count adjustment for fixed routes (headline price = 4 sharers).
const FIXED_SHARER_ADJ: Record<number, number> = {
  2: 1.10,
  3: 1.03,
  4: 1.00,
  5: 0.93,
};


// Distance-based per-mile rate when no fixed route applies.
// HARD CAP: shared mileage must never exceed £0.60/mi per customer.
const PER_MILE_BY_SHARERS: Record<number, number> = {
  2: 0.60,
  3: 0.58,
  4: 0.55,
  5: 0.50,
};

export type PricingType = "fixed" | "distance";
export type FlexTier = "asap" | "flex" | "super";
export interface PricingInfo {
  type: PricingType;
  perCustomer: number;
  miles: number;
  label: string;
  perMile?: number;
  flexTier: FlexTier;
  flexLabel: string;
  flexMultiplier: number;
  daysAhead: number;
  bestPrice: number; // price if customer chooses super-flex window
  asapPrice: number; // price for asap (≤2 days) window
  flexPrice: number; // price for standard flex (3–6 days) window
}

// Date flexibility multipliers. Booking further ahead lets us batch more
// customers onto the same van, so per-customer price drops aggressively.
//  asap  (0–2 days):  premium — we may need a near-empty van
//  flex  (3–6 days):  standard shared price
//  super (7+ days):   "Best Price" — massive discount, most likely to fully share
const FLEX_MULT: Record<FlexTier, number> = {
  asap: 1.15,
  flex: 1.00,
  super: 0.80,
};

const FLEX_LABEL: Record<FlexTier, string> = {
  asap: "ASAP (≤2 days)",
  flex: "Flexible (3–6 days)",
  super: "Best Price (7+ days)",
};

export function daysUntil(date: string): number {
  const target = new Date(date + "T00:00:00").getTime();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((target - today.getTime()) / 86400000));
}

export function flexTierFor(date: string): FlexTier {
  const d = daysUntil(date);
  if (d >= 7) return "super";
  if (d >= 3) return "flex";
  return "asap";
}

export function getPricingInfo(
  pickup: string,
  delivery: string,
  sharers: number,
  date?: string,
): PricingInfo {
  const n = Math.max(2, Math.min(5, sharers));
  const tier: FlexTier = date ? flexTierFor(date) : "flex";
  const flexMult = FLEX_MULT[tier];
  const fixed = getFixedRoute(pickup, delivery);
  const round5 = (v: number) => Math.round(v / 5) * 5;
  const floor45 = (v: number) => Math.max(45, round5(v));

  if (fixed) {
    const adj = FIXED_SHARER_ADJ[n] ?? 1;
    const base = fixed.price * adj;
    return {
      type: "fixed",
      perCustomer: round5(base * flexMult),
      miles: fixed.miles,
      label: fixed.label,
      flexTier: tier,
      flexLabel: FLEX_LABEL[tier],
      flexMultiplier: flexMult,
      daysAhead: date ? daysUntil(date) : 0,
      bestPrice: round5(base * FLEX_MULT.super),
      flexPrice: round5(base * FLEX_MULT.flex),
      asapPrice: round5(base * FLEX_MULT.asap),
    };
  }
  const miles = estimateDistanceMiles(pickup, delivery);
  const perMile = PER_MILE_BY_SHARERS[n] ?? 1.15;
  const base = 35 + miles * perMile;
  return {
    type: "distance",
    perCustomer: floor45(base * flexMult),
    miles,
    label: `${miles} mi shared route`,
    perMile,
    flexTier: tier,
    flexLabel: FLEX_LABEL[tier],
    flexMultiplier: flexMult,
    daysAhead: date ? daysUntil(date) : 0,
    bestPrice: floor45(base * FLEX_MULT.super),
    flexPrice: floor45(base * FLEX_MULT.flex),
    asapPrice: floor45(base * FLEX_MULT.asap),
  };
}

// Mileage-only helper kept for back-compat. Prefer sharedPriceFor with postcodes.
export function sharedPrice(miles: number, sharers: number) {
  const n = Math.max(2, Math.min(5, sharers));
  const perMile = PER_MILE_BY_SHARERS[n] ?? 1.15;
  const raw = 35 + miles * perMile;
  return Math.max(45, Math.round(raw / 5) * 5);
}

export function sharedPriceFor(pickup: string, delivery: string, sharers: number, date?: string) {
  return getPricingInfo(pickup, delivery, sharers, date).perCustomer;
}


// Platform fee = 15% (driver keeps 85%). Optional +15% return-trip bonus.
export const PLATFORM_FEE = 0.15;
export const RETURN_BONUS = 0.15;
export function driverPayout(
  miles: number,
  sharers: number,
  returnAvailable = false,
) {
  const perCustomer = sharers <= 1 ? basePrice(miles) : sharedPrice(miles, sharers);
  const revenue = perCustomer * Math.max(1, sharers);
  const net = revenue * (1 - PLATFORM_FEE) * (returnAvailable ? 1 + RETURN_BONUS : 1);
  return Math.round(net / 5) * 5;
}

// Postcode-aware payout — uses fixed-route pricing when available.
export function driverPayoutFor(
  pickup: string,
  delivery: string,
  sharers: number,
  returnAvailable = false,
) {
  const info = getPricingInfo(pickup, delivery, sharers);
  const perCustomer = sharers <= 1 ? basePrice(info.miles) : info.perCustomer;
  const revenue = perCustomer * Math.max(1, sharers);
  const net = revenue * (1 - PLATFORM_FEE) * (returnAvailable ? 1 + RETURN_BONUS : 1);
  return Math.round(net / 5) * 5;
}


// --- Corridor matching ---
// Jobs travelling along the same UK motorway corridor in the same direction
// can be combined into one shared van — even when their exact postcodes differ.
// Each corridor lists postcode area letters (e.g. "MK" for Milton Keynes) in
// geographic order from south/east → north/west. Direction is inferred from
// the indices of pickup vs delivery within the corridor.
interface Corridor {
  id: string;
  label: string;
  areas: string[];
}

const CORRIDORS: Corridor[] = [
  // M1 / M40 — London ↔ Birmingham (via Watford, Luton, Milton Keynes, Northampton, Coventry)
  {
    id: "LON-BHM",
    label: "London ↔ Birmingham",
    areas: ["SE","SW","W","WC","EC","E","N","NW","WD","HA","LU","MK","NN","CV","B"],
  },
  // M1 / M6 — London ↔ Manchester (via Luton, MK, Northampton, Leicester, Coventry, Birmingham, Stoke)
  {
    id: "LON-MAN",
    label: "London ↔ Manchester",
    areas: ["SE","SW","W","WC","EC","E","N","NW","WD","LU","MK","NN","LE","CV","B","ST","M"],
  },
  // M1 — London ↔ Leeds (via Leicester, Nottingham, Derby, Sheffield, Wakefield)
  {
    id: "LON-LDS",
    label: "London ↔ Leeds",
    areas: ["SE","SW","W","WC","EC","E","N","NW","LU","MK","NN","LE","NG","DE","S","WF","LS"],
  },
  // M1 / M6 — London ↔ Liverpool
  {
    id: "LON-LIV",
    label: "London ↔ Liverpool",
    areas: ["SE","SW","W","WC","EC","E","N","NW","LU","MK","NN","CV","B","ST","WA","L"],
  },
  // M4 — London ↔ Bristol (via Slough, Reading, Swindon, Bath)
  {
    id: "LON-BRS",
    label: "London ↔ Bristol",
    areas: ["SE","SW","W","WC","EC","E","SL","RG","SN","BA","BS"],
  },
  // A12 — London ↔ Colchester (via Romford, Chelmsford)
  {
    id: "LON-COL",
    label: "London ↔ Colchester",
    areas: ["SE","E","N","RM","CM","CO"],
  },
  // M6 — Birmingham ↔ Manchester (via Walsall, Stoke, Crewe)
  {
    id: "BHM-MAN",
    label: "Birmingham ↔ Manchester",
    areas: ["B","WS","ST","CW","M"],
  },
];

function postcodeAreaLetters(pc: string) {
  const m = pc.trim().toUpperCase().match(/^[A-Z]+/);
  return m ? m[0] : "";
}

interface CorridorMatch {
  corridor: Corridor;
  pIdx: number;
  dIdx: number;
}

export function findCorridor(pickup: string, delivery: string): CorridorMatch | null {
  const p = postcodeAreaLetters(pickup);
  const d = postcodeAreaLetters(delivery);
  if (!p || !d || p === d) return null;
  let best: (CorridorMatch & { span: number }) | null = null;
  for (const c of CORRIDORS) {
    const pIdx = c.areas.indexOf(p);
    const dIdx = c.areas.indexOf(d);
    if (pIdx === -1 || dIdx === -1 || pIdx === dIdx) continue;
    const span = Math.abs(dIdx - pIdx);
    if (!best || span > best.span) best = { corridor: c, pIdx, dIdx, span };
  }
  return best ? { corridor: best.corridor, pIdx: best.pIdx, dIdx: best.dIdx } : null;
}

// URL-safe route key: same corridor + same direction + same date → one group.
// Opposite directions never match (a north-bound and south-bound trip on M1
// are distinct routes). Off-corridor jobs fall back to exact area pair.
export function routeKey(pickup: string, delivery: string, date: string) {
  const safeDate = date.replace(/[^0-9]/g, "");
  const found = findCorridor(pickup, delivery);
  if (found) {
    const dir = found.dIdx > found.pIdx ? "fwd" : "rev";
    return `${found.corridor.id}-${dir}-${safeDate}`;
  }
  return `${postcodeArea(pickup)}-${postcodeArea(delivery)}-${safeDate}`;
}

// --- Storage ---
function read(): Job[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(JOBS_KEY);
    if (!raw) return seed();
    return JSON.parse(raw) as Job[];
  } catch {
    return [];
  }
}

function write(jobs: Job[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
  window.dispatchEvent(new Event("vanroute:update"));
}

function seed(): Job[] {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const friday = new Date(today); friday.setDate(today.getDate() + 3);

  const seeded: Job[] = [
    {
      id: crypto.randomUUID(),
      customerName: "Aisha P.",
      pickupPostcode: "N1 8AB",
      deliveryPostcode: "B1 1AA",
      items: "Two-seater sofa",
      date: fmt(tomorrow),
      status: "matching",
      createdAt: Date.now() - 90000,
    },
    {
      id: crypto.randomUUID(),
      customerName: "Tom R.",
      pickupPostcode: "E1 6GH",
      deliveryPostcode: "B15 2TT",
      items: "American fridge freezer",
      date: fmt(tomorrow),
      status: "matching",
      createdAt: Date.now() - 60000,
    },
    {
      id: crypto.randomUUID(),
      customerName: "Lena K.",
      pickupPostcode: "SE1 4AN",
      deliveryPostcode: "BS1 4ST",
      items: "Bike + 4 boxes",
      date: fmt(friday),
      status: "matching",
      createdAt: Date.now() - 30000,
    },
    {
      id: crypto.randomUUID(),
      customerName: "Jordan M.",
      pickupPostcode: "MK9 3PA",
      deliveryPostcode: "CV1 2WT",
      items: "Wardrobe + 6 boxes",
      date: fmt(tomorrow),
      status: "matching",
      createdAt: Date.now() - 45000,
    },
    {
      id: crypto.randomUUID(),
      customerName: "Priya S.",
      pickupPostcode: "NN1 1ED",
      deliveryPostcode: "B2 4QA",
      items: "Dining table + 4 chairs",
      date: fmt(tomorrow),
      status: "matching",
      createdAt: Date.now() - 20000,
    },
  ];

  localStorage.setItem(JOBS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function getJobs(): Job[] {
  return read();
}

export function getJob(id: string): Job | undefined {
  return read().find((j) => j.id === id);
}

export function addJob(job: Omit<Job, "id" | "status" | "createdAt">): Job {
  const newJob: Job = {
    ...job,
    id: crypto.randomUUID(),
    status: "matching",
    createdAt: Date.now(),
  };
  const jobs = read();
  jobs.unshift(newJob);
  write(jobs);
  return newJob;
}

export function updateJob(id: string, patch: Partial<Job>) {
  const jobs = read().map((j) => (j.id === id ? { ...j, ...patch } : j));
  write(jobs);
}

export function findMatches(job: Job): Job[] {
  const key = routeKey(job.pickupPostcode, job.deliveryPostcode, job.date);
  return read().filter(
    (j) =>
      j.id !== job.id &&
      routeKey(j.pickupPostcode, j.deliveryPostcode, j.date) === key,
  );
}

// All unique active routes (for driver view)
export interface RouteGroup {
  key: string;
  pickupArea: string;
  deliveryArea: string;
  date: string;
  jobs: Job[];
  miles: number;
}

export function getRouteGroups(): RouteGroup[] {
  const jobs = read().filter((j) => j.status !== "completed");
  const buckets = new Map<string, Job[]>();
  for (const j of jobs) {
    const k = routeKey(j.pickupPostcode, j.deliveryPostcode, j.date);
    const arr = buckets.get(k) ?? [];
    arr.push(j);
    buckets.set(k, arr);
  }
  const groups: RouteGroup[] = [];
  for (const [key, js] of buckets) {
    // Pick the job whose pickup→delivery covers the longest stretch — its
    // endpoints best represent the full shared corridor for the driver.
    const widest = js.reduce((a, b) =>
      estimateDistanceMiles(b.pickupPostcode, b.deliveryPostcode) >
      estimateDistanceMiles(a.pickupPostcode, a.deliveryPostcode)
        ? b
        : a,
    );
    groups.push({
      key,
      pickupArea: postcodeArea(widest.pickupPostcode),
      deliveryArea: postcodeArea(widest.deliveryPostcode),
      date: widest.date,
      jobs: js,
      miles: estimateDistanceMiles(widest.pickupPostcode, widest.deliveryPostcode),
    });
  }
  return groups.sort((a, b) => a.date.localeCompare(b.date));
}

// --- Role ---
export function getRole(): UserRole | null {
  if (typeof window === "undefined") return null;
  return (localStorage.getItem(ROLE_KEY) as UserRole | null) ?? null;
}

export function setRole(r: UserRole | null) {
  if (typeof window === "undefined") return;
  if (r) localStorage.setItem(ROLE_KEY, r);
  else localStorage.removeItem(ROLE_KEY);
  window.dispatchEvent(new Event("vanroute:update"));
}
