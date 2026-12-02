import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, Home, LayoutGrid, ShieldCheck, AlertTriangle, History } from "lucide-react";
import { setActiveProject } from "@/lib/activeProject";
import SectionStepper from "@/components/details/SectionStepper";
import SectionShell from "@/components/details/SectionShell";
import ReopenReasonDialog from "@/components/details/ReopenReasonDialog";
import BriefSection from "@/components/details/sections/BriefSection";
import PainPointsSection from "@/components/details/sections/PainPointsSection";
import CompetitorsSection from "@/components/details/sections/CompetitorsSection";
import PersonasSection from "@/components/details/sections/PersonasSection";
import ConceptSection from "@/components/details/sections/ConceptSection";
import ClaimsSection from "@/components/details/sections/ClaimsSection";
import PromptsSection from "@/components/details/sections/PromptsSection";

const SECTIONS = [
  { key: "brief", number: 1, label: "Brief" },
  { key: "pain_points", number: 2, label: "Pain points" },
  { key: "competitors", number: 3, label: "Competitors & gaps" },
  { key: "personas", number: 4, label: "Personas" },
  { key: "concept", number: 5, label: "Concept" },
  { key: "claims", number: 6, label: "Claim register" },
  { key: "prompts", number: 7, label: "Prompts" }
];

const closedOf = (list) =>
  SECTIONS.filter((s) => list.find((d) => d.section_key === s.key)?.action === "closed").map((s) => s.key);

export default function ConceptDetails() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get("project");
  const conceptIndex = parseInt(params.get("concept") ?? "0", 10) || 0;

  const [project, setProject] = useState(null);
  const [register, setRegister] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [openKey, setOpenKey] = useState("brief");
  const [reopenTarget, setReopenTarget] = useState(null);

  useEffect(() => {
    if (!projectId) {
      setIsLoading(false);
      return;
    }
    loadProject();
  }, []);

  const fetchDecisions = async () => {
    const logs = await base44.entities.DecisionLog.filter(
      { project_id: projectId },
      { sort: "-created_date", limit: 200 }
    );
    const list = (logs?.items || []).filter((d) => (d.concept_index ?? 0) === conceptIndex);
    setDecisions(list);
    return list;
  };

  const loadRegister = async () => {
    const rows = await base44.entities.ClaimRegister.filter({ project_id: projectId });
    setRegister((rows || []).find((r) => (r.concept_index ?? 0) === conceptIndex) || null);
  };

  const loadProject = async () => {
    setIsLoading(true);
    const data = await base44.entities.ResearchProject.get(projectId);
    setProject(data);
    setActiveProject(projectId, conceptIndex);
    await Promise.all([loadRegister(), fetchDecisions()]);
    setIsLoading(false);
  };

  const closeSection = async (key) => {
    const section = SECTIONS.find((s) => s.key === key);
    await base44.entities.DecisionLog.create({
      project_id: projectId,
      concept_index: conceptIndex,
      section_key: key,
      section_label: section.label,
      action: "closed",
      at: new Date().toISOString()
    });
    const fresh = await fetchDecisions();
    const closed = closedOf(fresh);
    const next =
      SECTIONS.find((s) => !closed.includes(s.key) && s.number > section.number) ||
      SECTIONS.find((s) => !closed.includes(s.key));
    setOpenKey(next ? next.key : null);
  };

  const confirmReopen = async (reason) => {
    const section = SECTIONS.find((s) => s.key === reopenTarget);
    await base44.entities.DecisionLog.create({
      project_id: projectId,
      concept_index: conceptIndex,
      section_key: reopenTarget,
      section_label: section.label,
      action: "reopened",
      reason,
      at: new Date().toISOString()
    });
    await fetchDecisions();
    setOpenKey(reopenTarget);
    setReopenTarget(null);
  };

  const closedKeys = closedOf(decisions);
  const concept = project?.generated_concepts?.[conceptIndex];

  const summaryFor = (key) => {
    if (!project) return "";
    switch (key) {
      case "brief":
        return `${project.industry || "industry NOT SET"} · ${project.status}`;
      case "pain_points":
        return `${project.pain_points?.length || 0} pain points`;
      case "competitors": {
        const competitors = project.competitor_insights || [];
        const gaps = competitors.reduce((n, c) => n + (c.improvement_opportunities?.length || 0), 0);
        return `${competitors.length} competitors · ${gaps} gaps`;
      }
      case "personas":
        return `${project.generated_personas?.length || 0} personas`;
      case "concept":
        return concept?.concept_name || "no concept at this index";
      case "claims":
        return `${register?.permitted?.length || 0} permitted · ${register?.banned?.length || 0} banned`;
      case "prompts":
        return "Handoff brief export";
      default:
        return "";
    }
  };

  const renderSectionBody = (key) => {
    switch (key) {
      case "brief":
        return <BriefSection project={project} />;
      case "pain_points":
        return <PainPointsSection project={project} />;
      case "competitors":
        return <CompetitorsSection project={project} />;
      case "personas":
        return <PersonasSection project={project} />;
      case "concept":
        return <ConceptSection concept={concept} />;
      case "claims":
        return (
          <ClaimsSection
            project={project}
            conceptIndex={conceptIndex}
            register={register}
            onChange={loadRegister}
          />
        );
      case "prompts":
        return (
          <PromptsSection
            project={project}
            concept={concept}
            conceptIndex={conceptIndex}
            register={register}
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading the seven sections...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center max-w-md px-4">
          <h2 className="text-2xl font-bold text-white mb-4">Project Not Found</h2>
          <p className="text-slate-400 text-sm mb-6">
            This page needs a project and concept number in its link. Open it from App Concepts to see a project.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button onClick={() => navigate(createPageUrl("AppConcepts"))} className="bg-blue-600 hover:bg-blue-700">
              <LayoutGrid className="w-4 h-4 mr-2" />
              Browse Concepts
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl("Dashboard"))}
              className="border-slate-600 bg-slate-800 text-white hover:bg-slate-700"
            >
              <Home className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #0B1426 0%, #1A2332 100%)" }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Button
            variant="outline"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(createPageUrl("AppConcepts")))}
            className="border-slate-600 bg-slate-800 text-white hover:bg-slate-700 flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white break-words">
              {concept?.concept_name || project.title}
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              {project.title} · <span className="capitalize">{project.industry || "industry NOT SET"}</span>
            </p>
          </div>
          <Button
            onClick={() => navigate(`/Validation?project=${projectId}&concept=${conceptIndex}`)}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Validate</span>
          </Button>
        </div>

        {project.superseded && (
          <div className="mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-200 leading-relaxed">
              Superseded. {project.superseded_note || "A newer project replaces this one."}
            </p>
          </div>
        )}

        <SectionStepper
          sections={SECTIONS}
          openKey={openKey}
          closedKeys={closedKeys}
          onSelect={(key) => (closedKeys.includes(key) ? setReopenTarget(key) : setOpenKey(key))}
        />

        <div className="mt-4 space-y-3">
          {SECTIONS.map((section) => (
            <SectionShell
              key={section.key}
              number={section.number}
              title={section.label}
              summary={summaryFor(section.key)}
              mode={section.key === openKey ? "open" : closedKeys.includes(section.key) ? "closed" : "collapsed"}
              onClose={() => closeSection(section.key)}
              onReopen={() => setReopenTarget(section.key)}
              onOpen={() => setOpenKey(section.key)}
            >
              {renderSectionBody(section.key)}
            </SectionShell>
          ))}
        </div>

        {!openKey && (
          <p className="mt-4 text-sm text-slate-400">
            Every section is closed. Reopen one with a written reason to change it.
          </p>
        )}

        {decisions.length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-700/70 bg-slate-900/40 p-4">
            <p className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-slate-400" />
              Decision log
            </p>
            <ul className="space-y-2">
              {decisions.map((entry) => (
                <li key={entry.id} className="text-xs text-slate-400 leading-relaxed">
                  <span className="text-slate-300 font-semibold">{entry.section_label || entry.section_key}</span>
                  {" · "}
                  {entry.action}
                  {entry.reason ? ` — “${entry.reason}”` : ""}
                  {entry.created_date ? ` · ${new Date(entry.created_date).toLocaleString()}` : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <ReopenReasonDialog
        open={!!reopenTarget}
        sectionLabel={SECTIONS.find((s) => s.key === reopenTarget)?.label || ""}
        onCancel={() => setReopenTarget(null)}
        onConfirm={confirmReopen}
      />
    </div>
  );
}