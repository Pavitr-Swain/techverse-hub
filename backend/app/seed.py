"""Seed catalogue. Sample/community content is explicitly labelled.

Jobs: NO fabricated openings. Sample rows have status='sample',
verification_status='sample — not a real opening' and no application URL.
Real jobs enter only through admin-verified submissions.
"""

ROADMAP_DEFS = [
    ("data-analyst", "Data Analyst", "Turn data into decisions with SQL, Excel, Python and dashboards.", "4–6 months",
     ["Excel & statistics basics", "SQL querying", "Python with pandas", "Data visualisation (Power BI/Tableau)", "Business case studies", "Interview preparation"]),
    ("data-engineer", "Data Engineer", "Build pipelines and platforms that move and model data at scale.", "6–9 months",
     ["Python & SQL mastery", "Data modelling", "ETL/ELT pipelines", "Spark & distributed processing", "Airflow orchestration", "Cloud data warehouses"]),
    ("ai-engineer", "AI Engineer", "Build LLM applications, agents and production ML systems.", "6–9 months",
     ["Python & maths foundations", "Machine learning basics", "Deep learning & transformers", "LLM APIs & prompt engineering", "RAG & vector databases", "MLOps & deployment"]),
    ("cloud-engineer", "Cloud Engineer", "Design and run secure, scalable cloud infrastructure.", "5–8 months",
     ["Networking & Linux", "Cloud fundamentals (AWS/Azure/GCP)", "Compute, storage & databases", "IAM & security", "Infrastructure as code", "Cost optimisation"]),
    ("cybersecurity-analyst", "Cybersecurity Analyst", "Defend systems, detect threats and respond to incidents.", "6–9 months",
     ["IT & networking foundations", "Security fundamentals", "Linux & Windows security", "SIEM & log analysis", "Threat detection & response", "Certification preparation"]),
    ("full-stack-developer", "Full Stack Developer", "Ship complete web products, frontend to database.", "6–9 months",
     ["HTML, CSS & JavaScript", "React & TypeScript", "Backend APIs (FastAPI/Node)", "Databases & authentication", "Testing & deployment", "Portfolio projects"]),
    ("devops-engineer", "DevOps Engineer", "Automate delivery, infrastructure and reliability.", "6–8 months",
     ["Linux & scripting", "Git & CI/CD", "Docker & containers", "Kubernetes", "Cloud & infrastructure as code", "Monitoring & observability"]),
    ("automation-engineer", "Automation Engineer", "Automate workflows with code, APIs and AI agents.", "4–7 months",
     ["Python scripting", "APIs & webhooks", "Workflow tools (n8n/Make/Zapier)", "Browser & data automation", "AI agents for operations", "Reliability & monitoring"]),
]

AI_TOOLS = [
    ("ChatGPT", "AI Chatbots", "https://chatgpt.com", "Freemium", "General-purpose AI assistant for writing, coding and analysis."),
    ("Claude", "AI Chatbots", "https://claude.ai", "Freemium", "AI assistant strong at long documents and coding."),
    ("GitHub Copilot", "Coding Assistants", "https://github.com/features/copilot", "Paid", "AI pair programmer inside your editor."),
    ("Cursor", "Coding Assistants", "https://cursor.com", "Freemium", "AI-first code editor."),
    ("Perplexity", "Research", "https://www.perplexity.ai", "Freemium", "Answer engine with cited sources."),
    ("Midjourney", "Image Generation", "https://www.midjourney.com", "Paid", "High-quality AI image generation."),
    ("Runway", "Video Generation", "https://runwayml.com", "Freemium", "AI video generation and editing."),
    ("ElevenLabs", "Voice and Audio", "https://elevenlabs.io", "Freemium", "Realistic AI voice generation."),
    ("n8n", "Automation", "https://n8n.io", "Freemium", "Workflow automation with AI nodes."),
    ("Notion AI", "Productivity", "https://www.notion.com/product/ai", "Paid", "AI writing and Q&A inside Notion."),
    ("LangChain", "AI Agents", "https://www.langchain.com", "Free", "Framework for building LLM applications and agents."),
    ("Hugging Face", "Data Analytics", "https://huggingface.co", "Freemium", "Models, datasets and ML community hub."),
]

RESOURCES = [
    ("Python official tutorial", "Python Practice", "https://docs.python.org/3/tutorial/"),
    ("SQLBolt interactive SQL lessons", "SQL Practice", "https://sqlbolt.com"),
    ("MDN Web Docs", "Cheat Sheets", "https://developer.mozilla.org"),
    ("AWS Skill Builder", "Cloud Computing Guides", "https://skillbuilder.aws"),
    ("Google Machine Learning Crash Course", "AI Learning Resources", "https://developers.google.com/machine-learning/crash-course"),
    ("FastAPI documentation", "Project Guides", "https://fastapi.tiangolo.com"),
    ("React documentation", "Project Guides", "https://react.dev"),
    ("MongoDB University", "Data Engineering Notes", "https://learn.mongodb.com"),
]


def seed_data() -> dict:
    roadmaps = []
    for slug, title, overview, duration, topics in ROADMAP_DEFS:
        roadmaps.append({
            "id": f"roadmap-{slug}", "slug": slug, "title": title,
            "overview": overview, "duration": duration,
            "skills": topics[:4],
            "stages": [
                {"level": ["Beginner", "Intermediate", "Advanced"][min(i // 2, 2)],
                 "topics": topics[i:i + 2]}
                for i in range(0, len(topics), 2)
            ],
            "topics": topics,
            "certifications": ["Vendor/role certification relevant to this path (verify current syllabus)"],
            "projects": [f"Build a portfolio project applying {topics[-2].lower()}"],
            "interview_prep": ["Core concepts", "Hands-on tasks", "Portfolio walkthrough"],
        })
    return {
        "roadmaps": roadmaps,
        "ai_tools": [
            {"id": f"tool-{i+1}", "name": name, "category": cat, "website": url,
             "pricing": pricing, "description": desc,
             "features": ["See official website for current features"],
             "use_cases": ["Learning and professional workflows"],
             "rating": 0, "rating_count": 0, "status": "published"}
            for i, (name, cat, url, pricing, desc) in enumerate(AI_TOOLS)
        ],
        "jobs": [
            {"id": "job-sample-1", "company": "Sample Company (demo)",
             "title": "Data Analyst — SAMPLE LISTING, not a real opening",
             "location": "Hyderabad, India", "work_mode": "hybrid",
             "experience": "0–2 years", "skills": ["SQL", "Python", "Excel"],
             "salary": None,
             "description": "Demonstration row showing the verified-job format. Do not apply.",
             "deadline": None, "application_url": None,
             "source": "TechVerse Hub sample data",
             "verification_status": "sample — not a real opening",
             "last_verified_at": None, "status": "sample", "category": "Data Analyst"},
            {"id": "job-sample-2", "company": "Sample Company (demo)",
             "title": "Software Engineer Intern — SAMPLE LISTING, not a real opening",
             "location": "Remote (India)", "work_mode": "remote",
             "experience": "Fresher", "skills": ["React", "TypeScript"],
             "salary": None,
             "description": "Demonstration row showing the verified-job format. Do not apply.",
             "deadline": None, "application_url": None,
             "source": "TechVerse Hub sample data",
             "verification_status": "sample — not a real opening",
             "last_verified_at": None, "status": "sample", "category": "Internships"},
        ],
        "resources": [
            {"id": f"resource-{i+1}", "title": title, "type": rtype, "url": url,
             "description": "Official/free learning resource. Opens the publisher's site.",
             "status": "published", "is_sample": False}
            for i, (title, rtype, url) in enumerate(RESOURCES)
        ],
        "discussions": [
            {"id": "discussion-sample-1", "author_name": "TechVerse Team (sample)",
             "author_id": "system", "category": "Career Advice",
             "title": "Welcome to TechVerse Hub — introduce yourself",
             "body": "Sample starter discussion. Tell the community what you are learning and your goal for the next 90 days.",
             "likes": 0, "status": "published", "is_sample": True},
        ],
        "projects": [
            {"id": "project-sample-1", "author_name": "TechVerse Team (sample)",
             "author_id": "system", "title": "SHOPORA — sample showcase entry",
             "description": "Sample project entry demonstrating the showcase format: e-commerce storefront, cart, checkout and admin dashboard.",
             "tech_stack": ["React", "TypeScript", "FastAPI"],
             "github_url": None, "live_url": None, "category": "Web Development",
             "status": "approved", "is_sample": True},
        ],
        "events": [
            {"id": "event-sample-1", "title": "TechVerse Community Kickoff (sample event)",
             "description": "Sample event row. Replace with a real webinar from the admin dashboard.",
             "starts_at": None, "location": "Online", "status": "sample", "is_sample": True},
        ],
    }
