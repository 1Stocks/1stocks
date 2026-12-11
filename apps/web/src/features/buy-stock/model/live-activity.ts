import type { LiveActivityEvent } from "./live-activity-event";

export type { LiveActivityEvent };

const buyers = [
  "Alya",
  "Bima",
  "Citra",
  "Dimas",
  "Eka",
  "Fajar",
  "Gita",
  "Hana",
  "Indra",
  "Jaya",
  "Laras",
  "Maya",
  "Nanda",
  "Putra",
  "Raka",
  "Sari",
  "Tari",
  "Wira",
] as const;

const rupiahStep = 100_000;
const rupiahMin = 100_000;
const rupiahMax = 5_000_000;
const seedMinutes = [0, 2, 7, 21, 50] as const;

function buyerMask(random: () => number) {
  const name = buyers[Math.floor(random() * buyers.length)] ?? buyers[0];
  return `${name.charAt(0).toLowerCase()}•••••`;
}

function rupiahAmount(random: () => number) {
  const steps = (rupiahMax - rupiahMin) / rupiahStep;
  return rupiahMin + Math.floor(random() * (steps + 1)) * rupiahStep;
}

function shareAmount(random: () => number) {
  const units = 100 + Math.floor(random() * 24_900);
  return (units / 10_000).toFixed(4);
}

export function createLiveActivity(input: {
  random: () => number;
  at: string;
  id: string;
}): LiveActivityEvent {
  const nameMask = buyerMask(input.random);
  const priced = input.random() < 0.5;
  return {
    id: input.id,
    nameMask,
    side: "buy",
    amountIdr: priced ? rupiahAmount(input.random) : null,
    shares: priced ? null : shareAmount(input.random),
    at: input.at,
  };
}

/** About five events, newest first, spread over the last hour. */
export function initialLiveActivity(random: () => number, now: number): LiveActivityEvent[] {
  return seedMinutes.map((minutes, index) =>
    createLiveActivity({
      random,
      at: new Date(now - minutes * 60_000).toISOString(),
      id: `seed-${index}`,
    }),
  );
}

/** 4–12 seconds, or a fixed test interval when the override is in range. */
export function liveActivityDelayMs(random: () => number, override?: string) {
  if (override && /^\d+$/.test(override)) {
    const ms = Number(override);
    if (ms >= 200 && ms <= 60_000) return ms;
  }
  return 4_000 + Math.floor(random() * 8_001);
}
