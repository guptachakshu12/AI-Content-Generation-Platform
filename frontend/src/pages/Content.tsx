
import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Eye,
  Pencil,
  Trash2,
  X,
  Clock,
  RotateCcw,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { marked } from "marked";
import DOMPurify from "dompurify";

import api from "../services/api";
import RichTextEditor from "../components/editor/RichTextEditor";

interface ContentPiece {
  id: number;
  project: number;
  brand_voice: number | null;
  title: string;
  content_type: string;
  body: string;
  tone: string;
  target_audience: string;
  word_count: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface ContentVersion {
  id: number;
  version_number: number;
  body: string;
  change_description: string;
  created_at: string;
}

interface Project {
  id: number;
  name: string;
}

const contentTypes = [
  { value: "blog", label: "Blog Post" },
  { value: "social", label: "Social Media" },
  { value: "email", label: "Email" },
  { value: "product", label: "Product Description" },
  { value: "ad", label: "Ad Copy" },
  { value: "newsletter", label: "Newsletter" },
  { value: "landing_page", label: "Landing Page" },
  { value: "press_release", label: "Press Release" },
];

const statuses = ["draft", "review", "approved", "published"];

const statusStyles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600",
  review: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  published: "bg-primary-light text-primary",
};

const formatContentHtml = (body: string) => {
  if (!body) return "";

  const isHtml = /<\/?[a-z][\s\S]*>/i.test(body);
  const html = isHtml ? body : (marked.parse(body) as string);

  return DOMPurify.sanitize(html);
};

function Content() {
  const [content, setContent] = useState<ContentPiece[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedContent, setSelectedContent] =
    useState<ContentPiece | null>(null);
  const [editingContent, setEditingContent] =
    useState<ContentPiece | null>(null);
  const [versions, setVersions] = useState<ContentVersion[]>([]);
  const [showVersions, setShowVersions] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchContent = async () => {
    try {
      setLoading(true);

      const [contentResponse, projectsResponse] = await Promise.all([
        api.get("content/"),
        api.get("projects/"),
      ]);

      const contentData = contentResponse.data;
      const projectData = projectsResponse.data;

      setContent(
        Array.isArray(contentData)
          ? contentData
          : contentData.results ?? []
      );

      setProjects(
        Array.isArray(projectData)
          ? projectData
          : projectData.results ?? []
      );
    } catch {
      toast.error("Unable to load your content.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const query = search.trim().toLowerCase();

  const isFiltering =
    query.length > 0 || typeFilter !== "all" || statusFilter !== "all";

  const filteredContent = useMemo(() => {
    return content.filter((item) => {
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.body.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "all" || item.content_type === typeFilter;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [content, query, typeFilter, statusFilter]);

  const countLabel = `${filteredContent.length} ${
    filteredContent.length === 1 ? "item" : "items"
  }`;

  const getProjectName = (projectId: number) =>
    projects.find((project) => project.id === projectId)?.name ??
    "Unknown project";

  const getTypeLabel = (type: string) =>
    contentTypes.find((item) => item.value === type)?.label ?? type;

  const openEditor = (item: ContentPiece) => {
    setSelectedContent(null);
    setShowVersions(false);

    setEditingContent({
      ...item,
      body: formatContentHtml(item.body),
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this content?")) {
      return;
    }

    try {
      await api.delete(`content/${id}/`);

      setContent((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (selectedContent?.id === id) {
        setSelectedContent(null);
      }

      if (editingContent?.id === id) {
        setEditingContent(null);
      }

      toast.success("Content deleted successfully.");
    } catch {
      toast.error("Could not delete this content.");
    }
  };

  const handleUpdate = async () => {
    if (!editingContent) return;

    try {
      setSaving(true);

      const response = await api.put(
        `content/${editingContent.id}/`,
        {
          project: editingContent.project,
          brand_voice: editingContent.brand_voice,
          title: editingContent.title,
          content_type: editingContent.content_type,
          body: editingContent.body,
          tone: editingContent.tone,
          target_audience: editingContent.target_audience,
          status: editingContent.status,
        }
      );

      setContent((previous) =>
        previous.map((item) =>
          item.id === editingContent.id ? response.data : item
        )
      );

      setSelectedContent(response.data);
      setEditingContent(null);

      toast.success("Content updated successfully.");
    } catch {
      toast.error("Unable to update content.");
    } finally {
      setSaving(false);
    }
  };

  const handleVersions = async (item: ContentPiece) => {
    try {
      const response = await api.get(`content/${item.id}/versions/`);
      const versionData = response.data;

      const versionList = Array.isArray(versionData)
        ? versionData
        : versionData.versions ??
          versionData.results ??
          versionData.data?.versions ??
          [];

      setVersions(versionList);
      setSelectedContent(item);
      setShowVersions(true);
    } catch (error) {
      console.error("Version history error:", error);
      toast.error("Unable to load version history.");
    }
  };

  const handleRestore = async (versionId: number) => {
    if (!selectedContent) return;

    if (
      !window.confirm(
        "Restore this version? Your current content will be saved as a new version."
      )
    ) {
      return;
    }

    try {
      await api.post(`content/${selectedContent.id}/restore/`, {
        version_id: versionId,
      });

      toast.success("Previous version restored.");
      setShowVersions(false);
      setSelectedContent(null);

      await fetchContent();
    } catch {
      toast.error("Unable to restore this version.");
    }
  };

  const closeModals = () => {
    setSelectedContent(null);
    setEditingContent(null);
    setShowVersions(false);
  };

  const stats = [
    { label: "Total Content", value: content.length },
    {
      label: "Drafts",
      value: content.filter((item) => item.status === "draft").length,
    },
    {
      label: "In Review",
      value: content.filter((item) => item.status === "review").length,
    },
    {
      label: "Published",
      value: content.filter((item) => item.status === "published").length,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      {/* KPIs */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="studio-card p-5">
            <p className="text-sm font-medium text-text-secondary">
              {stat.label}
            </p>
            <p className="tabular-nums-lining mt-2 text-2xl font-bold text-text-primary">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Search & Filters */}
      <section className="studio-card p-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 items-center gap-3 rounded-control border border-border bg-surface-secondary/50 px-3.5 py-2.5">
            <Search size={17} className="shrink-0 text-text-muted" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search content by title or text..."
              className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />

            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-muted transition hover:bg-primary-light hover:text-primary"
              >
                <X size={14} />
                Clear
              </button>
            ) : (
              <span className="tabular-nums-lining hidden shrink-0 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted sm:inline-flex">
                {countLabel}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="rounded-control border border-border bg-surface px-4 py-2.5 text-sm text-text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              <option value="all">All content types</option>
              {contentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-control border border-border bg-surface px-4 py-2.5 text-sm text-text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              <option value="all">All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={fetchContent}
              className="inline-flex items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-52 animate-pulse rounded-card border border-border bg-surface"
            />
          ))}
        </div>
      ) : filteredContent.length === 0 ? (
        <div className="rounded-card border border-dashed border-[#DDD4F7] bg-surface px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-card bg-primary-light text-primary">
            <FileText size={26} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-text-primary">
            {content.length === 0
              ? "Your content library is empty"
              : "No matching content found"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            {content.length === 0
              ? "Generate your first piece of content and it will appear here."
              : "Try changing your search or filters."}
          </p>

          {isFiltering && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setTypeFilter("all");
                setStatusFilter("all");
              }}
              className="mt-5 rounded-control border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition hover:bg-surface-secondary"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredContent.map((item) => (
            <article
              key={item.id}
              className="studio-card-interactive flex flex-col p-5 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
                  <FileText size={19} />
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    statusStyles[item.status] ?? statusStyles.draft
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="mt-4 line-clamp-2 font-bold text-text-primary">
                {item.title}
              </h3>

              <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">
                {item.body.replace(/<[^>]*>/g, " ").replace(/[#*_`]/g, "")}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-primary-light px-2.5 py-1 text-xs font-medium text-primary">
                  {getTypeLabel(item.content_type)}
                </span>

                <span className="tabular-nums-lining rounded-lg bg-surface-secondary px-2.5 py-1 text-xs text-text-muted">
                  {item.word_count} words
                </span>
              </div>

              <div className="mt-4 space-y-1 text-xs text-text-muted">
                <p>Project: {getProjectName(item.project)}</p>
                <p>{new Date(item.created_at).toLocaleDateString("en-IN")}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedContent(item)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:text-primary-hover"
                >
                  <Eye size={16} /> View
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="Version history"
                    onClick={() => handleVersions(item)}
                    className="rounded-lg p-1.5 text-text-muted transition hover:bg-primary-light hover:text-primary"
                  >
                    <Clock size={17} />
                  </button>

                  <button
                    type="button"
                    title="Edit content"
                    onClick={() => openEditor(item)}
                    className="rounded-lg p-1.5 text-text-muted transition hover:bg-primary-light hover:text-primary"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    title="Delete content"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg p-1.5 text-text-muted transition hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modals rendered outside the application layout */}
      {(selectedContent || editingContent || showVersions) &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4">
            <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-card border border-border bg-surface p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-bold text-text-primary">
                  {showVersions
                    ? "Version History"
                    : editingContent
                      ? "Edit Content"
                      : "Content Details"}
                </h2>

                <button
                  type="button"
                  onClick={closeModals}
                  className="rounded-lg p-2 text-text-muted transition hover:bg-surface-secondary hover:text-text-primary"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Version History */}
              {showVersions && (
                <div className="space-y-3">
                  {versions.length === 0 ? (
                    <p className="py-8 text-center text-sm text-text-muted">
                      No previous versions available yet.
                    </p>
                  ) : (
                    versions.map((version) => (
                      <div
                        key={version.id}
                        className="rounded-control border border-border p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-text-primary">
                              Version {version.version_number}
                            </p>
                            <p className="mt-1 text-xs text-text-muted">
                              {new Date(version.created_at).toLocaleString()}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRestore(version.id)}
                            className="inline-flex items-center gap-2 rounded-control bg-primary-light px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary-light/80"
                          >
                            <RotateCcw size={15} /> Restore
                          </button>
                        </div>

                        <div
                          className="mt-3 line-clamp-4 text-sm text-text-secondary"
                          dangerouslySetInnerHTML={{
                            __html: formatContentHtml(version.body),
                          }}
                        />
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Edit Content */}
              {editingContent && (
                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-text-secondary">
                      Title
                    </label>

                    <input
                      value={editingContent.title}
                      onChange={(event) =>
                        setEditingContent({
                          ...editingContent,
                          title: event.target.value,
                        })
                      }
                      className="w-full rounded-control border border-border bg-surface-secondary/50 px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-text-secondary">
                      Content Editor
                    </label>

                    <RichTextEditor
                      key={editingContent.id}
                      content={editingContent.body}
                      placeholder="Start editing your content..."
                      onChange={(html) =>
                        setEditingContent((previous) =>
                          previous
                            ? { ...previous, body: html }
                            : previous
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-text-secondary">
                      Workflow Status
                    </label>

                    <select
                      value={editingContent.status}
                      onChange={(event) =>
                        setEditingContent({
                          ...editingContent,
                          status: event.target.value,
                        })
                      }
                      className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="rounded-control border border-border bg-surface px-5 py-3 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleUpdate}
                      disabled={saving}
                      className="rounded-control bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}

              {/* View Content */}
              {selectedContent && !editingContent && !showVersions && (
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <span className="rounded-lg bg-primary-light px-3 py-1 text-xs font-medium text-primary">
                      {getTypeLabel(selectedContent.content_type)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[selectedContent.status] ??
                        statusStyles.draft
                      }`}
                    >
                      {selectedContent.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-text-primary">
                    {selectedContent.title}
                  </h3>

                  <p className="mt-2 text-xs text-text-muted">
                    {getProjectName(selectedContent.project)} ·{" "}
                    {selectedContent.word_count} words
                  </p>

                  <div
                    className="rich-content-preview mt-5 max-h-[55vh] overflow-y-auto rounded-control bg-surface-secondary/50 p-5 text-sm leading-7 text-text-secondary"
                    dangerouslySetInnerHTML={{
                      __html: formatContentHtml(selectedContent.body),
                    }}
                  />

                  <div className="mt-5 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => openEditor(selectedContent)}
                      className="inline-flex items-center gap-2 rounded-control bg-primary-light px-4 py-3 text-sm font-semibold text-primary transition hover:bg-primary-light/80"
                    >
                      <Pencil size={16} /> Edit
                    </button>

                    <button
                      type="button"
                      onClick={closeModals}
                      className="rounded-control bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default Content;
