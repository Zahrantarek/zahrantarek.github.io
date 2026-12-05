import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import { Ed, useC } from "../edit";
import { getPath } from "../content";

type Item = { i: number }; // i = index into content.drawings (also the edit path)

type CardProps = { it: Item; pos: number; showProject: boolean; onOpen: (pos: number) => void };

/** One drawing card. The frame takes the image's own proportions, so wide plans get more width and nothing is stretched. */
function DrawingCard({ it, pos, showProject, onOpen }: CardProps) {
  const { c } = useC();
  const d = c.drawings[it.i];
  const project = c.projects.find((p) => p.slug === d.project);
  const [ratio, setRatio] = useState(4 / 3);
  const frame = Math.min(Math.max(ratio, 0.8), 3.2);
  const wide = ratio > 1.9;
  return (
    <li className={`flex flex-col border border-border bg-card ${wide ? "sm:col-span-2" : ""}`}>
      <button
        type="button"
        onClick={() => onOpen(pos)}
        aria-label={`${c.gallery.openLightbox}: ${d.title}`}
        style={{ aspectRatio: String(frame) }}
        className="group relative block w-full overflow-hidden border-b border-border drawing-frame"
      >
        <img
          src={d.file}
          alt={d.alt}
          loading="lazy"
          onLoad={(e) => {
            const el = e.currentTarget;
            if (el.naturalWidth && el.naturalHeight) setRatio(el.naturalWidth / el.naturalHeight);
          }}
          className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 bg-background/90 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="h-3 w-3" />
          {c.gallery.openLightbox}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
          {c.tags[d.tag as keyof typeof c.tags]}
          {showProject && project ? ` · ${project.buildingType}` : ""}
        </p>
        <h3 className="mt-1.5 text-base font-semibold leading-snug">
          <Ed k={`drawings.${it.i}.title`} />
        </h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
          <Ed k={`drawings.${it.i}.description`} />
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3 font-mono text-xs uppercase tracking-wider">
          <button type="button" onClick={() => onOpen(pos)} className="text-primary hover:underline">{c.gallery.openLightbox}</button>
          <a href={d.file} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
            {c.gallery.openFullSize}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </li>
  );
}

export function DrawingGrid({ items, showProject = false }: { items: Item[]; showProject?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ul className="grid grid-flow-row-dense gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, pos) => (
          <DrawingCard key={it.i} it={it} pos={pos} showProject={showProject} onOpen={setOpen} />
        ))}
      </ul>
      {open !== null && <Lightbox items={items} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ items, start, onClose }: { items: Item[]; start: number; onClose: () => void }) {
  const { c } = useC();
  const [pos, setPos] = useState(start);
  const [zoom, setZoom] = useState(false);
  const d = c.drawings[items[pos].i];
  const go = useCallback((delta: number) => {
    setZoom(false);
    setPos((p) => (p + delta + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const btn = "inline-flex h-9 w-9 items-center justify-center border border-border bg-background/90 text-foreground hover:border-primary hover:text-primary";
  return (
    <div role="dialog" aria-modal="true" aria-label={d.title} className="fixed inset-0 z-[90] flex flex-col bg-black/95">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-2">
        <p className="font-mono text-xs text-muted-foreground">{pos + 1} / {items.length}</p>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => setZoom((z) => !z)} aria-label={zoom ? c.gallery.lightboxZoomOut : c.gallery.lightboxZoomIn} title={zoom ? c.gallery.lightboxZoomOut : c.gallery.lightboxZoomIn}>
            {zoom ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>
          <a className={btn} href={d.file} target="_blank" rel="noreferrer" aria-label={c.gallery.openFullSize} title={c.gallery.openFullSize}><ExternalLink className="h-4 w-4" /></a>
          <button type="button" className={btn} onClick={onClose} aria-label={c.gallery.lightboxClose} title={c.gallery.lightboxClose}><X className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={`h-full w-full ${zoom ? "overflow-auto" : "flex items-center justify-center overflow-hidden p-2 sm:p-4"}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img
            src={d.file}
            alt={d.alt}
            onClick={() => setZoom((z) => !z)}
            className={zoom ? "max-w-none cursor-zoom-out bg-white" : "max-h-full max-w-full cursor-zoom-in bg-white object-contain"}
          />
        </div>
        {items.length > 1 && (
          <>
            <button type="button" className={`${btn} absolute left-2 top-1/2 -translate-y-1/2`} onClick={() => go(-1)} aria-label={c.gallery.lightboxPrev}><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" className={`${btn} absolute right-2 top-1/2 -translate-y-1/2`} onClick={() => go(1)} aria-label={c.gallery.lightboxNext}><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
      </div>
      <div className="border-t border-border bg-background px-4 py-3">
        <p className="text-sm font-semibold">{String(getPath(c, `drawings.${items[pos].i}.title`))}</p>
        <p className="mt-0.5 max-w-4xl text-xs leading-relaxed text-muted-foreground">{String(getPath(c, `drawings.${items[pos].i}.description`))}</p>
      </div>
    </div>
  );
}
