import { useMemo, useState } from "react";
import {
  Languages,
  Sparkles,
  Copy,
  Check,
  FileText,
  ArrowRight,
  RotateCcw,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../services/api";

const languages = [
  "Auto Detect",
  "English",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Chinese",
  "Japanese",
  "Korean",
  "Arabic",
  "Portuguese",
  "Russian",
  "Bengali",
  "Tamil",
  "Telugu",
  "Marathi",
  "Punjabi",
];

function Translation() {
  const [text, setText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("Auto Detect");
  const [targetLanguage, setTargetLanguage] = useState("Hindi");
  const [tone, setTone] = useState("professional");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [text]);

  const translatedWordCount = useMemo(() => {
    const trimmed = translatedText.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [translatedText]);

  const handleTranslate = async () => {
    if (!text.trim()) {
      toast.error("Please enter content to translate.");
      return;
    }

    if (sourceLanguage === targetLanguage) {
      toast.error("Source and target languages cannot be the same.");
      return;
    }

    try {
      setLoading(true);
      setTranslatedText("");
      setResponseTime(null);
      setCopied(false);

      const response = await api.post("translate/", {
        text: text.trim(),
        source_language:
          sourceLanguage === "Auto Detect" ? "" : sourceLanguage,
        target_language: targetLanguage,
        tone,
      });

      const payload = response.data?.data ?? response.data;

      const output =
        payload?.translated_text ??
        payload?.translation ??
        payload?.translated_content ??
        payload?.text;

      if (typeof output !== "string" || !output.trim()) {
        throw new Error("Translation was not returned by the API.");
      }

      setTranslatedText(output);
      setResponseTime(payload?.response_time ?? null);

      toast.success("Translation completed successfully.");
    } catch (error: unknown) {
      console.error("Translation error:", error);

      const err = error as {
        response?: { data?: { message?: string; error?: string } };
        message?: string;
      };

      toast.error(
        err.response?.data?.message ??
          err.response?.data?.error ??
          err.message ??
          "Unable to translate content. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;

    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      toast.success("Translated content copied.");

      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy translated content.");
    }
  };

  const handleClear = () => {
    setText("");
    setTranslatedText("");
    setResponseTime(null);
    setSourceLanguage("Auto Detect");
    setTargetLanguage("Hindi");
    setTone("professional");
    setCopied(false);
  };

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="studio-card p-5 md:p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-border-subtle pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
              <FileText size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-text-primary">
                Original Content
              </h2>
              <p className="text-xs text-text-muted">
                Enter the text you want to translate.
              </p>
            </div>
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-text-primary">
                Source Language
              </label>
              <select
                value={sourceLanguage}
                onChange={(event) => setSourceLanguage(event.target.value)}
                className="w-full rounded-control border border-border bg-surface px-3.5 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              >
                {languages.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-text-primary">
                Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(event) => setTargetLanguage(event.target.value)}
                className="w-full rounded-control border border-border bg-surface px-3.5 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              >
                {languages
                  .filter((language) => language !== "Auto Detect")
                  .map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-text-primary">
              Translation Tone
            </label>
            <select
              value={tone}
              onChange={(event) => setTone(event.target.value)}
              className="w-full rounded-control border border-border bg-surface px-3.5 py-3 text-sm text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
            >
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="friendly">Friendly</option>
              <option value="formal">Formal</option>
              <option value="persuasive">Persuasive</option>
              <option value="creative">Creative</option>
            </select>
          </div>

          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">
              Content
            </label>
            <span className="tabular-nums-lining text-xs text-text-muted">
              {wordCount} words
            </span>
          </div>

          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={12}
            placeholder="Paste your blog, article, email or other content here..."
            className="w-full resize-y rounded-control border border-border bg-surface-secondary/50 p-4 text-sm leading-7 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary-light"
          />

          <button
            type="button"
            onClick={handleTranslate}
            disabled={loading || !text.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-primary px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Translating...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Translate Content
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-control border border-border bg-surface px-5 py-3 text-sm font-medium text-text-secondary transition hover:bg-surface-secondary"
          >
            <RotateCcw size={15} />
            Clear Workspace
          </button>
        </section>

        <section className="studio-card flex flex-col p-5 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-light text-primary">
                <Languages size={20} />
              </div>
              <div>
                <h2 className="font-semibold text-text-primary">
                  Translated Content
                </h2>
                <p className="text-xs text-text-muted">
                  {targetLanguage} translation
                </p>
              </div>
            </div>

            {translatedText && (
              <div className="flex items-center gap-2">
                <span className="tabular-nums-lining hidden rounded-lg bg-surface-secondary px-2.5 py-1.5 text-[11px] font-medium text-text-muted sm:inline">
                  {translatedWordCount} words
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

          {translatedText ? (
            <div className="studio-scrollbar flex-1 overflow-y-auto rounded-control border border-border bg-surface-secondary/50 p-5">
              <div className="whitespace-pre-wrap text-sm leading-8 text-text-secondary">
                {translatedText}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[400px] flex-1 flex-col items-center justify-center rounded-control border border-dashed border-[#DDD4F7] bg-surface-secondary/40 p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <ArrowRight size={28} />
              </div>

              <h3 className="mt-5 font-semibold text-text-primary">
                Your Translation Will Appear Here
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-text-secondary">
                Enter your content, choose the languages and click Translate
                Content to generate your translation.
              </p>
            </div>
          )}

          {responseTime !== null && (
            <div className="mt-4 flex items-center gap-2 text-xs text-text-muted">
              <Clock size={15} />
              Translation completed in {responseTime}s
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Translation;