"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";

import { useVaultStore } from "@/store/vault.store";
import { addPassword } from "@/services/addPasswords.service";
import { updatePassword } from "@/services/updatePassword.service";
import { useQueryClient } from "@tanstack/react-query";

import { generatePassword } from "@/lib/utils";

import PasswordForm from "./PasswordForm";
import PasswordGenerator from "./PasswordGenerator";

interface AddPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "add" | "edit";

  id?: number;
  site?: string;
  username?: string;
  password?: string;

  onSuccess?: () => Promise<void> | void;
}

export default function AddPasswordModal({
  open,
  onOpenChange,
  mode = "add",
  id,
  site = "",
  username = "",
  password = "",
  onSuccess,
}: AddPasswordModalProps) {
  const vaultKey = useVaultStore((state) => state.vaultKey);
  const queryClient = useQueryClient();

  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    id,
    site,
    username,
    password,
  });

  /**
   * Sync props → state when modal opens or edits change
   */
  useEffect(() => {
    setFormData({
      id,
      site,
      username,
      password,
    });
  }, [id, site, username, password, open]);

  /**
   * Password generator (fixed strong default)
   */
  const handleGeneratePassword = () => {
    const generated = generatePassword(16);

    setFormData((prev) => ({
      ...prev,
      password: generated,
    }));

    setCopied(false);
    toast.success("Strong password generated");
  };

  /**
   * Copy generated password
   */
  const handleCopyGenerated = async () => {
    if (!formData.password) {
      return toast.error("Nothing to copy");
    }

    await navigator.clipboard.writeText(formData.password);

    setCopied(true);
    toast.success("Copied to clipboard");

    setTimeout(() => setCopied(false), 1500);
  };

  /**
   * Submit (encrypt + save/update)
   */
  const handleSubmit = async () => {
    try {
      if (
        !formData.site.trim() ||
        !formData.username.trim() ||
        !formData.password.trim()
      ) {
        return toast.error("Please fill all fields");
      }

      if (!vaultKey) {
        return toast.error("Vault locked. Unlock again.");
      }

      setLoading(true);

      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encoder = new TextEncoder();

      const encryptedBuffer = await crypto.subtle.encrypt(
        {
          name: "AES-GCM",
          iv,
        },
        vaultKey,
        encoder.encode(formData.password)
      );

      const encryptedBytes = new Uint8Array(encryptedBuffer);

      const combined = new Uint8Array(iv.length + encryptedBytes.length);

      combined.set(iv);
      combined.set(encryptedBytes, iv.length);

      const encryptedPassword = btoa(String.fromCharCode(...combined));

      if (mode === "add") {
        await addPassword({
          site: formData.site,
          username: formData.username,
          password: encryptedPassword,
        });

        toast.success("Password saved successfully");
      } else {
        if (!formData.id) {
          return toast.error("Password ID is missing");
        }

        await updatePassword({
          id: formData.id,
          site: formData.site,
          username: formData.username,
          password: encryptedPassword,
        });

        toast.success("Password updated successfully");
      }

      await queryClient.invalidateQueries({
        queryKey: ["passwords"],
      });

      if (onSuccess) {
        await Promise.resolve(onSuccess());
      }

      setFormData({
        id: undefined,
        site: "",
        username: "",
        password: "",
      });

      setShowPassword(false);
      onOpenChange(false);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          border-white/10
          bg-[#07111c]/95
          backdrop-blur-3xl
          text-white
          sm:max-w-md
          rounded-2xl
          p-0
          overflow-hidden
        "
      >
        <div className="relative">
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />

          <div className="relative p-6 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-semibold">
                {mode === "add" ? "Add Password" : "Update Password"}
              </DialogTitle>

              <DialogDescription className="text-white/50">
                {mode === "add"
                  ? "Store credentials securely inside your vault."
                  : "Update credentials securely inside your vault."}
              </DialogDescription>
            </DialogHeader>

            {/* FORM */}
            <PasswordForm
              formData={formData}
              setFormData={setFormData}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
            />

            {/* GENERATOR */}
            <PasswordGenerator
              password={formData.password}
              onGenerate={handleGeneratePassword}
              onCopy={handleCopyGenerated}
              copied={copied}
            />
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end p-6 pt-0">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="
                border-white/10
                bg-transparent
                text-white
                hover:bg-white/10
              "
            >
              Cancel
            </Button>

            <Button
              disabled={loading}
              onClick={handleSubmit}
              className="
                bg-cyan-500
                text-black
                hover:bg-cyan-400
              "
            >
              {loading
                ? mode === "add"
                  ? "Saving..."
                  : "Updating..."
                : mode === "add"
                ? "Save Password"
                : "Update Password"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
