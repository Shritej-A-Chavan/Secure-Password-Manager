"use client";

import VaultHero from "@/app/components/vault/VaultHero";
import PasswordTable from "@/app/components/vault/PasswordTable";
import { useAuthStore } from "@/store/auth.store";
import NotLoggedIn from "@/app/components/NotLoggedIn";
import { useVaultStore } from "@/store/vault.store";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import VaultSearch from "@/app/components/vault/VaultSearch";
import { useDebounce } from "@/hooks/useDebounce";

export default function VaultPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isVaultInitialized = useVaultStore((state) => state.isVaultInitialized);
  const isVaultUnlocked = useVaultStore((state) => state.isVaultUnlocked);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) return;

    if (!isVaultInitialized) {
      router.push("/vault/setup");
      return;
    }

    if (!isVaultUnlocked) {
      router.push("/vault/unlock");
    }
  }, [isAuthenticated, isVaultInitialized, isVaultUnlocked, router]);

  if (!isAuthenticated) {
    return <NotLoggedIn />;
  }

  return (
    <main className="relative z-10 pt-28 pb-16">
      <div className="mx-auto max-w-7xl px-6 space-y-8">
        <VaultHero />
        <VaultSearch search={search} onSearchChange={setSearch} />
        <PasswordTable search={debouncedSearch} />
      </div>
    </main>
  );
}
