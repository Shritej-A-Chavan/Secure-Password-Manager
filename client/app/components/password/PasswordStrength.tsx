"use client";

import { getPasswordStrength } from "@/lib/utils";

type Props = {
  password: string;
};

export default function PasswordStrength({ password }: Props) {
  const strength = getPasswordStrength(password);

  const strengthTextColor =
    strength.label === "Weak"
      ? "text-red-400"
      : strength.label === "Medium"
      ? "text-yellow-400"
      : strength.label === "Strong"
      ? "text-cyan-400"
      : strength.label === "Very Strong"
      ? "text-green-400"
      : "text-white";

  const strengthBarColor =
    strength.label === "Weak"
      ? "bg-red-400"
      : strength.label === "Medium"
      ? "bg-yellow-400"
      : strength.label === "Strong"
      ? "bg-cyan-400"
      : strength.label === "Very Strong"
      ? "bg-green-400"
      : "bg-white/20";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/50">Password Strength</span>

        <span className={`font-medium ${strengthTextColor}`}>
          {strength.label}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${strengthBarColor}`}
          style={{
            width: `${(strength.score / 5) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
