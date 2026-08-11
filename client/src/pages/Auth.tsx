import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { useTheme } from "@/contexts/ThemeContext";
import { ShieldCheck, Mail, Lock, User, ArrowRight, Loader2, Eye, EyeOff, Sparkles, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function Auth() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const utils = trpc.useUtils();

  // Extract redirect target from query string (e.g. ?redirect=/verify)
  const searchParams = new URLSearchParams(window.location.search);
  const redirectTarget = searchParams.get("redirect") || "/verify";

  // Tab mode: "login" | "signup"
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mutations
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      utils.auth.me.setData(undefined, data.user as any);
      utils.auth.me.invalidate();
      toast.success("Welcome back! Signed in successfully.");
      setLocation(redirectTarget);
    },
    onError: (err) => {
      setErrorMessage(err.message || "Failed to log in. Please check your credentials.");
    },
  });

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: (data) => {
      utils.auth.me.setData(undefined, data.user as any);
      utils.auth.me.invalidate();
      toast.success("Account created successfully!");
      setLocation(redirectTarget);
    },
    onError: (err) => {
      setErrorMessage(err.message || "Failed to create account. Email may already be in use.");
    },
  });

  const isLoading = loginMutation.isPending || signupMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    if (mode === "signup") {
      if (password.length < 8) {
        setErrorMessage("Password must be at least 8 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Passwords do not match.");
        return;
      }
      signupMutation.mutate({
        email: trimmedEmail,
        password,
        name: name.trim() || undefined,
      });
    } else {
      loginMutation.mutate({
        email: trimmedEmail,
        password,
      });
    }
  };

  const toggleMode = (newMode: "login" | "signup") => {
    setMode(newMode);
    setErrorMessage(null);
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center px-4 py-12 overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--foreground))]">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[500px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 size-[350px] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header Logo */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8 flex flex-col items-center text-center cursor-pointer"
        onClick={() => setLocation("/")}
      >
        <Logo />
        <p className="mt-2 text-xs font-mono uppercase tracking-widest text-[hsl(var(--muted))]">
          AI Fact-Checking & Deepfake Verification Engine
        </p>
      </motion.div>

      {/* Main Authentication Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          "w-full max-w-md rounded-2xl border p-6 md:p-8 backdrop-blur-xl shadow-2xl transition-all duration-300",
          isDark 
            ? "border-white/10 bg-slate-950/80 shadow-purple-950/20" 
            : "border-gray-200 bg-white/90 shadow-gray-200/50"
        )}
      >
        {/* Verification Alert Banner */}
        <div className={cn(
          "mb-6 flex items-start gap-3 rounded-xl p-3.5 text-xs md:text-sm transition-colors",
          isDark ? "bg-purple-950/40 border border-purple-800/40 text-purple-200" : "bg-purple-50 border border-purple-200 text-purple-900"
        )}>
          <ShieldCheck className="size-5 shrink-0 text-purple-500 mt-0.5" />
          <div>
            <span className="font-semibold block">Authentication Required</span>
            Please log in or sign up to verify content, analyze media claims, and store trust reports.
          </div>
        </div>

        {/* Tab Switcher */}
        <div className={cn(
          "grid grid-cols-2 p-1 rounded-xl mb-6 text-sm font-medium",
          isDark ? "bg-slate-900/90 border border-slate-800" : "bg-slate-100 border border-slate-200"
        )}>
          <button
            type="button"
            onClick={() => toggleMode("login")}
            className={cn(
              "py-2.5 rounded-lg transition-all duration-200 text-center font-medium",
              mode === "login"
                ? isDark
                  ? "bg-[hsl(261_88%_60%)] text-white shadow-md"
                  : "bg-[#5967A0] text-white shadow-md"
                : "text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
            )}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => toggleMode("signup")}
            className={cn(
              "py-2.5 rounded-lg transition-all duration-200 text-center font-medium",
              mode === "signup"
                ? isDark
                  ? "bg-[hsl(261_88%_60%)] text-white shadow-md"
                  : "bg-[#5967A0] text-white shadow-md"
                : "text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
            )}
          >
            Sign Up
          </button>
        </div>

        {/* Title */}
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-xs text-[hsl(var(--muted))] mt-1">
            {mode === "login" 
              ? "Enter your credentials to access your verification dashboard" 
              : "Sign up to start verifying media and generating evidence reports"}
          </p>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-xs text-red-500 flex items-center justify-between">
                <span>{errorMessage}</span>
                <button type="button" onClick={() => setErrorMessage(null)} className="ml-2 font-bold hover:underline">
                  ✕
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-medium mb-1 text-[hsl(var(--muted))]">
                Full Name (Optional)
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[hsl(var(--muted))]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className={cn(
                    "w-full rounded-lg border py-2.5 pl-9 pr-4 text-sm bg-transparent outline-none transition-colors",
                    isDark 
                      ? "border-slate-800 focus:border-purple-500 bg-slate-900/50 text-white" 
                      : "border-gray-300 focus:border-purple-600 bg-white text-gray-900"
                  )}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1 text-[hsl(var(--muted))]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[hsl(var(--muted))]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={cn(
                  "w-full rounded-lg border py-2.5 pl-9 pr-4 text-sm bg-transparent outline-none transition-colors",
                  isDark 
                    ? "border-slate-800 focus:border-purple-500 bg-slate-900/50 text-white" 
                    : "border-gray-300 focus:border-purple-600 bg-white text-gray-900"
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1 text-[hsl(var(--muted))]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[hsl(var(--muted))]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "signup" ? "At least 8 characters" : "Enter your password"}
                className={cn(
                  "w-full rounded-lg border py-2.5 pl-9 pr-10 text-sm bg-transparent outline-none transition-colors",
                  isDark 
                    ? "border-slate-800 focus:border-purple-500 bg-slate-900/50 text-white" 
                    : "border-gray-300 focus:border-purple-600 bg-white text-gray-900"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label className="block text-xs font-medium mb-1 text-[hsl(var(--muted))]">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[hsl(var(--muted))]" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={cn(
                    "w-full rounded-lg border py-2.5 pl-9 pr-4 text-sm bg-transparent outline-none transition-colors",
                    isDark 
                      ? "border-slate-800 focus:border-purple-500 bg-slate-900/50 text-white" 
                      : "border-gray-300 focus:border-purple-600 bg-white text-gray-900"
                  )}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={cn(
              "w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-all duration-200 shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none",
              isDark 
                ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-900/30" 
                : "bg-gradient-to-r from-[#5967A0] to-[#455288] hover:opacity-90 shadow-indigo-900/20"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {mode === "login" ? "Logging in..." : "Creating Account..."}
              </>
            ) : (
              <>
                {mode === "login" ? "Log In" : "Sign Up & Verify Content"}
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>

        {/* Toggle Mode Footer */}
        <div className="mt-6 pt-4 border-t border-[hsl(var(--border))] text-center text-xs text-[hsl(var(--muted))]">
          {mode === "login" ? (
            <p>
              New user?{" "}
              <button
                type="button"
                onClick={() => toggleMode("signup")}
                className="font-semibold text-[hsl(var(--primary))] hover:underline"
              >
                Create an account
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => toggleMode("login")}
                className="font-semibold text-[hsl(var(--primary))] hover:underline"
              >
                Log in here
              </button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
