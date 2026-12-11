import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Check, Clock3, Fingerprint, Globe2, ScanFace, ShieldCheck, Wallet } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { checkProfile, profileSchema, type ProfileForm } from "../../model/profile-schema";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { RiskDisclaimer } from "@/features/onboarding/components/risk-disclaimer";
import { WelcomeContent } from "@/features/onboarding/components/welcome-content";
import { Choice, Panel, PreviewTitle } from "@/components/common/product-controls";

const demoUser = { name: "Rani Wijaya", email: "rani.wijaya@contoh.id" };
const demoProfile = {
  name: demoUser.name,
  dob: "1994-03-12",
  cit: "Indonesia",
  country: "Indonesia",
  birth: "Indonesia",
  cc: "+62",
  phone: "",
  us: false,
};

function ProfileFields({ ui, go, account }: ScreenProps) {
  const { t } = useSimulationCopy();
  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { ...demoProfile, ...ui.pf, name: ui.name ?? ui.pf?.name ?? demoProfile.name },
  });
  const errors = form.formState.errors;
  const countries = (["Indonesia", "Singapura", "Malaysia", "Amerika Serikat"] as const).map(
    (key) => [key, t(`countries.${key}`)] as const,
  );
  return (
    <form
      onSubmit={form.handleSubmit((pf) =>
        go(
          "kyc",
          { stage: "live", pf },
          {
            user: {
              ...demoUser,
              ...account.user,
              name: pf.name,
              dob: pf.dob,
              cit: pf.cit,
              country: pf.country,
            },
          },
        ),
      )}
    >
      <FieldGroup>
        <Alert variant="success">
          <Check />
          <AlertDescription>{t("copy.sample_data_has_been_filled_in_review_it")}</AlertDescription>
        </Alert>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="sim-name">{t("copy.full_name")}</FieldLabel>
          <Input id="sim-name" aria-invalid={!!errors.name} {...form.register("name")} />
          {errors.name && <span role="alert">{t("profileName")}</span>}
        </Field>
        <Field data-invalid={!!errors.dob}>
          <FieldLabel htmlFor="sim-dob">{t("copy.date_of_birth")}</FieldLabel>
          <Input id="sim-dob" type="date" aria-invalid={!!errors.dob} {...form.register("dob")} />
          {errors.dob && <span role="alert">{t("profileDate")}</span>}
        </Field>
        {(
          [
            ["cit", t("copy.citizenship")],
            ["country", t("copy.country_of_residence")],
            ["birth", t("copy.country_of_birth")],
          ] as const
        ).map(([name, label]) => (
          <Controller
            key={name}
            control={form.control}
            name={name}
            render={({ field }) => (
              <Choice
                label={label}
                values={countries}
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
        ))}
        <div className="grid grid-cols-[6rem_1fr] gap-2">
          <Controller
            control={form.control}
            name="cc"
            render={({ field }) => (
              <Choice
                label={t("copy.country_code")}
                values={["+62", "+65", "+60", "+1"].map((code) => [code, code])}
                value={field.value}
                onValueChange={field.onChange}
              />
            )}
          />
          <Field data-invalid={!!errors.phone || ui.err === "phone"}>
            <FieldLabel htmlFor="sim-phone">{t("copy.phone_number")}</FieldLabel>
            <Input
              id="sim-phone"
              type="tel"
              placeholder="812 3456 7890"
              aria-invalid={!!errors.phone || ui.err === "phone"}
              {...form.register("phone")}
            />
            {(errors.phone || ui.err === "phone") && (
              <span className="text-warning" role="alert">
                {t("profilePhone")}
              </span>
            )}
          </Field>
        </div>
        <Controller
          control={form.control}
          name="us"
          render={({ field }) => (
            <FieldLabel className="items-start font-normal">
              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              {t("copy.i_am_not_a_us_citizen_resident_or")}
            </FieldLabel>
          )}
        />
        <Button type="submit">{t("copy.continue_to_face_verification")}</Button>
      </FieldGroup>
    </form>
  );
}

function Welcome({ account, ui, go }: ScreenProps) {
  const { t } = useSimulationCopy();
  const error = {
    cancel: t("copy.signin_was_cancelled"),
    blocked: t("copy.the_browser_blocked_the_popup"),
    network: t("copy.couldnt_connect_to_google"),
    denied: t("copy.the_google_account_was_rejected"),
  }[ui.gres ?? ""];
  return (
    <>
      <WelcomeContent
        notice={
          ui.expired || error ? (
            <Alert variant="warning">
              <AlertDescription>
                {error ?? t("copy.your_session_has_expired_sign_in_again_to")}
              </AlertDescription>
            </Alert>
          ) : undefined
        }
        actions={
          <>
            <Button
              type="button"
              onClick={() =>
                account.geo !== "ID" ? go("geo") : go("welcome", {}, { gpop: "choose" })
              }
            >
              {t("copy.sign_in_with_google")}
            </Button>
            <Button type="button" variant="outline" onClick={() => go("help")}>
              {t("copy.how_it_works")}
            </Button>
          </>
        }
      />
      <Dialog
        open={Boolean(account.gpop)}
        onOpenChange={(open) => {
          if (!open) go("welcome", { gres: "cancel" }, { gpop: undefined });
        }}
      >
        <DialogContent>
          <DialogTitle>{t("copy.choose_an_account")}</DialogTitle>
          <DialogDescription>
            {t("copy.use_the_sample_account_to_continue_to_1stocks")}
          </DialogDescription>
          <Button
            type="button"
            variant="secondary"
            disabled={account.gpop === "loading"}
            onClick={() => go("setup", { step: 0 }, { user: demoUser, gpop: undefined })}
          >
            {account.gpop === "loading" ? <Spinner /> : demoUser.email}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Onboarding(props: ScreenProps) {
  const { account, screen, scenario, ui, go, update } = props;
  const { t } = useSimulationCopy();
  useEffect(() => {
    if (scenario !== undefined) return;
    const step = ui.step ?? 0;
    if (screen === "setup" && !ui.fail && step < 3) {
      const timer = window.setTimeout(() => update({ step: step + 1 }), 520);
      return () => window.clearTimeout(timer);
    }
  }, [screen, scenario, ui.step, ui.fail, update]);
  if (screen === "welcome") return <Welcome {...props} />;

  const next = t("copy.continue");
  const retry = t("copy.try_again");
  const home = t("copy.back_to_welcome");
  const checks = ui.checks ?? [0, 0, 0, 0];
  const fail = ui.fail;
  const stage = ui.stage ?? "intro";
  const mode = ui.mode ?? "checking";
  const p = ui.pf;
  const titles = {
    geo:
      account.geo === "VPN"
        ? t("copy.turn_off_your_vpn_to_continue")
        : t("copy.1stocks_is_not_available_in_your_region"),
    setup: t("copy.setting_up_your_account"),
    kyc: t("copy.verify_identity"),
    profile: t("copy.review_your_details"),
    uscheck: t("copy.verify_us_status"),
    disclaimer: t("copy.understand_the_risks"),
  };
  const stages = {
    intro: t("copy.we_work_with_sumsub_to_verify_identity"),
    ktp: t("copy.waiting_for_id_card_photo"),
    live: t("copy.waiting_for_face_verification"),
    ktp_fail: t("copy.id_card_could_not_be_read"),
    live_fail: t("copy.face_verification_failed"),
    cancel: t("copy.sumsub_was_closed"),
  };
  const errors = {
    provider: t("copy.the_wallet_provider_connection_dropped"),
    offline: t("copy.your_internet_connection_dropped_during_setup"),
    timeout: t("copy.the_wallet_provider_did_not_respond_within_30"),
    session: t("copy.your_google_session_expired_before_setup_finished"),
    idrx: t("copy.your_account_is_ready_the_rupiah_balance_is"),
  };
  return (
    <section className="mx-auto grid min-h-[74svh] w-full max-w-lg content-center gap-5 py-8">
      <Image src="/brand/logo-dark.svg" alt="1stocks" width={106} height={28} />
      <Panel title={<PreviewTitle title={titles[screen as keyof typeof titles]} />}>
        {screen === "geo" && (
          <>
            <Alert variant="warning">
              <Globe2 />
              <AlertDescription>
                {account.geo === "VPN"
                  ? t("copy.we_cant_verify_your_location_while_a_vpn")
                  : t("copy.the_sample_connection_was_detected_in_the_united")}
              </AlertDescription>
            </Alert>
            <Button
              type="button"
              disabled={ui.checking}
              onClick={() => go("welcome", {}, { geo: "ID" })}
            >
              {ui.checking ? (
                <>
                  <Spinner />
                  {t("copy.checking_location")}
                </>
              ) : (
                retry
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => go("welcome")}>
              {home}
            </Button>
          </>
        )}
        {screen === "setup" && (
          <>
            {[
              t("copy.google_account_verified"),
              t("copy.creating_your_secure_account"),
              t("copy.setting_up_your_rupiah_balance"),
            ].map((label, i) => (
              <div className="flex items-center gap-3" key={label}>
                {(ui.step ?? 0) > i ? (
                  <Check className="size-4 text-success" />
                ) : (ui.step ?? 0) === i && !fail ? (
                  <Spinner />
                ) : (
                  <Clock3 className="size-4 text-muted-foreground" />
                )}
                {label}
              </div>
            ))}
            {fail && (
              <Alert variant="destructive">
                <AlertDescription>{errors[fail as keyof typeof errors]}</AlertDescription>
              </Alert>
            )}
            {((ui.step ?? 0) >= 3 || fail === "idrx") && (
              <Button
                type="button"
                onClick={() => go("kyc", {}, { user: account.user ?? demoUser })}
              >
                {next}
              </Button>
            )}
            {fail && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  fail === "session"
                    ? go("welcome", { expired: true })
                    : go("setup", { step: ui.step })
                }
              >
                {retry}
              </Button>
            )}
          </>
        )}
        {screen === "kyc" && (
          <>
            <div className="grid justify-items-center gap-4 py-4 text-center">
              {stage.startsWith("live") ? (
                <ScanFace className="size-12 text-primary" />
              ) : (
                <Fingerprint className="size-12 text-primary" />
              )}
              <p>{stages[stage as keyof typeof stages]}</p>
            </div>
            {stage === "live" || stage === "live_fail" ? (
              <Button
                type="button"
                onClick={() =>
                  stage === "live_fail"
                    ? update({ stage: "live" })
                    : go("uscheck", { mode: "checking", pf: p ?? { ...demoProfile, us: true } })
                }
              >
                {stage === "live_fail" ? retry : t("copy.use_sample_face_verification")}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() =>
                  stage === "ktp" ? go("profile", { pf: p }) : update({ stage: "ktp" })
                }
              >
                {stage === "intro"
                  ? t("copy.start_verification")
                  : stage === "ktp"
                    ? t("copy.use_sample_id_card")
                    : retry}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              onClick={() => (stage === "cancel" ? go("welcome") : update({ stage: "cancel" }))}
            >
              {stage === "cancel" ? home : t("copy.close")}
            </Button>
          </>
        )}
        {screen === "profile" && <ProfileFields {...props} />}
        {screen === "uscheck" && (
          <>
            <Alert
              variant={mode === "blocked" ? "destructive" : mode === "ok" ? "success" : "warning"}
            >
              <ShieldCheck />
              <AlertDescription>
                {
                  {
                    checking: t("copy.checking_us_status"),
                    blocked: t("copy.1stocks_is_unavailable_to_us_persons"),
                    indicia: ui.ind?.includes("phone")
                      ? t("copy.your_phone_number_uses_the_1_calling_code")
                      : t("copy.the_data_shows_a_us_place_of_birth"),
                    pending:
                      ui.via === "email"
                        ? t("copy.the_sample_documents_were_sent_via_email")
                        : t("copy.documents_under_review"),
                    ok: t("copy.documents_approved"),
                  }[mode]
                }
              </AlertDescription>
            </Alert>
            {mode === "checking" && (
              <Button type="button" onClick={() => update(checkProfile({ ...demoProfile, ...p }))}>
                {t("copy.see_verification_result")}
              </Button>
            )}
            {mode === "ok" && (
              <Button type="button" onClick={() => go("disclaimer")}>
                {next}
              </Button>
            )}
            {mode === "indicia" && ui.ind?.includes("birth") && (
              <Button type="button" onClick={() => update({ mode: "pending", via: "email" })}>
                {t("copy.simulate_submitting_documents")}
              </Button>
            )}
            {(mode === "blocked" || mode === "indicia") && (
              <Button type="button" variant="outline" onClick={() => go("profile", { pf: p })}>
                {t("copy.edit_answers")}
              </Button>
            )}
            {mode === "indicia" && (
              <Button type="button" variant="ghost" onClick={() => update({ mode: "blocked" })}>
                {t("copy.i_am_a_us_person")}
              </Button>
            )}
            {(mode === "blocked" || mode === "pending") && (
              <Button type="button" variant="outline" onClick={() => go("welcome")}>
                {home}
              </Button>
            )}
          </>
        )}
        {screen === "disclaimer" && (
          <>
            {[
              t("copy.stock_tokens_provide_rights_from_the_issuer_without"),
              t("copy.issuers_reinvest_dividends"),
              t("copy.outside_us_market_hours_prices_may_differ_and"),
              t("copy.investments_can_lose_value_1stocks_does_not_give"),
            ].map((label, i) => (
              <FieldLabel key={label} className="items-start font-normal">
                <Checkbox
                  checked={Boolean(checks[i])}
                  onCheckedChange={(on) =>
                    update({ checks: checks.map((v, idx) => (idx === i ? Number(on) : v)) })
                  }
                />
                {label}
              </FieldLabel>
            ))}
            <Button
              type="button"
              disabled={!checks.every(Boolean)}
              onClick={() => go("home", {}, { user: account.user ?? demoUser })}
            >
              <Wallet data-icon="inline-start" />
              {t("copy.start_using_1stocks")}
            </Button>
            <RiskDisclaimer />
          </>
        )}
        <Button variant="link" nativeButton={false} render={<Link href="/" />}>
          {t("copy.application_welcome_page")}
        </Button>
      </Panel>
    </section>
  );
}
