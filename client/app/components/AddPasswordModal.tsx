"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Globe, Lock, User } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

import { useVaultStore } from "@/store/vault.store";
import { addPassword } from "@/services/addPasswords.service";
import { updatePassword } from "@/services/updatePassword.service";
import { useQueryClient } from "@tanstack/react-query";
import { getPasswordStrength } from "@/services/passwordStrength.service";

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

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    id,
    site,
    username,
    password,
  });

  const passwordStrength = getPasswordStrength(formData.password);

  const strengthTextColor =
    passwordStrength.label === "Weak"
      ? "text-red-400"
      : passwordStrength.label === "Medium"
      ? "text-yellow-400"
      : passwordStrength.label === "Strong"
      ? "text-cyan-400"
      : passwordStrength.label === "Very Strong"
      ? "text-green-400"
      : "text-white";

  const strengthBarColor =
    passwordStrength.label === "Weak"
      ? "bg-red-400"
      : passwordStrength.label === "Medium"
      ? "bg-yellow-400"
      : passwordStrength.label === "Strong"
      ? "bg-cyan-400"
      : passwordStrength.label === "Very Strong"
      ? "bg-green-400"
      : "bg-white/20";

  useEffect(() => {
    setFormData({
      id,
      site,
      username,
      password,
    });
  }, [id, site, username, password, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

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

      /**
       * Generate IV for AES-GCM encryption
       */
      const iv = crypto.getRandomValues(new Uint8Array(12));

      /**
       * Encrypt password
       */
      const encoder = new TextEncoder();

      const encryptedBuffer = await crypto.subtle.encrypt(
        {
          name: "AES-GCM",
          iv,
        },
        vaultKey,
        encoder.encode(formData.password)
      );

      /**
       * Merge IV + encrypted bytes
       */
      const encryptedBytes = new Uint8Array(encryptedBuffer);

      const combined = new Uint8Array(iv.length + encryptedBytes.length);

      combined.set(iv);
      combined.set(encryptedBytes, iv.length);

      /**
       * Convert to Base64
       */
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

            <div className="space-y-4">
              <div className="relative">
                <Globe className="absolute left-3 top-3 h-4 w-4 text-white/40" />

                <Input
                  name="site"
                  placeholder="Website"
                  value={formData.site}
                  onChange={handleChange}
                  className="
                    h-12
                    pl-10
                    bg-white/5
                    border-white/10
                    text-white
                    placeholder:text-white/40
                    focus-visible:ring-cyan-500
                  "
                />
              </div>

              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-white/40" />

                <Input
                  name="username"
                  placeholder="Username / Email"
                  value={formData.username}
                  onChange={handleChange}
                  className="
                    h-12
                    pl-10
                    bg-white/5
                    border-white/10
                    text-white
                    placeholder:text-white/40
                    focus-visible:ring-cyan-500
                  "
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-white/40" />

                <Input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="
                    h-12
                    pl-10
                    pr-10
                    bg-white/5
                    border-white/10
                    text-white
                    placeholder:text-white/40
                    focus-visible:ring-cyan-500
                  "
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="
                    absolute
                    right-3
                    top-3
                    text-white/50
                    hover:text-cyan-400
                  "
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/50">Password Strength</span>

                <span className={`font-medium ${strengthTextColor}`}>
                  {passwordStrength.label}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${strengthBarColor}`}
                  style={{
                    width: `${(passwordStrength.score / 5) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
