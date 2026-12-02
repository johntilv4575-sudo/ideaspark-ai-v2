// Remembers which project the user is working on so downstream pages
// (concepts, prompts, journey) show that project's data — never a mix.

const STORAGE_KEY = "idea_spark_active_project";

// The one project the app is calibrated to. Used until the user picks another.
export const DEFAULT_PROJECT_ID = "6b101c12091fb437a088ca30";

export function getActiveProject() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { projectId: DEFAULT_PROJECT_ID, conceptIndex: null };
    const parsed = JSON.parse(raw);
    return parsed?.projectId ? parsed : { projectId: DEFAULT_PROJECT_ID, conceptIndex: null };
  } catch {
    return { projectId: DEFAULT_PROJECT_ID, conceptIndex: null };
  }
}

export function setActiveProject(projectId, conceptIndex) {
  if (!projectId) return;
  try {
    const current = getActiveProject();
    const nextConcept =
      conceptIndex === undefined || conceptIndex === null
        ? current?.projectId === projectId
          ? current.conceptIndex
          : null
        : conceptIndex;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        projectId,
        conceptIndex: nextConcept,
        savedAt: new Date().toISOString()
      })
    );
  } catch (error) {
    console.warn("Could not remember the active project:", error);
  }
}