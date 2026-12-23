
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, User, Mail, Lock } from "lucide-react";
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
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#10121b] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#292d3d] bg-[#191c28] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#b5a8ff]">
            <Sparkles className="h-7 w-7 text-[#10121b]" />
          </div>

          <h1 className="text-2xl font-bold text-white">
            Create Your Account
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Join AI Content Studio and start creating.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Username
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#303447] bg-[#222635] px-4">
              <User className="h-4 w-4 text-gray-500" />

              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                required
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#303447] bg-[#222635] px-4">
              <Mail className="h-4 w-4 text-gray-500" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#303447] bg-[#222635] px-4">
              <Lock className="h-4 w-4 text-gray-500" />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                minLength={8}
                required
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Confirm Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-[#303447] bg-[#222635] px-4">
              <Lock className="h-4 w-4 text-gray-500" />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                minLength={8}
                required
                className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#b5a8ff] py-3 text-sm font-bold text-[#10121b] transition hover:bg-[#c7bdff] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#b5a8ff] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
