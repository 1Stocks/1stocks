"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWalletSession } from "@/features/account/model/use-wallet-session";

export function DocumentFrame({
  title,
  back,
  children,
}: {
  title: string;
  back: string;
  children: ReactNode;
}) {
  const session = useWalletSession();
  const signedIn = session.status === "signed-in";

  if (signedIn) {
    return (
      <div className="grid gap-4 lg:gap-6">
        <h1 className="text-lg font-semibold">{title}</h1>
        
        <Card>
          <CardContent>
            {children}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>
          <h1 className="text-lg font-semibold">{title}</h1>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {children}
        <Button
          variant="secondary"
          className="w-fit"
          nativeButton={false}
          render={<Link href="/" />}
        >
          {back}
        </Button>
      </CardContent>
    </Card>
  );
}
