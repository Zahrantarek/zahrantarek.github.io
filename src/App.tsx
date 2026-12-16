import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Outlet, createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Calculator,
  Check,
  ClipboardList,
  Download,
  Droplets,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  Wind,
  Wrench,
  X,
} from "lucide-react";
import { Ed, useC } from "./edit";
import { counts, drawingsOf, fmt } from "./content";
import { DrawingGrid } from "./components/DrawingGrid";

type PageKey = "home" | "about" | "projects" | "gallery" | "skills" | "contact" | "notFound";

function usePageMeta(key: PageKey) {
  const { c } = useC();
  const { title, description } = c.pages[key];
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
  }, [title, description]);
}

const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const eyebrow = "font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-accent";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition duration-300 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl hover:shadow-primary/25";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-accent hover:text-accent";

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.12 },
    );
    observer.observe(el);
    const fallback = setTimeout(() => el.classList.add("is-visible"), 1400);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function Header() {
  const { c } = useC();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme persistence is optional; the toggle still works for this visit.
    }
  }, [theme]);

  return (
    <header className="glass sticky top-0 z-40 border-b border-border/80">
      <div className={`${wrap} flex h-[72px] items-center justify-between gap-4`}>
        <Link to="/" className="group flex shrink-0 items-center gap-3" onClick={() => setOpen(false)}>
          <Ed
            k="site.brandMark"
            className="flex h-11 w-11 items-center justify-center rounded-lg bg-[oklch(0.46_0.15_250)] font-mono text-sm font-bold tracking-wider text-white shadow-lg shadow-primary/30 ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
          />
          <span className="leading-tight">
            <Ed k="site.brandName" as="span" className="block font-display text-[17px] font-bold leading-tight tracking-tight" />
            <Ed k="site.brandRole" as="span" className="mt-0.5 block font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground" />
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {c.nav.links.map((l, i) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              activeProps={{ className: "bg-surface text-foreground shadow-inner" }}
              className="rounded-full px-4 py-2.5 text-[15px] font-medium text-muted-foreground transition hover:bg-surface hover:text-foreground"
            >
              <Ed k={`nav.links.${i}.label`} />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={c.nav.themeLabel}
            title={c.nav.themeLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 text-muted-foreground transition hover:border-accent hover:text-accent"
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <a
            href={c.profile.pdfFile}
            download={c.profile.pdfDownloadName}
            className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary-foreground shadow-md shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-hover sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5" />
            <Ed k="nav.pdfButton" />
          </a>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 lg:hidden"
            aria-label={open ? c.nav.closeMenuLabel : c.nav.openMenuLabel}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-border bg-background/95 px-4 py-4 backdrop-blur lg:hidden" aria-label="Mobile">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {c.nav.links.map((l, i) => (
              <Link
                key={l.to}
                to={l.to}
                activeOptions={{ exact: l.to === "/" }}
                activeProps={{ className: "bg-surface text-foreground" }}
                className="rounded-xl px-4 py-3.5 text-base font-medium text-muted-foreground"
                onClick={() => setOpen(false)}
              >
                <Ed k={`nav.links.${i}.label`} />
              </Link>
            ))}
            <a
              href={c.profile.pdfFile}
              download={c.profile.pdfDownloadName}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-primary-foreground"
            >
              <Download className="h-4 w-4" />
              <Ed k="nav.pdfButtonMobile" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const { c } = useC();
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/70">
      <div className="engineering-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className={`${wrap} relative grid gap-10 py-12 md:grid-cols-[1.4fr_1fr] md:items-end`}>
        <div>
          <Ed k="footer.line1" as="p" className="block font-display text-3xl font-bold leading-tight tracking-tight" />
          <Ed k="footer.line2" as="p" className="mt-2.5 block font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-muted-foreground" />
          <Ed k="footer.note" as="p" className="mt-4 block max-w-xl text-base leading-7 text-muted-foreground" />
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <a href={c.profile.emailHref} className="rounded-full border border-border bg-card px-5 py-3 font-mono text-[13px] font-medium transition hover:border-accent hover:text-accent">
            <Ed k="footer.emailLabel" />
          </a>
          <a href={c.profile.linkedin} target="_blank" rel="noreferrer" className="rounded-full border border-border bg-card px-5 py-3 font-mono text-[13px] font-medium transition hover:border-accent hover:text-accent">
            <Ed k="footer.linkedinLabel" />
          </a>
          <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="rounded-full border border-border bg-card px-5 py-3 font-mono text-[13px] font-medium transition hover:border-accent hover:text-accent">
            <Ed k="footer.pdfLabel" />
          </a>
        </div>
      </div>
    </footer>
  );
}

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  usePageMeta("notFound");
  return (
    <div className={`${wrap} engineering-grid py-28 text-center`}>
      <Ed k="notFound.heading" as="h1" className="block text-5xl font-bold tracking-tight" />
      <Ed k="notFound.text" as="p" className="mt-4 block text-muted-foreground" />
      <Link to="/" className={`${primaryButton} mt-8`}>
        <Ed k="notFound.link" />
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function NdaPanel({ className = "", note }: { className?: string; note?: string }) {
  const { c } = useC();
  return (
    <div className={`engineering-grid relative flex items-center justify-center overflow-hidden bg-linear-to-br from-surface via-card to-background ${className}`}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" />
      <div className="relative m-6 flex max-w-sm flex-col items-center rounded-xl border border-dashed border-accent/40 bg-card/70 px-8 py-9 text-center backdrop-blur">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10 text-primary">
          <Lock className="h-6 w-6" />
        </span>
        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-accent">{c.projectPage.ndaLabel}</p>
        <p className="mt-3 text-[17px] font-semibold leading-[1.65] text-foreground">{note ?? c.projectPage.ndaNote}</p>
      </div>
    </div>
  );
}

function ProjectCard({ index }: { index: number }) {
  const { c } = useC();
  const p = c.projects[index];
  const cover = c.drawings.find((d) => d.id === p.cover) ?? c.drawings.find((d) => d.project === p.slug);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition duration-500 hover:-translate-y-1.5 hover:border-accent/60 hover:shadow-2xl hover:shadow-accent/10">
      <Link to="/projects/$slug" params={{ slug: p.slug }} className={`${p.drawingsWithheld ? "" : "drawing-frame "}relative block aspect-[16/10] overflow-hidden border-b border-border`}>
        {p.drawingsWithheld || !cover ? (
          <NdaPanel className="h-full w-full" note={p.drawingsWithheld ? undefined : c.projectPage.drawingsOnlyNdaNote} />
        ) : (
          <img src={cover.file} alt={cover.alt} loading="lazy" className="h-full w-full object-contain p-4 transition duration-700 group-hover:scale-[1.035]" />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground backdrop-blur">
          {String(index + 1).padStart(2, "0")} · {p.category}
        </span>
        <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="font-display text-[26px] font-semibold leading-snug tracking-tight">
          <Ed k={`projects.${index}.title`} />
        </h3>
        <p className="mt-2.5 text-[15px] font-medium leading-relaxed text-muted-foreground">
          <Ed k={`projects.${index}.buildingType`} />
        </p>
        <div className="mt-6 flex-1">
          <Ed k="projectPage.scopeOfWorkLabel" as="h4" className="block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent" />
          <ul className="mt-3.5 space-y-3 text-base leading-[1.65] text-muted-foreground">
            {p.scopeItems.slice(0, 3).map((_, itemIndex) => (
              <li key={itemIndex} className="flex gap-2.5">
                <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
                <Ed k={`projects.${index}.scopeItems.${itemIndex}`} />
              </li>
            ))}
          </ul>
        </div>
        {"software" in p && (p.software?.length ?? 0) > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Software used">
            {(p.software ?? []).slice(0, 4).map((s) => (
              <li key={s} className="rounded-md bg-surface px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{s}</li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex items-center justify-end border-t border-border pt-5">
          <Link to="/projects/$slug" params={{ slug: p.slug }} className="inline-flex items-center gap-1.5 font-mono text-[13px] font-semibold uppercase tracking-wider text-primary transition hover:gap-2.5">
            <Ed k="projectsPage.projectLink" />
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

const SHOWCASE_DRAWING_IDS = [
  "pharma-chilled-water-roof-plan",
  "kitchen-main-level-ventilation",
  "pharma-ahu-valve-connection-3d",
  "fire-pump-room-layout",
  "pharma-stair-fan-duct-isometric",
  "fm200-room-overview",
  "pharma-chw-duct-combined-support",
  "pharma-rooftop-ahu-section",
  "office-composite-duct-plan",
  "pharma-stair-core-model",
];

function HeroShowcase() {
  const { c } = useC();
  const slides = SHOWCASE_DRAWING_IDS.flatMap((drawingId) => {
    const cover = c.drawings.find((d) => d.id === drawingId);
    const project = cover ? c.projects.find((p) => p.slug === cover.project) : undefined;
    return cover && project && !project.drawingsWithheld ? [{ project, cover }] : [];
  });
  // position runs 0..slides.length; the extra final position is a clone of
  // the first slide so the loop flows last -> first with no hold or jump.
  const [position, setPosition] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || slides.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setPosition((current) => (current >= slides.length ? current : current + 1));
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, slides.length]);

  // Once the clone of the first slide has slid in, snap back to the real
  // first slide without a transition — invisible, same timing, no hold.
  useEffect(() => {
    if (position !== slides.length) return;
    const timer = window.setTimeout(() => {
      setTransitionEnabled(false);
      setPosition(0);
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => setTransitionEnabled(true)),
      );
    }, 720);
    return () => window.clearTimeout(timer);
  }, [position, slides.length]);

  if (slides.length === 0) return null;
  const active = position % slides.length;
  const current = slides[active];
  const trackSlides = [...slides, slides[0]];

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/20 ring-1 ring-border/60"
      role="region"
      aria-roledescription="carousel"
      aria-label="Project photo showcase"
      data-hero-showcase
      data-active-slide={current.cover.id}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => window.setTimeout(() => setPaused(false), 2500)}
    >
      <div aria-hidden="true" className="flex items-center justify-between px-5 py-3.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Project showcase</span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span className="h-2 w-2 rounded-full bg-muted-foreground/40" />
        </span>
      </div>
      <div className="drawing-frame relative aspect-[5/4] w-full overflow-hidden sm:aspect-[4/3] lg:aspect-[6/5] xl:aspect-[5/4]">
        <div
          className={`flex h-full w-full ${transitionEnabled && !reducedMotion ? "transition-transform duration-700 ease-out" : ""}`}
          style={{ transform: `translateX(-${position * 100}%)` }}
          data-showcase-track
          data-showcase-position={position}
        >
          {trackSlides.map((slide, slideIndex) => {
            const isActive = slideIndex === position;
            const isClone = slideIndex === slides.length;
            return (
              <Link
                key={`${slide.cover.id}-${slideIndex}`}
                to="/projects/$slug"
                params={{ slug: slide.project.slug }}
                aria-hidden={!isActive || isClone}
                aria-label={`View ${slide.project.title}`}
                tabIndex={isActive && !isClone ? 0 : -1}
                data-showcase-slide={slide.cover.id}
                data-showcase-project={slide.project.slug}
                className="block h-full w-full shrink-0"
              >
                <img
                  src={slide.cover.file}
                  alt={isClone ? "" : slide.cover.alt}
                  loading={slideIndex === 0 ? "eager" : "lazy"}
                  fetchPriority={slideIndex === 0 ? "high" : "low"}
                  decoding="async"
                  style={isActive && paused ? { animationPlayState: "paused" } : undefined}
                  className={`h-full w-full object-contain object-center p-3 sm:p-4 ${isActive && !reducedMotion ? "showcase-zoom" : ""}`}
                />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-30 flex items-center gap-4 rounded-full bg-navy/70 py-2 pl-4 pr-3 shadow-lg shadow-black/25 backdrop-blur sm:bottom-6 sm:right-6">
        <span aria-hidden="true" className="font-mono text-[11px] font-semibold tracking-[0.18em] text-white/85">
          {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </span>
        <div className="flex shrink-0 items-center gap-1.5" aria-label="Choose project photo">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.cover.id}
              type="button"
              onClick={() => { setTransitionEnabled(true); setPosition(slideIndex); }}
              aria-label={`Show ${slide.cover.title}`}
              aria-current={slideIndex === active ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${slideIndex === active ? "w-7 bg-white" : "w-2 bg-white/40 hover:bg-white/75"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Home() {
  usePageMeta("home");
  const { c } = useC();
  const n = counts(c);
  const workflowIcons = [Wrench, ClipboardList, Layers];

  return (
    <div>
      <section className="engineering-grid relative overflow-hidden border-b border-border">
        <div className="relative mx-auto grid w-full max-w-[92rem] items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10 lg:px-8 lg:py-20">
          <div className="min-w-0">
            <Reveal>
              <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground backdrop-blur">
                <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_0_5px_color-mix(in_oklch,var(--color-primary)_18%,transparent)]" />
                <Ed k="home.eyebrow" /> · <Ed k="profile.location" />
              </p>
              <div className="mt-8 flex items-center gap-5 sm:gap-7">
                <img src={c.profile.photo} alt={c.profile.photoAlt} className="aspect-[4/5] w-28 shrink-0 rounded-2xl border-4 border-card object-cover object-top shadow-xl shadow-black/20 ring-1 ring-border sm:w-36 lg:w-40" />
                <div className="min-w-0">
                  <Ed k="profile.name" as="h1" className="block text-5xl font-bold leading-[0.95] tracking-[-0.045em] sm:text-6xl xl:text-7xl" />
                  <p className="gradient-text mt-4 font-display text-xl font-bold leading-tight tracking-tight sm:text-2xl lg:text-3xl">
                    <Ed k="profile.title" />
                  </p>
                  <Ed k="profile.subtitle" as="p" className="mt-3 block font-mono text-[11px] font-medium uppercase leading-relaxed tracking-[0.18em] text-muted-foreground sm:text-xs" />
                </div>
              </div>
              <Ed k="profile.intro" as="p" className="mt-7 block max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg" />
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to="/projects" className={primaryButton}>
                  <Ed k="home.primaryButton" />
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className={secondaryButton}>
                  <Download className="h-4 w-4" />
                  <Ed k="home.pdfButton" />
                </a>
                <Link to="/contact" className={secondaryButton}>
                  <Mail className="h-4 w-4" />
                  <Ed k="home.contactButton" />
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {c.home.marquee.slice(0, 6).map((item, i) => (
                  <span key={item} className="rounded-full border border-border bg-background/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <Ed k={`home.marquee.${i}`} />
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal delay={120} className="min-w-0">
            <HeroShowcase />
          </Reveal>
        </div>
      </section>

      <section className="border-b border-border bg-surface/60">
        <div className={`${wrap} grid grid-cols-2 lg:grid-cols-3`}>
          <div className="border-r border-border p-6 sm:p-8">
            <p className="font-mono text-4xl font-bold text-primary sm:text-5xl">
              <Ed k="home.experienceValue" />
            </p>
            <Ed k="home.experienceLabel" as="p" className="mt-2 block text-sm text-muted-foreground" />
          </div>
          {c.home.metrics.map((m, i) => (
            <div key={m.kind} className="border-border p-6 odd:border-r sm:p-8 lg:border-r lg:last:border-r-0">
              <p className="font-mono text-4xl font-bold text-foreground sm:text-5xl">{n[m.kind]}</p>
              <Ed k={`home.metrics.${i}.label`} as="p" className="mt-2 block text-sm text-muted-foreground" />
            </div>
          ))}
        </div>
      </section>

      <div className="overflow-hidden border-b border-border bg-background py-4" aria-label={c.home.marquee.join(", ")}>
        <div className="marquee-track flex w-max items-center gap-8 pr-8">
          {[...c.home.marquee, ...c.home.marquee].map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center gap-8 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground" aria-hidden={i >= c.home.marquee.length}>
              {item}
              <span className="h-1.5 w-1.5 rotate-45 bg-primary" />
            </span>
          ))}
        </div>
      </div>

      <section className={`${wrap} py-20 lg:py-24`}>
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 sm:flex-row sm:items-end">
            <div>
              <Ed k="home.featuredEyebrow" as="p" className={eyebrow} />
              <Ed k="home.featuredHeading" as="h2" className="mt-3 block max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl" />
            </div>
            <Link to="/projects" className="inline-flex shrink-0 items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary transition hover:gap-3">
              <Ed k="home.viewAllLink" vars={{ projects: n.projects }} />
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {/* Home shows only projects with drawings; confidential (NDA)
              projects are listed on the Projects page only. */}
          {c.projects.map((p, i) => ({ p, i })).filter(({ p }) => !p.drawingsWithheld).map(({ p, i }) => (
            <Reveal key={p.slug} delay={i * 70} className="h-full">
              <ProjectCard index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      <section id="vdc" className="border-y border-border bg-navy text-white">
        <div className={`${wrap} py-20 lg:py-24`}>
          <Reveal>
            <div className="max-w-3xl">
              <Ed k="vdc.eyebrow" as="p" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-300" />
              <Ed k="vdc.heading" as="h2" className="mt-3 block text-4xl font-bold leading-tight text-white sm:text-5xl" />
              <Ed k="vdc.text" as="p" className="mt-5 block leading-8 text-slate-300" />
            </div>
          </Reveal>
          <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
            {c.vdc.items.map((_, i) => (
              <div key={i} className="bg-navy p-7">
                <span className="font-mono text-sm font-bold text-sky-300">{String(i + 1).padStart(2, "0")}</span>
                <Ed k={`vdc.items.${i}.title`} as="h3" className="mt-4 block text-xl font-bold leading-snug" />
                <Ed k={`vdc.items.${i}.text`} as="p" className="mt-3 block text-sm leading-7 text-slate-300" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className={`${wrap} py-20 lg:py-24`}>
        <Reveal>
          <Ed k="experience.eyebrow" as="p" className={eyebrow} />
          <Ed k="experience.heading" as="h2" className="mt-3 block max-w-3xl text-4xl font-bold leading-tight sm:text-5xl" />
        </Reveal>
        <div className="mt-10 divide-y divide-border border-y border-border">
          {c.experience.items.map((_, i) => (
            <Reveal key={i} delay={i * 60}>
              <div className="grid gap-3 py-7 sm:grid-cols-[220px_1fr] sm:gap-8">
                <Ed k={`experience.items.${i}.period`} as="p" className="block font-mono text-xs font-semibold uppercase tracking-wider text-accent" />
                <div>
                  <h3 className="text-2xl font-bold"><Ed k={`experience.items.${i}.role`} /> <span className="text-muted-foreground">· <Ed k={`experience.items.${i}.company`} /></span></h3>
                  <Ed k={`experience.items.${i}.text`} as="p" className="mt-2 block max-w-3xl leading-7 text-muted-foreground" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="bim-development" className="border-y border-border bg-surface/60">
        <div className={`${wrap} py-20 lg:py-24`}>
          <Reveal>
            <div className="max-w-3xl">
              <Ed k="bimDevelopment.eyebrow" as="p" className={eyebrow} />
              <Ed k="bimDevelopment.heading" as="h2" className="mt-3 block text-4xl font-bold leading-tight sm:text-5xl" />
              <Ed k="bimDevelopment.text" as="p" className="mt-5 block leading-8 text-muted-foreground" />
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.bimDevelopment.items.map((_, i) => (
              <Reveal key={i} delay={i * 60} className="h-full">
                <div className="h-full rounded-xl border border-border bg-card p-7">
                  <Wrench className="h-6 w-6 text-primary" />
                  <Ed k={`bimDevelopment.items.${i}.title`} as="h3" className="mt-5 block text-xl font-bold" />
                  <Ed k={`bimDevelopment.items.${i}.text`} as="p" className="mt-3 block text-sm leading-7 text-muted-foreground" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className={`${wrap} grid gap-12 py-20 lg:grid-cols-[0.9fr_1.4fr] lg:py-24`}>
          <Reveal>
            <Ed k="home.capabilitiesEyebrow" as="p" className={eyebrow} />
            <Ed k="home.capabilitiesHeading" as="h2" className="mt-3 block text-4xl font-bold leading-tight tracking-tight" />
            <Ed k="home.capabilitiesText" as="p" className="mt-5 block leading-8 text-muted-foreground" />
            <Link to="/skills" className="mt-7 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary transition hover:gap-3">
              <Ed k="home.skillsLink" />
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { heading: "home.bimColumnHeading", items: c.skillsPage.bim, path: "skillsPage.bim", icon: Box },
              { heading: "home.designColumnHeading", items: c.skillsPage.design, path: "skillsPage.design", icon: Calculator },
            ].map((group) => (
              <Reveal key={group.path} className="h-full">
                <div className="h-full rounded-xl border border-border bg-card p-6 shadow-sm sm:p-7">
                  <group.icon className="h-7 w-7 text-accent" />
                  <Ed k={group.heading} as="h3" className="mt-5 block font-mono text-xs font-semibold uppercase tracking-[0.18em]" />
                  <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-muted-foreground">
                    {group.items.slice(0, 4).map((_, i) => (
                      <li key={i} className="flex gap-3">
                        <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
                        <Ed k={`${group.path}.${i}`} />
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={`${wrap} py-20 lg:py-24`}>
        <Reveal>
          <div className="max-w-3xl">
            <Ed k="home.workflowEyebrow" as="p" className={eyebrow} />
            <Ed k="home.workflowHeading" as="h2" className="mt-3 block text-4xl font-bold leading-tight tracking-tight sm:text-5xl" />
            <Ed k="home.workflowText" as="p" className="mt-5 block leading-8 text-muted-foreground" />
          </div>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {c.about.focusAreas.map((_, i) => {
            const Icon = workflowIcons[i] ?? Layers;
            return (
              <Reveal key={i} delay={i * 80} className="h-full">
                <div className="group h-full rounded-xl border border-border bg-card p-7 transition duration-500 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-accent transition group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="font-mono text-sm font-bold text-muted-foreground">0{i + 1}</span>
                  </div>
                  <Ed k={`about.focusAreas.${i}.title`} as="h3" className="mt-7 block text-2xl font-bold tracking-tight" />
                  <Ed k={`about.focusAreas.${i}.description`} as="p" className="mt-3 block text-sm leading-7 text-muted-foreground" />
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className={`${wrap} pb-20 lg:pb-24`}>
        <Reveal>
          <div className="engineering-grid relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-xl sm:px-12 lg:py-16">
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <Ed k="contactPage.ctaHeading" as="h2" className="block text-4xl font-bold leading-tight tracking-tight sm:text-5xl" />
              <Ed k="contactPage.ctaText" as="p" className="mt-4 block text-muted-foreground" />
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/contact" className={primaryButton}>
                  <Ed k="home.contactButton" />
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className={secondaryButton}>
                  <Download className="h-4 w-4" />
                  <Ed k="home.pdfButton" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function PageHead({ k, children }: { k: string; children?: ReactNode }) {
  return (
    <Reveal>
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface/70 px-6 py-10 sm:px-10 lg:py-14">
        <div className="engineering-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
        <div className="relative">
          <Ed k={`${k}.eyebrow`} as="p" className={eyebrow} />
          <Ed k={`${k}.heading`} as="h1" className="mt-4 block max-w-4xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl" />
          {children}
        </div>
      </div>
    </Reveal>
  );
}

function About() {
  usePageMeta("about");
  const { c } = useC();
  const icons = [Wrench, ClipboardList, Layers];
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <PageHead k="about" />
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <div className="space-y-6 text-lg leading-9 text-muted-foreground">
            {c.about.paragraphs.map((_, i) => (
              <Ed key={i} k={`about.paragraphs.${i}`} as="p" className="block" />
            ))}
          </div>
        </Reveal>
        <Reveal delay={100}>
          <aside className="rounded-xl border border-border bg-card p-7 shadow-sm">
            <img src={c.profile.photo} alt={c.profile.photoAlt} className="mb-7 aspect-square w-full rounded-lg object-cover object-top" />
            <GraduationCap className="h-8 w-8 text-accent" />
            <Ed k="about.educationHeading" as="h2" className="mt-5 block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary" />
            <Ed k="profile.education" as="p" className="mt-3 block leading-7" />
            <div className="mt-6 flex items-center gap-2 border-t border-border pt-5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
              <MapPin className="h-4 w-4 text-accent" />
              <Ed k="profile.location" />
            </div>
            <Ed k="profile.title" as="p" className="mt-3 block text-sm font-semibold" />
            <Ed k="profile.subtitle" as="p" className="mt-1 block text-sm leading-relaxed text-muted-foreground" />
          </aside>
        </Reveal>
      </div>

      <Ed k="about.focusHeading" as="h2" className="mt-16 block text-3xl font-bold tracking-tight sm:text-4xl" />
      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {c.about.focusAreas.map((_, i) => {
          const Icon = icons[i] ?? Layers;
          return (
            <Reveal key={i} delay={i * 80} className="h-full">
              <div className="h-full rounded-xl border border-border bg-card p-7 transition duration-500 hover:-translate-y-1 hover:border-accent/60 hover:shadow-xl hover:shadow-accent/10">
                <Icon className="h-7 w-7 text-primary" />
                <Ed k={`about.focusAreas.${i}.title`} as="h3" className="mt-6 block text-xl font-bold" />
                <Ed k={`about.focusAreas.${i}.description`} as="p" className="mt-3 block text-sm leading-7 text-muted-foreground" />
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal>
        <div className="mt-10 rounded-xl border border-primary/40 bg-primary/10 p-7 sm:p-8">
          <Ed k="about.noteHeading" as="h2" className="block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary" />
          <Ed k="about.noteText" as="p" className="mt-3 block max-w-4xl leading-8 text-muted-foreground" />
        </div>
      </Reveal>
    </div>
  );
}

function Projects() {
  usePageMeta("projects");
  const { c } = useC();
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(c.projects.map((p) => p.category)))];
  const visible = c.projects.map((p, i) => ({ p, i })).filter(({ p }) => category === "All" || p.category === category);
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <PageHead k="projectsPage">
        <Ed k="projectsPage.intro" as="p" className="mt-5 block max-w-2xl leading-8 text-muted-foreground" />
      </PageHead>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Project filters">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`rounded-full border px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider transition ${
              category === item
                ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "border-border bg-card text-muted-foreground hover:border-accent hover:text-accent"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {visible.map(({ p, i }) => (
          <Reveal key={p.slug} className="h-full">
            <ProjectCard index={i} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function ProjectDetail() {
  const { slug } = projectRoute.useParams();
  const { c } = useC();
  const index = c.projects.findIndex((p) => p.slug === slug);
  const p = c.projects[index];
  useEffect(() => {
    if (!p) return;
    document.title = `${p.title} | ${c.profile.name}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", p.summary);
  }, [p, c.profile.name]);

  if (!p) {
    return (
      <div className={`${wrap} py-28 text-center`}>
        <Ed k="projectPage.notFoundHeading" as="h1" className="block text-4xl font-bold" />
        <Ed k="projectPage.notFoundText" as="p" className="mt-3 block text-muted-foreground" />
        <Link to="/projects" className={`${primaryButton} mt-8`}>
          <Ed k="projectPage.notFoundLink" />
        </Link>
      </div>
    );
  }

  const items = drawingsOf(c, slug);
  const prev = c.projects[(index - 1 + c.projects.length) % c.projects.length];
  const next = c.projects[(index + 1) % c.projects.length];
  const cover = c.drawings.find((d) => d.id === p.cover) ?? c.drawings[items[0]?.i];
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <Link to="/projects" className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary transition hover:gap-3">
        ← <Ed k="projectPage.backLink" />
      </Link>
      <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <Ed k={`projects.${index}.title`} as="h1" className="block text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl" />
          <Ed k={`projects.${index}.buildingType`} as="p" className="mt-4 block text-xl font-medium leading-relaxed text-muted-foreground" />
          {"software" in p && (p.software?.length ?? 0) > 0 && (
            <div className="mt-6">
              <Ed k="projectPage.softwareLabel" as="h2" className="block font-mono text-[13px] font-semibold uppercase tracking-[0.22em] text-accent" />
              <ul className="mt-3 flex flex-wrap gap-2">
                {(p.software ?? []).map((_, itemIndex) => (
                  <li key={itemIndex} className="rounded-full border border-border bg-card px-4 py-2 text-[15px] font-medium text-foreground">
                    <Ed k={`projects.${index}.software.${itemIndex}`} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Ed k="projectPage.scopeOfWorkLabel" as="h2" className="mt-10 block font-mono text-[13px] font-semibold uppercase tracking-[0.22em] text-accent" />
          <ul className="mt-4 space-y-3.5 text-[17px] leading-[1.7] text-muted-foreground">
            {p.scopeItems.slice(0, 3).map((_, itemIndex) => (
              <li key={itemIndex} className="flex gap-3">
                <Check className="mt-1.5 h-5 w-5 shrink-0 text-primary" />
                <Ed k={`projects.${index}.scopeItems.${itemIndex}`} />
              </li>
            ))}
          </ul>
          {"responsibilities" in p && (p.responsibilities?.length ?? 0) > 0 && (
            <>
              <Ed k="projectPage.responsibilitiesLabel" as="h2" className="mt-10 block font-mono text-[13px] font-semibold uppercase tracking-[0.22em] text-accent" />
              <ul className="mt-4 space-y-3.5 text-[17px] leading-[1.7] text-muted-foreground">
                {(p.responsibilities ?? []).map((_, itemIndex) => (
                  <li key={itemIndex} className="flex gap-3">
                    <Check className="mt-1.5 h-5 w-5 shrink-0 text-primary" />
                    <Ed k={`projects.${index}.responsibilities.${itemIndex}`} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </Reveal>
        {p.drawingsWithheld || !cover ? (
          <Reveal delay={100}>
            <NdaPanel className="aspect-[16/10] w-full rounded-xl border border-border shadow-xl" note={p.drawingsWithheld ? undefined : c.projectPage.drawingsOnlyNdaNote} />
          </Reveal>
        ) : (
          cover && (
            <Reveal delay={100}>
              <div className="drawing-frame overflow-hidden rounded-xl border border-border shadow-xl">
                <img src={cover.file} alt={cover.alt} className="block aspect-[16/10] w-full object-contain p-4" />
              </div>
            </Reveal>
          )
        )}
      </div>

      <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        {[
          ["Project type", p.buildingType],
          ["Category", p.category],
          ["Software", "software" in p ? (p.software ?? []).join(", ") : "—"],
          ["Documentation", p.drawingsWithheld || !cover ? "Withheld (NDA)" : "Drawings & details below"],
        ].map(([label, value]) => (
          <div key={label} className="bg-card p-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
            <p className="mt-2 text-[15px] font-semibold leading-relaxed">{value}</p>
          </div>
        ))}
      </div>

      {!p.drawingsWithheld && items.length > 0 && (
        <>
          <Ed k="projectPage.drawingsHeading" as="h2" className="mb-7 mt-14 block text-3xl font-bold tracking-tight sm:text-4xl" />
          <DrawingGrid items={items} />
        </>
      )}

      <nav className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2" aria-label="More projects">
        <Link to="/projects/$slug" params={{ slug: prev.slug }} className="group rounded-xl border border-border bg-card p-6 transition hover:border-accent">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">← Previous project</span>
          <span className="mt-2 block font-display text-[22px] font-semibold leading-snug group-hover:text-accent">{prev.title}</span>
        </Link>
        <Link to="/projects/$slug" params={{ slug: next.slug }} className="group rounded-xl border border-border bg-card p-6 text-right transition hover:border-accent">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Next project →</span>
          <span className="mt-2 block font-display text-[22px] font-semibold leading-snug group-hover:text-accent">{next.title}</span>
        </Link>
      </nav>
    </div>
  );
}

function Gallery() {
  usePageMeta("gallery");
  const { c } = useC();
  const [tag, setTag] = useState<string>("all");
  const tags = Array.from(new Set(c.drawings.map((d) => d.tag)));
  const items = c.drawings.map((d, i) => ({ d, i })).filter((x) => tag === "all" || x.d.tag === tag);
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider transition ${
      active
        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
        : "border-border bg-card text-muted-foreground hover:border-accent hover:text-accent"
    }`;
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <PageHead k="gallery">
        <Ed k="gallery.intro" as="p" className="mt-5 block max-w-2xl leading-8 text-muted-foreground" />
      </PageHead>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Drawing filters">
        <button type="button" className={chip(tag === "all")} onClick={() => setTag("all")} aria-pressed={tag === "all"}>
          {c.gallery.filterAll}
        </button>
        {tags.map((t) => (
          <button key={t} type="button" className={chip(tag === t)} onClick={() => setTag(t)} aria-pressed={tag === t}>
            {c.tags[t as keyof typeof c.tags]}
          </button>
        ))}
      </div>
      <div className="mt-7">
        <DrawingGrid items={items} showProject />
      </div>
    </div>
  );
}

function Skills() {
  usePageMeta("skills");
  const { c } = useC();
  const disciplineIcons = [Wind, Droplets, Flame, Calculator];
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <PageHead k="skillsPage">
        <Ed k="skillsPage.intro" as="p" className="mt-5 block max-w-2xl leading-8 text-muted-foreground" />
      </PageHead>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.values(c.tags).map((tag, i) => {
          const Icon = disciplineIcons[i] ?? Layers;
          return (
            <Reveal key={tag} delay={i * 60} className="h-full">
              <div className="flex h-full items-center gap-4 rounded-xl border border-border bg-card p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-semibold">{tag}</span>
              </div>
            </Reveal>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {(["bim", "design"] as const).map((group, groupIndex) => (
          <Reveal key={group} delay={groupIndex * 90} className="h-full">
            <section className="h-full rounded-xl border border-border bg-card p-7 shadow-sm sm:p-8">
              {group === "bim" ? <Box className="h-8 w-8 text-accent" /> : <Calculator className="h-8 w-8 text-primary" />}
              <Ed k={`skillsPage.${group}Heading`} as="h2" className="mt-5 block font-mono text-xs font-semibold uppercase tracking-[0.2em]" />
              <ul className="mt-6 space-y-4 leading-7 text-muted-foreground">
                {c.skillsPage[group].map((_, i) => (
                  <li key={i} className="flex gap-3 border-b border-border/70 pb-4 last:border-b-0 last:pb-0">
                    <Check className="mt-1.5 h-5 w-5 shrink-0 text-primary" />
                    <Ed k={`skillsPage.${group}.${i}`} />
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  usePageMeta("contact");
  const { c } = useC();
  const cards = [
    { label: "contactPage.emailLabel", icon: Mail, href: c.profile.emailHref, value: <Ed k="profile.email" /> },
    { label: "contactPage.phoneLabel", icon: Phone, href: c.profile.phoneHref, value: <Ed k="profile.phone" /> },
    {
      label: "contactPage.linkedinLabel",
      icon: ArrowUpRight,
      href: c.profile.linkedin,
      value: <span>linkedin.com/in/zahrantarek</span>,
      external: true,
    },
    { label: "contactPage.locationLabel", icon: MapPin, value: <Ed k="profile.location" /> },
  ];
  return (
    <div className={`${wrap} py-10 lg:py-14`}>
      <PageHead k="contactPage">
        <Ed k="contactPage.intro" as="p" className="mt-5 block max-w-2xl leading-8 text-muted-foreground" />
      </PageHead>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {cards.map((card, i) => {
          const inner = (
            <>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-accent transition group-hover:bg-primary group-hover:text-primary-foreground">
                <card.icon className="h-5 w-5" />
              </span>
              <span>
                <Ed k={card.label} as="span" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground" />
                <span className="mt-1 block break-all font-semibold">{card.value}</span>
              </span>
            </>
          );
          const className =
            "group flex h-full items-center gap-5 rounded-xl border border-border bg-card p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-xl hover:shadow-accent/10";
          return (
            <Reveal key={card.label} delay={i * 60} className="h-full">
              {card.href ? (
                <a href={card.href} target={card.external ? "_blank" : undefined} rel={card.external ? "noreferrer" : undefined} className={className}>
                  {inner}
                </a>
              ) : (
                <div className={className}>{inner}</div>
              )}
            </Reveal>
          );
        })}
      </div>
      <Reveal>
        <div className="engineering-grid mt-8 flex flex-col items-start justify-between gap-6 rounded-xl border border-border bg-surface p-7 sm:flex-row sm:items-center sm:p-8">
          <div>
            <Ed k="contactPage.ctaHeading" as="h2" className="block text-2xl font-bold tracking-tight" />
            <Ed k="contactPage.ctaText" as="p" className="mt-2 block text-muted-foreground" />
          </div>
          <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className={`${primaryButton} shrink-0`}>
            <Download className="h-4 w-4" />
            <Ed k="contactPage.pdfButton" />
          </a>
        </div>
      </Reveal>
    </div>
  );
}

const rootRoute = createRootRoute({ component: Layout, notFoundComponent: NotFound });
const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Home });
const aboutRoute = createRoute({ getParentRoute: () => rootRoute, path: "/about", component: About });
const projectsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/projects", component: Projects });
const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: "/projects/$slug", component: ProjectDetail });
const galleryRoute = createRoute({ getParentRoute: () => rootRoute, path: "/gallery", component: Gallery });
const skillsRoute = createRoute({ getParentRoute: () => rootRoute, path: "/skills", component: Skills });
const contactRoute = createRoute({ getParentRoute: () => rootRoute, path: "/contact", component: Contact });

const routeTree = rootRoute.addChildren([indexRoute, aboutRoute, projectsRoute, projectRoute, galleryRoute, skillsRoute, contactRoute]);
export const router = createRouter({ routeTree, defaultPreload: "intent", scrollRestoration: true });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
