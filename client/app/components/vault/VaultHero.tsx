"use client";

import { useState } from "react";
import { Shield, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import VaultSearch from "./VaultSearch";
import AddPasswordModal from "../AddPasswordModal";

export default function VaultHero() {
  const [openModal, setOpenModal] = useState(false);

  return (
    <>
      <section className="relative overflow-hidden rounded-lg border border-white/10 bg-white/5 backdrop-blur-2xl p-4 space-y-6">
        <div className="absolute -top-20 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1.5 text-sm text-cyan-300">
              <Shield size={10} />
              Vault Active
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl font-medium tracking-tight text-white">
                My Vault
              </h1>

              <p className="max-w-2xl text-white/60">
                Securely store and manage encrypted passwords with end-to-end
                protection.
              </p>
            </div>
          </div>

          <Button
            onClick={() => setOpenModal(true)}
            className="
              h-12
              rounded-lg
              bg-cyan-500
              font-medium
              text-black
              hover:bg-cyan-400
            "
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Password
          </Button>
        </div>

        <VaultSearch />
      </section>

      <AddPasswordModal open={openModal} onOpenChange={setOpenModal} />
    </>
  );
}
