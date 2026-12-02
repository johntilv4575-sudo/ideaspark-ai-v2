import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Download, FileText, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { buildHandoffBrief, handoffBriefFilename } from "@/lib/handoffBrief";

export default function PromptsSection({ project, concept, conceptIndex, register }) {
  const [showLegacy, setShowLegacy] = useState(false);

  const handleExport = () => {
    const markdown = buildHandoffBrief({ project, concept, conceptIndex, register });
    const filename = handoffBriefFilename(project, concept);
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Handoff brief exported");
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-4">
        <p className="text-sm font-semibold text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-400" />
          Handoff brief
        </p>
        <p className="text-xs text-slate-400 mt-1 mb-3 leading-relaxed">
          One markdown file: title, purpose, user, scored pain points, competitor gap, scope, fixed stack,
          technical constraints, audio spec, safety features, claim register, design tokens, monetisation,
          quality bar and output requirements. Anything not captured is written as NOT SET, never guessed.
        </p>
        <Button onClick={handleExport} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
          <Download className="w-4 h-4" />
          Export handoff brief
        </Button>
      </div>

      <div className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Legacy: Architect &amp; Builder generator
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Prompts are authored outside Idea Spark now. This generator is kept for reference only.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowLegacy((prev) => !prev)}
            className="border-slate-600 bg-slate-800 text-white hover:bg-slate-700 flex-shrink-0"
          >
            {showLegacy ? "Hide" : "Show"}
          </Button>
        </div>

        {showLegacy && (
          <div className="mt-3">
            <Link to={`/PromptCreator?project=${project.id}&concept=${conceptIndex}`}>
              <Button size="sm" className="bg-slate-700 hover:bg-slate-600 text-white">
                Open the legacy generator
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}