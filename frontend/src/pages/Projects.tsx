import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  RefreshCw,
  FolderOpen,
  ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

interface Project {
  id: number;
  name: string;
  description: string;
  created_at?: string;
  updated_at?: string;
}

function formatProjectDate(project: Project) {
  const value = project.updated_at || project.created_at;
  if (!value) return "Active project";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Active project";

  const label = project.updated_at ? "Updated" : "Created";
  return `${label} ${parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<Project[]>("projects/");
      setProjects(response.data);
    } catch {
      setError("Unable to load projects. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a project name.");
      return;
    }

    setSaving(true);

    try {
      const projectData = {
        name: name.trim(),
        description: description.trim(),
      };

      if (editingId !== null) {
        await api.put(`projects/${editingId}/`, projectData);
        toast.success("Project updated successfully.");
      } else {
        await api.post("projects/", projectData);
        toast.success("Project created successfully.");
      }

      resetForm();
      await fetchProjects();
    } catch {
      toast.error("Could not save project. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      setDeletingId(id);

      await api.delete(`projects/${id}/`);

      toast.success("Project deleted successfully.");
      await fetchProjects();
    } catch {
      toast.error("Could not delete project. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const query = searchTerm.trim().toLowerCase();
  const isSearching = query.length > 0;

  const filteredProjects = projects.filter((project) => {
    return (
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query)
    );
  });

  const projectCountLabel = `${filteredProjects.length} ${
    filteredProjects.length === 1 ? "project" : "projects"
  }`;

  const showTopNewButton = !showForm && projects.length > 0;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Project Statistics + Primary Action */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className={`grid flex-1 grid-cols-1 gap-4 ${
            isSearching ? "sm:grid-cols-2" : "sm:max-w-sm"
          }`}
        >
          <div className="studio-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-secondary">
                Total Projects
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-violet-50 text-violet-600">
                <FolderKanban size={19} />
              </div>
            </div>

            <h2 className="tabular-nums-lining mt-3 text-2xl font-bold text-text-primary">
              {projects.length}
            </h2>

            <p className="mt-1 text-xs text-text-muted">
              {projects.length === 1
                ? "Project in your workspace"
                : "Projects in your workspace"}
            </p>
          </div>

          {isSearching && (
            <div className="studio-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-secondary">
                  Matching Results
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-control bg-blue-50 text-blue-600">
                  <Search size={19} />
                </div>
              </div>

              <h2 className="tabular-nums-lining mt-3 text-2xl font-bold text-text-primary">
                {filteredProjects.length}
              </h2>

              <p className="mt-1 text-xs text-text-muted">
                Matching &ldquo;{searchTerm.trim()}&rdquo;
              </p>
            </div>
          )}
        </div>

        {showTopNewButton && (
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex w-fit shrink-0 items-center gap-2 self-start rounded-control border border-[#DDD4F7] bg-primary-light/40 px-5 py-3 text-sm font-semibold text-primary shadow-sm transition hover:bg-primary-light sm:self-center"
          >
            <Plus size={17} />
            New Project
          </button>
        )}
      </section>

      {/* Create / Edit Form */}
      {showForm && (
        <section className="studio-card border-[#E4DDF8] p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                {editingId !== null ? "Edit Project" : "Create New Project"}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Add details to organize your content workspace.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close project form"
              className="rounded-lg p-2 text-text-muted transition hover:bg-primary-light hover:text-primary"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                Project Name *
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Summer Marketing Campaign"
                required
                maxLength={150}
                className="w-full rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this project is about..."
                rows={4}
                className="w-full resize-y rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Project"
                    : "Create Project"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition hover:bg-surface-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search */}
      {projects.length > 0 && (
        <section className="studio-card p-3.5">
          <div className="flex items-center gap-3 rounded-control border border-border bg-[#FAFAFD] px-3.5 py-2.5">
            <Search size={17} className="shrink-0 text-text-muted" />

            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search projects by name or description..."
              className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />

            {searchTerm ? (
              <button
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-muted transition hover:bg-primary-light hover:text-primary"
              >
                <X size={14} />
                Clear
              </button>
            ) : (
              <span className="tabular-nums-lining hidden shrink-0 rounded-md bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted border border-border-subtle sm:inline-flex">
                {projectCountLabel}
              </span>
            )}
          </div>
        </section>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-card border border-border bg-surface"
            />
          ))}
        </div>
      ) : error ? (
        /* Error State */
        <div className="studio-card border-red-100 p-10 text-center">
          <p className="font-semibold text-text-primary">
            Couldn't load your projects
          </p>
          <p className="mt-2 text-sm text-text-muted">{error}</p>

          <button
            onClick={fetchProjects}
            className="mt-5 inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : filteredProjects.length === 0 ? (
        /* Empty State */
        <div className="rounded-card border border-dashed border-[#DDD4F7] bg-surface px-5 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-card bg-primary-light text-primary">
            {isSearching ? <Search size={28} /> : <FolderOpen size={30} />}
          </div>

          <h2 className="mt-5 text-lg font-bold text-text-primary">
            {isSearching ? "No matching projects" : "No projects yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            {isSearching
              ? "Try searching with a different project name or description."
              : "Create your first project to organize your content and keep everything in one place."}
          </p>

          {!isSearching && !showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              <Plus size={16} />
              Create Your First Project
            </button>
          )}
        </div>
      ) : (
        /* Project Cards */
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Your Projects
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Manage and organize your content projects.
              </p>
            </div>

            <span className="tabular-nums-lining rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              {projectCountLabel}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="studio-card-interactive group p-5 hover:-translate-y-0.5"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-control bg-primary-light text-primary">
                    <FolderKanban size={21} />
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEdit(project)}
                      title="Edit project"
                      aria-label={`Edit ${project.name}`}
                      className="rounded-lg p-2 text-text-muted transition hover:bg-primary-light hover:text-primary"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(project.id)}
                      title="Delete project"
                      aria-label={`Delete ${project.name}`}
                      disabled={deletingId === project.id}
                      className="rounded-lg p-2 text-text-muted transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      {deletingId === project.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className="truncate text-base font-bold text-text-primary">
                  {project.name}
                </h3>

                <p className="mt-2 min-h-[48px] text-sm leading-6 text-text-secondary">
                  {project.description || "No description provided."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
                  <span className="text-[11px] text-text-muted">
                    {formatProjectDate(project)}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Manage
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Projects;