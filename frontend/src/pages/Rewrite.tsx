import { useMemo, useState } from "react";
import {
  Sparkles,
  WandSparkles,
  Copy,
  Check,
  RefreshCw,
  ArrowLeftRight,
  FileText,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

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

const rewriteOptions = [
  "Improve clarity",
  "Make it more engaging",
  "Make it shorter",
  "Expand the content",
  "Fix grammar",
  "Make it more professional",
  "Simplify the language",
];

function Rewrite() {
  const [originalText, setOriginalText] = useState("");
  const [instruction, setInstruction] = useState("Improve clarity");
  const [tone, setTone] = useState("professional");
  const [rewrittenText, setRewrittenText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const wordCount = useMemo(() => {
    const trimmed = originalText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [originalText]);

  const rewrittenWordCount = useMemo(() => {
    const trimmed = rewrittenText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [rewrittenText]);

  const handleRewrite = async () => {
    if (!originalText.trim()) {
      toast.error("Please enter some content to rewrite.");
      return;
    }

    try {
      setLoading(true);
      setRewrittenText("");
      setCopied(false);

      const response = await api.post("rewrite/", {
        text: originalText,
        instruction,
        tone,
      });

      const result = response.data;
      const output =
        result.data?.rewritten_text ??
        result.rewritten_text ??
        result.data?.rewritten_content ??
        result.rewritten_content ??
        result.data?.content ??
        result.content ??
        result.data?.text ??
        result.text;

      if (!output || typeof output !== "string") {
        throw new Error("The API returned an unexpected response.");
      }

      setRewrittenText(output);
      toast.success("Content rewritten successfully!");
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { error?: string; message?: string } };
        message?: string;
      };
      toast.error(
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Unable to rewrite content."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!rewrittenText) return;

    try {
      await navigator.clipboard.writeText(rewrittenText);
      setCopied(true);
      toast.success("Rewritten content copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy content.");
    }
  };

  const handleClear = () => {
    setOriginalText("");
    setRewrittenText("");
    setCopied(false);
  };

  const handleUseOutput = () => {
    setOriginalText(rewrittenText);
    setRewrittenText("");
    setCopied(false);
    toast.success("Rewritten content moved to the input.");
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6">
      <section className="studio-card p-5 md:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
            <Sparkles size={19} />
          </div>
          <div>
            <h2 className="font-semibold text-text-primary">Rewrite Settings</h2>
            <p className="text-xs text-text-muted">
              Choose how you want your content improved.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Rewrite Instruction
            </label>
            <select
              value={instruction}
              onChange={(event) => setInstruction(event.target.value)}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              {rewriteOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Output Tone
            </label>
            <select
              value={tone}
              onChange={(event) => setTone(event.target.value)}
              className="w-full rounded-control border border-border bg-surface px-4 py-3 text-sm capitalize text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              {tones.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="studio-card flex flex-col p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-text-primary">
                Original Content
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Enter the text you want to improve.
              </p>
            </div>
            <FileText size={19} className="text-text-muted" />
          </div>

          <textarea
            value={originalText}
            onChange={(event) => setOriginalText(event.target.value)}
            placeholder="Paste your content here or write something you want to improve..."
            rows={15}
            className="w-full resize-y rounded-control border border-border bg-surface-secondary/50 p-4 text-sm leading-7 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
          />

          <div className="mt-3 flex items-center justify-between">
            <span className="tabular-nums-lining text-xs text-text-muted">
              {wordCount} words
            </span>
            <button
              type="button"
              onClick={() => setOriginalText("")}
              className="text-xs font-medium text-text-muted transition hover:text-red-500"
            >
              Clear text
            </button>
          </div>

          <button
            type="button"
            onClick={handleRewrite}
            disabled={loading || !originalText.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw size={17} className="animate-spin" />
                Rewriting Content...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Rewrite with AI
              </>
            )}
          </button>
        </section>

        <section className="studio-card flex flex-col p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-text-primary">
                Rewritten Content
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Your improved content will appear here.
              </p>
            </div>

            {rewrittenText && (
              <div className="flex items-center gap-2">
                <span className="tabular-nums-lining hidden rounded-lg bg-surface-secondary px-2.5 py-1.5 text-[11px] font-medium text-text-muted sm:inline">
                  {rewrittenWordCount} words
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-control border border-border bg-primary-light/60 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary-light"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
          </div>

          {rewrittenText ? (
            <>
              <div className="studio-scrollbar min-h-[380px] flex-1 whitespace-pre-wrap rounded-control border border-border bg-surface-secondary/50 p-4 text-sm leading-7 text-text-secondary">
                {rewrittenText}
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleUseOutput}
                  className="flex flex-1 items-center justify-center gap-2 rounded-control border border-primary/40 bg-primary-light/40 px-5 py-3.5 text-sm font-semibold text-primary transition hover:bg-primary-light"
                >
                  <ArrowLeftRight size={17} />
                  Use as Original Content
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center justify-center gap-2 rounded-control border border-border bg-surface px-4 py-3.5 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary"
                >
                  <RotateCcw size={16} />
                  Clear
                </button>
              </div>
            </>
          ) : (
            <div className="flex min-h-[380px] flex-1 flex-col items-center justify-center rounded-control border border-dashed border-[#DDD4F7] bg-surface-secondary/40 px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <WandSparkles size={26} />
              </div>
              <h3 className="mt-4 font-semibold text-text-primary">
                Ready to improve your content?
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-text-secondary">
                Your AI-rewritten content will appear here once you click Rewrite
                with AI.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs text-text-muted">
                <Lightbulb size={15} />
                Choose an instruction and tone to get started.
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="studio-card p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-control bg-amber-50 p-2 text-amber-600">
            <Lightbulb size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Writing tip
            </h3>
            <p className="mt-1 text-sm leading-6 text-text-secondary">
              Clear instructions and a defined tone help the AI produce content
              that better matches your intended audience and communication style.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Rewrite;