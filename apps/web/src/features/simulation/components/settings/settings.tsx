import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { setLocale } from "@/i18n/set-locale";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { PayoutForm } from "../funding";
import { Choice, Panel, PreviewTitle } from "@/components/common/product-controls";

export function Settings({ account, ui, go, update }: ScreenProps) {
  const { t, locale } = useSimulationCopy();
  const router = useRouter();
  const [slippage, setSlippage] = useState("0.5");
  const [preferences, setPreferences] = useState({ price: true, transaction: true, news: false });
  const panel = ui.st ?? "profil";
  const user = account.user;
  const sections = [
    ["profil", t("copy.profile")],
    ["keamanan", t("copy.security")],
    ["bank", t("copy.bank_ewallet")],
    ["notif", t("copy.notifications")],
    ["tampilan", t("copy.appearance")],
    ["lanjutan", t("copy.advanced")],
  ];
  return (
    <div className="grid items-start gap-4 md:grid-cols-[14rem_minmax(0,1fr)]">
      <Panel>
        <nav aria-label={t("copy.settings")} className="grid gap-1">
          {sections.map(([id, title]) => (
            <Button
              key={id}
              variant={panel === id ? "secondary" : "ghost"}
              className="justify-start"
              aria-current={panel === id ? "page" : undefined}
              onClick={() => update({ st: id, addOpen: false })}
            >
              {title}
            </Button>
          ))}
          <Button variant="ghost" className="justify-start" onClick={() => go("help")}>
            {t("copy.help")}
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => go("legal")}>
            Disclaimer
          </Button>
          <Button
            variant="ghost"
            className="justify-start text-destructive"
            onClick={() => go("welcome", {}, { user: null, gpop: undefined })}
          >
            {t("copy.sign_out")}
          </Button>
        </nav>
      </Panel>
      <Panel title={<PreviewTitle title={sections.find(([id]) => id === panel)?.[1]} />}>
        {panel === "profil" && (
          <>
            <div>
              <p className="text-lg font-semibold">{user?.name ?? "Rani Wijaya"}</p>
              <p className="text-sm text-muted-foreground">
                {user?.email ?? "rani.wijaya@contoh.id"} · Google
              </p>
            </div>
            <DetailList>
              <DetailRow label={t("copy.citizenship")} value={user?.cit ?? "Indonesia"} />
              <DetailRow
                label={t("copy.country_of_residence")}
                value={user?.country ?? "Indonesia"}
              />
              <DetailRow label={t("copy.date_of_birth")} value={user?.dob ?? "1994-03-12"} />
            </DetailList>
            <h2 className="font-serif text-2xl">{t("copy.us_person_check")}</h2>
            <DetailList>
              <DetailRow label={t("copy.selfdeclaration")} value={t("copy.not_a_us_person")} />
              <DetailRow label={t("copy.signin_ip_location")} value="Indonesia" />
              <DetailRow
                label="US indicia"
                value={
                  user?.indicia === "cured"
                    ? t("copy.found_resolved_with_documents")
                    : t("copy.none_found")
                }
              />
              <DetailRow
                label={t("copy.identity_documents_kyc")}
                value={
                  <Badge variant={account.restricted ? "destructive" : "secondary"}>
                    {account.restricted
                      ? t("copy.rejected_us_citizenship")
                      : ui.kyc === "pending"
                        ? t("copy.under_review")
                        : t("copy.verified")}
                  </Badge>
                }
              />
            </DetailList>
          </>
        )}
        {panel === "bank" && (
          <>
            {account.payouts.map((payout) => (
              <div
                key={payout.id}
                className="flex flex-wrap items-center justify-between gap-1 border-b border-border pb-2 text-sm"
              >
                <span>
                  {payout.prov} {payout.no} · {payout.name}
                </span>
                {account.payoutSel === payout.id ? (
                  <Badge variant="secondary">{t("copy.primary")}</Badge>
                ) : (
                  <Button
                    variant="link"
                    onClick={() => go("settings", ui, { payoutSel: payout.id })}
                  >
                    {t("copy.make_primary")}
                  </Button>
                )}
              </div>
            ))}
            {ui.addOpen ? (
              <PayoutForm
                account={account}
                ui={ui}
                update={update}
                onAdd={(payout) =>
                  go("settings", ui, {
                    payoutSel: payout.id,
                    payouts: [...account.payouts, payout],
                  })
                }
              />
            ) : (
              <Button onClick={() => update({ addOpen: true })}>
                {t("copy.add_bank_or_ewallet")}
              </Button>
            )}
          </>
        )}
        {panel === "keamanan" && (
          <>
            <DetailList>
              <DetailRow
                label={t("copy.signin_method")}
                value={`Google · ${user?.email ?? "rani.wijaya@contoh.id"}`}
              />
              <DetailRow label={t("copy.active_device")} value="Chrome · macOS" />
            </DetailList>
            <Button variant="outline" onClick={() => go("export")}>
              Export key
            </Button>
          </>
        )}
        {panel === "notif" &&
          (
            [
              ["price", t("copy.price_moves_above_3_on_stocks_you_own")],
              ["transaction", t("copy.deposit_buy_sell_and_withdrawal_status")],
              ["news", t("copy.product_news_and_new_stocks")],
            ] as const
          ).map(([key, label]) => (
            <FieldLabel key={key} className="justify-between py-2 font-normal">
              {label}
              <Switch
                checked={preferences[key]}
                onCheckedChange={(checked) => setPreferences({ ...preferences, [key]: checked })}
              />
            </FieldLabel>
          ))}
        {panel === "tampilan" && (
          <>
            <Choice
              label={t("copy.display_currency")}
              value={account.cur}
              values={[
                ["IDR", "IDR"],
                ["USD", "USD"],
              ]}
              onValueChange={(cur) => go("settings", ui, { cur })}
            />
            <Choice
              label={t("copy.language")}
              value={locale}
              values={[
                ["id", "Indonesia"],
                ["en", "English"],
              ]}
              onValueChange={(lang) =>
                void setLocale(lang === "en" ? "en" : "id").then(() => router.refresh())
              }
            />
          </>
        )}
        {panel === "lanjutan" && (
          <>
            <DetailList>
              <DetailRow label={t("copy.wallet_provider")} value="Privy (embedded wallet)" />
              <DetailRow label={t("copy.supported_chains")} value="Solana · Ethereum · BNB Chain" />
            </DetailList>
            <Choice
              label="Slippage"
              value={slippage}
              values={[
                ["0.5", "0.5%"],
                ["1", "1%"],
                ["2", "2%"],
              ]}
              onValueChange={setSlippage}
            />
            <Button variant="outline" onClick={() => go("export")}>
              Export key
            </Button>
          </>
        )}
      </Panel>
    </div>
  );
}

export function Export({ account, ui, go, update }: ScreenProps) {
  const { t } = useSimulationCopy();
  const [offline, setOffline] = useState(false);
  const [understood, setUnderstood] = useState(false);
  const state = ui.ex ?? "warn";
  const sampleKey = "1STOCKS-DEMO-SAMPLE-KEY";
  return (
    <div className="grid max-w-xl gap-4">
      <Button className="w-fit" variant="link" onClick={() => go("settings", { st: "keamanan" })}>
        <ArrowLeft />
        {t("copy.settings")}
      </Button>
      <PreviewTitle title="Export key" />
      <Panel>
        {state === "warn" && (
          <>
            <Alert variant="destructive">
              <ShieldAlert />
              <AlertDescription>
                {t("copy.never_share_your_key_anyone_who_has_it")}
              </AlertDescription>
            </Alert>
            <FieldLabel className="items-start font-normal">
              <Checkbox checked={offline} onCheckedChange={setOffline} />
              {t("copy.i_will_store_it_offline")}
            </FieldLabel>
            <FieldLabel className="items-start font-normal">
              <Checkbox checked={understood} onCheckedChange={setUnderstood} />
              {t("copy.i_understand_the_risk_of_exposing_the_key")}
            </FieldLabel>
            <Button disabled={!offline || !understood} onClick={() => update({ ex: "verify" })}>
              {t("copy.continue")}
            </Button>
          </>
        )}
        {state === "verify" && (
          <>
            <h2 className="font-serif text-2xl">{t("copy.confirm_with_google")}</h2>
            <Button onClick={() => update({ ex: "show" })}>
              {t("copy.confirm_as")} {account.user?.email ?? "rani.wijaya@contoh.id"}
            </Button>
          </>
        )}
        {["show", "copied"].includes(state) && (
          <>
            <p className="text-sm text-muted-foreground">
              {t("copy.this_is_a_sample_export_screen_the_actual")}
            </p>
            <p className="rounded-lg border border-border bg-secondary p-3 font-mono break-all">
              {ui.reveal ? sampleKey : "••••••••••••••••••••••••"}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => update({ reveal: !ui.reveal })}>
                {ui.reveal ? t("copy.hide") : t("copy.show")}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  void navigator.clipboard.writeText(sampleKey).then(
                    () => update({ ex: "copied" }),
                    () => update({ ex: "show" }),
                  )
                }
              >
                {t("copy.copy")}
              </Button>
            </div>
            {state === "copied" && (
              <Alert variant="success">
                <AlertDescription>{t("copy.sample_key_copied")}</AlertDescription>
              </Alert>
            )}
          </>
        )}
        <Button variant="link" nativeButton={false} render={<Link href="/settings/export-key" />}>
          {t("copy.open_app_key_export")}
        </Button>
      </Panel>
    </div>
  );
}
