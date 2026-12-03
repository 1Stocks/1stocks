export const e2eSessionCookie = "e2e-session";
export const e2eFixtureToken = "e2e-fixture-token";
export const e2eFixtureWallet = "11111111111111111111111111111111";

export type E2eFixture = "signed-in" | "signed-out";

export function readE2eFixtureCookie(cookieHeader: string): E2eFixture | null {
  for (const part of cookieHeader.split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === e2eSessionCookie && (value === "signed-in" || value === "signed-out")) {
      return value;
    }
  }
  return null;
}
