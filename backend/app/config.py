import os

class Settings:
    app_name = os.getenv("APP_NAME", "TechVerse Hub")
    environment = os.getenv("ENVIRONMENT", "development")
    mongodb_uri = os.getenv("MONGODB_URI", "")
    mongodb_db_name = os.getenv("MONGODB_DB_NAME", "techverse_hub")
    jwt_secret = os.getenv("JWT_SECRET_KEY", "dev-only-change-me-in-production-32chars")
    jwt_algorithm = os.getenv("JWT_ALGORITHM", "HS256")
    access_token_expire_minutes = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
    cors_origins = [o.strip() for o in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",") if o.strip()]
    admin_email = os.getenv("ADMIN_EMAIL", "")
    admin_password = os.getenv("ADMIN_PASSWORD", "")

settings = Settings()
