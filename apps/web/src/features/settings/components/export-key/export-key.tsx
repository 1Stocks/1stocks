"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { canContinueExport } from "@/features/settings/model/export-key";
import { useExportKey } from "./use-export-key";

export function ExportKey() {
  const t = useTranslations("settings.exportKey");
  const flow = useExportKey();
  const { state } = flow;

  return (
    <div className="mx-auto grid w-full max-w-lg gap-4">
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="px-2"
          nativeButton={false}
          render={<Link href="/settings/security" />}
        >
          <ArrowLeft aria-hidden />
          {t("back")}
        </Button>
        <h1 className="text-xl font-semibold">{t("title")}</h1>
      </div>
      <Card>
        <CardContent className="grid gap-4">
          {state.step === "warning" ? (
            <>
              <Alert variant="destructive">
                <AlertDescription>{t("warning")}</AlertDescription>
              </Alert>
              <FieldLabel
                htmlFor="export-offline"
                className="items-start font-normal text-foreground"
              >
                <Checkbox
                  id="export-offline"
                  checked={state.storedOffline}
                  onCheckedChange={flow.toggleOffline}
                />
                <span>{t("storeOffline")}</span>
              </FieldLabel>
              <FieldLabel htmlFor="export-risk" className="items-start font-normal text-foreground">
                <Checkbox
                  id="export-risk"
                  checked={state.understoodRisk}
                  onCheckedChange={flow.toggleRisk}
                />
                <span>{t("understandRisk")}</span>
              </FieldLabel>
              <Button type="button" disabled={!canContinueExport(state)} onClick={flow.continue}>
                {t("continue")}
              </Button>
            </>
          ) : null}

          {state.step === "verify" ? (
            <>
              <div className="grid gap-1">
                <h2 className="text-base font-semibold">{t("verifyTitle")}</h2>
                <p className="text-sm text-muted-foreground">{t("verifyBody")}</p>
              </div>
              <Button
                type="button"
                className="h-auto bg-foreground py-2.5 whitespace-normal text-background hover:bg-foreground/90"
                disabled={state.pending}
                onClick={flow.confirm}
              >
                {flow.email ? t("confirmAs", { email: flow.email }) : t("confirmGoogle")}
              </Button>
              {state.verifyFailed ? <p role="alert">{t("verifyFailed")}</p> : null}
            </>
          ) : null}

          {state.step === "ready" ? (
            <>
              <p className="text-sm text-muted-foreground">{t("partnerNote")}</p>
              <div className="rounded-md bg-secondary px-3 py-3">
                {state.revealed ? (
                  <p className="text-sm">{t("shownInPartner")}</p>
                ) : (
                  <div
                    className="h-5 rounded bg-foreground/20 blur-[2px]"
                    role="img"
                    aria-label={t("hiddenLabel")}
                  />
                )}
              </div>
              <div className="flex gap-2">
                {state.revealed ? (
                  <Button type="button" variant="secondary" onClick={flow.hide}>
                    {t("hide")}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={state.pending}
                    onClick={flow.show}
                  >
                    {t("show")}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  disabled={state.pending}
                  onClick={flow.copy}
                >
                  {t("copy")}
                </Button>
              </div>
              {state.copied ? (
                <Alert variant="success">
                  <AlertDescription>{t("copied")}</AlertDescription>
                </Alert>
              ) : null}
              {state.partnerFailed ? <p role="alert">{t("verifyFailed")}</p> : null}
            </>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
