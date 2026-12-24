"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { authClient, authErrorMessage, fetchJwtToken } from "@/lib/auth-client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenRef = useRef(null);

  const refreshUser = useCallback(async () => {
    try {
      const token = await fetchJwtToken();
      tokenRef.current = token;
      if (!token) {
        setUser(null);
        return null;
      }
      const data = await api("/users/me", { token });
      setUser(data.user);
      return data.user;
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        tokenRef.current = null;
        setUser(null);
        // A banned account passes BetterAuth sign-in but is blocked by the API — clear that session.
        if (error?.status === 403) await authClient.signOut().catch(() => {});
      }
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshUser();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  /** API call with the current JWT. Transparently retries once with a fresh token on 401. */
  const authedApi = useCallback(async (path, options = {}) => {
    let token = tokenRef.current || (await fetchJwtToken());
    tokenRef.current = token;
    if (!token) throw new Error("Please log in to continue.");
    try {
      return await api(path, { ...options, token });
    } catch (error) {
      if (error?.status === 401) {
        const fresh = await fetchJwtToken();
        if (fresh) {
          tokenRef.current = fresh;
          return api(path, { ...options, token: fresh });
        }
      }
      throw error;
    }
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await authClient.signIn.email({ email, password, rememberMe: true });
    if (error) throw new Error(authErrorMessage(error, "Could not sign you in."));

    const token = await fetchJwtToken();
    if (!token) throw new Error("Signed in, but your session token could not be created. Please try again.");

    try {
      const data = await api("/users/me", { token });
      tokenRef.current = token;
      setUser(data.user);
      return data.user;
    } catch (err) {
      // Signed in with BetterAuth but rejected by the API (e.g. a suspended account): undo the session.
      await authClient.signOut().catch(() => {});
      tokenRef.current = null;
      setUser(null);
      if (err?.status === 403) {
        throw new Error(err.message || "Your account has been suspended. Please contact support.");
      }
      throw new Error(err?.message || "Signed in, but your profile could not be loaded. Please try again.");
    }
  }, []);

  /**
   * Creates a BetterAuth account and, for "sell" intent, upgrades the account to a pending
   * seller through the server-side intent endpoint (privileged fields are never trusted
   * from the client directly).
   */
  const signUp = useCallback(
    async ({ name, email, password, intent = "buy" }) => {
      const { error } = await authClient.signUp.email({ name, email, password });
      if (error) throw new Error(authErrorMessage(error, "Could not create your account."));
      let fresh = await refreshUser();
      if (!fresh) {
        // Some environments need a moment for the session cookie to settle.
        fresh = await refreshUser();
      }
      if (!fresh) throw new Error("Account created, but sign-in failed. Please log in manually.");
      if (intent === "sell" && fresh.role !== "admin") {
        const data = await authedApi("/users/seller-intent", { method: "POST" });
        if (data?.user) setUser(data.user);
        fresh = data?.user || fresh;
      }
      return fresh;
    },
    [authedApi, refreshUser],
  );

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Ignore network errors — local state is cleared regardless.
    }
    tokenRef.current = null;
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      tokenRef,
      refreshUser,
      setUser,
      authedApi,
      signIn,
      signUp,
      signOut,
      isAdmin: user?.role === "admin",
      isApprovedSeller: user?.role === "seller" && user?.sellerStatus === "approved",
    }),
    [user, loading, refreshUser, authedApi, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
  return context;
}
