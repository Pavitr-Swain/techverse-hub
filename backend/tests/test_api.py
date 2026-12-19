from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def auth_headers(email="member@example.com"):
    res = client.post("/api/v1/auth/register", json={
        "name": "Test Member", "email": email, "password": "password123"})
    if res.status_code == 409:
        res = client.post("/api/v1/auth/login", json={
            "email": email, "password": "password123"})
    assert res.status_code in (200, 201), res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_health_and_catalogue():
    with client:
        assert client.get("/health").json()["status"] == "ok"
        roadmaps = client.get("/api/v1/roadmaps").json()
        assert len(roadmaps) == 8
        tools = client.get("/api/v1/ai-tools", params={"q": "chat"}).json()
        assert tools
        jobs = client.get("/api/v1/jobs").json()
        assert jobs and all(j["status"] == "sample" for j in jobs)
        assert all(j["application_url"] is None for j in jobs)


def test_member_flow():
    with client:
        headers = auth_headers()
        roadmap = client.get("/api/v1/roadmaps").json()[0]
        started = client.post(f"/api/v1/roadmaps/{roadmap['id']}/start",
                              headers=headers)
        assert started.status_code == 200
        topic = roadmap["topics"][0]
        toggled = client.post(
            f"/api/v1/roadmaps/{roadmap['id']}/topics/{topic}/toggle",
            headers=headers)
        assert topic in toggled.json()["completed_topics"]

        discussion = client.post("/api/v1/discussions", headers=headers, json={
            "title": "How do I start with SQL?",
            "body": "I am a fresher looking for a practical SQL learning plan.",
            "category": "Data Analytics"})
        assert discussion.status_code == 201
        did = discussion.json()["id"]
        comment = client.post(f"/api/v1/comments?discussion_id={did}",
                              headers=headers,
                              json={"body": "Start with SELECT and JOIN practice."})
        assert comment.status_code == 201

        project = client.post("/api/v1/projects", headers=headers, json={
            "title": "My portfolio project",
            "description": "A practical project demonstrating my learning journey.",
            "tech_stack": ["React", "FastAPI"], "category": "Web Development"})
        assert project.status_code == 201
        assert project.json()["status"] == "pending"


def test_admin_requires_role():
    with client:
        headers = auth_headers("plain@example.com")
        assert client.get("/api/v1/admin/dashboard", headers=headers).status_code == 403


def test_portfolio_contact():
    with client:
        res = client.post("/api/v1/contact", json={
            "name": "Recruiter Test", "email": "recruiter@example.com",
            "subject": "Data Engineer role",
            "message": "Hi Pavitr, great portfolio. We would like to talk.",
            "website": "", "source": "portfolio"})
        assert res.status_code == 201, res.text
        assert res.json()["ok"] is True
        # Honeypot: silently accepted, nothing stored (no id returned).
        bot = client.post("/api/v1/contact", json={
            "name": "Bot", "email": "bot@example.com",
            "message": "spam spam spam spam", "website": "http://spam.example",
            "source": "portfolio"})
        assert bot.status_code == 201 and "id" not in bot.json()
        # Validation still enforced.
        bad = client.post("/api/v1/contact", json={
            "name": "A", "email": "not-an-email", "message": "short",
            "source": "portfolio"})
        assert bad.status_code == 422
