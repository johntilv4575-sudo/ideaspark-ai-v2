import React from "react";
import { Badge } from "@/components/ui/badge";

const severityClass = {
  high: "bg-red-500/15 text-red-300 border-red-500/30",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  low: "bg-slate-500/15 text-slate-300 border-slate-500/30"
};

export default function PainPointsSection({ project }) {
  const painPoints = project.pain_points || [];

  if (!painPoints.length) {
    return <p className="text-sm text-amber-300/80">NOT SET — no pain points recorded on this project.</p>;
  }

  return (
    <div className="space-y-3">
      {painPoints.map((point, index) => (
        <div key={index} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm text-slate-200 leading-relaxed">
              <span className="text-slate-500 mr-2">{index + 1}.</span>
              {point.issue}
            </p>
            <Badge className={`${severityClass[point.severity] || severityClass.low} border text-[10px] flex-shrink-0`}>
              {point.severity || "unscored"}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
            <span>frequency: {point.frequency ?? "NOT SET"}</span>
          </div>
          {point.source_examples?.length > 0 && (
            <ul className="mt-2 space-y-1">
              {point.source_examples.map((example, i) => (
                <li key={i} className="text-xs text-slate-400 leading-relaxed">
                  “{example}”
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}