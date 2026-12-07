export const payoutKinds = ["bank", "ewallet"] as const;

export type PayoutKind = (typeof payoutKinds)[number];

export type PayoutProvider = {
  id: string;
  kind: PayoutKind;
  name: string;
};

export const payoutProviders = [
  { id: "bca", kind: "bank", name: "BCA" },
  { id: "bni", kind: "bank", name: "BNI" },
  { id: "bri", kind: "bank", name: "BRI" },
  { id: "mandiri", kind: "bank", name: "Mandiri" },
  { id: "gopay", kind: "ewallet", name: "GoPay" },
  { id: "ovo", kind: "ewallet", name: "OVO" },
] as const satisfies readonly PayoutProvider[];

export type PayoutProviderId = (typeof payoutProviders)[number]["id"];

export type PayoutAccount = {
  id: string;
  providerId: PayoutProviderId;
  accountNumber: string;
  primary: boolean;
};

/** Mock payout book. Holder name is not the signed-in profile. */
export const payoutLegalName = "RAM WIJAYA";

export const mockPayoutAccounts: PayoutAccount[] = [
  { id: "bca-4821", providerId: "bca", accountNumber: "1234564821", primary: true },
  { id: "mandiri-0937", providerId: "mandiri", accountNumber: "1234500937", primary: false },
  { id: "gopay-7712", providerId: "gopay", accountNumber: "081234777712", primary: false },
  { id: "ovo-7712", providerId: "ovo", accountNumber: "081299777712", primary: false },
];

export function payoutProvider(id: string) {
  return payoutProviders.find((provider) => provider.id === id);
}

export function providersForKind(kind: PayoutKind) {
  return payoutProviders.filter((provider) => provider.kind === kind);
}

export function maskAccountNumber(accountNumber: string) {
  return `****${accountNumber.slice(-4)}`;
}

export function withPrimary(accounts: readonly PayoutAccount[], id: string): PayoutAccount[] {
  return accounts.map((account) => ({ ...account, primary: account.id === id }));
}

export function withoutAccount(accounts: readonly PayoutAccount[], id: string): PayoutAccount[] {
  const remaining = accounts.filter((account) => account.id !== id);
  if (remaining.length === 0 || remaining.some((account) => account.primary)) return remaining;
  return remaining.map((account, index) => (index === 0 ? { ...account, primary: true } : account));
}

export function appendPayoutAccount(
  accounts: readonly PayoutAccount[],
  input: { providerId: PayoutProviderId; accountNumber: string },
): PayoutAccount[] {
  const account: PayoutAccount = {
    id: `${input.providerId}-${input.accountNumber.slice(-4)}-${accounts.length + 1}`,
    providerId: input.providerId,
    accountNumber: input.accountNumber,
    primary: accounts.length === 0,
  };
  return [...accounts, account];
}
