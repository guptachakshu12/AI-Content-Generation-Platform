import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Mic2,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  RefreshCw,
  Sparkles,
  BookOpen,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

interface BrandVoice {
  id: number;
  name: string;
  description: string;
  tone: string;
  personality: string;
  writing_guidelines: string;
}

const toneOptions = [
  "Professional",
  "Casual",
  "Friendly",
  "Persuasive",
  "Formal",
  "Creative",
  "Informative",
  "Humorous",
];

function BrandVoices() {
  const [brandVoices, setBrandVoices] = useState<BrandVoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tone, setTone] = useState("Professional");
  const [personality, setPersonality] = useState("");
  const [writingGuidelines, setWritingGuidelines] = useState("");

  const fetchBrandVoices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<BrandVoice[]>("brand-voices/");
      setBrandVoices(response.data);
    } catch {
      setError("Unable to load brand voices. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrandVoices();
  }, [fetchBrandVoices]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setTone("Professional");
    setPersonality("");
    setWritingGuidelines("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a brand voice name.");
      return;
    }

    setSaving(true);

    try {
      const brandVoiceData = {
        name: name.trim(),
        description: description.trim(),
        tone: tone.toLowerCase(),
        personality: personality.trim(),
        writing_guidelines: writingGuidelines.trim(),
      };

      if (editingId !== null) {
        await api.put(`brand-voices/${editingId}/`, brandVoiceData);
        toast.success("Brand voice updated successfully.");
      } else {
        await api.post("brand-voices/", brandVoiceData);
        toast.success("Brand voice created successfully.");
      }

      resetForm();
      await fetchBrandVoices();
    } catch {
      toast.error("Could not save brand voice. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (voice: BrandVoice) => {
    setEditingId(voice.id);
    setName(voice.name);
    setDescription(voice.description);
    setTone(
      toneOptions.find(
        (option) => option.toLowerCase() === voice.tone.toLowerCase()
      ) ?? "Professional"
    );
    setPersonality(voice.personality);
    setWritingGuidelines(voice.writing_guidelines);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this brand voice?")) {
      return;
    }

    try {
      setDeletingId(id);
      await api.delete(`brand-voices/${id}/`);
      toast.success("Brand voice deleted successfully.");
      await fetchBrandVoices();
    } catch {
      toast.error("Could not delete brand voice. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const query = searchTerm.trim().toLowerCase();
  const isSearching = query.length > 0;

  const filteredVoices = brandVoices.filter((voice) => {
    return (
      voice.name.toLowerCase().includes(query) ||
      voice.description.toLowerCase().includes(query) ||
      voice.tone.toLowerCase().includes(query)
    );
  });

  const profileCountLabel = `${filteredVoices.length} ${
    filteredVoices.length === 1 ? "profile" : "profiles"
  }`;

  const showTopCreateButton = !showForm && brandVoices.length > 0;

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Statistics + Primary Action */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className={`grid flex-1 grid-cols-1 gap-4 ${
            isSearching ? "sm:grid-cols-2" : "sm:max-w-sm"
          }`}
        >
          <div className="studio-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-secondary">
                Total Brand Voices
              </p>
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-orange-50 text-orange-600">
                <Mic2 size={19} />
              </div>
            </div>
            <h2 className="tabular-nums-lining mt-3 text-2xl font-bold text-text-primary">
              {brandVoices.length}
            </h2>
            <p className="mt-1 text-xs text-text-muted">
              Saved brand profiles
            </p>
          </div>

          {isSearching && (
            <div className="studio-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-secondary">
                  Matching Results
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
                  <Search size={19} />
                </div>
              </div>
              <h2 className="tabular-nums-lining mt-3 text-2xl font-bold text-text-primary">
                {filteredVoices.length}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Matching &ldquo;{searchTerm.trim()}&rdquo;
              </p>
            </div>
          )}
        </div>

        {showTopCreateButton && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex w-fit shrink-0 items-center gap-2 self-start rounded-control border border-[#DDD4F7] bg-primary-light/40 px-5 py-3 text-sm font-semibold text-primary shadow-sm transition hover:bg-primary-light sm:self-center"
          >
            <Plus size={17} />
            Create Brand Voice
          </button>
        )}
      </section>

      {/* Create / Edit Form */}
      {showForm && (
        <section className="studio-card border-[#E4DDF8] p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                {editingId !== null
                  ? "Edit Brand Voice"
                  : "Create Brand Voice"}
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Configure how your AI-generated content should sound.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-text-muted transition hover:bg-primary-light hover:text-primary"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                  Brand Voice Name *
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Modern Tech Brand"
                  required
                  maxLength={100}
                  className="w-full rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                  Preferred Tone
                </label>
                <select
                  value={tone}
                  onChange={(event) => setTone(event.target.value)}
                  className="w-full rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
                >
                  {toneOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                Description
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your brand and its communication style..."
                rows={2}
                className="w-full resize-y rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                Brand Personality
              </label>
              <textarea
                value={personality}
                onChange={(event) => setPersonality(event.target.value)}
                placeholder="e.g. Innovative, trustworthy, approachable and customer-focused..."
                rows={3}
                className="w-full resize-y rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                Writing Guidelines
              </label>
              <textarea
                value={writingGuidelines}
                onChange={(event) => setWritingGuidelines(event.target.value)}
                placeholder="e.g. Use short sentences, avoid jargon, focus on customer benefits..."
                rows={4}
                className="w-full resize-y rounded-control border border-border bg-[#FAFAFD] px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-[#9B83E5] focus:ring-2 focus:ring-primary-light"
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
                    ? "Update Brand Voice"
                    : "Create Brand Voice"}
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
      {brandVoices.length > 0 && (
        <section className="studio-card p-3.5">
          <div className="flex items-center gap-3 rounded-control border border-border bg-[#FAFAFD] px-3.5 py-2.5">
            <Search size={17} className="shrink-0 text-text-muted" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search brand voices..."
              className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-muted transition hover:bg-primary-light hover:text-primary"
              >
                <X size={14} />
                Clear
              </button>
            ) : (
              <span className="tabular-nums-lining hidden shrink-0 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-medium text-text-muted sm:inline-flex">
                {profileCountLabel}
              </span>
            )}
          </div>
        </section>
      )}

      {/* Loading / Error / Empty / Cards */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-card border border-border bg-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div className="studio-card border-red-100 p-10 text-center">
          <p className="font-semibold text-text-primary">
            Couldn't load brand voices
          </p>
          <p className="mt-2 text-sm text-text-muted">{error}</p>
          <button
            type="button"
            onClick={fetchBrandVoices}
            className="mt-5 inline-flex items-center gap-2 rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : filteredVoices.length === 0 ? (
        <div className="rounded-card border border-dashed border-[#DDD4F7] bg-surface px-5 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-card bg-primary-light text-primary">
            {isSearching ? <Search size={28} /> : <Mic2 size={30} />}
          </div>

          <h2 className="mt-5 text-lg font-bold text-text-primary">
            {isSearching ? "No matching brand voices" : "No brand voices yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">
            {isSearching
              ? "Try a different search term."
              : "Create a brand voice to give your AI-generated content a consistent personality and writing style."}
          </p>

          {!isSearching && !showForm && (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Plus size={16} />
              Create Your First Brand Voice
            </button>
          )}
        </div>
      ) : (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">
                Your Brand Voices
              </h2>
              <p className="mt-1 text-xs text-text-muted">
                Manage your saved writing profiles.
              </p>
            </div>

            <span className="tabular-nums-lining rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              {profileCountLabel}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredVoices.map((voice) => (
              <article
                key={voice.id}
                className="studio-card-interactive group p-5 hover:-translate-y-0.5"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-control bg-orange-50 text-orange-600">
                    <Mic2 size={21} />
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(voice)}
                      title="Edit brand voice"
                      aria-label={`Edit ${voice.name}`}
                      className="rounded-lg p-2 text-text-muted transition hover:bg-primary-light hover:text-primary"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(voice.id)}
                      title="Delete brand voice"
                      aria-label={`Delete ${voice.name}`}
                      disabled={deletingId === voice.id}
                      className="rounded-lg p-2 text-text-muted transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      {deletingId === voice.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className="truncate text-base font-bold text-text-primary">
                  {voice.name}
                </h3>

                <p className="mt-2 min-h-[48px] text-sm leading-6 text-text-secondary">
                  {voice.description || "No description provided."}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold capitalize text-primary">
                  <Sparkles size={13} />
                  {voice.tone}
                </div>

                <div className="mt-5 space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex items-start gap-2">
                    <UserRound
                      size={15}
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    <div>
                      <p className="text-[11px] font-semibold text-text-secondary">
                        Personality
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-muted">
                        {voice.personality || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <BookOpen
                      size={15}
                      className="mt-0.5 shrink-0 text-primary"
                    />
                    <div>
                      <p className="text-[11px] font-semibold text-text-secondary">
                        Writing Guidelines
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-text-muted">
                        {voice.writing_guidelines || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default BrandVoices;