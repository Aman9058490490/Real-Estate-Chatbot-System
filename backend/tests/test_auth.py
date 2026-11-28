def test_register_and_login_success(client):
    register = client.post(
        "/auth/register",
        json={
            "name": "Dealer One",
            "phone": "9876543210",
            "email": "dealer1@example.com",
            "password": "StrongPass123",
        },
    )
    assert register.status_code == 201
    assert "access_token" in register.json()

    login = client.post(
        "/auth/login",
        json={"email": "dealer1@example.com", "password": "StrongPass123"},
    )
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_register_duplicate_email(client):
    payload = {
        "name": "Dealer One",
        "phone": "9876543210",
        "email": "dealer2@example.com",
        "password": "StrongPass123",
    }
    first = client.post("/auth/register", json=payload)
    second = client.post("/auth/register", json=payload)

    assert first.status_code == 201
    assert second.status_code == 409


def test_register_invalid_phone_rejected(client):
    response = client.post(
        "/auth/register",
        json={
            "name": "Dealer Bad",
            "phone": "1234500000",
            "email": "badphone@example.com",
            "password": "StrongPass123",
        },
    )
    assert response.status_code == 422
