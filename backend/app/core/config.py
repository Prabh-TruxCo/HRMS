from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "HRMS API"
    app_version: str = "1.0.0"
    environment: str = "development"

    database_url: str = ""
    secret_key: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )
    employee_data_encryption_key: str = ""


settings = Settings()