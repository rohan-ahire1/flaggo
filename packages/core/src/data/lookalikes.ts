export const lookalikeGroups = [
  ["TD", "RO"],
  ["ID", "MC"],
  ["NL", "LU"],
  ["IE", "CI"],
  ["AU", "NZ"],
  ["NO", "IS"],
  ["SI", "SK", "RU"],
  ["QA", "BH"]
];

export const lookalikeCodes = Array.from(new Set(lookalikeGroups.flat()));

export type LookalikeTip = { otherCode: string; tip: string };

export const lookalikeTips: Readonly<Record<string, LookalikeTip>> = {
  TD: { otherCode: "RO", tip: "Chad's blue is darker. Romania's is brighter." },
  RO: { otherCode: "TD", tip: "Romania's blue is brighter. Chad's is darker." },
  ID: { otherCode: "MC", tip: "Indonesia's flag is wider. Monaco's is squarer." },
  MC: { otherCode: "ID", tip: "Monaco's flag is squarer. Indonesia's is wider." },
  NL: { otherCode: "LU", tip: "The Dutch blue is dark. Luxembourg's is sky blue." },
  LU: { otherCode: "NL", tip: "Luxembourg's blue is sky blue. The Dutch blue is dark." },
  IE: { otherCode: "CI", tip: "Green sits by the pole. Côte d'Ivoire is the reverse." },
  CI: { otherCode: "IE", tip: "Orange sits by the pole. Ireland is the reverse." },
  AU: { otherCode: "NZ", tip: "Australia's stars are white. New Zealand's are red." },
  NZ: { otherCode: "AU", tip: "New Zealand has four red stars. Australia's are white." },
  NO: { otherCode: "IS", tip: "Norway is red with a blue cross. Iceland swaps them." },
  IS: { otherCode: "NO", tip: "Iceland is blue with a red cross. Norway swaps them." },
  SI: { otherCode: "SK", tip: "Slovenia's small shield sits in the corner. Slovakia's is larger and centred." },
  SK: { otherCode: "SI", tip: "Slovakia's large shield sits by the pole. Slovenia's is small and in the corner." },
  RU: { otherCode: "SK", tip: "Russia has no shield. Slovakia adds one." },
  QA: { otherCode: "BH", tip: "Qatar is maroon with nine points. Bahrain is red with five." },
  BH: { otherCode: "QA", tip: "Bahrain is red with five points. Qatar is maroon with nine." }
};
