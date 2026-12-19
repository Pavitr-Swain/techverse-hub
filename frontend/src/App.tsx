import { FormEvent, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import {
  Briefcase, CalendarDays, Code2, GraduationCap, Home, LayoutDashboard,
  MessagesSquare, Moon, Rocket, Search, ShieldCheck, Sparkles, Sun, Wrench,
} from "lucide-react";
import { api, apiOrFallback, token } from "./api";
import { fallbackJobs, fallbackRoadmaps, fallbackTools, Job, Roadmap, Tool } from "./data";

type User = { id: string; name: string; email: string; role: string; headline?: string };
type AnyRow = Record<string, any>;

const FOUNDER = "~ Pavitr Swain · Founder";

function useUser() {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem("tvh_user") || "null"); } catch { return null; }
  });
  const save = (u: User | null, t = "") => {
    setUser(u);
    if (u) { localStorage.setItem("tvh_user", JSON.stringify(u)); localStorage.setItem("tvh_token", t); }
    else { localStorage.removeItem("tvh_user"); localStorage.removeItem("tvh_token"); }
  };
  return { user, save };
}

export default function App() {
  const { user, save } = useUser();
  const [dark, setDark] = useState(() => localStorage.getItem("tvh_theme") === "dark");
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("tvh_theme", dark ? "dark" : "light"); }, [dark]);
  const nav = [
    ["/", "Home", Home], ["/roadmaps", "Roadmaps", GraduationCap],
    ["/ai-tools", "AI Tools", Sparkles], ["/jobs", "Jobs", Briefcase],
    ["/community", "Community", MessagesSquare], ["/projects", "Projects", Rocket],
    ["/resources", "Resources", Code2], ["/events", "Events", CalendarDays],
  ] as const;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-ink/15 bg-paper/95 dark:border-white/10 dark:bg-navy/95">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-serif text-[22px] font-semibold tracking-tight">TechVerse<span className="text-pine dark:text-[#7FC8B4]"> Hub</span></span>
            <span className="hidden text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 xl:inline">Est. India</span>
          </Link>
          <nav className="ml-2 hidden flex-1 gap-1 lg:flex">
            {nav.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} className={({ isActive }) =>
                `flex items-center gap-1.5 px-2.5 py-1.5 text-sm font-medium underline-offset-4 ${isActive ? "text-pine underline decoration-2 dark:text-[#7FC8B4]" : "opacity-75 hover:opacity-100 hover:underline"}`}>
                <Icon size={15} />{label}
              </NavLink>
            ))}
          </nav>
          <button className="btn-ghost !px-2.5" onClick={() => setDark(!dark)} aria-label="Toggle theme">
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {user ? (
            <>
              <Link className="btn-ghost" to="/dashboard"><LayoutDashboard size={15} />{user.name.split(" ")[0]}</Link>
              <button className="btn-ghost" onClick={() => save(null)}>Logout</button>
            </>
          ) : <Link className="btn" to="/login">Join Community</Link>}
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} className="whitespace-nowrap px-2.5 py-1.5 text-sm font-medium opacity-80 hover:opacity-100">{label}</NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/roadmaps" element={<RoadmapsPage />} />
          <Route path="/roadmaps/:slug" element={<RoadmapDetail user={user} />} />
          <Route path="/ai-tools" element={<ToolsPage user={user} />} />
          <Route path="/jobs" element={<JobsPage user={user} />} />
          <Route path="/community" element={<CommunityPage user={user} />} />
          <Route path="/community/:id" element={<DiscussionDetail user={user} />} />
          <Route path="/projects" element={<ProjectsPage user={user} />} />
          <Route path="/resources" element={<ResourcesPage user={user} />} />
          <Route path="/events" element={<EventsPage user={user} />} />
          <Route path="/dashboard" element={<DashboardPage user={user} />} />
          <Route path="/admin" element={<AdminPage user={user} />} />
          <Route path="/login" element={<AuthPage save={save} />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </main>

      <footer className="mt-16 border-t-2 border-ink/70 dark:border-white/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3 md:px-8">
          <div>
            <p className="font-serif text-2xl font-semibold">TechVerse Hub</p>
            <p className="mt-1 text-sm opacity-70">Learn. Build. Connect. Grow.</p>
            <p className="mt-4 text-sm font-semibold">{FOUNDER}</p>
            <p className="mt-1 text-xs opacity-50">Built in India, for India's learners.<br />Last updated December 2026.</p>
          </div>
          <div className="text-sm">
            <p className="eyebrow mb-3">Explore</p>
            <div className="grid gap-1 opacity-80">
              <Link to="/roadmaps">Learning Roadmaps</Link><Link to="/ai-tools">AI Tools Hub</Link>
              <Link to="/jobs">Job Board</Link><Link to="/community">Community</Link>
              <Link to="/about">About & Founder</Link>
            </div>
          </div>
          <Newsletter />
        </div>
      </footer>
    </div>
  );
}

function Newsletter() {
  const [msg, setMsg] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    try { await api("/newsletter", { method: "POST", body: JSON.stringify({ email }) }); setMsg("Subscribed. Welcome to TechVerse!"); }
    catch (err) { setMsg((err as Error).message); }
  };
  return (
    <form onSubmit={submit} className="text-sm">
      <p className="eyebrow mb-3">The Sunday Letter</p>
      <div className="flex gap-2">
        <input className="input" name="email" type="email" required placeholder="you@example.com" />
        <button className="btn">Subscribe</button>
      </div>
      {msg && <p className="mt-2 opacity-80">{msg}</p>}
    </form>
  );
}

function Section({ title, children, index }: { title: string; children: React.ReactNode; index?: string }) {
  return (
    <section className="mt-16">
      <div className="mb-6 flex items-baseline gap-4 border-t border-ink/20 pt-5 dark:border-white/20">
        {index && <span className="font-serif text-sm italic text-pine dark:text-[#7FC8B4]">{index}</span>}
        <h2 className="text-3xl font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function HomePage() {
  const [tools, setTools] = useState<Tool[]>(fallbackTools);
  const [jobs, setJobs] = useState<Job[]>(fallbackJobs);
  useEffect(() => {
    apiOrFallback("/ai-tools", fallbackTools).then(setTools);
    apiOrFallback("/jobs", fallbackJobs).then(setJobs);
  }, []);
  return (
    <>
      <div className="border-b-2 border-ink/70 pb-12 pt-6 dark:border-white/40 md:pt-10">
        <p className="eyebrow">A community for India's tech learners — Learn · Build · Connect · Grow</p>
        <h1 className="mt-5 max-w-4xl text-5xl font-semibold leading-[1.05] md:text-7xl">
          Learn the skills.<br />Build the proof.<br /><span className="italic text-pine dark:text-[#7FC8B4]">Grow together.</span>
        </h1>
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-xl text-lg leading-relaxed opacity-80">
            Roadmaps with real projects, an honest AI tools directory, verified jobs —
            no fake listings, ever — and a community of students and engineers
            learning in public.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn" to="/roadmaps">Start a roadmap →</Link>
            <Link className="btn-ghost" to="/login">Join the community</Link>
          </div>
        </div>
        <p className="mt-10 flex flex-wrap gap-x-8 gap-y-1 border-t border-ink/15 pt-4 text-sm dark:border-white/15">
          <span><b className="font-serif text-base">8</b> career roadmaps</span>
          <span><b className="font-serif text-base">Verified-only</b> job board</span>
          <span><b className="font-serif text-base">Free</b> to learn</span>
          <span className="ml-auto font-semibold">{FOUNDER}</span>
        </p>
      </div>

      <Section title="Learning paths" index="01">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {fallbackRoadmaps.map((r) => (
            <Link key={r.slug} to={`/roadmaps/${r.slug}`} className="card transition hover:-translate-y-0.5 hover:border-pine/60">
              <GraduationCap className="text-electric" />
              <h3 className="mt-2 font-bold">{r.title}</h3>
              <p className="mt-1 text-sm opacity-70">{r.overview}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section title="AI tools, honestly reviewed" index="02">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.slice(0, 6).map((t) => <ToolCard key={t.id} tool={t} />)}
        </div>
      </Section>

      <Section title="Verified opportunities" index="03">
        <p className="mb-3 flex items-center gap-2 text-sm opacity-75">
          <ShieldCheck size={16} className="text-emerald-500" />
          Verified-only board. Sample rows are clearly labelled — no fake openings, ever.
        </p>
        <div className="grid gap-4 md:grid-cols-2">{jobs.slice(0, 4).map((j) => <JobCard key={j.id} job={j} />)}</div>
      </Section>

      <div className="mt-20 border-y-2 border-ink/70 py-12 text-center dark:border-white/40">
        <p className="eyebrow">Begin today</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-4xl font-semibold">Your next opportunity starts with learning.</h2>
        <Link to="/roadmaps" className="btn mt-6">Start a roadmap →</Link>
        <p className="mt-4 text-sm opacity-60">{FOUNDER}</p>
      </div>
    </>
  );
}

function RoadmapsPage() {
  const [rows, setRows] = useState<Roadmap[]>(fallbackRoadmaps);
  useEffect(() => { apiOrFallback("/roadmaps", fallbackRoadmaps).then(setRows); }, []);
  return (
    <>
      <h1 className="text-3xl font-semibold">Learning Roadmaps</h1>
      <p className="mt-1 opacity-70">Beginner to advanced, with projects and interview preparation.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((r) => {
          const done = r.completed_topics?.length || 0;
          const pct = Math.round((done / r.topics.length) * 100);
          return (
            <Link key={r.slug} to={`/roadmaps/${r.slug}`} className="card hover:border-pine/60">
              <h3 className="font-bold">{r.title}</h3>
              <p className="mt-1 text-sm opacity-70">{r.overview}</p>
              <p className="mt-3 text-xs opacity-60">Estimated: {r.duration}</p>
              <div className="mt-2 h-2 rounded-full bg-ink/10 dark:bg-white/10">
                <div className="h-2 rounded-full bg-electric" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-1 text-xs opacity-60">{pct}% complete</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}

function RoadmapDetail({ user }: { user: User | null }) {
  const { slug } = useParams();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(
    fallbackRoadmaps.find((r) => r.slug === slug) || null);
  const [done, setDone] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem(`tvh_progress_${slug}`) || "[]"));
  const [msg, setMsg] = useState("");
  useEffect(() => {
    apiOrFallback<Roadmap[]>(`/roadmaps`, fallbackRoadmaps).then((rows) => {
      const found = rows.find((r) => r.slug === slug);
      if (found) { setRoadmap(found); if (found.completed_topics) setDone(found.completed_topics); }
    });
  }, [slug]);
  if (!roadmap) return <p>Roadmap not found.</p>;
  const toggle = async (topic: string) => {
    const next = done.includes(topic) ? done.filter((t) => t !== topic) : [...done, topic];
    setDone(next);
    localStorage.setItem(`tvh_progress_${slug}`, JSON.stringify(next));
    if (user) {
      try {
        await api(`/roadmaps/${roadmap.id}/start`, { method: "POST" });
        await api(`/roadmaps/${roadmap.id}/topics/${encodeURIComponent(topic)}/toggle`, { method: "POST" });
      } catch (err) { setMsg((err as Error).message); }
    }
  };
  const pct = Math.round((done.length / roadmap.topics.length) * 100);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">{roadmap.title} Roadmap</h1>
      <p className="mt-2 opacity-75">{roadmap.overview}</p>
      <p className="mt-2 text-sm opacity-60">Estimated duration: {roadmap.duration} · {pct}% complete</p>
      <div className="mt-3 h-3 rounded-full bg-ink/10 dark:bg-white/10">
        <div className="h-3 rounded-full bg-electric transition-all" style={{ width: `${pct}%` }} />
      </div>
      {!user && <p className="mt-3 text-sm opacity-70">Progress is saved on this device. <Link className="text-electric underline" to="/login">Log in</Link> to sync it to your account.</p>}
      {msg && <p className="mt-2 text-sm text-red-500">{msg}</p>}
      <div className="mt-6 grid gap-3">
        {roadmap.topics.map((topic, i) => (
          <label key={topic} className="card flex cursor-pointer items-center gap-3 !p-4">
            <input type="checkbox" checked={done.includes(topic)} onChange={() => toggle(topic)} className="h-5 w-5 accent-[#0E5A4C]" />
            <span className={done.includes(topic) ? "line-through opacity-60" : ""}>
              <span className="mr-2 text-xs font-bold text-electric">STEP {i + 1}</span>{topic}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

function ToolCard({ tool, user }: { tool: Tool; user?: User | null }) {
  const [rating, setRating] = useState(tool.rating);
  const rate = async (value: number) => {
    if (!user) return;
    try {
      const updated = await api<Tool>(`/ai-tools/${tool.id}/rate`,
        { method: "POST", body: JSON.stringify({ rating: value }) });
      setRating(updated.rating);
    } catch { /* keep displayed rating */ }
  };
  return (
    <div className="card">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold">{tool.name}</h3><span className="chip">{tool.pricing}</span>
      </div>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-electric">{tool.category}</p>
      <p className="mt-2 text-sm opacity-75">{tool.description}</p>
      <div className="mt-3 flex items-center justify-between">
        <a className="text-sm font-semibold text-electric underline" href={tool.website} target="_blank" rel="noreferrer">Official website</a>
        <span className="text-sm opacity-70">★ {rating || "—"}</span>
      </div>
      {user && (
        <div className="mt-2 flex gap-1" aria-label="Rate this tool">
          {[1, 2, 3, 4, 5].map((v) => (
            <button key={v} onClick={() => rate(v)} className="text-lg opacity-60 hover:opacity-100">★</button>
          ))}
        </div>
      )}
    </div>
  );
}

function ToolsPage({ user }: { user: User | null }) {
  const [tools, setTools] = useState<Tool[]>(fallbackTools);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  useEffect(() => { apiOrFallback("/ai-tools", fallbackTools).then(setTools); }, []);
  const categories = [...new Set(tools.map((t) => t.category))];
  const visible = tools.filter((t) =>
    (!q || (t.name + t.description).toLowerCase().includes(q.toLowerCase())) &&
    (!category || t.category === category));
  return (
    <>
      <h1 className="text-3xl font-semibold">AI Tools Hub</h1>
      <div className="mt-5 flex flex-wrap gap-3">
        <label className="relative min-w-64 flex-1">
          <Search className="absolute left-3 top-2.5 opacity-50" size={16} />
          <input className="input !pl-9" placeholder="Search AI tools…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((t) => <ToolCard key={t.id} tool={t} user={user} />)}
      </div>
      <Section title="AI Automation Playground">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["Automated email workflows", "AI-powered research assistants", "Resume screening workflows",
            "Data processing automation", "Social media content automation", "AI agents for business operations"]
            .map((name) => (
              <div key={name} className="card"><Wrench className="text-violet2" /><h3 className="mt-2 font-bold">{name}</h3>
                <p className="mt-1 text-sm opacity-70">Practical use-case guide. External integrations are connected only with your own API keys.</p></div>
            ))}
        </div>
      </Section>
    </>
  );
}

function JobCard({ job, user }: { job: Job; user?: User | null }) {
  const [state, setState] = useState({ saved: !!job.saved, applied: !!job.applied });
  const act = async (field: "save" | "applied") => {
    if (!user) return;
    try {
      const res = await api<AnyRow>(`/jobs/${job.id}/${field}`, { method: "POST" });
      setState({ saved: !!res.saved, applied: !!res.applied });
    } catch { /* ignore */ }
  };
  return (
    <div className="card">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-bold">{job.title}</h3>
        {job.status === "sample" && <span className="chip !bg-amber-100 !text-amber-700">SAMPLE</span>}
        {job.status === "published" && <span className="chip !bg-emerald-100 !text-emerald-700">VERIFIED</span>}
      </div>
      <p className="mt-1 text-sm opacity-75">{job.company} · {job.location} · {job.work_mode} · {job.experience}</p>
      <p className="mt-2 text-sm opacity-75">{job.description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">{job.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
      <p className="mt-3 text-xs opacity-60">
        Source: {job.source} · {job.verification_status}
        {job.last_verified_at ? ` · Last verified ${new Date(job.last_verified_at).toLocaleDateString()}` : ""}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {job.application_url && job.status === "published" && (
          <a className="btn" href={job.application_url} target="_blank" rel="noreferrer">Apply on official site</a>
        )}
        {user && <>
          <button className="btn-ghost" onClick={() => act("save")}>{state.saved ? "Saved ✓" : "Save job"}</button>
          <button className="btn-ghost" onClick={() => act("applied")}>{state.applied ? "Applied ✓" : "Mark applied"}</button>
        </>}
      </div>
    </div>
  );
}

function JobsPage({ user }: { user: User | null }) {
  const [jobs, setJobs] = useState<Job[]>(fallbackJobs);
  const [q, setQ] = useState("");
  const [mode, setMode] = useState("");
  const [msg, setMsg] = useState("");
  useEffect(() => { apiOrFallback("/jobs", fallbackJobs).then(setJobs); }, []);
  const visible = jobs.filter((j) =>
    (!q || (j.title + j.company + j.skills.join(" ")).toLowerCase().includes(q.toLowerCase())) &&
    (!mode || j.work_mode === mode));
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/jobs", { method: "POST", body: JSON.stringify({
        company: f.get("company"), title: f.get("title"), location: f.get("location"),
        work_mode: f.get("work_mode"), experience: f.get("experience"),
        skills: String(f.get("skills") || "").split(",").map((s) => s.trim()).filter(Boolean),
        description: f.get("description"), application_url: f.get("application_url"),
        source: f.get("source"), category: f.get("category"),
      }) });
      setMsg("Submitted. It will appear publicly only after admin verification.");
      e.currentTarget.reset();
    } catch (err) { setMsg((err as Error).message); }
  };
  return (
    <>
      <h1 className="text-3xl font-semibold">Job & Internship Board</h1>
      <p className="mt-1 opacity-70">Verified-only. We never fabricate openings or application links.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <input className="input min-w-64 flex-1" placeholder="Search title, company or skill…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input !w-auto" value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="">Any work mode</option><option>remote</option><option>hybrid</option><option>office</option>
        </select>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {visible.map((j) => <JobCard key={j.id} job={j} user={user} />)}
      </div>
      {user && (
        <form onSubmit={submit} className="card mt-10 grid gap-3 md:grid-cols-2">
          <h2 className="text-xl font-semibold md:col-span-2">Submit a job for verification</h2>
          {["company", "title", "location", "experience", "skills", "application_url", "source", "category"].map((name) => (
            <input key={name} className="input" name={name} required placeholder={name.replace("_", " ")} />
          ))}
          <select className="input" name="work_mode"><option>remote</option><option>hybrid</option><option>office</option></select>
          <textarea className="input md:col-span-2" name="description" required minLength={20} placeholder="Job description" />
          <button className="btn w-fit">Submit for admin verification</button>
          {msg && <p className="text-sm md:col-span-2">{msg}</p>}
        </form>
      )}
    </>
  );
}

function CommunityPage({ user }: { user: User | null }) {
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => apiOrFallback<AnyRow[]>("/discussions", []).then(setRows);
  useEffect(() => { load(); }, []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/discussions", { method: "POST", body: JSON.stringify({
        title: f.get("title"), body: f.get("body"), category: f.get("category") }) });
      e.currentTarget.reset(); load();
    } catch (err) { setMsg((err as Error).message); }
  };
  return (
    <>
      <h1 className="text-3xl font-semibold">Community Discussions</h1>
      {user ? (
        <form onSubmit={submit} className="card mt-6 grid gap-3">
          <input className="input" name="title" required minLength={5} placeholder="Ask a question or share what you learned" />
          <textarea className="input" name="body" required minLength={10} placeholder="Details…" />
          <div className="flex gap-3">
            <select className="input !w-auto" name="category">
              {["Data Engineering", "Data Analytics", "Artificial Intelligence", "Cloud", "Programming",
                "Cybersecurity", "Career Advice", "Interview Preparation", "General Technology"]
                .map((c) => <option key={c}>{c}</option>)}
            </select>
            <button className="btn">Post discussion</button>
          </div>
          {msg && <p className="text-sm text-red-500">{msg}</p>}
        </form>
      ) : <p className="mt-3 opacity-70"><Link className="text-electric underline" to="/login">Log in</Link> to join the discussion.</p>}
      <div className="mt-6 grid gap-4">
        {rows.map((d) => (
          <Link key={d.id} to={`/community/${d.id}`} className="card hover:border-pine/60">
            <span className="chip">{d.category}</span>
            {d.is_sample && <span className="chip ml-2 !bg-amber-100 !text-amber-700">SAMPLE</span>}
            <h3 className="mt-2 font-bold">{d.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm opacity-70">{d.body}</p>
            <p className="mt-2 text-xs opacity-60">{d.author_name} · ♥ {d.likes || 0} · {d.comment_count || 0} comments</p>
          </Link>
        ))}
        {!rows.length && <p className="opacity-70">No discussions yet — start the first one.</p>}
      </div>
    </>
  );
}

function DiscussionDetail({ user }: { user: User | null }) {
  const { id } = useParams();
  const [row, setRow] = useState<AnyRow | null>(null);
  const load = () => api<AnyRow>(`/discussions/${id}`).then(setRow).catch(() => setRow(null));
  useEffect(() => { load(); }, [id]);
  if (!row) return <p>Loading discussion…</p>;
  const comment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = new FormData(e.currentTarget).get("body");
    await api(`/comments?discussion_id=${id}`, { method: "POST", body: JSON.stringify({ body }) });
    e.currentTarget.reset(); load();
  };
  return (
    <div className="mx-auto max-w-3xl">
      <span className="chip">{row.category}</span>
      <h1 className="mt-3 text-3xl font-semibold">{row.title}</h1>
      <p className="mt-1 text-sm opacity-60">by {row.author_name}</p>
      <p className="mt-4 whitespace-pre-wrap">{row.body}</p>
      {user && <button className="btn-ghost mt-4" onClick={async () => {
        await api(`/discussions/${id}/like`, { method: "POST" }); load();
      }}>♥ Like ({row.likes || 0})</button>}
      <h2 className="mt-8 text-xl font-semibold">Comments</h2>
      <div className="mt-3 grid gap-3">
        {(row.comments || []).map((c: AnyRow) => (
          <div key={c.id} className="card !p-4"><p className="text-sm font-bold">{c.author_name}</p><p className="mt-1">{c.body}</p></div>
        ))}
      </div>
      {user && (
        <form onSubmit={comment} className="mt-4 flex gap-2">
          <input className="input" name="body" required minLength={2} placeholder="Write a helpful comment…" />
          <button className="btn">Comment</button>
        </form>
      )}
    </div>
  );
}

function ProjectsPage({ user }: { user: User | null }) {
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => apiOrFallback<AnyRow[]>("/projects", []).then(setRows);
  useEffect(() => { load(); }, []);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/projects", { method: "POST", body: JSON.stringify({
        title: f.get("title"), description: f.get("description"),
        tech_stack: String(f.get("tech_stack") || "").split(",").map((s) => s.trim()).filter(Boolean),
        github_url: f.get("github_url") || null, live_url: f.get("live_url") || null,
        category: f.get("category"),
      }) });
      setMsg("Project submitted for admin approval."); e.currentTarget.reset();
    } catch (err) { setMsg((err as Error).message); }
  };
  return (
    <>
      <h1 className="text-3xl font-semibold">Project Showcase</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((p) => (
          <div key={p.id} className="card">
            <span className="chip">{p.category}</span>
            {p.is_sample && <span className="chip ml-2 !bg-amber-100 !text-amber-700">SAMPLE</span>}
            <h3 className="mt-2 font-bold">{p.title}</h3>
            <p className="mt-1 text-sm opacity-70">{p.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{(p.tech_stack || []).map((s: string) => <span key={s} className="chip">{s}</span>)}</div>
            <p className="mt-3 text-xs opacity-60">by {p.author_name}</p>
            <div className="mt-2 flex gap-3 text-sm font-semibold text-electric">
              {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer">GitHub</a>}
              {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer">Live demo</a>}
            </div>
          </div>
        ))}
      </div>
      {user && (
        <form onSubmit={submit} className="card mt-10 grid gap-3 md:grid-cols-2">
          <h2 className="text-xl font-semibold md:col-span-2">Showcase your project</h2>
          <input className="input" name="title" required placeholder="Project title" />
          <input className="input" name="tech_stack" placeholder="Tech stack, comma separated" />
          <input className="input" name="github_url" placeholder="GitHub repository URL" />
          <input className="input" name="live_url" placeholder="Live project URL" />
          <select className="input" name="category">
            {["Data Engineering", "Data Analytics", "AI/ML", "Web Development", "Cloud", "Automation", "Cybersecurity"]
              .map((c) => <option key={c}>{c}</option>)}
          </select>
          <textarea className="input md:col-span-2" name="description" required minLength={20} placeholder="What did you build and learn?" />
          <button className="btn w-fit">Submit for approval</button>
          {msg && <p className="text-sm md:col-span-2">{msg}</p>}
        </form>
      )}
    </>
  );
}

function ResourcesPage({ user }: { user: User | null }) {
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [q, setQ] = useState("");
  useEffect(() => { apiOrFallback<AnyRow[]>("/resources", []).then(setRows); }, []);
  const visible = rows.filter((r) => !q || (r.title + r.type).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1 className="text-3xl font-semibold">Learning Resources</h1>
      <input className="input mt-5 max-w-xl" placeholder="Search resources…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((r) => (
          <div key={r.id} className="card">
            <span className="chip">{r.type}</span>
            <h3 className="mt-2 font-bold">{r.title}</h3>
            <p className="mt-1 text-sm opacity-70">{r.description}</p>
            <div className="mt-3 flex gap-2">
              <a className="btn" href={r.url} target="_blank" rel="noreferrer">Open resource</a>
              {user && <button className="btn-ghost" onClick={() => api(`/resources/${r.id}/bookmark`, { method: "POST" })}>Bookmark</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function EventsPage({ user }: { user: User | null }) {
  const [rows, setRows] = useState<AnyRow[]>([]);
  const load = () => apiOrFallback<AnyRow[]>("/events", []).then(setRows);
  useEffect(() => { load(); }, []);
  return (
    <>
      <h1 className="text-3xl font-semibold">Events & Webinars</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {rows.map((ev) => (
          <div key={ev.id} className="card">
            {ev.is_sample && <span className="chip !bg-amber-100 !text-amber-700">SAMPLE</span>}
            <h3 className="mt-2 font-bold">{ev.title}</h3>
            <p className="mt-1 text-sm opacity-70">{ev.description}</p>
            <p className="mt-2 text-sm opacity-60">{ev.location}{ev.starts_at ? ` · ${new Date(ev.starts_at).toLocaleString()}` : ""} · {ev.rsvp_count || 0} going</p>
            {user && <button className="btn mt-3" onClick={async () => {
              await api(`/events/${ev.id}/rsvp`, { method: "POST" }); load();
            }}>RSVP</button>}
          </div>
        ))}
      </div>
    </>
  );
}

function DashboardPage({ user }: { user: User | null }) {
  const [notes, setNotes] = useState<AnyRow[]>([]);
  useEffect(() => { if (user) apiOrFallback<AnyRow[]>("/notifications", []).then(setNotes); }, [user]);
  if (!user) return <p>Please <Link className="text-electric underline" to="/login">log in</Link> to see your dashboard.</p>;
  return (
    <>
      <h1 className="text-3xl font-semibold">Welcome back, {user.name.split(" ")[0]} </h1>
      <p className="mt-1 opacity-70">{user.headline || "Keep learning, building and connecting."} · Role: {user.role}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["My Learning", "/roadmaps"], ["Saved Jobs", "/jobs"], ["Community", "/community"], ["My Projects", "/projects"]]
          .map(([label, to]) => <Link key={to} to={to} className="card font-bold hover:border-pine/60">{label} →</Link>)}
      </div>
      {user.role === "admin" && <Link className="btn mt-6" to="/admin">Open Admin Dashboard</Link>}
      <Section title="Notifications">
        <div className="grid gap-3">
          {notes.map((n) => <div key={n.id} className="card !p-4"><p className="font-bold">{n.title}</p><p className="text-sm opacity-70">{n.body}</p></div>)}
          {!notes.length && <p className="opacity-70">No notifications yet.</p>}
        </div>
      </Section>
    </>
  );
}

function AdminPage({ user }: { user: User | null }) {
  const [data, setData] = useState<AnyRow | null>(null);
  const [error, setError] = useState("");
  const load = () => api<AnyRow>("/admin/dashboard").then(setData).catch((e) => setError(e.message));
  useEffect(() => { if (user) load(); }, [user]);
  if (!user) return <p>Log in with an admin account.</p>;
  if (error) return <div className="card"><h1 className="text-2xl font-semibold">Admin</h1>
    <p className="mt-2 opacity-75">{error}. Create the first admin by setting ADMIN_EMAIL and ADMIN_PASSWORD in the backend environment, then restart the API.</p></div>;
  if (!data) return <p>Loading admin dashboard…</p>;
  return (
    <>
      <h1 className="text-3xl font-semibold">Admin Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(data.metrics).map(([key, value]) => (
          <div key={key} className="card"><p className="text-3xl font-semibold">{String(value)}</p>
            <p className="mt-1 text-sm capitalize opacity-60">{key.replaceAll("_", " ")}</p></div>
        ))}
      </div>
      <Section title="Pending project approvals">
        <div className="grid gap-3">
          {data.pending_projects.map((p: AnyRow) => (
            <div key={p.id} className="card flex flex-wrap items-center justify-between gap-3">
              <span><b>{p.title}</b> · {p.author_name}</span>
              <button className="btn" onClick={async () => {
                await api(`/projects/${p.id}/approve`, { method: "POST" }); load();
              }}>Approve</button>
            </div>
          ))}
          {!data.pending_projects.length && <p className="opacity-70">Nothing pending.</p>}
        </div>
      </Section>
      <Section title="Pending job verification">
        <div className="grid gap-3">
          {data.pending_jobs.map((j: AnyRow) => (
            <div key={j.id} className="card flex flex-wrap items-center justify-between gap-3">
              <span><b>{j.title}</b> · {j.company} · source: {j.source}</span>
              <button className="btn" onClick={async () => {
                await api(`/jobs/${j.id}/verify`, { method: "POST" }); load();
              }}>Verify & publish</button>
            </div>
          ))}
          {!data.pending_jobs.length && <p className="opacity-70">Nothing pending.</p>}
        </div>
      </Section>
      <Section title="Moderation reports">
        <div className="grid gap-3">
          {data.reports.map((r: AnyRow) => (
            <div key={r.id} className="card flex flex-wrap items-center justify-between gap-3">
              <span>{r.target_type}: {r.reason} · {r.status}</span>
              {r.status === "open" && <button className="btn-ghost" onClick={async () => {
                await api(`/admin/reports/${r.id}/resolve`, { method: "POST" }); load();
              }}>Resolve</button>}
            </div>
          ))}
          {!data.reports.length && <p className="opacity-70">No reports.</p>}
        </div>
      </Section>
    </>
  );
}

function AuthPage({ save }: { save: (u: User | null, t?: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const res = await api<{ access_token: string; user: User }>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({
          name: f.get("name"), email: f.get("email"), password: f.get("password"),
          headline: f.get("headline") || "",
        }),
      });
      save(res.user, res.access_token);
      navigate("/dashboard");
    } catch (err) { setError((err as Error).message); }
  };
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold">{mode === "register" ? "Join TechVerse Hub" : "Welcome back"}</h1>
      <form onSubmit={submit} className="card mt-6 grid gap-3">
        {mode === "register" && <>
          <input className="input" name="name" required placeholder="Full name" />
          <input className="input" name="headline" placeholder="Headline, e.g. Aspiring Data Engineer" />
        </>}
        <input className="input" name="email" type="email" required placeholder="Email" />
        <input className="input" name="password" type="password" required minLength={8} placeholder="Password (min 8 characters)" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="btn justify-center">{mode === "register" ? "Create account" : "Log in"}</button>
        <button type="button" className="text-sm text-electric underline"
          onClick={() => setMode(mode === "register" ? "login" : "register")}>
          {mode === "register" ? "Already have an account? Log in" : "New here? Create an account"}
        </button>
      </form>
      <p className="mt-3 text-center text-xs opacity-60">Google OAuth activates once GOOGLE_CLIENT_ID/SECRET are configured on the backend.</p>
    </div>
  );
}

function AboutPage() {
  const [msg, setMsg] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      await api("/contact", { method: "POST", body: JSON.stringify({
        name: f.get("name"), email: f.get("email"), message: f.get("message") }) });
      setMsg("Message received. Thank you!"); e.currentTarget.reset();
    } catch (err) { setMsg((err as Error).message); }
  };
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-semibold">About TechVerse Hub</h1>
      <p className="mt-3 opacity-80">
        TechVerse Hub is an accessible technology ecosystem where students, freshers,
        working professionals and enthusiasts learn skills, discover opportunities,
        explore AI tools, build projects and connect with the community.
      </p>
      <div className="card mt-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-electric">Founder</p>
        <h2 className="mt-1 text-2xl font-semibold">{FOUNDER}</h2>
        <p className="mt-2 opacity-75">
          Building TechVerse Hub so India's learners have one trusted place to learn,
          build, connect and grow.
        </p>
      </div>
      <form onSubmit={submit} className="card mt-8 grid gap-3">
        <h2 className="text-xl font-semibold">Contact us</h2>
        <input className="input" name="name" required placeholder="Your name" />
        <input className="input" name="email" type="email" required placeholder="Email" />
        <textarea className="input" name="message" required minLength={10} placeholder="Message" />
        <button className="btn w-fit">Send message</button>
        {msg && <p className="text-sm">{msg}</p>}
      </form>
    </div>
  );
}
