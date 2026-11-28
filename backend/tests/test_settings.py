import pytest
from pydantic import ValidationError

from app.core.config import Settings


def test_settings_require_valid_secret_key(monkeypatch):
    monkeypatch.delenv("SECRET_KEY", raising=False)
    with pytest.raises(ValidationError):
        Settings(_env_file=None)

    monkeypatch.setenv("SECRET_KEY", "secret")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)

    monkeypatch.setenv("SECRET_KEY", "short-key")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)
