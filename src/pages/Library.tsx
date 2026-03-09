import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Search, Upload } from "lucide-react";

export default function Library() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [papers, setPapers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("papers")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setPapers(data);
      });
  }, [user]);

  const filtered = papers.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.authors || []).join(" ").toLowerCase().includes(search.toLowerCase()) ||
    (p.tags || []).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="p-6 lg:p-10 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-h3 font-medium text-text-primary">{t("library.title")}</h1>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="inline-flex items-center gap-2 border border-border-default text-text-secondary px-4 py-2 rounded-md text-body-sm hover:bg-bg-overlay hover:text-text-primary transition-base"
          >
            <Upload className="w-4 h-4" />
            {t("library.uploadPDF")}
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("library.searchPlaceholder")}
            className="w-full h-12 pl-11 pr-4 bg-bg-surface border border-border-default rounded-lg text-body text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-base"
          />
        </div>

        {/* Upload zone */}
        {showUpload && (
          <div className="mb-6 border border-dashed border-border-default rounded-lg p-8 text-center">
            <p className="text-body-sm text-text-muted">{t("library.uploadHint")}</p>
          </div>
        )}

        {/* Papers table */}
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("library.title")}</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("library.authors")}</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("library.year")}</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("library.venue")}</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3 pr-4">{t("library.citations")}</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium pb-3">{t("library.tags")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((paper, i) => (
                  <tr key={paper.id} className={i % 2 === 0 ? "bg-bg-surface/50" : ""}>
                    <td className="py-3 pr-4 text-body-sm font-medium text-text-primary max-w-[300px] truncate">
                      {paper.url ? (
                        <a href={paper.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-base">{paper.title}</a>
                      ) : paper.title}
                    </td>
                    <td className="py-3 pr-4 text-body-sm text-text-secondary truncate max-w-[200px]">
                      {(paper.authors || []).join(", ")}
                    </td>
                    <td className="py-3 pr-4 text-body-sm text-text-muted">{paper.year || "—"}</td>
                    <td className="py-3 pr-4 text-body-sm text-text-muted">{paper.venue || "—"}</td>
                    <td className="py-3 pr-4 text-body-sm text-text-muted">{paper.citations ?? "—"}</td>
                    <td className="py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(paper.tags || []).map((tag: string) => (
                          <span key={tag} className="text-micro bg-bg-overlay text-text-muted border border-border-subtle px-1.5 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-body text-text-muted">
            No papers in your library yet. Use Scout to discover papers or upload PDFs.
          </p>
        )}
      </div>
    </AppShell>
  );
}
