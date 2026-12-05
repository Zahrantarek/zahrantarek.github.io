import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ElementType, type ReactNode } from "react";
import { STORAGE_KEY, baseContent, fmt, getPath, merge, type Content, type Edits } from "./content";

/**
 * Edit mode is off for everyone unless the page is opened with ?edit=1.
 * Without it nothing from localStorage is read and no editing code path is rendered.
 */
function detectEditMode(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("edit") === "1") {
    sessionStorage.setItem("portfolio-edit-mode", "1");
    return true;
  }
  if (params.get("edit") === "0") sessionStorage.removeItem("portfolio-edit-mode");
  return sessionStorage.getItem("portfolio-edit-mode") === "1";
}

function loadEdits(): Edits {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as Edits;
  } catch {
    return {};
  }
}

type Ctx = {
  c: Content;
  editMode: boolean;
  edits: Edits;
  setEdit: (path: string, value: string) => void;
  resetEdits: () => void;
  exitEdit: () => void;
};

const EditCtx = createContext<Ctx | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [editMode] = useState(detectEditMode);
  const [edits, setEdits] = useState<Edits>(() => (detectEditMode() ? loadEdits() : {}));
  const c = useMemo(() => (editMode ? merge(edits) : baseContent), [editMode, edits]);

  const setEdit = useCallback((path: string, value: string) => {
    setEdits((prev) => {
      const next = { ...prev };
      if (value === getPath(baseContent, path)) delete next[path];
      else next[path] = value;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const resetEdits = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setEdits({});
  }, []);
  const exitEdit = useCallback(() => {
    sessionStorage.removeItem("portfolio-edit-mode");
    const url = new URL(window.location.href);
    url.searchParams.delete("edit");
    window.location.href = url.toString();
  }, []);

  return (
    <EditCtx.Provider value={{ c, editMode, edits, setEdit, resetEdits, exitEdit }}>
      {children}
      {editMode && <EditBar />}
    </EditCtx.Provider>
  );
}

export function useC() {
  const ctx = useContext(EditCtx);
  if (!ctx) throw new Error("ContentProvider missing");
  return ctx;
}

type EdProps = {
  k: string;
  as?: ElementType;
  className?: string;
  vars?: Record<string, string | number>;
};

/** Renders the string at content path `k`. In edit mode it can be clicked and typed over. */
export function Ed({ k, as, className, vars }: EdProps) {
  const { c, editMode, edits, setEdit } = useC();
  const Tag = (as ?? "span") as ElementType;
  const raw = String(getPath(c, k) ?? "");
  const shown = fmt(raw, vars);
  if (!editMode) return <Tag className={className}>{shown}</Tag>;
  return (
    <Tag
      className={className}
      data-edit-active="true"
      data-edit-changed={k in edits ? "true" : undefined}
      data-edit-path={k}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      onClick={(e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const text = (e.currentTarget.textContent ?? "").replace(/\s+/g, " ").trim();
        if (text !== shown) setEdit(k, text);
      }}
    >
      {shown}
    </Tag>
  );
}

function EditBar() {
  const { c, edits, resetEdits, exitEdit } = useC();
  const n = Object.keys(edits).length;
  useEffect(() => {
    document.body.style.paddingBottom = "64px";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, []);
  const exportFile = () => {
    const blob = new Blob([JSON.stringify(c, null, 2) + "\n"], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "content.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center gap-3 border-t border-primary bg-background px-4 py-3 font-mono text-xs">
      <span className="font-semibold uppercase tracking-wider text-primary">Edit mode</span>
      <span className="text-muted-foreground">Click any text and type. Enter or click away to save. {n} change{n === 1 ? "" : "s"} stored in this browser.</span>
      <span className="ml-auto flex gap-2">
        <button onClick={exportFile} className="border border-primary bg-primary px-3 py-1.5 font-semibold text-primary-foreground">Export content.json</button>
        <button onClick={() => n && confirm("Discard all stored edits?") && resetEdits()} className="border border-border px-3 py-1.5">Reset edits</button>
        <button onClick={exitEdit} className="border border-border px-3 py-1.5">Exit</button>
      </span>
    </div>
  );
}
