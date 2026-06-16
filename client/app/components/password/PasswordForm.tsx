"use client";

import { Eye, EyeOff, Globe, Lock, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import PasswordStrength from "./PasswordStrength";

type Props = {
  formData: {
    id?: number;
    site: string;
    username: string;
    password: string;
  };

  setFormData: React.Dispatch<React.SetStateAction<any>>;

  showPassword: boolean;

  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function PasswordForm({
  formData,
  setFormData,
  showPassword,
  setShowPassword,
}: Props) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev: any) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="space-y-4">
      {/* Website */}
      <div className="relative">
        <Globe className="absolute left-3 top-3 h-4 w-4 text-white/40" />
        <Input
          name="site"
          value={formData.site}
          onChange={handleChange}
          placeholder="Website"
          className="h-12 pl-10 bg-white/5 border-white/10 text-white"
        />
      </div>

      {/* Username */}
      <div className="relative">
        <User className="absolute left-3 top-3 h-4 w-4 text-white/40" />
        <Input
          name="username"
          value={formData.username}
          onChange={handleChange}
          placeholder="Username / Email"
          className="h-12 pl-10 bg-white/5 border-white/10 text-white"
        />
      </div>

      {/* Password */}
      <div className="relative">
        <Lock className="absolute left-3 top-3 h-4 w-4 text-white/40" />
        <Input
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          className="h-12 pl-10 pr-10 bg-white/5 border-white/10 text-white"
        />

        <button
          type="button"
          onClick={() => setShowPassword((p) => !p)}
          className="absolute right-3 top-3 text-white/50 hover:text-cyan-400"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {/* Strength UI (kept exactly same visually) */}
      <PasswordStrength password={formData.password} />
    </div>
  );
}
