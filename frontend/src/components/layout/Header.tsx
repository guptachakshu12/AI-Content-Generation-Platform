import { useEffect, useRef, useState } from "react";
import { Bell, Search, Plus } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const pageTitles: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Dashboard",
    description: "Your content creation overview",
  },
  "/projects": {
    title: "Projects",
    description: "Organize and manage your content projects",
  },
  "/generate": {
    title: "AI Content Generator",
    description: "Create high-quality content with AI",
  },
  "/content": {
    title: "Content Library",
    description: "Manage all your generated content",
  },
  "/brand-voices": {
    title: "Brand Voices",
    description: "Keep your content consistent with your brand",
  },
  "/rewrite": {
    title: "Rewrite Content",
    description: "Improve and refine your writing with AI",
  },
  "/repurpose": {
    title: "Repurpose Content",
    description: "Turn one piece of content into multiple formats",
  },
  "/translate": {
    title: "Translate Content",
    description: "Adapt your content for different languages",
  },
  "/seo": {
    title: "SEO Analyzer",
    description: "Improve your content's search visibility",
  },
  "/settings": {
    title: "Settings",
    description: "Manage your workspace preferences",
  },
};

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  const currentPage = pageTitles[location.pathname] ?? {
    title: "Content Studio",
    description: "Your AI-powered content workspace",
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    navigate("/content", { state: { searchQuery: trimmed } });
  };

  const isOnGenerator = location.pathname === "/generate";

  return (
    <header className="sticky top-0 z-20 flex h-header items-center justify-between border-b border-border bg-surface px-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate text-[17px] font-bold tracking-tight text-text-primary">
          {currentPage.title}
        </h2>
        <p className="mt-0.5 hidden truncate text-xs text-text-muted sm:block">
          {currentPage.description}
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <form
          onSubmit={handleSearchSubmit}
          className="hidden items-center gap-2 rounded-control border border-border bg-surface-secondary px-3 py-2 transition focus-within:border-primary/40 focus-within:bg-surface md:flex"
        >
          <Search size={15} className="shrink-0 text-text-muted" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search content..."
            className="w-40 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-muted lg:w-52"
          />
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
            /
          </kbd>
        </form>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-control p-2.5 text-text-secondary transition hover:bg-primary-light hover:text-primary"
        >
          <Bell size={18} strokeWidth={1.8} />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-primary" />
        </button>

        {!isOnGenerator && (
          <button
            type="button"
            onClick={() => navigate("/generate")}
            className="flex items-center gap-1.5 rounded-control bg-primary px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:px-4"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Content</span>
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;