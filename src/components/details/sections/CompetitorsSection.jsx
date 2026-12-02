import React from "react";

function List({ label, items }) {
  if (!items?.length) return null;
  return (
    <div className="mt-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <ul className="mt-1 space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-slate-300 leading-relaxed">• {item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function CompetitorsSection({ project }) {
  const competitors = project.competitor_insights || [];

  if (!competitors.length) {
    return <p className="text-sm text-amber-300/80">NOT SET — no competitor profiles recorded on this project.</p>;
  }

  return (
    <div className="space-y-3">
      {competitors.map((competitor, index) => (
        <div key={index} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">
          <p className="text-sm font-semibold text-white">{competitor.app_name || "Unnamed competitor"}</p>
          <List label="Successful features" items={competitor.successful_features} />
          <List label="User praise" items={competitor.user_praise} />
          <List label="Gaps to exploit" items={competitor.improvement_opportunities} />
        </div>
      ))}
    </div>
  );
}