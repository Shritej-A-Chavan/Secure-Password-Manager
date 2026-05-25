"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { loggedInUser } from "@/services/getUser.service";
import { useVaultStore } from "@/store/vault.store";

export default function AppInit() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const setVaultInitialized = useVaultStore((s) => s.setVaultInitialized);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const user = await loggedInUser();

        if (!mounted) return;

        if (user) {
          setAuth(user.username);

          if (user.vaultInitialized) setVaultInitialized();
        } else {
          clearAuth();
        }
      } catch {
        if (mounted) clearAuth();
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, [setAuth, clearAuth]);

  return null;
}
