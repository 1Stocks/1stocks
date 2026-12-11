import { useState } from "react";
import Link from "next/link";
import { useMessages } from "next-intl";
import { Button } from "@/components/ui/button";
import { scenarioManifest, isScreen, screens } from "../../model/scenario-model";
import { appPathForScenario, scenarioHref } from "../../model/scenario-routes";
import type { Screen } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Choice } from "@/components/common/product-controls";

export function ScenarioPicker({
  screen,
  scenario,
  activeSymbol,
  select,
  reset,
}: {
  screen: Screen;
  scenario?: number;
  activeSymbol?: string;
  select: (screen: Screen, index: number) => void;
  reset: () => void;
}) {
  const [open, setOpen] = useState(scenario !== undefined);
  const { t } = useSimulationCopy();
  const fixture = scenario === undefined ? undefined : scenarioManifest[screen].states[scenario];
  const symbol =
    fixture && "sym" in fixture.ui && typeof fixture.ui.sym === "string"
      ? fixture.ui.sym
      : undefined;
  const labels: Record<Screen, Record<string, string>> = useMessages().simulation.screens;
  return (
    <aside
      aria-label={t("copy.1stocks_simulation")}
      className="border-b border-border bg-secondary px-4 py-2 text-sm sm:px-6"
    >
      <div className="mx-auto flex max-w-[1550px] flex-wrap items-center gap-2">
        <span className="mr-auto font-medium text-primary">
          {t("copy.simulation_no_real_funds")}
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {t("copy.choose_screen_and_state")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={reset}>
          {t("copy.reset")}
        </Button>
        <Button
          nativeButton={false}
          render={<Link href={appPathForScenario(screen, activeSymbol)} />}
          size="sm"
          variant="secondary"
        >
          {t("copy.open_app")}
        </Button>
        {open && (
          <div className="grid w-full items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <Choice
              label={t("copy.screen")}
              value={screen}
              values={screens.map((key) => [key, t(`screens.${key}.title`)])}
              onValueChange={(next) => {
                if (isScreen(next)) select(next, 0);
              }}
            />
            <Choice
              label={t("copy.state")}
              value={String(scenario ?? "")}
              values={scenarioManifest[screen].states.map((_, index) => [
                String(index),
                labels[screen][`state${index}`],
              ])}
              onValueChange={(value) => select(screen, Number(value))}
            />
            {scenario !== undefined && fixture && (
              <Button
                variant="link"
                nativeButton={false}
                render={<Link href={scenarioHref(screen, scenario, symbol)} />}
              >
                {t("copy.open_state_link")}
              </Button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
