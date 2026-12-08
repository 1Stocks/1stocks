import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TradingProfile } from "@/types/trading-profile.types";

export async function IssuerLogicPage({ profile }: { profile: TradingProfile }) {
  const t = await getTranslations("buyStock");
  const rows = profile.issuerLogic;

  return (
    <div className="grid gap-4">
      <Button
        variant="link"
        nativeButton={false}
        render={<Link href={`/stocks/${profile.ticker.toLowerCase()}`} />}
      >
        {t("editAmount")}
      </Button>
      <h1 className="text-2xl font-semibold">{t("trade.why.title")}</h1>
      <Alert>
        <AlertDescription>{t("trade.why.internal")}</AlertDescription>
      </Alert>
      <p className="max-w-prose text-sm text-muted-foreground">
        {t("trade.why.intro", { name: profile.displayName })}
      </p>
      {rows && rows.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("trade.why.token")}</TableHead>
              <TableHead>{t("trade.why.issuer")}</TableHead>
              <TableHead>{t("trade.why.entity")}</TableHead>
              <TableHead>{t("trade.why.chain")}</TableHead>
              <TableHead>{t("trade.why.collateral")}</TableHead>
              <TableHead>{t("trade.why.dividend")}</TableHead>
              <TableHead>{t("trade.why.fees")}</TableHead>
              <TableHead>{t("trade.why.transfer")}</TableHead>
              <TableHead>{t("trade.why.ratio")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.token}>
                <TableCell>{row.token}</TableCell>
                <TableCell>{row.issuer}</TableCell>
                <TableCell>{row.legalEntity}</TableCell>
                <TableCell>{row.chain}</TableCell>
                <TableCell>{row.collateral}</TableCell>
                <TableCell>{row.dividend}</TableCell>
                <TableCell>{row.fees}</TableCell>
                <TableCell>{row.transfer}</TableCell>
                <TableCell className="font-mono tabular-nums">{row.sharesPerToken}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-sm text-muted-foreground">{t("trade.why.empty")}</p>
      )}
    </div>
  );
}
