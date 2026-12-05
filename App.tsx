import { useEffect, useState, type ReactNode } from "react";
import { Link, Outlet, createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { ArrowRight, Download, Mail, Menu, X } from "lucide-react";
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

const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";
const eyebrow = "font-mono text-xs uppercase tracking-widest text-primary";

function Header() {
  const { c } = useC();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className={`${wrap} flex h-16 items-center justify-between`}>
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Ed k="site.brandMark" className="flex h-8 w-8 items-center justify-center border border-primary font-mono text-xs font-semibold tracking-wider text-primary" />
          <span className="leading-tight">
            <Ed k="site.brandName" as="span" className="block text-sm font-semibold tracking-tight" />
            <Ed k="site.brandRole" as="span" className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground" />
          </span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {c.nav.links.map((l, i) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: l.to === "/" }} activeProps={{ className: "text-primary" }} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              <Ed k={`nav.links.${i}.label`} />
            </Link>
          ))}
          <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="inline-flex items-center gap-2 border border-primary bg-primary px-3.5 py-1.5 font-mono text-xs font-medium uppercase tracking-wider text-primary-foreground hover:opacity-90">
            <Download className="h-3.5 w-3.5" />
            <Ed k="nav.pdfButton" />
          </a>
        </nav>
        <button type="button" className="inline-flex items-center justify-center border border-border p-2 md:hidden" aria-label={open ? c.nav.closeMenuLabel : c.nav.openMenuLabel} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border bg-surface px-4 py-4 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-3">
            {c.nav.links.map((l, i) => (
              <Link key={l.to} to={l.to} activeOptions={{ exact: l.to === "/" }} activeProps={{ className: "text-primary" }} className="py-1 text-sm font-medium text-muted-foreground" onClick={() => setOpen(false)}>
                <Ed k={`nav.links.${i}.label`} />
              </Link>
            ))}
            <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="mt-2 inline-flex items-center justify-center gap-2 border border-primary bg-primary px-4 py-2 font-mono text-xs font-medium uppercase tracking-wider text-primary-foreground">
              <Download className="h-3.5 w-3.5" />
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
    <footer className="border-t border-border bg-surface">
      <div className={`${wrap} flex flex-col gap-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between`}>
        <div>
          <Ed k="footer.line1" as="p" className="font-medium text-foreground" />
          <Ed k="footer.line2" as="p" className="font-mono text-xs" />
          <Ed k="footer.note" as="p" className="mt-2 text-xs" />
        </div>
        <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
          <a href={c.profile.emailHref} className="hover:text-foreground"><Ed k="footer.emailLabel" /></a>
          <a href={c.profile.linkedin} target="_blank" rel="noreferrer" className="hover:text-foreground"><Ed k="footer.linkedinLabel" /></a>
          <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="hover:text-foreground"><Ed k="footer.pdfLabel" /></a>
        </div>
      </div>
    </footer>
  );
}

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

function NotFound() {
  usePageMeta("notFound");
  return (
    <div className={`${wrap} py-24 text-center`}>
      <Ed k="notFound.heading" as="h1" className="text-4xl font-bold" />
      <Ed k="notFound.text" as="p" className="mt-3 text-muted-foreground" />
      <Link to="/" className="mt-6 inline-block font-mono text-xs uppercase tracking-wider text-primary hover:underline"><Ed k="notFound.link" /></Link>
    </div>
  );
}

function ProjectCard({ index }: { index: number }) {
  const { c } = useC();
  const p = c.projects[index];
  const cover = c.drawings.find((d) => d.id === p.cover) ?? c.drawings.find((d) => d.project === p.slug)!;
  const n = drawingsOf(c, p.slug).length;
  return (
    <article className="flex flex-col border border-border bg-card">
      <Link to="/projects/$slug" params={{ slug: p.slug }} className="drawing-frame block aspect-[16/10] border-b border-border">
        <img src={cover.file} alt={cover.alt} loading="lazy" className="h-full w-full object-contain p-3" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className={`${eyebrow} tracking-wider`}>{p.category} · {p.buildingType}</p>
        <h3 className="mt-2 text-xl font-semibold"><Ed k={`projects.${index}.title`} /></h3>
        <Ed k={`projects.${index}.summary`} as="p" className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground" />
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="font-mono text-xs text-muted-foreground">{fmt(c.projectsPage.drawingCount, { count: n })}</span>
          <Link to="/projects/$slug" params={{ slug: p.slug }} className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-primary hover:underline">
            <Ed k="projectsPage.projectLink" />
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Home() {
  usePageMeta("home");
  const { c } = useC();
  const n = counts(c);
  return (
    <div>
      <section className="engineering-grid border-b border-border">
        <div className={`${wrap} grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:py-20`}>
          <div className="lg:col-span-6">
            <p className={`${eyebrow} tracking-[0.2em]`}><Ed k="home.eyebrow" /> · <Ed k="profile.location" /></p>
            <Ed k="profile.name" as="h1" className="mt-4 block text-5xl font-bold tracking-tight sm:text-6xl" />
            <p className="mt-3 font-mono text-sm uppercase tracking-wider text-muted-foreground"><Ed k="profile.title" /> · <Ed k="profile.subtitle" /></p>
            <Ed k="profile.intro" as="p" className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/projects" className="inline-flex items-center gap-2 bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"><Ed k="home.primaryButton" /><ArrowRight className="h-4 w-4" /></Link>
              <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="inline-flex items-center gap-2 border border-border bg-surface px-5 py-3 text-sm font-medium hover:border-primary hover:text-primary"><Download className="h-4 w-4" /><Ed k="home.pdfButton" /></a>
              <Link to="/contact" className="inline-flex items-center gap-2 border border-border px-5 py-3 text-sm font-medium text-muted-foreground hover:border-foreground hover:text-foreground"><Mail className="h-4 w-4" /><Ed k="home.contactButton" /></Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="drawing-frame border border-border p-3">
              <img src={c.home.heroImage} alt={c.home.heroAlt} className="block h-auto w-full object-contain" />
            </div>
            <Ed k="home.heroCaption" as="p" className="mt-2 block font-mono text-xs text-muted-foreground" />
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-surface">
        <div className={`${wrap} grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
          {c.home.metrics.map((m, i) => (
            <div key={m.kind} className="p-6 sm:p-8">
              <p className="font-mono text-3xl font-semibold text-primary sm:text-4xl">{n[m.kind]}</p>
              <Ed k={`home.metrics.${i}.label`} as="p" className="mt-2 block text-xs leading-relaxed text-muted-foreground sm:text-sm" />
            </div>
          ))}
        </div>
      </section>

      <section className={`${wrap} py-16`}>
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <Ed k="home.featuredEyebrow" as="p" className={eyebrow} />
            <Ed k="home.featuredHeading" as="h2" className="mt-2 block text-3xl font-bold tracking-tight" />
          </div>
          <Link to="/projects" className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-primary hover:underline">
            <Ed k="home.viewAllLink" vars={{ projects: n.projects }} /><ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {c.projects.slice(0, 4).map((p, i) => <ProjectCard key={p.slug} index={i} />)}
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className={`${wrap} grid gap-8 py-14 lg:grid-cols-2`}>
          <div>
            <Ed k="home.capabilitiesEyebrow" as="p" className={eyebrow} />
            <Ed k="home.capabilitiesHeading" as="h2" className="mt-2 block text-2xl font-bold" />
            <Ed k="home.capabilitiesText" as="p" className="mt-3 text-sm leading-relaxed text-muted-foreground" />
            <Link to="/skills" className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-primary hover:underline"><Ed k="home.skillsLink" /><ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <Ed k="home.bimColumnHeading" as="h3" className="font-mono text-xs uppercase tracking-wider" />
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {c.skillsPage.bim.slice(0, 4).map((_, i) => <li key={i} className="border-l-2 border-primary pl-3"><Ed k={`skillsPage.bim.${i}`} /></li>)}
              </ul>
            </div>
            <div>
              <Ed k="home.designColumnHeading" as="h3" className="font-mono text-xs uppercase tracking-wider" />
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {c.skillsPage.design.slice(0, 4).map((_, i) => <li key={i} className="border-l-2 border-border pl-3"><Ed k={`skillsPage.design.${i}`} /></li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function PageHead({ k, children }: { k: string; children?: ReactNode }) {
  return (
    <div className="border-b border-border pb-6">
      <Ed k={`${k}.eyebrow`} as="p" className={eyebrow} />
      <Ed k={`${k}.heading`} as="h1" className="mt-2 block text-4xl font-bold tracking-tight" />
      {children}
    </div>
  );
}

function About() {
  usePageMeta("about");
  const { c } = useC();
  return (
    <div className={`${wrap} py-14`}>
      <PageHead k="about" />
      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="space-y-4 text-base leading-relaxed text-muted-foreground lg:col-span-2">
          {c.about.paragraphs.map((_, i) => <Ed key={i} k={`about.paragraphs.${i}`} as="p" />)}
        </div>
        <div className="border border-border bg-card p-6">
          <Ed k="about.educationHeading" as="h2" className="font-mono text-xs uppercase tracking-wider text-primary" />
          <Ed k="profile.education" as="p" className="mt-3 text-sm" />
          <Ed k="profile.location" as="p" className="mt-2 font-mono text-xs text-muted-foreground" />
        </div>
      </div>
      <Ed k="about.focusHeading" as="h2" className="mt-14 block text-2xl font-bold" />
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {c.about.focusAreas.map((_, i) => (
          <div key={i} className="border border-border bg-card p-6">
            <Ed k={`about.focusAreas.${i}.title`} as="h3" className="block text-lg font-semibold" />
            <Ed k={`about.focusAreas.${i}.description`} as="p" className="mt-2 text-sm leading-relaxed text-muted-foreground" />
          </div>
        ))}
      </div>
      <div className="mt-14 border border-border bg-surface p-6">
        <Ed k="about.noteHeading" as="h2" className="font-mono text-xs uppercase tracking-wider text-primary" />
        <Ed k="about.noteText" as="p" className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground" />
      </div>
    </div>
  );
}

function Projects() {
  usePageMeta("projects");
  const { c } = useC();
  return (
    <div className={`${wrap} py-14`}>
      <PageHead k="projectsPage"><Ed k="projectsPage.intro" as="p" className="mt-3 block max-w-2xl text-muted-foreground" /></PageHead>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {c.projects.map((p, i) => <ProjectCard key={p.slug} index={i} />)}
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
    const t = `${p.title} | ${c.profile.name}`;
    document.title = t;
    document.querySelector('meta[name="description"]')?.setAttribute("content", p.summary);
  }, [p, c.profile.name]);
  if (!p) {
    return (
      <div className={`${wrap} py-24 text-center`}>
        <Ed k="projectPage.notFoundHeading" as="h1" className="text-3xl font-bold" />
        <Ed k="projectPage.notFoundText" as="p" className="mt-3 text-muted-foreground" />
        <Link to="/projects" className="mt-6 inline-block font-mono text-xs uppercase tracking-wider text-primary hover:underline"><Ed k="projectPage.notFoundLink" /></Link>
      </div>
    );
  }
  const items = drawingsOf(c, slug);
  return (
    <div className={`${wrap} py-14`}>
      <Link to="/projects" className="font-mono text-xs uppercase tracking-wider text-primary hover:underline">← <Ed k="projectPage.backLink" /></Link>
      <p className={`${eyebrow} mt-6 tracking-wider`}>{p.category} · {p.buildingType}</p>
      <Ed k={`projects.${index}.title`} as="h1" className="mt-2 block max-w-4xl text-3xl font-bold tracking-tight sm:text-4xl" />
      <Ed k={`projects.${index}.summary`} as="p" className="mt-4 block max-w-3xl text-base leading-relaxed text-muted-foreground" />
      <dl className="mt-8 grid gap-6 border-y border-border py-6 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-primary"><Ed k={p.verified ? "projectPage.scopeLabel" : "projectPage.scopeLabelUnverified"} /></dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted-foreground"><Ed k={`projects.${index}.scope`} /></dd>
        </div>
        <div>
          <dt className="font-mono text-xs uppercase tracking-wider text-primary"><Ed k="projectPage.systemsLabel" /></dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted-foreground"><Ed k={`projects.${index}.systems`} /></dd>
        </div>
      </dl>
      <Ed k="projectPage.drawingsHeading" as="h2" className="mb-6 mt-10 block text-2xl font-bold" />
      <DrawingGrid items={items} />
    </div>
  );
}

function Gallery() {
  usePageMeta("gallery");
  const { c } = useC();
  const [tag, setTag] = useState<string>("all");
  const tags = Array.from(new Set(c.drawings.map((d) => d.tag)));
  const items = c.drawings.map((d, i) => ({ d, i })).filter((x) => tag === "all" || x.d.tag === tag);
  const countFor = (t: string) => (t === "all" ? c.drawings.length : c.drawings.filter((d) => d.tag === t).length);
  const chip = (active: boolean) => `border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"}`;
  return (
    <div className={`${wrap} py-14`}>
      <PageHead k="gallery"><Ed k="gallery.intro" as="p" className="mt-3 block max-w-2xl text-muted-foreground" /></PageHead>
      <div className="mt-6 flex flex-wrap gap-2" role="group">
        <button type="button" className={chip(tag === "all")} onClick={() => setTag("all")}>{c.gallery.filterAll} ({countFor("all")})</button>
        {tags.map((t) => (
          <button key={t} type="button" className={chip(tag === t)} onClick={() => setTag(t)}>{c.tags[t as keyof typeof c.tags]} ({countFor(t)})</button>
        ))}
      </div>
      <p className="mt-4 font-mono text-xs text-muted-foreground">{fmt(c.gallery.countLabel, { shown: items.length, total: c.drawings.length })}</p>
      <div className="mt-6"><DrawingGrid items={items} showProject /></div>
    </div>
  );
}

function Skills() {
  usePageMeta("skills");
  const { c } = useC();
  return (
    <div className={`${wrap} py-14`}>
      <PageHead k="skillsPage" />
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {(["bim", "design"] as const).map((group) => (
          <div key={group} className="border border-border bg-card p-6">
            <Ed k={`skillsPage.${group}Heading`} as="h2" className="font-mono text-xs uppercase tracking-wider text-primary" />
            <ul className="mt-4 space-y-3 text-sm">
              {c.skillsPage[group].map((_, i) => <li key={i} className="border-l-2 border-primary pl-3"><Ed k={`skillsPage.${group}.${i}`} /></li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  usePageMeta("contact");
  const { c } = useC();
  const row = "flex flex-col gap-1 border-b border-border py-4 sm:flex-row sm:items-center sm:justify-between";
  const label = "font-mono text-xs uppercase tracking-wider text-muted-foreground";
  return (
    <div className={`${wrap} py-14`}>
      <PageHead k="contactPage"><Ed k="contactPage.intro" as="p" className="mt-3 block max-w-2xl text-muted-foreground" /></PageHead>
      <div className="mt-8 max-w-2xl border-t border-border">
        <div className={row}><Ed k="contactPage.emailLabel" className={label} /><a href={c.profile.emailHref} className="text-primary hover:underline"><Ed k="profile.email" /></a></div>
        <div className={row}><Ed k="contactPage.phoneLabel" className={label} /><a href={c.profile.phoneHref} className="text-primary hover:underline"><Ed k="profile.phone" /></a></div>
        <div className={row}><Ed k="contactPage.linkedinLabel" className={label} /><a href={c.profile.linkedin} target="_blank" rel="noreferrer" className="text-primary hover:underline">linkedin.com/in/zahrantarek</a></div>
        <div className={row}><Ed k="contactPage.locationLabel" className={label} /><Ed k="profile.location" /></div>
      </div>
      <a href={c.profile.pdfFile} download={c.profile.pdfDownloadName} className="mt-8 inline-flex items-center gap-2 border border-primary bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"><Download className="h-4 w-4" /><Ed k="contactPage.pdfButton" /></a>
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
  interface Register { router: typeof router }
}
