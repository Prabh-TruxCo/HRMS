
from functools import lru_cache

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


@lru_cache(maxsize=1)
def _get_fernet() -> Fernet:
    key = settings.employee_data_encryption_key

    if not key or not key.strip():
        raise RuntimeError(
            "EMPLOYEE_DATA_ENCRYPTION_KEY is not configured. "
            "Employee identity data cannot be stored."
        )

    try:
        return Fernet(key.encode("utf-8"))
    except (ValueError, TypeError) as exc:
        raise RuntimeError(
            "EMPLOYEE_DATA_ENCRYPTION_KEY is invalid."
        ) from exc


def encrypt_sensitive_value(value: str | None) -> str | None:
    """Encrypt a non-empty employee identity value."""
    if value is None or not value.strip():
        return None

    encrypted = _get_fernet().encrypt(value.strip().encode("utf-8"))
    return encrypted.decode("utf-8")


def decrypt_sensitive_value(value: str | None) -> str | None:
    """Decrypt an employee identity value for explicitly authorized use."""
    if value is None:
        return None

    try:
        decrypted = _get_fernet().decrypt(value.encode("utf-8"))
        return decrypted.decode("utf-8")
    except (InvalidToken, ValueError, TypeError) as exc:
        raise RuntimeError(
            "Unable to decrypt employee identity data. "
            "Check the configured encryption key."
        ) from exc
