"use client";

import { Search } from "lucide-react";

interface VaultSearchProps {
  search: string;
  onSearchChange: (value: string) => void;
}

export default function VaultSearch({
  search,
  onSearchChange,
}: VaultSearchProps) {
  return (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />

      <input
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search passwords..."
        className="
          h-12
          w-full
          rounded-2xl
          border
          border-white/10
          bg-white/5
          pl-12
          pr-4
          text-white
          placeholder:text-white/40
          backdrop-blur-xl
          outline-none
          transition
          focus:border-cyan-400/40
          focus:bg-white/10
        "
      />
    </div>
  );
}
