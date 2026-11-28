from collections.abc import Generator
import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

os.environ["SECRET_KEY"] = "test_secret_key_for_pytest_only_123456"

from app.api.deps import get_db
from app.core.database import Base
from app.main import app


@pytest.fixture(scope="session")
def engine():
    database_url = os.getenv("TEST_DATABASE_URL", "sqlite://")
    if database_url.startswith("sqlite"):
        test_engine = create_engine(
            database_url,
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
    else:
        test_engine = create_engine(database_url, pool_pre_ping=True)

    Base.metadata.create_all(bind=test_engine)
    yield test_engine
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def db_session(engine) -> Generator:
    connection = engine.connect()
    transaction = connection.begin()
    testing_session_local = sessionmaker(bind=connection, autocommit=False, autoflush=False)
    session = testing_session_local()
    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()


@pytest.fixture()
def client(db_session) -> Generator[TestClient]:
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def auth_headers(client: TestClient, email: str, password: str, name: str, phone: str) -> dict[str, str]:
    client.post(
        "/auth/register",
        json={"name": name, "phone": phone, "email": email, "password": password},
    )
    response = client.post("/auth/login", json={"email": email, "password": password})
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
