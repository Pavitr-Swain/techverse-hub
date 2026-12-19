from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    headline: str = ""
    interests: list[str] = []


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ProfileIn(BaseModel):
    name: str | None = None
    headline: str | None = None
    bio: str | None = None
    skills: list[str] | None = None
    interests: list[str] | None = None
    github_url: str | None = None
    linkedin_url: str | None = None
    portfolio_url: str | None = None


class DiscussionIn(BaseModel):
    title: str = Field(min_length=5, max_length=180)
    body: str = Field(min_length=10, max_length=10000)
    category: str = "General Technology"


class CommentIn(BaseModel):
    body: str = Field(min_length=2, max_length=4000)


class ProjectIn(BaseModel):
    title: str = Field(min_length=3, max_length=140)
    description: str = Field(min_length=20, max_length=5000)
    tech_stack: list[str] = []
    github_url: str | None = None
    live_url: str | None = None
    category: str = "Web Development"


class JobIn(BaseModel):
    company: str
    title: str
    location: str
    work_mode: str = "office"
    experience: str = ""
    skills: list[str] = []
    salary: str | None = None
    description: str = Field(min_length=20)
    deadline: str | None = None
    application_url: str
    source: str
    category: str = "Software Engineer"


class ToolIn(BaseModel):
    name: str
    category: str
    website: str
    pricing: str = "Freemium"
    description: str
    features: list[str] = []
    use_cases: list[str] = []


class ResourceIn(BaseModel):
    title: str
    type: str
    url: str
    description: str = ""


class EventIn(BaseModel):
    title: str
    description: str = ""
    starts_at: str | None = None
    location: str = "Online"


class NewsletterIn(BaseModel):
    email: EmailStr


class ContactIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(default="Portfolio contact", max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    # Honeypot: real visitors leave this empty; bots that fill it are dropped.
    website: str = Field(default="", max_length=200)
    source: str = Field(default="techverse-hub", max_length=60)


class ReportIn(BaseModel):
    target_type: str
    target_id: str
    reason: str = Field(min_length=5, max_length=1000)


class RoleIn(BaseModel):
    role: str


class RatingIn(BaseModel):
    rating: int = Field(ge=1, le=5)
