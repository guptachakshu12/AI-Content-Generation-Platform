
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

  const filteredVoices = brandVoices.filter((voice) => {
    const query = searchTerm.trim().toLowerCase();

    return (
      voice.name.toLowerCase().includes(query) ||
      voice.description.toLowerCase().includes(query) ||
      voice.tone.toLowerCase().includes(query)
    );
  });

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#8B72D8]">
            Workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#25243A] md:text-[26px]">
            Brand Voices
          </h1>

          <p className="mt-1 text-sm text-[#85899A]">
            Define your brand's personality, tone and writing style.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#7049D8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E38C5]"
        >
          <Plus size={17} />
          Create Brand Voice
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)]">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#777D90]">
              Total Brand Voices
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Mic2 size={19} />
            </div>
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#25243A]">
            {brandVoices.length}
          </h2>
          <p className="mt-1 text-xs text-[#9297A8]">
            Saved brand profiles
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)]">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#777D90]">
              Matching Results
            </p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Search size={19} />
            </div>
          </div>
          <h2 className="mt-3 text-2xl font-bold text-[#25243A]">
            {filteredVoices.length}
          </h2>
          <p className="mt-1 text-xs text-[#9297A8]">
            Profiles matching your search
          </p>
        </div>
      </section>

      {/* Create / Edit Form */}
      {showForm && (
        <section className="rounded-2xl border border-[#E4DDF8] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#25243A]">
                {editingId !== null
                  ? "Edit Brand Voice"
                  : "Create Brand Voice"}
              </h2>
              <p className="mt-1 text-xs text-[#9297A8]">
                Configure how your AI-generated content should sound.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-[#9297A8] transition hover:bg-[#F5F3FA] hover:text-[#7049D8]"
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
                  className="w-full rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-4 py-3 text-sm text-[#343349] outline-none placeholder:text-[#A0A4B2] focus:border-[#9B83E5] focus:ring-2 focus:ring-[#F0EBFF]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#55566C]">
                  Preferred Tone
                </label>
                <select
                  value={tone}
                  onChange={(event) => setTone(event.target.value)}
                  className="w-full rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-4 py-3 text-sm text-[#343349] outline-none focus:border-[#9B83E5] focus:ring-2 focus:ring-[#F0EBFF]"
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
                className="w-full resize-y rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-4 py-3 text-sm text-[#343349] outline-none placeholder:text-[#A0A4B2] focus:border-[#9B83E5] focus:ring-2 focus:ring-[#F0EBFF]"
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
                className="w-full resize-y rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-4 py-3 text-sm text-[#343349] outline-none placeholder:text-[#A0A4B2] focus:border-[#9B83E5] focus:ring-2 focus:ring-[#F0EBFF]"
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
                className="w-full resize-y rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-4 py-3 text-sm text-[#343349] outline-none placeholder:text-[#A0A4B2] focus:border-[#9B83E5] focus:ring-2 focus:ring-[#F0EBFF]"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#7049D8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5E38C5] disabled:cursor-not-allowed disabled:opacity-60"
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
                className="rounded-xl border border-[#E8EAF0] bg-white px-5 py-2.5 text-sm font-semibold text-[#777D90] transition hover:bg-[#F8F8FC]"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search */}
      <section className="rounded-2xl border border-[#E8EAF0] bg-white p-4 shadow-[0_2px_10px_rgba(30,30,60,0.025)]">
        <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-3.5 py-3">
          <Search size={17} className="shrink-0 text-[#9297A8]" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search brand voices..."
            className="w-full bg-transparent text-sm text-[#343349] outline-none placeholder:text-[#A0A4B2]"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="text-[#9297A8] hover:text-[#7049D8]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </section>

      {/* Loading / Error / Empty / Cards */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-[#E8EAF0] bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
          <p className="font-semibold text-[#343349]">
            Couldn't load brand voices
          </p>
          <p className="mt-2 text-sm text-[#9297A8]">{error}</p>
          <button
            onClick={fetchBrandVoices}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7049D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5E38C5]"
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : filteredVoices.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDD4F7] bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#7049D8]">
            {searchTerm ? <Search size={28} /> : <Mic2 size={30} />}
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#343349]">
            {searchTerm ? "No matching brand voices" : "No brand voices yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-[#9297A8]">
            {searchTerm
              ? "Try a different search term."
              : "Create a brand voice to give your AI-generated content a consistent personality and writing style."}
          </p>

          {!searchTerm && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7049D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5E38C5]"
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
              <h2 className="text-base font-bold text-[#25243A]">
                Your Brand Voices
              </h2>
              <p className="mt-1 text-xs text-[#9297A8]">
                Manage your saved writing profiles.
              </p>
            </div>

            <span className="rounded-lg bg-[#F0EBFF] px-3 py-1.5 text-xs font-semibold text-[#7049D8]">
              {filteredVoices.length} profiles
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredVoices.map((voice) => (
              <article
                key={voice.id}
                className="group rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] transition duration-200 hover:-translate-y-1 hover:border-[#DCD2F8] hover:shadow-[0_8px_24px_rgba(80,60,140,0.08)]"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Mic2 size={21} />
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleEdit(voice)}
                      title="Edit brand voice"
                      aria-label={`Edit ${voice.name}`}
                      className="rounded-lg p-2 text-[#9297A8] transition hover:bg-[#F0EBFF] hover:text-[#7049D8]"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(voice.id)}
                      title="Delete brand voice"
                      aria-label={`Delete ${voice.name}`}
                      disabled={deletingId === voice.id}
                      className="rounded-lg p-2 text-[#9297A8] transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      {deletingId === voice.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <h3 className="truncate text-base font-bold text-[#343349]">
                  {voice.name}
                </h3>

                <p className="mt-2 min-h-[48px] text-sm leading-6 text-[#85899A]">
                  {voice.description || "No description provided."}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F0EBFF] px-3 py-1.5 text-xs font-semibold capitalize text-[#7049D8]">
                  <Sparkles size={13} />
                  {voice.tone}
                </div>

                <div className="mt-5 space-y-3 border-t border-[#F0F0F5] pt-4">
                  <div className="flex items-start gap-2">
                    <UserRound
                      size={15}
                      className="mt-0.5 shrink-0 text-[#9B83E5]"
                    />
                    <div>
                      <p className="text-[11px] font-semibold text-[#55566C]">
                        Personality
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9297A8]">
                        {voice.personality || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <BookOpen
                      size={15}
                      className="mt-0.5 shrink-0 text-[#9B83E5]"
                    />
                    <div>
                      <p className="text-[11px] font-semibold text-[#55566C]">
                        Writing Guidelines
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9297A8]">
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
             






































































































































