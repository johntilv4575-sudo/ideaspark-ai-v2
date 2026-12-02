import React from "react";
import SectionField from "@/components/details/SectionField";

export default function PersonasSection({ project }) {
  const personas = project.generated_personas || [];

  if (!personas.length) {
    return <p className="text-sm text-amber-300/80">NOT SET — no personas generated for this project.</p>;
  }

  return (
    <div className="space-y-4">
      {personas.map((persona, index) => (
        <div key={index} className="rounded-xl border border-slate-700/70 bg-slate-900/40 p-3">
          <p className="text-sm font-semibold text-white">
            {persona.name || `Persona ${index + 1}`}
            {persona.age ? <span className="text-slate-400 font-normal"> · {persona.age}</span> : null}
          </p>
          <SectionField label="Occupation" value={persona.occupation} />
          <SectionField label="Location" value={persona.location} />
          <SectionField label="Background" value={persona.background} />
          <SectionField label="Goals" value={persona.goals} />
          <SectionField label="Frustrations" value={persona.frustrations} />
          <SectionField label="Devices" value={persona.devices} />
          <SectionField label="Tech savviness" value={persona.tech_savviness} />
          <SectionField label="Quote" value={persona.quote} />
        </div>
      ))}
    </div>
  );
}