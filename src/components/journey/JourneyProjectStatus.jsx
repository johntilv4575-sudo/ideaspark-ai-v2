import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ResearchProject } from "@/entities/ResearchProject";
import { getActiveProject } from "@/lib/activeProject";
import { CheckCircle2, Circle } from "lucide-react";

export default function JourneyProjectStatus() {
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const active = getActiveProject();
    if (!active?.projectId) {
      setIsLoading(false);
      return;
    }
    (async () => {
      try {
        setProject(await ResearchProject.get(active.projectId));
      } catch (error) {
        console.error("Could not load the active project:", error);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return <div className="h-24 rounded-2xl border border-slate-700 bg-slate-900/40 animate-pulse" />;
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4 sm:p-6">
        <p className="text-sm font-semibold text-white">No project open yet</p>
        <p className="text-xs text-slate-400 mt-1">
          Open a research project from the dashboard and its place in the journey appears here.
        </p>
        <Link
          to="/Dashboard"
          className="mt-3 inline-flex text-xs font-semibold text-blue-300 hover:text-blue-200"
        >
          Go to the dashboard
        </Link>
      </div>
    );
  }

  const stages = [
    { label: "Market brief", done: Boolean(project.market_trends?.industry_name), to: "/MarketTrends" },
    { label: "Pain points", done: (project.pain_points || []).length > 0, to: `/ResearchResults?id=${project.id}` },
    { label: "Concepts", done: (project.generated_concepts || []).length > 0, to: "/AppConcepts" },
    { label: "Personas", done: (project.generated_personas || []).length > 0, to: `/ResearchResults?id=${project.id}` },
    { label: "Build prompts", done: (project.generated_concepts || []).length > 0, to: `/PromptCreator?project=${project.id}&concept=0` },
  ];

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Current project</p>
          <h2 className="text-lg font-bold text-white">{project.title}</h2>
          <p className="text-xs text-slate-400 capitalize">
            {(project.industry || "general").replace(/_/g, " ")}
          </p>
        </div>
        <Link
          to={`/ResearchResults?id=${project.id}`}
          className="text-xs font-semibold text-blue-300 hover:text-blue-200"
        >
          Open project
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {stages.map((stage) => (
          <Link
            key={stage.label}
            to={stage.to}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
              stage.done
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200"
            }`}
          >
            {stage.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
            {stage.label}
          </Link>
        ))}
      </div>
    </div>
  );
}