import "server-only";

import { createPrivateKey, sign } from "node:crypto";
import { z } from "zod";
import { createPrivyIdentityVerifier } from "./privy-session";
import { mockDevnetEnabled } from "./mock-trading/devnet-config";

const appId = process.env.NEXT_PUBLIC_PRIVY_APP_ID ?? "";
const identify = /^[a-z0-9]{25}$/i.test(appId) ? createPrivyIdentityVerifier(appId) : null;
const base = "https://api.privy.io/v1";
const id = z.string().regex(/^[a-zA-Z0-9_-]{6,128}$/);
const consentSchema = z.object({ signerId: id, policyId: id });
const accounts = z.object({ linked_accounts: z.array(z.unknown()) });
const embedded = z.object({
  type: z.literal("wallet"),
  chain_type: z.literal("solana"),
  connector_type: z.literal("embedded"),
  wallet_client_type: z.literal("privy"),
  address: z.string(),
  id,
});
const signed = z.object({
  method: z.literal("signTransaction"),
  data: z.object({ encoding: z.literal("base64"), signed_transaction: z.string().max(1700) }),
});
const walletPolicy = z.object({
  additional_signers: z.array(
    z.object({
      signer_id: id,
      override_policy_ids: z.array(id).optional(),
    }),
  ),
});

export function delegatedDevnetEnabled() {
  return mockDevnetEnabled() && process.env.PRIVY_DEVNET_SIGNING === "true";
}

export function devnetSignerConsent() {
  const policy = consentSchema.safeParse({
    signerId: process.env.PRIVY_DEVNET_SIGNER_ID,
    policyId: process.env.PRIVY_DEVNET_POLICY_ID,
  });
  return delegatedDevnetEnabled() &&
    identify &&
    process.env.PRIVY_APP_SECRET &&
    process.env.PRIVY_DEVNET_AUTHORIZATION_KEY?.startsWith("wallet-auth:") &&
    policy.success
    ? policy.data
    : undefined;
}

export class DevnetSignerError extends Error {
  constructor(readonly code: "UNAUTHORIZED" | "SIGNER_REQUIRED" | "SIGNER_UNAVAILABLE") {
    super(code);
  }
}

async function privyRequest(path: string, init?: RequestInit) {
  const response = await fetch(base + path, {
    ...init,
    cache: "no-store",
    redirect: "error",
    headers: {
      Authorization: `Basic ${Buffer.from(`${appId}:${process.env.PRIVY_APP_SECRET}`).toString("base64")}`,
      "privy-app-id": appId,
      ...init?.headers,
    },
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) throw new DevnetSignerError("SIGNER_UNAVAILABLE");
  return response.json() as Promise<unknown>;
}

async function findAuthorizedWallet(authorization: string | null, owner: string) {
  const consent = devnetSignerConsent();
  if (!consent || !identify) throw new DevnetSignerError("SIGNER_UNAVAILABLE");
  const user = await identify(authorization);
  if (typeof user === "string")
    throw new DevnetSignerError(user === "UNAUTHORIZED" ? user : "SIGNER_UNAVAILABLE");
  const profile = accounts.parse(await privyRequest(`/users/${encodeURIComponent(user.userId)}`));
  const wallet = profile.linked_accounts.flatMap((account) => {
    const candidate = embedded.safeParse(account);
    return candidate.success && candidate.data.address === owner ? [candidate.data] : [];
  })[0];
  if (!wallet) throw new DevnetSignerError("UNAUTHORIZED");
  const path = `/wallets/${wallet.id}`;
  const state = walletPolicy.parse(await privyRequest(path));
  if (
    !state.additional_signers.some(
      ({ signer_id, override_policy_ids }) =>
        signer_id === consent.signerId &&
        override_policy_ids?.length === 1 &&
        override_policy_ids[0] === consent.policyId,
    )
  ) {
    throw new DevnetSignerError("SIGNER_REQUIRED");
  }
  return path;
}

export async function isDevnetSignerAuthorized(authorization: string | null, owner: string) {
  try {
    await findAuthorizedWallet(authorization, owner);
    return true;
  } catch (error) {
    if (error instanceof DevnetSignerError && error.code === "SIGNER_REQUIRED") return false;
    throw error;
  }
}

export async function signDevnetForUser({
  authorization,
  owner,
  transaction,
  expiresAt,
}: {
  authorization: string | null;
  owner: string;
  transaction: string;
  expiresAt: number;
}) {
  const path = await findAuthorizedWallet(authorization, owner);
  const privateKey = process.env.PRIVY_DEVNET_AUTHORIZATION_KEY?.split(":")[1];
  if (!privateKey || Date.now() >= expiresAt) throw new DevnetSignerError("SIGNER_UNAVAILABLE");

  // Fixed keys are in canonical JSON order per RFC 8785. The payload uses strings and schema version 1.
  const body = { method: "signTransaction", params: { encoding: "base64", transaction } };
  const headers = { "privy-app-id": appId, "privy-request-expiry": String(expiresAt) };
  const url = `${base}${path}/rpc`;
  const message = JSON.stringify({ body, headers, method: "POST", url, version: 1 });
  const keyBytes = Buffer.from(privateKey, "base64");
  const key = createPrivateKey({ key: keyBytes, format: "der", type: "pkcs8" });
  if (key.asymmetricKeyDetails?.namedCurve !== "prime256v1")
    throw new DevnetSignerError("SIGNER_UNAVAILABLE");
  const response = await privyRequest(`${path}/rpc`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
      "privy-authorization-signature": sign("sha256", Buffer.from(message), key).toString("base64"),
    },
    body: JSON.stringify(body),
  });
  return signed.parse(response).data.signed_transaction;
}
