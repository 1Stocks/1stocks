"use client";

import {
  PrivyProvider,
  useLogin,
  useModalStatus,
  usePrivy,
  useSigners,
  type PrivyClientConfig,
  type User,
} from "@privy-io/react-auth";
import {
  toSolanaWalletConnectors,
  useCreateWallet,
  useExportWallet,
  useWallets,
} from "@privy-io/react-auth/solana";
import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";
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
import { destinationAfterLogin } from "./model/onboarding-entry";
import { type Wallet, type WalletSession, WalletSessionContext } from "./model/use-wallet-session";
import {
  embeddedSolanaAddress,
  externalLoginWallet,
  isPrivyAppIdValid,
} from "./model/session-policy";

const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID || undefined;
const clientId = process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID || undefined;
const solana: PrivyClientConfig["solana"] = {
  rpcs: {
    "solana:devnet": {
      rpc: createSolanaRpc("https://api.devnet.solana.com"),
      rpcSubscriptions: createSolanaRpcSubscriptions("wss://api.devnet.solana.com"),
    },
  },
};

function getOriginStatus() {
  const { protocol, hostname } = window.location;
  return protocol === "https:" || hostname === "localhost" || hostname === "127.0.0.1"
    ? "ready"
    : "misconfigured";
}

const subscribeOrigin = () => () => {};
const getServerOriginStatus = () => "loading" as const;

export function PrivySessionProvider({
  children,
  ...options
}: {
  children: ReactNode;
  preferEmbedded?: boolean;
  devnetConsent?: { signerId: string; policyId: string };
}) {
  const t = useTranslations("account");
  const origin = useSyncExternalStore<"loading" | "ready" | "misconfigured">(
    subscribeOrigin,
    getOriginStatus,
    getServerOriginStatus,
  );
  const config = useMemo<PrivyClientConfig>(
    () => ({
      loginMethods: ["google", "email", "wallet"],
      appearance: {
        walletChainType: "ethereum-and-solana",
        walletList: [
          "detected_solana_wallets",
          "detected_ethereum_wallets",
          "phantom",
          "solflare",
          "metamask",
        ],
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
      externalWallets: { solana: { connectors: toSolanaWalletConnectors() } },
      solana,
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
      <SessionBridge {...options}>{children}</SessionBridge>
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

function SessionBridge({
  children,
  ...options
}: {
  children: ReactNode;
  preferEmbedded?: boolean;
  devnetConsent?: { signerId: string; policyId: string };
}) {
  const router = useRouter();
  const { ready, authenticated, user, logout } = usePrivy();
  const { isOpen } = useModalStatus();
  const [loginFailed, setLoginFailed] = useState(false);
  const { login: openLogin } = useLogin({
    onComplete: ({ user, isNewUser }) => {
      const destination = destinationAfterLogin(window.location.pathname, user.id, isNewUser);
      if (destination) router.replace(destination);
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
        {...options}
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
  preferEmbedded,
  devnetConsent,
  children,
}: {
  user: User;
  logout: () => Promise<void>;
  preferEmbedded?: boolean;
  devnetConsent?: { signerId: string; policyId: string };
  children: ReactNode;
}) {
  const { getAccessToken } = usePrivy();
  const { addSigners } = useSigners();
  const { exportWallet: openSecureExport } = useExportWallet();
  const { ready: walletsReady } = useWallets();
  const { createWallet } = useCreateWallet();
  const [logoutAction, setLogoutAction] = useState<"idle" | "pending" | "failed">("idle");
  const [attempt, setAttempt] = useState(0);
  const [created, setCreated] = useState<{ attempt: number; address?: string }>();
  const started = useRef(-1);
  const linkedAddress = embeddedSolanaAddress(user.linkedAccounts);
  const external = useMemo(
    () => (preferEmbedded ? undefined : externalLoginWallet(user.linkedAccounts)),
    [user.linkedAccounts, preferEmbedded],
  );
  const timedOut = useReadinessTimeout(walletsReady || Boolean(linkedAddress));

  useEffect(() => {
    if (external || !walletsReady || linkedAddress || started.current === attempt) return;
    started.current = attempt;
    // Leave additional wallets disabled, including if another browser tab provisions one first.
    void createWallet({ createAdditional: false }).then(
      ({ wallet }) => setCreated({ attempt, address: wallet.address }),
      () => setCreated({ attempt }),
    );
  }, [external, walletsReady, linkedAddress, attempt, createWallet]);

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
  const wallet = useMemo<Wallet>(() => {
    if (external) return { status: "ready", source: "external", ...external };
    if (address) return { status: "ready", source: "embedded", chain: "solana", address };
    if (result || timedOut) return { status: "unavailable", retry };
    return { status: "loading" };
  }, [external, address, result, timedOut, retry]);
  const exportWallet = useCallback(async () => {
    if (!address) throw new Error("wallet-unavailable");
    await openSecureExport({ address });
  }, [address, openSecureExport]);
  const authorizeDevnet = useCallback(async () => {
    if (!devnetConsent || !address) throw new Error("wallet-unavailable");
    await addSigners({
      address,
      signers: [{ signerId: devnetConsent.signerId, policyIds: [devnetConsent.policyId] }],
    });
  }, [address, addSigners, devnetConsent]);
  const session = useMemo<WalletSession>(
    () => ({
      status: "signed-in",
      userId: user.id,
      getAccessToken,
      email: user.email?.address,
      google: user.google ? { name: user.google.name, email: user.google.email } : undefined,
      logout: endSession,
      exportWallet,
      pending: logoutAction === "pending",
      failed: logoutAction === "failed",
      wallet,
      embeddedWalletAddress: address,
      managedDevnet: preferEmbedded,
      authorizeDevnet: devnetConsent ? authorizeDevnet : undefined,
    }),
    [
      user.id,
      user.email?.address,
      user.google,
      getAccessToken,
      authorizeDevnet,
      devnetConsent,
      preferEmbedded,
      endSession,
      exportWallet,
      logoutAction,
      wallet,
      address,
    ],
  );
  return <WalletSessionContext.Provider value={session}>{children}</WalletSessionContext.Provider>;
}
