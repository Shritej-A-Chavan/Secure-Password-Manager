"use client";

import { Button } from "@/components/ui/button";
import { WandSparkles } from "lucide-react";

type Props = {
  password: string;
  onGenerate: () => void;
  onCopy: () => void;
  copied: boolean;
};

export default function PasswordGenerator({
  password,
  onGenerate,
  onCopy,
  copied,
}: Props) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <WandSparkles className="h-4 w-4 text-cyan-400" />
        <h4 className="text-sm font-medium">Password Generator</h4>
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onCopy}
          className="border-white/10 bg-transparent text-white hover:bg-white/10"
        >
          {copied ? "Copied" : "Copy"}
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onGenerate}
          className="bg-cyan-500 text-black hover:bg-cyan-400"
        >
          Generate
        </Button>
      </div>
    </div>
  );
}
