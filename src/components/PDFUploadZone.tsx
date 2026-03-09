import { useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Upload, FileText, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface PDFUploadZoneProps {
  projectId: string | null;
  onUploadComplete?: () => void;
}

interface UploadItem {
  file: File;
  progress: number;
  status: "uploading" | "processing" | "complete" | "error";
  error?: string;
  paperId?: string;
}

export function PDFUploadZone({ projectId, onUploadComplete }: PDFUploadZoneProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const updateUpload = (idx: number, updates: Partial<UploadItem>) => {
    setUploads((prev) => prev.map((u, i) => (i === idx ? { ...u, ...updates } : u)));
  };

  const uploadFile = async (file: File, idx: number) => {
    if (!user) return;
    if (file.size > 20 * 1024 * 1024) {
      updateUpload(idx, { status: "error", error: t("upload.tooLarge", "File exceeds 20MB limit") });
      return;
    }
    if (file.type !== "application/pdf") {
      updateUpload(idx, { status: "error", error: t("upload.pdfOnly", "Only PDF files accepted") });
      return;
    }

    try {
      const storagePath = `${user.id}/${Date.now()}-${file.name}`;
      updateUpload(idx, { progress: 20 });

      const { error: uploadError } = await supabase.storage
        .from("research-papers")
        .upload(storagePath, file, { contentType: "application/pdf" });

      if (uploadError) throw uploadError;
      updateUpload(idx, { progress: 60 });

      // Create uploaded_papers record
      const { data: paper, error: dbError } = await supabase
        .from("uploaded_papers")
        .insert({
          project_id: projectId,
          user_id: user.id,
          filename: file.name,
          file_size_bytes: file.size,
          storage_path: storagePath,
          processing_status: "pending",
          manually_added: true,
        })
        .select()
        .single();

      if (dbError) throw dbError;
      updateUpload(idx, { progress: 80, status: "processing", paperId: paper.id });

      // Trigger extraction via edge function
      const { error: fnError } = await supabase.functions.invoke("extract-pdf", {
        body: { paperId: paper.id, storagePath },
      });

      if (fnError) {
        updateUpload(idx, { progress: 100, status: "error", error: t("upload.processingFailed", "Processing failed") });
        return;
      }

      updateUpload(idx, { progress: 100, status: "complete" });
    } catch (err: any) {
      updateUpload(idx, { status: "error", error: err.message || t("upload.failed", "Upload failed") });
    }
  };

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const startIdx = uploads.length;
    const newUploads: UploadItem[] = fileArray.map((f) => ({
      file: f,
      progress: 0,
      status: "uploading" as const,
    }));
    setUploads((prev) => [...prev, ...newUploads]);

    fileArray.forEach((file, i) => {
      uploadFile(file, startIdx + i);
    });
  }, [uploads.length, user, projectId]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="mb-6 space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`border border-dashed rounded-lg p-8 text-center cursor-pointer transition-base ${
          isDragging
            ? "border-accent bg-accent/5"
            : "border-border-default hover:border-accent/50"
        }`}
      >
        <Upload className="w-6 h-6 text-text-muted mx-auto mb-2" />
        <p className="text-body-sm text-text-secondary">
          {t("upload.dragDrop", "Drag & drop or click to browse")}
        </p>
        <p className="text-micro text-text-muted mt-1">
          PDF {t("upload.only", "only")} · Max 20MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {/* Upload queue */}
      {uploads.length > 0 && (
        <div className="space-y-2">
          {uploads.map((item, i) => (
            <div key={i} className="flex items-center gap-3 bg-bg-elevated border border-border-subtle rounded-md p-3">
              <FileText className="w-4 h-4 text-text-muted shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-body-sm text-text-primary truncate">{item.file.name}</span>
                  <span className="text-micro text-text-muted shrink-0 ml-2">{formatSize(item.file.size)}</span>
                </div>
                <Progress value={item.progress} className="h-1" />
              </div>
              <div className="shrink-0">
                {item.status === "uploading" && <Loader2 className="w-4 h-4 text-accent animate-spin" />}
                {item.status === "processing" && <Loader2 className="w-4 h-4 text-warning animate-spin" />}
                {item.status === "complete" && <CheckCircle2 className="w-4 h-4 text-success" />}
                {item.status === "error" && (
                  <span title={item.error}>
                    <AlertTriangle className="w-4 h-4 text-danger" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
