import { useEffect, useState } from "react";
import {
  Sparkles,
  Copy,
  RefreshCw,
  FileText,
  WandSparkles,
  Check,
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
      } catch (error) {
        console.error("Failed to load generator options:", error);
        toast.error("Could not load projects or Brand Voices.");
      } finally {
        setIsLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  const handleGenerate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }

    if (!projectId) {
      toast.error("Please select a project.");
      return;
    }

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
        word_count: wordCount,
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
      setGeneratedTitle(contentObject.title ?? `${contentTypes.find((item) => item.value === contentType)?.label ?? "Generated"} Content`);

      toast.success("Content generated successfully!");
    } catch (error: any) {
      console.error("Content generation failed:", error);

      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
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

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#7049D8]">
          <Sparkles size={16} />
          AI CONTENT STUDIO
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[#25243A]">
          AI Content Generator
        </h1>

        <p className="mt-2 text-sm text-[#777D90]">
          Create tailored content for your projects using AI.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <form
          onSubmit={handleGenerate}
          className="space-y-6 rounded-2xl border border-[#E8EAF0] bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3 border-b border-[#EEF0F5] pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#7049D8]">
              <WandSparkles size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-[#25243A]">
                Generation Settings
              </h2>
              <p className="text-xs text-[#777D90]">
                Configure the content you want to create.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#39384D]">
              Content Type
            </label>

            <select
              value={contentType}
              onChange={(event) => setContentType(event.target.value)}
              className="w-full rounded-xl border border-[#E8EAF0] bg-white px-4 py-3 text-sm text-[#25243A] outline-none transition focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10"
            >
              {contentTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <p className="mt-2 text-xs text-[#8A8FA1]">
              {contentTypes.find((type) => type.value === contentType)?.description}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#39384D]">
              Topic or Subject <span className="text-red-500">*</span>
            </label>

            <textarea
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Example: How AI is transforming digital marketing..."
              rows={4}
              required
              className="w-full resize-y rounded-xl border border-[#E8EAF0] px-4 py-3 text-sm text-[#25243A] outline-none transition placeholder:text-[#A3A6B3] focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#39384D]">
                Tone of Voice
              </label>

              <select
                value={tone}
                onChange={(event) => setTone(event.target.value)}
                className="w-full rounded-xl border border-[#E8EAF0] bg-white px-4 py-3 text-sm capitalize text-[#25243A] outline-none focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10"
              >
                {tones.map((item) => (
                  <option key={item} value={item}>
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#39384D]">
                Word Count
              </label>

              <input
                type="number"
                min={50}
                max={5000}
                step={50}
                value={wordCount}
                onChange={(event) => setWordCount(Number(event.target.value))}
                className="w-full rounded-xl border border-[#E8EAF0] px-4 py-3 text-sm text-[#25243A] outline-none focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10"
              />
              <p className="mt-1 text-xs text-[#8A8FA1]">
                Choose between 50 and 5,000 words.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#39384D]">
              Target Audience
            </label>

            <input
              type="text"
              value={targetAudience}
              onChange={(event) => setTargetAudience(event.target.value)}
              placeholder="Example: Small business owners, students..."
              className="w-full rounded-xl border border-[#E8EAF0] px-4 py-3 text-sm text-[#25243A] outline-none placeholder:text-[#A3A6B3] focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#39384D]">
              Project <span className="text-red-500">*</span>
            </label>

            <select
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
              required
              disabled={isLoadingOptions}
              className="w-full rounded-xl border border-[#E8EAF0] bg-white px-4 py-3 text-sm text-[#25243A] outline-none focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10 disabled:bg-[#F8F8FC]"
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
              <p className="mt-2 text-xs text-amber-600">
                Create a project before generating content.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#39384D]">
              Brand Voice <span className="text-xs font-normal text-[#8A8FA1]">(Optional)</span>
            </label>

            <select
              value={brandVoiceId}
              onChange={(event) => setBrandVoiceId(event.target.value)}
              disabled={isLoadingOptions}
              className="w-full rounded-xl border border-[#E8EAF0] bg-white px-4 py-3 text-sm text-[#25243A] outline-none focus:border-[#7049D8] focus:ring-2 focus:ring-[#7049D8]/10 disabled:bg-[#F8F8FC]"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7049D8] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5E38C5] disabled:cursor-not-allowed disabled:opacity-60"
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

        <section className="min-h-[560px] rounded-2xl border border-[#E8EAF0] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-[#EEF0F5] pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#7049D8]">
                <FileText size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-[#25243A]">
                  Generated Content
                </h2>
                <p className="text-xs text-[#777D90]">
                  Your AI-generated result will appear here.
                </p>
              </div>
            </div>

            {generatedContent && (
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 rounded-lg border border-[#E8EAF0] px-3 py-2 text-xs font-medium text-[#5E38C5] transition hover:bg-[#F7F4FF]"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EBFF] text-[#7049D8]">
                <Sparkles size={28} className="animate-pulse" />
              </div>

              <h3 className="font-semibold text-[#25243A]">
                Creating your content
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#777D90]">
                AI is working on your request. This may take a few moments.
              </p>

              <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-[#EEEAF8]">
                <div className="h-full w-1/2 animate-pulse rounded-full bg-[#7049D8]" />
              </div>
            </div>
          ) : generatedContent ? (
            <div className="pt-6">
              <h3 className="mb-4 text-lg font-semibold text-[#25243A]">
                {generatedTitle}
              </h3>

              <div className="max-h-[650px] overflow-y-auto whitespace-pre-wrap text-sm leading-7 text-[#55596B]">
                {generatedContent}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F3FA] text-[#9B8BC5]">
                <FileText size={28} />
              </div>

              <h3 className="font-semibold text-[#25243A]">
                Nothing generated yet
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-[#777D90]">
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