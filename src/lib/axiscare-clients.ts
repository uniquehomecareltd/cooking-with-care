import type { HealthCondition } from "./types";

export type AxisCareClientImport = {
  axiscareId: string;
  displayName: string;
  preferredName: string;
  town: string;
  allergies: string[];
  allergiesVerified: boolean;
  conditions: HealthCondition[];
  iddsiFood: number | null;
  iddsiFluid: number | null;
  saltNotes: string;
  preferences: string;
  carePlanNotes: string;
  hydrationNotes: string;
};

export type AxisCareDietaryFields = Pick<
  AxisCareClientImport,
  "allergies" | "allergiesVerified" | "saltNotes" | "preferences" | "carePlanNotes" | "hydrationNotes"
>;

const unverified = {
  allergies: [] as string[],
  allergiesVerified: false,
  conditions: [] as HealthCondition[],
  iddsiFood: null,
  iddsiFluid: null,
  saltNotes: "",
  preferences: "",
  carePlanNotes: "",
  hydrationNotes: "",
};

export const AXISCARE_CLIENTS: AxisCareClientImport[] = [
  {
    axiscareId: "17",
    displayName: "Jean Bampton",
    preferredName: "Jean Bampton",
    town: "Garstang",
    ...unverified,
    saltNotes:
      "Follow swallowing and comfort plan — 5 Dec care note recorded struggling to swallow; confirm exact texture/fluid guidance in AxisCare",
  },
  {
    axiscareId: "38",
    displayName: "Pat Barton",
    preferredName: "Pat Barton",
    town: "Milnthorpe",
    ...unverified,
    carePlanNotes: "Soft, low-residue, low-fat diet; avoid onions.",
    preferences: "Likes tea at the right strength, sweetness and temperature, and prefers warm drinks.",
  },
  {
    axiscareId: "47",
    displayName: "Pattie Bennett",
    preferredName: "Pattie",
    town: "Preston",
    ...unverified,
    allergies: ["Gluten"],
    allergiesVerified: true,
    preferences: "Requires gluten-free food. Prefers gluten-free breakfast cereal or gluten-free porridge.",
    carePlanNotes: "Requires gluten-free food. No other allergies recorded on the AxisCare Comprehensive Risk Assessment.",
  },
  { axiscareId: "36", displayName: "Janet and Alan Carr", preferredName: "Janet and Alan Carr", town: "Preston", ...unverified },
  {
    axiscareId: "18",
    displayName: "Margot Churchill",
    preferredName: "Margot Churchill",
    town: "Preston",
    ...unverified,
    preferences: "Enjoys a marmalade sandwich when she fancies one.",
  },
  { axiscareId: "20", displayName: "Harold Corless", preferredName: "Harold Corless", town: "Cockerham", ...unverified },
  {
    axiscareId: "12",
    displayName: "June Cross",
    preferredName: "June Cross",
    town: "Garstang",
    ...unverified,
    preferences: "Usual lunch options include soup and a sandwich. Ask June what she fancies.",
  },
  { axiscareId: "4", displayName: "Lesley Davies", preferredName: "Lesley Davies", town: "Garstang", ...unverified },
  {
    axiscareId: "24",
    displayName: "Peggie Duerden",
    preferredName: "Peggie Duerden",
    town: "Lancaster",
    ...unverified,
    preferences: "Prefers lunch around noon. Ask what she fancies.",
  },
  {
    axiscareId: "13",
    displayName: "Margaret Dunn",
    preferredName: "Margaret Dunn",
    town: "Carnforth",
    ...unverified,
    carePlanNotes: "AxisCare Medical Notes mention nutritional supplement drinks — check AxisCare care plan.",
    preferences: "Tea, toast with marmalade and supplement drinks when alert and safe to swallow.",
    hydrationNotes: "Encourage fortified milk drinks.",
  },
  { axiscareId: "14", displayName: "Sandra Fenwick", preferredName: "Sandra Fenwick", town: "Lancaster", ...unverified },
  { axiscareId: "64", displayName: "Christine Hornby", preferredName: "Christine Hornby", town: "Preston", ...unverified },
  { axiscareId: "27", displayName: "Marjorie Hughes", preferredName: "Marjorie", town: "Lancaster", ...unverified },
  {
    axiscareId: "45",
    displayName: "Kath Jackson",
    preferredName: "Kath Jackson",
    town: "Bowgreave",
    ...unverified,
    carePlanNotes: "Diabetes in remission (per AxisCare Medical Notes).",
  },
  { axiscareId: "43", displayName: "Egidijus Jegorenkovas", preferredName: "Egidijus Jegorenkovas", town: "Preston", ...unverified },
  { axiscareId: "46", displayName: "Mark Jolly", preferredName: "Mark Jolly", town: "Broughton", ...unverified },
  {
    axiscareId: "33",
    displayName: "Julie-Ann Mausolf",
    preferredName: "Julie-Ann Mausolf",
    town: "Garstang",
    ...unverified,
    preferences: "Strong tea with milk and two sugars.",
    carePlanNotes: "Follow stoma team fluid and diet guidance. No specific amounts were recorded.",
  },
  {
    axiscareId: "21",
    displayName: "Paul O'Sullivan",
    preferredName: "Paul O'Sullivan",
    town: "Carnforth",
    ...unverified,
    saltNotes:
      "AxisCare Medical Notes flag dysphagia / swallowing difficulties & choking risk — verify exact IDDSI food & fluid levels in AxisCare care plan before cooking. Cut food into manageable pieces; do not speak while he eats. Formal texture guidance is recorded as missing — verify in AxisCare.",
    carePlanNotes: 'AxisCare says "No known allergies (per care plan)".',
  },
  {
    axiscareId: "3",
    displayName: "Kathleen Pogson",
    preferredName: "Kathleen",
    town: "Warton",
    ...unverified,
    hydrationNotes: "Altraplen drink each morning.",
  },
  { axiscareId: "9", displayName: "Jean Rawstron", preferredName: "Jean", town: "Preston", ...unverified },
  {
    axiscareId: "53",
    displayName: "Sandra & Brian Riley",
    preferredName: "Sandra & Brian Riley",
    town: "Preston",
    ...unverified,
    preferences: "Brian’s listed preference is a fully cooked egg yolk. Sandra and Brian enjoy familiar meals.",
  },
  {
    axiscareId: "26",
    displayName: "Ray Rogers",
    preferredName: "Ray Rogers",
    town: "Nether Kellet",
    ...unverified,
    preferences:
      "Tea, sandwiches, light meals, biscuits and snacks. Food and drinks should be offered but never forced.",
  },
  {
    axiscareId: "22",
    displayName: "Margaret Scott",
    preferredName: "Margaret Scott",
    town: "Preston",
    ...unverified,
    allergies: ["Gluten"],
    carePlanNotes:
      "Strictly coeliac — gluten-free diet at all times (per AxisCare Medical Notes). Verify any other allergens in AxisCare.",
    saltNotes: "7 May care note: a SALT referral had been made. No texture level recorded yet.",
  },
  {
    axiscareId: "6",
    displayName: "Laurie Smith (Access to Work)",
    preferredName: "Laurie Smith (Access to Work)",
    town: "Preston",
    ...unverified,
  },
  {
    axiscareId: "34",
    displayName: "Dorothy Smith",
    preferredName: "Dorothy Smith",
    town: "Lancaster",
    ...unverified,
    conditions: ["Diabetes"],
    saltNotes:
      "AxisCare Medical Notes flag known swallowing risk — needs supervision during meals; verify exact IDDSI food & fluid levels in AxisCare care plan. Follow current Speech and Language Therapy (SALT) guidance; exact texture and fluid consistency still unconfirmed in export — verify in AxisCare.",
    preferences: "Likes weak, milky tea with one sugar.",
  },
  { axiscareId: "7", displayName: "Laurie Smith", preferredName: "Laurie Smith", town: "Caton", ...unverified },
  {
    axiscareId: "28",
    displayName: "Johnathan Thompson",
    preferredName: "Jonny",
    town: "Hest Bank",
    ...unverified,
    preferences: "Usually asks for Subway or Greggs. Always ask first.",
  },
  {
    axiscareId: "23",
    displayName: "Kathleen Winder",
    preferredName: "Kathleen Winder",
    town: "Lancaster",
    ...unverified,
    preferences:
      "Enjoys traditional foods and desserts; eats and drinks independently, needs support with meal preparation (per AxisCare). Traditional meals such as fish and chips, cottage pie and meat and vegetables. Fruit pie or cake with custard and other puddings.",
  },
  {
    axiscareId: "31",
    displayName: "Anthony Woodruff",
    preferredName: "Anthony Woodruff",
    town: "Garstang",
    ...unverified,
    hydrationNotes:
      "AxisCare Medical Notes flag a strict fluid management plan — check AxisCare care plan before offering drinks. Give only what is on the task list and record all intake. ADL: 250ml cup of tea.",
    preferences: "Listed breakfast is porridge and tea. Main meal at lunch, sandwich at tea.",
  },
];

const PREVIOUS_IMPORT: Record<string, AxisCareDietaryFields> = {
  "13": {
    allergies: [],
    allergiesVerified: false,
    saltNotes: "",
    preferences: "",
    carePlanNotes: "AxisCare Medical Notes mention nutritional supplement drinks — check AxisCare care plan.",
    hydrationNotes: "",
  },
  "21": {
    allergies: [],
    allergiesVerified: false,
    saltNotes:
      "AxisCare Medical Notes flag dysphagia / swallowing difficulties & choking risk — verify exact IDDSI food & fluid levels in AxisCare care plan before cooking.",
    preferences: "",
    carePlanNotes: 'AxisCare says "No known allergies (per care plan)".',
    hydrationNotes: "",
  },
  "22": {
    allergies: ["Gluten"],
    allergiesVerified: false,
    saltNotes: "",
    preferences: "",
    carePlanNotes:
      "Strictly coeliac — gluten-free diet at all times (per AxisCare Medical Notes). Verify any other allergens in AxisCare.",
    hydrationNotes: "",
  },
  "23": {
    allergies: [],
    allergiesVerified: false,
    saltNotes: "",
    preferences:
      "Enjoys traditional foods and desserts; eats and drinks independently, needs support with meal preparation (per AxisCare).",
    carePlanNotes: "",
    hydrationNotes: "",
  },
  "34": {
    allergies: [],
    allergiesVerified: false,
    saltNotes:
      "AxisCare Medical Notes flag known swallowing risk — needs supervision during meals; verify exact IDDSI food & fluid levels in AxisCare care plan.",
    preferences: "",
    carePlanNotes: "",
    hydrationNotes: "",
  },
  "45": {
    allergies: [],
    allergiesVerified: false,
    saltNotes: "",
    preferences: "",
    carePlanNotes: "Diabetes in remission (per AxisCare Medical Notes).",
    hydrationNotes: "",
  },
  "31": {
    allergies: [],
    allergiesVerified: false,
    saltNotes: "",
    preferences: "",
    carePlanNotes: "",
    hydrationNotes:
      "AxisCare Medical Notes flag a strict fluid management plan — check AxisCare care plan before offering drinks.",
  },
};

const EMPTY_PREVIOUS: AxisCareDietaryFields = {
  allergies: [],
  allergiesVerified: false,
  saltNotes: "",
  preferences: "",
  carePlanNotes: "",
  hydrationNotes: "",
};

export function previousImportedDietary(axiscareId: string): AxisCareDietaryFields {
  return PREVIOUS_IMPORT[axiscareId] ?? EMPTY_PREVIOUS;
}

function sameAllergies(left: string[], right: string[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function dietaryUpdatesIfUnchanged(
  current: AxisCareDietaryFields,
  axiscareId: string,
): Partial<AxisCareDietaryFields> {
  const next = AXISCARE_CLIENTS.find((client) => client.axiscareId === axiscareId);
  if (!next) return {};
  const previous = previousImportedDietary(axiscareId);
  const updates: Partial<AxisCareDietaryFields> = {};
  if (sameAllergies(current.allergies, previous.allergies) && !sameAllergies(previous.allergies, next.allergies)) {
    updates.allergies = next.allergies;
  }
  if (
    current.allergiesVerified === previous.allergiesVerified &&
    previous.allergiesVerified !== next.allergiesVerified
  ) {
    updates.allergiesVerified = next.allergiesVerified;
  }
  if (current.saltNotes === previous.saltNotes && previous.saltNotes !== next.saltNotes) {
    updates.saltNotes = next.saltNotes;
  }
  if (current.preferences === previous.preferences && previous.preferences !== next.preferences) {
    updates.preferences = next.preferences;
  }
  if (current.carePlanNotes === previous.carePlanNotes && previous.carePlanNotes !== next.carePlanNotes) {
    updates.carePlanNotes = next.carePlanNotes;
  }
  if (current.hydrationNotes === previous.hydrationNotes && previous.hydrationNotes !== next.hydrationNotes) {
    updates.hydrationNotes = next.hydrationNotes;
  }
  return updates;
}

export function pendingAxisCareImports(existingAxisCareIds: Array<string | null | undefined>) {
  const known = new Set(existingAxisCareIds.filter((id): id is string => Boolean(id)));
  return AXISCARE_CLIENTS.filter((client) => !known.has(client.axiscareId));
}
