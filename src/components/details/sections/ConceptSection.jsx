import React from "react";
import SectionField from "@/components/details/SectionField";

export default function ConceptSection({ concept }) {
  if (!concept) {
    return <p className="text-sm text-amber-300/80">NOT SET — this project has no concept at this index.</p>;
  }

  const scope = concept.mvp_scope || {};

  return (
    <div>
      <SectionField label="Concept name" value={concept.concept_name} />
      <SectionField label="One-liner" value={concept.one_liner} />
      <SectionField label="Target user" value={concept.target_user} />
      <SectionField label="Core solution" value={concept.core_solution} />
      <SectionField label="Target pain points" value={concept.target_pain_points} />
      <SectionField label="Key features" value={concept.key_features} />
      <SectionField label="Differentiation" value={concept.differentiation} />
      <SectionField label="Competitive advantage" value={concept.competitive_advantage} />
      <SectionField label="MVP — in scope" value={scope.in_scope} />
      <SectionField label="MVP — out of scope" value={scope.out_of_scope} />
      <SectionField label="Risks and assumptions" value={concept.risks_assumptions} />
      <SectionField label="Validation plan" value={concept.validation_plan} />
      <SectionField label="Development complexity" value={concept.development_complexity} />
      <SectionField label="Market potential" value={concept.market_potential} />
    </div>
  );
}