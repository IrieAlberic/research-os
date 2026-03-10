import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    // Listen for the PASSWORD_RECOVERY event
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });

    // Check if we already have a recovery session via hash
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) {
      setIsRecovery(true);
    }

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setSuccess(true);
      setTimeout(() => navigate("/dashboard", { replace: true }), 2000);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  if (!isRecovery) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-[380px] text-center">
          <h1 className="text-h3 font-medium text-text-primary mb-4">Lien invalide</h1>
          <p className="text-body-sm text-text-secondary mb-6">
            Ce lien de réinitialisation est invalide ou a expiré.
          </p>
          <Link to="/login" className="text-body-sm text-accent hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <Link to="/login" className="absolute top-5 left-6 z-10 text-body-sm text-text-muted hover:text-text-primary transition-base">
        &larr; Connexion
      </Link>
      <div className="w-full max-w-[380px]">
        <h1 className="text-h3 font-medium text-text-primary mb-2">Nouveau mot de passe</h1>
        <p className="text-body-sm text-text-secondary mb-8">
          Entrez votre nouveau mot de passe ci-dessous.
        </p>

        {success ? (
          <div className="p-4 rounded-md bg-bg-elevated border border-border-default">
            <p className="text-body-sm text-text-primary">
              ✓ Mot de passe mis à jour ! Redirection...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
                placeholder="Min 6 caractères"
              />
            </div>
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">
                Confirmer le mot de passe
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
                placeholder="Confirmez le mot de passe"
              />
            </div>

            {error && <p className="text-body-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
            >
              {loading ? "..." : "Mettre à jour"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
