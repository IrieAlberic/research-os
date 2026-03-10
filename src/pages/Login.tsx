import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

function ForgotPassword() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSent(true);
    setLoading(false);
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-body-sm text-text-muted hover:text-accent transition-base">
        Mot de passe oublié ?
      </button>
    );
  }

  if (sent) {
    return (
      <p className="text-body-sm text-text-secondary">
        ✓ Un email de réinitialisation a été envoyé. Vérifiez votre boîte de réception.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Entrez votre email"
        className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
      />
      <button type="button" onClick={handleReset} disabled={loading || !email} className="w-full h-10 bg-bg-elevated border border-border-default rounded-md text-body-sm text-text-primary hover:bg-bg-surface transition-base disabled:opacity-50">
        {loading ? "..." : "Envoyer le lien de réinitialisation"}
      </button>
    </div>
  );
}

export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative">
      <Link to="/" className="absolute top-5 left-6 z-10 text-body-sm text-text-muted hover:text-text-primary transition-base">
        &larr; Accueil
      </Link>
      <div className="hidden lg:flex flex-col justify-between w-[40%] bg-bg-elevated p-12">
        <div>
          <span className="text-body font-medium text-text-primary tracking-[-0.02em]">ResearchOS</span>
        </div>
        <div>
          <blockquote className="text-body-lg text-text-secondary leading-relaxed mb-4">
            "ResearchOS cut my literature review time from three weeks to two days. The agents understand academic context in a way I didn't think was possible."
          </blockquote>
          <p className="text-body-sm text-text-muted">Dr. Sarah Chen, Computational Linguistics</p>
          <p className="text-micro text-text-muted">Ecole Centrale de Lyon</p>
        </div>
        <div />
      </div>

      {/* Right auth form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-[380px]">
          <h1 className="text-h3 font-medium text-text-primary mb-2">
            {isSignUp ? "Create an account" : "Sign in"}
          </h1>
          <p className="text-body-sm text-text-secondary mb-8">
            {isSignUp
              ? "Start your research journey."
              : "Welcome back to ResearchOS."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
                placeholder="you@university.edu"
              />
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
                placeholder="Min 6 characters"
              />
            </div>

            {error && (
              <p className="text-body-sm text-danger">{error}</p>
            )}

            {!isSignUp && (
              <ForgotPassword />
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
            >
              {loading ? "..." : isSignUp ? "Create account" : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
              className="text-body-sm text-text-muted hover:text-text-primary transition-base"
            >
              {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
