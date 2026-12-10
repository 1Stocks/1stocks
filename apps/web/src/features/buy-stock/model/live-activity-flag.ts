/** Whether the mock Just bought stream should run. Callers pass the environment. */
export function mockLiveActivityEnabled(env: {
  nodeEnv?: string;
  vercelEnv?: string;
  mock?: string | undefined;
  publicFlag?: string | undefined;
}) {
  const flag = env.mock ?? env.publicFlag;
  if (flag === "0" || flag === "false") return false;
  if (flag === "1" || flag === "true") return true;
  if (env.nodeEnv !== "production") return true;
  return env.vercelEnv === "preview";
}

export function readMockLiveActivityEnabled() {
  return mockLiveActivityEnabled({
    nodeEnv: process.env.NODE_ENV,
    vercelEnv: process.env.VERCEL_ENV,
    mock: process.env.MOCK_LIVE_ACTIVITY,
    publicFlag: process.env.NEXT_PUBLIC_MOCK_LIVE_ACTIVITY,
  });
}

/** Client switch. Preview builds learn the flag from the profile response. */
export function clientLiveActivityEnabled(profileFlag: boolean | undefined) {
  const flag = process.env.NEXT_PUBLIC_MOCK_LIVE_ACTIVITY;
  if (flag === "0" || flag === "false") return false;
  if (flag === "1" || flag === "true") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return profileFlag === true;
}
