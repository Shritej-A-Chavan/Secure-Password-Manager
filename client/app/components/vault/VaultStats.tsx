"use client";

import { Shield, KeyRound, AlertTriangle, RefreshCw } from "lucide-react";

const stats = [
  {
    title: "Passwords",
    value: "24",
    icon: KeyRound,
  },
  {
    title: "Weak",
    value: "2",
    icon: AlertTriangle,
  },
  {
    title: "Reused",
    value: "1",
    icon: RefreshCw,
  },
  {
    title: "Security",
    value: "89%",
    icon: Shield,
  },
];

export default function VaultStats() {
  return (
    <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="relative overflow-hidden rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-2xl transition hover:-translate-y-1 hover:bg-white/10"
          >
            <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-cyan-500/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-sm text-white/50">{item.title}</p>

                <h2 className="mt-3 text-2xl font-medium text-white">
                  {item.value}
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-300">
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
