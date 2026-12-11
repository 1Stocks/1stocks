import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { ArrowLeft, CheckCircle2, Clock3, Landmark, QrCode } from "lucide-react";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  banks,
  depositFees,
  depositMinimum,
  payoutSchema,
  wallets,
  withdrawalFee,
} from "../../model/funding";
import { nextTransaction } from "../../model/scenario-model";
import type { Method, Payout, ScreenProps, Transaction } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Amount, Choice, Panel, PreviewTitle } from "@/components/common/product-controls";

export function PayoutForm({
  account,
  ui,
  update,
  onAdd,
}: Pick<ScreenProps, "account" | "ui" | "update"> & { onAdd: (payout: Payout) => void }) {
  const { t } = useSimulationCopy();
  const [status, setStatus] = useState(ui.af?.st);
  const form = useForm<z.infer<typeof payoutSchema>>({
    resolver: zodResolver(payoutSchema),
    defaultValues: {
      kind: ui.af?.kind === "ewallet" ? "ewallet" : "bank",
      prov: ui.af?.prov ?? "BCA",
      no: ui.af?.no ?? "",
    },
  });
  const [kind, setKind] = useState(form.getValues("kind"));
  useEffect(() => {
    if (status !== "verifying") return;
    const timer = window.setTimeout(() => setStatus(undefined), 1400);
    return () => window.clearTimeout(timer);
  }, [status]);
  return (
    <form
      onSubmit={form.handleSubmit(({ kind, prov, no }) => {
        if (no.endsWith("0000") || no.endsWith("9999")) {
          setStatus(no.endsWith("0000") ? "notfound" : "mismatch");
          return;
        }
        onAdd({
          id: `P${account.payouts.length + 1}`,
          kind,
          prov,
          no: `••••${no.slice(-4)}`,
          name: (account.user?.name ?? "Rani Wijaya").toUpperCase(),
        });
        setStatus("ok");
      })}
    >
      <FieldGroup className="gap-3">
        <Controller
          name="kind"
          control={form.control}
          render={({ field }) => (
            <Choice
              label={t("copy.destination_type")}
              value={field.value}
              values={[
                ["bank", "Bank"],
                ["ewallet", "E-wallet"],
              ]}
              onValueChange={(value) => {
                const next = value === "ewallet" ? "ewallet" : "bank";
                field.onChange(next);
                setKind(next);
                form.setValue("prov", next === "bank" ? banks[0] : wallets[0]);
              }}
            />
          )}
        />
        <Controller
          name="prov"
          control={form.control}
          render={({ field }) => (
            <Choice
              label={t("copy.provider")}
              value={field.value}
              values={(kind === "bank" ? banks : wallets).map((name) => [name, name])}
              onValueChange={field.onChange}
            />
          )}
        />
        <Field data-invalid={!!form.formState.errors.no}>
          <FieldLabel htmlFor="sim-payout">{t("copy.bank_account_or_wallet_number")}</FieldLabel>
          <Input
            id="sim-payout"
            inputMode="numeric"
            aria-invalid={!!form.formState.errors.no}
            disabled={status === "verifying"}
            {...form.register("no")}
          />
          {form.formState.errors.no && <span role="alert">{t("payoutNumber")}</span>}
        </Field>
        {status && (
          <Alert
            variant={status === "ok" ? "success" : status === "verifying" ? "info" : "destructive"}
          >
            <AlertDescription>
              {
                {
                  ok: t("copy.destination_added"),
                  verifying: t("copy.verifying_account"),
                  mismatch: t("copy.the_account_holder_name_does_not_match"),
                  notfound: t("copy.the_number_could_not_be_found"),
                }[status]
              }
            </AlertDescription>
          </Alert>
        )}
        {status === "ok" ? (
          <Button type="button" onClick={() => update({ addOpen: false })}>
            {t("copy.done")}
          </Button>
        ) : (
          <Button type="submit" disabled={status === "verifying"}>
            {status === "verifying" ? <Spinner /> : t("copy.verify_destination")}
          </Button>
        )}
      </FieldGroup>
    </form>
  );
}

export function Deposit({ ui, account, go, update }: ScreenProps) {
  const { t, rp } = useSimulationCopy();
  const amount = ui.amt ?? 0;
  const method: Method = ui.method === "va" || (!ui.method && amount > 634_000) ? "va" : "qris";
  const bank = ui.af?.prov ?? "BCA";
  const fees = depositFees(amount, method);
  return (
    <>
      <PreviewTitle
        title={t("copy.rupiah_deposit")}
        description={t("copy.rupiah_lands_in_your_balance_and_can_be")}
      />
      {account.restricted ? (
        <Panel title={t("copy.deposits_unavailable")}>
          <Button onClick={() => go("withdraw")}>Withdraw</Button>
        </Panel>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel>
            <Amount
              label={t("copy.amount")}
              value={amount}
              set={(amt) => update({ amt })}
              warning={
                amount && amount < depositMinimum
                  ? `${t("copy.minimum_deposit")} ${rp(depositMinimum)}.`
                  : undefined
              }
              presets={[1e5, 5e5, 1e6, 5e6].map((value) => ({ value, label: rp(value) }))}
            />
            <Choice
              label={t("copy.method")}
              value={method}
              values={[
                ["va", "Virtual account"],
                ["qris", "QRIS"],
              ]}
              onValueChange={(method) => update({ method })}
            />
            {method === "va" && (
              <Choice
                label="Bank"
                value={bank}
                values={banks.map((bank) => [bank, bank])}
                onValueChange={(prov) => update({ af: { prov } })}
              />
            )}
            <DetailList>
              <DetailRow label={t("copy.added_to_balance_11")} value={rp(amount)} mono />
              <DetailRow
                label={method === "qris" ? t("copy.qris_fee") : t("copy.va_fee")}
                value={amount ? rp(fees.gateway) : "—"}
                mono
              />
              <DetailRow label={t("copy.platform_fee")} value={rp(fees.platform)} mono />
              <DetailRow label={t("copy.total_paid")} value={rp(fees.total)} mono />
            </DetailList>
            <Button
              disabled={amount < depositMinimum || !Number.isSafeInteger(amount)}
              onClick={() => {
                const tx = nextTransaction(account, {
                  type: "deposit",
                  status: "Belum dibayar",
                  idr: amount,
                  method: method === "va" ? `VA ${bank}` : "QRIS",
                  m: method,
                  bank,
                  total: fees.total,
                  ttl: method === "va" ? 86400 : 600,
                });
                go("pay", { depId: tx.id }, { txs: [tx, ...account.txs] });
              }}
            >
              {t("copy.continue_to_payment")}
            </Button>
          </Panel>
          <Panel title={t("copy.how_is_rupiah_held")}>
            <p className="text-sm text-muted-foreground">
              {t("copy.in_this_simulation_rupiah_is_converted_11_to")}
            </p>
          </Panel>
        </div>
      )}
    </>
  );
}

function PaymentDetails({
  transaction: tx,
  go,
  account,
  ui,
}: Pick<ScreenProps, "account" | "go" | "ui"> & { transaction: Transaction }) {
  const { t, rp } = useSimulationCopy();
  const [seconds, setSeconds] = useState(Math.max(0, tx.ttl ?? 0));
  const [copied, setCopied] = useState(false);
  const waiting = tx.status === "Belum dibayar";
  const status = waiting && seconds === 0 ? "Expired" : tx.status;
  const amount = tx.idr ?? 0;
  const qr = tx.m === "qris";
  const accountNumber = "0000 1STOCKS DEMO";
  useEffect(() => {
    if (!waiting) return;
    const deadline = Date.now() + Math.max(0, tx.ttl ?? 0) * 1000;
    const timeout = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining <= 0) window.clearInterval(timeout);
    }, 1000);
    return () => window.clearInterval(timeout);
  }, [tx.ttl, waiting]);
  const title =
    {
      "Belum dibayar": qr ? t("copy.scan_qris") : t("copy.pay_to_virtual_account"),
      "Sedang diproses": t("copy.payment_processing"),
      Berhasil: t("copy.payment_received"),
      Gagal: t("copy.payment_failed"),
      Expired: t("copy.payment_expired"),
    }[status] ?? status;
  function settle(next: "Sedang diproses" | "Berhasil") {
    if (status !== "Belum dibayar" && status !== "Sedang diproses") return;
    go("pay", ui, {
      idr: account.idr + (next === "Berhasil" ? amount : 0),
      txs: account.txs.map((item) => (item.id === tx.id ? { ...item, status: next } : item)),
    });
  }
  return (
    <Panel title={title}>
      {status === "Belum dibayar" &&
        (qr ? (
          <div className="grid justify-items-center gap-2 rounded-xl bg-foreground p-8 text-background">
            <QrCode className="size-24" />
            <strong>QRIS · DEMO</strong>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary p-3">
            <Landmark className="size-4" />
            <code>{accountNumber}</code>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                void navigator.clipboard.writeText(accountNumber).then(
                  () => setCopied(true),
                  () => setCopied(false),
                )
              }
            >
              {copied ? t("copy.copied") : t("copy.copy")}
            </Button>
          </div>
        ))}
      {status === "Sedang diproses" && (
        <p className="flex items-center gap-2 text-info">
          <Spinner />
          {t("copy.waiting_for_sample_confirmation")}
        </p>
      )}
      {status === "Berhasil" && (
        <Alert variant="success">
          <CheckCircle2 />
          <AlertDescription>
            {rp(amount)} {t("copy.has_been_added_to_your_rupiah_balance")}
          </AlertDescription>
        </Alert>
      )}
      {(status === "Expired" || status === "Gagal") && (
        <Alert variant="warning">
          <Clock3 />
          <AlertDescription>
            {t("copy.payment_did_not_complete_create_new_instructions_to")}
          </AlertDescription>
        </Alert>
      )}
      <DetailList>
        <DetailRow label={t("copy.method")} value={tx.method} />
        <DetailRow label={t("copy.total_paid")} value={rp(tx.total ?? amount)} mono />
        {status === "Belum dibayar" && (
          <DetailRow
            label={t("copy.time_remaining")}
            value={`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}
            mono
          />
        )}
      </DetailList>
      {status === "Belum dibayar" && (
        <Button onClick={() => settle("Sedang diproses")}>{t("copy.simulate_payment")}</Button>
      )}
      {status === "Sedang diproses" && (
        <Button onClick={() => settle("Berhasil")}>{t("copy.simulate_confirmation")}</Button>
      )}
      {(status === "Expired" || status === "Gagal") && (
        <Button onClick={() => go("deposit", { amt: amount, method: tx.m })}>
          {t("copy.create_again")}
        </Button>
      )}
      {status === "Berhasil" && (
        <Button onClick={() => go("portfolio")}>{t("copy.view_portfolio")}</Button>
      )}
      <Button variant="outline" onClick={() => go("history", { f: "deposit", tx: tx.id })}>
        {t("copy.deposit_history")}
      </Button>
    </Panel>
  );
}

export function Payment(props: ScreenProps) {
  const { t } = useSimulationCopy();
  const tx = props.account.txs.find(({ id }) => id === props.ui.depId);
  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <Button className="w-fit" variant="link" onClick={() => props.go("deposit")}>
        <ArrowLeft />
        {t("copy.edit_deposit")}
      </Button>
      <PreviewTitle title={t("copy.payment_instructions")} />
      {tx ? (
        <PaymentDetails
          key={`${tx.id}:${tx.status}:${props.scenario}`}
          {...props}
          transaction={tx}
        />
      ) : (
        <Panel>
          <p>{t("copy.no_payment_instructions_yet")}</p>
          <Button onClick={() => props.go("deposit")}>{t("copy.create_deposit")}</Button>
        </Panel>
      )}
    </div>
  );
}

export function Withdraw({ ui, account, go, update }: ScreenProps) {
  const { t, rp } = useSimulationCopy();
  const amount = ui.amt ?? 0;
  const payout = account.payouts.find((p) => p.id === account.payoutSel) ?? account.payouts[0];
  const fee = withdrawalFee(payout);
  const done = ui.wdDone;
  const over = amount > account.idr;
  function choose(id: string) {
    go("withdraw", { ...ui, destOpen: false, addOpen: false }, { payoutSel: id });
  }
  return (
    <>
      <PreviewTitle
        title="Withdraw"
        description={t("copy.send_rupiah_to_a_bank_account_or_ewallet")}
      />
      {done ? (
        <Panel title={t("copy.withdrawal_processing")} className="mx-auto w-full max-w-xl">
          <CheckCircle2 className="size-10 text-success" />
          <DetailList>
            <DetailRow label={t("copy.destination")} value={`${done.prov} ${done.no}`} />
            <DetailRow label={t("copy.transfer_fee")} value={rp(done.fee)} />
            <DetailRow label={t("copy.received")} value={rp(done.amt - done.fee)} mono />
          </DetailList>
          <Button onClick={() => go("history", { f: "withdraw", tx: done.id })}>
            {t("copy.view_history")}
          </Button>
        </Panel>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel>
            <DetailList>
              <DetailRow label={t("copy.rupiah_balance")} value={rp(account.idr)} mono />
            </DetailList>
            <Amount
              label={t("copy.amount")}
              value={amount}
              set={(amt) => update({ amt })}
              warning={over ? t("copy.exceeds_balance") : undefined}
              presets={[100_000, 500_000, account.idr]
                .filter((value, index, values) => values.indexOf(value) === index)
                .map((value) => ({ value, label: rp(value) }))}
            />
            <DetailList>
              <DetailRow label={t("copy.transfer_fee")} value={rp(fee)} mono />
              <DetailRow label={t("copy.received")} value={rp(Math.max(0, amount - fee))} mono />
            </DetailList>
            <Button
              disabled={!payout || over || amount <= fee || !Number.isSafeInteger(amount)}
              onClick={() => {
                if (!payout) return;
                const tx = nextTransaction(account, {
                  type: "withdraw",
                  status: "Diproses",
                  idr: amount,
                  method: `${payout.prov} ${payout.no}`,
                });
                go(
                  "withdraw",
                  { wdDone: { ...payout, id: tx.id, amt: amount, fee } },
                  { idr: account.idr - amount, txs: [tx, ...account.txs] },
                );
              }}
            >
              {t("copy.submit_withdrawal")}
            </Button>
          </Panel>
          <Panel title={t("copy.withdrawal_destination")}>
            {payout ? (
              <>
                <p>
                  {payout.prov} {payout.no} · {payout.name}
                </p>
                <Button variant="outline" onClick={() => update({ destOpen: true })}>
                  {t("copy.change_destination")}
                </Button>
              </>
            ) : (
              <p>{t("copy.no_destination_yet")}</p>
            )}
            <Button variant="outline" onClick={() => update({ addOpen: true, destOpen: false })}>
              {t("copy.add_bank_or_ewallet")}
            </Button>
            {ui.addOpen && (
              <PayoutForm
                account={account}
                ui={ui}
                update={update}
                onAdd={(item) =>
                  go("withdraw", ui, { payouts: [...account.payouts, item], payoutSel: item.id })
                }
              />
            )}
          </Panel>
        </div>
      )}
      <Dialog open={Boolean(ui.destOpen)} onOpenChange={(destOpen) => update({ destOpen })}>
        <DialogContent>
          <DialogTitle>{t("copy.choose_destination")}</DialogTitle>
          {account.payouts.map((item) => (
            <Button
              variant={payout?.id === item.id ? "secondary" : "outline"}
              key={item.id}
              onClick={() => choose(item.id)}
            >
              {item.prov} · {item.no}
            </Button>
          ))}
          <Button variant="link" onClick={() => update({ destOpen: false, addOpen: true })}>
            {t("copy.add_bank_or_ewallet")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
