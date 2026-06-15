"use client";

import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { getVaultMeta } from "@/services/vault.service";
import { useVaultStore } from "@/store/vault.store";

export default function Page() {
  const router = useRouter();

  const setVaultKey = useVaultStore((state) => state.setVaultKey);

  const [masterPassword, setMasterPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleUnlockVault = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!masterPassword) {
      return toast.error("Master password is required");
    }

    try {
      setLoading(true);

      /**
       * STEP 1 — Fetch Vault Metadata
       */
      const { vaultSalt, vaultVerifier } = await getVaultMeta();

      /**
       * STEP 2 — Convert Base64 Salt Back To Uint8Array
       */
      const saltArray = Uint8Array.from(atob(vaultSalt), (c) =>
        c.charCodeAt(0)
      );

      /**
       * STEP 3 — Import Password As Key Material
       */
      const encoder = new TextEncoder();

      const keyMaterial = await crypto.subtle.importKey(
        "raw",
        encoder.encode(masterPassword),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
      );

      /**
       * STEP 4 — Derive Key Again
       */
      const derivedKey = await crypto.subtle.deriveKey(
        {
          name: "PBKDF2",
          salt: saltArray,
          iterations: 100000,
          hash: "SHA-256",
        },
        keyMaterial,
        {
          name: "AES-GCM",
          length: 256,
        },
        true,
        ["encrypt", "decrypt"]
      );

      /**
       * STEP 5 — Export Key
       */
      const exportedKey = await crypto.subtle.exportKey("raw", derivedKey);

      /**
       * STEP 6 — Generate Verifier Again
       */
      const verifierBuffer = await crypto.subtle.digest("SHA-256", exportedKey);

      const generatedVerifier = btoa(
        String.fromCharCode(...new Uint8Array(verifierBuffer))
      );

      /**
       * STEP 7 — Compare Verifiers
       */
      if (generatedVerifier !== vaultVerifier) {
        return toast.error("Invalid master password");
      }

      /**
       * STEP 8 — Store Key In Memory
       */
      setVaultKey(derivedKey);

      toast.success("Vault unlocked");

      /**
       * STEP 9 — Redirect
       */
      router.push("/vault");
    } catch (error: any) {
      toast.error(error?.message || "Failed to unlock vault");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 py-16 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.08),transparent_30%)]" />

        <div className="relative z-10">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-11 w-11 rounded-2xl bg-white text-black flex items-center justify-center shadow-lg">
                <ShieldCheck size={20} />
              </div>

              <div>
                <h1 className="text-2xl font-semibold text-white">
                  Unlock Vault
                </h1>

                <p className="text-sm text-zinc-400">
                  Enter your master password
                </p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleUnlockVault} className="space-y-5">
            <div>
              <label className="text-sm text-zinc-300 mb-2 block">
                Master Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter master password"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  className="w-full h-11 rounded-xl bg-zinc-900/80 border border-zinc-800 px-4 pr-12 text-white outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-11 rounded-xl text-sm font-semibold transition-all duration-200 ${
                loading
                  ? "bg-zinc-700 opacity-60 cursor-not-allowed"
                  : "bg-cyan-500 hover:bg-cyan-400 text-black"
              }`}
            >
              {loading ? "Unlocking Vault..." : "Unlock Vault"}
            </button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
