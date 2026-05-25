import { create } from "zustand";

type VaultStore = {
  vaultKey: CryptoKey | null;
  isVaultInitialized: boolean;
  isVaultUnlocked: boolean;

  setVaultInitialized: () => void;

  setVaultKey: (key: CryptoKey) => void;

  lockVault: () => void;
};

export const useVaultStore = create<VaultStore>((set) => ({
  vaultKey: null,
  isVaultInitialized: false,
  isVaultUnlocked: false,

  setVaultInitialized: () =>
    set({
      isVaultInitialized: true,
    }),

  setVaultKey: (key) =>
    set({
      vaultKey: key,
      isVaultInitialized: true,
      isVaultUnlocked: true,
    }),

  lockVault: () =>
    set({
      vaultKey: null,
      isVaultUnlocked: false,
    }),
}));
