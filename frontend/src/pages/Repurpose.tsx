import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  FileText,
  ArrowRight,
  Layers,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface ContentPiece {
  id: number;
  title: string;
  content_type: string;
  body: string;
  created_at?: string;
}

interface RepurposedItem {
  id?: number;
  title: string;
  content_type: string;
  body: string;
}

const contentTypes = [
  { value: "blog", label: "Blog Post" },
  { value: "social", label: "Social Media Post" },
  { value: "email", label: "Email" },
  { value: "product", label: "Product Description" },
  { value: "ad", label: "Ad Copy" },
  { value: "newsletter", label: "Newsletter" },
  { value: "landing_page", label: "Landing Page" },
  { value: "press_release", label: "Press Release" },
];

function getList<T>(response: unknown): T[] {
  const res = response as {
    data?: T[] | { results?: T[]; data?: T[] };
  };
  const data = res?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function Repurpose() {
  const navigate = useNavigate();

  const [content, setContent] = useState<ContentPiece[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [results, setResults] = useState<RepurposedItem[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const fetchContent = useCallback(async () => {
    try {
      setLoadingContent(true);
      const response = await api.get("content/");
      setContent(getList<ContentPiece>(response));
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Unable to load your content."
      );
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const selectedContent = useMemo(
    () => content.find((item) => String(item.id) === selectedId),
    [content, selectedId]
  );

  const availableTypes = useMemo(
    () =>
      contentTypes.filter(
        (item) => item.value !== selectedContent?.content_type
      ),
    [selectedContent?.content_type]
  );

  const toggleType = (type: string) => {
    setSelectedTypes((previous) =>
      previous.includes(type)
        ? previous.filter((item) => item !== type)
        : [...previous, type]
    );
  };

  const handleRepurpose = async () => {
    if (!selectedId) {
      toast.error("Please select a source content piece.");
      return;
    }

    if (selectedTypes.length < 3) {
      toast.error("Please select at least three output formats.");
      return;
    }

    try {
      setLoading(true);
      setResults([]);

      const response = await api.post("repurpose/", {
        content_id: Number(selectedId),
        content_types: selectedTypes,
      });

      const payload = response.data?.data ?? response.data;

      const generated =
        payload?.results ??
        payload?.repurposed_content ??
        payload?.generated_content ??
        payload?.generated_contents ??
        payload?.outputs;

      if (!Array.isArray(generated) || generated.length === 0) {
        throw new Error(
          response.data?.message ||
            "The API did not return any generated content."
        );
      }

      const normalized: RepurposedItem[] = generated.map(
        (
          item: {
            id?: number;
            title?: string;
            content_type?: string;
            type?: string;
            body?: string;
            content?: string;
            generated_text?: string;
            rewritten_text?: string;
            text?: string;
          },
          index: number
        ) => ({
          id: item.id,
          title: item.title || `Repurposed Content ${index + 1}`,
          content_type: item.content_type || item.type || "content",
          body:
            item.body ??
            item.content ??
            item.generated_text ??
            item.rewritten_text ??
            item.text ??
            "",
        })
      );

      const validResults = normalized.filter((item) => item.body.trim());

      if (validResults.length === 0) {
        throw new Error("The API response did not contain generated text.");
      }

      setResults(validResults);
      toast.success("Your content has been repurposed successfully!");
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string; error?: string } };
        message?: string;
      };
      toast.error(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to repurpose content."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      toast.success("Content copied!");
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast.error("Unable to copy content.");
    }
  };

  const handleReset = () => {
    setResults([]);
    setSelectedTypes([]);
  };

  const remainingFormats = Math.max(0, 3 - selectedTypes.length);

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      {/* Source content selection */}
      <section className="studio-card p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
            <FileText size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-text-primary">
              Select Source Content
            </h2>
            <p className="text-xs text-text-muted">
              Choose a saved content piece from your library.
            </p>
          </div>
        </div>

        {loadingContent ? (
          <div className="flex items-center gap-2 py-5 text-sm text-text-muted">
            <RefreshCw size={16} className="animate-spin" />
            Loading your content...
          </div>
        ) : content.length === 0 ? (
          <div className="rounded-control border border-dashed border-[#DDD4F7] bg-surface-secondary/40 p-7 text-center">
            <FileText size={28} className="mx-auto text-text-muted" />

            <h3 className="mt-3 font-semibold text-text-primary">
              No saved content yet
            </h3>

            <p className="mt-2 text-sm text-text-muted">
              Generate some content first. You can then repurpose it into
              different formats.
            </p>

            <button
              type="button"
              onClick={() => navigate("/generate")}
              className="mt-4 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Create Content
            </button>
          </div>
        ) : (
          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Source Content
            </label>

            <select
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
                setSelectedTypes([]);
                setResults([]);
              }}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              <option value="">Choose content from your library</option>

              {content.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({item.content_type.replace("_", " ")})
                </option>
              ))}
            </select>

            {selectedContent && (
              <div className="mt-4 rounded-control border border-border bg-surface-secondary/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-text-primary">
                    {selectedContent.title}
                  </h3>

                  <span className="rounded-lg bg-primary-light px-3 py-1 text-xs font-medium capitalize text-primary">
                    {selectedContent.content_type.replace("_", " ")}
                  </span>
                </div>

                <p className="mt-3 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
                  {selectedContent.body}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Output format selection */}
      <section className="studio-card p-5 md:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
              <Layers size={19} />
            </div>

            <div>
              <h2 className="font-semibold text-text-primary">
                Choose Output Formats
              </h2>
              <p className="text-xs text-text-muted">
                Select at least three different formats.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedContent && remainingFormats > 0 && (
              <span className="text-xs text-text-muted">
                {remainingFormats} more required
              </span>
            )}
            <span className="tabular-nums-lining rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
              {selectedTypes.length} selected
            </span>
          </div>
        </div>

        {!selectedContent ? (
          <p className="rounded-control bg-surface-secondary/50 p-4 text-sm text-text-muted">
            Select your source content first to see available formats.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {availableTypes.map((type) => {
              const checked = selectedTypes.includes(type.value);

              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => toggleType(type.value)}
                  className={`flex items-center gap-3 rounded-control border p-4 text-left transition ${
                    checked
                      ? "border-primary bg-primary-light/60"
                      : "border-border bg-surface hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      checked
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-surface"
                    }`}
                  >
                    {checked && <Check size={13} />}
                  </span>

                  <span className="text-sm font-medium text-text-primary">
                    {type.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-6 border-t border-border-subtle pt-5">
          <button
            type="button"
            onClick={handleRepurpose}
            disabled={
              loading ||
              !selectedId ||
              selectedTypes.length < 3 ||
              loadingContent
            }
            className="flex w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
          >
            {loading ? (
              <>
                <RefreshCw size={17} className="animate-spin" />
                Generating Formats...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Repurpose with AI
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Generated results */}
      {results.length > 0 && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-text-primary">
                Repurposed Results
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                Your AI-generated content in different formats.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="text-sm font-semibold text-primary transition hover:text-primary-hover"
            >
              Start Again
            </button>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {results.map((item, index) => (
              <article
                key={item.id ?? `${item.content_type}-${index}`}
                className="studio-card p-5 md:p-6"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {item.content_type.replace("_", " ")}
                    </span>

                    <h3 className="mt-1 font-semibold text-text-primary">
                      {item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(item.body, index)}
                    className="inline-flex items-center gap-1.5 rounded-control border border-border bg-primary-light/60 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary-light"
                  >
                    {copiedIndex === index ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}
                    {copiedIndex === index ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="studio-scrollbar max-h-[380px] overflow-y-auto whitespace-pre-wrap rounded-control border border-border bg-surface-secondary/50 p-4 text-sm leading-7 text-text-secondary">
                  {item.body}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Repurpose;