import React from "react";

// One labelled value inside a section. Never hides an empty field:
// it says NOT SET so a gap can't pass for a decision.
export default function SectionField({ label, value }) {
  const hasValue =
    value !== null &&
    value !== undefined &&
    String(value).trim() !== "" &&
    !(Array.isArray(value) && value.length === 0);

  return (
    <div className="py-2 border-b border-slate-700/50 last:border-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      {hasValue ? (
        Array.isArray(value) ? (
          <ul className="mt-1 space-y-1">
            {value.map((item, i) => (
              <li key={i} className="text-sm text-slate-200 leading-relaxed">
                • {typeof item === "string" ? item : JSON.stringify(item)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-200 leading-relaxed mt-0.5">{String(value)}</p>
        )
      ) : (
        <p className="text-sm text-amber-300/80 mt-0.5">NOT SET</p>
      )}
    </div>
  );
}