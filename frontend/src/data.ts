// Read-only catalogue fallback used only if the API is unreachable
// (e.g. frontend deployed before backend). Live data always wins.
export type Roadmap = {
  id: string; slug: string; title: string; overview: string; duration: string;
  topics: string[]; skills: string[]; completed_topics?: string[]; started?: boolean;
};
export type Tool = {
  id: string; name: string; category: string; website: string; pricing: string;
  description: string; rating: number; rating_count: number;
};
export type Job = {
  id: string; company: string; title: string; location: string; work_mode: string;
  experience: string; skills: string[]; description: string; category: string;
  status: string; source: string; verification_status: string;
  application_url?: string | null; last_verified_at?: string | null;
  saved?: boolean; applied?: boolean;
};

const defs: [string, string, string, string[]][] = [
  ["data-analyst", "Data Analyst", "Turn data into decisions with SQL, Excel, Python and dashboards.", ["Excel & statistics basics", "SQL querying", "Python with pandas", "Data visualisation (Power BI/Tableau)", "Business case studies", "Interview preparation"]],
  ["data-engineer", "Data Engineer", "Build pipelines and platforms that move and model data at scale.", ["Python & SQL mastery", "Data modelling", "ETL/ELT pipelines", "Spark & distributed processing", "Airflow orchestration", "Cloud data warehouses"]],
  ["ai-engineer", "AI Engineer", "Build LLM applications, agents and production ML systems.", ["Python & maths foundations", "Machine learning basics", "Deep learning & transformers", "LLM APIs & prompt engineering", "RAG & vector databases", "MLOps & deployment"]],
  ["cloud-engineer", "Cloud Engineer", "Design and run secure, scalable cloud infrastructure.", ["Networking & Linux", "Cloud fundamentals (AWS/Azure/GCP)", "Compute, storage & databases", "IAM & security", "Infrastructure as code", "Cost optimisation"]],
  ["cybersecurity-analyst", "Cybersecurity Analyst", "Defend systems, detect threats and respond to incidents.", ["IT & networking foundations", "Security fundamentals", "Linux & Windows security", "SIEM & log analysis", "Threat detection & response", "Certification preparation"]],
  ["full-stack-developer", "Full Stack Developer", "Ship complete web products, frontend to database.", ["HTML, CSS & JavaScript", "React & TypeScript", "Backend APIs (FastAPI/Node)", "Databases & authentication", "Testing & deployment", "Portfolio projects"]],
  ["devops-engineer", "DevOps Engineer", "Automate delivery, infrastructure and reliability.", ["Linux & scripting", "Git & CI/CD", "Docker & containers", "Kubernetes", "Cloud & infrastructure as code", "Monitoring & observability"]],
  ["automation-engineer", "Automation Engineer", "Automate workflows with code, APIs and AI agents.", ["Python scripting", "APIs & webhooks", "Workflow tools (n8n/Make/Zapier)", "Browser & data automation", "AI agents for operations", "Reliability & monitoring"]],
];

export const fallbackRoadmaps: Roadmap[] = defs.map(([slug, title, overview, topics]) => ({
  id: `roadmap-${slug}`, slug, title, overview, duration: "4–9 months",
  topics, skills: topics.slice(0, 4),
}));

export const fallbackTools: Tool[] = [
  ["ChatGPT", "AI Chatbots", "https://chatgpt.com", "Freemium", "General-purpose AI assistant for writing, coding and analysis."],
  ["Claude", "AI Chatbots", "https://claude.ai", "Freemium", "AI assistant strong at long documents and coding."],
  ["GitHub Copilot", "Coding Assistants", "https://github.com/features/copilot", "Paid", "AI pair programmer inside your editor."],
  ["Cursor", "Coding Assistants", "https://cursor.com", "Freemium", "AI-first code editor."],
  ["Perplexity", "Research", "https://www.perplexity.ai", "Freemium", "Answer engine with cited sources."],
  ["n8n", "Automation", "https://n8n.io", "Freemium", "Workflow automation with AI nodes."],
].map(([name, category, website, pricing, description], i) => ({
  id: `tool-${i + 1}`, name, category, website, pricing, description, rating: 0, rating_count: 0,
}));

export const fallbackJobs: Job[] = [{
  id: "job-sample-1", company: "Sample Company (demo)",
  title: "Data Analyst — SAMPLE LISTING, not a real opening",
  location: "Hyderabad, India", work_mode: "hybrid", experience: "0–2 years",
  skills: ["SQL", "Python", "Excel"], category: "Data Analyst",
  description: "Demonstration row showing the verified-job format. Do not apply.",
  status: "sample", source: "TechVerse Hub sample data",
  verification_status: "sample — not a real opening", application_url: null,
}];
