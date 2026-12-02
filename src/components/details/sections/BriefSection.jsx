import React from "react";
import SectionField from "@/components/details/SectionField";

export default function BriefSection({ project }) {
  const params = project.research_parameters || {};

  return (
    <div>
      <SectionField label="Project title" value={project.title} />
      <SectionField label="Industry" value={project.industry} />
      <SectionField label="Status" value={project.status} />
      <SectionField label="Description" value={project.description} />
      <SectionField label="Target demographics" value={params.target_demographics} />
      <SectionField label="Geographic focus" value={params.geographic_focus} />
      <SectionField label="Keywords" value={params.keywords} />
      <SectionField label="Competitor apps named in the brief" value={params.competitor_apps} />
    </div>
  );
}