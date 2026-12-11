const pendingKey = (userId: string) => `1stocks:onboarding:v1:${userId}`;

export function appEntryPath(userId?: string) {
  if (userId) {
    try {
      if (window.localStorage.getItem(pendingKey(userId)) === "pending") return "/onboarding/setup";
    } catch {
      // Local storage may be blocked by the browser.
    }
  }
  return "/home";
}

export function destinationAfterLogin(pathname: string, userId: string, isNewUser: boolean) {
  if (isNewUser) {
    try {
      window.localStorage.setItem(pendingKey(userId), "pending");
    } catch {
      // The new account can still start onboarding for this session.
    }
    return "/onboarding/setup";
  }

  const entry = appEntryPath(userId);
  if (
    entry === "/onboarding/setup" ||
    pathname === "/" ||
    pathname === "/tentang" ||
    pathname === "/onboarding"
  ) {
    return entry;
  }
}

export function completeOnboarding(userId: string) {
  try {
    window.localStorage.removeItem(pendingKey(userId));
  } catch {
    // Continue when local storage is unavailable.
  }
}
