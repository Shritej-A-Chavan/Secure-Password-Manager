import { create } from "zustand";

type VaultStore = {
  vaultKey: CryptoKey | null;
  isVaultUnlocked: boolean;

  setVaultKey: (key: CryptoKey) => void;

  lockVault: () => void;
};

export const useVaultStore = create<VaultStore>((set) => ({
  vaultKey: null,

  isVaultUnlocked: false,

  setVaultKey: (key) =>
    set({
      vaultKey: key,
      isVaultUnlocked: true,
    }),

  lockVault: () =>
    set({
      vaultKey: null,
      isVaultUnlocked: false,
    }),
}));
