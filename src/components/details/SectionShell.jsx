import React from "react";
import { Button } from "@/components/ui/button";
import { Lock, X, ChevronRight } from "lucide-react";

// Three states for one section: open (its fields), closed (locked summary,
// reopen needs a written reason) and collapsed (another section is open).
export default function SectionShell({
  number,
  title,
  summary,
  mode,
  onClose,
  onReopen,
  onOpen,
  children
}) {
  if (mode === "open") {
    return (
      <div className="rounded-2xl border border-blue-500/40 bg-slate-800/40 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-700/70 bg-slate-900/40">
          <h2 className="text-white font-semibold text-sm sm:text-base">
            {number}. {title}
          </h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="text-slate-400 hover:text-white hover:bg-slate-700 gap-1.5"
          >
            <X className="w-4 h-4" />
            Close section
          </Button>
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    );
  }

  if (mode === "closed") {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/40 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Lock className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-slate-300 font-semibold text-sm truncate">
              {number}. {title}
            </p>
            <p className="text-slate-500 text-xs truncate">{summary}</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={onReopen}
          className="border-slate-600 bg-slate-800 text-white hover:bg-slate-700 flex-shrink-0"
        >
          Reopen
        </Button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left rounded-2xl border border-slate-700/70 bg-slate-800/20 hover:bg-slate-800/50 px-4 py-3 flex items-center justify-between gap-3 transition-colors"
    >
      <div className="min-w-0">
        <p className="text-slate-300 font-semibold text-sm truncate">
          {number}. {title}
        </p>
        <p className="text-slate-500 text-xs truncate">{summary}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
    </button>
  );
}