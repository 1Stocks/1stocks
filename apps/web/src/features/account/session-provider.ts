// Production re-exports the live Privy session. E2E builds replace this module
// with e2e/fixtures/app/session-provider.tsx through next.config.ts.
export { PrivySessionProvider } from "./privy-session-provider";
