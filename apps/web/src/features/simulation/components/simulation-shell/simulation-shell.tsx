import type { ReactNode } from "react";
import Image from "next/image";
import {
  Bell,
  ChevronDown,
  Eye,
  EyeOff,
  History,
  House,
  Menu,
  Search,
  User,
  Wallet,
  ChartNoAxesCombined,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SimulationTicker } from "./components/simulation-ticker";
import { setLocale } from "@/i18n/set-locale";
import { cn } from "@/lib/utils";
import { positions } from "../../model/market";
import type { Destination, ScreenProps } from "../../model/simulation-types";
import { useSimulationCopy } from "../../model/use-simulation-copy";

export function SimulationShell({
  children,
  screen,
  account,
  ui,
  go,
  update,
}: ScreenProps & { children: ReactNode }) {
  const { localized, t, rp } = useSimulationCopy();
  const router = useRouter();
  const holdings = positions(account);
  const stockValue = holdings.reduce((sum, position) => sum + position.value, 0);
  const main = [
    ["home", t("copy.home")],
    ["markets", t("copy.markets")],
    ["stock", "Trade"],
    ["earn", "Earn"],
  ] as const;
  const accountMenus = [
    ["profil", t("copy.profile")],
    ["keamanan", t("copy.security")],
    ["bank", t("copy.bank_ewallet")],
    ["notif", t("copy.notifications")],
    ["tampilan", t("copy.appearance")],
    ["lanjutan", t("copy.advanced")],
  ] as const;
  const orders = [
    ["buy", t("copy.trading_history")],
    ["all", t("copy.all_transactions")],
    ["deposit", t("copy.deposit_history")],
    ["withdraw", t("copy.withdrawal_history")],
  ] as const;
  const notifications = [
    { id: "price", category: "trade", title: t("copy.apple_price_movement") },
    ...account.txs.map((tx) => ({
      id: tx.id,
      category: "trade",
      title: tx.method ?? tx.token ?? tx.type,
    })),
    { id: "sec-login", category: "security", title: t("copy.new_signin_from_chrome_on_macos") },
    { id: "sec-kyc", category: "security", title: t("copy.identity_verification_kyc_approved") },
    ...account.events.map(({ cat, title }, index) => ({
      id: `event-${index}`,
      category: cat,
      title: localized(title[0], title[1]),
    })),
    ...account.payouts.map(({ id, prov, no }) => ({
      id: `acc-${id}`,
      category: "account",
      title: `${prov} ${no}`,
    })),
  ];
  const unread = notifications.filter(({ id }) => !account.readN[id]).length;
  const visible = notifications
    .filter(({ category }) => !ui.ncat || ui.ncat === "all" || category === ui.ncat)
    .slice(0, 5);
  const name = account.user?.name ?? t("copy.account");
  const value = (amount: number) => (account.hideBal ? "••••••" : rp(amount));
  function markRead(ids: string[]) {
    go(
      screen,
      { ...ui, nsel: {} },
      { readN: { ...account.readN, ...Object.fromEntries(ids.map((id) => [id, true])) } },
    );
  }
  const active = (dest: Destination) =>
    screen === dest || (dest === "stock" && ["compare", "review", "success"].includes(screen));

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1550px] min-w-0 items-center gap-2 px-3 md:gap-4 md:px-6">
          <Button
            aria-label={t("copy.open_menu")}
            type="button"
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            onClick={() => update({ mnav: true })}
          >
            <Menu />
          </Button>
          <Button
            type="button"
            aria-label="1stocks"
            variant="ghost"
            className="h-10 shrink-0 p-0"
            onClick={() => go("home")}
          >
            <Image
              src="/brand/logo-dark.svg"
              alt=""
              width={99}
              height={27}
              className="h-[27px] object-contain max-[360px]:w-7 max-[360px]:object-cover max-[360px]:object-left"
            />
          </Button>
          <nav aria-label={t("copy.main_menu")} className="hidden items-center md:flex">
            {main.map(([dest, label]) => (
              <Button
                key={dest}
                type="button"
                variant="ghost"
                className={cn(
                  "h-[60px] rounded-none border-b-2 border-transparent px-2 text-muted-foreground aria-[current=page]:border-x-transparent aria-[current=page]:border-t-transparent",
                  active(dest) && "border-b-primary text-foreground",
                )}
                aria-current={active(dest) ? "page" : undefined}
                onClick={() => go(dest, dest === "stock" ? { sym: ui.sym } : {})}
              >
                {label}
                {dest === "earn" && (
                  <Badge className="hidden lg:inline-flex" variant="secondary">
                    APY 2,29%
                  </Badge>
                )}
              </Button>
            ))}
            <Popover
              open={ui.tnOpen === "order"}
              onOpenChange={(open) => update({ tnOpen: open ? "order" : undefined })}
            >
              <PopoverTrigger render={<Button variant="ghost" type="button" />}>
                Order
                <ChevronDown />
              </PopoverTrigger>
              <PopoverContent align="start" className="grid gap-1">
                {orders.map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    variant="ghost"
                    className="justify-start"
                    onClick={() =>
                      go(
                        key === "buy" ? "stock" : "history",
                        key === "buy" ? { bt: "hist" } : { f: key },
                      )
                    }
                  >
                    {label}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>
          </nav>
          <form
            className="hidden min-w-0 flex-1 lg:block"
            onSubmit={(event) => {
              event.preventDefault();
              const query = new FormData(event.currentTarget).get("q");
              go("markets", { q: typeof query === "string" ? query : "" });
            }}
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                name="q"
                type="search"
                aria-label={t("copy.search_stocks")}
                placeholder={t("copy.search_stocks_eg_apple")}
                className="pl-9"
              />
            </div>
          </form>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Button
              type="button"
              size="sm"
              className="bg-foreground text-background hover:bg-foreground/90"
              onClick={() => go("deposit")}
            >
              Deposit
            </Button>
            <Popover
              open={ui.tnOpen === "aset"}
              onOpenChange={(open) => update({ tnOpen: open ? "aset" : undefined })}
            >
              <PopoverTrigger render={<Button variant="ghost" type="button" size="sm" />}>
                {t("copy.assets")}
                <ChevronDown className="hidden sm:block" />
              </PopoverTrigger>
              <PopoverContent align="end" className="grid w-72 gap-3">
                <div className="flex items-center justify-between">
                  <span>{t("copy.total_assets")}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("copy.show_or_hide_balance")}
                    onClick={() => go(screen, ui, { hideBal: !account.hideBal })}
                  >
                    {account.hideBal ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
                <p className="font-serif text-3xl">{value(account.idr + stockValue)}</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={() => go("deposit")}>Deposit</Button>
                  <Button variant="outline" onClick={() => go("withdraw")}>
                    Withdraw
                  </Button>
                </div>
                <Button variant="ghost" className="justify-between" onClick={() => go("portfolio")}>
                  {t("copy.rupiah_balance")} <span className="font-mono">{value(account.idr)}</span>
                </Button>
                <Button variant="ghost" className="justify-between" onClick={() => go("portfolio")}>
                  {t("copy.stock_portfolio")} <span className="font-mono">{value(stockValue)}</span>
                </Button>
                <Button variant="ghost" className="justify-start" onClick={() => go("history")}>
                  {t("copy.asset_history")}
                </Button>
              </PopoverContent>
            </Popover>
            <Popover open={Boolean(ui.bell)} onOpenChange={(bell) => update({ bell })}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="outline"
                    className="relative"
                    aria-label={t("copy.notifications")}
                  />
                }
              >
                <Bell />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />
                )}
              </PopoverTrigger>
              <PopoverContent align="end" className="grid w-[min(340px,calc(100vw-2rem))] gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-lg">{t("copy.notifications")}</h2>
                  {unread > 0 ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => markRead(notifications.map(({ id }) => id))}
                    >
                      {t("copy.mark_all_as_read")}
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">{t("copy.all_read")}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {[
                    ["all", t("copy.all")],
                    ["trade", t("copy.transactions")],
                    ["security", t("copy.security")],
                    ["account", t("copy.bank_ewallet")],
                  ].map(([key, label]) => (
                    <Button
                      key={key}
                      type="button"
                      size="xs"
                      variant={key === (ui.ncat ?? "all") ? "secondary" : "ghost"}
                      aria-pressed={key === (ui.ncat ?? "all")}
                      onClick={() => update({ ncat: key, nsel: {} })}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                {visible.map(({ id, title }) => (
                  <div key={id} className="flex items-center gap-2 border-t border-border pt-2">
                    <Checkbox
                      aria-label={title}
                      checked={Boolean(ui.nsel?.[id])}
                      disabled={account.readN[id]}
                      onCheckedChange={(checked) => update({ nsel: { ...ui.nsel, [id]: checked } })}
                    />
                    <p className="text-sm">{title}</p>
                  </div>
                ))}
                {!visible.length && (
                  <p className="text-sm text-muted-foreground">
                    {t("copy.no_notifications_in_this_category")}
                  </p>
                )}
                <div className="flex flex-wrap justify-between gap-1">
                  {Object.values(ui.nsel ?? {}).some(Boolean) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        markRead(Object.keys(ui.nsel ?? {}).filter((id) => ui.nsel?.[id]))
                      }
                    >
                      {t("copy.mark_as_read")}
                    </Button>
                  )}
                  <Button variant="link" size="sm" onClick={() => go("history")}>
                    {t("copy.see_all")}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            <Popover
              open={ui.tnOpen === "acc"}
              onOpenChange={(open) => update({ tnOpen: open ? "acc" : undefined })}
            >
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    className="rounded-full"
                    size="icon-sm"
                    aria-label={t("copy.account_menu")}
                  />
                }
              >
                {name[0]}
              </PopoverTrigger>
              <PopoverContent align="end" className="grid gap-1">
                <div className="px-2 pb-2">
                  <strong>{name}</strong>
                  <p className="text-xs break-all text-muted-foreground">{account.user?.email}</p>
                </div>
                {accountMenus.map(([st, label]) => (
                  <Button
                    key={st}
                    variant="ghost"
                    className="justify-start"
                    onClick={() => go("settings", { st })}
                  >
                    {label}
                  </Button>
                ))}
                <div className="flex gap-1">
                  {(["id", "en"] as const).map((lang) => (
                    <Button
                      key={lang}
                      size="sm"
                      variant="outline"
                      onClick={() => void setLocale(lang).then(() => router.refresh())}
                    >
                      {lang === "id" ? "Indonesia" : "English"}
                    </Button>
                  ))}
                </div>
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
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>
      <SimulationTicker select={(sym) => go("stock", { sym })} />
      <main
        className="mx-auto grid w-full max-w-[1550px] gap-5 px-4 pt-5 pb-28 sm:px-6 md:pb-10"
        data-screen={screen}
      >
        {account.restricted && (
          <p
            role="alert"
            className="rounded-lg border border-alert-destructive-border bg-alert-destructive p-3 text-sm text-alert-destructive-foreground"
          >
            {t("copy.account_restricted_buying_and_deposits_are_unavailable")}
          </p>
        )}
        {children}
      </main>
      <nav
        aria-label={t("copy.mobile_navigation")}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {(
          [
            ["home", t("copy.home"), House],
            ["markets", t("copy.markets"), ChartNoAxesCombined],
            ["portfolio", t("copy.assets"), Wallet],
            ["history", t("copy.history"), History],
            ["settings", t("copy.account"), User],
          ] as const
        ).map(([dest, label, Icon]) => (
          <Button
            key={dest}
            className={cn(
              "h-14 min-w-0 flex-col gap-0.5 px-1 text-xs",
              active(dest) && "text-primary",
            )}
            variant="ghost"
            aria-current={active(dest) ? "page" : undefined}
            onClick={() => go(dest)}
          >
            <Icon />
            {label}
          </Button>
        ))}
      </nav>
      <Dialog open={Boolean(ui.mnav)} onOpenChange={(mnav) => update({ mnav })}>
        <DialogContent className="max-h-[85svh] overflow-auto">
          <DialogTitle>{t("copy.main_menu")}</DialogTitle>
          {main.map(([dest, label]) => (
            <Button key={dest} variant="ghost" className="justify-start" onClick={() => go(dest)}>
              {label}
            </Button>
          ))}
          <Button variant="ghost" className="justify-start" onClick={() => go("portfolio")}>
            {t("copy.asset_overview")}
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => go("deposit")}>
            Deposit
          </Button>
          <Button variant="ghost" className="justify-start" onClick={() => go("withdraw")}>
            Withdraw
          </Button>
          {orders.map(([key, label]) => (
            <Button
              key={key}
              variant="ghost"
              className="justify-start"
              onClick={() => go("history", { f: key })}
            >
              {label}
            </Button>
          ))}
          {accountMenus.map(([st, label]) => (
            <Button
              key={st}
              variant="ghost"
              className="justify-start"
              onClick={() => go("settings", { st })}
            >
              {label}
            </Button>
          ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
