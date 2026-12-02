import React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SectionStepper({ sections, openKey, closedKeys, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      {sections.map((section, index) => {
        const isOpen = section.key === openKey;
        const isClosed = closedKeys.includes(section.key);

        return (
          <button
            key={section.key}
            type="button"
            onClick={() => onSelect(section.key)}
            className={cn(
              "flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors",
              isOpen
                ? "border-blue-500 bg-blue-600/20"
                : "border-slate-700 bg-slate-800/40 hover:border-slate-600"
            )}
          >
            <span
              className={cn(
                "w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center flex-shrink-0",
                isOpen ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300"
              )}
            >
              {isClosed ? <Lock className="w-3 h-3" /> : index + 1}
            </span>
            <span
              className={cn(
                "text-xs font-semibold whitespace-nowrap",
                isOpen ? "text-white" : "text-slate-400"
              )}
            >
              {section.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}