import { useState, useEffect } from "react";
import { MessageSquare } from "lucide-react";
import { ChatPanel } from "./ChatPanel";

export function GlobalChatFAB() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "c") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-accent text-text-inverse shadow-lg hover:bg-accent-hover transition-base flex items-center justify-center"
        title="Open Global Chat (Cmd+Shift+C)"
      >
        <MessageSquare className="w-5 h-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-bg-base/50" onClick={() => setOpen(false)} />
          <div className="relative">
            <ChatPanel isGlobal isOpen onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
