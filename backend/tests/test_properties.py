from fastapi.testclient import TestClient


def auth_headers(client: TestClient, email: str, password: str, name: str, phone: str) -> dict[str, str]:
    client.post(
        "/auth/register",
        json={"name": name, "phone": phone, "email": email, "password": password},
    )
    response = client.post("/auth/login", json={"email": email, "password": password})
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def _sample_property(contact_number: str = "9876501234") -> dict:
    return {
        "title": "2 BHK Flat in Dwarka",
        "property_type": "flat",
        "listing_type": "sale",
        "price": 4500000,
        "negotiable": True,
        "area_sqft": 1100,
        "length": 40,
        "width": 28,
        "facing": "east",
        "bedrooms": 2,
        "bathrooms": 2,
        "floor": 3,
        "parking": True,
        "furnishing": "semi",
        "city": "Delhi",
        "locality": "Dwarka",
        "full_address": "Sector 10, Dwarka, Delhi",
        "latitude": 28.582,
        "longitude": 77.05,
        "description": "Near metro station",
        "amenities": ["Lift", "Security"],
        "images": ["https://img.example.com/1.jpg"],
        "status": "available",
        "contact_name": "Dealer Contact",
        "contact_number": contact_number,
    }


def test_create_and_list_my_properties(client):
    headers = auth_headers(client, "dealer3@example.com", "StrongPass123", "Dealer 3", "9123456789")

    create = client.post("/properties", json=_sample_property(), headers=headers)
    assert create.status_code == 201

    mine = client.get("/properties/mine", headers=headers)
    assert mine.status_code == 200
    data = mine.json()
    assert len(data) == 1
    assert data[0]["city"] == "Delhi"


def test_property_validation_for_contact_number(client):
    headers = auth_headers(client, "dealer4@example.com", "StrongPass123", "Dealer 4", "9876512345")
    payload = _sample_property(contact_number="12345")
    response = client.post("/properties", json=payload, headers=headers)
    assert response.status_code == 422


def test_property_validation_for_price_and_area(client):
    headers = auth_headers(client, "dealerx@example.com", "StrongPass123", "Dealer X", "9876511111")

    bad_price = _sample_property()
    bad_price["price"] = 0
    res_price = client.post("/properties", json=bad_price, headers=headers)
    assert res_price.status_code == 422

    bad_area = _sample_property()
    bad_area["area_sqft"] = -1
    res_area = client.post("/properties", json=bad_area, headers=headers)
    assert res_area.status_code == 422


def test_property_validation_for_lat_long(client):
    headers = auth_headers(client, "dealery@example.com", "StrongPass123", "Dealer Y", "9876511112")

    bad_lat = _sample_property()
    bad_lat["latitude"] = 120
    res_lat = client.post("/properties", json=bad_lat, headers=headers)
    assert res_lat.status_code == 422

    bad_lon = _sample_property()
    bad_lon["longitude"] = 190
    res_lon = client.post("/properties", json=bad_lon, headers=headers)
    assert res_lon.status_code == 422


def test_cannot_update_other_dealer_property(client):
    owner_headers = auth_headers(client, "owner@example.com", "StrongPass123", "Owner", "9876501111")
    other_headers = auth_headers(client, "other@example.com", "StrongPass123", "Other", "9876502222")

    created = client.post("/properties", json=_sample_property(), headers=owner_headers)
    property_id = created.json()["id"]

    forbidden = client.put(
        f"/properties/{property_id}",
        json={"price": 4700000},
        headers=other_headers,
    )
    assert forbidden.status_code == 403


def test_cannot_delete_other_dealer_property(client):
    owner_headers = auth_headers(client, "owner-del@example.com", "StrongPass123", "Owner Del", "9876504444")
    other_headers = auth_headers(client, "other-del@example.com", "StrongPass123", "Other Del", "9876505555")

    created = client.post("/properties", json=_sample_property(), headers=owner_headers)
    property_id = created.json()["id"]

    forbidden = client.delete(f"/properties/{property_id}", headers=other_headers)
    assert forbidden.status_code == 403


def test_no_token_requests_return_401(client):
    mine = client.get("/properties/mine")
    assert mine.status_code == 401

    create = client.post("/properties", json=_sample_property())
    assert create.status_code == 401


def test_my_listings_isolation(client):
    dealer_a = auth_headers(client, "isol-a@example.com", "StrongPass123", "Dealer A", "9876512222")
    dealer_b = auth_headers(client, "isol-b@example.com", "StrongPass123", "Dealer B", "9876513333")

    a_payload = _sample_property()
    a_payload["title"] = "Dealer A Property"
    b_payload = _sample_property()
    b_payload["title"] = "Dealer B Property"

    client.post("/properties", json=a_payload, headers=dealer_a)
    client.post("/properties", json=b_payload, headers=dealer_b)

    mine_a = client.get("/properties/mine", headers=dealer_a)
    mine_b = client.get("/properties/mine", headers=dealer_b)

    assert mine_a.status_code == 200
    assert mine_b.status_code == 200
    assert len(mine_a.json()) == 1
    assert len(mine_b.json()) == 1
    assert mine_a.json()[0]["title"] == "Dealer A Property"
    assert mine_b.json()[0]["title"] == "Dealer B Property"


def test_reject_attempt_to_change_dealer_id_or_id(client):
    headers = auth_headers(client, "immut@example.com", "StrongPass123", "Immut", "9876514444")
    created = client.post("/properties", json=_sample_property(), headers=headers)
    property_id = created.json()["id"]

    update_attempt = client.put(
        f"/properties/{property_id}",
        json={"dealer_id": 999, "id": 888, "price": 4700000},
        headers=headers,
    )
    assert update_attempt.status_code == 422

    patch_attempt = client.patch(
        f"/properties/{property_id}/status",
        json={"status": "sold", "dealer_id": 777},
        headers=headers,
    )
    assert patch_attempt.status_code == 422


def test_patch_status_and_delete(client):
    headers = auth_headers(client, "dealer5@example.com", "StrongPass123", "Dealer 5", "9876503333")

    created = client.post("/properties", json=_sample_property(), headers=headers)
    property_id = created.json()["id"]

    patched = client.patch(f"/properties/{property_id}/status", json={"status": "sold"}, headers=headers)
    assert patched.status_code == 200
    assert patched.json()["status"] == "sold"

    deleted = client.delete(f"/properties/{property_id}", headers=headers)
    assert deleted.status_code == 204

    mine = client.get("/properties/mine", headers=headers)
    assert len(mine.json()) == 0
