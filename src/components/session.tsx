"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, getToken, setToken } from "@/lib/api";
import type { PlatformAdmin } from "@/lib/types";
import { Button, Spinner } from "./ui";
import { LogoMark } from "./logo";

interface Session {
  admin: PlatformAdmin;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside <SessionProvider>.");
  return session;
}

/** Renders its children only for a signed-in platform admin; anyone else goes to /login. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [admin, setAdmin] = useState<PlatformAdmin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    let cancelled = false;
    api<PlatformAdmin>("auth/me").then(
      (me) => !cancelled && setAdmin(me),
      (failure: ApiError) => {
        // A 401 already sends the browser to /login.
        if (!cancelled && failure.status !== 401) setError(failure.message);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  const signOut = useCallback(async () => {
    try {
      await api("auth/logout", { method: "POST", body: {} });
    } catch {
      // The token may already be invalid; sign out locally regardless.
    }
    setToken(null);
    router.replace("/login");
  }, [router]);

  if (!admin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <LogoMark className="h-12 w-12" />
        {error ? (
          <>
            <p className="max-w-sm text-sm text-muted">{error}</p>
            <Button
              variant="secondary"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </Button>
          </>
        ) : (
          <Spinner />
        )}
      </div>
    );
  }

  return <SessionContext.Provider value={{ admin, signOut }}>{children}</SessionContext.Provider>;
}
