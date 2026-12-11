import { notFound } from "next/navigation";
import { SimulationPage } from "@/features/simulation";
import {
  initialSimulation,
  isScreen,
  scenarioState,
} from "@/features/simulation/model/scenario-model";

export default async function SimulationRoute({
  params,
}: {
  params: Promise<{ screen?: string[] }>;
}) {
  const [screen = "welcome", state, ...rest] = (await params).screen ?? [];
  if (!isScreen(screen) || rest.length || (state !== undefined && !/^\d+$/.test(state))) notFound();
  const initial =
    state === undefined ? initialSimulation(screen) : scenarioState(screen, Number(state));
  if (!initial) notFound();
  return <SimulationPage key={`${screen}:${state ?? ""}`} initial={initial} />;
}
