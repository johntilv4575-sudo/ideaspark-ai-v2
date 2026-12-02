// One JSON download containing every field of a research project.
export function exportProjectJson(project) {
  const filename = `${(project.title || "project").replace(/[^a-z0-9]/gi, "_")}.json`;

  const payload = {
    schema: "idea-spark.research-project.v1",
    exported_at: new Date().toISOString(),
    project
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
}