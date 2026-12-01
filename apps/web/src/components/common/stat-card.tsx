import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  change,
  trend,
}: {
  label: ReactNode;
  value: ReactNode;
  change?: ReactNode;
  trend?: "positive" | "destructive";
}) {
  return (
    <Card className="gap-0">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        {change && trend ? (
          <CardAction>
            <Badge variant={trend}>{change}</Badge>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        <p className="font-mono text-2xl font-semibold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}
