"use client";

import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { setupVault } from "@/services/vault.service";
import { useVaultStore } from "@/store/vault.store";

export default function VaultSetupPage() {
  const router = useRouter();

  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showMaster, setShowMaster] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  const setVaultKey = useVaultStore((state) => state.setVaultKey);

  const handleCreateVault = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!masterPassword || !confirmPassword) {
      return toast.error("All fields are required");
    }

    if (masterPassword.length < 8) {
      return toast.error("Master password must be at least 8 characters long");
    }

    if (masterPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setLoading(true);

      /**
       * STEP 1 — Generate Random Salt
       */
      const saltArray = crypto.getRandomValues(new Uint8Array(16));

      const salt = btoa(String.fromCharCode(...saltArray));

      /**
       * STEP 2 — Convert Password To Key Material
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
       * STEP 3 — Derive Encryption Key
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
       * STEP 4 — Export Key
       */
      const exportedKey = await crypto.subtle.exportKey("raw", derivedKey);

      /**
       * STEP 5 — Generate Verifier
       */
      const verifierBuffer = await crypto.subtle.digest("SHA-256", exportedKey);

      const verifier = btoa(
        String.fromCharCode(...new Uint8Array(verifierBuffer))
      );

      /**
       * STEP 6 — Send Metadata To Backend
       */
      await setupVault({
        vaultSalt: salt,
        vaultVerifier: verifier,
      });

      /**
       * STEP 7 - Store derivedKey in Zustand later
       */
      setVaultKey(derivedKey);
      toast.success("Vault created successfully");

      /**
       * STEP 8 — Redirect
       */
      router.push("/vault");
    } catch (error: any) {
      toast.error(error.message);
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
                  Create Vault
                </h1>

                <p className="text-sm text-zinc-400">
                  Secure your encrypted vault
                </p>
              </div>
            </div>

            {/* Warning */}
            <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4">
              <p className="text-sm text-yellow-300 leading-relaxed">
                Your vault password is never stored on our servers. If you
                forget it, your encrypted data cannot be recovered.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleCreateVault} className="space-y-5">
            {/* Master Password */}
            <div>
              <label className="text-sm text-zinc-300 mb-2 block">
                Master Password
              </label>

              <div className="relative">
                <input
                  type={showMaster ? "text" : "password"}
                  placeholder="Enter master password"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  className="w-full h-11 rounded-xl bg-zinc-900/80 border border-zinc-800 px-4 pr-12 text-white outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowMaster(!showMaster)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showMaster ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-sm text-zinc-300 mb-2 block">
                Confirm Password
              </label>

              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm master password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 rounded-xl bg-zinc-900/80 border border-zinc-800 px-4 pr-12 text-white outline-none focus:border-white/20 focus:ring-2 focus:ring-white/10 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full h-11 rounded-xl text-sm font-semibold transition-all duration-200 ${
                loading
                  ? "bg-zinc-700 opacity-60 cursor-not-allowed"
                  : "bg-cyan-500 hover:bg-cyan-400 text-black"
              }`}
            >
              {loading ? "Creating Vault..." : "Create Vault"}
            </button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
