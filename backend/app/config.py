from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_name: str = "upi_tracker"
    api_port: int = 8000

    class Settings:
        env_file = ".env"


settings = Settings()