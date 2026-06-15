"use client";

import { Lock, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NotLoggedIn() {
  const router = useRouter();

  return (
    <div className="w-full h-screen flex items-center justify-center px-4 overflow-hidden relative">
      {/* Background glow effects */}
      <div className="absolute top-20 left-20 h-72 w-72 rounded-full blur-[120px]" />
      <div className="absolute bottom-20 right-20 h-72 w-72 rounded-full blur-[120px]" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md">
        <div
          className="
          backdrop-blur-xl
          bg-white/5
          border border-white/10
          rounded-lg
          shadow-lg
          sm:p-10
          text-center
        "
        >
          {/* Icon */}
          <div
            className="
            mx-auto
            mb-6
            flex
            h-16
            w-16
            items-center
            justify-center
            rounded-2xl
            bg-cyan-500/15
            border border-cyan-400/20
          "
          >
            <Lock className="h-8 w-8 text-cyan-400" />
          </div>

          {/* Heading */}
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            You're not logged in
          </h1>

          {/* Description */}
          <p className="mt-3 text-sm sm:text-base text-gray-400 leading-relaxed">
            Access your secure vault and continue managing your passwords.
            Please sign in to continue.
          </p>

          {/* Button */}
          <button
            className="
              mt-8
              w-full
              flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-cyan-500
              px-6
              py-3
              font-medium
              text-white
              transition-all
              duration-300
              hover:bg-cyan-400
              hover:scale-[1.02]
              active:scale-[0.98]
            "
            onClick={() => router.push("/login")}
          >
            Login
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
