// Remembers which project the user is working on so downstream pages
// (concepts, prompts, journey) show that project's data — never a mix.

const STORAGE_KEY = "idea_spark_active_project";

export function getActiveProject() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.projectId ? parsed : null;
  } catch {
    return null;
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