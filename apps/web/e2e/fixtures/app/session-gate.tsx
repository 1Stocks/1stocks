"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { E2eFixtureSession } from "./fixture-session";
import { readE2eFixtureCookie, type E2eFixture } from "./fixture-cookie";

function subscribeToE2eFixture() {
  return () => {};
}

function readClientE2eFixture(): E2eFixture | null {
  return readE2eFixtureCookie(document.cookie);
}

function useE2eFixture(): E2eFixture | null {
  return useSyncExternalStore(subscribeToE2eFixture, readClientE2eFixture, () => null);
}

export default function E2eSessionGate({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const fixture = useE2eFixture();
  if (fixture) return <E2eFixtureSession initial={fixture}>{children}</E2eFixtureSession>;
  return fallback;
}
