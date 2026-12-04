"use client";

import {
  PrivyProvider,
  useLogin,
  useModalStatus,
  usePrivy,
  type PrivyClientConfig,
  type User,
} from "@privy-io/react-auth";
import { useCreateWallet, useWallets } from "@privy-io/react-auth/solana";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { brandColors } from "@/lib/brand-colors";
import { E2eFixtureSession } from "./e2e-fixture-session";
import { readE2eFixtureCookie, type E2eFixture } from "./model/e2e-fixture";
import { type WalletSession, WalletSessionContext } from "./model/use-wallet-session";
import { embeddedSolanaAddress, isPrivyAppIdValid } from "./model/session-policy";

function subscribeToE2eFixture() {
  return () => {};
}

function readClientE2eFixture(): E2eFixture | null {
  if (process.env.NEXT_PUBLIC_E2E_FIXTURES !== "1") return null;
  return readE2eFixtureCookie(document.cookie);
}

function useE2eFixture(): E2eFixture | null {
  return useSyncExternalStore(subscribeToE2eFixture, readClientE2eFixture, () => null);
}

const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID || undefined;
const clientId = process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID || undefined;

function getOriginStatus() {
  const { protocol, hostname } = window.location;
  return protocol === "https:" || hostname === "localhost" || hostname === "127.0.0.1"
    ? "ready"
    : "misconfigured";
}

const subscribeOrigin = () => () => {};
const getServerOriginStatus = () => "loading" as const;

export function PrivySessionProvider({ children }: { children: ReactNode }) {
  const fixture = useE2eFixture();
  if (fixture) return <E2eFixtureSession initial={fixture}>{children}</E2eFixtureSession>;
  return <LiveSession>{children}</LiveSession>;
}

function LiveSession({ children }: { children: ReactNode }) {
  const t = useTranslations("account");
  const origin = useSyncExternalStore<"loading" | "ready" | "misconfigured">(
    subscribeOrigin,
    getOriginStatus,
    getServerOriginStatus,
  );
  const config = useMemo<PrivyClientConfig>(
    () => ({
      loginMethods: ["google"],
      appearance: {
        walletChainType: "solana-only",
        theme: brandColors.background,
        accentColor: brandColors.primary,
        logo: "/brand/logo-dark.svg",
        landingHeader: t("privy.landingHeader"),
        loginMessage: t("privy.loginMessage"),
      },
      embeddedWallets: {
        showWalletUIs: false,
        solana: { createOnLogin: "off" },
      },
      externalWallets: { disableAllExternalWallets: true },
    }),
    [t],
  );
  if (!appId) return children;
  const status = isPrivyAppIdValid(appId) ? origin : "misconfigured";
  if (status !== "ready") {
    return (
      <WalletSessionContext.Provider value={{ status }}>{children}</WalletSessionContext.Provider>
    );
  }

  return (
    <PrivyProvider appId={appId} clientId={clientId} config={config}>
      <SessionBridge>{children}</SessionBridge>
    </PrivyProvider>
  );
}

function useReadinessTimeout(ready: boolean) {
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setTimedOut(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [ready]);
  return !ready && timedOut;
}

function SessionBridge({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { ready, authenticated, user, logout } = usePrivy();
  const { isOpen } = useModalStatus();
  const [loginFailed, setLoginFailed] = useState(false);
  const { login: openLogin } = useLogin({
    onComplete: () => {
      if (window.location.pathname === "/") router.replace("/home");
    },
    onError: (error) => {
      setLoginFailed(error !== "exited_auth_flow");
    },
  });
  const sessionReady = ready && (!authenticated || user !== null);
  const timedOut = useReadinessTimeout(sessionReady);

  const login = useCallback(() => {
    if (isOpen) return;
    setLoginFailed(false);
    try {
      openLogin();
    } catch {
      setLoginFailed(true);
    }
  }, [isOpen, openLogin]);

  const signedOutSession = useMemo<WalletSession>(
    () =>
      sessionReady
        ? { status: "signed-out", login, pending: isOpen, failed: loginFailed }
        : { status: timedOut ? "unavailable" : "loading" },
    [sessionReady, login, isOpen, loginFailed, timedOut],
  );

  if (sessionReady && authenticated && user) {
    return (
      <AuthenticatedSession
        key={user.id}
        user={user}
        logout={async () => {
          await logout();
          setLoginFailed(false);
        }}
      >
        {children}
      </AuthenticatedSession>
    );
  }

  return (
    <WalletSessionContext.Provider value={signedOutSession}>
      {children}
    </WalletSessionContext.Provider>
  );
}

function AuthenticatedSession({
  user,
  logout,
  children,
}: {
  user: User;
  logout: () => Promise<void>;
  children: ReactNode;
}) {
  const { getAccessToken } = usePrivy();
  const { ready: walletsReady } = useWallets();
  const { createWallet } = useCreateWallet();
  const [logoutAction, setLogoutAction] = useState<"idle" | "pending" | "failed">("idle");
  const [attempt, setAttempt] = useState(0);
  const [created, setCreated] = useState<{ attempt: number; address?: string }>();
  const started = useRef(-1);
  const linkedAddress = embeddedSolanaAddress(user.linkedAccounts);
  const timedOut = useReadinessTimeout(walletsReady || Boolean(linkedAddress));

  useEffect(() => {
    if (!walletsReady || linkedAddress || started.current === attempt) return;
    started.current = attempt;
    // Leave additional wallets disabled, including if another browser tab provisions one first.
    void createWallet({ createAdditional: false }).then(
      ({ wallet }) => setCreated({ attempt, address: wallet.address }),
      () => setCreated({ attempt }),
    );
  }, [walletsReady, linkedAddress, attempt, createWallet]);

  const endSession = useCallback(async () => {
    setLogoutAction("pending");
    try {
      await logout();
      setLogoutAction("idle");
    } catch {
      setLogoutAction("failed");
    }
  }, [logout]);

  const retry = useCallback(() => {
    if (walletsReady) setAttempt((number) => number + 1);
    else window.location.reload();
  }, [walletsReady]);

  const result = created?.attempt === attempt ? created : undefined;
  const address = linkedAddress ?? result?.address;
  const wallet = useMemo(
    () =>
      address
        ? { status: "ready" as const, address }
        : result || timedOut
          ? { status: "unavailable" as const, retry }
          : { status: "loading" as const },
    [address, result, timedOut, retry],
  );
  const session = useMemo<WalletSession>(
    () => ({
      status: "signed-in",
      userId: user.id,
      getAccessToken,
      google: user.google ? { name: user.google.name, email: user.google.email } : undefined,
      logout: endSession,
      pending: logoutAction === "pending",
      failed: logoutAction === "failed",
      wallet,
    }),
    [user.id, user.google, getAccessToken, endSession, logoutAction, wallet],
  );
  return <WalletSessionContext.Provider value={session}>{children}</WalletSessionContext.Provider>;
}
