
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  WandSparkles,
  FileText,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("auth/login/", {
        username,
        password,
      });

      const { token, user } = response.data;

      login(token, {
        id: user.id,
        username: user.username,
        email: user.email,
      });

      toast.success("Login successful!");
      navigate("/");
    } catch (error: any) {
      const message =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Invalid username or password.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: FileText,
      title: "AI Content Generation",
      description: "Create blogs, emails, ads and more.",
    },
    {
      icon: RefreshCw,
      title: "Rewrite & Repurpose",
      description: "Transform existing content into new formats.",
    },
    {
      icon: CheckCircle2,
      title: "Brand Voice & SEO",
      description: "Maintain consistency and optimize your content.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6FB] p-3 sm:p-5 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-3xl border border-[#E8EAF0] bg-white shadow-xl sm:min-h-[calc(100vh-40px)] lg:min-h-[calc(100vh-64px)] lg:grid-cols-2">

        {/* Left branding panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F0EBFF] via-[#F8F7FF] to-[#EEF1FF] p-10 lg:flex xl:p-14">

          <div className="absolute -left-28 top-20 h-80 w-80 rounded-full bg-[#B5A8FF]/20 blur-[100px]" />
          <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-[#91B4F0]/20 blur-[100px]" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7049D8] shadow-lg shadow-[#7049D8]/20">
              <Sparkles className="h-6 w-6 text-white" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[#25243A]">
                AI Content Studio
              </h2>
              <p className="text-xs text-[#777D90]">
                Your creative workspace
              </p>
            </div>
          </div>

          <div className="relative z-10 my-12 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#7049D8]/15 bg-white/70 px-4 py-2 text-xs font-semibold text-[#7049D8]">
              <WandSparkles className="h-4 w-4" />
              Create smarter with AI
            </div>

            <h1 className="text-4xl font-bold leading-tight text-[#25243A] xl:text-5xl">
              Turn your ideas into
              <span className="block text-[#7049D8]">
                powerful content.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-[#777D90]">
              Generate, refine, and repurpose content with intelligent
              AI tools designed to make your creative workflow easier.
            </p>

            <div className="mt-10 space-y-6">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.title} className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7049D8]/10 bg-white shadow-sm">
                      <Icon className="h-5 w-5 text-[#7049D8]" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-[#25243A]">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#777D90]">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 border-t border-[#7049D8]/10 pt-5">
            <p className="text-xs text-[#777D90]">
              © 2026 AI Content Studio. All rights reserved.
            </p>
          </div>
        </div>

        {/* Right login panel */}
        <div className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-20">
          <div className="w-full max-w-md">

            {/* Mobile branding */}
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7049D8]">
                <Sparkles className="h-6 w-6 text-white" />
              </div>

              <div>
                <h2 className="font-bold text-[#25243A]">
                  AI Content Studio
                </h2>
                <p className="text-xs text-[#777D90]">
                  Your creative workspace
                </p>
              </div>
            </div>

            <div className="mb-9">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7049D8]/10 bg-[#F0EBFF]">
                <Lock className="h-6 w-6 text-[#7049D8]" />
              </div>

              <p className="mb-2 text-sm font-semibold tracking-wide text-[#7049D8]">
                WELCOME BACK
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-[#25243A] sm:text-4xl">
                Sign in to your account
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#777D90]">
                Welcome back! Enter your credentials to access your
                AI-powered content workspace.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25243A]">
                  Username
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#F8F8FC] px-4 transition focus-within:border-[#7049D8] focus-within:ring-2 focus-within:ring-[#7049D8]/10">
                  <Mail className="h-5 w-5 shrink-0 text-[#777D90]" />

                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    autoComplete="username"
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25243A]">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#F8F8FC] px-4 transition focus-within:border-[#7049D8] focus-within:ring-2 focus-within:ring-[#7049D8]/10">
                  <Lock className="h-5 w-5 shrink-0 text-[#777D90]" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full bg-transparent py-4 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-[#777D90] transition hover:text-[#7049D8]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#7049D8] py-4 text-sm font-bold text-white shadow-lg shadow-[#7049D8]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#5E38C5] hover:shadow-[#7049D8]/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}
              </button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E8EAF0]" />
              <span className="text-xs font-medium text-[#A0A3B1]">
                NEW TO AI CONTENT STUDIO?
              </span>
              <div className="h-px flex-1 bg-[#E8EAF0]" />
            </div>

            <p className="text-center text-sm text-[#777D90]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#7049D8] transition hover:text-[#5E38C5] hover:underline"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-10 text-center text-xs text-[#A0A3B1]">
              Secure access to your personal content workspace.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
