import { useMessages } from "next-intl";
import { DetailList, DetailRow } from "@/components/common/detail-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";
import { Panel, PreviewTitle } from "@/components/common/product-controls";

export function History({ account, ui, go, update }: ScreenProps) {
  const { rp, number, t } = useSimulationCopy();
  const messages: Record<string, string> = useMessages().simulation.statuses;
  const filters = [
    ["all", t("copy.all")],
    ["buy", t("copy.buy")],
    ["sell", t("copy.sell")],
    ["deposit", "Deposit"],
    ["withdraw", "Withdraw"],
    ["dividend", t("copy.dividends")],
    ["earn", "Earn"],
  ];
  const filter = ui.f ?? "all";
  const rows = account.txs.filter(
    ({ type }) =>
      filter === "all" || type === filter || (filter === "earn" && type.startsWith("earn")),
  );
  const active = account.txs.find(({ id }) => id === ui.tx);
  const getLabel = (type: string) =>
    filters.find(([key]) => key === type || (key === "earn" && type.startsWith("earn")))?.[1] ??
    type;
  const paymentOpen = (status: string) =>
    status === "Belum dibayar" || status === "Sedang diproses";
  return (
    <>
      <PreviewTitle title={t("copy.history")} />
      <Panel>
        <div className="flex flex-wrap gap-2">
          {filters.map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              variant={filter === key ? "secondary" : "ghost"}
              aria-pressed={filter === key}
              onClick={() => update({ f: key, tx: undefined })}
            >
              {label}
            </Button>
          ))}
        </div>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("copy.transaction")}</TableHead>
                <TableHead>{t("copy.method")}</TableHead>
                <TableHead>{t("copy.amount")}</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <Button variant="link" onClick={() => update({ tx: tx.id })}>
                      {getLabel(tx.type)} {tx.sym ?? ""}
                    </Button>
                    <p className="font-mono text-xs text-muted-foreground">{tx.id}</p>
                  </TableCell>
                  <TableCell>{tx.method ?? tx.token ?? "—"}</TableCell>
                  <TableCell className="font-mono">
                    {tx.idr ? rp(tx.idr) : number(tx.shares ?? 0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{messages[tx.status] ?? tx.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="py-10 text-center text-muted-foreground">{t("copy.no_transactions_yet")}</p>
        )}
      </Panel>
      <Drawer
        open={!!active}
        onOpenChange={(open) => {
          if (!open) update({ tx: undefined });
        }}
      >
        <DrawerContent>
          <div className="mx-auto grid w-full max-w-xl gap-4 p-4 pt-0">
            <DrawerHeader>
              <DrawerTitle>{t("copy.transaction_details")}</DrawerTitle>
              <DrawerDescription>{active?.id}</DrawerDescription>
            </DrawerHeader>
            {active && (
              <>
                <DetailList>
                  <DetailRow label={t("copy.transaction")} value={getLabel(active.type)} />
                  <DetailRow label="Status" value={messages[active.status] ?? active.status} />
                  <DetailRow
                    label={t("copy.amount")}
                    value={active.idr ? rp(active.idr) : number(active.shares ?? 0)}
                    mono
                  />
                  <DetailRow label={t("copy.method")} value={active.method ?? active.token} />
                </DetailList>
                {active.type === "deposit" && active.total && paymentOpen(active.status) && (
                  <Button onClick={() => go("pay", { depId: active.id })}>
                    {t("copy.continue_payment")}
                  </Button>
                )}
              </>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
