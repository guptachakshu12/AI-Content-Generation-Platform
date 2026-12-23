import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  FileText,
  CheckCircle2,
  Mic2,
  Plus,
  ArrowUpRight,
  Sparkles,
  WandSparkles,
  Repeat2,
  Search,
  RefreshCw,
  TrendingUp,
  Clock3,
  Filter,
  Check,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import api from "../services/api";

interface Overview {
  total_projects: number;
  total_brand_voices: number;
  total_content: number;
  published_content: number;
  published_percentage: number;
  content_created_this_month: number;
  content_created_previous_month: number;
  monthly_content_change: number;
  active_projects_this_month: number;
}

interface RecentContent {
  id: number;
  title: string;
  content_type: string;
  status: string;
  project_name: string;
  created_at: string;
  updated_at: string;
}

interface ActivityItem {
  date: string;
  total: number;
}

interface BreakdownItem {
  content_type?: string;
  status?: string;
  total: number;
}

interface DashboardData {
  overview: Overview;
  content_by_type: BreakdownItem[];
  content_by_status: BreakdownItem[];
  activity: ActivityItem[];
  recent_content: RecentContent[];
}

interface DashboardResponse {
  success: boolean;
  message: string;
  data: DashboardData;
}

const contentTypeLabels: Record<string, string> = {
  blog: "Blog",
  social: "Social Media",
  email: "Email",
  product: "Product Description",
  ad: "Ad Copy",
  newsletter: "Newsletter",
  landing_page: "Landing Page",
  press_release: "Press Release",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  review: "In Review",
  approved: "Approved",
  published: "Published",
};

const statusStyles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600",
  review: "bg-amber-50 text-amber-700",
  approved: "bg-blue-50 text-blue-700",
  published: "bg-emerald-50 text-emerald-700",
};

const workflowStatuses = [
  { key: "draft", label: "Draft", color: "bg-slate-400" },
  { key: "review", label: "In Review", color: "bg-amber-400" },
  { key: "approved", label: "Approved", color: "bg-blue-500" },
  { key: "published", label: "Published", color: "bg-emerald-500" },
];

const contentTypeColors = [
  "bg-violet-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-orange-400",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-indigo-500",
  "bg-rose-500",
];

function formatDate(value: string) {
  if (!value) return "Unknown date";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatChartDate(value: string, days: number) {
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return value;

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: days === 7 ? "short" : undefined,
  });
}

function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activityRange, setActivityRange] = useState(7);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<DashboardResponse>("dashboard/stats/", {
          params: { days: activityRange },
        });

        if (!cancelled) {
          setDashboard(response.data.data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const message =
            typeof err === "object" &&
            err !== null &&
            "response" in err
              ? (
                  err as {
                    response?: { data?: { message?: string } };
                  }
                ).response?.data?.message
              : undefined;

          setError(
            message ||
              "Unable to load dashboard data. Please check your connection and login."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();
    return () => {
      cancelled = true;
    };
  }, [activityRange]);

  const overview = dashboard?.overview;
  const isBrandNewWorkspace =
    (overview?.total_projects ?? 0) === 0 &&
    (overview?.total_content ?? 0) === 0 &&
    (overview?.total_brand_voices ?? 0) === 0;

  const hasActivityData = useMemo(
    () => (dashboard?.activity ?? []).some((item) => item.total > 0),
    [dashboard]
  );

  const filteredContent = useMemo(() => {
    if (!dashboard) return [];
    const q = searchTerm.trim().toLowerCase();

    return dashboard.recent_content.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.project_name.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesType =
        typeFilter === "all" || item.content_type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [dashboard, searchTerm, statusFilter, typeFilter]);

  const workflowData = useMemo(() => {
    return workflowStatuses.map((item) => {
      const found = dashboard?.content_by_status.find(
        (entry) => entry.status === item.key
      );
      return { ...item, count: found?.total ?? 0 };
    });
  }, [dashboard]);

  const totalWorkflowContent = useMemo(
    () => workflowData.reduce((sum, item) => sum + item.count, 0),
    [workflowData]
  );

  const hasMonthlyBaseline =
    (overview?.content_created_this_month ?? 0) > 0 ||
    (overview?.content_created_previous_month ?? 0) > 0;

  const statisticCards = [
    {
      title: "Total Projects",
      value: overview?.total_projects ?? 0,
      note: `${overview?.active_projects_this_month ?? 0} active this month`,
      icon: FolderKanban,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Content Generated",
      value: overview?.total_content ?? 0,
      note: `${overview?.content_created_this_month ?? 0} created this month`,
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
      growth: hasMonthlyBaseline ? overview?.monthly_content_change : undefined,
    },
    {
      title: "Published Content",
      value: overview?.published_content ?? 0,
      note: `${overview?.published_percentage ?? 0}% of all content`,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Brand Voices",
      value: overview?.total_brand_voices ?? 0,
      note: "Available brand profiles",
      icon: Mic2,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const contentTypeData = useMemo(() => {
    const items = dashboard?.content_by_type ?? [];
    const maximum = Math.max(...items.map((item) => item.total), 1);

    return items.map((item, index) => ({
      name:
        contentTypeLabels[item.content_type ?? ""] ??
        item.content_type ??
        "Other",
      count: item.total,
      percentage: (item.total / maximum) * 100,
      color: contentTypeColors[index % contentTypeColors.length],
    }));
  }, [dashboard]);

  const quickActions = [
    {
      title: "Generate Content",
      description: "Draft posts, blogs, or emails from a prompt",
      icon: Sparkles,
      path: "/generate",
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Brand Voices",
      description: "Train tone & style rules before generating",
      icon: Mic2,
      path: "/brand-voices",
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Rewrite Content",
      description: "Tighten clarity or switch audience tone",
      icon: WandSparkles,
      path: "/rewrite",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Repurpose Content",
      description: "Turn one draft into multi-channel assets",
      icon: Repeat2,
      path: "/repurpose",
      color: "bg-blue-50 text-blue-600",
    },
  ];

  const onboardingSteps = [
    {
      label: "Create a Brand Voice",
      done: (overview?.total_brand_voices ?? 0) > 0,
      cta: "Add voice",
      path: "/brand-voices",
    },
    {
      label: "Set up a Project",
      done: (overview?.total_projects ?? 0) > 0,
      cta: "New project",
      path: "/projects",
    },
    {
      label: "Generate your first draft",
      done: (overview?.total_content ?? 0) > 0,
      cta: "Generate",
      path: "/generate",
    },
  ];

  if (loading && !dashboard) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-6 animate-pulse">
        <div className="h-20 rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-36 rounded-2xl bg-white" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="h-80 rounded-2xl bg-white" />
          <div className="h-80 rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="mx-auto max-w-[1440px] rounded-2xl border border-red-100 bg-white p-8 text-center">
        <p className="font-semibold text-[#343349]">
          Couldn't load your dashboard
        </p>
        <p className="mt-2 text-sm text-[#9297A8]">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7049D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5E38C5]"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#8B72D8]">
            Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#25243A] md:text-[26px]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[#85899A]">
            {isBrandNewWorkspace
              ? "Complete the quick setup below to start generating."
              : "Overview of your drafts, workflow status, and output."}
          </p>
        </div>

        {!isBrandNewWorkspace && (
          <button
            onClick={() => navigate("/projects")}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#DDD4F7] bg-white px-4 py-2.5 text-sm font-semibold text-[#7049D8] transition hover:bg-[#F8F5FF]"
          >
            <Plus size={16} />
            New Project
          </button>
        )}
      </section>

      {/* Onboarding banner when workspace has zero items */}
      {isBrandNewWorkspace && (
        <section className="rounded-2xl border border-[#E4DDF8] bg-gradient-to-r from-[#F4F0FF] to-white p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-base font-bold text-[#25243A]">
                Get your studio ready in 3 steps
              </h2>
              <p className="mt-1 text-xs text-[#6F7386]">
                Configure a voice first so every draft matches your brand.
              </p>
            </div>
            <button
              onClick={() => navigate("/generate")}
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#7049D8] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5E38C5]"
            >
              <Sparkles size={14} />
              Jump to generator
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {onboardingSteps.map((step, idx) => (
              <div
                key={step.label}
                className="flex items-center justify-between rounded-xl border border-[#E8EAF0] bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      step.done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-[#F0EBFF] text-[#7049D8]"
                    }`}
                  >
                    {step.done ? <Check size={13} /> : idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-[#343349]">
                    {step.label}
                  </span>
                </div>
                <button
                  onClick={() => navigate(step.path)}
                  className="text-xs font-semibold text-[#7049D8] hover:underline"
                >
                  {step.cta}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statisticCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-[#777D90]">
                  {stat.title}
                </p>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={18} />
                </div>
              </div>

              <h2 className="mt-4 text-[28px] font-bold tracking-tight text-[#25243A]">
                {stat.value.toLocaleString("en-IN")}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <p className="text-[11px] text-[#9297A8]">{stat.note}</p>

                {stat.growth !== undefined && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                      stat.growth >= 0 ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    <TrendingUp size={12} />
                    {stat.growth > 0 ? "+" : ""}
                    {stat.growth}% vs last month
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Recent content + Quick actions */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-[#25243A]">
                Recent Content
              </h2>
              <p className="mt-0.5 text-xs text-[#9297A8]">
                Your latest updated drafts
              </p>
            </div>

            <button
              onClick={() => navigate("/content")}
              className="flex items-center gap-1 text-xs font-semibold text-[#7049D8] hover:text-[#5E38C5]"
            >
              View all <ArrowUpRight size={14} />
            </button>
          </div>

          {/* Search and filters (non-clipping) */}
          <div className="mb-4 flex flex-wrap gap-2">
            <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-3 py-2">
              <Search size={15} className="shrink-0 text-[#9297A8]" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search content or project..."
                className="w-full min-w-0 bg-transparent text-xs text-[#343349] outline-none placeholder:text-[#A0A4B2]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-[140px] whitespace-nowrap rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-3 py-2 text-xs text-[#55566C] outline-none"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="approved">Approved</option>
              <option value="published">Published</option>
            </select>

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className="min-w-[155px] whitespace-nowrap rounded-xl border border-[#E8EAF0] bg-[#FAFAFD] px-3 py-2 text-xs text-[#55566C] outline-none"
            >
              <option value="all">All types</option>
              {Object.entries(contentTypeLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredContent.map((item) => (
              <button
                key={item.id}
                onClick={() =>
                  navigate("/content", {
                    state: { selectedContentId: item.id },
                  })
                }
                className="flex w-full flex-col justify-between gap-3 rounded-xl border border-[#F0F0F5] bg-[#FAFAFD] p-3.5 text-left transition hover:border-[#DDD4F7] hover:bg-[#F8F5FF] sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0EBFF] text-[#7049D8]">
                    <FileText size={17} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-[13px] font-semibold text-[#343349]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[#969AAA]">
                      <span>
                        {contentTypeLabels[item.content_type] ??
                          item.content_type}
                      </span>
                      <span>·</span>
                      <span>{item.project_name}</span>
                      <span>·</span>
                      <span>{formatDate(item.updated_at)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                      statusStyles[item.status] ?? "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {statusLabels[item.status] ?? item.status}
                  </span>
                  <ArrowUpRight size={15} className="text-[#A0A4B2]" />
                </div>
              </button>
            ))}

            {filteredContent.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#E5E5EF] py-9 text-center">
                <Filter size={20} className="mx-auto text-[#B0A7C8]" />
                <p className="mt-2.5 text-sm font-medium text-[#55566C]">
                  {isBrandNewWorkspace
                    ? "No content yet"
                    : "No matching content found"}
                </p>
                <p className="mt-1 text-xs text-[#9297A8]">
                  {isBrandNewWorkspace
                    ? "Use Generate Content to create your first draft."
                    : "Try clearing a filter or searching another keyword."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#25243A]">Quick Actions</h2>
            <p className="mt-0.5 text-xs text-[#9297A8]">
              Common workflows &amp; tools
            </p>
          </div>

          <div className="space-y-2.5">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.title}
                  onClick={() => navigate(action.path)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-[#F0F0F5] bg-[#FAFAFD] p-3.5 text-left transition hover:border-[#DCD2F8] hover:bg-[#F8F5FF]"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${action.color}`}
                  >
                    <Icon size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-[#343349]">
                      {action.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#9297A8]">
                      {action.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="text-[#A0A4B2] transition group-hover:text-[#7049D8]"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Activity + Workflow (only shown once workspace has data) */}
      {!isBrandNewWorkspace && (
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-[#25243A]">
                  Content Activity
                </h2>
                <p className="mt-0.5 text-xs text-[#9297A8]">
                  Content created over time
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-xl bg-[#F5F3FA] p-1">
                {[7, 30, 90].map((days) => (
                  <button
                    key={days}
                    onClick={() => setActivityRange(days)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                      activityRange === days
                        ? "bg-white text-[#7049D8] shadow-sm"
                        : "text-[#85899A] hover:text-[#7049D8]"
                    }`}
                  >
                    {days}D
                  </button>
                ))}
              </div>
            </div>

            {hasActivityData ? (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={dashboard?.activity ?? []}
                    margin={{ top: 10, right: 5, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#F0F0F5"
                    />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        formatChartDate(value, activityRange)
                      }
                      tick={{ fill: "#9297A8", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      interval={activityRange === 90 ? 13 : "preserveStartEnd"}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#9297A8", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: "#F5F1FF" }}
                      labelFormatter={(value) => formatDate(String(value))}
                      formatter={(value) => [value, "Content created"]}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #E8EAF0",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      dataKey="total"
                      name="Content created"
                      fill="#8B6BE0"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-[#E8EAF0] text-xs text-[#9297A8]">
                No content created in the last {activityRange} days.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
            <div className="mb-5">
              <h2 className="text-base font-bold text-[#25243A]">
                Workflow Overview
              </h2>
              <p className="mt-0.5 text-xs text-[#9297A8]">
                Content distribution by status
              </p>
            </div>

            <div className="mb-5 flex h-3 overflow-hidden rounded-full bg-[#F0F0F5]">
              {workflowData.map((item) => (
                <div
                  key={item.key}
                  className={`${item.color} transition-all duration-500`}
                  style={{
                    width: `${
                      totalWorkflowContent
                        ? (item.count / totalWorkflowContent) * 100
                        : 0
                    }%`,
                  }}
                  title={`${item.label}: ${item.count}`}
                />
              ))}
            </div>

            <div className="space-y-4">
              {workflowData.map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                    <span className="text-xs font-medium text-[#55566C]">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#343349]">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#F0F0F5] pt-4">
              <span className="text-xs text-[#9297A8]">Total content</span>
              <span className="text-sm font-bold text-[#343349]">
                {totalWorkflowContent}
              </span>
            </div>

            <button
              onClick={() => navigate("/content")}
              className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#7049D8] hover:text-[#5E38C5]"
            >
              Manage content <ArrowUpRight size={14} />
            </button>
          </div>
        </section>
      )}

      {/* Content by type (only shown once there is breakdown data) */}
      {contentTypeData.length > 0 && (
        <section className="rounded-2xl border border-[#E8EAF0] bg-white p-5 shadow-[0_2px_10px_rgba(30,30,60,0.025)] md:p-6">
          <div className="mb-5">
            <h2 className="text-base font-bold text-[#25243A]">
              Content by Type
            </h2>
            <p className="mt-0.5 text-xs text-[#9297A8]">
              Distribution of your generated content
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
            {contentTypeData.map((item) => (
              <div key={item.name}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#55566C]">
                    {item.name}
                  </span>
                  <span className="text-xs font-semibold text-[#343349]">
                    {item.count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#F0F0F5]">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#E4DDF8] bg-gradient-to-r from-[#F1EDFF] to-[#F8F6FF] p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#7049D8] shadow-sm">
          <Clock3 size={18} />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#40346C]">
            AI Content Studio
          </h3>
          <p className="text-xs text-[#82799E]">
            Draft, rewrite, and repurpose assets from a single workspace.
          </p>
        </div>

        <button
          onClick={() => navigate("/generate")}
          className="flex w-fit items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#7049D8] shadow-sm transition hover:bg-[#F8F5FF] sm:ml-auto"
        >
          <Sparkles size={14} />
          Start creating
        </button>
      </section>

      {error && dashboard && (
        <p className="text-xs text-amber-700">
          Some dashboard data may be outdated: {error}
        </p>
      )}
    </div>
  );
}

export default Dashboard;