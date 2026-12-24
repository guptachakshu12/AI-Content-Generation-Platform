import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Copy,
  RefreshCw,
  FileText,
  WandSparkles,
  Check,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

interface Project {
  id: number;
  name: string;
}

interface BrandVoice {
  id: number;
  name: string;
  tone: string;
}

const contentTypes = [
  { value: "blog", label: "Blog Post", description: "Articles and long-form content" },
  { value: "social", label: "Social Media", description: "Posts for social platforms" },
  { value: "email", label: "Email", description: "Professional and marketing emails" },
  { value: "product", label: "Product Description", description: "Descriptions that highlight product benefits" },
  { value: "ad", label: "Ad Copy", description: "Persuasive advertising content" },
  { value: "newsletter", label: "Newsletter", description: "Updates and subscriber content" },
  { value: "landing_page", label: "Landing Page", description: "Website landing page copy" },
  { value: "press_release", label: "Press Release", description: "Formal company announcements" },
];

const tones = [
  "professional",
  "casual",
  "friendly",
  "persuasive",
  "formal",
  "creative",
  "informative",
  "humorous",
];

const wordCountPresets = [250, 500, 1000, 1500];

function clampWordCount(value: number) {
  if (Number.isNaN(value)) return 500;
  return Math.min(5000, Math.max(50, value));
}

function Generator() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [brandVoices, setBrandVoices] = useState<BrandVoice[]>([]);

  const [contentType, setContentType] = useState("blog");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [targetAudience, setTargetAudience] = useState("");
  const [wordCount, setWordCount] = useState(500);
  const [projectId, setProjectId] = useState("");
  const [brandVoiceId, setBrandVoiceId] = useState("");

  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedTitle, setGeneratedTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [projectResponse, brandVoiceResponse] = await Promise.all([
          api.get<Project[]>("projects/"),
          api.get<BrandVoice[]>("brand-voices/"),
        ]);

        setProjects(projectResponse.data);
        setBrandVoices(brandVoiceResponse.data);

        if (projectResponse.data.length === 1) {
          setProjectId(String(projectResponse.data[0].id));
        }
      } catch (error) {
        console.error("Failed to load generator options:", error);
        toast.error("Could not load projects or Brand Voices.");
      } finally {
        setIsLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  const selectedContentType = useMemo(
    () => contentTypes.find((item) => item.value === contentType),
    [contentType]
  );

  const generatedWordCount = useMemo(() => {
    const trimmed = generatedContent.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [generatedContent]);

  const handleGenerate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }

    if (!projectId) {
      toast.error("Please select a project.");
      return;
    }

    const normalizedWordCount = clampWordCount(wordCount);
    setWordCount(normalizedWordCount);

    setIsLoading(true);
    setGeneratedContent("");
    setGeneratedTitle("");
    setCopied(false);

    try {
      const response = await api.post("generate/", {
        content_type: contentType,
        topic: topic.trim(),
        tone,
        target_audience: targetAudience.trim(),
        word_count: normalizedWordCount,
        project: Number(projectId),
        brand_voice: brandVoiceId ? Number(brandVoiceId) : null,
      });

      const result = response.data;
      const contentObject = result.content ?? result.data ?? result;

      const body =
        contentObject.body ??
        contentObject.content ??
        contentObject.generated_content ??
        result.generated_content ??
        result.body;

      if (typeof body !== "string" || !body.trim()) {
        throw new Error("The API response did not contain generated content.");
      }

      setGeneratedContent(body);
      setGeneratedTitle(
        contentObject.title ?? `${selectedContentType?.label ?? "Generated"} Content`
      );

      toast.success("Content generated successfully!");
    } catch (error: unknown) {
      console.error("Content generation failed:", error);

      const err = error as {
        response?: { data?: { error?: string; message?: string } };
        message?: string;
      };

      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while generating content.";

      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedContent) return;

    try {
      await navigator.clipboard.writeText(generatedContent);
      setCopied(true);
      toast.success("Content copied to clipboard.");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy content.");
    }
  };

  const handleClearOutput = () => {
    setGeneratedContent("");
    setGeneratedTitle("");
    setCopied(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form
          onSubmit={handleGenerate}
          className="studio-card space-y-5 p-6"
        >
          <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
              <WandSparkles size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-text-primary">
                Generation Settings
              </h2>
              <p className="text-xs text-text-muted">
                Configure the content you want to create.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Content Type
            </label>
            <select
              value={contentType}
              onChange={(event) => setContentType(event.target.value)}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              {contentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-text-muted">
              {selectedContentType?.description}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Topic or Subject <span className="text-danger">*</span>
            </label>
            <textarea
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Example: How AI is transforming digital marketing..."
              rows={4}
              required
              className="w-full resize-y rounded-control border border-border bg-surface-secondary/50 px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-text-primary">
                Tone of Voice
              </label>
              <select
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm capitalize text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary-light"
              >
                {tones.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text-primary">
                Word Count
              </label>
              <input
                type="number"
                min={50}
                max={5000}
                step={50}
                value={wordCount}
                onChange={(event) => setWordCount(Number(event.target.value))}
                onBlur={() => setWordCount((prev) => clampWordCount(prev))}
                className="tabular-nums-lining w-full rounded-control border border-border bg-surface-secondary/50 px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {wordCountPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWordCount(preset)}
                    className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                      wordCount === preset
                        ? "border-primary/40 bg-primary-light text-primary"
                        : "border-border bg-surface text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Target Audience
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(event) => setTargetAudience(event.target.value)}
              placeholder="Example: Small business owners, students..."
              className="w-full rounded-control border border-border bg-surface-secondary/50 px-4 py-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Project <span className="text-danger">*</span>
            </label>
            <select
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              required
              disabled={isLoadingOptions}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary-light disabled:bg-surface-secondary"
            >
              <option value="">
                {isLoadingOptions ? "Loading projects..." : "Select a project"}
              </option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            {!isLoadingOptions && projects.length === 0 && (
              <p className="mt-2 text-xs text-warning">
                No projects found.{" "}
                <Link
                  to="/projects"
                  className="font-semibold text-primary underline underline-offset-2"
                >
                  Create a project
                </Link>{" "}
                before generating content.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Brand Voice{" "}
              <span className="text-xs font-normal text-text-muted">
                (Optional)
              </span>
            </label>
            <select
              value={brandVoiceId}
              onChange={(event) => setBrandVoiceId(event.target.value)}
              disabled={isLoadingOptions}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary-light disabled:bg-surface-secondary"
            >
              <option value="">No Brand Voice selected</option>
              {brandVoices.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading || isLoadingOptions || projects.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <RefreshCw size={17} className="animate-spin" />
                Generating Content...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Generate Content
              </>
            )}
          </button>
        </form>

        <section className="studio-card flex min-h-[560px] flex-col p-6 xl:sticky xl:top-24">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
                <FileText size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">
                  Generated Content
                </h2>
                <p className="text-xs text-text-muted">
                  Your AI-generated result will appear here.
                </p>
              </div>
            </div>

            {generatedContent && (
              <div className="flex items-center gap-2">
                <span className="tabular-nums-lining hidden rounded-lg bg-surface-secondary px-2.5 py-1.5 text-[11px] font-medium text-text-muted sm:inline">
                  {generatedWordCount} words
                </span>
                <button
                  type="button"
                  onClick={handleClearOutput}
                  title="Clear output"
                  className="rounded-lg border border-border p-2 text-text-muted transition hover:bg-surface-secondary hover:text-text-primary"
                >
                  <RotateCcw size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-primary-hover transition hover:bg-primary-light"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <Sparkles size={28} className="animate-pulse" />
              </div>
              <h3 className="font-semibold text-text-primary">
                Creating your content
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-text-secondary">
                AI is working on your request. This may take a few moments.
              </p>
              <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-primary-light">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
              </div>
            </div>
          ) : generatedContent ? (
            <div className="flex-1 pt-5">
              <h3 className="mb-4 text-lg font-semibold text-text-primary">
                {generatedTitle}
              </h3>
              <div className="studio-scrollbar max-h-[650px] overflow-y-auto whitespace-pre-wrap text-sm leading-7 text-text-secondary">
                {generatedContent}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-secondary text-[#9B8BC5]">
                <FileText size={28} />
              </div>
              <h3 className="font-semibold text-text-primary">
                Nothing generated yet
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-text-secondary">
                Configure your content settings and click Generate Content to
                see your result here.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Generator;