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
  { axiscareId: "17", displayName: "Jean Bampton", preferredName: "Jean Bampton", town: "Garstang", ...unverified },
  { axiscareId: "38", displayName: "Pat Barton", preferredName: "Pat Barton", town: "Milnthorpe", ...unverified },
  { axiscareId: "47", displayName: "Pattie Bennett", preferredName: "Pattie", town: "Preston", ...unverified },
  { axiscareId: "36", displayName: "Janet and Alan Carr", preferredName: "Janet and Alan Carr", town: "Preston", ...unverified },
  { axiscareId: "18", displayName: "Margot Churchill", preferredName: "Margot Churchill", town: "Preston", ...unverified },
  { axiscareId: "20", displayName: "Harold Corless", preferredName: "Harold Corless", town: "Cockerham", ...unverified },
  { axiscareId: "12", displayName: "June Cross", preferredName: "June Cross", town: "Garstang", ...unverified },
  { axiscareId: "4", displayName: "Lesley Davies", preferredName: "Lesley Davies", town: "Garstang", ...unverified },
  { axiscareId: "24", displayName: "Peggie Duerden", preferredName: "Peggie Duerden", town: "Lancaster", ...unverified },
  {
    axiscareId: "13",
    displayName: "Margaret Dunn",
    preferredName: "Margaret Dunn",
    town: "Carnforth",
    ...unverified,
    carePlanNotes: "AxisCare Medical Notes mention nutritional supplement drinks — check AxisCare care plan.",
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
  { axiscareId: "33", displayName: "Julie-Ann Mausolf", preferredName: "Julie-Ann Mausolf", town: "Garstang", ...unverified },
  {
    axiscareId: "21",
    displayName: "Paul O'Sullivan",
    preferredName: "Paul O'Sullivan",
    town: "Carnforth",
    ...unverified,
    saltNotes:
      "AxisCare Medical Notes flag dysphagia / swallowing difficulties & choking risk — verify exact IDDSI food & fluid levels in AxisCare care plan before cooking.",
    carePlanNotes: 'AxisCare says "No known allergies (per care plan)".',
  },
  { axiscareId: "3", displayName: "Kathleen Pogson", preferredName: "Kathleen", town: "Warton", ...unverified },
  { axiscareId: "9", displayName: "Jean Rawstron", preferredName: "Jean", town: "Preston", ...unverified },
  { axiscareId: "53", displayName: "Sandra & Brian Riley", preferredName: "Sandra & Brian Riley", town: "Preston", ...unverified },
  { axiscareId: "26", displayName: "Ray Rogers", preferredName: "Ray Rogers", town: "Nether Kellet", ...unverified },
  {
    axiscareId: "22",
    displayName: "Margaret Scott",
    preferredName: "Margaret Scott",
    town: "Preston",
    ...unverified,
    allergies: ["Gluten"],
    carePlanNotes:
      "Strictly coeliac — gluten-free diet at all times (per AxisCare Medical Notes). Verify any other allergens in AxisCare.",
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
      "AxisCare Medical Notes flag known swallowing risk — needs supervision during meals; verify exact IDDSI food & fluid levels in AxisCare care plan.",
  },
  { axiscareId: "7", displayName: "Laurie Smith", preferredName: "Laurie Smith", town: "Caton", ...unverified },
  { axiscareId: "28", displayName: "Johnathan Thompson", preferredName: "Jonny", town: "Hest Bank", ...unverified },
  {
    axiscareId: "23",
    displayName: "Kathleen Winder",
    preferredName: "Kathleen Winder",
    town: "Lancaster",
    ...unverified,
    preferences:
      "Enjoys traditional foods and desserts; eats and drinks independently, needs support with meal preparation (per AxisCare).",
  },
  {
    axiscareId: "31",
    displayName: "Anthony Woodruff",
    preferredName: "Anthony Woodruff",
    town: "Garstang",
    ...unverified,
    hydrationNotes:
      "AxisCare Medical Notes flag a strict fluid management plan — check AxisCare care plan before offering drinks.",
  },
];

export function pendingAxisCareImports(existingAxisCareIds: Array<string | null | undefined>) {
  const known = new Set(existingAxisCareIds.filter((id): id is string => Boolean(id)));
  return AXISCARE_CLIENTS.filter((client) => !known.has(client.axiscareId));
}
