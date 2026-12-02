// Builds the single markdown handoff brief for a concept.
// Prompts are authored outside Idea Spark; this brief is the deliverable.
// Every field is either its real value or "NOT SET — reason". Never invented.

const NOT_SET = "NOT SET — not captured in this project yet.";

const norm = (value) => (value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function list(items, empty = NOT_SET) {
  const clean = (items || []).filter(Boolean);
  return clean.length ? clean.map((item) => `- ${item}`).join("\n") : NOT_SET;
}

function scoredPainPoints(project, concept) {
  const all = project.pain_points || [];
  const wanted = new Set((concept?.target_pain_points || []).map(norm));
  const matched = wanted.size ? all.filter((p) => wanted.has(norm(p.issue))) : [];
  const chosen = matched.length ? matched : all;

  if (!chosen.length) return NOT_SET;

  const header = matched.length
    ? "Matched to this concept's target pain points:"
    : "No concept-level match, so the project's full scored set is listed:";

  const rows = chosen
    .map((p) => `- ${p.issue} — severity ${p.severity || "NOT SET"}, frequency ${p.frequency ?? "NOT SET"}`)
    .join("\n");

  return `${header}\n${rows}`;
}

function competitorGap(project, concept) {
  const gaps = [...new Set((project.competitor_insights || []).flatMap((c) => c.improvement_opportunities || []))];
  const parts = [];
  if (concept?.differentiation) parts.push(`Differentiation: ${concept.differentiation}`);
  if (gaps.length) parts.push(`Gaps found in competitors:\n${list(gaps)}`);
  return parts.length ? parts.join("\n\n") : NOT_SET;
}

function claimRegister(register) {
  if (!register) return NOT_SET;
  const permitted = (register.permitted || []).filter((c) => c?.claim);
  const banned = (register.banned || []).filter((c) => c?.claim);
  if (!permitted.length && !banned.length) return NOT_SET;

  const parts = [];
  parts.push("Permitted:");
  parts.push(
    permitted.length
      ? permitted.map((c) => `- ${c.claim}${c.source ? ` (source: ${c.source})` : " (source: NOT SET)"}`).join("\n")
      : NOT_SET
  );
  parts.push("");
  parts.push("Banned:");
  parts.push(
    banned.length
      ? banned.map((c) => `- ${c.claim}${c.reason ? ` (reason: ${c.reason})` : " (reason: NOT SET)"}`).join("\n")
      : NOT_SET
  );
  return parts.join("\n");
}

export function buildHandoffBrief({ project, concept, conceptIndex, register }) {
  const scope = concept?.mvp_scope || {};
  const monetisation = project.market_trends?.strategic_recommendations?.monetization_model;

  const lines = [
    `# ${concept?.concept_name || project.title} — Handoff brief`,
    "",
    `Project: ${project.title}`,
    `Concept: ${concept?.concept_name || "NOT SET"} (index ${conceptIndex})`,
    `Industry: ${project.industry || NOT_SET}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    "",
    "## 1. Title",
    concept?.concept_name || NOT_SET,
    "",
    "## 2. Intended purpose",
    concept?.one_liner || concept?.core_solution || NOT_SET,
    "",
    "## 3. User",
    concept?.target_user || project.research_parameters?.target_demographics || NOT_SET,
    "",
    "## 4. Scored pain points",
    scoredPainPoints(project, concept),
    "",
    "## 5. Competitor gap",
    competitorGap(project, concept),
    "",
    "## 6. Scope",
    "In scope:",
    list(scope.in_scope),
    "",
    "Out of scope:",
    list(scope.out_of_scope),
    "",
    "## 7. Fixed stack",
    NOT_SET,
    "",
    "## 8. Technical constraints",
    list(concept?.risks_assumptions),
    "",
    "## 9. Audio spec",
    NOT_SET,
    "",
    "## 10. Safety features with sources",
    NOT_SET,
    "",
    "## 11. Claim register",
    claimRegister(register),
    "",
    "## 12. Design tokens",
    NOT_SET,
    "",
    "## 13. Monetisation",
    monetisation || NOT_SET,
    "",
    "## 14. Quality bar",
    NOT_SET,
    "",
    "## 15. Output requirements",
    NOT_SET,
    "",
    "---",
    "Fields marked NOT SET were not captured in this project. They were left explicit, not guessed."
  ];

  return lines.join("\n");
}

export function handoffBriefFilename(project, concept) {
  const base = `${project?.title || "project"}_${concept?.concept_name || "concept"}`;
  return `${base.replace(/[^a-z0-9]+/gi, "_")}_handoff_brief.md`;
}