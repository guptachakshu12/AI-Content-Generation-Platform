import { useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  FileText,
  Hash,
  Gauge,
  Copy,
  Check,
  Lightbulb,
  Clock,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../services/api";

interface SEOAnalysis {
  primary_keyword: string;
  secondary_keywords: string[];
  readability_score: number;
  readability_level: string;
  seo_title_suggestions: string[];
  meta_description: string;
  keyword_analysis: Record<string, unknown> | string | string[];
  recommendations: string[];
}

interface SEOResponse {
  seo_analysis: SEOAnalysis;
  original_word_count: number;
  response_time: number;
}

function SEO() {
  const [text, setText] = useState("");
  const [targetKeyword, setTargetKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SEOResponse | null>(null);
  const [copiedItem, setCopiedItem] = useState("");

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [text]);

  const handleAnalyze = async () => {
    if (!text.trim()) {
      toast.error("Please enter content to analyze.");
      return;
    }

    if (text.length > 20000) {
      toast.error("Content cannot exceed 20,000 characters.");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await api.post("seo/analyze/", {
        text: text.trim(),
        target_keyword: targetKeyword.trim(),
      });

      const payload = response.data?.data ?? response.data;

      if (!payload?.seo_analysis) {
        throw new Error("Invalid SEO analysis response.");
      }

      setResult(payload);
      toast.success("SEO analysis completed successfully.");
    } catch (error: unknown) {
      console.error("SEO analysis error:", error);

      const err = error as {
        response?: { data?: { message?: string; error?: string } };
        message?: string;
      };

      toast.error(
        err.response?.data?.message ??
          err.response?.data?.error ??
          err.message ??
          "Unable to analyze content. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (value: string, item: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedItem(item);
      toast.success("Copied to clipboard.");

      window.setTimeout(() => {
        setCopiedItem("");
      }, 1800);
    } catch {
      toast.error("Unable to copy text.");
    }
  };

  const analysis = result?.seo_analysis;

  const renderKeywordAnalysis = () => {
    const data = analysis?.keyword_analysis;

    if (!data) return null;

    if (typeof data === "string") {
      return (
        <p className="text-sm leading-7 text-text-secondary">{data}</p>
      );
    }

    if (Array.isArray(data)) {
      return (
        <ul className="space-y-2">
          {data.map((item, index) => (
            <li key={index} className="text-sm text-text-secondary">
              {String(item)}
            </li>
          ))}
        </ul>
      );
    }

    return (
      <div className="space-y-3">
        {Object.entries(data).map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col gap-1 border-b border-border-subtle pb-3 last:border-0"
          >
            <p className="text-sm font-semibold capitalize text-text-primary">
              {key.replace(/_/g, " ")}
            </p>
            <p className="text-sm leading-6 text-text-secondary">
              {typeof value === "object"
                ? JSON.stringify(value)
                : String(value)}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <section className="studio-card p-5 md:p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-text-primary">Content Input</h2>
              <p className="text-xs text-text-muted">
                Enter the content you want to analyze.
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm font-medium text-text-primary">
            Target Keyword
            <span className="ml-1 font-normal text-text-muted">
              (Optional)
            </span>
          </label>

          <input
            value={targetKeyword}
            onChange={(event) => setTargetKeyword(event.target.value)}
            maxLength={200}
            placeholder="e.g. AI in digital marketing"
            className="mb-5 w-full rounded-control border border-border bg-surface-secondary/50 px-4 py-3 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
          />

          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">
              Your Content
            </label>
            <span className="tabular-nums-lining text-xs text-text-muted">
              {text.length.toLocaleString()}/20,000 characters
            </span>
          </div>

          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={20000}
            rows={13}
            placeholder="Paste your blog, article, product description, or other content here..."
            className="w-full resize-y rounded-control border border-border bg-surface-secondary/50 p-4 text-sm leading-7 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
          />

          <div className="mt-2 flex justify-between text-xs text-text-muted">
            <span className="tabular-nums-lining">{wordCount} words</span>
            <span>Maximum 20,000 characters</span>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !text.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Analyzing Content...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze SEO
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setText("");
              setTargetKeyword("");
              setResult(null);
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-5 py-3 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary"
          >
            <RotateCcw size={15} />
            Clear Workspace
          </button>
        </section>

        <div className="space-y-5">
          {!analysis && (
            <section className="studio-card flex min-h-[430px] flex-col items-center justify-center p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <Search size={29} />
              </div>

              <h2 className="mt-5 text-lg font-semibold text-text-primary">
                Your SEO Report
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
                Your SEO insights will appear here after you analyze your
                content.
              </p>
            </section>
          )}

          {analysis && (
            <>
              <section className="studio-card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-text-secondary">
                      Readability Score
                    </p>
                    <p className="tabular-nums-lining mt-1 text-3xl font-bold text-text-primary">
                      {analysis.readability_score}
                      <span className="text-base font-medium text-text-muted">
                        /100
                      </span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-primary">
                      {analysis.readability_level}
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                    <Gauge size={27} />
                  </div>
                </div>

                <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-primary-light">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, analysis.readability_score)
                      )}%`,
                    }}
                  />
                </div>
              </section>

              <section className="studio-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Hash size={19} className="text-primary" />
                  <h3 className="font-semibold text-text-primary">
                    Keyword Insights
                  </h3>
                </div>

                <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
                  Primary Keyword
                </p>
                <div className="mt-2 rounded-control bg-primary-light p-3 text-sm font-semibold text-primary">
                  {analysis.primary_keyword}
                </div>

                <p className="mb-2 mt-5 text-xs font-medium uppercase tracking-wide text-text-muted">
                  Secondary Keywords
                </p>
                <div className="flex flex-wrap gap-2">
                  {analysis.secondary_keywords?.length ? (
                    analysis.secondary_keywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="rounded-lg bg-surface-secondary px-3 py-2 text-xs font-medium text-text-secondary"
                      >
                        {keyword}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-text-muted">
                      No secondary keywords available.
                    </p>
                  )}
                </div>
              </section>

              <section className="studio-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <FileText size={19} className="text-primary" />
                  <h3 className="font-semibold text-text-primary">
                    SEO Title Suggestions
                  </h3>
                </div>

                <div className="space-y-3">
                  {analysis.seo_title_suggestions?.map((title, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 rounded-control border border-border-subtle bg-surface-secondary/50 p-3"
                    >
                      <p className="text-sm text-text-secondary">{title}</p>
                      <button
                        type="button"
                        onClick={() => copyText(title, `title-${index}`)}
                        title="Copy title"
                        className="shrink-0 rounded-lg p-1.5 text-text-muted transition hover:bg-primary-light hover:text-primary"
                      >
                        {copiedItem === `title-${index}` ? (
                          <Check size={17} />
                        ) : (
                          <Copy size={17} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="studio-card p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-text-primary">
                    Meta Description
                  </h3>
                  <button
                    type="button"
                    onClick={() => copyText(analysis.meta_description, "meta")}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-primary transition hover:bg-primary-light"
                  >
                    {copiedItem === "meta" ? (
                      <Check size={15} />
                    ) : (
                      <Copy size={15} />
                    )}
                    Copy
                  </button>
                </div>

                <p className="rounded-control border border-border-subtle bg-surface-secondary/50 p-4 text-sm leading-7 text-text-secondary">
                  {analysis.meta_description}
                </p>
              </section>

              <section className="studio-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Search size={19} className="text-primary" />
                  <h3 className="font-semibold text-text-primary">
                    Keyword Analysis
                  </h3>
                </div>
                {renderKeywordAnalysis()}
              </section>

              <section className="studio-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Lightbulb size={19} className="text-amber-600" />
                  <h3 className="font-semibold text-text-primary">
                    Recommendations
                  </h3>
                </div>

                <div className="space-y-3">
                  {analysis.recommendations?.map((item, index) => (
                    <div key={index} className="flex gap-3">
                      <span className="tabular-nums-lining flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-50 text-xs font-semibold text-amber-700">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-6 text-text-secondary">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="studio-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-text-muted">
                <span className="tabular-nums-lining flex items-center gap-2">
                  <FileText size={15} />
                  {result.original_word_count} words analyzed
                </span>
                <span className="tabular-nums-lining flex items-center gap-2">
                  <Clock size={15} />
                  {result.response_time}s response time
                </span>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default SEO;