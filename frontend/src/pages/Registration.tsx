
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  WandSparkles,
  FileText,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = () => {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (!password) return { score: 0, label: "", color: "" };
    if (score <= 2) return { score, label: "Weak", color: "#DC5555" };
    if (score <= 3) return { score, label: "Fair", color: "#D18A27" };

    return { score, label: "Strong", color: "#159B70" };
  };

  const strength = passwordStrength();

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("auth/register/", {
        username,
        email,
        password,
      });

      const { token, user } = response.data;

      login(token, {
        id: user.id,
        username: user.username,
        email: user.email,
      });

      toast.success("Account created successfully!");
      navigate("/");
    } catch (error: any) {
      const errors = error.response?.data;

      const message =
        errors?.email?.[0] ||
        errors?.username?.[0] ||
        errors?.password?.[0] ||
        errors?.message ||
        "Registration failed. Please try again.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: FileText,
      title: "Create with AI",
      description: "Generate blogs, emails, ads and more.",
    },
    {
      icon: RefreshCw,
      title: "Transform Content",
      description: "Rewrite and repurpose your content easily.",
    },
    {
      icon: CheckCircle2,
      title: "Manage Your Brand",
      description: "Maintain your brand voice and improve SEO.",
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
              Start creating with AI
            </div>

            <h1 className="text-4xl font-bold leading-tight text-[#25243A] xl:text-5xl">
              Your next great idea starts
              <span className="block text-[#7049D8]">
                right here.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-[#777D90]">
              Create an account and bring your content workflow together
              with intelligent tools for writing, editing and optimization.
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

        {/* Right registration panel */}
        <div className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-20">
          <div className="w-full max-w-md">

            {/* Mobile branding */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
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

            <div className="mb-7">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7049D8]/10 bg-[#F0EBFF]">
                <User className="h-6 w-6 text-[#7049D8]" />
              </div>

              <p className="mb-2 text-sm font-semibold tracking-wide text-[#7049D8]">
                GET STARTED
              </p>

              <h1 className="text-3xl font-bold tracking-tight text-[#25243A] sm:text-4xl">
                Create your account
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#777D90]">
                Join AI Content Studio and start creating smarter content
                with AI-powered tools.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">

              {/* Username */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25243A]">
                  Username
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#F8F8FC] px-4 transition focus-within:border-[#7049D8] focus-within:ring-2 focus-within:ring-[#7049D8]/10">
                  <User className="h-5 w-5 shrink-0 text-[#777D90]" />

                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Choose a username"
                    autoComplete="username"
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25243A]">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#F8F8FC] px-4 transition focus-within:border-[#7049D8] focus-within:ring-2 focus-within:ring-[#7049D8]/10">
                  <Mail className="h-5 w-5 shrink-0 text-[#777D90]" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
                  />
                </div>
              </div>

              {/* Password */}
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
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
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

                {/* Password strength */}
                {password && (
                  <div className="mt-2">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs text-[#777D90]">
                        Password strength
                      </span>

                      <span
                        className="text-xs font-semibold"
                        style={{ color: strength.color }}
                      >
                        {strength.label}
                      </span>
                    </div>

                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className="h-1.5 flex-1 rounded-full bg-[#E8EAF0]"
                          style={{
                            backgroundColor:
                              level <= strength.score
                                ? strength.color
                                : undefined,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#25243A]">
                  Confirm Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#E8EAF0] bg-[#F8F8FC] px-4 transition focus-within:border-[#7049D8] focus-within:ring-2 focus-within:ring-[#7049D8]/10">
                  <Lock className="h-5 w-5 shrink-0 text-[#777D90]" />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-[#25243A] outline-none placeholder:text-[#A0A3B1]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="shrink-0 text-[#777D90] transition hover:text-[#7049D8]"
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {confirmPassword && (
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      password === confirmPassword
                        ? "text-[#159B70]"
                        : "text-[#DC5555]"
                    }`}
                  >
                    {password === confirmPassword
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}
              </div>

              {/* Create account */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#7049D8] py-4 text-sm font-bold text-white shadow-lg shadow-[#7049D8]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#5E38C5] hover:shadow-[#7049D8]/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create Account"}

                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E8EAF0]" />
              <span className="text-xs font-medium text-[#A0A3B1]">
                ALREADY A MEMBER?
              </span>
              <div className="h-px flex-1 bg-[#E8EAF0]" />
            </div>

            <p className="text-center text-sm text-[#777D90]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#7049D8] transition hover:text-[#5E38C5] hover:underline"
              >
                Sign in
              </Link>
            </p>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#A0A3B1]">
              <ShieldCheck className="h-4 w-4 text-[#159B70]" />
              Your account information is securely managed.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
